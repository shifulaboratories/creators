/**
 * Adds link-preview and search metadata to every Starlight page: a per-page
 * Open Graph image (built by src/pages/og/), and JSON-LD structured data.
 * Starlight already adds canonical, og:title/description/url and the sitemap link.
 */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { SITE_NAME } from './site.mjs';
import { SITE_ORIGIN, SECTION_LABELS, ogPath, ogVideoPath, ogVideoTags } from './lib/share';
import { HAS_VIDEO } from './lib/og-video';
import { personName, CONTRIBUTORS_PATH } from './data/people';
import { getTerm, sortedTerms, termPath } from './lib/glossary';
import { SEO } from './data/seo';
import { NEWS_PLATFORM_INFO } from './lib/news';
import { toolBySlug } from './lib/free-tools';
import { categoryOf, directoryTools, type Tool } from './lib/tool-directory';
import { getCollection } from 'astro:content';
import { splitId, localize, sectionLabel, HTML_LANG, OG_LOCALE, LOCALES, type Locale } from './i18n';
import { freshness } from './lib/freshness';
import { isPublic, pageSources } from './lib/markdown';

// Ids with a Markdown copy at /<id>.md (src/pages/[...slug].md.ts).
let mdIds: Promise<Set<string>> | undefined;
const loadMdIds = () =>
	(mdIds ??= Promise.all([getCollection('docs'), getCollection('news'), getCollection('roundups')]).then(
		([d, n, r]) =>
			new Set([
				...d.filter(isPublic).map((e) => e.id),
				...n.map((e) => `news/${e.data.platform}/${e.id.split('/').pop()!.replace(/\.md$/, '')}`),
				...r.map((e) => `news/${e.id.split('/').pop()!.replace(/\.md$/, '')}`),
			]),
	));

// Page titles by docs id, for breadcrumbs.
let docTitles: Promise<Map<string, string>> | undefined;
const loadDocTitles = () => (docTitles ??= getCollection('docs').then((d) => new Map(d.map((e) => [e.id, e.data.title]))));
let tools: Promise<Tool[]> | undefined;
const loadTools = () => (tools ??= getCollection('tools').then(directoryTools));
// Parent pages built in src/pages/ (not docs), named as their own headings name them.
const CRUMB_NAMES: Record<string, string> = {
	learn: 'Learn',
	'get-paid': 'Get Paid',
	directory: 'Directory',
	start: 'Start here',
	creators: 'Creators',
	'stack/directory': 'Tool directory',
};

// Which base ids have a real translation, per locale (for hreflang).
let translations: Promise<Map<string, Set<Locale>>> | undefined;
const loadTranslations = () =>
	(translations ??= getCollection('docs').then((docs) => {
		const m = new Map<string, Set<Locale>>();
		for (const d of docs) {
			const { locale, base } = splitId(d.id);
			if (!m.has(base)) m.set(base, new Set());
			m.get(base)!.add(locale);
		}
		return m;
	}));

export const onRequest = defineRouteMiddleware(async (context) => {
	const route = context.locals.starlightRoute;
	const { entry } = route;
	const { base, locale: entryLocale } = splitId(entry.id);
	const locale = (route.locale ?? 'en') as Locale;
	const id = entry.id;
	if (base === '404') return;

	// hreflang: Starlight links every locale; keep only languages this page is really in.
	// The Guides gallery (src/pages/) is translated in code, so it exists in every language.
	const langs = base === 'guides' ? new Set<Locale>(LOCALES) : ((await loadTranslations()).get(base) ?? new Set<Locale>(['en']));
	const keepLang = new Set([...langs].map((l) => HTML_LANG[l]).concat('x-default'));
	const isAlt = (h: (typeof route.head)[number]) => h.tag === 'link' && h.attrs?.rel === 'alternate' && !!h.attrs.hreflang;
	route.head = route.head.filter((h) => !isAlt(h) || (langs.size > 1 && keepLang.has(String(h.attrs!.hreflang))));

	// An untranslated page under /es/ or /pt-br/ shows the English text: point
	// search engines at the English original and keep the copy out of the index.
	const isFallback = locale !== 'en' && entryLocale === 'en';
	if (isFallback) {
		const english = new URL(context.url.pathname.replace(`/${locale}/`, '/'), SITE_ORIGIN).href;
		for (const h of route.head) if (h.tag === 'link' && h.attrs?.rel === 'canonical') h.attrs.href = english;
	}
	// Starlight sets og:locale to the bare language; use the full Open Graph code.
	route.head = route.head.filter((h) => !(h.tag === 'meta' && h.attrs?.property === 'og:locale'));
	route.head.push({ tag: 'meta', attrs: { property: 'og:locale', content: OG_LOCALE[isFallback ? 'en' : locale] } });
	if (!isFallback) for (const l of langs) if (l !== locale) route.head.push({ tag: 'meta', attrs: { property: 'og:locale:alternate', content: OG_LOCALE[l] } });
	// Point people's own AI tools and agents at the clean Markdown copy (no API on our side).
	if ((await loadMdIds()).has(id)) route.head.push({ tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: `/${id}.md`, title: 'Markdown version' } });
	const head = route.head;

	// Keep only the section you're in (the phone menu lists it).
	type SB = (typeof route.sidebar)[number];
	const hasCurrent = (e: SB): boolean => (e.type === 'group' ? e.entries.some(hasCurrent) : e.isCurrent);
	const current = route.sidebar.filter((e) => e.type === 'group' && hasCurrent(e));
	if (current.length) {
		route.sidebar = current.map((g) => (g.type === 'group' ? { ...g, collapsed: false } : g));
	}
	// No side rails: guide pages are the top bar, the page and prev/next. The
	// section's pages stay reachable from the phone menu (it reads route.sidebar)
	// and from each section's front page.
	route.hasSidebar = false;
	route.toc = undefined;
	const ogId = base === 'guides' ? base : id;
	const image = `${SITE_ORIGIN}${ogPath(ogId)}`;
	const url = new URL(context.url.pathname, SITE_ORIGIN).href;
	const title = entry.data.title;

	head.push(
		{ tag: 'meta', attrs: { property: 'og:image', content: image } },
		{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
		{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
		{ tag: 'meta', attrs: { property: 'og:image:alt', content: `${title} · ${SITE_NAME}` } },
		{ tag: 'meta', attrs: { name: 'twitter:image', content: image } },
	);
	if (HAS_VIDEO) {
		const ogType = head.find((t) => t.tag === 'meta' && t.attrs?.property === 'og:type');
		if (ogType?.attrs) ogType.attrs.content = 'video.other';
		for (const attrs of ogVideoTags(`${SITE_ORIGIN}${ogVideoPath(ogId)}`)) head.push({ tag: 'meta', attrs });
	}

	// Search titles: apply overrides (src/data/seo.ts), and drop the site name
	// when it would push the title past what Google shows (~60 characters).
	// Overrides are written in English, so they apply to English pages only.
	const seo = locale === 'en' ? SEO[id] : undefined;
	const set = (match: (h: (typeof head)[number]) => boolean, value: string, attr = 'content') => {
		for (const h of head) if (match(h)) (attr === 'text' ? (h.content = value) : ((h.attrs ??= {})[attr] = value));
	};
	const titleTag = head.find((h) => h.tag === 'title');
	if (seo?.title && titleTag) titleTag.content = `${seo.title} | ${SITE_NAME}`;
	if (titleTag?.content && titleTag.content.length > 65 && titleTag.content.endsWith(` | ${SITE_NAME}`)) {
		titleTag.content = titleTag.content.slice(0, -` | ${SITE_NAME}`.length);
	}
	if (locale === 'en' && titleTag?.content && titleTag.content.length > 65) {
		console.warn(`[seo] ${id}: search title is ${titleTag.content.length} characters; add a title under 60 to src/data/seo.ts`);
	}
	if (seo?.title) set((h) => h.attrs?.property === 'og:title', seo.title);
	if (seo?.description) {
		set((h) => h.attrs?.name === 'description', seo.description);
		set((h) => h.attrs?.property === 'og:description', seo.description);
	}
	// Search results cut descriptions near 160 characters, mid-word. Trim the
	// meta tag (not the on-page lead) at a word boundary so the snippet ends cleanly.
	const metaDesc = head.find((h) => h.tag === 'meta' && h.attrs?.name === 'description');
	const descText = metaDesc?.attrs?.content;
	if (typeof descText === 'string' && descText.length > 160) {
		const cut = descText.slice(0, 157);
		metaDesc!.attrs!.content = `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '')}…`;
	}

	const section = base.split('/')[0];
	const crumbs = [{ name: SITE_NAME, url: `${SITE_ORIGIN}${localize(locale, '/')}` }];
	const data = entry.data as typeof entry.data & {
		authors?: string[];
		lastReviewed?: Date;
		status?: string;
		news?: { platform: string; announced: Date; published: Date; updated?: Date };
		roundup?: { month: string; published: Date; updated?: Date };
		faq?: { q: string; a: string }[];
	};
	const news = data.news;
	const roundup = data.roundup;
	// Breadcrumbs follow the address: every parent page that exists, by its own title
	// (/stack/directory/canva/ → Stack › Tool directory › Design › Canva).
	const segs = base.split('/');
	const docTitles = await loadDocTitles();
	const toolsList = segs[0] === 'stack' && segs[1] === 'directory' ? await loadTools() : [];
	for (let i = 1; i < segs.length; i++) {
		const prefix = segs.slice(0, i).join('/');
		// Per-platform news pages redirect to /news/.
		if (section === 'news' && i > 1) continue;
		const name =
			(locale === 'en' ? undefined : docTitles.get(`${locale}/${prefix}`)) ??
			CRUMB_NAMES[prefix] ??
			(i === 1 && SECTION_LABELS[prefix] ? sectionLabel(prefix, locale) : undefined) ??
			(prefix.startsWith('stack/directory/') ? categoryOf(segs[2])?.label : undefined) ??
			docTitles.get(prefix);
		if (name) crumbs.push({ name, url: `${SITE_ORIGIN}${localize(locale, `/${prefix}/`)}` });
	}
	if (news) crumbs.push({ name: NEWS_PLATFORM_INFO[news.platform]?.name ?? news.platform, url: `${SITE_ORIGIN}/news/` });
	const toolCat = segs.length === 3 && toolsList.find((t) => t.slug === segs[2]);
	if (toolCat) crumbs.push({ name: categoryOf(toolCat.slot)!.label, url: `${SITE_ORIGIN}/stack/directory/${toolCat.slot}/` });
	crumbs.push({ name: title, url });

	// News pages offer the RSS feed to readers and feed readers.
	if (section === 'news') {
		head.push({ tag: 'link', attrs: { rel: 'alternate', type: 'application/rss+xml', title: `Platform news · ${SITE_NAME}`, href: `${SITE_ORIGIN}/news/feed.xml` } });
	}

	// Outline pages are placeholders: keep them out of search results until written.
	head.push({
		tag: 'meta',
		attrs: {
			name: 'robots',
			content: isFallback || (data.status === 'outline' && base !== 'guides') || freshness(base, data.lastReviewed)?.state === 'stale' ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1',
		},
	});

	// Section front pages and the Guides index are collections, not articles.
	// Per-platform news pages (news/instagram) are collections too.
	// So are the Learn / Get Paid hubs, Start here paths and directory category pages.
	const dirTool = section === 'stack' && segs[1] === 'directory' && segs.length === 3 ? toolsList.find((t) => t.slug === segs[2]) : undefined;
	const isCollection =
		base === 'guides' ||
		(!base.includes('/') && base !== 'index') ||
		(section === 'news' && segs.length === 2 && !news && !roundup) ||
		['learn', 'get-paid', 'start'].includes(section) ||
		(base.startsWith('stack/directory') && !dirTool);
	const modified = news ? (news.updated ?? news.published) : roundup ? (roundup.updated ?? roundup.published) : (route.lastUpdated ?? data.lastReviewed ?? dirTool?.lastVerified);
	// Glossary: each term page is about one DefinedTerm in the site's DefinedTermSet.
	const termSet = { '@type': 'DefinedTermSet', '@id': `${SITE_ORIGIN}/glossary/#set`, name: `${SITE_NAME} creator glossary`, url: `${SITE_ORIGIN}/glossary/` };
	const term = id.startsWith('glossary/') ? getTerm(id.slice(9)) : undefined;
	const glossaryNodes = term
		? [
				{
					'@type': 'DefinedTerm',
					'@id': `${url}#term`,
					name: term.term,
					...(term.full ? { alternateName: [term.full, ...(term.aka ?? [])] } : term.aka?.length ? { alternateName: term.aka } : {}),
					description: term.short,
					url,
					termCode: term.slug,
					inDefinedTermSet: termSet,
				},
			]
		: id === 'glossary'
			? [
					{
						...termSet,
						description: entry.data.description,
						hasDefinedTerm: sortedTerms.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.short, url: `${SITE_ORIGIN}${termPath(t.slug)}` })),
					},
				]
			: [];

	// The sources a guide cites, so search engines and AI tools can see what backs it.
	const citations = pageSources(entry as Parameters<typeof pageSources>[0]);
	// Creator profiles publish their own ProfilePage + Person + breadcrumbs (src/pages/creators/[slug].astro).
	const isProfile = base.startsWith('creators/');
	const graph: Record<string, unknown>[] = [
		...glossaryNodes,
		...(isProfile ? [] : [{
			'@type': term || dirTool ? 'WebPage' : news || roundup ? 'NewsArticle' : isCollection ? 'CollectionPage' : 'Article',
			...(term ? { about: { '@id': `${url}#term` }, mainEntity: { '@id': `${url}#term` } } : {}),
			...(dirTool ? { about: { '@id': `${url}#tool` }, mainEntity: { '@id': `${url}#tool` } } : {}),
			...(news ? { datePublished: news.published.toISOString(), articleSection: NEWS_PLATFORM_INFO[news.platform]?.name, about: { '@type': 'Organization', name: NEWS_PLATFORM_INFO[news.platform]?.name } } : {}),
			...(roundup ? { datePublished: roundup.published.toISOString(), articleSection: 'Monthly roundup' } : {}),
			headline: title,
			description: seo?.description ?? entry.data.description,
			image,
			url,
			mainEntityOfPage: url,
			inLanguage: HTML_LANG[entryLocale],
			...(entryLocale !== 'en' ? { isBasedOn: new URL(`/${base}/`, SITE_ORIGIN).href } : {}),
			...(modified ? { dateModified: modified.toISOString() } : {}),
			author: data.authors?.length
				? data.authors.map((a) => ({ '@type': 'Person', name: personName(a), url: `${SITE_ORIGIN}${CONTRIBUTORS_PATH}#${a}` }))
				: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_ORIGIN}/` },
			publisher: { '@id': `${SITE_ORIGIN}/#org` },
			isPartOf: { '@type': 'WebSite', '@id': `${SITE_ORIGIN}/#site`, name: SITE_NAME, url: `${SITE_ORIGIN}/` },
			isAccessibleForFree: true,
			...(citations.length ? { citation: citations.map((c) => ({ '@type': 'CreativeWork', name: c.name, url: c.url, publisher: { '@type': 'Organization', name: c.publisher } })) } : {}),
		}]),
		...(isProfile ? [] : [{
			'@type': 'BreadcrumbList',
			itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
		}]),
		{
			'@type': 'Organization',
			'@id': `${SITE_ORIGIN}/#org`,
			name: SITE_NAME,
			url: `${SITE_ORIGIN}/`,
			logo: `${SITE_ORIGIN}/apple-touch-icon.png`,
			sameAs: ['https://www.instagram.com/selectcreators/', 'https://github.com/shifulaboratories/creators'],
		},
	];
	// Free tools are web apps: free, no signup, in the browser. Search engines show
	// these as tools, and the FAQ answers the questions people type.
	const tool = section === 'tools' ? toolBySlug(base.split('/')[1] ?? '') : undefined;
	if (tool) {
		graph.push({
			'@type': 'WebApplication',
			name: tool.name,
			description: entry.data.description,
			url,
			image,
			applicationCategory: 'BusinessApplication',
			operatingSystem: 'Any (runs in the browser)',
			browserRequirements: 'Requires JavaScript',
			isAccessibleForFree: true,
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
			publisher: { '@id': `${SITE_ORIGIN}/#org` },
		});
	}
	// Tool directory pages are about one product: name, maker's site, category and price.
	if (dirTool) {
		const p = dirTool.pricing as { free?: boolean; fromUsdPerMonth?: number };
		graph.push({
			'@type': 'SoftwareApplication',
			'@id': `${url}#tool`,
			name: dirTool.name,
			description: dirTool.what,
			url: dirTool.url,
			applicationCategory: categoryOf(dirTool.slot)?.label ?? 'BusinessApplication',
			...(p.free || p.fromUsdPerMonth !== undefined
				? { offers: { '@type': 'Offer', price: String(p.free ? 0 : p.fromUsdPerMonth), priceCurrency: 'USD', ...(dirTool.pricingUrl ? { url: dirTool.pricingUrl } : {}) } }
				: {}),
		});
	}
	if (data.faq?.length) {
		graph.push({
			'@type': 'FAQPage',
			mainEntity: data.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
		});
	}
	head.push({
		tag: 'script',
		attrs: { type: 'application/ld+json' },
		content: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c'),
	});
});
