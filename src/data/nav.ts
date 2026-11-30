/**
 * The site's main navigation: one source for the top nav, its dropdowns and
 * the phone menu. Five items, in this order (William, 2026-11-27):
 * Resources, Jobs, Directories (Creators, Companies, Tools), News, Contributors.
 * Every guide section lives under Resources; anything else is one search away.
 * Don't add top-level items.
 */
/** `emoji`: a 3D icon for src/components/Icon3D.astro (emoji slug or platform). */
export type NavLink = { label: string; href: string; text?: string; icon?: string; emoji?: string };
/** A top-level item. With `links` it opens a dropdown; without, it's a plain link. */
export type NavGroup = { id: string; label: string; href: string; emoji?: string; chips?: NavLink[]; links?: NavLink[] };

export const NAV: NavGroup[] = [
	{
		id: 'resources',
		label: 'Resources',
		href: '/resources/',
		emoji: 'books',
		// The same eight choices as the Resources page (src/lib/resources-hub.ts).
		chips: [
			{ label: 'Instagram', href: '/resources/instagram/', icon: 'instagram', emoji: 'instagram' },
			{ label: 'TikTok', href: '/resources/tiktok/', icon: 'tiktok', emoji: 'tiktok' },
			{ label: 'More platforms', href: '/platforms/', icon: 'youtube', emoji: 'mobile-phone' },
		],
		links: [
			{ label: 'General', href: '/resources/general/', text: 'Grow, strategy, case studies, account safety', emoji: 'rocket' },
			{ label: 'Algorithm', href: '/algorithms/', text: 'How feeds pick what people see', emoji: 'crystal-ball' },
			{ label: 'Monetization', href: '/resources/monetization/', text: 'Ways to earn, rates, taxes, free tools', emoji: 'money-with-wings' },
			{ label: 'Paywall and subscriptions', href: '/paywall/', text: 'Fanfix, OnlyFans, Patreon, Fanvue', emoji: 'locked-with-key' },
			{ label: 'Brand deals', href: '/resources/brand-deals/', text: 'Pitch, price, negotiate, managers', emoji: 'handshake' },
			{ label: 'All resources', href: '/resources/', text: 'Pick from eight, or search every guide', emoji: 'books' },
		],
	},
	{ id: 'jobs', label: 'Jobs', href: '/jobs/', emoji: 'briefcase' },
	{
		id: 'directories',
		label: 'Directories',
		href: '/directories/',
		emoji: 'card-index-dividers',
		links: [
			{ label: 'Creators', href: '/creators/', text: 'What top creators use and recommend', emoji: 'glowing-star' },
			{ label: 'Companies', href: '/team/agency-directory/', text: 'Agencies, managers and who they rep', emoji: 'office-building' },
			{ label: 'Tools', href: '/stack/directory/', text: 'Every creator tool, with real prices', emoji: 'toolbox' },
		],
	},
	{ id: 'news', label: 'News', href: '/news/', emoji: 'newspaper' },
	{ id: 'contributors', label: 'Contributors', href: '/about/contributors/', emoji: 'memo' },
];

/** Which item a path belongs to, for highlighting the top nav. */
export const groupFor = (path: string): string | undefined => {
	const p = path.replace(/\/?$/, '/');
	if (/^\/(directories|creators|team\/agency-directory|team\/rosters|stack\/directory)\//.test(p)) return 'directories';
	if (/^\/jobs\//.test(p)) return 'jobs';
	if (/^\/news\//.test(p)) return 'news';
	if (/^\/about\/contributors\//.test(p)) return 'contributors';
	if (/^\/(resources|guides|platforms|grow|strategy|insider|algorithms|case-studies|shortlist|deals|paywall|earn|rates|tools|money|team|stack|reviews|protect|underground|glossary)\//.test(p)) return 'resources';
	return undefined;
};

/**
 * The same menus in Spanish and Portuguese, keyed by link href (items by id).
 * Brand and platform names stay as they are. Machine-assisted: see docs/translating.md.
 */
type Words = { label: string; text?: string };
const ENGLISH_ONLY = ['/resources/', '/directories/', '/strategy/', '/insider/', '/glossary/', '/creators/', '/tools/', '/rates/', '/jobs/', '/stack/directory/'];

const NAV_WORDS: Record<'es' | 'pt-br', { groups: Record<string, string>; links: Record<string, Words> }> = {
	es: {
		groups: { resources: 'Recursos', jobs: 'Empleos', directories: 'Directorios', news: 'Noticias', contributors: 'Colaboradores' },
		links: {
			'/algorithms/': { label: 'Algoritmo', text: 'Cómo funciona cada feed' },
			'/grow/': { label: 'Haz crecer tu audiencia', text: 'Hooks, formatos, algoritmos, casos' },
			'/deals/': { label: 'Colaboraciones con marcas', text: 'Proponer, cotizar, negociar, contratos' },
			'/paywall/': { label: 'Paywall', text: 'Fanfix, OnlyFans, Patreon, Fanvue' },
			'/money/': { label: 'Finanzas básicas', text: 'Impuestos, apartados, LLC vs S corp (EE. UU.)' },
			'/tools/': { label: 'Herramientas gratis', text: 'Media kit, factura y calculadoras (en inglés)' },
			'/guides/': { label: 'Todos los recursos', text: 'Busca y explora todas las guías' },
			'/resources/': { label: 'Todos los recursos', text: 'Elige entre ocho o busca (en inglés)' },
			'/resources/general/': { label: 'General', text: 'Crecer, estrategia, casos, seguridad (en inglés)' },
			'/resources/monetization/': { label: 'Monetización', text: 'Ingresos, tarifas, impuestos (en inglés)' },
			'/resources/brand-deals/': { label: 'Colaboraciones con marcas', text: 'Proponer, cotizar, negociar (en inglés)' },
			'/resources/instagram/': { label: 'Instagram' },
			'/resources/tiktok/': { label: 'TikTok' },
			'/platforms/': { label: 'Más plataformas', text: 'YouTube, Facebook, LinkedIn, X y más' },
			'/creators/': { label: 'Creadores', text: 'Qué usan y recomiendan (en inglés)' },
			'/team/agency-directory/': { label: 'Empresas', text: 'Agencias, managers y a quién representan' },
			'/stack/directory/': { label: 'Herramientas', text: 'Cada herramienta, con precios reales (en inglés)' },
		},
	},
	'pt-br': {
		groups: { resources: 'Recursos', jobs: 'Vagas', directories: 'Diretórios', news: 'Notícias', contributors: 'Colaboradores' },
		links: {
			'/algorithms/': { label: 'Algoritmo', text: 'Como cada feed funciona' },
			'/grow/': { label: 'Cresça seu público', text: 'Hooks, formatos, algoritmos, casos' },
			'/deals/': { label: 'Publis com marcas', text: 'Propor, precificar, negociar, contratos' },
			'/paywall/': { label: 'Paywall', text: 'Fanfix, OnlyFans, Patreon, Fanvue' },
			'/money/': { label: 'Finanças básicas', text: 'Impostos, reservas, LLC vs S corp (EUA)' },
			'/tools/': { label: 'Ferramentas grátis', text: 'Mídia kit, fatura e calculadoras (em inglês)' },
			'/guides/': { label: 'Todos os recursos', text: 'Busque e explore todos os guias' },
			'/resources/': { label: 'Todos os recursos', text: 'Escolha entre oito ou busque (em inglês)' },
			'/resources/general/': { label: 'Geral', text: 'Crescer, estratégia, casos, segurança (em inglês)' },
			'/resources/monetization/': { label: 'Monetização', text: 'Renda, cachês, impostos (em inglês)' },
			'/resources/brand-deals/': { label: 'Publis com marcas', text: 'Propor, precificar, negociar (em inglês)' },
			'/resources/instagram/': { label: 'Instagram' },
			'/resources/tiktok/': { label: 'TikTok' },
			'/platforms/': { label: 'Mais plataformas', text: 'YouTube, Facebook, LinkedIn, X e mais' },
			'/creators/': { label: 'Criadores', text: 'O que usam e recomendam (em inglês)' },
			'/team/agency-directory/': { label: 'Empresas', text: 'Agências, empresários e quem representam' },
			'/stack/directory/': { label: 'Ferramentas', text: 'Cada ferramenta, com preços reais (em inglês)' },
		},
	},
};

/** NAV in a language, with links pointing at that language's pages. */
export function navFor(locale: 'en' | 'es' | 'pt-br'): NavGroup[] {
	if (locale === 'en') return NAV;
	const w = NAV_WORDS[locale];
	// English-only pages keep their English address.
	const loc = (href: string) => (ENGLISH_ONLY.some((p) => href.startsWith(p)) ? href : `/${locale}${href}`);
	const tr = (l: NavLink): NavLink => {
		const words = w.links[l.href];
		return { ...l, label: words?.label ?? l.label, text: words?.text ?? l.text, href: loc(l.href) };
	};
	return NAV.map((g) => ({
		...g,
		label: w.groups[g.id] ?? g.label,
		// The Resources page is English-only; translated menus open their own guide gallery.
		href: g.id === 'resources' ? `/${locale}/guides/` : loc(g.href),
		chips: g.chips?.map(tr),
		links: g.links?.map(tr),
	}));
}
