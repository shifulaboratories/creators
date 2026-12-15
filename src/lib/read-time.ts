/**
 * "N min read" for a guide. Uses the measured number from the built page
 * (src/data/read-minutes.json, written by `npm run read-times`), because many
 * guides show far more than their markdown: tables, cards and checklists come
 * from data files. Falls back to counting the markdown for pages not measured yet.
 * Folded-away detail (DeepDive, Sources) never counts. 220 words a minute.
 */
import measured from '../data/read-minutes.json';

const MEASURED = measured as Record<string, number>;

export function readMinutes(id: string, body: string | undefined): number {
	const key = id.replace(/\/index$/, '').replace(/\.mdx?$/, '');
	if (MEASURED[key]) return MEASURED[key];
	const main = (body ?? '')
		.split(/<DeepDive[\s>]/)[0]
		.replace(/^import .*$/gm, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/[#*_`|>\-]+/g, ' ');
	return Math.max(1, Math.round(main.split(/\s+/).filter(Boolean).length / 220));
}
