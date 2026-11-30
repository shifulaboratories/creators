#!/usr/bin/env node
/**
 * Guides should read in about 5 minutes (William, 2026-11-30). Lists every
 * guide whose main read (everything outside <DeepDive>, imports and tags) is
 * over 5 minutes at 220 words a minute, longest first. Fold the extra detail
 * into a <DeepDive title="Go deeper">. Run: npm run guides:length
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'src/content/docs';
const SKIP = /^(about|news|jobs)\//;
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : /\.mdx?$/.test(f) && files.push(join(d, f))));
walk(ROOT);

const LIMIT = Number(process.argv[2]) || 5;
const rows = files
	.map((f) => {
		const id = f.slice(ROOT.length + 1).replace(/\.mdx?$/, '');
		const body = readFileSync(f, 'utf8').replace(/^---[\s\S]*?\n---/, '');
		const main = body
			.replace(/<DeepDive[\s\S]*?<\/DeepDive>/g, ' ')
			.replace(/^import .*$/gm, '')
			.replace(/<[^>]+>/g, ' ')
			.replace(/[#*_`|>-]+/g, ' ');
		const words = main.split(/\s+/).filter(Boolean).length;
		return { id, words, min: words / 220 };
	})
	.filter((r) => !SKIP.test(r.id) && !r.id.endsWith("index") && r.min > LIMIT)
	.sort((a, b) => b.words - a.words);

console.log(rows.length ? `${rows.length} guides read longer than ${LIMIT} minutes:\n` : `Every guide reads in ${LIMIT} minutes or less.`);
for (const r of rows) console.log(`${r.min.toFixed(1).padStart(5)} min  ${String(r.words).padStart(5)} words  ${r.id}`);
