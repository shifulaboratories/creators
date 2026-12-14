# Diagrams and share images

Every diagram on the site uses one calm style, so guides read as one product. The styles live in
`src/styles/diagrams.css`; write the markup below straight into a guide's `.mdx`. Don't add new
diagram CSS to a component or guide: extend `diagrams.css` instead.

## The look

1. **One frame.** Every diagram sits in `<figure class="sc-figure">`: a flat card, one hairline.
   Give it an optional eyebrow and title, and end it with a `<figcaption>` that states the
   takeaway or the source.
2. **One accent.** Lilac marks what matters: the outcome, the active step, the better side.
   Everything else is white, warm gray and hairlines. No glows, gradients or extra hues.
3. **The seal is the only marker.** Step numbers, bullets, legend keys and flow outcomes all use
   the 12-scallop seal.
4. **Big numbers in Syne, labels in Geist,** sentence case.
5. **Motion shows the data.** Bars and splits grow as they scroll into view (CSS only, no
   JavaScript) and hold still with reduced motion. Nothing loops.

Color modifiers: `is-ion`, `is-jade`, `is-amethyst` = accent; `is-rose` = light accent;
`is-champagne` = warm ivory; `is-cyan` = cool gray; `is-quiet` = plain gray.

## Frame

```html
<figure class="sc-figure">
<p class="sc-figure__eyebrow">Where a $10,000 fee goes</p>
<p class="sc-figure__title">Two cuts on your gross leave you $7,000</p>
<!-- one or more diagrams -->
<figcaption>Takeaway or source.</figcaption>
</figure>
```

## Stats: a few numbers that matter

```html
<div class="sc-stats">
<div class="sc-stat"><span class="sc-stat__value">15.3%</span><span class="sc-stat__label">Self-employment tax</span></div>
<div class="sc-stat is-ion"><span class="sc-stat__value">$400</span><span class="sc-stat__label">When you start owing it</span></div>
</div>
```

Any `.sc-stat` gets a share-to-Story button automatically (see `ShareBar.astro`).

## Steps: a process

```html
<ol class="sc-steps">
<li class="is-active"><strong>Brief</strong><span>Deliverables, dates, budget.</span></li>
<li><strong>Quote</strong><span>Posts, usage and ads as separate lines.</span></li>
</ol>
```

## Flow: one thing turning into another

The last node is the outcome and gets the accent. Use `is-outcome` to mark a different node.

```html
<div class="sc-flow">
<div class="sc-flow__node">Money in<small>Brands, platforms, fans</small></div>
<div class="sc-flow__link"></div>
<div class="sc-flow__node">Yours<small>Pay yourself from here</small></div>
</div>
```

## Bars: compare amounts

`--v` is the bar length from 0 to 100.

```html
<ul class="sc-bars">
<li class="sc-bar" style="--v:78"><div class="sc-bar__head">Left before state tax<b>$47,011</b></div><div class="sc-bar__track"><div class="sc-bar__fill"></div></div></li>
</ul>
```

## Range: prices and rates

`--lo` and `--hi` place the band on a 0 to 100 axis; optional `--mid` adds a dot for the typical value.

```html
<ul class="sc-ranges">
<li class="sc-range"><div class="sc-range__head">Later, Instagram nano Reel<b>$200–$500</b></div><div class="sc-range__track"><div class="sc-range__band" style="--lo:40;--hi:100;--mid:60"></div></div></li>
</ul>
<div class="sc-range__axis"><span>$0</span><span>$250</span><span>$500</span></div>
```

## Split: who gets what

Shares are colored in order (accent, light accent, deep accent, warm, gray), so list the
creator's share first.

```html
<div class="sc-split">
<div class="sc-split__bar"><i style="--v:70"></i><i style="--v:20"></i><i style="--v:10"></i></div>
<ul class="sc-split__key"><li><b>$7,000</b>You</li><li><b>$2,000</b>Manager at 20%</li><li><b>$1,000</b>Agent at 10%</li></ul>
</div>
```

## Compare: two options

The side with an accent class (`is-ion`, `is-jade`, `is-amethyst`) is drawn as the winner.

```html
<div class="sc-compare">
<div class="sc-compare__side"><h3>Flat fee</h3><ul><li>…</li></ul></div>
<div class="sc-compare__side is-ion"><h3>Fee plus usage</h3><ul><li>…</li></ul></div>
</div>
```

Also available: `.sc-donut` (one share of a whole, `--v`), `.sc-legend`.

## Share images

- **Link previews** (1200x630 PNG per page, `src/lib/og.ts`, page list in `src/lib/og-pages.ts`):
  flat warm black, the seal and wordmark, the section in accent, the title in Syne (sized to fit
  three lines), the guide's `payoff` line (or its description), and up to three quick facts
  (how many moves, when it was last checked, "Every claim sourced"). A large line-drawn seal runs
  off the right edge.
- **Animated previews** (`src/lib/og-video.ts`, 4s MP4): the same card; the text rises in and the
  seal turns 30°, which loops seamlessly because the seal has 12 scallops. Bump `VERSION` when the
  look changes.
- **Story cards** (1080x1920, drawn in the browser by `src/scripts/story.ts`): same flat black and
  line-drawn seal, the number in the accent color.
- The seal outline shape is shared by all three in `src/lib/seal-shape.ts`.
