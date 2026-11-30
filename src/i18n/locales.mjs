// Languages the site is published in. English only for now, at the root
// (/guides/). The Spanish and Portuguese editions were removed on 2026-11-30
// until the English is great; /es/* and /pt-br/* redirect to English.
// Adding a language back: add it here and its strings to src/i18n/ui.ts;
// docs/translating.md in git history has the full steps.

/** Starlight `locales` config. Keys are URL prefixes; `root` is English. */
export const STARLIGHT_LOCALES = {
	root: { label: 'English', lang: 'en' },
};

/** URL prefixes of the translated locales. */
export const PREFIXES = Object.keys(STARLIGHT_LOCALES).filter((k) => k !== 'root');

