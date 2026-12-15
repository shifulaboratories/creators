/**
 * "Start here": one short, ordered reading path for each creator stage.
 * Stages are 0 to 10K, 10K to 100K and 100K+ (William, 2026-12-14).
 *
 * Each path is a few chapters of two to four guides, read in order. Shown at
 * /start/ (pick your size), /start/<id>/ (the path), on the home page, and as
 * a "Step N of M" strip at the end of each guide on a path. The build fails
 * if a guide id here stops existing, so update this list when guides merge.
 */
export type Chapter = { title: string; guides: string[] };
export type Stage = {
	id: string;
	/** Short label for tabs and pills. */
	short: string;
	/** Follower range in words, for headings. */
	range: string;
	title: string;
	/** The one thing that matters most at this size. */
	focus: string;
	icon: string;
	tint: string;
	chapters: Chapter[];
	/** Things people this size worry about too early, each with why. */
	skip: { what: string; why: string; href?: string }[];
	/** Signs you've outgrown this stage. */
	ready: string[];
	/** Every guide on the path, in reading order (filled in below). */
	guides: string[];
};

const STAGE_LIST: Omit<Stage, 'guides'>[] = [
	{
		id: 'under-10k',
		short: '0 to 10K',
		range: 'Under 10K followers',
		title: 'Find a format that works',
		focus: 'Money is small at this size, and that’s fine. Your job is to find one format people finish and share, then post it on a schedule you can actually keep.',
		icon: 'seedling',
		tint: 'var(--sc-accent-soft)',
		chapters: [
			{ title: 'Pick your lane', guides: ['grow/niche', 'algorithms/how-recommenders-work', 'protect/account-security'] },
			{ title: 'Make posts that travel', guides: ['grow/hooks', 'grow/formats', 'algorithms/keep-them-watching'] },
			{ title: 'Build the habit', guides: ['grow/cadence', 'grow/analytics'] },
			{ title: 'Your first brand offers', guides: ['deals/gifted-offers', 'deals/disclosure', 'protect/scams'] },
		],
		skip: [
			{ what: 'A manager', why: 'Managers earn a cut of deals. With few deals coming in, a good one has little reason to take you on.', href: '/team/when-to-get-a-manager/' },
			{ what: 'An LLC or S corp', why: 'Paperwork and fees before there is income to protect. Track what you earn and revisit it later.' },
			{ what: 'Buying followers or views', why: 'Fake engagement drags down your real numbers and brands check for it.', href: '/underground/fake-engagement/' },
		],
		ready: ['One format beats your average again and again, not just once', 'You’ve posted on the same schedule for a couple of months', 'Brands or other creators start messaging you first'],
	},
	{
		id: '10k-100k',
		short: '10K to 100K',
		range: '10K to 100K followers',
		title: 'Start getting paid',
		focus: 'Brands start calling. Learn to price, pitch and get paid on time before you sign anything long, and keep growing while you do.',
		icon: 'potted-plant',
		tint: 'var(--sc-accent)',
		chapters: [
			{ title: 'Price and pitch', guides: ['deals/brand-deals', 'deals/pricing', 'deals/pitching-brands'] },
			{ title: 'Sign without getting burned', guides: ['deals/negotiation', 'deals/usage-and-whitelisting', 'deals/getting-paid', 'protect/scams'] },
			{ title: 'Keep the money, keep growing', guides: ['money/set-aside', 'algorithms/turn-a-hit-into-an-audience'] },
		],
		skip: [
			{ what: 'Long exclusive deals', why: 'A long category exclusivity at this size can cost more in lost deals than it pays.', href: '/deals/exclusivity/' },
			{ what: 'Hiring a team', why: 'Do it yourself until you know which tasks actually eat your week.' },
			{ what: 'Chasing every platform', why: 'Win one first. Repurpose to others once the format is proven.', href: '/grow/repurposing/' },
		],
		ready: ['Deal requests come in faster than you can answer them', 'You’re saying no to offers, not hunting for them', 'Creator income is a real share of what you earn each year'],
	},
	{
		id: '100k-plus',
		short: '100K+',
		range: '100K followers and up',
		title: 'Run it like a business',
		focus: 'The risk now is bad contracts, the wrong team and tax you didn’t plan for. Protect what you’ve built, then give your best moments more reach.',
		icon: 'deciduous-tree',
		tint: 'var(--sc-accent-deep)',
		chapters: [
			{ title: 'Build the right team', guides: ['team/when-to-get-a-manager', 'team/manager-vs-agent-vs-lawyer', 'team/vetting-a-manager'] },
			{ title: 'Contracts that protect you', guides: ['deals/redline-a-contract', 'deals/exclusivity', 'team/sample-management-agreement'] },
			{ title: 'Grow the business', guides: ['money/llc-vs-s-corp', 'grow/clipping', 'protect/brand-management'] },
		],
		skip: [
			{ what: 'Signing the first manager who asks', why: 'Check who they rep and what deals they closed. The best ones can show you.', href: '/team/vetting-a-manager/' },
			{ what: 'Every brand that pays', why: 'Too many ads cost trust, and trust is what brands are paying for.' },
		],
		ready: ['You have a manager or agent you trust and a lawyer for contracts', 'Taxes are planned and paid quarterly, not a spring surprise', 'Your income doesn’t depend on one platform or one brand'],
	},
];

export const STAGES: Stage[] = STAGE_LIST.map((s) => ({ ...s, guides: s.chapters.flatMap((c) => c.guides) }));

/** Old ids (before 2026-12-14) to their closest new stage, for old #anchors. */
export const OLD_STAGE_IDS: Record<string, string> = { '10k-500k': '10k-100k', '500k-plus': '100k-plus' };

export const stagePath = (id: string) => `/start/${id}/`;

/** Every stage a guide appears in, with its step number (1-based). */
export function stagesFor(guideId: string) {
	return STAGES.flatMap((s) => {
		const i = s.guides.indexOf(guideId);
		return i < 0 ? [] : [{ stage: s, step: i + 1, total: s.guides.length, next: s.guides[i + 1] }];
	});
}
