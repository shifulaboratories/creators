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
 * /api/reviews     GET → approved agency/manager reviews, grouped by company (REVIEW_MIN_SHOWN+ only)
 *                  POST → one anonymous review, held as 'pending' until approved at /moderate/
 * /api/brands      GET → brands creators reported being paid by in the last BRAND_WINDOW_DAYS
 *                  POST → one anonymous report, held as 'pending'
 * /api/office-hours POST → a request to join office hours (name + email, so we can reply)
 * /api/subscribe   POST → an email for the weekly email, stored 'unconfirmed'. A confirmation email goes out
 *                  only when EMAIL_SENDING is 'on' and RESEND_API_KEY is set (see docs/community.md).
 * /api/confirm     GET ?t= → confirms an address from the link in that email
 * /api/unsubscribe GET or POST ?t= → deletes the address (POST is the one-click List-Unsubscribe)
 * /api/config      GET → the public Turnstile site key
 * /api/admin/*     the moderation queue, only with the ADMIN_TOKEN secret (Authorization: Bearer …)
 *
 * Privacy: no IP, name, handle, email or exact date is stored, only the month.
 * (Office hours and the email list are the exceptions: they keep an email so we can reply.)
 * Submissions count once Cloudflare Turnstile verifies them; without a Turnstile
 * secret they're kept as 'pending' for review and don't show in results.
 */
import { RC_MIN_BUCKET, RC_PLATFORMS, RC_SURVEY, RC_TIERS, REPORT_MIN, SURVEY_KEYS, pct, tierFor, validate } from '../src/lib/rate-check';
import { BRAND_WINDOW_DAYS, REVIEW_MIN_SHOWN, REVIEW_SCORES, companyKey, validateBrand, validateEmail, validateOfficeHours, validateReview } from '../src/lib/community';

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
	ADMIN_TOKEN?: string;
	/** Resend API key (secret). Email sends only when this is set AND EMAIL_SENDING is 'on'. */
	RESEND_API_KEY?: string;
	EMAIL_SENDING?: string;
	/** e.g. 'The Select Weekly <weekly@creators.select>' */
	EMAIL_FROM?: string;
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

/**
 * Shared front door for every form: rate limit, JSON body, honeypot, Turnstile.
 * Returns the body, or a Response to send back. `human` is true once Turnstile passed.
 */
async function intake(req: Request, env: Env, checkHuman = true): Promise<{ body: Record<string, unknown>; human: boolean } | Response> {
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
	let human = false;
	if (env.TURNSTILE_SECRET && checkHuman) {
		const form = new FormData();
		form.append('secret', env.TURNSTILE_SECRET);
		form.append('response', String(body.token ?? ''));
		const v = (await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })).json()) as { success: boolean };
		if (!v.success) return json({ error: 'We couldn’t confirm you’re a person. Reload and try again.' }, 400);
		human = true;
	}
	return { body, human };
}

const month = () => new Date().toISOString().slice(0, 7);

async function submit(req: Request, env: Env) {
	const got = await intake(req, env);
	if (got instanceof Response) return got;
	const { body, human } = got;
	const s = validate(body);
	if (typeof s === 'string') return json({ error: s }, 400);
	const status = human ? 'ok' : 'pending';
	const base = [s.platform, s.format, tierFor(s.followers), s.followers, s.rate, s.usage ? 1 : 0, s.niche, s.region, month(), 'community', status];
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

/* ───────────── Agency and manager reviews ───────────── */

type ReviewRow = {
	id: number; company: string; company_key: string; kind: string; tier: string; since: number;
	s_pay: number; s_clear: number; s_deals: number; s_contract: number; s_talk: number;
	recommend: number; commission: number | null; good: string; bad: string; reply: string | null; month: string; status: string;
};

async function listReviews(env: Env) {
	const res = await env.DB!.prepare("SELECT * FROM reviews WHERE status = 'ok' ORDER BY id DESC").all<ReviewRow>();
	const groups = new Map<string, ReviewRow[]>();
	for (const r of res.results ?? []) groups.set(r.company_key, [...(groups.get(r.company_key) ?? []), r]);
	const avg = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10;
	const companies = [...groups.values()].map((rows) => {
		const shown = rows.length >= REVIEW_MIN_SHOWN;
		const commissions = rows.map((r) => r.commission).filter((c): c is number => c !== null).sort((a, b) => a - b);
		return {
			key: rows[0].company_key,
			// Most recent approved spelling is the display name.
			name: rows[0].company,
			kind: rows[0].kind,
			n: rows.length,
			shown,
			...(shown && {
				scores: Object.fromEntries(REVIEW_SCORES.map(([k]) => [k, avg(rows.map((r) => (r as unknown as Record<string, number>)['s_' + k]))])),
				recommend: Math.round((rows.filter((r) => r.recommend).length / rows.length) * 100),
				commission: commissions.length >= REVIEW_MIN_SHOWN ? { lo: commissions[0], hi: commissions[commissions.length - 1] } : null,
				// Tier and start year are left out of each review so no one can be picked out.
				reviews: rows.map((r) => ({ good: r.good, bad: r.bad, recommend: !!r.recommend, month: r.month, reply: r.reply })),
			}),
		};
	});
	companies.sort((a, b) => Number(b.shown) - Number(a.shown) || b.n - a.n || a.name.localeCompare(b.name));
	return json({ min: REVIEW_MIN_SHOWN, companies, siteKey: env.TURNSTILE_SITE_KEY ?? null }, 200, 'public, max-age=300');
}

async function addReview(req: Request, env: Env) {
	const got = await intake(req, env);
	if (got instanceof Response) return got;
	const r = validateReview(got.body);
	if (typeof r === 'string') return json({ error: r }, 400);
	await env.DB!.prepare(
		'INSERT INTO reviews (company, company_key, kind, tier, since, s_pay, s_clear, s_deals, s_contract, s_talk, recommend, commission, good, bad, month) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)',
	)
		.bind(r.company, companyKey(r.company), r.kind, r.tier, r.since, r.scores.pay, r.scores.clear, r.scores.deals, r.scores.contract, r.scores.talk, r.recommend ? 1 : 0, r.commission, r.good, r.bad, month())
		.run();
	return json({ ok: true });
}

/* ───────────── Who's paying creators now ───────────── */

type BrandRow = { brand: string; brand_key: string; category: string; platform: string; pay: string; via: string; paid_on_time: number | null; day: string };

async function listBrands(env: Env) {
	const since = new Date(Date.now() - BRAND_WINDOW_DAYS * 864e5).toISOString().slice(0, 10);
	const res = await env.DB!.prepare("SELECT brand, brand_key, category, platform, pay, via, paid_on_time, day FROM brand_reports WHERE status = 'ok' AND day >= ?1 ORDER BY day DESC").bind(since).all<BrandRow>();
	const groups = new Map<string, BrandRow[]>();
	for (const r of res.results ?? []) groups.set(r.brand_key, [...(groups.get(r.brand_key) ?? []), r]);
	const brands = [...groups.values()].map((rows) => {
		const count = (xs: string[]) => Object.entries(xs.reduce<Record<string, number>>((m, x) => ((m[x] = (m[x] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(([k]) => k);
		const timed = rows.filter((r) => r.paid_on_time !== null);
		return {
			name: rows[0].brand,
			category: count(rows.map((r) => r.category))[0],
			n: rows.length,
			platforms: count(rows.map((r) => r.platform)),
			pay: count(rows.map((r) => r.pay)),
			onTime: timed.length >= 2 ? Math.round((timed.filter((r) => r.paid_on_time).length / timed.length) * 100) : null,
			// Month only, never the day.
			latest: rows[0].day.slice(0, 7),
		};
	});
	brands.sort((a, b) => b.n - a.n || b.latest.localeCompare(a.latest));
	return json({ days: BRAND_WINDOW_DAYS, brands, siteKey: env.TURNSTILE_SITE_KEY ?? null }, 200, 'public, max-age=300');
}

async function addBrand(req: Request, env: Env) {
	const got = await intake(req, env);
	if (got instanceof Response) return got;
	const b = validateBrand(got.body);
	if (typeof b === 'string') return json({ error: b }, 400);
	await env.DB!.prepare('INSERT INTO brand_reports (brand, brand_key, category, platform, tier, pay, via, paid_on_time, day) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)')
		.bind(b.brand, companyKey(b.brand), b.category, b.platform, b.tier, b.pay, b.via, b.paidOnTime === null ? null : b.paidOnTime ? 1 : 0, new Date().toISOString().slice(0, 10))
		.run();
	return json({ ok: true });
}

/* ───────────── Office hours and the weekly email ───────────── */

async function addOfficeHours(req: Request, env: Env) {
	const got = await intake(req, env);
	if (got instanceof Response) return got;
	const o = validateOfficeHours(got.body);
	if (typeof o === 'string') return json({ error: o }, 400);
	await env.DB!.prepare('INSERT INTO office_hours (name, email, handle, stage, topic, question, month) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
		.bind(o.name, o.email, o.handle || null, o.stage, o.topic, o.question, month())
		.run();
	return json({ ok: true });
}

const SITE = 'https://creators.select';
const sendingOn = (env: Env) => env.EMAIL_SENDING === 'on' && !!env.RESEND_API_KEY;

/** Sends one email through Resend. Returns false (and sends nothing) unless sending is switched on. */
async function sendEmail(env: Env, to: string, subject: string, html: string, text: string, token: string) {
	if (!sendingOn(env)) return false;
	const unsub = `${SITE}/api/unsubscribe?t=${token}`;
	const r = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
		body: JSON.stringify({
			from: env.EMAIL_FROM || 'The Select Weekly <weekly@creators.select>',
			to: [to],
			subject,
			html,
			text,
			headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
		}),
	});
	return r.ok;
}

function confirmEmail(token: string) {
	const link = `${SITE}/api/confirm?t=${token}`;
	const text = `Confirm you want The Select Weekly: ${link}\n\nOne email a week, five things that changed for creators, a source for each. If you didn't sign up, ignore this and we'll delete your address.`;
	const html = `<div style="font:16px/1.6 Helvetica,Arial,sans-serif;color:#1a1a1a;max-width:520px;margin:0 auto;padding:24px">
<p style="font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:12px;color:#6b6b6b">Select Creators · The Select Weekly</p>
<h1 style="font-size:24px;margin:0 0 12px">One tap to confirm</h1>
<p>You (or someone using this address) asked for The Select Weekly: five things that changed for creators each week, with a source for each.</p>
<p style="margin:24px 0"><a href="${link}" style="background:#0a0a0a;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600">Yes, send it to me</a></p>
<p style="font-size:13px;color:#6b6b6b">Didn't sign up? Ignore this email and we'll delete your address. We never sell or share the list.</p></div>`;
	return { subject: 'Confirm your spot on The Select Weekly', html, text };
}

async function subscribe(req: Request, env: Env) {
	// No Turnstile here: the signup sits on many pages, and the list is confirmed by email before anything is sent.
	const got = await intake(req, env, false);
	if (got instanceof Response) return got;
	const email = validateEmail(got.body);
	if (!email) return json({ error: 'That email doesn’t look right.' }, 400);
	// Same answer whether or not it was already on the list, so the form can't be used to check who's subscribed.
	const token = crypto.randomUUID();
	const res = (await env.DB!.prepare('INSERT OR IGNORE INTO subscribers (email, month, token) VALUES (?1, ?2, ?3)').bind(email, month(), token).run()) as { meta?: { changes?: number } };
	if (res.meta?.changes && sendingOn(env)) {
		const m = confirmEmail(token);
		if (await sendEmail(env, email, m.subject, m.html, m.text, token)) await env.DB!.prepare('UPDATE subscribers SET confirm_sent = 1 WHERE token = ?1').bind(token).run();
	}
	return json({ ok: true });
}

const TOKEN = /^[0-9a-f-]{36}$/;
const back = (q: string) => Response.redirect(`${SITE}/weekly/?${q}`, 303);

async function confirm(url: URL, env: Env) {
	const t = url.searchParams.get('t') ?? '';
	if (!TOKEN.test(t)) return back('link=bad');
	const res = (await env.DB!.prepare("UPDATE subscribers SET status = 'confirmed' WHERE token = ?1").bind(t).run()) as { meta?: { changes?: number } };
	return back(res.meta?.changes ? 'confirmed=1' : 'link=bad');
}

async function unsubscribe(req: Request, url: URL, env: Env) {
	const t = url.searchParams.get('t') ?? '';
	if (TOKEN.test(t)) await env.DB!.prepare('DELETE FROM subscribers WHERE token = ?1').bind(t).run();
	// Mail apps' one-click unsubscribe POSTs and expects a plain 200.
	return req.method === 'POST' ? json({ ok: true }) : back('unsubscribed=1');
}

/** Moderation: send the confirmation email to everyone who signed up before sending was switched on. */
async function sendConfirmations(env: Env) {
	if (!sendingOn(env)) return json({ error: 'Sending is off. Set RESEND_API_KEY and EMAIL_SENDING=on first.' }, 409);
	const rows = (await env.DB!.prepare("SELECT email, token FROM subscribers WHERE status = 'unconfirmed' AND confirm_sent = 0 LIMIT 40").all<{ email: string; token: string | null }>()).results ?? [];
	let sent = 0;
	for (const r of rows) {
		const token = r.token ?? crypto.randomUUID();
		if (!r.token) await env.DB!.prepare('UPDATE subscribers SET token = ?1 WHERE email = ?2').bind(token, r.email).run();
		const m = confirmEmail(token);
		if (await sendEmail(env, r.email, m.subject, m.html, m.text, token)) {
			await env.DB!.prepare('UPDATE subscribers SET confirm_sent = 1 WHERE email = ?1').bind(r.email).run();
			sent++;
		}
	}
	return json({ ok: true, sent, more: rows.length === 40 });
}

/** Moderation: confirmed addresses as CSV, to import into whatever sends the issues. */
async function exportSubscribers(env: Env) {
	const rows = (await env.DB!.prepare("SELECT email, month FROM subscribers WHERE status = 'confirmed' ORDER BY month").all<{ email: string; month: string }>()).results ?? [];
	const csv = 'email,signed_up\n' + rows.map((r) => `${r.email},${r.month}`).join('\n') + '\n';
	return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="select-weekly-confirmed.csv"', 'cache-control': 'no-store' } });
}

/* ───────────── Moderation (/moderate/) ───────────── */

function authorized(req: Request, env: Env) {
	if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 24) return false;
	const given = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
	if (given.length !== env.ADMIN_TOKEN.length) return false;
	let diff = 0;
	for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ env.ADMIN_TOKEN.charCodeAt(i);
	return diff === 0;
}

async function adminQueue(env: Env) {
	const db = env.DB!;
	const [reviews, brands, rates, hours, subs] = await Promise.all([
		db.prepare("SELECT * FROM reviews WHERE status = 'pending' ORDER BY id").all(),
		db.prepare("SELECT * FROM brand_reports WHERE status = 'pending' ORDER BY id").all(),
		db.prepare("SELECT * FROM rates WHERE status = 'pending' ORDER BY id").all(),
		db.prepare("SELECT * FROM office_hours WHERE status != 'done' ORDER BY id").all(),
		db.prepare('SELECT status, COUNT(*) AS n FROM subscribers GROUP BY status').all(),
	]);
	return json({ reviews: reviews.results, brands: brands.results, rates: rates.results, officeHours: hours.results, subscribers: subs.results, sending: sendingOn(env) });
}

const ACTIONS: Record<string, { table: string; set: Record<string, string> }> = {
	review: { table: 'reviews', set: { approve: 'ok', reject: 'rejected' } },
	brand: { table: 'brand_reports', set: { approve: 'ok', reject: 'rejected' } },
	rate: { table: 'rates', set: { approve: 'ok', reject: 'flagged' } },
	hours: { table: 'office_hours', set: { invite: 'invited', done: 'done' } },
};

async function adminAct(req: Request, env: Env) {
	let b: Record<string, unknown>;
	try {
		b = await req.json();
	} catch {
		return json({ error: 'Bad request' }, 400);
	}
	const kind = ACTIONS[String(b.kind)];
	const status = kind?.set[String(b.action)];
	const id = Math.round(Number(b.id));
	if (!kind || !status || !(id > 0)) return json({ error: 'Bad request' }, 400);
	await env.DB!.prepare(`UPDATE ${kind.table} SET status = ?1 WHERE id = ?2`).bind(status, id).run();
	// A moderator can merge spellings ("Night Media" → "night") or add the company's reply.
	if (b.kind === 'review' && typeof b.company === 'string' && b.company.trim()) {
		await env.DB!.prepare('UPDATE reviews SET company = ?1, company_key = ?2 WHERE id = ?3').bind(b.company.trim().slice(0, 80), companyKey(b.company), id).run();
	}
	if (b.kind === 'review' && typeof b.reply === 'string') {
		await env.DB!.prepare('UPDATE reviews SET reply = ?1 WHERE id = ?2').bind(b.reply.trim().slice(0, 800) || null, id).run();
	}
	if (b.kind === 'brand' && typeof b.brand === 'string' && b.brand.trim()) {
		await env.DB!.prepare('UPDATE brand_reports SET brand = ?1, brand_key = ?2 WHERE id = ?3').bind(b.brand.trim().slice(0, 60), companyKey(b.brand), id).run();
	}
	// Office-hours requests are deleted 90 days after they're marked done.
	await env.DB!.prepare("DELETE FROM office_hours WHERE status = 'done' AND month < ?1").bind(new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 7)).run();
	return json({ ok: true });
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
		const path = url.pathname.replace(/\/$/, '');
		const routes: Record<string, { GET?: () => Promise<Response>; POST?: () => Promise<Response> }> = {
			'/api/reviews': { GET: () => listReviews(env), POST: () => addReview(req, env) },
			'/api/brands': { GET: () => listBrands(env), POST: () => addBrand(req, env) },
			'/api/office-hours': { POST: () => addOfficeHours(req, env) },
			'/api/subscribe': { POST: () => subscribe(req, env) },
			'/api/confirm': { GET: () => confirm(url, env) },
			'/api/unsubscribe': { GET: () => unsubscribe(req, url, env), POST: () => unsubscribe(req, url, env) },
			'/api/admin/confirmations': { POST: () => sendConfirmations(env) },
			'/api/admin/subscribers.csv': { GET: () => exportSubscribers(env) },
			'/api/admin/queue': { GET: () => adminQueue(env) },
			'/api/admin/act': { POST: () => adminAct(req, env) },
		};
		// The Turnstile site key is public; forms without a list to load fetch it here.
		if (path === '/api/config' && req.method === 'GET') return json({ siteKey: env.TURNSTILE_SITE_KEY ?? null }, 200, 'public, max-age=300');
		const route = routes[path];
		if (route) {
			if (!env.DB) return json({ error: 'This isn’t connected here.' }, 503);
			if (path.startsWith('/api/admin/') && !authorized(req, env)) return json({ error: 'Not allowed' }, 401);
			const handler = route[req.method as 'GET' | 'POST'];
			return handler ? handler() : json({ error: 'Method not allowed' }, 405);
		}
		if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
		return env.ASSETS.fetch(req);
	},
};
