// Search health check for the built site (dist/). Run after `npm run build`:
//   npm run seo            # summary
//   npm run seo -- --all   # list every page behind each finding
// Reports, for pages in the sitemap:
//  - weak internal linking: pages that few other pages link to from their main
//    content (the header, footer and phone menu don't count, they're on every page)
//  - structured data: JSON-LD that doesn't parse, nodes without @type, Articles
//    missing headline/image/author/dates, duplicate main nodes, broken breadcrumbs
//  - images without alt text, and inline SVGs announced as images without a name
//  - missing or duplicate <title> / meta description, more than one <h1>
// Exits 1 only on hard errors (JSON-LD that doesn't parse, missing alt, no title),
// so CI can run it. Rules: docs/seo.md.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const ALL = process.argv.includes('--all');
const ORIGIN = 'https://creators.select';

const sitemap = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const fileOf = (p) => [join(DIST, p, 'index.html'), join(DIST, p.replace(/\/$/, '') + '.html')].find(existsSync);

const strip = (h) => h.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<style\b[\s\S]*?<\/style>/g, '');
/** The page's own content: <main>, minus the site chrome that sits inside it on some layouts. */
const mainOf = (html) => {
	const m = html.match(/<main\b[\s\S]*<\/main>/);
	return strip(m ? m[0] : html)
		.replace(/<nav\b[^>]*aria-label="Breadcrumb[\s\S]*?<\/nav>/gi, '');
};
const norm = (href, from) => {
	const u = href.replace(/&amp;/g, '&').replace(new RegExp(`^${ORIGIN}(?=/|$)`), '');
	if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u)) return undefined;
	const url = new URL(u || '/', 'https://x' + from);
	let p = decodeURIComponent(url.pathname);
	if (!p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p)) p += '/';
	return p;
};

const findings = new Map();
const flag = (kind, page, detail = '') => {
	if (!findings.has(kind)) findings.set(kind, []);
	findings.get(kind).push(detail ? `${page}  ${detail}` : page);
};
const HARD = new Set(['JSON-LD does not parse', 'Image without alt', 'No <title>']);

const inbound = new Map(pages.map((p) => [p, new Set()]));
const titles = new Map();
const descs = new Map();

for (const page of pages) {
	const f = fileOf(page);
	if (!f) {
		flag('In sitemap but no file', page);
		continue;
	}
	const html = readFileSync(f, 'utf8');
	const main = mainOf(html);

	// Links from this page's own content to other pages.
	for (const m of main.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
		const to = norm(m[1], page);
		if (to && to !== page && inbound.has(to)) inbound.get(to).add(page);
	}

	// <title>, description, h1
	const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
	if (!title) flag('No <title>', page);
	else (titles.get(title) ?? titles.set(title, []).get(title)).push(page);
	const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
	if (!desc) flag('No meta description', page);
	else (descs.get(desc) ?? descs.set(desc, []).get(desc)).push(page);
	const h1s = (strip(html).match(/<h1\b/g) ?? []).length;
	if (h1s !== 1) flag('Not exactly one <h1>', page, `(${h1s})`);

	// Images
	for (const m of strip(html).matchAll(/<img\b[^>]*>/g)) {
		if (!/\salt=/.test(m[0])) flag('Image without alt', page, m[0].match(/src="([^"]+)"/)?.[1] ?? '');
	}
	for (const m of strip(html).matchAll(/<svg\b[^>]*>/g)) {
		const tag = m[0];
		if (/role="img"/.test(tag) && !/aria-label(ledby)?=/.test(tag) && !/aria-hidden="true"/.test(tag)) flag('SVG image without a name', page);
	}

	// Structured data
	const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
	if (!blocks.length) flag('No structured data', page);
	const nodes = [];
	for (const b of blocks) {
		try {
			const j = JSON.parse(b);
			for (const top of Array.isArray(j) ? j : [j]) nodes.push(...(top['@graph'] ?? [top]));
		} catch (e) {
			flag('JSON-LD does not parse', page, e.message);
		}
	}
	const count = new Map();
	for (const n of nodes) {
		const t = n['@type'];
		if (!t) {
			flag('JSON-LD node without @type', page);
			continue;
		}
		for (const tt of [].concat(t)) count.set(tt, (count.get(tt) ?? 0) + 1);
		if (['Article', 'NewsArticle'].includes(t)) {
			for (const k of ['headline', 'image', 'author', 'publisher']) if (!n[k]) flag(`${t} missing ${k}`, page);
			if (!n.dateModified && !n.datePublished) flag(`${t} has no date`, page);
			if (n.headline && n.headline.length > 110) flag(`${t} headline over 110 characters`, page);
		}
		if (t === 'BreadcrumbList') {
			const items = n.itemListElement ?? [];
			if (items.length < 2) flag('Breadcrumb with fewer than 2 steps', page);
			if (items.some((it, i) => it.position !== i + 1 || !it.name || !it.item)) flag('Breadcrumb step missing name/item', page);
		}
		if (t === 'FAQPage' && !(n.mainEntity ?? []).every((q) => q.name && q.acceptedAnswer?.text)) flag('FAQ question without an answer', page);
	}
	for (const [t, c] of count) if (c > 1 && ['Article', 'NewsArticle', 'CollectionPage', 'WebPage', 'BreadcrumbList', 'FAQPage', 'ProfilePage'].includes(t)) flag(`More than one ${t}`, page, `(${c})`);
}

for (const [t, ps] of titles) if (ps.length > 1) flag('Duplicate <title>', ps.join(', '), `"${t}"`);
for (const [d, ps] of descs) if (ps.length > 1) flag('Duplicate meta description', ps.join(', '), `"${d.slice(0, 60)}…"`);

// Internal linking: how many other pages link here from their content.
const counts = [...inbound].map(([p, s]) => [p, s.size]).filter(([p]) => p !== '/');
for (const [p, n] of counts) {
	if (n === 0) flag('Orphan: no page links here from its content', p);
	else if (n === 1) flag('Weakly linked: only 1 page links here', p);
}

const sorted = [...counts].sort((a, b) => a[1] - b[1]);
const median = sorted[Math.floor(sorted.length / 2)]?.[1] ?? 0;
console.log(`${pages.length} pages in the sitemap. Median page is linked from ${median} other pages' content.\n`);
let hard = 0;
for (const [kind, list] of [...findings].sort((a, b) => b[1].length - a[1].length)) {
	const isHard = HARD.has(kind);
	if (isHard) hard += list.length;
	console.log(`${isHard ? '✗' : '·'} ${kind}: ${list.length}`);
	for (const x of ALL ? list : list.slice(0, 5)) console.log(`    ${x}`);
	if (!ALL && list.length > 5) console.log(`    … ${list.length - 5} more (--all)`);
}
if (!findings.size) console.log('No findings.');
process.exit(hard ? 1 : 0);
