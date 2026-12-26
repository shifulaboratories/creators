# Phone speed

How we keep pages fast on a mid-range phone, and how to measure it.

## Measure

Lighthouse, mobile preset (simulated slow 4G, 4x CPU), median of 3 runs, against the built site served locally with Brotli:

1. `npm run build`
2. Serve `dist/` with any static server that sends `Cache-Control: immutable` for `/_astro/*` and Brotli for text.
3. Run Lighthouse (`npx lighthouse <url> --only-categories=performance`, Chromium at `/opt/pw-browsers/chromium` in cloud sessions).

Pages we check: `/`, `/guides/`, `/learn/`, `/get-paid/`, `/deals/pricing/`, `/platforms/instagram/`, `/algorithms/how-recommenders-work/`, `/paywall/`, `/news/`, `/directory/`, `/stack/directory/`, `/case-studies/mrbeast/`, `/tools/engagement-rate-calculator/`, `/team/agency-directory/`.

## Rules

- **Fonts.** Geist (text) and Syne (headings) are preloaded on every page by `src/components/FontPreload.astro` (Starlight `Head` override in `src/components/Head.astro`, and the home page's own head). Until they arrive, `Geist Fallback` and `Syne Fallback` scale the system font to the same width and line height, so text doesn't jump when the real font swaps in. If you change fonts, re-measure the overrides from the font files (fontTools: average advance width vs Arial/Liberation Sans for `size-adjust`, then `ascent`/`descent` divided by it).
- **Above-the-fold motion is CSS only.** Anything visible at first paint must not wait for a script to appear. The home hero's rise-in is a CSS animation; the scroll reveals below it still use the script.
- **Search loads on intent.** `src/components/Search.astro` is our own box over Pagefind (no Pagefind UI). `src/scripts/search.ts`, the Pagefind index and `/search-index.json` (~20 KB) load on hover, touch, focus or Ctrl+K, not on every page view. To put a guide first for a question, add the phrase to `src/data/search-answers.ts`.
- **Offline copies, never stale pages.** `public/sw.js` registers only after someone saves a guide. Pages always come from the network first; the saved copy shows only when that fails. To retire it, ship a `sw.js` that deletes its cache and unregisters.
- **Heavy JS after load.** three.js and the 3D seal load after `load` + idle and skip CPU-only WebGL and Save-Data (`src/components/Seal3D.astro`).
- **Small CSS is inlined** (`assetsInlineLimit` in `astro.config.mjs`); the shared Starlight sheet stays a cached file.
- Images need `width` and `height` and `loading="lazy"` below the fold.

## Results

| Date | Change | Typical guide page (mobile lab) |
| --- | --- | --- |
| 2026-11-27 | 3D hero deferred (#102) | Home 69 → 99, others 98–99 |
| 2026-12-14 | Font preload + fallbacks, CSS hero entrance, search on intent | LCP ~1.9 s → ~0.9 s, CLS → 0, ~24 KB less per page |
