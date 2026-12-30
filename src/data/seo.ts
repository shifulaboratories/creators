/**
 * Search-result overrides, applied in src/route-data.ts. Use when a page's
 * on-page title or summary is right for readers but weak in Google: a one-word
 * section name, or a summary over 160 characters that gets cut off.
 * Keys are docs ids. Titles under ~60 characters; descriptions 70 to 160.
 * Leave the page's own frontmatter alone so content PRs don't conflict.
 */
export const SEO: Record<string, { title?: string; description?: string }> = {
	// One-word section and platform pages
	grow: {
		title: 'How to grow as a creator: niche, hooks, formats, analytics',
		description: 'How audiences actually grow: a clear niche, strong first seconds, formats that fit each feed, a pace you can keep, and the numbers worth reading.',
	},
	earn: { title: 'How creators make money: every income stream compared' },
	team: { title: 'Building a creator team: managers, agents and first hires' },
	stack: { title: 'Creator tools and gear: the stack at every budget' },
	guides: { title: 'All creator guides: search algorithms, deals, taxes and more' },
	'platforms/tiktok': { title: 'TikTok for creators: how the For You feed works and pays' },
	'platforms/x': { title: 'X (Twitter) for creators: the algorithm and payouts' },
	'platforms/twitch': { title: 'Twitch for creators: discovery, subs and payouts' },
	'paywall/fanvue': { title: 'Fanvue review for creators: fees, payouts and rules' },
	'paywall/fanfix': { title: 'Fanfix review for creators: fees, payouts and rules' },

	// Platform news hubs: match "<platform> algorithm update" searches
	'news/instagram': { title: 'Instagram algorithm updates and creator news' },
	'news/tiktok': { title: 'TikTok algorithm updates and creator news' },
	'news/youtube': { title: 'YouTube algorithm and Partner Program updates' },
	'news/facebook': { title: 'Facebook algorithm updates and creator news' },
	'news/linkedin': { title: 'LinkedIn algorithm updates and creator news' },
	'news/x': { title: 'X (Twitter) algorithm updates and creator news' },

	// Summaries that Google would cut off
	'money/llc-vs-s-corp': {
		description: 'What a sole proprietorship, an LLC and an S corp each change for a creator, and a calculator to see if an S corp would save you anything.',
	},
	'underground/username-trading': {
		description: 'Why short “OG” handles sell for thousands, how they get stolen through SIM swaps and extortion, and what happened when the platforms cracked down.',
	},
	'grow/hooks': {
		description: 'Most viewers decide in the first seconds. Eight hook patterns to try, how to read your retention curve, and why a hook that lies costs you reach.',
	},
	'grow/repurposing': {
		description: 'Turn one idea into Shorts, Reels, TikToks, carousels and X posts without being down-ranked for unoriginal content or watermarks.',
	},
	'grow/formats': {
		description: 'Turn one-off posts into series people come back for, pick the right format for each feed, and check current length and originality rules.',
	},
	'grow/experiments': {
		description: 'Test instead of guessing: YouTube Test & Compare, Instagram Trial Reels, a simple TikTok method, and a planner that turns a hunch into a fair test.',
	},
	'grow/cadence': {
		description: 'What data on millions of posts says about how often to post, why steady beats bursts, and why posting time matters less than you think.',
	},
	'grow/analytics': {
		description: 'The numbers that actually matter on YouTube, Instagram and TikTok, the ones to ignore, and what to check when a post underperforms.',
	},
	platforms: {
		description: 'Seven focus platforms plus five more, side by side: what each rewards, which formats work, and how creators get paid. Sourced from the platforms.',
	},
	'platforms/facebook': {
		description: 'How Facebook picks what to recommend, why original Reels win, how viewers steer their feed, and how Content Monetization and Fast Track pay.',
	},
	'about/disclaimers': {
		description: 'What this site is and isn’t: educational information, not legal, tax or financial advice, and what to know before you act on anything here.',
	},

	// Long on-page titles (news headlines, hubs, teardowns): shorter for search results
	learn: { title: 'Grow an audience: algorithms, platforms and account safety' },
	'get-paid': { title: 'How creators get paid: brand deals, rates, paywalls, taxes' },
	'tools/sponsorship-rate-calculator': { title: 'Sponsorship rate calculator: price a post from views' },
	'insider/kylie-cosmetics': { title: 'Kylie Cosmetics teardown: the $600M sale, by the numbers' },
	'insider/rhode': { title: 'rhode teardown: from 10 products to a $1 billion sale' },
	'news/tiktok/us-joint-venture': { title: 'TikTok US joint venture: the algorithm gets retrained' },
	'news/x/x-engagement-asks': { title: 'X ranking: posts that fish for replies lose the credit' },
	'news/tiktok/tiktok-shop-links-under-1000': { title: 'TikTok Shop links open to US creators under 1K' },
	'news/x/x-explicit-content-consent': { title: 'X terms 2027: consent and age rule for explicit posts' },
	'news/x/x-video-kickstart-bonus': { title: 'X Video Kickstart Bonus and new vertical video editor' },
	'news/facebook/your-algorithm-controls': { title: 'Facebook lets people describe what they want in the feed' },
	'news/facebook/fast-track-college': { title: 'Facebook Creator Fast Track opens to college creators' },
	'news/facebook/creator-dashboard-web': { title: 'Facebook Creator Dashboard comes to the web' },
	'news/facebook/facebook-mass-produced-content': { title: 'Facebook can cut pay for mass-produced posts' },
	'news/facebook/facebook-ai-labels': { title: 'Facebook stops recommending unlabeled realistic AI' },
	'news/linkedin/ai-slop-button': { title: 'LinkedIn adds a "seems like AI slop" button' },
	'news/linkedin/linkedin-in-stream-ads-advice-sessions': { title: 'LinkedIn tests In-Stream Ads pay and paid Advice Sessions' },
	'news/youtube/youtube-ai-music-payouts': { title: 'YouTube stops paying fully AI songs from subscriptions' },
	'news/youtube/youtube-collabs-channel-tabs': { title: 'YouTube collabs will show on both channels by default' },
	'news/youtube/youtube-dynamic-thumbnails': { title: 'YouTube lets you test up to three thumbnails per video' },
	'news/youtube/youtube-shopping-noon': { title: 'YouTube Shopping adds noon for UAE and Saudi creators' },
	'news/youtube/youtube-view-counting': { title: 'How YouTube counts views now: first frame and co-views' },
	'news/youtube/youtube-partner-program-2027': { title: 'YouTube Partner Program requirements change Feb 1, 2027' },
	'news/instagram/instagram-teen-following-feed': { title: 'Instagram teens can switch to a following-only feed' },
	'news/instagram/eu-reporting-appeals': { title: 'Meta must simplify reports and appeals in the EU' },
	'news/instagram/instagram-unlabeled-ai-content': { title: 'Unlabeled realistic AI loses reach on Instagram and Facebook' },
	'news/instagram/instagram-content-protection': { title: 'Instagram content protection opens to creators' },
	'news/instagram/instagram-amazon-affiliate-links': { title: 'Instagram adds Amazon affiliate links to Reels and posts' },
};
