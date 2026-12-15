# Search: internal links, structured data, alt text, speed

How the site helps search engines (and people's own AI tools) understand and rank it. Titles, descriptions, the sitemap and Markdown copies are covered in [glossary.md](glossary.md) and `src/data/seo.ts`.

## Check it

```sh
npm run build && npm run seo          # summary
npm run seo -- --all                  # every page behind each finding
```

`scripts/seo-audit.mjs` reads `dist/` and reports, for every page in the sitemap:

- **Internal links.** How many other pages link to each page *from their content* (the header, footer and phone menu don't count). Orphans (0) and weakly linked pages (1) are listed. Every guide should also be linked from its hub or section page.
- **Structured data.** JSON-LD that doesn't parse, nodes without `@type`, Articles missing headline, image, author, publisher or a date, broken breadcrumbs, two main nodes on one page.
- **Images.** `<img>` without `alt`, and `role="img"` SVGs without a name.
- **Titles.** Missing or duplicate `<title>` and description, not exactly one `<h1>`.

CI runs it after the link check. It fails only on hard errors (JSON-LD that doesn't parse, an image with no `alt`, a page with no title); the rest is advice.

## Internal links

- **Related guides** (end of every guide, `src/lib/related.ts`): three guides picked at build time from links between guides (+3 each way), shared glossary words (+1.5 each), the same Start here path (+1) and the same section (+1). Ties go to the less-linked guide. The pager's next/previous and the Start here next step are left out so the block never repeats them. To change what shows, link the guides to each other in their text or tag glossary words; don't hand-curate lists.
- **Words in this guide** links each guide to its glossary terms; the glossary links back (`guides:` in `src/data/glossary/terms.ts`).
- **Creators like X** on creator profiles breaks ties with a fixed per-page shuffle, so every profile is suggested somewhere.

## Structured data

Built in `src/route-data.ts` for every Starlight page (creator profiles build their own `ProfilePage`).

- Guides: `Article` with author, dates, `citation` from Sources. News and roundups: `NewsArticle`.
- Section fronts, Learn / Get Paid hubs, Start here paths and tool directory category pages: `CollectionPage`.
- Tool directory pages: `WebPage` whose `mainEntity` is a `SoftwareApplication` (category, price from the tool's YAML, `dateModified` from `lastVerified`). No ratings: we don't publish any.
- Free tools: `WebApplication`; any page with `faq:` adds `FAQPage`.
- Breadcrumbs follow the address: every parent page that exists, by its title (`CRUMB_NAMES` for pages built in `src/pages/`). Tool pages add their category.

Check a page by hand at https://search.google.com/test/rich-results or https://validator.schema.org.

## Alt text

- Images that carry meaning get a description of what they show (press screenshots, diagrams as `role="img"` SVG with `aria-label`).
- Decorative images (emoji icons, logos inside a named link or button, YouTube thumbnails inside a "Play: title" button) get `alt=""`.
- Inside an `aria-hidden` wrapper, don't add `role="img"`.
- When a link shows short text but needs more context, add a `sr-only` span rather than an `aria-label` that drops the visible text (Lighthouse flags the mismatch).

## Core Web Vitals

Rules and how to measure are in [performance.md](performance.md). Last check (2026-12-15, Lighthouse 12 mobile, median of 3, local brotli server): home, a guide, a hub, the tool directory, a tool page, creators and glossary all score 99 performance, LCP about 1.9s (lab, slow 4G), CLS 0, TBT 0; accessibility 100 after the fixes in that PR.
