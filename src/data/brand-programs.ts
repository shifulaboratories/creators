/**
 * "Who's paying creators now": places where brands pay creators through an
 * official, public program. Every row links the company's own page or a
 * dated report. Checked: `checked` (YYYY-MM-DD). Re-check every 90 days; the
 * page shows a stale warning after that.
 *
 * Rules: official programs only, no affiliate links, no individual contacts.
 */
export type Program = {
	name: string;
	owner: string;
	kind: 'Marketplace' | 'Shopping commission' | 'Retail creator program';
	/** Who it's for and how money moves, one sentence. */
	what: string;
	/** Who can join, as the company states it. */
	who: string;
	url: string;
	source: string;
	/** Optional dated report about a recent change. */
	news?: { title: string; url: string; date: string };
	checked: string;
};

export const programs: Program[] = [
	{
		name: 'YouTube BrandConnect',
		owner: 'YouTube',
		kind: 'Marketplace',
		what: 'Brands find and pay YouTube creators for sponsored videos and Shorts inside YouTube, and can run the result as partnership ads.',
		who: 'Eligible YouTube Partner Program creators in supported countries opt in through YouTube Studio.',
		url: 'https://support.google.com/youtube/answer/9385307',
		source: 'YouTube Help: Get started with YouTube BrandConnect',
		news: { title: 'YouTube: a new era of brand and creator partnerships (NewFronts 2026)', url: 'https://blog.youtube/news-and-events/youtube-creator-partnerships-newfronts-2026/', date: '2026' },
		checked: '2026-11-30',
	},
	{
		name: 'TikTok One',
		owner: 'TikTok',
		kind: 'Marketplace',
		what: 'TikTok’s marketplace (formerly Creator Marketplace) where brands find creators, send campaign invites and pay for content.',
		who: 'Creators who meet TikTok One’s eligibility rules in supported markets.',
		url: 'https://ads.tiktok.com/resources/help/article/about-tiktok-one-for-creators',
		source: 'TikTok Business Help: About TikTok One for creators',
		news: { title: 'Tubefilter: TikTok One will pay creators for brand deals within 30 days', url: 'https://www.tubefilter.com/2026/09/29/tiktok-one-pay-creator-brand-deal-compensation/', date: '2026-09-29' },
		checked: '2026-11-30',
	},
	{
		name: 'Instagram creator marketplace',
		owner: 'Meta',
		kind: 'Marketplace',
		what: 'Brands search for Instagram creators, send paid partnership offers in the app, and can turn the posts into partnership ads.',
		who: 'Creator and business accounts in supported markets that meet Meta’s partner monetization policies.',
		url: 'https://business.instagram.com/blog/creatormarketplaceexpansion',
		source: 'Instagram for Business: creator marketplace expansion',
		news: { title: 'Meta: creator marketplace for brands and creators on Instagram', url: 'https://about.fb.com/news/2024/02/creator-marketplace-for-brands-and-creators-to-collaborate-on-instagram', date: '2024-02' },
		checked: '2026-11-30',
	},
	{
		name: 'Amazon Influencer Program',
		owner: 'Amazon',
		kind: 'Shopping commission',
		what: 'Creators get a storefront and earn commission on qualifying Amazon purchases from their recommendations and videos.',
		who: 'Creators with a YouTube, Instagram, TikTok or Facebook account who apply and are approved.',
		url: 'https://www.aboutamazon.com/news/retail/how-amazon-influencer-program-works',
		source: 'About Amazon: How the Amazon Influencer Program works',
		checked: '2026-11-30',
	},
	{
		name: 'Walmart Creator',
		owner: 'Walmart',
		kind: 'Retail creator program',
		what: 'Commission on Walmart sales from your links, plus paid brand campaigns posted inside the program.',
		who: 'Creators who apply and are approved; Walmart sets the criteria.',
		url: 'https://creator.walmart.com',
		source: 'Walmart Creator',
		news: { title: 'Walmart: evolving the Walmart Creator program together', url: 'https://corporate.walmart.com/news/2025/11/12/creators-at-the-core-evolving-the-walmart-creator-program-together', date: '2025-11-12' },
		checked: '2026-11-30',
	},
	{
		name: 'LTK',
		owner: 'LTK',
		kind: 'Shopping commission',
		what: 'Shoppable posts and storefronts that pay commission on sales across many retailers, plus brand campaigns for some creators.',
		who: 'Creators who apply and are accepted.',
		url: 'https://help.liketoknow.it/hc/en-us/articles/360000834554',
		source: 'LTK Help: How do I become an LTK creator?',
		checked: '2026-11-30',
	},
	{
		name: 'TikTok Shop affiliate',
		owner: 'TikTok',
		kind: 'Shopping commission',
		what: 'Commission on products sold through your videos and lives, with sellers able to offer higher rates or free samples.',
		who: 'Creators who meet TikTok Shop’s follower and age rules in markets where TikTok Shop runs.',
		url: 'https://business.tiktokshop.com/uk/blog/detail/10018122',
		source: 'TikTok Shop Academy',
		checked: '2026-11-30',
	},
];
