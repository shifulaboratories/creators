// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SITE_NAME, SITE_DESCRIPTION, REPO_URL } from './src/site.mjs';
import { STARLIGHT_LOCALES } from './src/i18n/locales.mjs';
import { ui } from './src/i18n/ui-sidebar.mjs';

// Pages we tell search engines not to index (src/route-data.ts) stay out of the
// sitemap too: unwritten outlines (status: outline, the default) and 404.
const DOCS = 'src/content/docs';
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const noindex = new Set(
	walk(DOCS)
		.filter((f) => /\.mdx?$/.test(f))
		.filter((f) => {
			const fm = readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
			const status = fm.match(/^status:\s*["']?(\w+)/m)?.[1] ?? 'outline';
			return status === 'outline';
		})
		.map((f) => '/' + relative(DOCS, f).replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '') + '/')
		.map((p) => p.replace(/\/+/g, '/'))
		.filter((p) => p !== '/guides/'),
);
noindex.add('/404/');
noindex.add('/offline/');

// <lastmod> for the sitemap: a guide's lastReviewed date, a news update's updated or
// published date. Search engines use it to decide what to recrawl first.
const fmDate = (fm, key) => fm.match(new RegExp(`^\\s*${key}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
const lastmod = new Map();
for (const f of walk(DOCS).filter((f) => /\.mdx?$/.test(f))) {
	const fm = readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
	const d = fmDate(fm, 'lastReviewed');
	const p = ('/' + relative(DOCS, f).replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '') + '/').replace(/\/+/g, '/');
	if (d) lastmod.set(p, d);
}
for (const f of walk('src/data/news').filter((f) => f.endsWith('.md'))) {
	const fm = readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
	const platform = fm.match(/^platform:\s*["']?([\w-]+)/m)?.[1];
	const d = fmDate(fm, 'updated') ?? fmDate(fm, 'published');
	if (platform && d) lastmod.set(`/news/${platform}/${relative('src/data/news', f).replace(/\.md$/, '')}/`, d);
}
// Agency reviews stay out of search until enough reviews are published (docs/community.md); /moderate/ is team-only.
noindex.add('/agency-reviews/');
noindex.add('/moderate/');

// Sidebar groups, labeled in every language (src/i18n/ui-sidebar.mjs).
const section = (key, directory = key) => ({ label: ui.en[key], items: [{ autogenerate: { directory } }] });

// Old and short addresses. Astro writes a small HTML page for each; the
// _redirects file written after the build (below) makes Cloudflare answer with
// a real 301 first, which search engines and link previews follow.
const REDIRECTS = {
	'/grow/algorithms': '/algorithms/how-recommenders-work/',
	'/grow/case-studies': '/case-studies/',
	'/goldmines': '/case-studies/',
	'/goldmines/mrbeast-production-handbook': '/case-studies/mrbeast/',
	'/grow/strategy': '/grow/niche/',
	'/earn/brand-deals': '/deals/brand-deals/',
	'/earn/pricing': '/deals/pricing/',
	'/news/weekly': '/news/',
	// Stack outlines replaced by the tool directory and the setups on /stack/.
	'/stack/software-by-job': '/stack/directory/',
	'/stack/merch-and-products': '/stack/directory/merch/',
	'/stack/gear-by-budget': '/stack/directory/',
	// Short addresses (src/data/nav.ts).
	'/companies': '/team/agency-directory/',
	'/contributors': '/about/contributors/',
	'/careers': '/jobs/',
	'/paid': '/get-paid/',
	'/directories': '/directory/',
	// The eight Resources choices became Learn and Get Paid (2026-11-30).
	'/resources': '/learn/',
	'/resources/general': '/learn/grow/',
	'/resources/algorithm': '/algorithms/',
	'/resources/instagram': '/platforms/instagram/',
	'/resources/tiktok': '/platforms/tiktok/',
	'/resources/platforms': '/platforms/',
	'/resources/monetization': '/get-paid/money/',
	'/resources/paywall': '/paywall/',
	'/resources/brand-deals': '/get-paid/brand-deals/',
	// Scraped job listings retired; one Jobs page with the boards.
	'/jobs/open-roles': '/jobs/',
	'/jobs/boards': '/jobs/',
	// News and the platform timeline became one "What changed this month".
	'/news/timeline': '/news/',
	'/news/instagram': '/news/',
	'/news/tiktok': '/news/',
	'/news/youtube': '/news/',
	'/news/facebook': '/news/',
	'/news/linkedin': '/news/',
	'/news/x': '/news/',
	// One page per question (2026-11-30).
	'/algorithms/why-feeds-exist': '/algorithms/how-recommenders-work/',
	'/algorithms/compare-platforms': '/algorithms/what-to-optimize/',
	'/algorithms/watch-and-learn': '/algorithms/the-research/',
	// Free tools, toys and quizzes cut on 2026-11-30 (only three tools stay).
	'/tools/media-kit-builder': '/deals/pitching-brands/',
	'/tools/brand-deal-rate-calculator': '/deals/pricing/',
	'/tools/cpm-rpm-calculator': '/deals/pricing/',
	'/tools/agency-commission-calculator': '/deals/agencies-and-commissions/',
	'/tools/invoice-generator': '/deals/getting-paid/',
	'/tools/membership-fee-calculator': '/paywall/',
	'/tools/fan-subscription-calculator': '/paywall/compare/',
	'/tools/instagram-engagement-rate-calculator': '/tools/engagement-rate-calculator/',
	'/tools/tiktok-engagement-rate-calculator': '/tools/engagement-rate-calculator/',
	'/tools/youtube-engagement-rate-calculator': '/tools/engagement-rate-calculator/',
	'/tools/youtube-money-calculator': '/platforms/youtube/',
	'/tools/monetization-checker': '/money/monetization-paths/',
	'/tools/youtube-monetization-checker': '/platforms/youtube/',
	'/tools/tiktok-creator-rewards-checker': '/platforms/tiktok/',
	'/tools/x-monetization-checker': '/platforms/x/',
	'/tools/best-time-to-post': '/grow/cadence/',
	'/tools/posting-schedule-planner': '/grow/cadence/',
	'/tools/follower-growth-calculator': '/grow/analytics/',
	'/tools/caption-character-counter': '/grow/hooks/',
	'/tools/niche-finder': '/grow/niche/',
	'/tools/s-corp-calculator': '/money/llc-vs-s-corp/',
	'/algorithms/taste-map': '/algorithms/how-recommenders-work/',
	'/team/readiness-check': '/team/when-to-get-a-manager/',
	// Merged so each question has one page (2026-12-06, "still too complicated").
	'/rates': '/deals/pricing/',
	'/rates/instagram-nano': '/deals/pricing/',
	'/rates/instagram-micro': '/deals/pricing/',
	'/rates/instagram-macro': '/deals/pricing/',
	'/rates/instagram-mega': '/deals/pricing/',
	'/rates/tiktok-nano': '/deals/pricing/',
	'/rates/tiktok-micro': '/deals/pricing/',
	'/rates/tiktok-macro': '/deals/pricing/',
	'/rates/tiktok-mega': '/deals/pricing/',
	'/rates/youtube-nano': '/deals/pricing/',
	'/rates/youtube-micro': '/deals/pricing/',
	'/rates/youtube-macro': '/deals/pricing/',
	'/rates/youtube-mega': '/deals/pricing/',
	'/earn': '/get-paid/money/',
	'/earn/monetization-paths': '/money/monetization-paths/',
	'/earn/affiliate-links': '/money/affiliate-links/',
	'/earn/paywalls-and-memberships': '/paywall/',
	'/strategy': '/learn/grow/',
	'/strategy/clipping': '/grow/clipping/',
	'/strategy/fan-pages': '/grow/fan-pages/',
	'/strategy/multiple-impressions': '/grow/multiple-impressions/',
	'/shortlist': '/case-studies/',
	'/shortlist/mrbeast-production-handbook': '/case-studies/mrbeast/',
	'/stack': '/stack/directory/',
	'/reviews': '/stack/directory/',
	'/reviews/beacons-vs-gumroad': '/reviews/beacons/',
	'/reviews/beacons-vs-stan': '/reviews/beacons/',
	'/reviews/linktree-vs-beacons': '/reviews/linktree/',
	'/reviews/linktree-vs-stan': '/reviews/linktree/',
	'/reviews/passionfroot-vs-collabstr': '/reviews/passionfroot/',
	'/reviews/stan-vs-gumroad': '/reviews/stan-store/',
	'/tools/creator-tax-calculator': '/money/set-aside/',
	// Read-only site (2026-12-06): submissions and AI answers removed. The offer
	// and contract checkers came back as browser-only tools the same day.
	'/agency-reviews': '/team/agency-directory/',
	'/brands-paying': '/get-paid/brand-deals/',
	'/office-hours': '/about/',
	'/weekly': '/about/',
	'/moderate': '/',
	'/insider/rate-report': '/deals/pricing/',
};
// Addresses that leave the site or need a wildcard, so they live only in _redirects.
// The Spanish and Portuguese editions were removed on 2026-11-30: send every
// /es/ and /pt-br/ page to its English original. The public roadmap and
// changelog moved to GitHub on the same day.
const EXTRA_REDIRECTS = [
	'/es / 301',
	'/es/* /:splat 301',
	'/pt-br / 301',
	'/pt-br/* /:splat 301',
	`/roadmap ${REPO_URL}/issues 301`,
	`/roadmap/ ${REPO_URL}/issues 301`,
	`/changelog ${REPO_URL}/releases 301`,
	`/changelog/ ${REPO_URL}/releases 301`,
	// One glossary page; each term is an anchor on it (2026-11-30).
	'/glossary/:slug/ /glossary/#:slug 301',
	'/glossary/:slug /glossary/#:slug 301',
];
const writeRedirects = {
	name: 'cloudflare-redirects',
	hooks: {
		'astro:build:done': ({ dir }) => {
			const lines = [...Object.entries(REDIRECTS).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`]), ...EXTRA_REDIRECTS];
			writeFileSync(new URL('_redirects', dir), lines.join('\n') + '\n');
		},
	},
};

export default defineConfig({
	site: 'https://creators.select',
	// Render pages in parallel; the animated previews (src/lib/og-video.ts) dominate build time.
	build: { concurrency: 4 },
	vite: {
		build: {
			// Small stylesheets go inline in the page instead of costing a separate
			// render-blocking request on a phone connection. The big shared
			// Starlight sheet stays a cached file. Other assets keep Vite's default.
			assetsInlineLimit: (file, content) => (file.endsWith('.css') ? content.length < 20_000 : undefined),
		},
	},
	// Start loading a page as soon as a finger touches its link, and the next
	// guide as soon as its link scrolls into view (src/components/Pagination.astro).
	prefetch: { prefetchAll: true, defaultStrategy: 'tap' },
	redirects: REDIRECTS,
	integrations: [
		writeRedirects,
		sitemap({
			filter: (url) => !noindex.has(new URL(url).pathname),
			serialize: (item) => {
				const d = lastmod.get(new URL(item.url).pathname);
				return d ? { ...item, lastmod: d } : item;
			},
		}),
		starlight({
			title: SITE_NAME,
			description: SITE_DESCRIPTION,
			logo: { src: './src/assets/logo-lockup.svg', alt: SITE_NAME, replacesTitle: true },
			favicon: '/favicon.svg',
			// English only, at the root (src/i18n/locales.mjs).
			defaultLocale: 'root',
			locales: STARLIGHT_LOCALES,
			// Per-page link previews and structured data (src/route-data.ts).
			routeMiddleware: './src/route-data.ts',
			head: [
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				{ tag: 'link', attrs: { rel: 'manifest', href: '/manifest.webmanifest' } },
				{ tag: 'meta', attrs: { name: 'theme-color', content: '#050505' } },
				{
					// Page transitions slide in the direction you swiped or tapped (src/styles/docs.css).
					// Card-to-page morph (issue #113): the tapped card's [data-morph] part (a creator's
					// avatar, a tool's logo) glides into the [data-morph-target] on the page it opens,
					// and back again. Names are set only for the one navigation, so a list of 100
					// cards never captures 100 snapshots.
					tag: 'script',
					// A list link can carry [data-morph] on its picture or [data-morph="title"] on its
					// title; the page it opens has the matching [data-morph-target="icon"|"title"].
					content: `(function(){var S=sessionStorage,D=document;function m(p){var l=D.querySelectorAll('a[href] [data-morph]');for(var i=0;i<l.length;i++){var a=l[i].closest('a');if(a&&a.pathname===p)return l[i]}}function k(el){return el.dataset.morph||'icon'}function g(x){return D.querySelector('[data-morph-target="'+x+'"]')}function n(el,x,vt){if(!el)return;el.style.viewTransitionName=x==='title'?'sc-title':'sc-morph';vt.finished.finally(function(){el.style.viewTransitionName=''})}
addEventListener('pagereveal',function(e){try{var d=S.getItem('sc-nav'),x=S.getItem('sc-morph');S.removeItem('sc-nav');S.removeItem('sc-morph');if(!e.viewTransition)return;var ms=S.getItem('sc-nav-ms');S.removeItem('sc-nav-ms');if(d&&ms)document.documentElement.style.setProperty('--sc-nav-ms',ms+'ms');if(d)e.viewTransition.types.add(d);if(x)return n(g(x),x,e.viewTransition);var f=navigation.activation&&navigation.activation.from,el=f&&!d&&m(new URL(f.url).pathname);if(el)n(el,k(el),e.viewTransition)}catch(_){}});
addEventListener('pageswap',function(e){try{if(!e.viewTransition||!e.activation||!e.activation.entry)return;var el=m(new URL(e.activation.entry.url).pathname);if(el){S.setItem('sc-morph',k(el));n(el,k(el),e.viewTransition)}else if(!S.getItem('sc-nav')){n(g('icon'),'icon',e.viewTransition);n(g('title'),'title',e.viewTransition)}}catch(_){}})})()`,
				},
			],
			components: {
				Head: './src/components/Head.astro',
				Search: './src/components/Search.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
				PageTitle: './src/components/PageTitle.astro',
				SkipLink: './src/components/SkipLink.astro',
				Pagination: './src/components/Pagination.astro',
				Header: './src/components/Header.astro',
				MobileMenuToggle: './src/components/MobileMenuToggle.astro',
			},
			social: [
				{ icon: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/selectcreators/' },
				{ icon: 'github', label: 'GitHub', href: REPO_URL },
			],
			editLink: { baseUrl: `${REPO_URL}/edit/main/` },
			lastUpdated: true,
			customCss: ['./src/styles/custom.css', './src/styles/docs.css', './src/styles/library.css', './src/styles/feed.css'],
			sidebar: [
				{ label: ui.en.start, link: '/' },
				{ label: ui.en.all, link: '/guides/' },
				section('algorithms'),
				section('platforms'),
				section('case-studies'),
				section('shortlist'),
				section('grow'),
				section('strategy'),
				section('insider'),
				section('earn'),
				section('paywall'),
				section('deals'),
				section('money'),
				section('tools'),
				section('rates'),
				section('reviews'),
				section('team'),
				section('stack'),
				section('protect'),
				section('underground'),
				section('news'),
				section('jobs'),
				section('about'),
			],
		}),
	],
});
