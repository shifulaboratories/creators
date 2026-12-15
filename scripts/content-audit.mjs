#!/usr/bin/env node
/**
 * Content audit: is every guide sourced, specific, current and free of guru talk?
 *
 *   node scripts/content-audit.mjs            writes docs/content-audit.md
 *   node scripts/content-audit.mjs --check    also exits 1 if any page is stale (for CI)
 *
 * For each English guide it counts:
 *   - sources, split into primary (platform docs and engineering, papers, laws,
 *     filings, official help), press, and vendor marketing blogs. Sources come from
 *     links in the page and from ids passed to <Sources>/<TaxSources> (looked up in src/lib/*.ts).
 *   - "Creator-tested" claims: advice with no source behind it.
 *   - guru phrases (see GURU below).
 *   - how many days since `lastReviewed`, against the section's window (src/lib/freshness.ts).
 * and gives a verdict: ok, refresh (past its window), rewrite (thin or badly sourced) or cut.
 *
 * Algorithm and platform pages are held to a stricter bar: platform ranking claims
 * must come from primary sources, so any vendor blog there is flagged.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DOCS = join(ROOT, 'src/content/docs');
const DAY = 86_400_000;

// Keep in sync with src/lib/freshness.ts.
const WINDOWS = {
	algorithms: 120, platforms: 120, grow: 180, strategy: 180, 'case-studies': 365, deals: 180, rates: 180,
	earn: 180, paywall: 120, money: 365, team: 365, protect: 180, underground: 180, tools: 180, reviews: 180, shortlist: 365,
};
// Free tools are calculators, not guides; translations follow their English page.
const SKIP_SECTIONS = new Set(['about', 'news', 'jobs', 'stack', 'tools', 'es', 'pt-br']);
// Case studies read the public record (interviews, press, filings): press counts as the source,
// and their lessons are labelled as our read, so neither rule below applies to them.
const ANALYSIS = new Set(['case-studies']);
const STRICT = new Set(['algorithms', 'platforms']);

const PRIMARY = [
	/(^|\.)instagram\.com$/, /(^|\.)facebook\.com$/, /(^|\.)fb\.com$/, /(^|\.)meta\.com$/, /(^|\.)threads\.net$/, /(^|\.)threads\.com$/,
	/(^|\.)tiktok\.com$/, /(^|\.)bytedance\.com$/, /(^|\.)youtube\.com$/, /^blog\.youtube$/, /(^|\.)google\.com$/, /^research\.google$/,
	/(^|\.)googleblog\.com$/, /(^|\.)googleapis\.com$/, /(^|\.)x\.com$/, /(^|\.)twitter\.com$/, /^github\.com$/, /(^|\.)linkedin\.com$/,
	/(^|\.)pinterest\.com$/, /(^|\.)pinterestcareers\.com$/, /(^|\.)snap\.com$/, /(^|\.)snapchat\.com$/, /(^|\.)twitch\.tv$/,
	/(^|\.)substack\.com$/, /(^|\.)beehiiv\.com$/, /(^|\.)spotify\.com$/, /(^|\.)apple\.com$/, /(^|\.)patreon\.com$/, /(^|\.)onlyfans\.com$/,
	/(^|\.)fanfix\.io$/, /(^|\.)fanvue\.com$/, /(^|\.)ko-fi\.com$/, /(^|\.)stripe\.com$/, /(^|\.)paypal\.com$/,
	/^arxiv\.org$/, /(^|\.)acm\.org$/, /^doi\.org$/, /(^|\.)ieee\.org$/, /(^|\.)nber\.org$/, /(^|\.)ssrn\.com$/, /(^|\.)jstor\.org$/,
	/(^|\.)pewresearch\.org$/, /(^|\.)\.edu$/, /\.edu$/, /\.gov$/, /\.gov\.[a-z]{2}$/, /\.gc\.ca$/, /(^|\.)europa\.eu$/, /(^|\.)legislation\.gov\.uk$/, /^gov\.uk$/,
	/(^|\.)nysenate\.gov$/, /(^|\.)sagaftra\.org$/, /(^|\.)sec\.gov$/, /(^|\.)q4cdn\.com$/, /^investor\./, /^ir\./, /^investors\./,
	/(^|\.)asa\.org\.uk$/, /(^|\.)courtlistener\.com$/, /(^|\.)parliament\.uk$/, /(^|\.)companieshouse\.gov\.uk$/, /(^|\.)cap\.org\.uk$/, /(^|\.)adstandards\.ca$/, /(^|\.)copyright\.gov$/, /(^|\.)uspto\.gov$/,
];
const VENDOR = [
	/later\.com$/, /hootsuite\.com$/, /sproutsocial\.com$/, /buffer\.com$/, /influencermarketinghub\.com$/, /collabstr\.com$/,
	/hubspot\.com$/, /socialinsider\.io$/, /dashhudson\.com$/, /emplifi\.io$/, /metricool\.com$/, /rivaliq\.com$/, /tagger/, /aspire\.io$/,
	/grin\.co$/, /upfluence\.com$/, /linktr\.ee$/, /beacons\.ai$/, /stan\.store$/, /passionfroot\.me$/, /kajabi\.com$/, /teachable\.com$/,
	/statista\.com$/, /vidiq\.com$/, /tubebuddy\.com$/, /planable\.io$/, /agorapulse\.com$/, /socialpilot\.co$/, /shopify\.com$/,
	/creatoriq\.com$/, /traackr\.com$/, /captiv8\.io$/, /linqia\.com$/, /goat\.agency$/, /mavrck\.co$/, /later\.media$/,
];
// Phrases that read like a growth guru, not a manager who knows.
const GURU = [
	/game[- ]?changer/i, /skyrocket/i, /explode your/i, /\bcrush(ing)? it\b/i, /level up/i, /\bpro tip\b/i, /consistency is key/i,
	/the algorithm (loves|rewards|favou?rs|hates|punishes)/i, /boost (your )?engagement/i, /it(’|')s important to/i, /in today(’|')s/i,
	/\b(growth|algorithm|engagement|viral) hacks?\b/i, /\bsecret sauce\b/i, /\bgo viral\b/i, /\bviral (formula|secret)/i, /\bmust-have\b/i,
	/\bunleash\b/i, /\bsupercharge\b/i, /\bnext level\b/i, /\bthe key is\b/i, /\bwin(ning)? the algorithm\b/i, /\bbeat the algorithm\b/i,
	/\bmagic number\b/i,
];

const hostOf = (u) => {
	try {
		return new URL(u).hostname.replace(/^www\./, '');
	} catch {
		return '';
	}
};
const kindOf = (u) => {
	const h = hostOf(u);
	if (!h || h.endsWith('creators.select')) return null;
	if (VENDOR.some((r) => r.test(h))) return 'vendor';
	if (PRIMARY.some((r) => r.test(h))) return 'primary';
	return 'press';
};

// id -> url for every source registry in src/lib (Sources, TaxSources, ...).
const registry = new Map();
for (const f of readdirSync(join(ROOT, 'src/lib')).filter((f) => f.endsWith('.ts'))) {
	const src = readFileSync(join(ROOT, 'src/lib', f), 'utf8');
	for (const m of src.matchAll(/['"]?([\w-]+)['"]?\s*:\s*\{[^{}]*?\burl:\s*['"`]([^'"`]+)['"`]/g)) registry.set(m[1], m[2]);
}

const walk = (dir) =>
	readdirSync(dir).flatMap((f) => {
		const p = join(dir, f);
		return statSync(p).isDirectory() ? walk(p) : /\.mdx?$/.test(f) ? [p] : [];
	});

const now = new Date();
function audit(file) {
	const raw = readFileSync(file, 'utf8');
	const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
	const fm = m ? m[1] : '';
	const body = m ? m[2] : raw;
	const field = (k) => (fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')) || [])[1]?.trim().replace(/^["']|["']$/g, '');
	const id = relative(DOCS, file).replace(/\.mdx?$/, '').replace(/\/index$/, '');
	const section = id.split('/')[0];
	const hub = !id.includes('/');

	const main = body.split(/<DeepDive[\s>]/)[0];
	const prose = (s) =>
		s
			.replace(/^import .*$/gm, '')
			.replace(/<style>[\s\S]*?<\/style>/g, '')
			.replace(/<[^>]+>/g, ' ')
			.replace(/\]\([^)]*\)/g, ']')
			.replace(/https?:\/\/\S+/g, '');
	const words = (prose(body).match(/[A-Za-z0-9’'$%-]+/g) || []).length;
	const mainWords = (prose(main).match(/[A-Za-z0-9’'$%-]+/g) || []).length;

	const urls = new Set([...raw.matchAll(/https?:\/\/[^\s)"'`>\]]+/g)].map((x) => x[0].replace(/[.,;]+$/, '')));
	for (const ids of raw.matchAll(/ids=\{\[([^\]]*)\]\}/g))
		for (const x of ids[1].matchAll(/['"]([\w-]+)['"]/g)) if (registry.has(x[1])) urls.add(registry.get(x[1]));
	const counts = { primary: 0, press: 0, vendor: 0 };
	const vendorHosts = new Set();
	for (const u of urls) {
		const k = kindOf(u);
		if (!k) continue;
		counts[k]++;
		if (k === 'vendor') vendorHosts.add(hostOf(u));
	}
	const sources = counts.primary + counts.press + counts.vendor;
	const untested = (raw.match(/Creator-tested|is-practitioner/g) || []).length;
	// Quoted phrases are usually us debunking them ("algorithm hack"), so they don't count.
	const unquoted = prose(body).replace(/“[^”]*”|"[^"\n]*"/g, ' ');
	// A phrase the page argues against ("not a magic number", "more than ... a magic number") isn't guru talk.
	const negated = (i) => /\b(?:not|n[’']t|no|never|than|instead of)\b[^.!?]{0,60}$/i.test(unquoted.slice(Math.max(0, i - 80), i));
	const guru = [
		...new Set(
			GURU.flatMap((r) =>
				[...unquoted.matchAll(new RegExp(r.source, r.flags + 'g'))].filter((m) => !negated(m.index)).map((m) => m[0].toLowerCase()),
			),
		),
	];

	const reviewed = field('lastReviewed');
	const windowDays = WINDOWS[section] ?? 180;
	const age = reviewed ? Math.floor((now - new Date(reviewed)) / DAY) : null;
	const fresh = hub ? 'n/a' : age === null ? 'stale' : age > windowDays * 2 ? 'stale' : age > windowDays ? 'due' : 'fresh';

	const problems = [];
	const dataDriven = /<(RateTable|Playbook|MythBuster|VideoGrid|ToolSources|ReachSources|Calculator|[A-Z]\w*Calculator)\b/.test(body);
	if (!hub && words < 150 && !dataDriven) problems.push(`thin (${words} words)`);
	if (!hub && sources < 3 && !dataDriven) problems.push(`${sources} sources`);
	if (!hub && sources >= 3 && counts.primary === 0 && !ANALYSIS.has(section)) problems.push('no primary source');
	if (STRICT.has(section) && counts.vendor) problems.push(`vendor blog on a ranking page (${[...vendorHosts].join(', ')})`);
	if (!STRICT.has(section) && sources >= 3 && counts.vendor / sources > 0.5) problems.push('mostly vendor blogs');
	if (untested >= 3 && !ANALYSIS.has(section)) problems.push(`${untested} unsourced "Creator-tested" claims`);
	if (guru.length) problems.push(`guru phrasing: ${guru.join(', ')}`);
	if (mainWords > 1100) problems.push(`long main read (${mainWords} words)`);

	const verdict = !hub && words < 150 && !dataDriven ? 'cut' : problems.length ? 'rewrite' : fresh === 'due' || fresh === 'stale' ? 'refresh' : 'ok';
	return { id, title: field('title') || id, section, hub, words, mainWords, ...counts, sources, untested, guru, reviewed, age, fresh, problems, verdict };
}

const pages = walk(DOCS)
	.map((f) => audit(f))
	.filter((p) => !SKIP_SECTIONS.has(p.section) && p.id !== 'index')
	.sort((a, b) => a.id.localeCompare(b.id));

const by = (v) => pages.filter((p) => p.verdict === v);
const tally = Object.fromEntries(['cut', 'rewrite', 'refresh', 'ok'].map((v) => [v, by(v).length]));
const primaryShare = (() => {
	const t = pages.reduce((a, p) => [a[0] + p.primary, a[1] + p.sources], [0, 0]);
	return t[1] ? Math.round((t[0] / t[1]) * 100) : 0;
})();

const row = (p) =>
	`| [${p.title.replace(/\|/g, '\\|')}](/${p.id}/) | ${p.verdict} | ${p.mainWords} | ${p.primary}/${p.press}/${p.vendor} | ${p.reviewed ?? '—'} (${p.fresh}) | ${p.problems.join('; ') || '—'} |`;
const head = '| Page | Verdict | Main read (words) | Sources: primary/press/vendor | Sources checked | Problems |\n| --- | --- | --- | --- | --- | --- |';
const sections = [...new Set(pages.map((p) => p.section))];

const out = `# Content audit

Generated by \`node scripts/content-audit.mjs\` on ${now.toISOString().slice(0, 10)}. Re-run it after merging content; don't edit by hand.
The rules it checks are in [publishing.md](./publishing.md#the-quality-bar).

**${pages.length}** guides · **${tally.cut}** cut · **${tally.rewrite}** rewrite · **${tally.refresh}** refresh · **${tally.ok}** ok · **${primaryShare}%** of sources are primary

Verdicts: **cut** is under 150 words with nothing to use. **rewrite** fails a quality rule below. **refresh** is fine but past its re-check window. **ok** passes.

${sections.map((s) => `## ${s}\n\n${head}\n${pages.filter((p) => p.section === s).map(row).join('\n')}`).join('\n\n')}
`;
writeFileSync(join(ROOT, 'docs/content-audit.md'), out);
console.log(`content-audit: ${pages.length} guides · ${tally.cut} cut · ${tally.rewrite} rewrite · ${tally.refresh} refresh · ${tally.ok} ok · ${primaryShare}% primary sources`);

if (process.argv.includes('--check')) {
	const stale = pages.filter((p) => p.fresh === 'stale' && !p.hub);
	const due = pages.filter((p) => p.fresh === 'due');
	for (const p of due) console.log(`due    ${p.id} (checked ${p.reviewed})`);
	for (const p of stale) console.log(`stale  ${p.id} (checked ${p.reviewed ?? 'never'})`);
	process.exit(stale.length ? 1 : 0);
}
