import { getCollection } from 'astro:content';
import { SECTION_LABELS, accentFor } from './share';
import { terms, seoTitle } from './glossary';
import { splitId, sectionLabel } from '../i18n';
import { getNews, newsId, NEWS_PLATFORM_INFO } from './news';
import { getRoundups } from './roundups';
import { STAGES } from './start-path';

// Every page that gets a preview image (and animated preview): guides, news, glossary, homes, gallery.
export async function ogPages() {
	const docs = await getCollection('docs');
	const news = (await getNews()).map((n) => ({
		params: { slug: newsId(n) },
		props: { title: n.data.title, description: n.data.summary, kicker: `News · ${NEWS_PLATFORM_INFO[n.data.platform].name}`, accent: accentFor(`news/${n.data.platform}`) },
	}));
	const roundups = (await getRoundups()).map((r) => ({
		params: { slug: `news/${r.month}` },
		props: { title: r.entry.data.title, description: r.entry.data.summary, kicker: `What changed · ${r.label}`, accent: accentFor('news') },
	}));
	return [
		{
			params: { slug: 'home' },
			props: { title: 'The creator playbook, minus the gurus.', description: 'How the algorithm picks what gets seen, what deals should pay, and what real creators use.', kicker: undefined, accent: '#ddd0ff' },
		},
		{
			params: { slug: 'guides' },
			props: { title: 'Every guide, searchable', description: 'Algorithms, deals, pricing, teams and tools. Free, sourced and open source.', kicker: 'All guides', accent: accentFor('guides') },
		},
		{
			params: { slug: 'glossary' },
			props: { title: 'The creator glossary', description: 'CPM, RPM, usage rights, exclusivity and more, in plain English with real numbers.', kicker: 'Glossary', accent: accentFor('glossary') },
		},
		{
			params: { slug: 'start' },
			props: { title: 'Start here: what to read first at your size', description: 'Pick your follower count. One short path of guides, in order, and what to skip for now.', kicker: 'Start here', accent: '#ddd0ff' },
		},
		...STAGES.map((s) => ({
			params: { slug: `start/${s.id}` },
			props: { title: `${s.short}: ${s.title}`, description: s.focus, kicker: 'Start here', accent: '#ddd0ff' },
		})),
		...terms.map((t) => ({
			params: { slug: `glossary/${t.slug}` },
			props: { title: seoTitle(t).includes('?') ? seoTitle(t).split('?')[0] + '?' : t.term, description: t.short, kicker: 'Glossary', accent: accentFor('glossary') },
		})),
		...docs
			.filter((d) => d.id !== 'guides')
			.map((d) => {
				const data = d.data as typeof d.data & {
					cover?: { tint?: string };
					payoff?: string;
					moves?: unknown[];
					lastReviewed?: Date;
				};
				const { locale, base } = splitId(d.id);
				return {
					params: { slug: d.id },
					props: {
						title: d.data.title,
						// The one-line payoff sells the click better than the summary, when a guide has one.
						description: data.payoff ?? d.data.description,
						kicker: sectionLabel(base.split('/')[0], locale),
						accent: accentFor(base, data.cover?.tint),
						meta: guideFacts(data),
					},
				};
			}),
		...news,
		...roundups,
	];
}

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Quick facts for a guide's preview: how many moves, when it was last checked, that it's sourced. */
function guideFacts(d: { moves?: unknown[]; lastReviewed?: Date }): string[] {
	const facts: string[] = [];
	if (d.moves?.length) facts.push(`${d.moves.length} moves to make today`);
	if (d.lastReviewed) facts.push(`Checked ${MONTH.format(d.lastReviewed)}`);
	facts.push('Every claim sourced');
	return facts;
}
