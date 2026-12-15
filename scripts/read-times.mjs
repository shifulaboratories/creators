#!/usr/bin/env node
/**
 * Honest read times. A guide's markdown is often a fraction of what a reader
 * sees: tables, cards, diagrams and checklists come from data files. This reads
 * the built pages (dist/) and counts the words a reader actually scrolls past,
 * leaving out folded-away detail (<details>, e.g. DeepDive and Sources),
 * dropdowns, code and icons.
 *
 * Writes src/data/read-minutes.json ({ "deals/pricing": 6, ... }), which the
 * "N min read" chip and every guide list use. Re-run after big content changes:
 *   npm run build && npm run read-times
 * Then rebuild (or let CI build) so the new numbers show.
 */
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = process.argv[2] ?? 'dist';
const OUT = 'src/data/read-minutes.json';
const WPM = 220;
if (!existsSync(DIST)) {
	console.error(`No ${DIST}/ folder. Run npm run build first.`);
	process.exit(1);
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const SKIP_TAGS = new Set(['script', 'style', 'svg', 'details', 'select', 'textarea', 'nav', 'code', 'pre', 'template', 'noscript', 'iframe']);
const skipClass = (attrs) => /\bclass="[^"]*\b(?:sr-only|sl-anchor-link|dd)\b/.test(attrs) || /\baria-hidden="true"/.test(attrs) || /\shidden(?:[\s>=]|$)/.test(attrs);

/** Visible words in the article body of one built page. */
export function countWords(html) {
	const start = html.indexOf('class="sl-markdown-content');
	if (start < 0) return 0;
	const body = html.slice(html.lastIndexOf('<', start));
	let depth = 0; // depth inside the article
	let skip = 0; // > 0 while inside an element we don't count
	const skipStack = [];
	let text = '';
	let last = 0;
	const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g;
	for (let m; (m = re.exec(body)); ) {
		if (!skip) text += ' ' + body.slice(last, m.index);
		last = re.lastIndex;
		const [, close, rawTag, attrs] = m;
		const tag = rawTag.toLowerCase();
		if (VOID.has(tag) || attrs.endsWith('/')) continue;
		if (close) {
			depth--;
			if (skipStack.length && skipStack[skipStack.length - 1] === depth) {
				skipStack.pop();
				skip--;
			}
			if (depth <= 0) break; // end of the article
		} else {
			if (skip || SKIP_TAGS.has(tag) || skipClass(attrs)) {
				if (!skip || skipStack.length) {
					skipStack.push(depth);
					skip++;
				}
			}
			depth++;
		}
	}
	return text
		.replace(/&[a-z#0-9]+;/gi, ' ')
		.split(/\s+/)
		.filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f === 'index.html' ? [join(d, f)] : []));
const out = {};
for (const f of walk(DIST)) {
	const id = relative(DIST, f).replace(/\/?index\.html$/, '');
	if (!id || /^(es|pt-br|_astro|pagefind)\b/.test(id)) continue;
	const html = readFileSync(f, 'utf8');
	if (html.includes('http-equiv="refresh"')) continue;
	const words = countWords(html);
	if (words < 150) continue;
	out[id] = Math.max(1, Math.round(words / WPM));
}
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(OUT, JSON.stringify(sorted, null, '\t') + '\n');
console.log(`Wrote ${Object.keys(sorted).length} read times to ${OUT}.`);
