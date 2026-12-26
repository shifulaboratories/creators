import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SEARCH_ANSWERS } from '../data/search-answers';
import { directoryTools, toolPath } from '../lib/tool-directory';
import { creatorPath } from '../lib/creators';

/**
 * Small companion to the Pagefind index, fetched when someone opens search:
 * every page's title with the phrases people type for it (to put the best guide
 * first), and the words the site uses (to forgive typos).
 */
const tokens = (s: string) => s.toLowerCase().replace(/[’']/g, '').match(/[a-z][a-z0-9]{3,}/g) ?? [];

export const GET: APIRoute = async () => {
	const docs = (await getCollection('docs')).filter((d) => d.id !== '404' && !d.id.startsWith('about/'));
	const creators = await getCollection('creators');
	const tools = directoryTools(await getCollection('tools'));
	const pages: { u: string; t: string; d?: string; a?: string[] }[] = [
		{ u: '/rate-check/', t: 'Is this offer fair?', d: 'Paste a brand offer and see how it compares with published rates.' },
		{ u: '/contract-check/', t: 'Contract red-flag checker', d: 'Paste a contract and see the clauses creators regret.' },
		{ u: '/start/', t: 'Start here', d: 'Pick your follower count and read the guides in order.' },
		{ u: '/creators/', t: 'Creator directory', d: 'What top creators use and recommend.' },
		...docs.map((d) => {
			const x = d.data as { title: string; payoff?: string; description?: string };
			return { u: `/${d.id.replace(/(^|\/)index$/, '')}/`.replace('//', '/'), t: x.title, d: x.payoff ?? x.description };
		}),
		...creators.map((c) => ({ u: creatorPath(c.id), t: c.data.name })),
		...tools.map((t) => ({ u: toolPath(t.slug), t: t.name })),
	];
	const known = new Set(pages.map((p) => p.u));
	for (const [id, phrases] of Object.entries(SEARCH_ANSWERS)) {
		const u = `/${id}/`;
		if (!known.has(u)) throw new Error(`src/data/search-answers.ts: no page at ${u}`);
		for (const p of pages) if (p.u === u) p.a = phrases;
	}
	// Words used at least three times anywhere, so a typo has something to snap to.
	const count = new Map<string, number>();
	for (const d of docs) for (const w of tokens((d.body ?? '').replace(/https?:\S+|<[^>]*>|import .*/g, ' '))) count.set(w, (count.get(w) ?? 0) + 1);
	const strong = new Set(pages.flatMap((p) => tokens([p.t, ...(p.a ?? [])].join(' '))));
	const words = [...count].filter(([w, n]) => n >= 3 && w.length <= 16 && !strong.has(w)).sort((a, b) => b[1] - a[1]).map(([w]) => w);
	return new Response(JSON.stringify({ pages, words: words.join(' ') }), { headers: { 'Content-Type': 'application/json' } });
};
