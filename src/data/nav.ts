/**
 * The site's main navigation: one source for the top nav, its dropdowns and
 * the phone menu. Three items, in this order (William, 2026-11-30, after a
 * creator said "too much going on"): Learn, Get Paid, Directory.
 * Every guide section lives under Learn or Get Paid (src/lib/resources-hub.ts);
 * anything else is one search away. Don't add top-level items.
 */
/** `emoji`: a 3D icon for src/components/Icon3D.astro (emoji slug or platform). */
export type NavLink = { label: string; href: string; text?: string; icon?: string; emoji?: string };
/** A top-level item. With `links` it opens a dropdown; without, it's a plain link. */
export type NavGroup = { id: string; label: string; href: string; emoji?: string; chips?: NavLink[]; links?: NavLink[] };

export const NAV: NavGroup[] = [
	{
		id: 'learn',
		label: 'Learn',
		href: '/learn/',
		emoji: 'books',
		links: [
			{ label: 'Grow your audience', href: '/learn/grow/', text: 'Niche, hooks, formats, strategy, case studies', emoji: 'rocket' },
			{ label: 'How the algorithm works', href: '/algorithms/', text: 'What feeds reward, from primary sources', emoji: 'crystal-ball' },
			{ label: 'Platforms', href: '/platforms/', text: 'Instagram, TikTok, YouTube, LinkedIn, X and more', emoji: 'mobile-phone' },
			{ label: 'Account safety', href: '/learn/safety/', text: 'Hacked, banned, impersonated or scammed', emoji: 'shield' },
			{ label: 'What changed this month', href: '/news/', text: 'Platform changes in plain English', emoji: 'newspaper' },
			{ label: 'Start here', href: '/start/', text: 'A short path for your follower count', emoji: 'sparkles' },
		],
	},
	{
		id: 'paid',
		label: 'Get Paid',
		href: '/get-paid/',
		emoji: 'money-with-wings',
		links: [
			{ label: 'Brand deals', href: '/get-paid/brand-deals/', text: 'Price, negotiate, sign, and who to sign with', emoji: 'handshake' },
			{ label: 'Check an offer', href: '/rate-check/', text: 'Paste a brand offer or a contract and see if it’s fair', emoji: 'magnifying-glass' },
			{ label: 'Insider', href: '/insider/', text: 'Real contracts explained, teardowns, the rate report', emoji: 'briefcase' },
			{ label: 'What creators charge', href: '/rates/', text: 'Rates by platform and audience size', emoji: 'receipt' },
			{ label: 'Paywall and subscriptions', href: '/paywall/', text: 'Fanfix, OnlyFans, Patreon, Fanvue', emoji: 'locked-with-key' },
			{ label: 'Money and taxes', href: '/get-paid/money/', text: 'Ways to earn, set-asides, LLC vs S corp', emoji: 'bank' },
		],
	},
	{
		id: 'directory',
		label: 'Directory',
		href: '/directory/',
		emoji: 'card-index-dividers',
		links: [
			{ label: 'Creators', href: '/creators/', text: 'What top creators use and recommend', emoji: 'glowing-star' },
			{ label: 'Companies', href: '/team/agency-directory/', text: 'Agencies, managers and who they rep', emoji: 'office-building' },
			{ label: 'Tools', href: '/stack/directory/', text: 'Creator tools, with real prices and our take', emoji: 'toolbox' },
			{ label: 'Jobs', href: '/jobs/', text: 'Our own creator job board, coming soon', emoji: 'briefcase' },
		],
	},
];

/** Which item a path belongs to, for highlighting the top nav. */
export const groupFor = (path: string): string | undefined => {
	const p = path.replace(/\/?$/, '/');
	if (/^\/(directory|creators|team\/agency-directory|team\/rosters|stack\/directory|reviews|jobs)\//.test(p)) return 'directory';
	if (/^\/(get-paid|rate-check|contract-check|brands-paying|deals|insider|rates|paywall|earn|money|tools|team)\//.test(p)) return 'paid';
	if (/^\/(learn|start|guides|platforms|grow|strategy|algorithms|case-studies|shortlist|stack|protect|underground|news|glossary)\//.test(p)) return 'learn';
	return undefined;
};

/** The site is English-only (2026-11-30); kept so callers don't change. */
export function navFor(_locale?: string): NavGroup[] {
	return NAV;
}
