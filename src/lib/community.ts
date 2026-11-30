/**
 * Community features that take input from creators: agency and manager reviews,
 * "who's paying" brand reports, office-hours requests and the weekly email signup.
 * Shared by the pages and the API (worker/index.ts) so both agree on what's valid.
 *
 * Every review and brand report is held for a person to read before it shows.
 * Nothing here stores a name, handle or IP. Office hours and the email list store
 * an email address, because we have to be able to reply. See /about/privacy/.
 */

/* ───────────── Agency and manager reviews ───────────── */

export const REVIEW_KINDS = [
	['manager', 'Manager or management company'],
	['agency', 'Talent agency'],
	['network', 'Network or MCN'],
	['chatting', 'Chatting or OnlyFans agency'],
	['other', 'Something else'],
] as const;

/** What each 1–5 score means. Keep labels short; they show on phones. */
export const REVIEW_SCORES = [
	['pay', 'Paid me on time and in full'],
	['clear', 'Was open about fees and deal terms'],
	['deals', 'Brought me real work'],
	['contract', 'Contract was fair to get out of'],
	['talk', 'Easy to reach, answered straight'],
] as const;

export const REVIEW_TIERS = [
	['nano', 'Under 10K'],
	['micro', '10K–100K'],
	['macro', '100K–1M'],
	['mega', '1M+'],
] as const;

/** A company's reviews only show once it has this many approved, so a single creator can't be picked out. */
export const REVIEW_MIN_SHOWN = 3;

export type Review = {
	company: string;
	kind: string;
	tier: string;
	since: number;
	scores: Record<string, number>;
	recommend: boolean;
	commission: number | null;
	good: string;
	bad: string;
};

const clean = (s: unknown, max: number) =>
	typeof s === 'string'
		? s
				.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
				.replace(/\s+\n/g, '\n')
				.trim()
				.slice(0, max)
		: '';

/** Lowercase, no punctuation: "Night Media, Inc." → "night media inc". Used to group reviews. */
export const companyKey = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^a-z0-9 ]/g, '')
		.replace(/\s+/g, ' ')
		.trim();

// Things that would identify a person or invite a defamation claim we can't check.
const EMAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE = /\+?\d[\d\s().-]{8,}\d/;

export function validateReview(x: Record<string, unknown>): Review | string {
	const company = clean(x.company, 80);
	if (company.length < 2) return 'Name the agency or management company.';
	const kind = REVIEW_KINDS.find(([k]) => k === x.kind)?.[0];
	if (!kind) return 'Pick what kind of company it is.';
	const tier = REVIEW_TIERS.find(([k]) => k === x.tier)?.[0];
	if (!tier) return 'Pick your follower range.';
	const since = Math.round(Number(x.since));
	const year = new Date().getUTCFullYear();
	if (!Number.isFinite(since) || since < 2010 || since > year) return 'Pick the year you started working with them.';
	const raw = (x.scores ?? {}) as Record<string, unknown>;
	const scores: Record<string, number> = {};
	for (const [k] of REVIEW_SCORES) {
		const v = Math.round(Number(raw[k]));
		if (!(v >= 1 && v <= 5)) return 'Rate each of the five questions from 1 to 5.';
		scores[k] = v;
	}
	let commission: number | null = null;
	if (x.commission !== null && x.commission !== undefined && x.commission !== '') {
		const c = Math.round(Number(x.commission));
		if (!(c >= 0 && c <= 80)) return 'Commission should be a percentage between 0 and 80.';
		commission = c;
	}
	const good = clean(x.good, 600);
	const bad = clean(x.bad, 600);
	if (good.length + bad.length < 40) return 'Write a sentence or two about what it was like (40 characters or more).';
	if ([good, bad, company].some((t) => EMAIL.test(t) || PHONE.test(t))) return 'Please leave out emails and phone numbers.';
	return { company, kind, tier, since, scores, recommend: x.recommend === true, commission, good, bad };
}

/* ───────────── Who's paying creators now ───────────── */

export const PAY_TYPES = [
	['cash', 'Cash fee'],
	['cash_product', 'Cash plus product'],
	['commission', 'Commission or affiliate only'],
	['product', 'Free product only'],
] as const;

export const BRAND_CATEGORIES = ['Beauty', 'Fashion', 'Fitness', 'Food and drink', 'Tech and apps', 'Gaming', 'Finance', 'Travel', 'Home', 'Parenting', 'Health', 'Entertainment', 'B2B and software', 'Other'];

export const BRAND_PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'LinkedIn', 'X', 'Twitch', 'Podcast', 'Newsletter', 'Other'];

/** Reports older than this drop off the "right now" list. */
export const BRAND_WINDOW_DAYS = 90;

export type BrandReport = { brand: string; category: string; platform: string; tier: string; pay: string; via: string; paidOnTime: boolean | null };

export function validateBrand(x: Record<string, unknown>): BrandReport | string {
	const brand = clean(x.brand, 60);
	if (brand.length < 2) return 'Name the brand.';
	if (EMAIL.test(brand) || PHONE.test(brand)) return 'Just the brand name, please.';
	const category = BRAND_CATEGORIES.includes(String(x.category)) ? String(x.category) : '';
	if (!category) return 'Pick a category.';
	const platform = BRAND_PLATFORMS.includes(String(x.platform)) ? String(x.platform) : '';
	if (!platform) return 'Pick the platform.';
	const tier = REVIEW_TIERS.find(([k]) => k === x.tier)?.[0];
	if (!tier) return 'Pick your follower range.';
	const pay = PAY_TYPES.find(([k]) => k === x.pay)?.[0];
	if (!pay) return 'Pick how they paid.';
	const via = ['direct', 'agency', 'platform'].includes(String(x.via)) ? String(x.via) : 'direct';
	const paidOnTime = x.paidOnTime === true ? true : x.paidOnTime === false ? false : null;
	return { brand, category, platform, tier, pay, via, paidOnTime };
}

/* ───────────── Office hours ───────────── */

export const OH_STAGES = [
	['starting', 'Under 10K followers'],
	['growing', '10K–500K'],
	['established', '500K+'],
	['team', 'I manage or work for creators'],
] as const;

export const OH_TOPICS = ['A brand deal or contract', 'Finding or vetting a manager', 'Pricing and rates', 'Growth and strategy', 'Something else'];

export type OfficeHours = { name: string; email: string; handle: string; stage: string; topic: string; question: string };

const EMAIL_ONLY = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

export function validateOfficeHours(x: Record<string, unknown>): OfficeHours | string {
	const name = clean(x.name, 60);
	if (name.length < 1) return 'Add your first name.';
	const email = clean(x.email, 254).toLowerCase();
	if (!EMAIL_ONLY.test(email)) return 'Add an email we can reply to.';
	const handle = clean(x.handle, 80);
	const stage = OH_STAGES.find(([k]) => k === x.stage)?.[0];
	if (!stage) return 'Pick where you are right now.';
	const topic = OH_TOPICS.includes(String(x.topic)) ? String(x.topic) : '';
	if (!topic) return 'Pick a topic.';
	const question = clean(x.question, 1200);
	if (question.length < 30) return 'Tell us a bit more about your question (30 characters or more).';
	return { name, email, handle, stage, topic, question };
}

/* ───────────── The weekly email ───────────── */

export function validateEmail(x: Record<string, unknown>): string | null {
	const email = clean(x.email, 254).toLowerCase();
	return EMAIL_ONLY.test(email) ? email : null;
}
