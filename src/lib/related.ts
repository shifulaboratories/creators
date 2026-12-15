/**
 * "Related guides" at the end of each guide: the three other guides most tied to
 * this one. Picked at build time from what the guides already say about each
 * other, so no one has to keep a list by hand:
 *   - a guide links to it in its text (or it links back)        +3 each way
 *   - both use the same glossary words (src/data/glossary)       +1.5 per word
 *   - both sit on the same Start here path (src/lib/start-path)  +1
 *   - same section                                               +1
 * Ties go to the guide fewer pages link to, so quieter guides get found too.
 * Outline and draft-hidden pages are never suggested. See docs/seo.md.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { isGuideId } from './library';
import { isPublic } from './markdown';
import { terms } from '../data/glossary/terms';
import { stagesFor } from './start-path';

export type Related = { id: string; title: string; section: string; description?: string };

const LINK = /(?:\]\(|href=["'])\/([a-z0-9][a-z0-9/-]*?)\/?(?:#[^)"'\s]*)?[)"']/g;

let cache: Promise<Map<string, Related[]>> | undefined;

export const relatedFor = async (id: string, exclude: string[] = [], n = 3): Promise<Related[]> => {
	const all = await (cache ??= build());
	return (all.get(id) ?? []).filter((r) => !exclude.includes(r.id)).slice(0, n);
};

async function build() {
	const docs = (await getCollection('docs')).filter(
		(d) => isPublic(d) && isGuideId(d.id) && !/^(es|pt-br)\//.test(d.id) && d.data.status !== 'outline' && !(d.data as { news?: unknown }).news,
	);
	const ids = new Set(docs.map((d) => d.id));
	const byId = new Map(docs.map((d) => [d.id, d]));

	const out = new Map<string, Set<string>>();
	const inCount = new Map<string, number>();
	for (const d of docs) {
		const to = new Set<string>();
		for (const m of (d.body ?? '').matchAll(LINK)) if (ids.has(m[1]) && m[1] !== d.id) to.add(m[1]);
		out.set(d.id, to);
		for (const t of to) inCount.set(t, (inCount.get(t) ?? 0) + 1);
	}
	const words = new Map<string, Set<string>>();
	for (const t of terms) for (const g of t.guides) (words.get(g) ?? words.set(g, new Set()).get(g)!).add(t.slug);
	const paths = new Map(docs.map((d) => [d.id, new Set(stagesFor(d.id).map((s) => s.stage.id))]));

	const section = (id: string) => id.split('/')[0];
	const result = new Map<string, Related[]>();
	for (const a of docs) {
		const scored: [string, number][] = [];
		for (const b of docs) {
			if (a.id === b.id) continue;
			let s = 0;
			if (out.get(a.id)!.has(b.id)) s += 3;
			if (out.get(b.id)!.has(a.id)) s += 3;
			const wa = words.get(a.id);
			const wb = words.get(b.id);
			if (wa && wb) for (const w of wa) if (wb.has(w)) s += 1.5;
			const pa = paths.get(a.id)!;
			for (const p of paths.get(b.id)!) if (pa.has(p)) s += 1;
			if (section(a.id) === section(b.id)) s += 1;
			if (s >= 2) scored.push([b.id, s]);
		}
		scored.sort((x, y) => y[1] - x[1] || (inCount.get(x[0]) ?? 0) - (inCount.get(y[0]) ?? 0) || x[0].localeCompare(y[0]));
		result.set(
			a.id,
			scored.slice(0, 6).map(([id]) => {
				const e = byId.get(id) as CollectionEntry<'docs'>;
				return { id, title: e.data.title, section: section(id), description: e.data.description };
			}),
		);
	}
	return result;
}
