/**
 * The site is static and read-only (William, 2026-12-06: no forms, submissions or
 * AI answers on the public site). This Worker only runs for /icons/* and /api/*
 * (see run_worker_first in wrangler.jsonc); everything else is served straight
 * from the built assets.
 *
 * /icons/<domain>  GET  → that site's app icon, fetched by us and cached, so visitors'
 *                  browsers never contact an icon service (ToolList.astro, CreatorSetups.astro)
 * /api/*           404. Rate Check, reviews, brand reports, office hours and the weekly
 *                  email API were removed on 2026-12-06; they're in git history before
 *                  that date if they come back. The D1 data was left in place.
 */

interface Env {
	ASSETS: { fetch: (r: Request) => Promise<Response> };
}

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
		if (url.pathname.startsWith('/api/')) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: { 'content-type': 'application/json' } });
		return env.ASSETS.fetch(req);
	},
};
