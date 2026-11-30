# Publishing: from "In progress" to "Fact-checked"

Every guide starts as `outline` ("Coming soon") or `draft` ("In progress"). A guide becomes `published` ("Fact-checked") only when a named person has read it and put their name on it. Nothing is published automatically.

## The bar

`node scripts/review-queue.mjs` checks every page and writes [review-queue.md](./review-queue.md). A page is offered for sign-off when it has:

- 500+ words of guide text and 3+ outbound sources (overviews and About pages: 150+ words, sources optional, since they point to other pages rather than make claims)
- no `TODO` markers and no "Outline" notice

That's a floor, not the review. The reviewer still reads the whole page and checks that:

1. Every number and claim has a source, and the source says what we say it says.
2. Nothing is inflated, rounded up or guessed.
3. Anything about a company or person we have a relationship with is disclosed.
4. It reads like a friend who knows, not a guru.

## The quality bar

`node scripts/content-audit.mjs` (or `npm run audit`) scores every guide and writes [content-audit.md](./content-audit.md). A guide passes when:

- **It has 3+ sources and at least one is primary.** Primary means the platform's own docs, engineering blog or papers, a law or regulator, a filing or earnings call, or peer-reviewed research. Press counts as a source; vendor marketing blogs (Later, Hootsuite, Influencer Marketing Hub and the like) count but can't be most of a page.
- **Algorithm and platform pages use no vendor blogs at all.** How a feed ranks posts comes only from the platform's papers, code, engineering posts, official docs, earnings calls or academic research. A social-media-tool blog guessing at it doesn't qualify, however popular.
- **Unsourced advice is rare.** Three or more "Creator-tested" claims on one page means it is opinion dressed as a guide. Source it, or cut it. (Case studies are exempt: their lessons are labelled as our read of the public record.)
- **No guru phrasing.** "Game changer", "the algorithm loves", "consistency is key", "go viral", "hacks" and friends (the full list is `GURU` in the script). Quoting a phrase to debunk it is fine.
- **The main read is under ~1,100 words.** Everything else goes in a folded `DeepDive`.

## Sources checked, and pages that go stale

`lastReviewed` is the day someone last opened the page's sources and confirmed the page still matches them. The header shows it as **Sources checked Nov 26, 2026**. Bump it only when you've actually re-checked; a typo fix isn't a re-check.

Each section has a window (`src/lib/freshness.ts`): 120 days for algorithms, platforms and paywall platforms, a year for money, team and case studies, 180 days for the rest. When a page passes its window it shows an amber "Due for a re-check" note. Past twice the window it shows a red "Out of date" note and drops out of search engines (`noindex`) until someone re-checks it. Nobody has to remember: the site rebuilds daily, and a weekly workflow (`.github/workflows/content-audit.yml`) opens an issue listing every due and stale page.

## Signing off

Once you've read a page and it holds up:

```sh
node scripts/review-queue.mjs sign-off team/hiring earn/pricing --as william-lee
```

That sets `status: published`, adds you to `reviewers`, and sets `lastReviewed` to today. The page then shows **Fact-checked** and **Reviewed by William Lee**, linked to [/about/contributors/](https://creators.select/about/contributors/). Pages below the bar are refused unless you add `--force`.

You can also do it by hand in the page's frontmatter:

```yaml
status: published
reviewers: [william-lee]
lastReviewed: 2026-11-26
```

## Guard rails in the build

- `status: published` without `reviewers` and `lastReviewed` fails the build.
- Every id in `authors` and `reviewers` must exist in `src/data/people.ts`, so a byline can never point at someone who isn't on the Contributors page.

## Adding a contributor

Add them to `src/data/people.ts` with only facts they've approved, in their words, then add a `<ContributorCard id="..." />` to `src/content/docs/about/contributors.mdx`.

## When a page changes

If a published page gets a substantial edit (new claims, new numbers), set it back to `draft` until it's reviewed again. Typo and link fixes don't need a new review.
