/**
 * Rate Check → "Check an offer": reads a pasted brand offer (email or DM) in the
 * browser, pulls out the fee, deliverables and terms, and compares the fee per
 * deliverable with the published bands (money-data.ts) and, once there are enough,
 * the rates creators shared. Nothing pasted leaves the browser.
 */
import { addOns, bands, type Band, type Format, type Platform } from './money-data';

export type Deliverable = { platform: Platform; format: Format; count: number; label: string };
export type Term = { key: string; label: string; detail: string; ask: string; tone: 'add' | 'warn' | 'ok' };
export type Offer = { fee: number | null; currency: 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD'; product: boolean; vague: boolean; deliverables: Deliverable[]; terms: Term[] };

const WORD_NUM: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, single: 1, couple: 2 };

const n = (s: string | undefined) => (s ? (WORD_NUM[s.toLowerCase()] ?? Number(s)) : 1);

/** The patterns that name a deliverable. Order matters: more specific first. */
const DELIVERABLES: { re: RegExp; platform: Platform; format: Format; label: string }[] = [
	{ re: /(\d+|a|an|one|two|three|four|five|six|single|couple)?\s*(?:x\s*)?(?:dedicated\s+)?(?:youtube\s+)?(?:integration|sponsored\s+(?:segment|video|integration)|dedicated\s+video|youtube\s+video|pre-?roll|mid-?roll)s?/gi, platform: 'youtube', format: 'integration', label: 'YouTube sponsored video' },
	{ re: /(\d+|a|an|one|two|three|four|five|six|single|couple)?\s*(?:x\s*)?(?:ig\s+|instagram\s+)?reels?\b/gi, platform: 'instagram', format: 'reel', label: 'Instagram Reel' },
	{ re: /(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|single|couple)?\s*(?:x\s*)?(?:ig\s+|instagram\s+)?(?:story|stories|story\s+frames?)\b/gi, platform: 'instagram', format: 'story', label: 'Instagram Story' },
	{ re: /(\d+|a|an|one|two|three|four|five|six|single|couple)?\s*(?:x\s*)?(?:ig\s+|instagram\s+)?(?:feed\s+posts?|carousels?|static\s+posts?|grid\s+posts?)\b|(\d+|a|an|one|two|three|four|five|six|single|couple)?\s*(?:x\s*)?(?:ig|instagram)\s+posts?\b/gi, platform: 'instagram', format: 'feed', label: 'Instagram feed post' },
	{ re: /(\d+|a|an|one|two|three|four|five|six|single|couple)?\s*(?:x\s*)?(?:tik\s?toks?|tiktok\s+(?:videos?|posts?))\b/gi, platform: 'tiktok', format: 'video', label: 'TikTok video' },
];

/** The currency the offer is written in. Non-USD fees are compared as if they were dollars, and the page says so. */
export function findCurrency(text: string): Offer['currency'] {
	if (/€|\beur\b|\beuros?\b/i.test(text)) return 'EUR';
	if (/£|\bgbp\b|\bpounds?\b/i.test(text)) return 'GBP';
	if (/\bca\$|\bcad\b|canadian\s+dollars?/i.test(text)) return 'CAD';
	if (/\ba\$|\baud\b|australian\s+dollars?/i.test(text)) return 'AUD';
	return 'USD';
}

/** Biggest money amount in the text, e.g. "$1,500", "1.5k", "USD 2000", "2,000 dollars", "€400", "£1,000". */
export function findFee(text: string): number | null {
	const out: number[] = [];
	const re = /(?:\$|usd\s?|us\$|€|£|eur\s?|gbp\s?|cad\s?|aud\s?)\s?(\d{1,3}(?:[,.]\d{3})+|\d+(?:\.\d+)?)\s?(k\b)?|(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s?(k)?\s?(?:usd|dollars|eur|euros?|gbp|pounds|cad|aud|€|£)(?![a-z])/gi;
	for (const m of text.matchAll(re)) {
		const raw = (m[1] ?? m[3]).replace(/,/g, '');
		let v = Number(raw.replace(/\.(\d{3})$/, '$1'));
		if (m[2] || m[4]) v *= 1000;
		if (v >= 10 && v < 5e6) out.push(v);
	}
	// Bare "2.5k" counts as money unless it's an audience number ("10k followers").
	for (const m of text.matchAll(/(?<![\w$.])(\d+(?:\.\d+)?)k\b(?!\s*(?:followers|follows|subs|subscribers|views|likes|impressions|plays|fans|audience))/gi)) {
		const v = Number(m[1]) * 1000;
		if (v >= 100 && v < 5e6) out.push(v);
	}
	return out.length ? Math.max(...out) : null;
}

export function parseOffer(text: string): Offer {
	const t = text.replace(/ /g, ' ');
	const deliverables: Deliverable[] = [];
	let rest = t;
	for (const d of DELIVERABLES) {
		let count = 0;
		rest = rest.replace(d.re, (...args: any[]) => {
			// Patterns can have more than one count group; offset is second to last.
			const m: string = args[0];
			const offset: number = args[args.length - 2];
			const num: string | undefined = args.slice(1, -2).find((g) => typeof g === 'string' && g);
			// "whitelist the reel" refers back to one already counted.
			if (!num && /\b(?:the|that|this|those|these|each|every|per|your|same)\s*$/i.test(rest.slice(Math.max(0, offset - 12), offset))) return m;
			count += Math.min(n(num), 20);
			return ' '.repeat(m.length);
		});
		if (count) deliverables.push({ platform: d.platform, format: d.format, count, label: d.label });
	}
	// "a TikTok" on its own, or "post on TikTok", with nothing more specific.
	if (!deliverables.some((d) => d.platform === 'tiktok') && /\btik\s?tok\b/i.test(rest)) deliverables.push({ platform: 'tiktok', format: 'video', count: 1, label: 'TikTok video' });

	const terms: Term[] = [];
	const has = (re: RegExp) => re.test(t);
	const usage = t.match(/(?:usage|license|licen[cs]ing|repurpos\w*|organic\s+rights)[^.\n]{0,80}?(\d+)\s*(day|month|year)s?/i) ?? t.match(/(\d+)\s*(day|month|year)s?\s+(?:of\s+)?(?:usage|license|paid\s+usage|organic\s+usage)/i);
	if (has(/perpetu|in\s+perpetuity|forever|unlimited\s+usage|all\s+media|hereafter\s+devised|throughout\s+the\s+universe/i)) {
		terms.push({ key: 'usage', label: 'Usage forever', detail: 'The offer asks to use your content with no end date.', ask: 'Offer 90 days of organic usage in the base fee and price anything longer separately. Published benchmarks put usage at 30–50% on top of the base rate.', tone: 'warn' });
	} else if (usage || has(/usage\s+rights|licen[cs]e\s+(?:the\s+)?content|repost\s+on\s+(?:their|our)\s+(?:channels|site|website)|repurpos/i)) {
		terms.push({ key: 'usage', label: usage ? `Usage rights · ${usage[1]} ${usage[2]}${usage[1] === '1' ? '' : 's'}` : 'Usage rights', detail: 'The brand can reuse your content on its own channels.', ask: 'Usage is usually priced on top: published benchmarks put it at 30–50% of the base rate. Ask whether it’s included and for which channels.', tone: 'add' });
	}
	if (has(/whitelist|white-list|spark\s+ads?|partnership\s+ads?|paid\s+(?:media|ads?|amplification|boost)|boost(?:ing)?\s+(?:the\s+)?post|dark\s+post|run\s+(?:it\s+)?as\s+an?\s+ad|\b(?:use|run|put|feature|include)\b[^.\n]{0,50}?\b(?:in|as|for|into)\s+(?:our|their|its|the|paid|an?)?\s*(?:paid\s+|social\s+|digital\s+)?(?:ads?|advertising|ad\s+campaigns?)\b|paid\s+social|ad\s+campaigns?/i)) {
		const adDays = t.match(/(?:\bads?\b|advertising|whitelist\w*|spark\s+ads?|paid\s+social)[^.\n]{0,60}?(\d+)\s*(day|week|month|year)s?/i) ?? t.match(/(\d+)\s*(day|week|month|year)s?\s+(?:of\s+)?(?:paid\s+)?(?:ads?|whitelisting|ad\s+usage)/i);
		terms.push({ key: 'ads', label: adDays ? `Paid ads · ${adDays[1]} ${adDays[2]}${adDays[1] === '1' ? '' : 's'}` : 'Paid ads with your content', detail: 'The brand wants to run your content as an ad, from its account or yours (whitelisting, Spark Ads, partnership ads). Ads reach far more people than your post and are worth more.', ask: 'Price it separately (benchmarks: +30–50%), cap the days and the spend, and keep approval of the ad copy.', tone: 'add' });
	}
	const excl = t.match(/exclusiv\w*[^.\n]{0,60}?(\d+)\s*(day|week|month|year)s?/i) ?? t.match(/(\d+)\s*(day|week|month|year)s?\s+(?:of\s+)?(?:category\s+)?exclusiv/i);
	if (excl || has(/exclusiv|non-?compete|competitors?/i)) {
		terms.push({ key: 'excl', label: excl ? `Exclusivity · ${excl[1]} ${excl[2]}${excl[1] === '1' ? '' : 's'}` : 'Exclusivity', detail: 'You can’t work with competing brands for a while.', ask: 'Get the competitor list in writing and price it as the deals you’ll turn down. There’s no published benchmark, so many creators charge per month of exclusivity.', tone: 'add' });
	}
	const net = t.match(/net\s?-?(\d{2,3})/i);
	if (net) {
		const days = Number(net[1]);
		terms.push({ key: 'pay', label: `Paid Net ${days}`, detail: days > 30 ? `You get paid ${days} days after they receive your invoice.` : 'Payment within 30 days of invoice.', ask: days > 30 ? 'Ask for Net 30, or 50% up front. Long terms are common with agencies, but they’re a loan you’re giving the brand.' : 'Net 30 is standard. Ask for 50% up front if you haven’t worked with them before.', tone: days > 30 ? 'warn' : 'ok' });
	}
	if (has(/unlimited\s+(?:revisions|edits|rounds)/i)) terms.push({ key: 'rev', label: 'Unlimited revisions', detail: 'No cap on how many times they can ask for changes.', ask: 'Cap it at two rounds of revisions; more is billed or needs a new brief.', tone: 'warn' });
	if (has(/raw\s+(?:footage|files)|full\s+ownership|work\s+(?:made\s+)?for\s+hire|own\s+(?:all\s+)?(?:the\s+)?content|transfer\s+(?:of\s+)?(?:all\s+)?(?:rights|ownership)/i)) terms.push({ key: 'own', label: 'They want ownership or raw files', detail: 'Owning the content or the raw footage goes far beyond posting it.', ask: 'Keep ownership and grant a license instead. Raw footage is a separate line item.', tone: 'warn' });
	if (has(/(?:commission|affiliate|per\s+sale|rev(?:enue)?\s+share|cpa\b|performance[-\s]based)/i)) terms.push({ key: 'perf', label: 'Part of the pay depends on sales', detail: 'Commission or performance pay depends on things you don’t control.', ask: 'Keep a flat fee for the work and treat commission as a bonus on top.', tone: 'add' });
	const product = has(/gift(?:ed)?|free\s+(?:product|items?|samples?|stuff)|pr\s+(?:package|box)|seeding|product\s+(?:in\s+exchange|only|seeding)|send\s+you\s+(?:a|some|our)|in\s+exchange\s+for\s+(?:the\s+)?product/i);
	const vague = !deliverables.length && /\b(?:posts?|videos?|content|shorts?|feature|shout-?outs?|mentions?)\b/i.test(t);
	return { fee: findFee(t), currency: findCurrency(t), product, vague, deliverables, terms };
}

/** Published bands that cover this follower count, for one format. */
export function bandsFor(platform: Platform, format: Format, followers: number): Band[] {
	return ((bands[platform][format] ?? []) as Band[]).filter((b) => followers >= b.min && (b.max === null || followers < b.max));
}

const median = (xs: number[]) => {
	const s = [...xs].sort((a, b) => a - b);
	const m = s.length >> 1;
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * The fair range for one deliverable: the median low and median high of the bands
 * that cover this follower count. Stories fall back to 30–50% of a feed post when
 * no band covers the tier, and this is labelled as an estimate.
 */
export function rangeFor(platform: Platform, format: Format, followers: number): { lo: number; hi: number; estimate: boolean } | null {
	const bs = bandsFor(platform, format, followers);
	if (bs.length) {
		const lo = median(bs.map((b) => b.lo));
		const his = bs.map((b) => b.hi ?? b.lo * 2);
		return { lo, hi: Math.max(lo, median(his)), estimate: false };
	}
	if (format === 'story') {
		const feed = rangeFor('instagram', 'feed', followers);
		if (feed) return { lo: Math.round(feed.lo * 0.3), hi: Math.round(feed.hi * 0.5), estimate: true };
	}
	return null;
}

export const ADD_ON_RANGE = { lo: addOns[0].lo, hi: addOns[0].hi };
