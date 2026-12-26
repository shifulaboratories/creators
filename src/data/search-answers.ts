/**
 * What people actually type, and the guide that answers it best. The search box
 * puts that guide first (src/components/Search.astro). Keyed by the page's path
 * without slashes at either end. Write phrases the way a creator would say them;
 * the guide's own title and description already count, so don't repeat them.
 */
export const SEARCH_ANSWERS: Record<string, string[]> = {
	'deals/pricing': ['how much should i charge', 'what to charge', 'rates', 'rate card', 'how much to ask for', 'price per post', 'cpm', 'how much for a reel', 'how much for a tiktok'],
	'rate-check': ['is this offer fair', 'check an offer', 'lowball', 'check my offer', 'is this a good offer'],
	'contract-check': ['check a contract', 'check my contract', 'red flags in contract', 'contract red flags'],
	'deals/gifted-offers': ['gifted collab', 'free product', 'pr package', 'unpaid collab', 'gifting', 'work for free'],
	'deals/negotiation': ['how to negotiate', 'counter offer', 'what to say to a brand', 'reply to a brand', 'low offer'],
	'deals/pitching-brands': ['how to get brand deals', 'reach out to brands', 'pitch email', 'media kit', 'find sponsors', 'get sponsored'],
	'deals/brand-deals': ['how do brand deals work', 'sponsorship', 'first brand deal', 'sponsored post'],
	'deals/usage-and-whitelisting': ['whitelisting', 'usage rights', 'spark ads', 'partnership ads', 'paid ads with my content'],
	'deals/exclusivity': ['non compete', 'competitor clause'],
	'deals/getting-paid': ['invoice', 'late payment', 'brand wont pay', 'net 30', 'net 60', 'chase payment'],
	'deals/disclosure': ['ftc', 'do i have to say ad', 'ad disclosure', 'hashtag ad'],
	'deals/agencies-and-commissions': ['what percent do agencies take', 'agency commission', 'manager percentage'],
	'team/when-to-get-a-manager': ['do i need a manager', 'should i get a manager', 'when to sign'],
	'team/vetting-a-manager': ['is this agency legit', 'questions to ask a manager', 'bad manager'],
	'team/rosters': ['who is their manager', 'who reps', 'who manages', 'find a creators manager'],
	'team/agency-directory': ['talent agencies', 'list of agencies', 'management companies'],
	'team/hiring': ['hire an editor', 'video editor cost', 'assistant', 'thumbnail designer'],
	'algorithms/how-recommenders-work': ['how does the algorithm work', 'algorithm'],
	'algorithms/how-posts-go-viral': ['how to go viral', 'go viral', 'viral'],
	'algorithms/what-to-optimize': ['what matters most', 'watch time', 'shares or likes'],
	'algorithms/myths': ['shadowban', 'shadowbanned', 'best time to post', 'hashtags'],
	'grow/niche': ['pick a niche', 'what should i post about', 'niche'],
	'grow/hooks': ['hook ideas', 'first three seconds', 'opening line'],
	'grow/cadence': ['how many times a day should i post', 'posting schedule', 'how often'],
	'grow/analytics': ['views dropped', 'low views', 'reach dropped', 'insights'],
	'grow/clipping': ['clippers', 'clip farm', 'pay for clips'],
	'grow/repurposing': ['repost to other platforms', 'cross post'],
	start: ['how to start', 'im new', 'where do i start', 'become a creator', 'get more followers', 'how to grow'],
	'platforms/tiktok': ['creator rewards program', 'creator fund', 'tiktok shop', 'tiktok monetization'],
	'platforms/youtube': ['youtube monetization', 'adsense', 'partner program', 'shorts'],
	'platforms/instagram': ['reels', 'instagram growth', 'instagram bonuses'],
	'money/taxes-101': ['do i pay tax', 'taxes', '1099', 'self employment tax'],
	'money/write-offs': ['what can i deduct', 'deductions', 'expense'],
	'money/set-aside': ['quarterly taxes', 'how much to save for taxes'],
	'money/llc-vs-s-corp': ['do i need an llc', 'should i start an llc', 'business entity'],
	'money/monetization-paths': ['how to make money', 'ways to earn', 'make money'],
	'paywall/compare': ['onlyfans vs fanfix', 'best subscription platform', 'fan platform fees'],
	'protect/hacked': ['my account got hacked', 'locked out of my account', 'recover account'],
	'protect/banned': ['account banned', 'account disabled', 'appeal a ban', 'suspended'],
	'protect/impersonation': ['fake account', 'someone is using my photos'],
	'protect/content-removal': ['dmca', 'stolen video', 'leaked content', 'takedown'],
	'protect/copyright-strikes': ['copyright strike', 'music claim', 'can i use this song'],
	'protect/scams': ['is this brand legit', 'fake brand email', 'phishing', 'scam'],
	'stack/directory': ['apps', 'software', 'best editing app', 'link in bio', 'scheduler'],
	creators: ['what camera does', 'what do creators use', 'gear'],
	news: ['whats new', 'updates', 'latest changes'],
};

/** Shown before anyone types: the questions creators bring most often. */
export const POPULAR: { q: string; href: string }[] = [
	{ q: 'How much should I charge?', href: '/deals/pricing/' },
	{ q: 'What do I say to a low offer?', href: '/deals/negotiation/' },
	{ q: 'How do I get brand deals?', href: '/deals/pitching-brands/' },
	{ q: 'Do I need a manager?', href: '/team/when-to-get-a-manager/' },
	{ q: 'How does the algorithm work?', href: '/algorithms/how-recommenders-work/' },
	{ q: 'How do taxes work?', href: '/money/taxes-101/' },
];
