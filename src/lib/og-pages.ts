import { getCollection } from 'astro:content';
import { SECTION_LABELS, accentFor } from './share';
import { terms, seoTitle } from './glossary';
import { splitId, sectionLabel } from '../i18n';
import { getNews, newsId, NEWS_PLATFORM_INFO } from './news';
import { STAGES } from './start-path';

// Every page that gets a preview image (and animated preview): guides, news, glossary, homes, gallery.
export async function ogPages() {
	const docs = await getCollection('docs');
	const news = (await getNews()).map((n) => ({
		params: { slug: newsId(n) },
		props: { title: n.data.title, description: n.data.summary, kicker: `News · ${NEWS_PLATFORM_INFO[n.data.platform].name}`, accent: accentFor(`news/${n.data.platform}`) },
	}));
	return [
		{
			params: { slug: 'home' },
			props: { title: 'The creator playbook, minus the gurus.', description: 'How the algorithm picks what gets seen, what deals should pay, and the setups real creators use. Every claim sourced.', kicker: undefined, accent: '#ddd0ff' },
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
				const data = d.data as typeof d.data & { cover?: { tint?: string } };
				const { locale, base } = splitId(d.id);
				return {
					params: { slug: d.id },
					props: {
						title: d.data.title,
						description: d.data.description,
						kicker: sectionLabel(base.split('/')[0], locale),
						accent: accentFor(base, data.cover?.tint),
					},
				};
			}),
		...news,
	];
}
