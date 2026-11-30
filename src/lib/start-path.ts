/**
 * "Start here": one short, ordered reading path for each creator stage
 * (William, 2026-11-30). Shown at /start/ and as pills under the home search.
 * Keep each path to about eight guides; the build fails if a guide moves.
 */
export type Stage = {
	id: string;
	short: string;
	title: string;
	/** The one thing that matters most at this size. */
	focus: string;
	icon: string;
	tint: string;
	guides: string[];
};

export const STAGES: Stage[] = [
	{
		id: 'under-10k',
		short: 'Under 10K',
		title: 'Under 10K followers: find what works',
		focus: 'Money is small at this size. Your job is to find a format people finish and share, then post it on a schedule you can keep.',
		icon: 'seedling',
		tint: 'var(--sc-grow)',
		guides: ['grow/niche', 'grow/hooks', 'algorithms/how-recommenders-work', 'grow/formats', 'grow/cadence', 'grow/analytics', 'protect/account-security', 'earn/monetization-paths'],
	},
	{
		id: '10k-500k',
		short: '10K to 500K',
		title: '10K to 500K: start getting paid',
		focus: 'Brands start calling. Learn to price, negotiate and get paid on time before you sign anything long, and keep growing while you do.',
		icon: 'potted-plant',
		tint: 'var(--sc-deals)',
		guides: ['deals/pricing', 'deals/pitching-brands', 'deals/negotiation', 'deals/usage-and-whitelisting', 'deals/getting-paid', 'money/set-aside', 'algorithms/turn-a-hit-into-an-audience', 'team/when-to-get-a-manager'],
	},
	{
		id: '500k-plus',
		short: '500K+',
		title: '500K and up: run it like a business',
		focus: 'The risk now is bad contracts, the wrong team and tax you didn’t plan for. Protect the business you already have.',
		icon: 'deciduous-tree',
		tint: 'var(--sc-earn)',
		guides: ['team/manager-vs-agent-vs-lawyer', 'team/vetting-a-manager', 'deals/redline-a-contract', 'deals/exclusivity', 'money/llc-vs-s-corp', 'team/hiring', 'strategy/clipping', 'protect/brand-management'],
	},
];
