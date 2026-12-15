/**
 * The six focus platforms side by side, topic by topic, for /platforms/compare/.
 * Every cell repeats what that platform's guide (src/content/docs/platforms/*.mdx) already
 * sources, plus Pew Research audience figures and format limits from each platform's help pages.
 * When a platform changes a program or a limit, change it here, in its guide and in
 * src/lib/monetization-rules.ts, then update CHECKED.
 */

export const CHECKED = 'Dec 15, 2026';

export type Tag = 'platform' | 'code' | 'research' | 'practitioner';
export type Src = { label: string; url: string };
export type Cell = { big: string; text: string; s: Tag; src: Src };
export type Topic = { key: string; label: string; question: string };
export type Platform = { key: string; name: string; tint: string; href: string; cells: Record<string, Cell> };

export const TOPICS: Topic[] = [
	{ key: 'pay', label: 'Get paid', question: 'Where the money comes from' },
	{ key: 'bar', label: 'Bar to join', question: 'What it takes before the platform pays you' },
	{ key: 'reach', label: 'Reach', question: 'Where new viewers come from' },
	{ key: 'rewards', label: 'What it rewards', question: 'The signal each platform names first' },
	{ key: 'formats', label: 'Formats', question: 'What to post, and how long it can be' },
	{ key: 'audience', label: 'Audience', question: 'Share of US adults who use it' },
];

const PEW: Src = { label: 'Pew Research Center, Social Media Fact Sheet (survey Jan 30 to Jun 18, 2026)', url: 'https://www.pewresearch.org/internet/fact-sheet/social-media/' };
const YPP: Src = { label: 'YouTube Help, YouTube Partner Program overview and eligibility', url: 'https://support.google.com/youtube/answer/72851' };
const TT_REWARDS: Src = { label: 'TikTok Newsroom, Introducing the new Creator Rewards Program, Mar 18, 2024', url: 'https://newsroom.tiktok.com/introducing-the-new-creator-rewards-program' };
const IG_RANK: Src = { label: 'Instagram, Instagram Ranking Explained, May 2023', url: 'https://about.instagram.com/blog/announcements/instagram-ranking-explained' };
const FB_FAST: Src = { label: 'Meta, Creator Fast Track, Mar 18, 2026 (updated Nov 13, 2026)', url: 'https://about.fb.com/news/2026/03/creator-fast-track-grow-your-audience-earn-money-on-facebook/' };
const X_OCR: Src = { label: 'X Help Center, Original Content Rewards Program', url: 'https://help.x.com/en/using-x/original-content-rewards' };
const LI_FEED: Src = { label: 'LinkedIn Engineering, Engineering the next generation of LinkedIn’s Feed, Mar 2026', url: 'https://www.linkedin.com/blog/engineering/feed/engineering-the-next-generation-of-linkedins-feed' };

export const PLATFORMS: Platform[] = [
	{
		key: 'youtube',
		name: 'YouTube',
		tint: 'youtube',
		href: '/platforms/youtube/',
		cells: {
			pay: { big: '55%', text: 'Of ad revenue on long videos, plus a share of the Shorts pool and YouTube Premium. Memberships, Super Chat, Super Thanks and Shopping on top.', s: 'platform', src: YPP },
			bar: { big: '500 / 1,000', text: '500 subscribers unlock fan money and Shopping. 1,000 subscribers plus 4,000 watch hours (or 10M Shorts views in 90 days) add ad revenue. The bar rises for new channels on Feb 1, 2027.', s: 'platform', src: YPP },
			reach: { big: 'Home + Up next', text: 'Recommendations drive more viewing than subscriptions or search, and YouTube says they don’t rely on who you know.', s: 'platform', src: { label: 'YouTube, Algorithm-based recommendations', url: 'https://www.youtube.com/howyoutubeworks/recommendations/' } },
			rewards: { big: 'Watch time they don’t regret', text: 'Clicks, watch time, shares, likes and dislikes, weighted by surveys asking viewers whether the video was worth it.', s: 'platform', src: { label: 'YouTube Blog, On YouTube’s recommendation system, 2021', url: 'https://blog.youtube/inside-youtube/on-youtubes-recommendation-system/' } },
			formats: { big: 'Long + Shorts', text: 'Long videos, Shorts up to 3 minutes (since Oct 15, 2024), podcasts and Live. Shorts views don’t count toward the 4,000 watch hours.', s: 'platform', src: { label: 'YouTube Help, Understand three-minute YouTube Shorts', url: 'https://support.google.com/youtube/answer/15424877' } },
			audience: { big: '84%', text: 'Of US adults, and 95% of 18 to 29 year olds. The widest reach of any platform Pew tracks.', s: 'research', src: PEW },
		},
	},
	{
		key: 'tiktok',
		name: 'TikTok',
		tint: 'tiktok',
		href: '/platforms/tiktok/',
		cells: {
			pay: { big: '1 min+', text: 'Creator Rewards pays for original videos over a minute, scored on originality, play duration, search value and engagement. Subscriptions, LIVE gifts and Shop on top.', s: 'platform', src: TT_REWARDS },
			bar: { big: '10K + 100K', text: '10,000 followers and 100,000 video views in the last 30 days, 18 or older, account in good standing, where the program is available.', s: 'platform', src: TT_REWARDS },
			reach: { big: 'For You', text: 'Ranked per viewer from what they watch in full, skip, like, share and comment on. Your video’s own view count is a signal too.', s: 'platform', src: { label: 'TikTok Help Center, How TikTok recommends content', url: 'https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content' } },
			rewards: { big: 'Watching in full', text: 'TikTok says interactions, including time spent watching, are generally weighted most for most people.', s: 'platform', src: { label: 'TikTok Help Center, How TikTok recommends content', url: 'https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content' } },
			formats: { big: 'Short to get found', text: 'Short videos to get found, videos over a minute to get paid, LIVE for gifts. TikTok says people spend half their time watching videos over a minute.', s: 'platform', src: TT_REWARDS },
			audience: { big: '37%', text: 'Of US adults, and 65% of 18 to 29 year olds. Roughly half of 18 to 29 year olds open it every day (Pew, 2025).', s: 'research', src: PEW },
		},
	},
	{
		key: 'instagram',
		name: 'Instagram',
		tint: 'instagram',
		href: '/platforms/instagram/',
		cells: {
			pay: { big: 'Brands first', text: 'Brand deals and Partnership Ads, then fan money (Subscriptions, Gifts on Reels, Badges in Lives), then invite-only bonuses.', s: 'platform', src: { label: 'Instagram for Creators, Subscriptions', url: 'https://creators.instagram.com/earn-money/subscriptions' } },
			bar: { big: 'No public number', text: 'Instagram doesn’t publish one follower threshold. Each tool shows whether you qualify in your Professional Dashboard.', s: 'platform', src: { label: 'Instagram for Creators, Subscriptions', url: 'https://creators.instagram.com/earn-money/subscriptions' } },
			reach: { big: 'Reels + Explore', text: 'Feed and Stories are mostly people who follow you. Reels and Explore are mostly accounts people don’t follow yet.', s: 'platform', src: IG_RANK },
			rewards: { big: 'Watch time, likes, sends', text: 'Mosseri, January 2025: the top three ranking signals, with sends slightly more important for reaching people who don’t follow you.', s: 'platform', src: { label: 'Social Media Today, Instagram shares algorithm insights for 2025', url: 'https://www.socialmediatoday.com/news/instagram-shares-algorithm-2025/738034/' } },
			formats: { big: 'Reels to 3 min', text: 'Reels to reach new people (up to 3 minutes since Jan 2025), carousels and photos for followers, Stories and DMs for fans. Trial Reels test on non-followers first.', s: 'platform', src: { label: 'Social Media Today, Instagram expands Reels length to 3 minutes, Jan 2025', url: 'https://www.socialmediatoday.com/news/instagram-officially-expands-reels-length-to-3-minutes/737766/' } },
			audience: { big: '51%', text: 'Of US adults, and 79% of 18 to 29 year olds. More women use it than men (Pew, 2025).', s: 'research', src: PEW },
		},
	},
	{
		key: 'facebook',
		name: 'Facebook',
		tint: 'facebook',
		href: '/platforms/facebook/',
		cells: {
			pay: { big: 'Nearly $3B', text: 'Paid to creators in 2025 through Content Monetization, which pays for Reels, Stories, photos and text posts on performance. 60% of payouts went to Reels.', s: 'platform', src: FB_FAST },
			bar: { big: 'Invite or 100K', text: 'Content Monetization is invite-only. With 100K+ followers on Instagram, TikTok or YouTube, Creator Fast Track guarantees $1,000 a month for three months ($3,000 at 1M+).', s: 'platform', src: FB_FAST },
			reach: { big: 'Feed + Reels', text: 'Feed ranks friends, groups and Pages people follow alongside “unconnected” posts from accounts they don’t follow, each with its own AI system.', s: 'platform', src: { label: 'Meta, How AI influences what you see on Facebook and Instagram, Jun 2023', url: 'https://about.fb.com/news/2023/06/how-ai-ranks-content-on-facebook-and-instagram/' } },
			rewards: { big: 'Worth their time', text: 'Predicted likes, comments, shares and watching, weighted by what people say in surveys is worth their time. Original posts win.', s: 'platform', src: { label: 'Meta Transparency Center, Facebook Feed AI system', url: 'https://transparency.meta.com/features/explaining-ranking/fb-feed/' } },
			formats: { big: 'Everything is a Reel', text: 'Since mid-2025 every new video is shared as a Reel, with no length or format limit. Every format can earn, but reposts end monetization.', s: 'platform', src: { label: 'Meta, Making it easier to create videos on Facebook, Jun 17, 2025', url: 'https://about.fb.com/news/2025/06/making-it-easier-create-videos-facebook/' } },
			audience: { big: '70%', text: 'Of US adults, and 69% of 18 to 29 year olds. Still the second-biggest reach, strongest with 30 to 49 year olds.', s: 'research', src: PEW },
		},
	},
	{
		key: 'x',
		name: 'X',
		tint: 'x',
		href: '/platforms/x/',
		cells: {
			pay: { big: 'Premium views', text: 'Original Content Rewards (since Sept 8, 2026) pays for views from Premium subscribers on the Home timeline, every two weeks from a $30 minimum. No published rate.', s: 'platform', src: X_OCR },
			bar: { big: '500K + 500', text: '500,000 Home impressions from verified users in 90 days, 500 verified followers, and your own Premium subscription. 18+, eligible country.', s: 'platform', src: X_OCR },
			reach: { big: 'Half strangers', text: 'In the 2023 code, about half of For You candidates came from accounts the viewer doesn’t follow. Those posts get a scoring discount.', s: 'code', src: { label: 'X Engineering, Twitter’s Recommendation Algorithm, 2023', url: 'https://blog.x.com/engineering/en_us/topics/open-source/2023/twitter-recommendation-algorithm' } },
			rewards: { big: 'Shares and replies', text: 'In the 2026 code a copy-link share is weighted 20, a reply or DM share 5, a follow 4 and a like 0.708. A report is −234.', s: 'code', src: { label: 'xai-org/x-algorithm on GitHub', url: 'https://github.com/xai-org/x-algorithm' } },
			formats: { big: 'Text, video to 4h', text: 'Posts, replies and threads. Free accounts upload video up to 2 min 20 s; Premium up to 4 hours on web and iOS.', s: 'platform', src: { label: 'X Help Center, About longer videos for X Premium subscribers', url: 'https://help.x.com/en/using-x/premium-longer-videos' } },
			audience: { big: '18%', text: 'Of US adults, and 31% of 18 to 29 year olds. Smallest of the six, and it leans male (Pew, 2025).', s: 'research', src: PEW },
		},
	},
	{
		key: 'linkedin',
		name: 'LinkedIn',
		tint: 'linkedin',
		href: '/platforms/linkedin/',
		cells: {
			pay: { big: 'Indirect', text: 'No open ad-revenue program. The money is consulting, courses, hiring and B2B brand deals, plus invite-only BrandLink and an In-Stream Ads test.', s: 'platform', src: { label: 'LinkedIn News, Helping brands expand their reach with video from top creators, 2025', url: 'https://news.linkedin.com/2025/helping-brands-expand-their-reach-in-new-ways-with-video-from-to' } },
			bar: { big: 'Invite only', text: 'BrandLink and the In-Stream Ads test are invite-only, and LinkedIn hasn’t published how creators are paid. Paid Advice Sessions need US Business Premium.', s: 'platform', src: { label: 'LinkedIn News, Helping brands expand their reach with video from top creators, 2025', url: 'https://news.linkedin.com/2025/helping-brands-expand-their-reach-in-new-ways-with-video-from-to' } },
			reach: { big: 'Matched by topic', text: 'One AI retrieval system matches members and posts by meaning, including posts from people you aren’t connected to.', s: 'platform', src: LI_FEED },
			rewards: { big: 'Long reads', text: 'The model predicts clicks, skips and long dwell (time spent compared with similar posts), plus likes, comments and shares.', s: 'research', src: { label: 'LinkedIn, LiRank: Industrial large scale ranking models at LinkedIn, 2024', url: 'https://arxiv.org/abs/2402.06859' } },
			formats: { big: 'Text, docs, video', text: 'Text posts, document carousels, video and newsletters. Your profile headline is read with every post, so it’s part of the format.', s: 'practitioner', src: LI_FEED },
			audience: { big: '31%', text: 'Of US adults, and 41% of 18 to 29 year olds. Smaller, but it’s people with jobs and budgets.', s: 'research', src: PEW },
		},
	},
];

export const TAG_TEXT: Record<Tag, string> = {
	platform: 'From the platform',
	code: 'From the code',
	research: 'From the research',
	practitioner: 'Creator-tested',
};

/** Every distinct source, for the page's source list and the Markdown copy. */
export const ALL_SOURCES: Src[] = [...new Map(PLATFORMS.flatMap((p) => Object.values(p.cells).map((c) => [c.src.url, c.src] as const))).values()];

/** The whole matrix as Markdown, for the .md copy of the page. */
export function matrixMarkdown(): string {
	const head = '| | ' + PLATFORMS.map((p) => p.name).join(' | ') + ' |\n|' + ' --- |'.repeat(PLATFORMS.length + 1);
	const body = TOPICS.map((t) => `| ${t.label} | ` + PLATFORMS.map((p) => `**${p.cells[t.key].big}.** ${p.cells[t.key].text}`).join(' | ') + ' |').join('\n');
	return `${head}\n${body}\n\nChecked ${CHECKED}. Sources: ` + ALL_SOURCES.map((s) => `[${s.label}](${s.url})`).join('; ') + '.';
}
