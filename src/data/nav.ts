/**
 * The site's main navigation: one source for the top nav, its dropdowns and
 * the phone menu. Three items, in this order (William, 2026-11-30, after a
 * creator said "too much going on"): Learn, Get Paid, Directory.
 * Every guide section lives under Learn or Get Paid (src/lib/resources-hub.ts);
 * anything else is one search away. Don't add top-level items.
 */
/** `emoji`: a 3D icon for src/components/Icon3D.astro (emoji slug or platform). */
export type NavLink = { label: string; href: string; text?: string; icon?: string; emoji?: string };
/** A top-level item. With `links` it opens a dropdown; without, it's a plain link. */
export type NavGroup = { id: string; label: string; href: string; emoji?: string; chips?: NavLink[]; links?: NavLink[] };

export const NAV: NavGroup[] = [
	{
		id: 'learn',
		label: 'Learn',
		href: '/learn/',
		emoji: 'books',
		links: [
			{ label: 'Grow your audience', href: '/learn/grow/', text: 'Niche, hooks, formats, strategy, case studies', emoji: 'rocket' },
			{ label: 'How the algorithm works', href: '/algorithms/', text: 'What feeds reward, from primary sources', emoji: 'crystal-ball' },
			{ label: 'Platforms', href: '/platforms/', text: 'Instagram, TikTok, YouTube, LinkedIn, X and more', emoji: 'mobile-phone' },
			{ label: 'Account safety', href: '/learn/safety/', text: 'Hacked, banned, impersonated or scammed', emoji: 'shield' },
			{ label: 'What changed this month', href: '/news/', text: 'Platform changes in plain English', emoji: 'newspaper' },
			{ label: 'Start here', href: '/start/', text: 'A short path for your follower count', emoji: 'sparkles' },
		],
	},
	{
		id: 'paid',
		label: 'Get Paid',
		href: '/get-paid/',
		emoji: 'money-with-wings',
		links: [
			{ label: 'Brand deals', href: '/get-paid/brand-deals/', text: 'Price, negotiate, sign, and who to sign with', emoji: 'handshake' },
			{ label: 'What creators charge', href: '/rates/', text: 'Rates by platform and audience size', emoji: 'receipt' },
			{ label: 'Paywall and subscriptions', href: '/paywall/', text: 'Fanfix, OnlyFans, Patreon, Fanvue', emoji: 'locked-with-key' },
			{ label: 'Money and taxes', href: '/get-paid/money/', text: 'Ways to earn, set-asides, LLC vs S corp', emoji: 'bank' },
		],
	},
	{
		id: 'directory',
		label: 'Directory',
		href: '/directory/',
		emoji: 'card-index-dividers',
		links: [
			{ label: 'Creators', href: '/creators/', text: 'What top creators use and recommend', emoji: 'glowing-star' },
			{ label: 'Companies', href: '/team/agency-directory/', text: 'Agencies, managers and who they rep', emoji: 'office-building' },
			{ label: 'Tools', href: '/stack/directory/', text: 'Creator tools, with real prices and our take', emoji: 'toolbox' },
			{ label: 'Jobs', href: '/jobs/', text: 'Our own creator job board, coming soon', emoji: 'briefcase' },
		],
	},
];

/** Which item a path belongs to, for highlighting the top nav. */
export const groupFor = (path: string): string | undefined => {
	const p = path.replace(/\/?$/, '/');
	if (/^\/(directory|creators|team\/agency-directory|team\/rosters|stack\/directory|reviews|jobs)\//.test(p)) return 'directory';
	if (/^\/(get-paid|deals|rates|paywall|earn|money|tools|team)\//.test(p)) return 'paid';
	if (/^\/(learn|start|guides|platforms|grow|strategy|algorithms|case-studies|shortlist|stack|protect|underground|news|glossary)\//.test(p)) return 'learn';
	return undefined;
};

/**
 * The same menus in Spanish and Portuguese, keyed by link href (items by id).
 * Brand and platform names stay as they are. Machine-assisted: see docs/translating.md.
 */
type Words = { label: string; text?: string };
const ENGLISH_ONLY = ['/learn/', '/get-paid/', '/directory/', '/start/', '/strategy/', '/glossary/', '/creators/', '/tools/', '/rates/', '/jobs/', '/stack/directory/'];

const NAV_WORDS: Record<'es' | 'pt-br', { groups: Record<string, string>; links: Record<string, Words> }> = {
	es: {
		groups: { learn: 'Aprender', paid: 'Cobrar', directory: 'Directorio' },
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
		groups: { learn: 'Aprender', paid: 'Ganhar', directory: 'Diretório' },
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
		// Learn is English-only; translated menus open their own guide gallery.
		href: g.id === 'learn' ? `/${locale}/guides/` : loc(g.href),
		chips: g.chips?.map(tr),
		links: g.links?.map(tr),
	}));
}
