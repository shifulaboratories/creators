/**
 * The Resources directory (/resources/): eight big choices that every guide
 * section folds into (William, 2026-11-29: "simple directory where I click
 * where I want info on and we should consolidate options").
 *
 * A choice either opens an existing section page (Algorithm, Paywall, More
 * platforms) or a hub at /resources/<id>/ that gathers several sections in
 * one place. Every guide section must land in exactly one choice; the build
 * fails if a section is left out, so new sections can't quietly vanish.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { siInstagram, siTiktok, siYoutube } from 'simple-icons';
import { lineIcons, type Glyph } from './glyphs';
import { SECTION_LABELS } from './share';

type Doc = CollectionEntry<'docs'>;
export type HubGroup = { id: string; title: string; text?: string; href?: string; icon?: string; match: (id: string) => boolean };
export type ResourceChoice = {
	id: string;
	title: string;
	text: string;
	tint: string;
	glyph: Glyph;
	/** 3D emoji or platform tile (src/components/Icon3D.astro). */
	icon: string;
	/** An existing page to open instead of a hub. */
	page?: string;
	groups: HubGroup[];
};

const sec = (s: string) => (id: string) => id.startsWith(s + '/');
const line = (k: string): Glyph => ({ kind: 'line', d: lineIcons[k] });
const about = (p: string) => (id: string) => id.split('/').pop()!.split('-').includes(p) && !id.startsWith('news/');

export const CHOICES: ResourceChoice[] = [
	{
		id: 'general',
		icon: 'rocket',
		title: 'General',
		text: 'Grow on any app: niche, hooks, formats, strategy and keeping your account safe',
		tint: 'var(--sc-grow)',
		glyph: line('grow'),
		groups: [
			{ icon: 'chart-increasing', id: 'grow', title: 'Grow your audience', text: 'Niche, hooks, formats, cadence and analytics', href: '/grow/', match: sec('grow') },
			{ icon: 'bullseye', id: 'strategy', title: 'Strategy', text: 'Clipping, fan pages, turning views into sales', href: '/strategy/', match: sec('strategy') },
			{ icon: 'movie-camera', id: 'case-studies', title: 'Case studies', text: 'How top creators grew, in their own words', href: '/case-studies/', match: sec('case-studies') },
			{ icon: 'shield', id: 'protect', title: 'Protect your account', text: 'Hacked, banned, impersonated or scammed', href: '/protect/', match: sec('protect') },
			{ icon: 'camera', id: 'stack', title: 'Gear and software', text: 'What to buy at every budget', href: '/stack/', match: sec('stack') },
			{ icon: 'star', id: 'shortlist', title: 'The Shortlist', text: 'The few outside resources worth your time', href: '/shortlist/', match: sec('shortlist') },
			{ icon: 'sunglasses', id: 'underground', title: 'Underground', text: 'Gray markets, reported as journalism', href: '/underground/', match: sec('underground') },
		],
	},
	{
		id: 'algorithm',
		icon: 'crystal-ball',
		title: 'Algorithm',
		text: 'How feeds pick what people see, and how to make posts that travel',
		tint: 'var(--sc-algorithms)',
		glyph: line('algorithms'),
		page: '/algorithms/',
		groups: [{ id: 'algorithms', title: 'Make content that travels', href: '/algorithms/', match: sec('algorithms') }],
	},
	{
		id: 'instagram',
		icon: 'instagram',
		title: 'Instagram',
		text: 'Reels, carousels and Stories: the guide, the rates and the tools',
		tint: 'var(--sc-instagram)',
		glyph: { kind: 'brand', d: siInstagram.path },
		groups: [
			{ icon: 'instagram', id: 'guide', title: 'The Instagram guide', href: '/platforms/instagram/', match: (id) => id === 'platforms/instagram' },
			{ icon: 'receipt', id: 'rates', title: 'What Instagram creators charge', href: '/rates/', match: (id) => id.startsWith('rates/instagram') },
			{ icon: 'hammer-and-wrench', id: 'tools', title: 'Free tools', href: '/tools/', match: (id) => id.startsWith('tools/') && about('instagram')(id) },
		],
	},
	{
		id: 'tiktok',
		icon: 'tiktok',
		title: 'TikTok',
		text: 'The For You feed, Creator Rewards, rates and tools',
		tint: 'var(--sc-tiktok)',
		glyph: { kind: 'brand', d: siTiktok.path },
		groups: [
			{ icon: 'tiktok', id: 'guide', title: 'The TikTok guide', href: '/platforms/tiktok/', match: (id) => id === 'platforms/tiktok' },
			{ icon: 'receipt', id: 'rates', title: 'What TikTok creators charge', href: '/rates/', match: (id) => id.startsWith('rates/tiktok') },
			{ icon: 'hammer-and-wrench', id: 'tools', title: 'Free tools', href: '/tools/', match: (id) => id.startsWith('tools/') && about('tiktok')(id) },
		],
	},
	{
		id: 'platforms',
		icon: 'mobile-phone',
		title: 'More platforms',
		text: 'YouTube, Facebook, LinkedIn, X, Threads, Pinterest, Twitch and more',
		tint: 'var(--sc-youtube)',
		glyph: { kind: 'brand', d: siYoutube.path },
		page: '/platforms/',
		groups: [{ id: 'platforms', title: 'Platforms', href: '/platforms/', match: (id) => sec('platforms')(id) && !['platforms/instagram', 'platforms/tiktok'].includes(id) }],
	},
	{
		id: 'monetization',
		icon: 'money-with-wings',
		title: 'Monetization',
		text: 'Every way to get paid, what creators charge, taxes and free calculators',
		tint: 'var(--sc-earn)',
		glyph: line('earn'),
		groups: [
			{ icon: 'money-bag', id: 'earn', title: 'Ways to earn', text: 'Every income stream and what it really pays', href: '/earn/', match: sec('earn') },
			{ icon: 'receipt', id: 'rates', title: 'Creator rates', text: 'What creators charge, by platform and size', href: '/rates/', match: sec('rates') },
			{ icon: 'bank', id: 'money', title: 'Money basics', text: 'Taxes, set-asides, LLC vs S corp, banking', href: '/money/', match: sec('money') },
			{ icon: 'hammer-and-wrench', id: 'tools', title: 'Free tools', text: 'Media kit, invoice, rate and tax calculators', href: '/tools/', match: sec('tools') },
			{ icon: 'magnifying-glass', id: 'reviews', title: 'Tool reviews', text: 'Stan, Beacons, Linktree and more, with real fees', href: '/reviews/', match: sec('reviews') },
		],
	},
	{
		id: 'paywall',
		icon: 'locked-with-key',
		title: 'Paywall and subscriptions',
		text: 'Fanfix, OnlyFans, Patreon, Fanvue and chatting agencies',
		tint: 'var(--sc-paywall)',
		glyph: line('paywall'),
		page: '/paywall/',
		groups: [{ id: 'paywall', title: 'Paywall platforms', href: '/paywall/', match: sec('paywall') }],
	},
	{
		id: 'brand-deals',
		icon: 'handshake',
		title: 'Brand deals',
		text: 'Pitch, price, negotiate and sign, plus managers and agents',
		tint: 'var(--sc-deals)',
		glyph: line('deals'),
		groups: [
			{ icon: 'handshake', id: 'deals', title: 'Brand deals', text: 'Pitching, pricing, negotiating, contracts', href: '/deals/', match: sec('deals') },
			{ icon: 'briefcase', id: 'insider', title: 'Insider', text: 'Contracts explained, teardowns, the rate report', href: '/insider/', match: sec('insider') },
			{ icon: 'necktie', id: 'team', title: 'Managers, agents and your team', text: 'Who to sign with, what they take, first hires', href: '/team/', match: sec('team') },
		],
	},
];

/** Sections that belong to the site rather than to a Resources choice. */
const ELSEWHERE = new Set(['about', 'news', 'jobs', 'guides', 'glossary']);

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

export const hubPath = (c: ResourceChoice) => c.page ?? `/resources/${c.id}/`;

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
		return { ...c, href: hubPath(c), groups, total };
	});
	const lost = [...new Set(guides.filter((g) => !homed.has(g.id)).map((g) => g.id.split('/')[0]))].filter((s) => SECTION_LABELS[s]);
	if (lost.length) throw new Error(`Resources: section(s) ${lost.join(', ')} are not in any choice in src/lib/resources-hub.ts`);
	return { choices: filled, total: guides.length };
}
