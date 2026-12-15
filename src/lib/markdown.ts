/**
 * Plain-Markdown copies of every guide, for AI assistants and "Copy as Markdown".
 * MDX components are replaced with a short note; raw HTML diagrams become text.
 */
import { reachText } from './reach-data';
import { matrixMarkdown } from './platform-compare';
import type { CollectionEntry } from 'astro:content';
import { sets, myths, rows, platforms } from './widget-data';
import { emotions } from './viral-data';
import { protectWidgetMarkdown } from './protect-playbooks';
import { moneyWidgetText } from './money-markdown';
import { strategyWidgetText } from './strategy-data';
import { insiderWidgetText } from './insider-data';
import { growWidgetText } from './grow-data';
import { sources as moneySources } from './money-data';
import { sources as taxSources, estimates, retirement, retirementRoom, fmtUsd, TAX_YEAR } from './tax-data';
import { sources as paywallSources } from './paywall-data';
import { sources as insiderSources } from './insider-data';
import { sources as strategySources } from './strategy-data';

type Src = { name: string; publisher: string; url: string; date?: string };
// <Sources> reads a different registry per section: pick it from the page's import path.
const SOURCE_REGISTRIES: Record<string, Record<string, Src>> = {
	money: moneySources,
	basics: taxSources,
	paywall: paywallSources,
	insider: insiderSources,
	strategy: strategySources,
};
import { reviewBySlug, REVIEWS } from './reviews-data';

export const SITE = 'https://creators.select';

/**
 * @param all Every docs entry, so section indexes (<GuideGrid>) can list their guides.
 */
export function toMarkdown(e: CollectionEntry<'docs'>, all: CollectionEntry<'docs'>[] = []): string {
	const d = e.data as typeof e.data & { lastReviewed?: Date; confidence?: string; status?: string };
	let body = e.body ?? '';
	// Which folder each component is imported from (components/<folder>/Name.astro).
	const from = new Map([...body.matchAll(/^import (\w+) from ['"][^'"]*components\/(?:(\w+)\/)?\w+\.astro['"]/gm)].map((m) => [m[1], m[2] ?? '']));
	body = body
		.replace(/^import .*$/gm, '')
		.replace(/<style>[\s\S]*?<\/style>/g, '')
		.replace(/<svg[\s\S]*?<\/svg>/g, '')
		// folded "details" sections keep their content
		.replace(/<DeepDive[^>]*>/g, '\n')
		.replace(/<\/DeepDive>/g, '\n')
		// guide-format components: keep every string they show
		.replace(/<(BeforeAfter|QuickCheck|CopyBlock|RatioCheck)\b([\s\S]*?)\/>/g, (_m, name, props) => '\n' + guideText(name, props) + '\n')
		// self-closing MDX components like <FeedSimulator />
		.replace(/<([A-Z][A-Za-z]+)[^>]*\/>/g, (m, name) => '\n' + (widgetText[name] ?? propWidgetText(name, m, e, all, from.get(name)) ?? protectWidgetMarkdown(name, m) ?? `> Interactive element on the web page: ${name}. See ${SITE}/${e.id}/`) + '\n')
		// links inside raw HTML keep their target
		.replace(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_m, href, text) => `[${text.replace(/<[^>]+>/g, '').trim()}](${href.startsWith('/') ? SITE + href : href})`)
		// list items in diagrams keep their text
		.replace(/<li[^>]*>/g, '\n- ')
		.replace(/<(h4|strong)[^>]*>/g, '**')
		.replace(/<\/(h4|strong)>/g, '** ')
		.replace(/<figcaption>/g, '\n_')
		.replace(/<\/figcaption>/g, '_\n')
		.replace(/<small>/g, ' (')
		.replace(/<\/small>/g, ')')
		.replace(/<span class="sc-tag[^"]*">([^<]*)<\/span>/g, '[$1]')
		.replace(/<\/?[a-z][^>]*>/g, ' ')
		.replace(/[ \t]+\n/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		// site links as full addresses, so they still work when the text is pasted elsewhere
		.replace(/\]\(\/(?!\/)/g, `](${SITE}/`)
		.trim();
	const meta = [
		`Source: ${SITE}/${e.id}/`,
		d.lastReviewed ? `Last reviewed: ${d.lastReviewed.toISOString().slice(0, 10)}` : '',
		d.confidence ? `Confidence: ${d.confidence}` : '',
		d.status ? `Status: ${d.status}` : '',
	]
		.filter(Boolean)
		.join(' · ');
	const moves = (d as { moves?: { do: string; why: string; source?: string }[] }).moves ?? [];
	const doThis = moves.length
		? '## Do this today\n\n' + moves.map((m, i) => `${i + 1}. **${m.do}** ${m.why}${m.source ? ` (Source: ${m.source})` : ''}`).join('\n') + '\n\n'
		: '';
	return `# ${e.data.title}\n\n> ${e.data.description ?? ''}\n\n${meta}\n\n${doThis}${body}\n`;
}

const widgetText: Record<string, string> = {
	EmotionMap:
		'What makes people share (Berger & Milkman, Journal of Marketing Research, 2012; 6,956 NYT articles, outcome = most-emailed list):\n\n' +
		emotions.map((e) => `- **${e.label}** (${e.effect === 'up' ? 'shared more' : e.effect === 'down' ? 'shared less' : 'no extra boost'}): ${e.finding} Make it: ${e.make} Watch out: ${e.watch}`).join('\n'),
	BroadcastChain:
		'Broadcast vs chain (Goel, Anderson, Hofman, Watts, Management Science, 2016; ~1 billion sharing events on Twitter, 2011-2012): big spreads look like one big broadcast, not long chains of friends sharing. About 1 in 4,000 posts reached even 100 reshares; about 99% of all sharing was the original post or one step from it; even videos and pictures with 10,000+ reposts had median structural virality under 3. Popularity is "largely driven by the size of the largest broadcast."',
	MoneyLoop:
		'The business loop behind ad-funded feeds (Meta figures):\n\n1. You post: the feed needs a steady supply of watchable content.\n2. The feed matches it: AI recommendations drove a 24%+ increase in time spent on Instagram since Reels launched (Zuckerberg, Q1 2023 call).\n3. People stay and come back: video time spent on Instagram up more than 30% year over year (Zuckerberg, Q3 2025 call).\n4. More ads get seen: ad impressions up 14%, "driven by engagement and user growth, particularly on video surfaces" (Susan Li, Q3 2025 call).\n5. Money funds better matching: Meta 2024 revenue $164.5B, up 22%; ad impressions up 11% in 2024 (Q4 2024 results).',
	SnowballFlow:
		'How a post snowballs (illustrative model, not platform data): a new post is shown to a small test group; if their reactions (watching through, sending, following, not swiping away) beat what the feed expects, it is shown to lookalike viewers, then adjacent interests, then broadly. Documented example: Instagram Trial Reels are shown to non-followers first, with views, likes, comments and shares visible after about 24 hours.',
	SignalBoard:
		'| Signal | Instagram | TikTok | YouTube | Facebook | X | LinkedIn |\n| --- | --- | --- | --- | --- | --- | --- |\n| Watching it through | Top | Top | Top | Counts | Counts | Top |\n| Sending or sharing | Top | Counts | Counts | Counts | Top | Counts |\n| Talking (comments, replies) | Counts | Counts | Not stated | Counts | Top | Counts |\n| Following after | Not stated | Counts | Not stated | Not stated | Counts | Not stated |\n| Liking | Top | Counts | Counts | Counts | Counts (0.708) | Counts |\n| Saying no (not interested, report) | Not stated | Not stated | Penalty | Penalty | Penalty | Not stated |\n\nInstagram: Mosseri, Jan 2025, "The top three signals that matter most for ranking are watch time, likes and sends." TikTok: finishing a longer video is a strong signal (Newsroom, 2020). YouTube: clicks, watch time, surveys, shares, likes, dislikes. Facebook: predicted likes, comments, shares and watching, weighted by what people say in surveys is worth their time (Engineering at Meta, 2021). X: copy-link share 20, reply/quote/DM share 5, follow 4, like 0.708, report -234 (2026 code). LinkedIn: time spent plus likes, comments and reshares; posts predicted to be skipped are scored down (LinkedIn Engineering 2020, CIKM 2026).',
	ReachSources: reachText,
	Deadlines:
		'Federal estimated tax due dates:\n\n' +
		estimates.due.map((d, i) => `- ${TAX_YEAR + Math.floor(i / 4)} Q${(i % 4) + 1}: **${d.label}** (income from ${d.covers})`).join('\n') +
		`\n\n${TAX_YEAR} dates from IRS Form 1040-ES (${TAX_YEAR}); ${TAX_YEAR + 1} dates follow the same schedule until that year's form is out. A date on a weekend or holiday moves to the next business day.`,
	SetAside:
		`Interactive calculator on the web page: enter creator profit, any W-2 pay and a state rate to get the share of every payment to set aside for federal income tax, self-employment tax and state tax (tax year ${TAX_YEAR}, skips the QBI deduction so it leans high). Not tax advice.`,
	SafeHarbor:
		'Safe harbor (IRS Form 1040-ES): no underpayment penalty if payments plus withholding reach the smaller of 90% of this year\'s tax or 100% of last year\'s total tax (110% if last year\'s AGI was over $150,000, or $75,000 married filing separately), paid in four equal parts. Example: last year\'s tax $12,000, this year\'s expected $20,000, AGI under $150,000 -> pay $3,000 a quarter (100% of last year), then the rest by the April filing deadline.',
	RetirementRoom:
		'Most a sole proprietor with no employees (under 50, no 401(k) at a job) can put in, from IRS limits and the 20% self-employed rate in Publication 560:\n\n| Profit | Year | Solo 401(k) | SEP IRA | IRA |\n| --- | --- | --- | --- | --- |\n' +
		([50000, 100000, 200000, 400000] as const)
			.flatMap((p) => ([2026, 2027] as const).map((y) => [p, y, retirementRoom(p, y, 'under50')] as const))
			.map(([p, y, r]) => `| ${fmtUsd(p)} | ${y} | ${fmtUsd(r.solo)} | ${fmtUsd(r.sep)} | ${fmtUsd(r.ira)} |`)
			.join('\n') +
		`\n\nLimits: 401(k) employee ${fmtUsd(retirement[2026].deferral)} (2026) / ${fmtUsd(retirement[2027].deferral)} (2027); total per plan ${fmtUsd(retirement[2026].dcLimit)} / ${fmtUsd(retirement[2027].dcLimit)}; IRA ${fmtUsd(retirement[2027].ira)}. Catch-up from 50 is extra. Not tax or investment advice.`,
	...moneyWidgetText,
	...growWidgetText,
	...strategyWidgetText,
	...insiderWidgetText,
	XWeights:
		'X ranking weights (multiply predicted probabilities, not counts):\n\n| Action | 2026 weight |\n| --- | --- |\n' +
		sets['2026'].map(([a, w]) => `| ${a} | ${w} |`).join('\n') +
		'\n\n| Action | 2023 weight |\n| --- | --- |\n' +
		sets['2023'].map(([a, w]) => `| ${a} | ${w} |`).join('\n') +
		'\n\nSources: xai-org/x-algorithm home-mixer/params/param.rs (2026); twitter/the-algorithm-ml projects/home/recap/README.md (April 5, 2023).',
	MythBuster: myths.map((m) => `- **${m.claim}** Verdict: ${m.verdict}. ${m.truth} Source: [${m.src}](${m.href})`).join('\n'),
	PlatformMatrix: matrixMarkdown(),
	PlatformCompare:
		'| | ' + platforms.map((p) => p.name).join(' | ') + ' |\n|' + ' --- |'.repeat(platforms.length + 1) + '\n' +
		rows.map((r) => `| ${r.label} | ` + platforms.map((p) => `${p.rows[r.key].t} [${p.rows[r.key].s}]`).join(' | ') + ' |').join('\n'),
};

/** Every source a page cites through its <Sources>/<TaxSources> lists, for JSON-LD `citation`. */
export function pageSources(e: CollectionEntry<'docs'>): Src[] {
	const body = e.body ?? '';
	const from = new Map([...body.matchAll(/^import (\w+) from ['"][^'"]*components\/(?:(\w+)\/)?\w+\.astro['"]/gm)].map((m) => [m[1], m[2] ?? '']));
	const out = new Map<string, Src>();
	for (const m of body.matchAll(/<(Sources|TaxSources)\b[^>]*\/>/g)) {
		const reg = m[1] === 'TaxSources' ? taxSources : SOURCE_REGISTRIES[from.get(m[1]) ?? ''];
		if (!reg) continue;
		for (const id of listProp(m[0], 'ids')) if (reg[id]) out.set(reg[id].url, reg[id]);
	}
	return [...out.values()];
}

/** Read one prop from a component tag: name="x", name={'x'}, name={9} or name={['a', 'b']}. */
function prop(tag: string, name: string): string | undefined {
	const m = tag.match(new RegExp(`\\b${name}=(?:"((?:[^"\\\\]|\\\\.)*)"|\\{([\\s\\S]*?)\\}(?=\\s+[a-zA-Z]+=|\\s*\\/>))`));
	if (!m) return undefined;
	if (m[1] !== undefined) return m[1];
	return m[2].trim().replace(/^['"`]|['"`]$/g, '');
}
const listProp = (tag: string, name: string) => [...(prop(tag, name) ?? '').matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);

/**
 * Components whose content comes from their props or a data file: write that content
 * out, so AI readers get the sources, answers and video titles, not a placeholder.
 */
function propWidgetText(name: string, tag: string, e: CollectionEntry<'docs'>, all: CollectionEntry<'docs'>[], folder = ''): string | undefined {
	switch (name) {
		case 'Sources':
		case 'TaxSources': {
			const reg = name === 'TaxSources' ? taxSources : SOURCE_REGISTRIES[folder];
			if (!reg) return undefined;
			const list = listProp(tag, 'ids').map((id) => reg[id]).filter(Boolean);
			if (!list.length) return undefined;
			return '**Sources**\n\n' + list.map((s, i) => `${i + 1}. [${s.name}](${s.url}), ${s.publisher}${s.date ? `, ${s.date}` : ''}`).join('\n');
		}
		case 'Faq': {
			const faq = (e.data as { faq?: { q: string; a: string }[] }).faq ?? [];
			return faq.length ? '## Questions people ask\n\n' + faq.map((f) => `**${f.q}**\n\n${f.a}`).join('\n\n') : '';
		}
		case 'YouTubeEmbed': {
			const id = prop(tag, 'id');
			if (!id) return undefined;
			const caption = prop(tag, 'caption');
			return `Video: [${prop(tag, 'title') ?? 'YouTube video'}](https://www.youtube.com/watch?v=${id})${caption ? `. ${caption}` : ''}`;
		}
		case 'TikTokEmbed': {
			const id = prop(tag, 'id');
			const handle = prop(tag, 'handle');
			if (!id || !handle) return undefined;
			const bits = [prop(tag, 'date'), prop(tag, 'stat'), prop(tag, 'caption')].filter(Boolean).join('. ');
			return `TikTok by @${handle}: [${prop(tag, 'title') ?? 'video'}](https://www.tiktok.com/@${handle}/video/${id})${bits ? `. ${bits}` : ''}`;
		}
		case 'ShareStat': {
			const value = prop(tag, 'value');
			if (!value) return undefined;
			const source = prop(tag, 'source');
			return `- **${value}**: ${prop(tag, 'label') ?? ''}${source ? ` (Source: ${source})` : ''}`;
		}
		case 'GuideGrid': {
			const section = prop(tag, 'section');
			if (!section || !all.length) return undefined;
			const from = Number(prop(tag, 'from') ?? -Infinity);
			const to = Number(prop(tag, 'to') ?? Infinity);
			const list = all
				.filter((d) => isPublic(d) && d.id.startsWith(section + '/') && !/^(es|pt-br)\//.test(d.id))
				.filter((d) => {
					const o = d.data.sidebar?.order ?? 99;
					return o >= from && o <= to;
				})
				.sort((a, b) => (a.data.sidebar?.order ?? 99) - (b.data.sidebar?.order ?? 99));
			return list.map((d) => `- [${d.data.title}](${SITE}/${d.id}.md): ${d.data.description ?? ''}`).join('\n');
		}
		case 'Review': {
			const slug = prop(tag, 'slug');
			const r = slug ? REVIEWS.find((x) => x.slug === slug) : undefined;
			return r ? reviewText(r) : undefined;
		}
		case 'TapChecklist': {
			const items = [...tag.matchAll(/text:\s*'((?:[^'\\]|\\.)*)'(?:,\s*detail:\s*'((?:[^'\\]|\\.)*)')?/g)];
			if (!items.length) return undefined;
			const verdicts = [...tag.matchAll(/\[(\d+),\s*'((?:[^'\\]|\\.)*)'\]/g)].filter((v) => v[1] !== '0');
			return (
				`**${prop(tag, 'title') ?? 'Checklist'}**\n\n` +
				items.map((i) => `- [ ] ${i[1]}${i[2] ? `. ${i[2]}` : ''}`).join('\n') +
				(verdicts.length ? '\n\nHow many are true?\n\n' + verdicts.map((v) => `- ${v[1]} or more: ${v[2]}`).join('\n') : '')
			);
		}
		case 'ReviewList':
			return REVIEWS.filter((r) => r.slug !== prop(tag, 'only')).map((r) => `- **${r.name}**: ${r.verdict}`).join('\n');
	}
	return undefined;
}

function reviewText(r: ReturnType<typeof reviewBySlug>): string {
	const money = (n: number | null) => (n === null ? 'price not published' : n === 0 ? 'free' : `$${n}/mo`);
	const fee = (p: (typeof r.plans)[number]) => (Number.isNaN(p.feePct) ? 'fee not published' : `${Math.round(p.feePct * 100)}% of each sale${p.feeFixed ? ` + $${p.feeFixed.toFixed(2)}` : ''}`);
	return [
		`### ${r.name}: the verdict`,
		r.verdict,
		r.what,
		'**Plans** (checked ' + r.checked + '):',
		r.plans.map((p) => `- ${p.name}: ${money(p.monthly)}, ${fee(p)}${p.note ? ` (${p.note})` : ''}`).join('\n'),
		`Card processing: ${r.processing.text}`,
		'**Good:**\n' + r.good.map((g) => `- ${g}`).join('\n'),
		'**Watch out:**\n' + r.watch.map((w) => `- ${w}`).join('\n'),
		'**Sources:**\n' + r.sources.map((s) => `- [${s.title}](${s.url}), ${s.publisher}${s.date ? `, ${s.date}` : ''}`).join('\n'),
	].join('\n\n');
}

/** Pull the visible strings out of a guide-format component's props. */
function guideText(name: string, props: string): string {
	const strings = [...props.matchAll(/(?:"((?:[^"\\]|\\.)*)"|`([^`]*)`)/g)]
		.map((m) => (m[1] ?? m[2] ?? '').replace(/\\"/g, '"').trim())
		.filter((t) => t && !['text', 'hint', 'label', 'title', 'lines', 'note'].includes(t) && !/^(is-|[a-z]+-[a-z-]+$)/.test(t));
	if (name === 'CopyBlock') return strings.map((t, i) => (i === 1 ? '```\n' + t + '\n```' : `**${t}**`)).join('\n\n');
	return strings.map((t) => `- ${t}`).join('\n');
}

export const isPublic = (e: CollectionEntry<'docs'>) => !e.data.draft;
