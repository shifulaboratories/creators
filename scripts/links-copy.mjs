// Copies every built page into dist-links/ with <script> blocks removed, for the
// external link check (.github/workflows/links.yml). lychee stops reading a page
// at the first inline script that contains "<", so on the raw dist/ it saw only
// the links in each page's <head> and quietly checked nothing else.
// Run after `npm run build`:  node scripts/links-copy.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';

const SRC = 'dist';
const OUT = 'dist-links';
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

rmSync(OUT, { recursive: true, force: true });
let n = 0;
for (const f of walk(SRC)) {
	if (!f.endsWith('.html') || f.startsWith(join(SRC, 'og'))) continue;
	const html = readFileSync(f, 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
	const out = join(OUT, relative(SRC, f));
	mkdirSync(dirname(out), { recursive: true });
	writeFileSync(out, html);
	n++;
}
console.log(`Copied ${n} pages to ${OUT}/ without scripts.`);
