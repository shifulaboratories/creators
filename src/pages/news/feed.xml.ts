import type { APIRoute } from 'astro';
import { getNews, newsPath, NEWS_PLATFORM_INFO } from '../../lib/news';
import { getRoundups } from '../../lib/roundups';
import { SITE } from '../../lib/markdown';
import { SITE_NAME } from '../../site.mjs';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// RSS 2.0 feed of platform updates and monthly roundups, newest first.
export const GET: APIRoute = async () => {
	const news = (await getNews()).map((n) => {
		const url = `${SITE}${newsPath(n)}`;
		return { url, title: n.data.title, date: n.data.published, category: NEWS_PLATFORM_INFO[n.data.platform].name, description: `${n.data.summary} What it means for you: ${n.data.forYou[0]}`, updated: n.data.updated ?? n.data.published };
	});
	const roundups = (await getRoundups()).map((r) => ({
		url: `${SITE}${r.path}`,
		title: r.entry.data.title,
		date: r.entry.data.published,
		category: 'Monthly roundup',
		description: r.entry.data.summary,
		updated: r.entry.data.updated ?? r.entry.data.through ?? r.entry.data.published,
	}));
	const items = [...news, ...roundups].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 50);
	const built = items.reduce((m, n) => Math.max(m, n.updated.getTime()), 0);
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(`Platform news · ${SITE_NAME}`)}</title>
<link>${SITE}/news/</link>
<atom:link href="${SITE}/news/feed.xml" rel="self" type="application/rss+xml"/>
<description>Algorithm, payout and policy changes on Instagram, TikTok, YouTube, Facebook, LinkedIn and X, with what each one means for creators.</description>
<language>en</language>
${built ? `<lastBuildDate>${new Date(built).toUTCString()}</lastBuildDate>` : ''}
${items
	.map(
		(n) => `<item>
<title>${esc(n.title)}</title>
<link>${n.url}</link>
<guid isPermaLink="true">${n.url}</guid>
<pubDate>${n.date.toUTCString()}</pubDate>
<category>${esc(n.category)}</category>
<description>${esc(n.description)}</description>
</item>`,
	)
	.join('\n')}
</channel>
</rss>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
