# Voice and design rules

Select Creators should feel like a sharp talent manager talking to you across the table: calm, specific, a little opinionated, never a wiki and never a guru. These rules apply to every page, component and guide.

## Voice: a smart manager, not a wiki

- **Lead with the answer.** First sentence says what to do or what's true. Context comes after.
- **Talk to one person.** "You", not "creators" or "users". Short sentences. Contractions are fine.
- **Have an opinion and say why.** "Counter the first offer. Brands expect it." beats "Some creators choose to negotiate."
- **Be specific.** Numbers, ranges, names of clauses, what to type in the reply. If we can't be specific, say what it depends on.
- **Cite, don't hype.** Sources go at the end of the point. No "secret", "hack", "insane", "game-changer", "unlock", "dive into", "level up".
- **No wiki phrasing.** Cut "This page covers", "In this guide", "An overview of", "Learn about", "Welcome to", "Explore our".
- **Sentence case everywhere.** Headings, buttons, labels. No ALL CAPS, no Title Case For Every Word.

| Wiki | Manager |
| --- | --- |
| This guide covers the basics of negotiating brand deals. | Never take the first offer. Here's how to counter without losing the deal. |
| Usage rights refer to the brand's ability to reuse content. | Usage is the brand renting your face. Price it separately, by the month. |
| Explore our resources. | Pick what you're stuck on. |

## Design: calm and premium

- **One accent color.** Lilac `--sc-accent` (#c3a6ff) is the only hue. Its steps: `--sc-accent-soft`, `--sc-accent-deep`, `--sc-accent-tint`, `--sc-accent-line`. Everything else is black, white and warm grays (`--sc-warm`). The old jewel tokens (`--sc-jade`, `--sc-rose`, `--sc-champagne`, `--sc-cyan`, `--sc-lime`, section colors) are aliases of the accent or a neutral. Don't add new hues. Exceptions: platform logos, and the signal colors `--sc-ember` (danger) and `--sc-brass` (affiliate disclosure), used for meaning only.
- **One card style.** Use `.sc-card`, or the `--sc-card-*` tokens in a component: flat `--sc-card-bg`, one `--sc-card-border` hairline, `--sc-card-radius` (20px), `--sc-card-pad`. Hover brightens the hairline only. No gradients, tinted borders, glows or lifts on cards.
- **Motion with a purpose.** On guide pages, motion only answers something the reader did (open, tap, swipe) or shows the process a diagram explains; nothing blurs in or lifts on hover. The home page is the showcase (William, 2026-12-06: "should have visuals and animations"): there the 3D seal, floating 3D-icon stickers, icons with a personality (float, wobble, pulse) and small live visuals of each section are allowed. Rules for that motion: transforms and opacity only, loops run only while on screen (the `live` class from the home page's IntersectionObserver), entrances under 800ms, and everything holds still under `prefers-reduced-motion`.
- **One motion set.** Four speeds (`--sc-dur-instant`, `-quick`, `-base`, `-slow`), two curves (`--sc-ease-settle`, `--sc-ease-press`) and one spring (`--sc-spring` with `--sc-dur-spring`). Never write a duration or a cubic-bezier in a component. The spring is for something the reader landed or let go of: the done seal, the offer dot, a sheet or swipe released early. Anything dragged leaves at the speed it was moving.
- **Eight type sizes, three corners.** Type: `--sc-text-2xs` (12px, the floor) to `--sc-text-3xl`, plus `--sc-text-display`. Corners: `--sc-radius-sm` (12px), `--sc-radius-lg` (20px), `--sc-radius-pill`. If a size isn't on the list, pick the nearest one.
- **Page tops.** Cover, section, title, one line of payoff, one quiet meta line, then the answer. Each section has one 3D object as its cover (`src/data/section-covers.ts`), and it glides from the card you tapped (`data-morph`, `data-morph-target`). Don't repeat the intro under the title.
- **Tap targets.** At least 40px tall for anything you tap on a phone. Filters with more than one row go behind a Filters button that opens a sheet.
- **More white space, bigger type.** Body is 17 to 19px at 1.7 line height. h2s get 4rem above them. Reading width tops out around 46rem. When in doubt, remove a border or a box rather than add one.
- **Diagrams and share images.** One style for every diagram and preview image: see [diagrams.md](diagrams.md).
- **Labels.** `.sc-eyebrow` for small labels: sentence case, accent color, no pill.
- **Photos.** Real photos of creators at work beat illustrations. Only use photos we have a license for (our own, the creator's with written permission, or a license that allows commercial use such as Unsplash), and note the credit next to the file.
