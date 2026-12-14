/**
 * Monthly "What changed" roundups: the editor's file (src/data/roundups/YYYY-MM.md)
 * plus every changelog item announced that month (News + timeline), joined and
 * checked at build time. Used by /news/YYYY-MM/, its .md copy, the /news/ hub,
 * the RSS feed, llms.txt and link previews.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { getChangelog, NEWS_PLATFORM_INFO, KIND_LABEL, type ChangelogItem } from './timeline';
import { isoDate, fmtDate } from './news';

export type RoundupEntry = CollectionEntry<'roundups'>;

export const PLATFORM_ORDER = ['instagram', 'tiktok', 'youtube', 'facebook', 'linkedin', 'x'] as const;

export interface Roundup {
	entry: RoundupEntry;
	/** YYYY-MM */
	month: string;
	/** "December 2026" */
	label: string;
	path: string;
	items: ChangelogItem[];
	top: { item: ChangelogItem; why: string }[];
	byPlatform: { platform: string; name: string; items: ChangelogItem[] }[];
	quiet: string[];
	official: number;
	/** Every source behind the month's items and notes, official first, no repeats. */
	sources: { publisher: string; url: string; official: boolean; title?: string }[];
	inProgress: boolean;
}

const fmtMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const monthLabel = (m: string) => fmtMonth.format(new Date(`${m}-01T00:00:00Z`));
export const roundupPath = (m: string) => `/news/${m}/`;
export const roundupMonth = (e: RoundupEntry) => e.id.split('/').pop()!.replace(/\.md$/, '');

let cache: Promise<Roundup[]> | undefined;

/** Newest month first. Throws if a roundup points at a change that isn't in its month. */
export function getRoundups(): Promise<Roundup[]> {
	return (cache ??= build());
}

async function build(): Promise<Roundup[]> {
	const [entries, changelog] = await Promise.all([getCollection('roundups'), getChangelog()]);
	const problems: string[] = [];
	const out = entries.map((entry) => {
		const month = roundupMonth(entry);
		const at = `roundup ${month}`;
		if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) problems.push(`${at}: file name must be YYYY-MM.md`);
		const items = changelog.filter((i) => i.sortDate.startsWith(month));
		const top = entry.data.top.map((t) => {
			const item = items.find((i) => i.id === t.id);
			if (!item) problems.push(`${at}: top id "${t.id}" isn't a change announced in ${month} (News updates use news-<slug>)`);
			return { item: item!, why: t.why };
		});
		const byPlatform = PLATFORM_ORDER.map((p) => ({ platform: p, name: NEWS_PLATFORM_INFO[p].name, items: items.filter((i) => i.platform === p) })).filter((g) => g.items.length);
		const quiet = PLATFORM_ORDER.filter((p) => !items.some((i) => i.platform === p)).map((p) => NEWS_PLATFORM_INFO[p].name);
		const seen = new Map<string, Roundup['sources'][number]>();
		const add = (s: { publisher: string; url: string; official?: boolean; title?: string }) => {
			const prev = seen.get(s.url);
			if (!prev) seen.set(s.url, { publisher: s.publisher, url: s.url, official: !!s.official, title: s.title });
			else if (s.official) prev.official = true;
		};
		for (const i of items) i.sources.forEach(add);
		for (const n of [...entry.data.alsoWorth, ...entry.data.watching]) n.sources.forEach(add);
		const sources = [...seen.values()].sort((a, b) => Number(b.official) - Number(a.official) || a.publisher.localeCompare(b.publisher));
		return {
			entry,
			month,
			label: monthLabel(month),
			path: roundupPath(month),
			items,
			top,
			byPlatform,
			quiet,
			official: items.filter((i) => i.official).length,
			sources,
			inProgress: !!entry.data.through,
		};
	});
	if (problems.length) throw new Error(`Monthly roundups have problems:\n- ${problems.join('\n- ')}`);
	return out.sort((a, b) => b.month.localeCompare(a.month));
}

const stop = (t: string) => (/[.?!]$/.test(t) ? t : `${t}.`);

export const itemHref = (i: ChangelogItem) => i.newsHref ?? i.sources[0]?.url;

/** Plain-Markdown copy, for people's own AI tools. */
export function roundupMarkdown(r: Roundup, site: string): string {
	const d = r.entry.data;
	const abs = (h?: string) => (h && h.startsWith('/') ? `${site}${h}` : h);
	const line = (i: ChangelogItem) =>
		`- **${NEWS_PLATFORM_INFO[i.platform].name}, ${i.label}** (${KIND_LABEL[i.kind] ?? i.kind}, ${i.official ? 'official' : 'reported'}): [${i.title}](${abs(itemHref(i))}). ${i.what}`;
	return (
		[
			`# ${d.title}`,
			`> ${d.summary}`,
			`Source: ${site}${r.path} · ${r.label} roundup · Published ${isoDate(d.published)}${d.updated ? ` · Updated ${isoDate(d.updated)}` : ''}${d.through ? ` · Month in progress, covers changes through ${fmtDate(d.through)}` : ''} · ${r.items.length} changes, ${r.official} confirmed by the platform`,
			`## The big picture\n\n${(r.entry.body ?? '').trim()}`,
			`## The ones that matter\n\n${r.top.map((t, n) => `${n + 1}. [${t.item.title}](${abs(itemHref(t.item))}) (${NEWS_PLATFORM_INFO[t.item.platform].name}). ${t.why}`).join('\n')}`,
			`## What to do this month\n\n${d.doThis.map((x) => `- ${x}`).join('\n')}`,
			`## Everything that changed\n\n${r.byPlatform.map((g) => `### ${g.name}\n\n${g.items.map(line).join('\n')}`).join('\n\n')}${r.quiet.length ? `\n\nNo qualifying changes: ${r.quiet.join(', ')}.` : ''}`,
			d.alsoWorth.length ? `## Also worth knowing\n\n${d.alsoWorth.map((n) => `- **${stop(n.title)}** ${n.what} (${n.sources.map((s) => `[${s.publisher}](${s.url})`).join(', ')})`).join('\n')}` : '',
			d.watching.length ? `## Not confirmed yet\n\n${d.watching.map((n) => `- **${stop(n.title)}** ${n.what}${n.sources.length ? ` (${n.sources.map((s) => `[${s.publisher}](${s.url})`).join(', ')})` : ''}`).join('\n')}` : '',
			`## Sources\n\n${r.sources.map((s) => `- ${s.publisher}${s.title ? `, ${s.title}` : ''}: ${s.url}${s.official ? ' (official)' : ''}`).join('\n')}`,
		]
			.filter(Boolean)
			.join('\n\n') + '\n'
	);
}
