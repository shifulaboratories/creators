/**
 * Offline copies of the guides someone saved, and nothing else. Registered only
 * once a guide is saved (src/scripts/offline.ts) and removed when the list is empty.
 *
 * Never a source of stale pages: every page comes from the network first. The saved
 * copy shows only when the network fails or hangs. Hashed files (/_astro/) can't go
 * stale. /version.json, search and everything not saved are left alone.
 */
const CACHE = 'sc-offline-v1';
const OFFLINE = '/offline/';
const HANG = 5000;
const FILE = /\.(?:css|js|mjs|woff2|webp|avif|png|jpe?g|svg)$/;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

const get = async (path) => {
	const r = await fetch(path, { cache: 'no-cache' });
	if (!r.ok || r.redirected) throw new Error(`${r.status} ${path}`);
	return r;
};

/** The files a page needs: what its HTML names, then what those styles and scripts name. */
async function filesFor(html, cache, seen) {
	const todo = [...html.matchAll(/(?:src|href)="(\/[^"?#]+)/g)].map((m) => m[1]).filter((p) => FILE.test(p) || p.startsWith('/icons/'));
	while (todo.length) {
		const batch = [...new Set(todo.splice(0))].filter((p) => !seen.has(p));
		batch.forEach((p) => seen.add(p));
		await Promise.all(
			batch.map(async (p) => {
				try {
					let r = p.startsWith('/_astro/') ? await cache.match(p) : undefined;
					if (!r) {
						r = await get(p);
						await cache.put(p, r.clone());
					}
					if (/\.css$/.test(p)) for (const m of (await r.text()).matchAll(/url\(["']?(\/[^"')?#]+\.woff2)/g)) todo.push(m[1]);
					else if (/\.m?js$/.test(p)) for (const m of (await r.text()).matchAll(/["'](?:\.\/|\/_astro\/)([\w.-]+\.js)["']/g)) todo.push(`/_astro/${m[1]}`);
				} catch {}
			}),
		);
	}
}

async function keep(paths) {
	const cache = await caches.open(CACHE);
	const seen = new Set();
	for (const p of [OFFLINE, ...paths]) {
		seen.add(p);
		let page;
		try {
			page = await get(p);
			await cache.put(p, page.clone());
		} catch {
			page = await cache.match(p);
		}
		if (page) await filesFor(await page.text(), cache, seen);
	}
	for (const req of await cache.keys()) if (!seen.has(new URL(req.url).pathname)) await cache.delete(req);
}

self.addEventListener('message', (e) => {
	if (e.data?.type === 'keep') e.waitUntil(keep(e.data.paths));
	if (e.data?.type === 'forget') e.waitUntil(caches.delete(CACHE));
});

async function page(req, path) {
	const cache = await caches.open(CACHE);
	const saved = await cache.match(path);
	const net = fetch(req);
	try {
		if (!saved) return await net;
		const late = new Promise((done) => setTimeout(done, HANG));
		return (await Promise.race([net, late])) ?? saved;
	} catch {
		return saved ?? (await cache.match(OFFLINE)) ?? Response.error();
	}
}

async function file(req, path) {
	const cache = await caches.open(CACHE);
	if (path.startsWith('/_astro/')) return (await cache.match(path)) ?? fetch(req);
	try {
		return await fetch(req);
	} catch {
		return (await cache.match(path)) ?? Response.error();
	}
}

self.addEventListener('fetch', (e) => {
	const url = new URL(e.request.url);
	if (e.request.method !== 'GET' || url.origin !== location.origin) return;
	if (e.request.mode === 'navigate') e.respondWith(page(e.request, url.pathname));
	else if (FILE.test(url.pathname) && !url.pathname.startsWith('/pagefind/')) e.respondWith(file(e.request, url.pathname));
});
