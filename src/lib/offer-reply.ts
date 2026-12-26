/**
 * Offer check: the reply to send back, filled in from what the check found.
 * Plain text the creator can edit and paste. Written the way a manager answers:
 * thank them, name the number, confirm the terms, leave the door open.
 */
import type { Offer, Term } from './offer-check';

export type ReplyKind = 'counter' | 'accept' | 'paid-instead';

const plural = (count: number, label: string) => (count === 1 ? `1 ${label}` : `${count} ${label.replace(/y$/, 'ie')}s`);
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/** "Usage rights · 3 months" → "3 months" */
const length = (t: Term) => t.label.split(' · ')[1];

function line(t: Term): string | undefined {
	const len = length(t);
	switch (t.key) {
		case 'usage':
			if (t.tone === 'warn') return 'Usage: I can include 90 days on your own channels. Anything longer is priced separately.';
			return len ? `Usage: this covers ${len} on your own channels. Longer is priced on top.` : 'Usage: which channels, and for how long?';
		case 'ads':
			return len ? `Paid ads: this covers ${len}, and I approve the ad copy first.` : 'Paid ads: how many days are you planning? I’d also need to approve the ad copy.';
		case 'excl':
			return 'Exclusivity: can you send the list of competitors? I price it by the month.';
		case 'pay':
			return t.tone === 'warn' ? 'Payment: can we do Net 30, or 50% up front?' : undefined;
		case 'rev':
			return 'Revisions: two rounds are included.';
		case 'own':
			return 'Ownership: I keep the content and license it to you. Raw footage is quoted separately.';
		case 'perf':
			return 'Commission: happy to add it on top of the flat fee.';
	}
}

export function offerReply(kind: ReplyKind, o: Offer, amount: string): string {
	const work = list(o.deliverables.map((d) => plural(d.count, d.label)));
	const extras = o.terms.flatMap((t) => (t.key === 'usage' ? ['usage rights'] : t.key === 'ads' ? ['paid ads'] : []));
	const pack = extras.length ? `${work}, with ${list(extras)}` : work;
	const terms = o.terms.map(line).filter((x): x is string => !!x);
	const open = {
		counter: `Thanks for reaching out, I’d love to make this work. For ${pack}, my rate is ${amount}.`,
		accept: `Thanks for reaching out. ${amount} for ${pack} works for me.`,
		'paid-instead': `Thanks for thinking of me, I’d love to try it. For ${pack}, my rate is ${amount} plus the product.`,
	}[kind];
	const close = {
		counter: 'If the budget is fixed, tell me the number and I’ll suggest what fits it.',
		accept: 'If that all looks good, send over the agreement and the brief and we can pick dates.',
		'paid-instead': 'Is there a budget for paid partnerships on this one?',
	}[kind];
	return ['Hi [name],', open, terms.length ? `A few things to agree on first:\n${terms.map((x) => `- ${x}`).join('\n')}` : '', close, '[your name]'].filter(Boolean).join('\n\n');
}

export const giftedReply = () =>
	['Hi [name],', 'Thanks for thinking of me! Before you send anything: is a post expected, or is this a gift with no strings?', 'If you’re after a post, what’s your budget for paid partnerships? I’m happy to send my rates.', '[your name]'].join('\n\n');
