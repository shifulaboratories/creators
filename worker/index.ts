/**
 * The site is static. This Worker only runs for /api/* and /icons/* (see run_worker_first in
 * wrangler.jsonc); everything else is served straight from the built assets.
 *
 * /icons/<domain>  GET  → that site's app icon, fetched by us and cached, so visitors'
 *                  browsers never contact an icon service (ToolList.astro, CreatorSetups.astro)
 *
 * /api/rate-check  GET  ?platform=&format=  → per-tier quartiles, only for tiers with RC_MIN_BUCKET+ rates
 *                  POST {platform, format, followers, rate, usage, niche, region, token,
 *                        firstOffer?, usageTerm?, exclTerm?, paidWithin?, rep?, repPct?} → stores one anonymous rate
 *
 * /api/rate-check/report  GET ?year=YYYY → the Creator Rate Report: medians by platform and size, how much
 *                  first offers moved, usage, exclusivity, payment timing and rep cuts. Each figure only
 *                  once REPORT_MIN creators have answered that question.
 *
 * Privacy: no IP, name, handle, email or exact date is stored, only the month.
 * Submissions count once Cloudflare Turnstile verifies them; without a Turnstile
 * secret they're kept as 'pending' for review and don't show in results.
 */
import { RC_MIN_BUCKET, RC_PLATFORMS, RC_SURVEY, RC_TIERS, REPORT_MIN, SURVEY_KEYS, pct, tierFor, validate } from '../src/lib/rate-check';

// Just the parts of the D1 API this file uses (no @cloudflare/workers-types dependency).
interface D1Stmt {
	bind(...v: unknown[]): D1Stmt;
	all<T>(): Promise<{ results?: T[] }>;
	run(): Promise<unknown>;
}
interface D1Database {
	prepare(sql: string): D1Stmt;
}

interface Env {
	ASSETS: { fetch: (r: Request) => Promise<Response> };
	DB?: D1Database;
	SUBMIT_LIMIT?: { limit: (o: { key: string }) => Promise<{ success: boolean }> };
	TURNSTILE_SECRET?: string;
	TURNSTILE_SITE_KEY?: string;
}

const json = (body: unknown, status = 200, cache = 'no-store') =>
	new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });

async function summary(url: URL, env: Env) {
	const platform = url.searchParams.get('platform') ?? '';
	const format = url.searchParams.get('format') ?? '';
	const res = await env.DB!.prepare("SELECT tier, rate_usd FROM rates WHERE platform = ?1 AND format = ?2 AND status = 'ok' ORDER BY rate_usd").bind(platform, format).all<{ tier: string; rate_usd: number }>();
	const rows = res.results ?? [];
	const round = (n: number) => (n >= 1000 ? Math.round(n / 50) * 50 : Math.round(n / 10) * 10);
	const tiers = RC_TIERS.map((t) => {
		const xs = rows.filter((r) => r.tier === t.key).map((r) => r.rate_usd);
		if (xs.length < RC_MIN_BUCKET) return { tier: t.key, n: xs.length, shown: false };
		return { tier: t.key, n: xs.length, shown: true, p25: round(pct(xs, 0.25)), median: round(pct(xs, 0.5)), p75: round(pct(xs, 0.75)) };
	});
	return json({ platform, format, total: rows.length, min: RC_MIN_BUCKET, tiers, siteKey: env.TURNSTILE_SITE_KEY ?? null }, 200, 'public, max-age=300');
}

type ReportRow = {
	platform: string;
	tier: string;
	rate_usd: number;
	first_offer_usd: number | null;
	usage_term: string | null;
	excl_term: string | null;
	paid_within: string | null;
	rep: string | null;
	rep_pct: number | null;
};
const COLUMN: Record<string, keyof ReportRow> = { usageTerm: 'usage_term', exclTerm: 'excl_term', paidWithin: 'paid_within', rep: 'rep' };

/** The yearly report. Shares only aggregates, and only above REPORT_MIN answers each. */
async function report(url: URL, env: Env) {
	const year = /^\d{4}$/.test(url.searchParams.get('year') ?? '') ? url.searchParams.get('year')! : null;
	const sql = `SELECT platform, tier, rate_usd, first_offer_usd, usage_term, excl_term, paid_within, rep, rep_pct FROM rates WHERE status = 'ok'${year ? ' AND month LIKE ?1' : ''} ORDER BY rate_usd`;
	const run = async (q: string) => {
		const stmt = env.DB!.prepare(q);
		return (await (year ? stmt.bind(`${year}-%`) : stmt).all<ReportRow>()).results ?? [];
	};
	let rows: ReportRow[];
	try {
		rows = await run(sql);
	} catch {
		// Before migration 0002 the survey columns don't exist: report the fees only.
		rows = await run(sql.replace('first_offer_usd, usage_term, excl_term, paid_within, rep, rep_pct', 'NULL AS first_offer_usd, NULL AS usage_term, NULL AS excl_term, NULL AS paid_within, NULL AS rep, NULL AS rep_pct'));
	}
	const med = (xs: number[]) => pct([...xs].sort((a, b) => a - b), 0.5);
	const round = (n: number) => (n >= 1000 ? Math.round(n / 50) * 50 : Math.round(n / 10) * 10);

	const medians = RC_PLATFORMS.map((p) => ({
		platform: p.key,
		tiers: RC_TIERS.map((t) => {
			const xs = rows.filter((r) => r.platform === p.key && r.tier === t.key).map((r) => r.rate_usd);
			return xs.length < REPORT_MIN ? { tier: t.key, n: xs.length, shown: false } : { tier: t.key, n: xs.length, shown: true, median: round(med(xs)) };
		}),
	}));

	const offers = rows.filter((r) => r.first_offer_usd);
	const lifts = offers.map((r) => r.rate_usd / r.first_offer_usd! - 1);
	const negotiation =
		offers.length < REPORT_MIN
			? { n: offers.length, shown: false }
			: { n: offers.length, shown: true, medianLiftPct: Math.round(med(lifts) * 100), sharePaidMorePct: Math.round((lifts.filter((l) => l > 0.001).length / lifts.length) * 100) };

	const questions = Object.fromEntries(
		SURVEY_KEYS.map((k) => {
			const answers = rows.map((r) => r[COLUMN[k]] as string | null).filter(Boolean) as string[];
			if (answers.length < REPORT_MIN) return [k, { n: answers.length, shown: false }];
			const share = RC_SURVEY[k].options.map(([v, label]) => ({ key: v, label, pct: Math.round((answers.filter((a) => a === v).length / answers.length) * 100) }));
			return [k, { n: answers.length, shown: true, share }];
		}),
	);

	const cuts = rows.filter((r) => r.rep && r.rep !== 'none' && r.rep_pct !== null).map((r) => r.rep_pct!);
	const repCut = cuts.length < REPORT_MIN ? { n: cuts.length, shown: false } : { n: cuts.length, shown: true, median: Math.round(med(cuts)) };

	return json({ year, total: rows.length, min: REPORT_MIN, medians, negotiation, questions, repCut }, 200, 'public, max-age=900');
}

async function submit(req: Request, env: Env) {
	if (env.SUBMIT_LIMIT) {
		// The limiter keys on the connecting IP in memory only; it is never written anywhere.
		const { success } = await env.SUBMIT_LIMIT.limit({ key: req.headers.get('cf-connecting-ip') ?? 'anon' });
		if (!success) return json({ error: 'Too many in a row. Try again in a minute.' }, 429);
	}
	let body: Record<string, unknown>;
	try {
		body = await req.json();
	} catch {
		return json({ error: 'Something went wrong. Try again.' }, 400);
	}
	if (body.website) return json({ ok: true }); // honeypot field: bots fill it, people don't see it
	const s = validate(body);
	if (typeof s === 'string') return json({ error: s }, 400);
	let status = 'pending';
	if (env.TURNSTILE_SECRET) {
		const form = new FormData();
		form.append('secret', env.TURNSTILE_SECRET);
		form.append('response', String(body.token ?? ''));
		const v = (await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })).json()) as { success: boolean };
		if (!v.success) return json({ error: 'We couldn’t confirm you’re a person. Reload and try again.' }, 400);
		status = 'ok';
	}
	const month = new Date().toISOString().slice(0, 7);
	const base = [s.platform, s.format, tierFor(s.followers), s.followers, s.rate, s.usage ? 1 : 0, s.niche, s.region, month, 'community', status];
	try {
		await env.DB!.prepare(
			'INSERT INTO rates (platform, format, tier, followers, rate_usd, usage_rights, niche, region, month, source, status, first_offer_usd, usage_term, excl_term, paid_within, rep, rep_pct) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17)',
		)
			.bind(...base, s.firstOffer, s.usageTerm, s.exclTerm, s.paidWithin, s.rep, s.repPct)
			.run();
	} catch {
		// Survey columns not added yet (migrations/0002_rate_survey.sql): keep the rate, drop the extras.
		await env.DB!.prepare('INSERT INTO rates (platform, format, tier, followers, rate_usd, usage_rights, niche, region, month, source, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)')
			.bind(...base)
			.run();
	}
	return json({ ok: true, counted: status === 'ok' });
}

// Only real domain names, so this can't be pointed at anything else.
const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const ICON_SOURCE = (domain: string) => `https://twenty-icons.com/${domain}/64`;

async function icon(req: Request, domain: string) {
	if (!DOMAIN.test(domain) || domain.length > 100) return new Response('Not found', { status: 404 });
	const cache = (caches as unknown as { default: Cache }).default;
	const key = new Request(new URL(`/icons/${domain}`, req.url).toString());
	const hit = await cache.match(key);
	if (hit) return hit;
	let upstream: Response;
	try {
		upstream = await fetch(ICON_SOURCE(domain), { headers: { accept: 'image/*' } });
	} catch {
		return new Response('Not found', { status: 404, headers: { 'cache-control': 'public, max-age=3600' } });
	}
	const type = upstream.headers.get('content-type') ?? '';
	if (!upstream.ok || !type.startsWith('image/')) return new Response('Not found', { status: 404, headers: { 'cache-control': 'public, max-age=3600' } });
	const res = new Response(upstream.body, {
		headers: { 'content-type': type, 'cache-control': 'public, max-age=2592000', 'x-content-type-options': 'nosniff' },
	});
	await cache.put(key, res.clone());
	return res;
}

export default {
	async fetch(req: Request, env: Env): Promise<Response> {
		const url = new URL(req.url);
		const iconPath = url.pathname.match(/^\/icons\/([^/]+)\/?$/);
		if (iconPath && req.method === 'GET') return icon(req, iconPath[1].toLowerCase());
		if (url.pathname === '/api/rate-check' || url.pathname === '/api/rate-check/') {
			if (!env.DB) return json({ error: 'Rate Check isn’t connected here.' }, 503);
			if (req.method === 'GET') return summary(url, env);
			if (req.method === 'POST') return submit(req, env);
			return json({ error: 'Method not allowed' }, 405);
		}
		if (url.pathname === '/api/rate-check/report' || url.pathname === '/api/rate-check/report/') {
			if (!env.DB) return json({ error: 'Rate Check isn’t connected here.' }, 503);
			if (req.method === 'GET') return report(url, env);
			return json({ error: 'Method not allowed' }, 405);
		}
		if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
		return env.ASSETS.fetch(req);
	},
};
