/**
 * Contract red-flag checker (/contract-check/). Runs in the browser: the pasted
 * contract never leaves the device. Each rule looks for wording that usually
 * signals a problem and points to the plain-English entry in the clause library
 * (money-data.ts `clauses`), or to a management-agreement entry below.
 *
 * It's pattern matching, not a lawyer. It can miss things and flag fine wording;
 * the page says so. Add a rule only for wording the guides already explain, with
 * the source in the clause library or here.
 */
import { clauses, type Clause } from './money-data';

export type Flag = {
	/** clause key in money-data, or a key in MGMT below */
	key: string;
	level: 'high' | 'medium';
	/** What in the text triggered it, for the "found" quote. */
	re: RegExp;
	/** One line on why this wording matters. */
	why: string;
};

/** Management, agency and chatting-agency terms that the brand-deal library doesn't cover. */
export const MGMT: Record<string, Pick<Clause, 'name' | 'plain' | 'fix' | 'ask'>> = {
	commission: {
		name: 'Commission',
		plain: 'The share of your income the manager or agency takes.',
		fix: 'Manager commission is commonly 10–20% of gross on deals they work on. Limit it to deals sourced or negotiated during the term, and exclude income you built yourself (your own products, platform payouts, existing partners).',
		ask: 'Which income is commissionable, and is it on gross or net?',
	},
	sunset: {
		name: 'Post-term commission (sunset)',
		plain: 'Whether they keep earning from your deals after you leave.',
		fix: 'Commission after the term only on deals signed during the term, stepping down (for example 100% of commission for 6 months, 50% for the next 6, then nothing).',
		ask: 'Exactly which deals do you keep earning on after I leave, and for how long?',
	},
	term: {
		name: 'Length and auto-renewal',
		plain: 'How long you’re locked in and whether it renews on its own.',
		fix: 'One year, with a trial period or performance outs (for example, you can leave if they don’t bring a set amount of work in six months). No automatic renewal without both sides agreeing in writing.',
		ask: 'How do I get out if this isn’t working, and does it renew on its own?',
	},
	poa: {
		name: 'Power of attorney and signing for you',
		plain: 'Whether they can sign contracts or collect money in your name.',
		fix: 'They can negotiate, but only you sign. If they collect payments, the money goes to a client trust account and reaches you within a set number of days, with statements.',
		ask: 'Can you sign anything for me, and where does brand money land first?',
	},
	accounts: {
		name: 'Your accounts and logins',
		plain: 'Who controls your social accounts, passwords and fan messages.',
		fix: 'You keep ownership of every account and login. Access, if any, is a revocable permission you can end at any time, and ends with the contract.',
		ask: 'Who owns the accounts, and what happens to access when this ends?',
	},
	costs: {
		name: 'Expenses deducted from your pay',
		plain: 'Costs taken out of your money before you’re paid.',
		fix: 'Expenses only with your written approval in advance, capped, and with receipts.',
		ask: 'What costs can you take out of my money, and do you need my OK first?',
	},
};

/** The rules, most serious first. A rule fires once per contract. */
export const FLAGS: Flag[] = [
	{ key: 'usage', level: 'high', re: /in\s+perpetuity|perpetual|throughout\s+the\s+universe|now\s+known\s+or\s+here(?:after|inafter)\s+devised|in\s+any\s+and\s+all\s+media/i, why: 'Usage with no end date or no limit on where it runs.' },
	{ key: 'ownership', level: 'high', re: /work(?:s)?\s+made\s+for\s+hire|work[-\s]for[-\s]hire|hereby\s+(?:irrevocably\s+)?assigns?|all\s+right,?\s+title\s+and\s+interest/i, why: 'You may be handing over ownership, not granting a license.' },
	{ key: 'likeness', level: 'high', re: /(?:name,?\s+)?likeness,?\s+(?:image,?\s+)?voice|derivative\s+works|artificial\s+intelligence|\bAI\b[-\s](?:generated|tools|models)|synthetic|digital\s+replica|train(?:ing)?\s+(?:any\s+)?(?:models?|algorithms?)/i, why: 'Your face or voice could be reused, edited or used with AI beyond this campaign.' },
	{ key: 'payment', level: 'high', re: /net\s*-?\s*(?:4[5-9]|[5-9]\d|1[0-9]{2})\b|(?:(?:forty-?five|sixty|ninety|one\s+hundred(?:\s+and)?\s+twenty)\s*\(\d+\)\s*days)|(?:upon|after|following)\s+(?:its\s+)?receipt\s+of\s+(?:payment\s+)?(?:funds\s+)?from\s+(?:its|the)\s+client|pay[-\s]when[-\s]paid/i, why: 'Slow payment, or payment that waits on someone else paying first.' },
	{ key: 'performance', level: 'high', re: /make[-\s]?good|guarantee[sd]?\s+(?:a\s+)?(?:minimum\s+)?(?:number\s+of\s+)?(?:views|impressions|clicks|sales|engagement)|(?:refund|repay|return)\s+(?:all\s+or\s+)?(?:a\s+portion\s+of\s+)?the\s+fee/i, why: 'Your pay could depend on results you don’t control.' },
	{ key: 'morality', level: 'high', re: /moral(?:s|ity)\s+clause|detrimental\s+to\s+(?:the\s+)?(?:brand|company)|disrepute|public\s+(?:disrepute|scandal|contempt)|(?:sole|absolute)\s+discretion[^.]{0,80}(?:conduct|reputation)/i, why: 'A broad conduct clause can end the deal and claw back fees on the brand’s say-so.' },
	{ key: 'exclusivity', level: 'medium', re: /exclusiv|shall\s+not\s+(?:promote|endorse|work\s+with|render\s+services)|competitive\s+(?:products?|brands?)|non-?compete/i, why: 'You may be blocked from other brands. Check how wide and how long.' },
	{ key: 'ads', level: 'medium', re: /whitelist|white-list|spark\s+ads?|partnership\s+ads?|paid\s+(?:media|social|amplification)|boost|branded\s+content\s+ads?|dark\s+post|access\s+to\s+(?:your|creator'?s)\s+(?:account|handle)/i, why: 'Paid ads under your name should be priced and time-limited.' },
	{ key: 'kill', level: 'medium', re: /terminat\w+\s+(?:this\s+agreement\s+)?(?:at\s+any\s+time|for\s+(?:any|no)\s+reason|for\s+convenience|without\s+cause)|without\s+(?:any\s+)?liability\s+to\s+(?:the\s+)?(?:creator|influencer|talent)/i, why: 'They can cancel without paying for work you’ve done.' },
	{ key: 'approvals', level: 'medium', re: /(?:unlimited|reasonable)\s+(?:number\s+of\s+)?revisions|until\s+(?:the\s+)?(?:brand|company|client)\s+is\s+satisfied|re-?shoot[^.]{0,60}(?:at\s+)?(?:creator|influencer|talent)'?s?\s+(?:own\s+)?(?:cost|expense)/i, why: 'No cap on rounds of changes or reshoots.' },
	{ key: 'live', level: 'medium', re: /(?:shall|must)\s+(?:not\s+(?:delete|remove|archive)|remain\s+(?:live|posted|published))[^.]{0,60}(?:perpetu|indefinite|at\s+all\s+times)|remain\s+live\s+(?:in\s+perpetuity|indefinitely|permanently)/i, why: 'The post may have to stay up forever.' },
	{ key: 'indemnity', level: 'medium', re: /(?:creator|influencer|talent)\s+(?:shall|will|agrees\s+to)\s+(?:defend,?\s+)?indemnify|indemnify,?\s+defend\s+and\s+hold\s+harmless/i, why: 'Check that it’s mutual and doesn’t cover the brand’s own product.' },
	{ key: 'law', level: 'medium', re: /binding\s+arbitration|waive[sd]?\s+(?:any\s+)?(?:right\s+to\s+)?(?:a\s+)?jury|class\s+action\s+waiver|exclusive\s+jurisdiction/i, why: 'Disputes could be forced into a forum that’s costly for you.' },
	{ key: 'confidentiality', level: 'medium', re: /shall\s+not\s+disclose\s+the\s+(?:existence|terms)|existence\s+of\s+this\s+agreement/i, why: 'Make sure you can still talk to your lawyer, manager and accountant.' },
	{ key: 'ftc', level: 'medium', re: /(?:shall\s+not|do\s+not|without)\s+(?:disclos|tag\s+as|label\s+as)\w*\s+(?:as\s+)?(?:an?\s+)?(?:ad|advertisement|sponsor)|#ad\s+(?:at\s+the\s+end|below\s+the\s+fold)|(?:cure|treat|prevent)s?\s+(?:any\s+)?disease/i, why: 'Hiding a disclosure or making claims the brand can’t prove puts you at risk.' },
	// Management and agency agreements
	{ key: 'sunset', level: 'high', re: /(?:after|following|upon)\s+(?:the\s+)?(?:expiration|termination)[^.]{0,160}(?:commission|percent|%)|in\s+perpetuity[^.]{0,80}commission|commission[^.]{0,120}(?:in\s+perpetuity|for\s+the\s+life\s+of|any\s+renewals?|extensions?)/i, why: 'They may keep earning from your work after you leave.' },
	{ key: 'commission', level: 'high', re: /(?:twenty-?five|thirty|thirty-?five|forty|fifty)\s+percent|\b(?:2[5-9]|[3-9]\d)\s?%[^.]{0,80}(?:gross|income|earnings|revenue|compensation)|(?:gross|all)\s+(?:income|earnings|revenue)[^.]{0,80}(?:from\s+any\s+source|whether\s+or\s+not|regardless)/i, why: 'A high rate, or commission on income they didn’t help bring in.' },
	{ key: 'term', level: 'medium', re: /automatically\s+renew|auto-?renew|successive\s+(?:one|two|\d)[-\s]?\(?\d?\)?\s*(?:year|month)|(?:three|four|five|3|4|5)\s*(?:\(\d\)\s*)?years?\s+(?:term|from)/i, why: 'A long lock-in or a contract that renews on its own.' },
	{ key: 'poa', level: 'high', re: /power\s+of\s+attorney|attorney-?in-?fact|(?:sign|execute|endorse)\s+(?:any\s+)?(?:contracts?|agreements?|checks?)\s+on\s+(?:your|artist'?s|talent'?s|creator'?s|client'?s)\s+behalf|collect\s+all\s+(?:monies|income|payments)/i, why: 'They could sign deals or take in your money in your name.' },
	{ key: 'accounts', level: 'high', re: /(?:login|log-?in|password|credentials)s?\b[^.]{0,80}(?:account|platform|onlyfans|fansly|instagram|tiktok)|(?:own|ownership\s+of)\s+(?:all\s+)?(?:social\s+media\s+)?accounts|manage\s+(?:all\s+)?(?:fan\s+)?(?:messages|dms|chats)/i, why: 'Control of your accounts or fan messages should stay with you.' },
	{ key: 'costs', level: 'medium', re: /(?:deduct|recoup|reimburse)\w*\s+[^.]{0,60}(?:expenses|costs|fees)|(?:administrative|admin|production|marketing)\s+fees?\s+(?:of|equal\s+to)/i, why: 'Costs could come out of your pay without a cap.' },
];

export type Hit = { flag: Flag; name: string; plain: string; fix: string; ask: string; quote: string };

/** Sentence around the match, trimmed, for the "we found" line. */
function quoteAround(text: string, index: number, length: number) {
	const start = Math.max(text.lastIndexOf('.', index) + 1, text.lastIndexOf('\n', index) + 1, index - 160);
	let end = text.indexOf('.', index + length);
	if (end === -1 || end - index > 220) end = Math.min(text.length, index + length + 160);
	const s = text.slice(start, end + 1).replace(/\s+/g, ' ').trim();
	return (start > 0 && start === index - 160 ? '…' : '') + s;
}

export function checkContract(text: string): Hit[] {
	const hits: Hit[] = [];
	for (const flag of FLAGS) {
		const all = [...text.matchAll(new RegExp(flag.re.source, flag.re.flags + 'g'))];
		if (!all.length) continue;
		const c = clauses.find((x) => x.key === flag.key) ?? MGMT[flag.key];
		if (!c) continue;
		// Skip bare headings like "Exclusivity." and quote the first real sentence.
		const quotes = all.map((m) => quoteAround(text, m.index!, m[0].length));
		const quote = quotes.find((q) => q.length > 30) ?? quotes[0];
		hits.push({ flag, name: c.name, plain: c.plain, fix: c.fix, ask: c.ask, quote });
	}
	return hits.sort((a, b) => (a.flag.level === b.flag.level ? 0 : a.flag.level === 'high' ? -1 : 1));
}

/** Topics a fair contract should cover. If none of the words show up, we say it's missing. */
export const EXPECTED: { name: string; re: RegExp; why: string }[] = [
	{ name: 'A payment date', re: /net\s*\d|within\s+\w+\s*\(?\d*\)?\s*days|due\s+(?:on|within|upon)|payment\s+schedule|paid\s+(?:on|within|upon)/i, why: 'Without one, “we’ll pay you” has no deadline.' },
	{ name: 'How it ends', re: /terminat|cancel|expir/i, why: 'Every contract needs a way out and what happens to pay when it ends.' },
	{ name: 'A limit on usage', re: /\b\d+\s*\)?\s*(?:days|months)\b[^.]{0,80}(?:use|usage|license)|(?:use|usage|license)[^.]{0,80}\b\d+\s*\)?\s*(?:days|months)\b/i, why: 'Usage should name channels and a number of days or months.' },
	{ name: 'A cap on revisions', re: /(?:one|two|three|1|2|3)\s*\(?\d?\)?\s*rounds?\s+of\s+(?:revisions|edits|changes)/i, why: 'Two rounds is a common cap.' },
];

export function missing(text: string) {
	if (text.trim().length < 400) return [];
	return EXPECTED.filter((e) => !e.re.test(text));
}
