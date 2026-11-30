/**
 * Everyone who writes or reviews for Select Creators.
 *
 * A guide credits people by id in its frontmatter:
 *   authors: [william-lee]     -> "By William Lee"
 *   reviewers: [william-lee]   -> "Reviewed by William Lee"
 *
 * Rules for this file: only facts the person has approved, in their words.
 * No numbers they have not given us, and no rounding up.
 */
export interface PersonLink {
	kind: 'github' | 'linkedin' | 'instagram' | 'x' | 'website';
	label: string;
	href: string;
}

/**
 * Expert fields a guide can require a reviewer for (`expertReview:` in a guide's
 * frontmatter). A person counts as that expert only with a `credential` whose
 * license or bar number anyone can look up at `verify`.
 */
export const EXPERT_FIELDS = {
	tax: { needs: 'a CPA or enrolled agent', badge: 'Tax-reviewed' },
	legal: { needs: 'a licensed attorney', badge: 'Lawyer-reviewed' },
} as const;
export type ExpertField = keyof typeof EXPERT_FIELDS;

export interface Credential {
	field: ExpertField;
	/** As they'd write it: "CPA, California", "Attorney, New York bar". */
	title: string;
	/** A public license lookup (state board of accountancy, state bar). */
	verify: string;
}

export interface Person {
	id: string;
	name: string;
	initials: string;
	/** One line under the name. */
	role: string;
	/** Short paragraphs, plain text. */
	bio: string[];
	links: PersonLink[];
	/** Only for licensed experts. Shown on their card and as a badge on guides they review. */
	credentials?: Credential[];
}

export const people: Record<string, Person> = {
	'william-lee': {
		id: 'william-lee',
		name: 'William Lee',
		initials: 'WL',
		role: 'Head of Operations at Producer Labs',
		bio: [
			'William is Head of Operations at Producer Labs, a music marketing agency that works with all the major labels on influencer campaigns and other forms of marketing.',
			'He advises Fanfix and a few talent and creator agencies that represent top creators.',
			'Before that, he was VP of Operations at a talent agency that managed more than 30 creators with over 300 million combined followers, and did deals with many Fortune 500 brands.',
			'He started Select Creators.',
		],
		links: [
			{ kind: 'website', label: 'bywilliaml.com', href: 'https://bywilliaml.com' },
			{ kind: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/bywilliaml' },
			{ kind: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/bywilliaml/' },
			{ kind: 'x', label: 'X', href: 'https://x.com/bywilliaml' },
			{ kind: 'github', label: 'GitHub', href: 'https://github.com/byw1' },
		],
	},
};

export const CONTRIBUTORS_PATH = '/about/contributors/';

export const getPerson = (id: string): Person | undefined => people[id];

/** Reviewers of a guide who hold a credential in that field. */
export const expertsFor = (reviewers: string[], field: ExpertField) =>
	reviewers.flatMap((id) => (people[id]?.credentials ?? []).filter((c) => c.field === field).map((c) => ({ person: people[id], credential: c })));

/** Name for a byline; unknown ids fall back to the raw string so nothing breaks. */
export const personName = (id: string): string => people[id]?.name ?? id;
