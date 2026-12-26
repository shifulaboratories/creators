/**
 * The search behind the box in the header (src/components/Search.astro), loaded
 * the first time someone reaches for it. Pagefind does the full-text part; on top:
 * - the guide that answers the question goes first (src/data/search-answers.ts),
 * - a word nobody uses on the site snaps to the closest one ("colab" → "collab"),
 * - filler words ("how much should i") don't get in the way.
 * Everything runs in the browser; nothing typed is sent anywhere.
 */
type Page = { u: string; t: string; d?: string; a?: string[] };
type SubResult = { title: string; url: string; excerpt: string };
type Data = { url: string; excerpt: string; meta: { title?: string }; sub_results: SubResult[] };
type Pagefind = {
	options(o: Record<string, unknown>): Promise<void>;
	init(): Promise<void>;
	search(q: string): Promise<{ results: { data(): Promise<Data> }[] }>;
};

export type Hit = { url: string; title: string; text: string; html: boolean; best?: boolean; subs: { url: string; title: string }[] };
export type Results = { hits: Hit[]; total: number; more: () => Promise<Hit[]>; fixed?: string };

const STOP = new Set('a an the i im me my we you your is are am be do does did can could should would will to of for in on at it its this that with and or if so how what when where why who which much many get got have has need want about from'.split(' '));
const clean = (s: string) => s.toLowerCase().replace(/[’']/g, '');
const words = (s: string) => clean(s).match(/[a-z0-9]+/g) ?? [];
/** Enough to match "rate" with "rates" and "tax" with "taxes". */
const stem = (w: string) => (w.length > 4 ? w.replace(/(ies|es|s|ing|ed)$/, (m) => (m === 'ies' ? 'y' : '')) : w.replace(/s$/, ''));

/** Edit distance that counts a swap of two neighbors as one slip; gives up past `max`. */
function distance(a: string, b: string, max: number): number {
	if (Math.abs(a.length - b.length) > max) return max + 1;
	let before: number[] = [];
	let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const row = [i];
		for (let j = 1; j <= b.length; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
		}
		if (Math.min(...row) > max) return max + 1;
		before = prev;
		prev = row;
	}
	return prev[b.length];
}

export async function createSearch(base: string, options: Record<string, unknown>) {
	const root = base.replace(/\/$/, '');
	const [pf, index] = await Promise.all([
		import(/* @vite-ignore */ `${root}/pagefind/pagefind.js`) as Promise<Pagefind>,
		fetch(`${root}/search-index.json`).then((r) => r.json()) as Promise<{ pages: Page[]; words: string }>,
	]);
	await pf.options(options);
	void pf.init();

	const pages = index.pages.map((p) => ({
		...p,
		title: new Set(words(p.t).map(stem)),
		asks: (p.a ?? []).map((a) => ({ text: words(a).join(' '), set: new Set(words(a).map(stem)) })),
		about: new Set(words(p.d ?? '').map(stem)),
	}));
	// How telling each word is: "invoice" says more than "creator".
	const seen = new Map<string, number>();
	for (const p of pages) for (const w of new Set([...p.title, ...p.about, ...p.asks.flatMap((a) => [...a.set])])) seen.set(w, (seen.get(w) ?? 0) + 1);
	const weight = (w: string) => Math.log(1 + pages.length / (seen.get(w) ?? 1));

	const strong = [...new Set(index.pages.flatMap((p) => words([p.t, ...(p.a ?? [])].join(' '))))].filter((w) => w.length > 3);
	const vocab = [...strong, ...index.words.split(' ')];
	const known = new Set(vocab);
	const fix = (w: string): string => {
		if (w.length < 4 || /\d/.test(w) || known.has(w) || STOP.has(w) || known.has(stem(w)) || vocab.some((v) => v.startsWith(w))) return w;
		const max = w.length < 7 ? 1 : 2;
		let best = w;
		let score = max + 1;
		for (const v of vocab) {
			// People rarely get the first letter wrong.
			if (v.length < 4 || v[0] !== w[0]) continue;
			const d = distance(w, v, max);
			if (d < score) [best, score] = [v, d];
		}
		return best;
	};

	/** Pages whose title or listed questions answer this, strongest first. */
	const answers = (q: string) => {
		const all = words(q);
		const asked = all.join(' ');
		const key = all.filter((w) => !STOP.has(w)).map(stem);
		const terms = key.length ? key : all.map(stem);
		const total = terms.reduce((n, w) => n + weight(w), 0) || 1;
		const has = (set: Set<string>, w: string) => set.has(w) || (w.length > 2 && [...set].some((x) => x.startsWith(w)));
		const cover = (set: Set<string>) => terms.reduce((n, w) => n + (has(set, w) ? weight(w) : 0), 0) / total;
		return pages
			.map((p) => {
				const title = cover(p.title);
				let ask = 0;
				for (const a of p.asks) {
					if (a.text === asked) ask = Math.max(ask, 1.5);
					else ask = Math.max(ask, cover(a.set) * (0.75 + 0.25 * (terms.length / Math.max(terms.length, [...a.set].filter((w) => !STOP.has(w)).length))));
				}
				// A title that is exactly the query ("TikTok") beats one that contains it.
				const exact = words(p.t).join(' ') === asked ? 0.6 : 0;
				return { p, score: Math.max(title * (0.8 + 0.2 / Math.max(1, p.title.size - terms.length + 1)), ask) + exact + cover(p.about) * 0.15 };
			})
			.filter((x) => x.score > 0.45)
			.sort((a, b) => b.score - a.score);
	};

	const path = (u: string) => u.replace(/[?#].*$/, '');
	const toHit = (d: Data): Hit => {
		const title = d.meta.title ?? '';
		const same = (t: string) => clean(t).trim() === clean(title).trim();
		return {
			url: d.url,
			title,
			text: d.excerpt,
			html: true,
			// The page's own title isn't a second result.
			subs: d.sub_results.filter((s) => s.url.includes('#') && !same(s.title)).slice(0, 2).map((s) => ({ url: s.url, title: s.title })),
		};
	};

	return async function search(raw: string): Promise<Results> {
		const typed = words(raw);
		const fixedWords = typed.map(fix);
		const q = fixedWords.join(' ');
		const fixed = fixedWords.some((w, i) => w !== typed[i]) ? q : undefined;
		const main = fixedWords.filter((w) => !STOP.has(w)).join(' ') || q;
		// Pagefind shows its nearest guess for any letters at all; a word nobody uses finds nothing.
		const real = fixedWords.some((w) => w.length < 4 || /\d/.test(w) || known.has(w) || known.has(stem(w)) || vocab.some((v) => v.startsWith(w)));
		const found = real ? await pf.search(main) : { results: [] };
		const list = answers(q);
		const top = list[0] && (list[0].score >= 0.72 || !found.results.length) ? list.slice(0, found.results.length ? 1 : 5) : [];
		const pinned = new Set(top.map((x) => x.p.u));
		const PAGE = 6;
		let at = 0;
		const page = async (): Promise<Hit[]> => {
			const slice = found.results.slice(at, at + PAGE);
			at += PAGE;
			return (await Promise.all(slice.map((r) => r.data()))).filter((d) => !pinned.has(path(d.url))).map(toHit);
		};
		const first = await page();
		return {
			hits: [...top.map((x): Hit => ({ url: x.p.u, title: x.p.t, text: x.p.d ?? '', html: false, best: x === list[0], subs: [] })), ...first],
			total: found.results.length,
			more: page,
			fixed,
		};
	};
}
