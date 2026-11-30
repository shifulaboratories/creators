/**
 * How long a guide's facts stay trustworthy, and what happens when they don't.
 *
 * Every guide carries `lastReviewed` in its frontmatter: the day someone last
 * opened its sources and checked the page still matches them. Bump it only
 * when you have actually done that (a typo fix is not a re-check).
 *
 *   fresh  within the section's window          "Sources checked Nov 26, 2026"
 *   due    past the window                      amber note: re-check before acting on numbers
 *   stale  past twice the window, or no date    red note, and the page drops out of search
 *                                                engines (noindex) until someone re-checks it
 *
 * Builds run at least daily (the job feed commits to main every morning), so a
 * page goes due or stale on its own without anyone touching it.
 * `node scripts/content-audit.mjs` lists every due and stale page.
 *
 * Keep the windows in sync with WINDOWS in scripts/content-audit.mjs.
 */

/** Days a section's facts stay good. Platform rules move fast; tax law moves yearly. */
export const WINDOWS: Record<string, number> = {
	algorithms: 120,
	platforms: 120,
	grow: 180,
	strategy: 180,
	'case-studies': 365,
	deals: 180,
	rates: 180,
	earn: 180,
	paywall: 120,
	money: 365,
	team: 365,
	protect: 180,
	underground: 180,
	tools: 180,
	reviews: 180,
	shortlist: 365,
};

export type Freshness = {
	state: 'fresh' | 'due' | 'stale';
	checked?: Date;
	/** The day the page goes (or went) due. */
	dueOn?: Date;
	windowDays: number;
};

const DAY = 86_400_000;

/** `id` is the English page id without locale, like "algorithms/what-to-optimize". */
export function freshness(id: string, lastReviewed: Date | undefined, now = new Date()): Freshness | undefined {
	const section = id.split('/')[0];
	// Only guide sections are dated claims. About, news, glossary, directories and
	// other generated pages are not checked this way.
	if (!(section in WINDOWS)) return undefined;
	// Section front pages point to other pages rather than make claims.
	if (!id.includes('/')) return undefined;
	const windowDays = WINDOWS[section];
	if (!lastReviewed) return { state: 'stale', windowDays };
	const age = (now.getTime() - lastReviewed.getTime()) / DAY;
	const dueOn = new Date(lastReviewed.getTime() + windowDays * DAY);
	const state = age > windowDays * 2 ? 'stale' : age > windowDays ? 'due' : 'fresh';
	return { state, checked: lastReviewed, dueOn, windowDays };
}
