/**
 * One 3D object per section, shown on every page header in that section
 * (PageTitle.astro) so you know where you are at a glance. Names are files in
 * public/emoji/ or a platform tile (src/components/Icon3D.astro).
 */
const COVERS: Record<string, string> = {
	learn: 'books',
	'learn/grow': 'rocket',
	'learn/safety': 'shield',
	'get-paid': 'money-with-wings',
	'get-paid/brand-deals': 'handshake',
	'get-paid/money': 'bank',
	directory: 'card-index-dividers',
	algorithms: 'crystal-ball',
	platforms: 'mobile-phone',
	'platforms/instagram': 'instagram',
	'platforms/tiktok': 'tiktok',
	'platforms/youtube': 'youtube',
	'platforms/x': 'x',
	'platforms/facebook': 'facebook',
	'platforms/linkedin': 'linkedin',
	grow: 'rocket',
	strategy: 'bullseye',
	insider: 'briefcase',
	paywall: 'locked-with-key',
	deals: 'handshake',
	earn: 'money-with-wings',
	money: 'bank',
	team: 'necktie',
	protect: 'shield',
	'case-studies': 'movie-camera',
	stack: 'toolbox',
	reviews: 'star',
	underground: 'sunglasses',
	glossary: 'books',
	jobs: 'briefcase',
	news: 'newspaper',
	shortlist: 'glowing-star',
	tools: 'hammer-and-wrench',
	rates: 'money-bag',
	'rate-check': 'magnifying-glass',
	'contract-check': 'memo',
	start: 'seedling',
	creators: 'glowing-star',
};
/** Pages that already lead with their own picture: a creator, a tool's logo, a stage. */
const OWN_PICTURE = /^(creators|start|stack\/directory)\/[^/]+/;

export const coverFor = (id: string): string | undefined => {
	if (OWN_PICTURE.test(id) && !/^stack\/directory$/.test(id)) return undefined;
	return COVERS[id.split('/').slice(0, 2).join('/')] ?? COVERS[id.split('/')[0]];
};
