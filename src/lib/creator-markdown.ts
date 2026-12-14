/**
 * Plain-Markdown copy of one creator profile (/creators/<id>.md), for AI assistants.
 * Same facts as the web page, every line with its source.
 */
import { NICHES, PLATFORMS, creatorPath, type DirectoryEntry } from './creators';
import { SITE } from './markdown';

const GEAR: [string, string][] = [
	['camera', 'Camera'],
	['lens', 'Lenses'],
	['audio', 'Audio'],
	['lighting', 'Lighting'],
	['editing', 'Editing'],
	['support', 'Support and storage'],
];

export function creatorMarkdown(c: DirectoryEntry): string {
	const out: string[] = [
		`# ${c.name}`,
		`> ${c.known}`,
		`Source: ${SITE}${creatorPath(c.id)} · Niche: ${NICHES[c.niche] ?? c.niche} · Platforms: ${c.platforms.map((p) => PLATFORMS[p] ?? p).join(', ')}${c.site ? ` · Site: ${c.site}` : ''}`,
		c.about,
	];
	if (c.advice.length) {
		out.push('## Advice, in their words');
		out.push(c.advice.map((a) => `- ${a.quote ? `“${a.text}”` : `${a.text} (paraphrased)`} Source: [${a.sourceTitle}](${a.source}), ${a.date}`).join('\n'));
	}
	if (c.tools.length) {
		out.push('## Software they use');
		out.push(c.tools.map((t) => `- **${t.name}**: ${t.use}. Source: [${t.sourceTitle}](${t.source}), ${t.date}`).join('\n'));
	}
	for (const s of c.setups) {
		out.push(`## Gear (as of ${s.asOf})`);
		const lines = GEAR.flatMap(([k, label]) => {
			const items = (s.gear as Record<string, string[]>)[k] ?? [];
			return items.length ? [`- **${label}:** ${items.join('; ')}`] : [];
		});
		out.push(lines.join('\n') + `\n\nSource: [${s.sourceTitle}](${s.source})${s.cost ? `. Their stated total: ${s.cost}` : ''}${s.note ? `. ${s.note}` : ''}`);
	}
	if (c.caseStudy) out.push(`## Case study\n\n[${c.caseStudyTitle ?? c.caseStudy}](${SITE}/${c.caseStudy}.md)`);
	if (c.videos.length) {
		out.push('## Videos');
		out.push(
			c.videos
				.map((v) =>
					v.platform === 'youtube'
						? `- [${v.title}](https://www.youtube.com/watch?v=${v.id}), ${v.channel}, ${v.date}. ${v.why}`
						: `- [${v.title}](https://www.tiktok.com/@${v.handle}/video/${v.id}), @${v.handle}, ${v.date}${v.stat ? `, ${v.stat}` : ''}. ${v.why}`,
				)
				.join('\n'),
		);
	}
	return out.join('\n\n') + '\n';
}
