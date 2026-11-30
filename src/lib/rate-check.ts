/**
 * Rate Check: anonymous, crowd-sourced brand-deal rates. Shared by the page
 * (src/pages/rate-check.astro) and the API (worker/index.ts), so both agree on
 * what a valid submission is. No names, handles, emails or IPs are stored.
 */
export const RC_PLATFORMS = [
	{ key: 'instagram', name: 'Instagram', formats: [['reel', 'Reel'], ['feed', 'Feed post or carousel'], ['story', 'Story']] },
	{ key: 'tiktok', name: 'TikTok', formats: [['video', 'Video']] },
	{ key: 'youtube', name: 'YouTube', formats: [['integration', 'Sponsored segment'], ['dedicated', 'Dedicated video'], ['short', 'Short']] },
] as const;

export const RC_TIERS = [
	{ key: 'nano', name: 'Nano', range: '1K–10K', min: 1e3, max: 1e4 },
	{ key: 'micro', name: 'Micro', range: '10K–100K', min: 1e4, max: 1e5 },
	{ key: 'macro', name: 'Macro', range: '100K–1M', min: 1e5, max: 1e6 },
	{ key: 'mega', name: 'Mega', range: '1M+', min: 1e6, max: Infinity },
] as const;

export const RC_NICHES = ['Beauty', 'Fashion', 'Fitness', 'Food', 'Gaming', 'Tech', 'Finance', 'Travel', 'Parenting', 'Lifestyle', 'Comedy', 'Education', 'Music', 'B2B', 'Other'];
export const RC_REGIONS = ['US', 'Canada', 'UK', 'Europe', 'Latin America', 'Asia-Pacific', 'Other'];

/** A bucket stays hidden until this many rates are in it, so no single deal can be picked out. */
export const RC_MIN_BUCKET = 5;

export const tierFor = (followers: number) => RC_TIERS.find((t) => followers >= t.min && followers < t.max)?.key ?? null;

/**
 * Optional survey questions (the "a bit more detail" fold). They feed the yearly
 * Creator Rate Report (src/pages/insider/rate-report.astro). Keys are stored as-is.
 */
export const RC_SURVEY = {
	usageTerm: { label: 'How long could the brand use it as an ad?', options: [['none', 'No ad usage'], ['30', 'Up to 30 days'], ['90', '31–90 days'], ['365', '91 days to 1 year'], ['forever', 'Longer, or forever']] },
	exclTerm: { label: 'How long were you exclusive?', options: [['none', 'Not exclusive'], ['30', 'Up to 30 days'], ['90', '31–90 days'], ['longer', 'Longer than 90 days']] },
	paidWithin: { label: 'How long did they take to pay?', options: [['30', 'Within 30 days'], ['60', '31–60 days'], ['90', '61–90 days'], ['later', 'More than 90 days'], ['unpaid', 'Still not paid']] },
	rep: { label: 'Who negotiated it?', options: [['none', 'Me'], ['manager', 'My manager'], ['agency', 'An agency or agent']] },
} as const;
export type SurveyKey = keyof typeof RC_SURVEY;
export const SURVEY_KEYS = Object.keys(RC_SURVEY) as SurveyKey[];

/** A report figure stays hidden until this many creators have answered that question. */
export const REPORT_MIN = 10;

export type Submission = {
	platform: string;
	format: string;
	followers: number;
	rate: number;
	usage: boolean;
	niche: string | null;
	region: string | null;
	firstOffer: number | null;
	repPct: number | null;
} & Record<SurveyKey, string | null>;

/** Returns a clean submission, or an error message for the reader. */
export function validate(x: Record<string, unknown>): Submission | string {
	const p = RC_PLATFORMS.find((p) => p.key === x.platform);
	if (!p) return 'Pick a platform.';
	if (!p.formats.some(([k]) => k === x.format)) return 'Pick a format.';
	const followers = Math.round(Number(x.followers));
	if (!Number.isFinite(followers) || followers < 1000 || followers > 1e9) return 'Followers must be at least 1,000.';
	const rate = Math.round(Number(x.rate));
	if (!Number.isFinite(rate) || rate < 10 || rate > 2_000_000) return 'Enter the rate in US dollars, between $10 and $2,000,000.';
	const niche = typeof x.niche === 'string' && RC_NICHES.includes(x.niche) ? x.niche : null;
	const region = typeof x.region === 'string' && RC_REGIONS.includes(x.region) ? x.region : null;
	const pick = (k: SurveyKey) => (RC_SURVEY[k].options.some(([v]) => v === x[k]) ? String(x[k]) : null);
	const survey = Object.fromEntries(SURVEY_KEYS.map((k) => [k, pick(k)])) as Record<SurveyKey, string | null>;
	let firstOffer: number | null = null;
	if (x.firstOffer !== undefined && x.firstOffer !== null && x.firstOffer !== '') {
		firstOffer = Math.round(Number(x.firstOffer));
		if (!Number.isFinite(firstOffer) || firstOffer < 10 || firstOffer > 2_000_000) return 'Enter the first offer in US dollars, or leave it blank.';
	}
	let repPct: number | null = null;
	if (survey.rep && survey.rep !== 'none' && x.repPct !== undefined && x.repPct !== null && x.repPct !== '') {
		repPct = Math.round(Number(x.repPct));
		if (!Number.isFinite(repPct) || repPct < 0 || repPct > 50) return 'Their cut should be a percentage between 0 and 50, or blank.';
	}
	return { platform: p.key, format: String(x.format), followers, rate, usage: x.usage === true, niche, region, firstOffer, repPct, ...survey };
}

/** Percentile of a sorted list, linear between neighbours. */
export function pct(sorted: number[], q: number) {
	const i = (sorted.length - 1) * q;
	const lo = Math.floor(i);
	return sorted[lo] + (sorted[Math.ceil(i)] - sorted[lo]) * (i - lo);
}
