/**
 * The site has three doors (William, 2026-11-30: "too much going on"):
 * Learn, Get Paid and Directory. Learn and Get Paid each open on a few big
 * choices that every guide section folds into.
 *
 * A choice either opens an existing section page (Algorithm, Platforms,
 * Paywall) or a hub at /learn/<id>/ or /get-paid/<id>/ that gathers several
 * sections on one page. Every guide section must land in exactly one choice;
 * the build fails if a section is left out, so new sections can't quietly
 * vanish. Tool reviews live in the Directory, news in What changed.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { siYoutube } from 'simple-icons';
import { lineIcons, type Glyph } from './glyphs';
import { SECTION_LABELS } from './share';

type Doc = CollectionEntry<'docs'>;
export type HubGroup = { id: string; title: string; text?: string; href?: string; icon?: string; match: (id: string) => boolean };
export type Pillar = 'learn' | 'paid';
export type ResourceChoice = {
	id: string;
	pillar: Pillar;
	title: string;
	text: string;
	tint: string;
	glyph: Glyph;
	/** 3D emoji or platform tile (src/components/Icon3D.astro). */
	icon: string;
	/** An existing page to open instead of a hub. */
	page?: string;
	/** The few guides to read first; the rest fold away under "Everything else". */
	core?: string[];
	groups: HubGroup[];
};

const sec = (s: string) => (id: string) => id.startsWith(s + '/');
const line = (k: string): Glyph => ({ kind: 'line', d: lineIcons[k] });

export const PILLARS: Record<Pillar, { title: string; path: string; text: string }> = {
	learn: { title: 'Learn', path: '/learn/', text: 'Grow an audience: the algorithm, each platform, and keeping your account safe' },
	paid: { title: 'Get Paid', path: '/get-paid/', text: 'Turn an audience into income: brand deals, rates, paywalls, taxes' },
};

export const CHOICES: ResourceChoice[] = [
	{
		id: 'grow',
		pillar: 'learn',
		core: ['grow/niche', 'grow/hooks', 'grow/formats', 'grow/cadence', 'grow/analytics', 'grow/clipping'],
		icon: 'rocket',
		title: 'Grow your audience',
		text: 'Niche, hooks, formats and clipping, with real case studies',
		tint: 'var(--sc-grow)',
		glyph: line('grow'),
		groups: [
			{ icon: 'chart-increasing', id: 'grow', title: 'The basics', text: 'Niche, hooks, formats, cadence, analytics, clipping and fan pages', href: '/grow/', match: sec('grow') },
			{ icon: 'movie-camera', id: 'case-studies', title: 'Case studies', text: 'How top creators grew, in their own words', href: '/case-studies/', match: sec('case-studies') },
			{ icon: 'camera', id: 'stack', title: 'Gear and software', text: 'What to buy at every budget', href: '/stack/directory/', match: sec('stack') },
		],
	},
	{
		id: 'algorithm',
		pillar: 'learn',
		icon: 'crystal-ball',
		title: 'How the algorithm works',
		text: 'What feeds reward, from the platforms’ own papers and docs',
		tint: 'var(--sc-algorithms)',
		glyph: line('algorithms'),
		page: '/algorithms/',
		groups: [{ id: 'algorithms', title: 'Make content that travels', href: '/algorithms/', match: sec('algorithms') }],
	},
	{
		id: 'platforms',
		pillar: 'learn',
		icon: 'mobile-phone',
		title: 'Platforms',
		text: 'Instagram, TikTok, YouTube, Facebook, LinkedIn, X and more',
		tint: 'var(--sc-youtube)',
		glyph: { kind: 'brand', d: siYoutube.path },
		page: '/platforms/',
		groups: [{ id: 'platforms', title: 'Platforms', href: '/platforms/', match: sec('platforms') }],
	},
	{
		id: 'safety',
		pillar: 'learn',
		core: ['protect/account-security', 'protect/hacked', 'protect/banned', 'protect/scams'],
		icon: 'shield',
		title: 'Account safety',
		text: 'Hacked, banned, impersonated or scammed, plus the gray markets to avoid',
		tint: 'var(--sc-protect)',
		glyph: line('key'),
		groups: [
			{ icon: 'shield', id: 'protect', title: 'Protect your account', text: 'What to do when something goes wrong', href: '/protect/', match: sec('protect') },
			{ icon: 'sunglasses', id: 'underground', title: 'Underground', text: 'Gray markets, reported as journalism', href: '/underground/', match: sec('underground') },
		],
	},
	{
		id: 'brand-deals',
		pillar: 'paid',
		core: ['deals/brand-deals', 'deals/pitching-brands', 'deals/pricing', 'deals/negotiation', 'deals/usage-and-whitelisting', 'deals/redline-a-contract', 'deals/getting-paid', 'team/when-to-get-a-manager'],
		icon: 'handshake',
		title: 'Brand deals',
		text: 'What to charge, how to negotiate, what to sign, and who to sign with',
		tint: 'var(--sc-deals)',
		glyph: line('deals'),
		groups: [
			{ icon: 'handshake', id: 'deals', title: 'Pitch, price, negotiate', text: 'Pitching, pricing, negotiating, contracts', href: '/deals/', match: sec('deals') },
			{ icon: 'briefcase', id: 'insider', title: 'Insider', text: 'Contracts explained, teardowns, the rate report', href: '/insider/', match: sec('insider') },
			{ icon: 'necktie', id: 'team', title: 'Managers and agents', text: 'Who to sign with, what they take, first hires', href: '/team/', match: sec('team') },
		],
	},
	{
		id: 'paywall',
		pillar: 'paid',
		icon: 'locked-with-key',
		title: 'Paywall and subscriptions',
		text: 'Fanfix, OnlyFans, Patreon, Fanvue and chatting agencies',
		tint: 'var(--sc-paywall)',
		glyph: line('paywall'),
		page: '/paywall/',
		groups: [{ id: 'paywall', title: 'Paywall platforms', href: '/paywall/', match: sec('paywall') }],
	},
	{
		id: 'money',
		pillar: 'paid',
		core: ['money/monetization-paths', 'money/taxes-101', 'money/set-aside', 'money/llc-vs-s-corp', 'money/write-offs'],
		icon: 'money-with-wings',
		title: 'Money and taxes',
		text: 'Every way to earn, what it pays, and what to set aside for tax',
		tint: 'var(--sc-earn)',
		glyph: line('earn'),
		groups: [
			{ icon: 'bank', id: 'money', title: 'Earn and keep it', text: 'Ways to earn, set-asides, LLC vs S corp, banking', href: '/money/', match: sec('money') },
			{ icon: 'hammer-and-wrench', id: 'tools', title: 'Calculators', text: 'Rate and tax calculators', href: '/tools/', match: sec('tools') },
		],
	},
];

/** Sections that belong to the site rather than to a choice (reviews: Directory). */
const ELSEWHERE = new Set(['about', 'news', 'jobs', 'guides', 'glossary', 'reviews']);

export type HubGuide = { id: string; href: string; title: string; description: string; minutes: number; order: number };

const words = (e: Doc) => (e.body ?? '').replace(/<[^>]+>|import .*|[#*_`>|-]/g, ' ').split(/\s+/).filter(Boolean).length;

/** English guides (not section index pages), with reading time. */
export async function loadGuides(): Promise<HubGuide[]> {
	const docs = (await getCollection('docs')).filter((d) => !/^(es|pt-br)\//.test(d.id));
	return docs
		.filter((d) => d.id.includes('/') && !d.id.endsWith('/index') && !ELSEWHERE.has(d.id.split('/')[0]))
		.map((d) => ({
			id: d.id,
			href: `/${d.id}/`,
			title: d.data.title,
			description: d.data.description ?? '',
			minutes: Math.max(1, Math.round(words(d) / 220)),
			order: d.data.sidebar?.order ?? 99,
		}))
		.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export const hubPath = (c: Pick<ResourceChoice, 'page' | 'pillar' | 'id'>) => c.page ?? `${PILLARS[c.pillar].path}${c.id}/`;

/** Every choice with its groups filled in. Fails the build if a section has no home. */
export async function loadChoices() {
	const guides = await loadGuides();
	const homed = new Set<string>();
	const filled = CHOICES.map((c) => {
		const groups = c.groups
			.map((g) => {
				const items = guides.filter((x) => g.match(x.id));
				items.forEach((x) => homed.add(x.id));
				return { ...g, items };
			})
			.filter((g) => g.items.length);
		const total = new Set(groups.flatMap((g) => g.items.map((x) => x.id))).size;
		const core = (c.core ?? []).map((id) => {
			const g = guides.find((x) => x.id === id);
			if (!g) throw new Error(`Hub "${c.id}": core guide "${id}" doesn't exist (src/lib/resources-hub.ts)`);
			return g;
		});
		return { ...c, href: hubPath(c), groups, total, coreItems: core };
	});
	const lost = [...new Set(guides.filter((g) => !homed.has(g.id)).map((g) => g.id.split('/')[0]))].filter((s) => SECTION_LABELS[s]);
	if (lost.length) throw new Error(`Learn/Get Paid: section(s) ${lost.join(', ')} are not in any choice in src/lib/resources-hub.ts`);
	return { choices: filled, total: guides.length };
}
