/**
 * Home page copy per language (src/components/Home.astro). Spanish uses "tú",
 * Portuguese is Brazilian with "você". Machine-assisted: native review welcome.
 */
const en = {
	title: 'the creator playbook, minus the gurus',
	description: 'The free, open-source handbook for the creator economy, written by people who do the work.',
	eyebrow: 'Free, by creators, for creators',
	h1a: 'The creator playbook,',
	h1b: 'minus the gurus.',
	lead: 'How the algorithm really picks what gets seen, what a brand deal should pay, and how to run the business side. Every claim sourced, every affiliate link labeled, free forever.',
	langNote: '',
	facts: { label: 'At a glance', guides: 'guides', platforms: 'platforms', sourced: 'Every claim sourced' },
	find: 'Find a guide',
	popular: 'Popular guides',
	trustTitle: 'Free, and honest about it.',
	trust: [
		['Affiliate links are labeled', 'Right where they appear, never hidden in a footer.'],
		['A free option, every time', 'Every tool pick names a free or non-affiliate alternative.'],
		['Who is behind it', 'The team behind this site is building a talent agency. We say so up front.'],
	],
	cta: { find: 'Find a guide', kit: 'Make a media kit' },
	show: {
		pill: 'Fresh this week',
		title: 'Tools that do the work for you.',
		lead: 'Play with them right here. Everything is free, needs no sign-up, and links to the full version.',
		kit: { tag: 'Media kit builder', title: 'A media kit brands actually open.', text: 'Three looks, page, Story and Post sizes, and a PDF with working links in one tap.', looks: 'Media kit look', sample: 'Sample creator. Yours fills in from your numbers.', cta: 'Build yours free' },
		taste: { tag: 'Taste map', title: 'Watch a feed learn someone.', text: 'Tap what you like. See your spot move and your shortlist change, like the real feeds do.', mapLabel: 'A map of posts grouped by topic, with your spot on it', chipsLabel: 'React to a topic', topics: ['Skincare', 'Travel', 'Cooking', 'Comedy', 'Money', 'Fitness'], start: 'Tap a topic to react.', moved: 'The glowing posts are your new shortlist.', cta: 'Play the full version' },
		time: { tag: 'Platform timeline', title: 'Every change that mattered, dated and sourced.', cta: 'See the full timeline' },
		jobs: { tag: 'Jobs', open: 'open roles at {n} creator companies, updated daily', top: 'Hiring the most', cta: 'Browse jobs' },
		cases: { tag: 'Case studies', title: 'The one move that made them.', cta: 'Read the case studies' },
	},
	money: 'How we make money',
	contribute: 'Contribute on GitHub',
	footer: { label: 'Footer', about: 'About', standards: 'Editorial standards', corrections: 'Corrections', disclaimer: 'Educational information, not legal or financial advice.' },
};

export type HomeCopy = typeof en;


export const home: Record<'en', HomeCopy> = { en };
