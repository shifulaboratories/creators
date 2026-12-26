import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { people } from './data/people';

/**
 * Every guide records who wrote it, who reviewed it, when it was last checked,
 * and how confident we are in it.
 */
const guideFields = z.object({
	// Ids from src/data/people.ts. Shown as "By" and "Reviewed by" bylines.
	authors: z.array(z.string()).default([]),
	reviewers: z.array(z.string()).default([]),
	lastReviewed: z.coerce.date().optional(),
	confidence: z.enum(['verified', 'practitioner-view', 'speculative']).optional(),
	// This guide needs a licensed expert's review (src/data/people.ts EXPERT_FIELDS).
	// Shows "Tax-reviewed" or "Lawyer-reviewed" once a credentialed reviewer signs off,
	// and "Awaiting CPA/lawyer review" until then.
	expertReview: z.enum(['tax', 'legal']).optional(),
	// Insider pages (src/content/docs/insider/, docs/insider.md). `column` is "From the
	// desk" (William's own words only), `interview` ends in exactly five takeaways,
	// `teardown` is a campaign or launch broken down with sourced numbers.
	insider: z
		.object({
			kind: z.enum(['column', 'interview', 'teardown', 'contract', 'report']),
			date: z.coerce.date(),
			// Interviews: who the guest is, as they agreed to be described ("Talent manager, 12 years").
			guest: z.string().max(80).optional(),
			anonymous: z.boolean().default(false),
			takeaways: z.array(z.string().max(220)).optional(),
		})
		.refine((i) => i.kind !== 'interview' || (i.guest && i.takeaways?.length === 5), {
			message: 'an interview needs a guest description and exactly five takeaways',
		})
		.optional(),
	status: z.enum(['outline', 'draft', 'published']).default('outline'),
	// Underground pages must never carry affiliate links or sponsors.
	noAffiliates: z.boolean().default(false),
	// Optional generated cover: big word and color key (see src/styles/sections.css).
	cover: z.object({ label: z.string().optional(), tint: z.string().optional() }).optional(),
	// "The short version": up to three points shown above the guide (or see src/data/tldr.ts).
	tldr: z.array(z.string().max(160)).max(3).optional(),
	// Set only on platform news update pages (src/pages/news/[platform]/[slug].astro).
	news: z
		.object({
			platform: z.string(),
			announced: z.coerce.date(),
			published: z.coerce.date(),
			updated: z.coerce.date().optional(),
			confirmed: z.enum(['official', 'reported']),
		})
		.optional(),
	// Set only on monthly roundup pages (src/pages/news/[month].astro).
	roundup: z.object({ month: z.string(), published: z.coerce.date(), updated: z.coerce.date().optional() }).optional(),
	// Action-first guides (docs/guide-format.md): what the reader walks away with,
	// shown as the lead, and up to three "Do this today" moves that replace the short version.
	payoff: z.string().max(140).optional(),
	// Free tool pages (src/content/docs/tools/): questions people search for, shown by
	// <Faq /> and published as FAQPage structured data (src/route-data.ts).
	faq: z.array(z.object({ q: z.string().max(120), a: z.string().max(600) })).max(8).optional(),
	moves: z
		.array(z.object({ do: z.string().max(140), why: z.string().max(200), source: z.string().max(60).optional() }))
		.max(3)
		.optional(),
	// Translated pages only (src/content/docs/es/, pt-br/). `source` is the short git
	// commit of the English file this was translated from; `npm run i18n:status`
	// flags translations whose English original changed since. See docs/translating.md.
	translation: z
		.object({
			source: z.string().min(7),
			review: z.enum(['machine', 'native']).default('machine'),
			reviewer: z.string().optional(),
		})
		.optional(),
});

const docs = defineCollection({
	loader: docsLoader(),
	schema: (context) =>
		docsSchema({ extend: guideFields })(context).superRefine((d, ctx) => {
			// Bylines must point at someone in src/data/people.ts.
			for (const key of ['authors', 'reviewers'] as const) {
				for (const id of d[key]) {
					if (!people[id]) ctx.addIssue({ code: 'custom', path: [key], message: `"${id}" is not in src/data/people.ts` });
				}
			}
			// A column is William's own words, so it has to carry his byline.
			if (d.insider?.kind === 'column' && !d.authors.includes('william-lee')) {
				ctx.addIssue({ code: 'custom', path: ['authors'], message: 'a From the desk column must list william-lee in authors' });
			}
			// "Fact-checked" is a promise: a named reviewer and a review date. See docs/publishing.md.
			if (d.status === 'published' && (d.reviewers.length === 0 || !d.lastReviewed)) {
				ctx.addIssue({
					code: 'custom',
					path: ['status'],
					message: 'status: published needs reviewers and lastReviewed (see docs/publishing.md)',
				});
			}
		}),
});

/**
 * One YAML file per tool in src/data/tools/. Powers the Stack picker.
 * A tool without a named alternative, or an affiliate tool without its link, fails the build.
 */
const tools = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/data/tools' }),
	schema: z
		.object({
			name: z.string(),
			url: z.url(),
			slot: z.enum([
				'camera',
				'microphone',
				'audio',
				'lighting',
				'editing',
				'design',
				'scheduling',
				'link-in-bio',
				'storefront',
				'paywall',
				'email',
				'analytics',
				'payments',
				'content-protection',
				'clipping',
				'podcast',
				'streaming',
				'growth',
				'courses',
				'community',
				'brand-deals',
				'hiring',
				'banking',
				'ai',
				'music',
				'merch',
			]),
			// Directory fields (src/lib/tool-directory.ts). `what` is one plain sentence.
			what: z.string().max(200).optional(),
			who: z.string().max(160).optional(),
			// Where the price came from: the tool's own pricing page or help center.
			pricingUrl: z.url().optional(),
			// Our review (src/lib/reviews-data.ts) or guide that covers it.
			review: z.string().optional(),
			guide: z.string().optional(),
			platforms: z.array(z.string()).default([]),
			pricing: z.object({
				free: z.boolean(),
				fromUsdPerMonth: z.number().nonnegative().optional(),
				oneTimeUsd: z.number().nonnegative().optional(),
				// The tool's cut of what you sell or earn through it, 0–1.
				feePct: z.number().min(0).max(1).optional(),
				note: z.string().max(160).optional(),
			}),
			bestFor: z.string(),
			// Our pick for its category, with the one-line reason (max one per category).
			pick: z.string().max(200).optional(),
			alternative: z.string().min(1),
			affiliate: z.boolean().default(false),
			affiliateUrl: z.url().optional(),
			lastVerified: z.coerce.date().optional(),
		})
		.refine((t) => !t.what || (t.pricingUrl && t.lastVerified), {
			message: 'a directory entry (with `what`) needs pricingUrl and lastVerified',
		})
		.refine((t) => !t.affiliate || t.affiliateUrl, {
			message: 'affiliate: true needs an affiliateUrl',
		}),
});

/**
 * Curated "shortlist" resources in src/data/resources/. Each says why it is worth
 * someone's time; affiliate links must be flagged like tools.
 */
const resources = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/data/resources' }),
	schema: z.object({
		name: z.string(),
		// A full URL, or a path starting with / for our own guides.
		url: z.string().refine((u) => u.startsWith('/') || URL.canParse(u), 'Must be a URL or a /path'),
		kind: z.enum(['official', 'playbook', 'hiring', 'code', 'tool', 'learning']),
		tint: z.string().default('shortlist'),
		coverLabel: z.string().optional(),
		why: z.string().min(20),
		free: z.boolean(),
		featured: z.boolean().default(false),
		affiliate: z.boolean().default(false),
		// Who made it, credited on the card (e.g. "Colin and Samir").
		by: z.string().optional(),
		// Creator directory ids (src/data/creators/) this resource is by or about.
		creators: z.array(z.string()).default([]),
	}),
});

/**
 * The creator directory, one YAML file per creator in src/data/creators/.
 * Each becomes /creators/<file name>/. Every tool and piece of advice carries
 * the page or video it came from and a date. `quote: true` means the exact
 * words; otherwise it is our paraphrase and is shown that way.
 */
const sourced = {
	source: z.url(),
	sourceTitle: z.string(),
	date: z.string(),
};
const creators = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/data/creators' }),
	schema: z.object({
		name: z.string(),
		known: z.string().max(90),
		niche: z.enum(['education', 'lifestyle', 'beauty', 'fashion', 'fitness', 'food', 'business', 'film', 'music', 'podcast', 'tech', 'gaming', 'short-form', 'entertainment', 'strategy']),
		platforms: z.array(z.enum(['youtube', 'tiktok', 'instagram', 'podcast', 'newsletter', 'twitch', 'x', 'linkedin'])).min(1),
		site: z.url().optional(),
		about: z.string().min(40),
		// Only photos we may use: ours, theirs with written permission, or a license that
		// allows commercial use. The file goes in src/assets/creators/.
		photo: z.object({ file: z.string(), credit: z.string(), license: z.string(), source: z.url().optional() }).optional(),
		tools: z.array(z.object({ name: z.string(), use: z.string(), ...sourced })).default([]),
		advice: z.array(z.object({ text: z.string(), quote: z.boolean().default(true), ...sourced })).default([]),
		// A docs id like case-studies/mrbeast
		caseStudy: z.string().optional(),
		// Videos by or about them. Only from their own channel or a credible outlet's
		// official channel, never reuploads. Check the id against the uploader first.
		videos: z
			.array(
				z.discriminatedUnion('platform', [
					z.object({ platform: z.literal('youtube'), id: z.string().regex(/^[A-Za-z0-9_-]{11}$/), title: z.string(), channel: z.string(), date: z.string(), why: z.string().min(20) }),
					z.object({ platform: z.literal('tiktok'), id: z.string().regex(/^\d{15,20}$/), handle: z.string(), title: z.string(), date: z.string(), stat: z.string().optional(), why: z.string().min(20) }),
				]),
			)
			.default([]),
	}),
});

/**
 * Talks worth watching, in src/data/videos/. Only primary sources: people who
 * build the platforms, or practitioners speaking on the record. No reuploads.
 */
const videos = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/data/videos' }),
	schema: z.object({
		youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
		title: z.string(),
		channel: z.string().optional(),
		published: z.coerce.date(),
		speakers: z.string(),
		// insider: works at the platform. practitioner: works with creators on the record.
		tier: z.enum(['insider', 'practitioner']),
		why: z.string().min(20),
		topics: z.array(z.string()).default([]),
	}),
});

/**
 * Creator setups in src/data/setups/: only gear a creator has published
 * themselves, with the page it came from and the date it describes.
 */
const setups = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/data/setups' }),
	schema: z.object({
		creator: z.string(),
		known: z.string(),
		site: z.url(),
		source: z.url(),
		sourceTitle: z.string(),
		asOf: z.string(),
		// What they make, so readers can find someone like them.
		niche: z.enum(['education', 'lifestyle', 'beauty', 'business', 'film', 'music', 'podcast', 'tech', 'gaming', 'short-form']),
		// page: their own gear page. video: their own setup video (youtubeId required).
		from: z.enum(['page', 'video']).default('page'),
		youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/).optional(),
		// A total only when the creator states one, in their words (e.g. "$5,963").
		cost: z.string().optional(),
		note: z.string().optional(),
		gear: z.object({
			camera: z.array(z.string()).default([]),
			lens: z.array(z.string()).default([]),
			audio: z.array(z.string()).default([]),
			lighting: z.array(z.string()).default([]),
			editing: z.array(z.string()).default([]),
			support: z.array(z.string()).default([]),
		}),
	}).refine((s) => s.from !== 'video' || s.youtubeId, { message: 'from: video needs a youtubeId' }),
});

/**
 * Platform news in src/data/news/: one Markdown file per change. The body is
 * "What changed"; frontmatter holds the plain-language takeaways and sources.
 * See docs/news.md for how updates are added (including the daily check).
 */
export const NEWS_PLATFORMS = ['instagram', 'tiktok', 'youtube', 'facebook', 'linkedin', 'x'] as const;
const news = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/data/news' }),
	schema: z
		.object({
			title: z.string().max(90),
			// Shown as the lead and the meta description: 70-160 characters for search.
			summary: z.string().min(70).max(160),
			platform: z.enum(NEWS_PLATFORMS),
			kind: z.enum(['algorithm', 'monetization', 'policy', 'tools', 'business']),
			// When the platform announced it, and when we published it here.
			announced: z.coerce.date(),
			published: z.coerce.date(),
			updated: z.coerce.date().optional(),
			// When it takes effect, in words ("Feb 1, 2027"), if different from announced.
			effective: z.string().optional(),
			// official: the platform's own words. reported: credible reporting, not confirmed by the platform.
			confirmed: z.enum(['official', 'reported']),
			impact: z.enum(['high', 'medium', 'low']).default('medium'),
			whoItAffects: z.string().max(140),
			forYou: z.array(z.string().max(240)).min(1).max(4),
			doThis: z.array(z.string().max(200)).max(3).default([]),
			sources: z
				.array(
					z.object({
						title: z.string(),
						url: z.url(),
						publisher: z.string(),
						date: z.coerce.date().optional(),
						official: z.boolean().default(false),
					}),
				)
				.min(1),
			// Our guide for this platform, if any (defaults to /platforms/<platform>/).
			guide: z.string().optional(),
		})
		.refine((n) => n.confirmed !== 'official' || n.sources.some((s) => s.official), {
			message: 'confirmed: official needs at least one source with official: true',
		}),
});

// Overrides for Starlight's own UI strings per language (src/content/i18n/*.json).
const i18n = defineCollection({ loader: i18nLoader(), schema: i18nSchema() });

// Monthly "What changed" roundups (src/data/roundups/YYYY-MM.md), shown at /news/YYYY-MM/.
// The month's changes come from News and the timeline automatically; this file
// adds the editor's layer: the big picture (body), the ones that matter, what to
// do, and what we're watching but can't confirm. Rules: docs/news.md.
const roundupSource = z.object({ title: z.string(), url: z.url(), publisher: z.string(), date: z.coerce.date().optional(), official: z.boolean().default(false) });
const roundups = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/data/roundups' }),
	schema: z.object({
		title: z.string().max(100),
		summary: z.string().min(70).max(160),
		published: z.coerce.date(),
		updated: z.coerce.date().optional(),
		// Set while the month is still running: covers changes announced up to this day.
		through: z.coerce.date().optional(),
		// The month's thread, in a few words. Shown as a chip.
		theme: z.string().max(40),
		// Changelog ids (timeline ids, or news-<slug> for full updates) from this month.
		top: z.array(z.object({ id: z.string(), why: z.string().max(260) })).min(1).max(3),
		doThis: z.array(z.string().max(220)).min(1).max(5),
		// Not a platform change, but creators should know (official policy pushes, studies we trust).
		alsoWorth: z.array(z.object({ title: z.string().max(100), what: z.string().max(320), sources: z.array(roundupSource).min(1) })).default([]),
		// Talked about, not confirmed. Never presented as fact.
		watching: z.array(z.object({ title: z.string().max(100), what: z.string().max(320), sources: z.array(roundupSource).default([]) })).default([]),
	}),
});

export const collections = { docs, i18n, tools, resources, videos, setups, news, creators, roundups };
