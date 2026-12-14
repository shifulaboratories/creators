import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { splitId } from '../i18n';
import { SITE, isPublic } from '../lib/markdown';
import { SITE_NAME, SITE_DESCRIPTION } from '../site.mjs';
import { sortedTerms, termPath } from '../lib/glossary';
import { getNews, newsPath, isoDate } from '../lib/news';
import { loadDirectory, creatorPath } from '../lib/creators';
import { getRoundups } from '../lib/roundups';
import { STAGES, stagePath } from '../lib/start-path';

// https://llmstxt.org: a map of the site for AI assistants.
export const GET: APIRoute = async () => {
	const docs = (await getCollection('docs')).filter((e) => isPublic(e) && splitId(e.id).locale === 'en').sort((a, b) => a.id.localeCompare(b.id));
	const groups = new Map<string, typeof docs>();
	for (const d of docs) {
		const k = d.id.split('/')[0];
		groups.set(k, [...(groups.get(k) ?? []), d]);
	}
	let out = `# ${SITE_NAME}\n\n> ${SITE_DESCRIPTION}\n\nFree, open-source creator economy handbook. Claims are sourced and tagged: From the code (published source code), From the platform (the platform's own explainers), Creator-tested (named people on the record). Every page has a Markdown copy at the same path with .md. The whole library in one file: ${SITE}/llms-full.txt\n`;
	out += `\n## Main pages\n\n- [Guides index](${SITE}/guides/): every guide, searchable\n- [Learn](${SITE}/learn/): growth, platforms and how feeds work\n- [Get paid](${SITE}/get-paid/): brand deals, rates, paywalls and taxes\n- [Glossary](${SITE}/glossary.md): creator-economy terms in plain English\n- [Creator directory](${SITE}/creators/): sourced advice, software and gear from named creators\n`;
	out += `\n## Start here: what to read first, by follower count\n\n`;
	for (const s of STAGES) {
		out += `### ${s.range}: ${s.title} (${SITE}${stagePath(s.id)})\n\n${s.focus}\n\n`;
		s.guides.forEach((id, i) => {
			const d = docs.find((x) => x.id === id);
			if (d) out += `${i + 1}. [${d.data.title}](${SITE}/${id}.md)\n`;
		});
		out += `\nSkip for now: ${s.skip.map((x) => `${x.what} (${x.why})`).join('; ')}\n\n`;
	}
	for (const [k, list] of groups) {
		out += `\n## ${k.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())}\n\n`;
		for (const d of list) out += `- [${d.data.title}](${SITE}/${d.id}.md): ${d.data.description ?? ''}\n`;
	}
	out += `\n## Glossary\n\nPlain-English definitions with worked examples and sources. Index: ${SITE}/glossary.md\n\n`;
	for (const t of sortedTerms) out += `- [${t.term}](${SITE}${termPath(t.slug)}): ${t.short}\n`;
	out += `\n## Creator profiles\n\nWhat named creators have said about their work, the software and gear they use, each line linked to where they said it.\n\n`;
	for (const c of await loadDirectory()) out += `- [${c.name}](${SITE}${creatorPath(c.id).slice(0, -1)}.md): ${c.known}\n`;
	out += `\n## Monthly roundups: what changed on the platforms\n\n`;
	for (const r of await getRoundups()) out += `- [${r.entry.data.title}](${SITE}/news/${r.month}.md): ${r.entry.data.summary}\n`;
	out += `\n## Platform news updates\n\n`;
	for (const n of await getNews()) out += `- [${n.data.title}](${SITE}${newsPath(n).slice(0, -1)}.md): ${isoDate(n.data.announced)}, ${n.data.summary}\n`;
	const translated = (await getCollection('docs')).filter((e) => isPublic(e) && splitId(e.id).locale !== 'en');
	if (translated.length) {
		out += `\n## Translations (Spanish, Brazilian Portuguese)\n\n`;
		for (const d of translated) out += `- [${d.data.title}](${SITE}/${d.id}.md) (${splitId(d.id).locale}): ${d.data.description ?? ''}\n`;
	}
	return new Response(out, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
