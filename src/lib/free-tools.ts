/**
 * Free tools: one landing page each under /tools/<slug>/ (src/content/docs/tools/).
 * Every tool runs in the reader's browser. Nothing is sent to a server, so a
 * million visitors cost the same as ten. Add a tool here and as an .mdx page;
 * the gallery (/tools/), the "More free tools" row and the structured data read this list.
 */
export type ToolGroup = 'paid' | 'grow' | 'business';
export type FreeTool = {
	slug: string;
	name: string;
	/** One line for cards: what you get. */
	blurb: string;
	group: ToolGroup;
	/** Section accent (src/styles/sections.css) and a one-glyph badge. */
	tint: string;
	glyph: string;
	/** The guide that explains the thinking behind it. */
	guide?: { label: string; href: string };
	isNew?: boolean;
	/** A per-platform version of another tool: own page, but not a separate card in the gallery. */
	variantOf?: string;
};

export const TOOL_GROUPS: { id: ToolGroup; label: string; text: string }[] = [
	{ id: 'paid', label: 'Get paid', text: 'Price a sponsored post' },
	{ id: 'grow', label: 'Grow', text: 'Check the number brands look at' },
	{ id: 'business', label: 'Business', text: 'Know what to put aside for taxes' },
];

export const FREE_TOOLS: FreeTool[] = [
	{
		slug: 'sponsorship-rate-calculator',
		name: 'Sponsorship price estimator',
		blurb: 'Price a sponsored post from your average views, then check it against published rates.',
		group: 'paid',
		tint: 'deals',
		glyph: '◈',
		guide: { label: 'Pricing your rates', href: '/deals/pricing/' },
	},
	{
		slug: 'engagement-rate-calculator',
		name: 'Engagement rate calculator',
		blurb: 'Your engagement rate by followers or by views, the way brands work it out.',
		group: 'grow',
		tint: 'grow',
		glyph: '↗',
		guide: { label: 'Read your analytics', href: '/grow/analytics/' },
	},
	{
		slug: 'creator-tax-calculator',
		name: 'Creator tax calculator',
		blurb: 'How much of every payment to put aside for taxes, and your quarterly payment.',
		group: 'business',
		tint: 'money',
		glyph: '¢',
		guide: { label: 'Set aside and pay quarterly', href: '/money/set-aside/' },
	},
];

/** Tools that get their own card (per-platform variants are linked from their main tool). */
export const GALLERY_TOOLS = FREE_TOOLS.filter((t) => !t.variantOf);

export const toolBySlug = (slug: string) => FREE_TOOLS.find((t) => t.slug === slug);
