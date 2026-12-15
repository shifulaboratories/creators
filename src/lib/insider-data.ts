/**
 * Insider: original material (annotated contracts, teardowns, the yearly rate
 * report, columns and interviews). See docs/insider.md for the rules.
 *
 * Rules for this file:
 * - Sample contracts are written by us. They are made-up but typical, never a
 *   real client's paper, and say so on the page.
 * - Every note about what's "common" points at a source in `sources`.
 * - `desk` notes are William's own words, added only when he gives them.
 *   Never write one on his behalf.
 */

export const CHECKED = 'Nov 30, 2026';

export type Source = { id: string; name: string; publisher: string; date: string; url: string; method: string };

export const sources: Record<string, Source> = {
	ftc101: {
		id: 'ftc101',
		name: 'Disclosures 101 for Social Media Influencers',
		publisher: 'Federal Trade Commission',
		date: 'Nov 2019, checked Nov 2026',
		url: 'https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers',
		method: 'The regulator’s own plain-English guide.',
	},
	sag: {
		id: 'sag',
		name: 'Top 10 Things to Always Include in Your Influencer Talent Agreement',
		publisher: 'SAG-AFTRA',
		date: '2025',
		url: 'https://sagaftra.org/sites/default/files/2025-04/Top%2010%20Things%20to%20Include%20in%20Your%20Influencer%20Agreement_0.pdf',
		method: 'Union guidance for creators.',
	},
	sag101: {
		id: 'sag101',
		name: 'Influencer Agreement 101',
		publisher: 'SAG-AFTRA',
		date: 'Available since Feb 8, 2021',
		url: 'https://www.sagaftra.org/contracts-industry-resources/influencer-resources/influencer-agreement-101',
		method: 'Union guidance for creators.',
	},
	revision: {
		id: 'revision',
		name: 'Influencer contracts: red flags every creator should know',
		publisher: 'Revision Legal (attorney John Di Giacomo)',
		date: 'Apr 2026',
		url: 'https://revisionlegal.com/internet-law/influencer-contracts-red-flags-every-creator/',
		method: 'Attorney’s article, US law.',
	},
	nyFifa: {
		id: 'nyFifa',
		name: 'New York enacts statewide “Freelance Isn’t Free” legislation',
		publisher: 'Bond, Schoeneck & King (law firm)',
		date: 'Aug 28, 2024',
		url: 'https://www.bsk.com/news-events-videos/new-york-enacts-statewide-ldquo-freelance-isn-rsquo-t-free-rdquo-legislation',
		method: 'Law-firm summary of NY General Business Law Article 44-A.',
	},
	pfeiffer: {
		id: 'pfeiffer',
		name: 'Influencer management agreements: fees and manager compensation',
		publisher: 'Pfeiffer Law (attorney Jon Pfeiffer)',
		date: 'Aug 16, 2023',
		url: 'https://www.pfeifferlaw.com/entertainment-law-blog/influencer-management-agreements-fee-managers-compensation',
		method: 'Entertainment attorney’s article on manager contracts.',
	},
	sagComm: {
		id: 'sagComm',
		name: 'Contract Bulletin: Commission Limitations',
		publisher: 'SAG-AFTRA',
		date: 'Nov 2024',
		url: 'https://www.sagaftra.org/sites/default/files/2024-11/Contract%20Bulletin%20-%20Commission%20Limitations.pdf',
		method: 'Union rules for franchised agents.',
	},
	caLaw: {
		id: 'caLaw',
		name: 'Laws Relating to Talent Agencies (Labor Code 1700 et seq.)',
		publisher: 'California Labor Commissioner',
		date: 'Rev. Jan 2025',
		url: 'https://www.dir.ca.gov/dlse/Talent/Talent_Laws_Relating_to_Talent_Agencies.pdf',
		method: 'The statute and regulations.',
	},
	marathon: {
		id: 'marathon',
		name: 'Marathon Entertainment v. Blasi, 42 Cal. 4th 974',
		publisher: 'Supreme Court of California',
		date: '2008',
		url: 'https://scocal.stanford.edu/opinion/marathon-entertainment-v-blasi-33203',
		method: 'Court opinion: the Talent Agencies Act applies to managers too.',
	},
	lexis: {
		id: 'lexis',
		name: 'Managers, Agents & Attorneys',
		publisher: 'LexisNexis Practice Advisor (Christiane Cargill Kinney)',
		date: '2019',
		url: 'https://www.lexisnexis.com/community/amp-insights/119/managers-agents-attorneys',
		method: 'Practice guide for entertainment lawyers.',
	},
	// Teardown: Stanley Quencher
	cnbcStanley: {
		id: 'cnbcStanley',
		name: 'How a 40-ounce cup turned Stanley into a $750 million a year business',
		publisher: 'CNBC',
		date: 'Dec 23, 2023',
		url: 'https://www.cnbc.com/2023/12/23/how-a-40-ounce-cup-turned-stanley-into-a-750-million-a-year-business.html',
		method: 'Reporting with interviews (The Buy Guide, Stanley’s president) and revenue data CNBC reviewed.',
	},
	nprStanley: {
		id: 'nprStanley',
		name: 'The Stanley tumbler craze, explained',
		publisher: 'NPR',
		date: 'Jan 8, 2024',
		url: 'https://www.npr.org/2024/01/08/1223491078/stanley-tumbler-craze-target-starbucks',
		method: 'Reporting with interviews.',
	},
	salonStanley: {
		id: 'salonStanley',
		name: 'How the ex-marketing whiz behind Crocs helped turn Stanley into the “it” cup',
		publisher: 'Salon (Ashlie D. Stevens)',
		date: 'Jan 11, 2024',
		url: 'https://www.salon.com/2024/01/11/how-the-ex-marketing-whiz-behind-crocs-helped-turn-stanley-into-the-it-cup/',
		method: 'Reporting with quotes from Stanley’s president.',
	},
	stanleyReilly: {
		id: 'stanleyReilly',
		name: 'Stanley president Terence Reilly’s reply to the car-fire video',
		publisher: 'Stanley (@stanleybrand) on TikTok',
		date: 'Nov 2023',
		url: 'https://www.tiktok.com/@stanleybrand/video/7302186682831392043',
		method: 'The brand’s own video: Reilly offers to replace the creator’s car.',
	},
	fastCoStanley: {
		id: 'fastCoStanley',
		name: 'What’s next for Stanley after the Quencher craze',
		publisher: 'Fast Company (Grace Snelling)',
		date: 'Mar 23, 2026',
		url: 'https://www.fastcompany.com/91503591/whats-next-for-stanley-after-quencher-craze',
		method: 'Reporting with Stanley’s leadership: new markets, a more gender-diverse customer base, products beyond the Quencher. Stanley is private and didn’t share recent revenue.',
	},
	retailDiveStanley: {
		id: 'retailDiveStanley',
		name: 'What’s next for the Stanley water bottle craze',
		publisher: 'Retail Dive (Cara Salpini)',
		date: 'Apr 29, 2025',
		url: 'https://www.retaildive.com/news/whats-next-stanley-water-bottle-craze/746312',
		method: 'Reporting with Circana data: portable drinkware grew 15% in 2024 to $3.1B; the Quencher was still Stanley’s best seller.',
	},
	// Teardown: rhode
	elfRhode: {
		id: 'elfRhode',
		name: 'e.l.f. Beauty Announces Definitive Agreement to Acquire rhode in $1 Billion Deal',
		publisher: 'e.l.f. Beauty (press release)',
		date: 'May 28, 2025',
		url: 'https://investor.elfbeauty.com/stock-and-financial/press-releases/landing-news/2025/05-28-2025-210536607',
		method: 'The buyer’s own announcement to investors.',
	},
	retailDiveRhode: {
		id: 'retailDiveRhode',
		name: 'E.l.f. Beauty acquires Hailey Bieber’s Rhode beauty brand',
		publisher: 'Retail Dive (Cara Salpini)',
		date: 'May 29, 2025',
		url: 'https://www.retaildive.com/news/elf-beauty-acquires-hailey-bieber-rhode-beauty-brand/749266/',
		method: 'Reporting, including the CEO’s remarks on the earnings call.',
	},
	elfQ4fy26: {
		id: 'elfQ4fy26',
		name: 'e.l.f. Beauty announces fourth quarter fiscal 2026 results (Form 8-K, Exhibit 99.1)',
		publisher: 'e.l.f. Beauty, filed with the SEC',
		date: 'May 20, 2026',
		url: 'https://www.sec.gov/Archives/edgar/data/0001600033/000160003326000018/q42026er-991.htm',
		method: 'The buyer’s results filed with regulators: $581.7M paid for rhode net of cash acquired, and a $57.6M rise in the earnout’s fair value “driven by the outperformance of rhode’s revenue results.”',
	},
	dc360Rhode: {
		id: 'dc360Rhode',
		name: 'e.l.f. Beauty sales rise in Q4 FY26 as Rhode drives growth',
		publisher: 'Digital Commerce 360 (Beth Duckett)',
		date: 'May 22, 2026',
		url: 'https://www.digitalcommerce360.com/2026/05/22/e-l-f-beauty-sales-q4-fy26/',
		method: 'Reporting on the earnings call: rhode net sales $390M in fiscal 2026 (up 80%), No. 1 beauty brand at Sephora North America, 74% of its social followers outside the US.',
	},
	// Teardown: Kylie Cosmetics and Coty
	cotyRelease: {
		id: 'cotyRelease',
		name: 'Coty and Kylie Jenner announce strategic partnership to expand beauty brands',
		publisher: 'Coty (press release)',
		date: 'Nov 18, 2019',
		url: 'https://v2.coty.com/news/coty-and-kylie-jenner-announce-strategic-partnership-to-expand-beauty-brands',
		method: 'The buyer’s own announcement.',
	},
	cotyDeck: {
		id: 'cotyDeck',
		name: 'Coty investor presentation on Kylie Beauty (Form 8-K, Exhibit 99.2)',
		publisher: 'Coty, filed with the SEC',
		date: 'Nov 18, 2019',
		url: 'https://www.sec.gov/Archives/edgar/data/1024305/000119312519294319/d837125dex992.htm',
		method: 'The buyer’s presentation to investors, filed with regulators.',
	},
	retailDiveKylie: {
		id: 'retailDiveKylie',
		name: 'Coty acquires majority stake in Kylie Beauty for $600M',
		publisher: 'Retail Dive',
		date: 'Nov 18, 2019',
		url: 'https://www.retaildive.com/news/coty-acquires-majority-stake-in-kylie-beauty-for-600m/567525/',
		method: 'Reporting, including Coty’s CFO on the investor call.',
	},
	axiosKylie: {
		id: 'axiosKylie',
		name: 'Forbes says Kylie Jenner isn’t a billionaire',
		publisher: 'Axios',
		date: 'May 29, 2020',
		url: 'https://www.axios.com/2020/05/29/kylie-jenner-not-a-billionaire-forbes',
		method: 'Reporting on Forbes’s findings and Jenner’s response.',
	},
	ftcLordTaylor: {
		id: 'ftcLordTaylor',
		name: 'Lord & Taylor settles FTC charges it deceived consumers through paid article in an online fashion magazine and paid Instagram posts by 50 “fashion influencers”',
		publisher: 'Federal Trade Commission',
		date: 'Mar 15, 2016',
		url: 'https://www.ftc.gov/news-events/news/press-releases/2016/03/lord-taylor-settles-ftc-charges-it-deceived-consumers-through-paid-article-online-fashion-magazine',
		method: 'The regulator’s findings from a settled case.',
	},
	ftcWarner: {
		id: 'ftcWarner',
		name: 'Warner Bros. settles FTC charges it failed to adequately disclose it paid online influencers to post gameplay videos',
		publisher: 'Federal Trade Commission',
		date: 'Jul 11, 2016',
		url: 'https://www.ftc.gov/news-events/press-releases/2016/07/warner-bros-settles-ftc-charges-it-failed-adequately-disclose-it',
		method: 'The regulator’s findings from a settled case.',
	},
	secMayweather: {
		id: 'secMayweather',
		name: 'Two celebrities charged with unlawfully touting coin offerings',
		publisher: 'U.S. Securities and Exchange Commission',
		date: 'Nov 29, 2018',
		url: 'https://www.sec.gov/newsroom/press-releases/2018-268',
		method: 'The regulator’s findings; settled without admitting or denying them.',
	},
	nbcJenner: {
		id: 'nbcJenner',
		name: 'Kendall Jenner to pay $90,000 settlement for promoting Fyre Festival',
		publisher: 'NBC News',
		date: 'May 2020',
		url: 'https://www.nbcnews.com/pop-culture/pop-culture-news/kendall-jenner-pay-90-000-settlement-promoting-fyre-festival-n1212011',
		method: 'Reporting on a bankruptcy court filing and the trustee’s lawsuit.',
	},
	secKardashian: {
		id: 'secKardashian',
		name: 'SEC charges Kim Kardashian for unlawfully touting crypto security',
		publisher: 'U.S. Securities and Exchange Commission',
		date: 'Oct 3, 2022',
		url: 'https://www.sec.gov/news/press-release/2022-183',
		method: 'The regulator’s findings; settled without admitting or denying them.',
	},
	later26: {
		id: 'later26',
		name: 'Influencer pricing benchmarks: The complete 2026 guide',
		publisher: 'Later',
		date: 'Jul 7, 2026',
		url: 'https://later.com/blog/influencer-pricing-benchmarks-the-complete-2026-guide/',
		method: 'Influencer marketing platform’s published benchmarks (a seller’s number).',
	},
	irsSE: {
		id: 'irsSE',
		name: 'Self-employment tax (Social Security and Medicare taxes)',
		publisher: 'IRS',
		date: 'Updated Oct 30, 2026',
		url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes',
		method: 'The tax agency’s own page.',
	},
};

/* ------------------------------------------------------------------ */
/* Annotated contracts                                                 */
/* ------------------------------------------------------------------ */

/** fair: sign as written. push: normal to negotiate. walk: don't sign this as written. */
export type Flag = 'fair' | 'push' | 'walk';

export type Clause = {
	id: string;
	/** Heading as it would appear in the contract. */
	heading: string;
	/** The sample contract wording. Brackets mark the blanks. */
	text: string;
	flag: Flag;
	/** What it means, in plain English. */
	plain: string;
	/** What to ask for instead (or why it's fine). */
	ask: string;
	src: string[];
	/** William's own note, in his words. Only when he gives one. */
	desk?: string;
};

export type Contract = { id: string; title: string; parties: string; intro: string; clauses: Clause[] };

export const FLAG_LABEL: Record<Flag, string> = {
	fair: 'Fair as written',
	push: 'Normal to negotiate',
	walk: 'Don’t sign as written',
};

export const brandDeal: Contract = {
	id: 'brand-deal',
	title: 'Influencer Services Agreement',
	parties: 'Between [Brand, Inc.] (“Brand”) and [Creator LLC] (“Creator”)',
	intro: 'A made-up but typical first draft from a mid-size brand for one Instagram Reel and three Stories. Most clauses are fine. Four are where the money is.',
	clauses: [
		{
			id: 'deliverables',
			heading: '1. Deliverables',
			text: 'Creator will produce and publish one (1) Instagram Reel of 30–60 seconds and three (3) Instagram Stories featuring the Product (the “Content”) during the Campaign Period of [March 1–31]. Creator will include the talking points in Exhibit A.',
			flag: 'fair',
			plain: 'Exactly what you’ll post, where, how long and when. Specific is good: it caps what they can ask for later.',
			ask: 'Make sure “talking points” are points, not a script you have to read word for word, and that the dates give you at least a week after the product arrives.',
			src: ['sag'],
		},
		{
			id: 'fee',
			heading: '2. Fee',
			text: 'Brand will pay Creator a flat fee of [$4,000] (the “Fee”), payable net sixty (60) days after Brand’s receipt of a valid invoice following the final post.',
			flag: 'push',
			plain: 'You get paid two months after you post and invoice. If the campaign runs late, so does your money.',
			ask: 'Ask for 50% on signing and 50% net 30 after posting, plus a late fee. New York’s Freelance Isn’t Free Act requires payment by the date in the contract, or within 30 days of finishing the work if there isn’t one.',
			src: ['nyFifa', 'sag'],
		},
		{
			id: 'approvals',
			heading: '3. Review and approval',
			text: 'Creator will submit each piece of Content to Brand for approval at least five (5) business days before posting. Brand may request revisions in its sole discretion.',
			flag: 'push',
			plain: '“Revisions in its sole discretion” means unlimited rounds. Each round is unpaid work.',
			ask: 'Cap it: two rounds of reasonable revisions, then extra rounds are paid. Brand replies within two business days or the draft counts as approved.',
			src: ['revision', 'sag'],
		},
		{
			id: 'disclosure',
			heading: '4. Disclosure',
			text: 'Creator will clearly disclose the paid relationship in each post using Instagram’s Paid Partnership label and #ad, in compliance with the FTC’s Endorsement Guides.',
			flag: 'fair',
			plain: 'You have to say it’s an ad. This protects you as much as the brand.',
			ask: 'Nothing to change. The FTC says the disclosure has to be hard to miss, in the post itself, not only in your bio.',
			src: ['ftc101'],
		},
		{
			id: 'ownership',
			heading: '5. Ownership',
			text: 'All Content shall be considered a “work made for hire” and Brand shall own all right, title and interest in the Content, including all copyrights, throughout the universe in perpetuity.',
			flag: 'walk',
			plain: 'They’d own your video outright, forever, including your face and voice in it. You couldn’t even repost it without permission.',
			ask: 'You keep ownership and give them a license: organic reposting on their own channels for 12 months. Anything else (ads, TV, packaging) is paid separately.',
			src: ['sag', 'revision'],
		},
		{
			id: 'usage',
			heading: '6. Usage and paid media',
			text: 'Brand may use, edit, and repurpose the Content and Creator’s name, likeness and voice in any media now known or hereafter devised, including paid advertising, for any purpose.',
			flag: 'walk',
			plain: 'This is the most expensive sentence in the contract. It lets them run your video as an ad, on anything, forever, for the same $4,000.',
			ask: 'Paid usage is its own line item, priced by length (30, 90, 180 days) and channels. Whitelisting (ads run from your handle) needs your approval and its own fee. No edits that change what you said.',
			src: ['sag', 'sag101'],
		},
		{
			id: 'exclusivity',
			heading: '7. Exclusivity',
			text: 'During the Term and for twelve (12) months thereafter, Creator shall not promote any product that competes with Brand’s products.',
			flag: 'walk',
			plain: 'One deal could lock you out of a whole category for over a year, and “any product that competes” could mean almost anything.',
			ask: 'Name the competitors (a list of brands), keep it to the campaign plus 30 days, and if they want longer, they pay for it. Exclusivity is income you’re giving up.',
			src: ['sag', 'revision'],
		},
		{
			id: 'morals',
			heading: '8. Morals',
			text: 'Brand may terminate this Agreement immediately if Creator engages in conduct that, in Brand’s sole opinion, brings Creator or Brand into public disrepute.',
			flag: 'push',
			plain: 'They can cancel if they decide you embarrassed them. “Sole opinion” means they don’t have to explain.',
			ask: 'Tie it to specific conduct (a crime, hate speech), make it mutual so you can leave if the brand has a scandal, and keep payment for work already delivered.',
			src: ['revision'],
		},
		{
			id: 'termination',
			heading: '9. Termination',
			text: 'Brand may terminate this Agreement for convenience at any time upon written notice. Brand’s only obligation shall be to pay for Content already published.',
			flag: 'push',
			plain: 'They can walk away for no reason and owe you nothing for work you’ve filmed but not posted.',
			ask: 'A kill fee: 50% if they cancel after you’ve started, 100% after you’ve delivered a draft.',
			src: ['sag'],
		},
		{
			id: 'indemnity',
			heading: '10. Indemnification',
			text: 'Creator shall indemnify and hold Brand harmless from any and all claims arising out of the Content or Creator’s performance of this Agreement.',
			flag: 'push',
			plain: 'If anyone sues over the post, you pay, even if the problem was a claim the brand told you to make.',
			ask: 'Make it mutual. You cover what you control (your music, your own claims). The brand covers its product and the talking points it gave you.',
			src: ['revision'],
		},
		{
			id: 'ai',
			heading: '11. Likeness and AI',
			text: 'Brand may use the Content, including Creator’s likeness and voice, to create derivative works, including by means of artificial intelligence.',
			flag: 'walk',
			plain: 'They could train a model on you or make new “you” content you never filmed.',
			ask: 'Strike it. No digital replicas or AI-generated versions of you without separate written consent and pay for each use.',
			src: ['sag', 'revision'],
		},
		{
			id: 'law',
			heading: '12. Governing law',
			text: 'This Agreement shall be governed by the laws of the State of [Delaware]. Any dispute shall be resolved in the courts of [Delaware].',
			flag: 'fair',
			plain: 'Where a dispute would be decided. Normal, but a far-away court makes it costly for you to chase an unpaid invoice.',
			ask: 'If you can, use your home state, or add that small unpaid invoices can go to small claims court where you live.',
			src: ['revision'],
		},
	],
};

export const managementAgreement: Contract = {
	id: 'management-agreement',
	title: 'Personal Management Agreement',
	parties: 'Between [Management Co.] (“Manager”) and [Creator] (“Artist”)',
	intro: 'A made-up but typical first draft from an influencer management company. Management deals last years, so small words here cost far more than in any single brand deal.',
	clauses: [
		{
			id: 'services',
			heading: '1. Services',
			text: 'Manager will advise and counsel Artist in all matters relating to Artist’s career in the entertainment and digital media industries, including brand partnerships, content strategy and business opportunities.',
			flag: 'push',
			plain: '“Advise and counsel” promises very little. Nothing here says they have to find you a single deal.',
			ask: 'Add what they’ll actually do: a rate card in 30 days, a monthly pipeline report, a named point of contact, response times. In California, only a licensed talent agency may procure work, so ask how they handle that.',
			src: ['caLaw', 'marathon', 'pfeiffer'],
		},
		{
			id: 'commission',
			heading: '2. Commission',
			text: 'Artist shall pay Manager twenty percent (20%) of all Gross Earnings received by Artist from the entertainment and digital media industries during the Term.',
			flag: 'push',
			plain: '20% of everything you make, before expenses, including money they had nothing to do with.',
			ask: '15–20% of gross is the norm for influencer managers. Negotiate what it applies to (next clause) as much as the number.',
			src: ['pfeiffer', 'lexis'],
		},
		{
			id: 'gross',
			heading: '3. Gross Earnings',
			text: '“Gross Earnings” means all compensation of any kind, including AdSense and platform revenue, product and merchandise sales, and equity, whether or not procured by Manager.',
			flag: 'walk',
			plain: '“Whether or not procured by Manager” means they take 20% of your YouTube ad money, your own product and deals you bring in yourself.',
			ask: 'Exclude platform payouts (AdSense, Creator Rewards), income from before signing, and businesses you own unless they help build them, at a lower rate. Commission on product sales should be on profit, not revenue.',
			src: ['pfeiffer', 'lexis'],
		},
		{
			id: 'term',
			heading: '4. Term',
			text: 'The Term shall be three (3) years from the date hereof and shall automatically renew for successive one (1) year periods unless either party gives notice sixty (60) days before expiry.',
			flag: 'push',
			plain: 'Three years is long if it isn’t working. Auto-renew means you can miss the window and be stuck another year.',
			ask: 'A one-year first term, or an exit if they miss agreed earnings targets (for example, you can leave after 12 months if commissionable income is under an agreed amount). No auto-renew, or a reminder clause. California won’t enforce a personal-services contract beyond seven years.',
			src: ['pfeiffer', 'caLaw'],
		},
		{
			id: 'sunset',
			heading: '5. Post-term commission',
			text: 'Manager shall continue to receive commission on all Gross Earnings from agreements entered into or substantially negotiated during the Term, and all extensions, renewals and replacements thereof, in perpetuity.',
			flag: 'walk',
			plain: 'If a brand renews with you in five years, they still get paid. “Substantially negotiated” and “replacements” stretch this to almost anything.',
			ask: 'A sunset that steps down and ends: for example full commission for 6 months after the term, half for the next 6, then zero. Only on deals signed during the term, not renewals you negotiate later.',
			src: ['pfeiffer'],
		},
		{
			id: 'collection',
			heading: '6. Collection',
			text: 'Manager is authorized to collect all Gross Earnings on Artist’s behalf, deduct commission and expenses, and remit the balance to Artist within forty-five (45) days.',
			flag: 'push',
			plain: 'Your money goes to them first. You see it six weeks later, after they’ve taken their cut and any expenses.',
			ask: 'Brands pay you (or your business manager) directly and you pay commission on a statement. If they must collect, it sits in a separate client trust account, with monthly statements and payout within 10 business days.',
			src: ['pfeiffer', 'lexis'],
		},
		{
			id: 'poa',
			heading: '7. Power of attorney',
			text: 'Artist appoints Manager as Artist’s true and lawful attorney-in-fact to execute agreements and endorse checks on Artist’s behalf.',
			flag: 'walk',
			plain: 'They could sign a deal for you, and deposit your checks, without asking.',
			ask: 'Strike it. You approve and sign every deal yourself. At most, they can sign routine approvals you’ve confirmed in writing.',
			src: ['pfeiffer', 'sag'],
		},
		{
			id: 'expenses',
			heading: '8. Expenses',
			text: 'Artist shall reimburse Manager for all expenses incurred in connection with Artist’s career, including travel, administrative and overhead costs.',
			flag: 'push',
			plain: 'Their office costs could become your bill.',
			ask: 'Only expenses you pre-approve in writing, over a set amount (say $250), with receipts. No admin or overhead fees.',
			src: ['pfeiffer'],
		},
		{
			id: 'key-person',
			heading: '9. Key person',
			text: '[Not included.]',
			flag: 'push',
			plain: 'Missing clauses matter too. You signed because of one person. If they leave, you stay with whoever the company assigns.',
			ask: 'Add one: if your named manager leaves the company, you can end the agreement within 60 days.',
			src: ['pfeiffer'],
		},
		{
			id: 'exclusive',
			heading: '10. Exclusivity',
			text: 'Artist engages Manager as Artist’s sole and exclusive personal manager throughout the world. Manager may render similar services to others.',
			flag: 'fair',
			plain: 'You can only have one manager; they can have many clients. That’s normal for management.',
			ask: 'Fine as is, but ask how many clients your manager carries. Make sure it doesn’t stop you hiring a lawyer, agent or business manager.',
			src: ['lexis'],
		},
		{
			id: 'assignment',
			heading: '11. Assignment',
			text: 'Manager may assign this Agreement to any affiliate or successor entity without Artist’s consent.',
			flag: 'push',
			plain: 'If the company is sold, your contract (and your commission) goes with it to people you’ve never met.',
			ask: 'Assignment needs your written consent, or you can leave if the company changes hands.',
			src: ['revision'],
		},
		{
			id: 'disputes',
			heading: '12. Disputes',
			text: 'Any dispute shall be resolved by confidential binding arbitration in [Los Angeles, California]. The prevailing party shall recover its attorneys’ fees.',
			flag: 'fair',
			plain: 'Fights go to a private arbitrator, not a court. Common, and faster, but the venue matters.',
			ask: 'Fine if the venue works for you. In California, disputes over whether a manager acted as an unlicensed agent go to the Labor Commissioner first.',
			src: ['caLaw', 'marathon'],
		},
	],
};

export const ugcAgreement: Contract = {
	id: 'ugc-agreement',
	title: 'UGC Content Creation Agreement',
	parties: 'Between [Brand, Inc.] (“Brand”) and [Creator] (“Creator”)',
	intro: 'A made-up but typical first draft for user-generated content: videos the brand posts and runs as ads, not posts on your own account. Because the brand’s ads are the whole point, the rights clauses matter even more than in a sponsored post.',
	clauses: [
		{
			id: 'deliverables',
			heading: '1. Deliverables',
			text: 'Creator will deliver three (3) videos of 15–30 seconds featuring the Product, each with three (3) alternate opening hooks, plus all raw footage, within fourteen (14) days of receiving the Product.',
			flag: 'push',
			plain: 'Three videos turn into nine hook versions plus every clip you shot. Raw footage lets them cut new ads from your work without paying you again.',
			ask: 'Price each asset: a fee per video, a smaller fee per extra hook, and raw footage as a paid add-on or not at all.',
			src: ['sag'],
		},
		{
			id: 'fee',
			heading: '2. Fee',
			text: 'Brand will pay Creator a flat fee of [$1,500] for all Deliverables, payable net thirty (30) days after Brand’s final approval of the Deliverables.',
			flag: 'push',
			plain: '“After final approval” means the 30 days don’t start until they say they’re happy, which they control.',
			ask: 'Net 30 from delivery, not approval, or 50% up front. New York’s Freelance Isn’t Free Act requires payment by the contract date, or within 30 days of finishing when there isn’t one.',
			src: ['nyFifa'],
		},
		{
			id: 'revisions',
			heading: '3. Revisions and reshoots',
			text: 'Creator will make revisions and reshoot any Deliverable as Brand requests until Brand is satisfied, at no additional cost.',
			flag: 'walk',
			plain: 'Unlimited edits and reshoots for one fee. A reshoot can cost you a full day.',
			ask: 'Two rounds of edits included. Reshoots only if you missed the brief, otherwise paid at a set rate.',
			src: ['revision'],
		},
		{
			id: 'ownership',
			heading: '4. Ownership',
			text: 'All Deliverables and raw footage are works made for hire and the exclusive property of Brand.',
			flag: 'push',
			plain: 'They’d own the videos outright, including footage they never used.',
			ask: 'You keep ownership and grant a license for set uses and a set time. If they insist on owning it, that’s a buyout: price it well above a license.',
			src: ['sag', 'revision'],
		},
		{
			id: 'usage',
			heading: '5. Usage',
			text: 'Brand may use the Deliverables in paid and organic media on all platforms worldwide in perpetuity.',
			flag: 'walk',
			plain: 'Your face in their ads, everywhere, forever, for the same $1,500.',
			ask: 'Paid usage for a set term (for example 3 or 6 months), named channels, and a renewal fee to extend. Organic posting on their own accounts can run longer.',
			src: ['sag', 'sag101'],
		},
		{
			id: 'whitelisting',
			heading: '6. Creator account access',
			text: 'Upon request, Creator will grant Brand advertising access to Creator’s social accounts (including Spark Ads codes and Meta partnership ads) for the duration of the usage period.',
			flag: 'push',
			plain: 'Ads would run from your handle, to your audience’s feeds, under your name. That’s worth more than an ad from the brand’s account.',
			ask: 'A separate fee for ads from your account, your approval of each ad, and access that ends on a set date and that you can revoke.',
			src: ['sag', 'revision'],
		},
		{
			id: 'edits',
			heading: '7. Edits, voice and AI',
			text: 'Brand may edit, cut, re-voice, translate and alter the Deliverables, including using artificial intelligence to modify Creator’s likeness or voice.',
			flag: 'walk',
			plain: 'They could make you say things you never said, in languages you don’t speak.',
			ask: 'Normal cutting and captions are fine. No changes to what you say, no dubbing or AI versions of your face or voice without separate written consent and pay.',
			src: ['sag', 'revision'],
		},
		{
			id: 'exclusivity',
			heading: '8. Exclusivity',
			text: 'For six (6) months after delivery, Creator will not create content for any company in the [skin care] category.',
			flag: 'push',
			plain: 'Six months out of a whole category, for a one-off UGC job. For UGC creators, other brands in your category are most of your clients.',
			ask: 'No exclusivity for content you don’t post yourself, or a short list of named competitors for the paid-usage window, priced in.',
			src: ['sag', 'revision'],
		},
		{
			id: 'disclosure',
			heading: '9. Disclosure',
			text: 'If any Deliverable is posted on Creator’s own accounts, Creator will disclose the relationship as required by the FTC.',
			flag: 'fair',
			plain: 'If you post it yourself, say it’s paid. When the brand runs it as its own ad, it’s clearly an ad already.',
			ask: 'Nothing to change. Use the platform’s paid-partnership label plus a clear “ad” in the post.',
			src: ['ftc101'],
		},
		{
			id: 'product',
			heading: '10. Product',
			text: 'Brand will ship the Product to Creator at no cost. Creator may keep the Product.',
			flag: 'fair',
			plain: 'You keep what they send. Free product is not the fee.',
			ask: 'Fine. Make sure the 14-day clock starts when the product arrives, not when it ships.',
			src: ['sag'],
		},
	],
};

export const CONTRACTS = { 'brand-deal': brandDeal, 'management-agreement': managementAgreement, 'ugc-agreement': ugcAgreement } as const;

/* ------------------------------------------------------------------ */
/* Teardowns                                                           */
/* ------------------------------------------------------------------ */

export type Beat = { when: string; what: string; src: string[] };
export type Figure = { value: string; label: string; src: string };

export const stanley = {
	figures: [
		{ value: '$73M', label: 'Stanley revenue in 2019, the year it stopped restocking the Quencher', src: 'cnbcStanley' },
		{ value: '$750M+', label: 'Projected 2023 revenue, about ten times 2019', src: 'cnbcStanley' },
		{ value: '5,000', label: 'Cups in The Buy Guide’s first bulk order, sold out within days', src: 'cnbcStanley' },
		{ value: '10M+', label: 'Quenchers sold by late 2023', src: 'cnbcStanley' },
	] as Figure[],
	revenue: [
		{ year: '2019', usd: 73 },
		{ year: '2020', usd: 94 },
		{ year: '2021', usd: 194 },
		{ year: '2022', usd: 402 },
		{ year: '2023', usd: 750, projected: true },
	],
	beats: [
		{ when: '2016', what: 'The 40-ounce Quencher launches “to little fanfare.”', src: ['cnbcStanley'] },
		{ when: '2017', what: 'Ashlee LeSueur of The Buy Guide, a shopping blog run by three women in Utah, buys one and starts gifting it.', src: ['cnbcStanley', 'salonStanley'] },
		{ when: '2019', what: 'Stanley stops restocking and marketing the Quencher. The Buy Guide argues for it; the sales numbers aren’t there.', src: ['cnbcStanley'] },
		{ when: 'Then', what: 'Stanley offers a wholesale deal. The Buy Guide orders 5,000 cups with every dollar in its business account plus personal money, and sells out within days.', src: ['cnbcStanley'] },
		{ when: '2020', what: 'Terence Reilly, who led the strategy behind Crocs’ comeback, joins as president. Marketing turns toward women, a group Stanley hadn’t focused on. The Quencher becomes the top seller.', src: ['cnbcStanley', 'salonStanley'] },
		{ when: '2021–23', what: 'More than 100 colors, limited drops that sell out in minutes, and retail collabs. A Starbucks edition resells on eBay for hundreds of dollars the same day.', src: ['cnbcStanley'] },
		{ when: 'Nov 2023', what: 'A TikTok shows a Quencher that survived a car fire, still holding ice. Reilly replies on video and offers to replace her car.', src: ['nprStanley'] },
	] as Beat[],
};

export const rhode = {
	figures: [
		{ value: '2022', label: 'Year Hailey Bieber launched rhode', src: 'elfRhode' },
		{ value: '$212M', label: 'Net sales in the 12 months to March 31, 2025, sold only on its own site', src: 'elfRhode' },
		{ value: '10', label: 'Products in the line at the time of the deal', src: 'retailDiveRhode' },
		{ value: '$1B', label: 'e.l.f.’s price: $800M at closing plus up to $200M more over three years', src: 'elfRhode' },
	] as Figure[],
	deal: [
		{ label: 'Cash at closing', usd: 600 },
		{ label: 'e.l.f. stock at closing', usd: 200 },
		{ label: 'Earnout, if rhode keeps growing (3 years)', usd: 200 },
	],
	beats: [
		{ when: '2022', what: 'Hailey Bieber launches rhode with a deliberately small line, sold only on rhodeskin.com.', src: ['elfRhode', 'retailDiveRhode'] },
		{ when: '2024', what: 'rhode is the No. 1 skin care brand by Earned Media Value, up 367% on the year: attention it didn’t buy.', src: ['elfRhode'] },
		{ when: 'Year to Mar 2025', what: '$212M in net sales with about 10 products, and its customer base more than doubles.', src: ['elfRhode', 'retailDiveRhode'] },
		{ when: 'May 28, 2025', what: 'e.l.f. Beauty agrees to buy rhode for up to $1B, about 3.8 times the last 12 months of sales at closing.', src: ['elfRhode'] },
		{ when: 'After the deal', what: 'Bieber stays as founder, becomes Chief Creative Officer and Head of Innovation, and advises e.l.f. rhode plans its first store launch, at Sephora in North America and the UK.', src: ['elfRhode', 'retailDiveRhode'] },
	] as Beat[],
};


export const kylie = {
	figures: [
		{ value: '$600M', label: 'What Coty paid for 51% of Kylie Jenner’s beauty business, Nov 2019', src: 'cotyRelease' },
		{ value: '~$177M', label: 'Kylie Cosmetics’ estimated net revenue over the prior 12 months, per Coty', src: 'cotyRelease' },
		{ value: '270M+', label: 'Followers across Kylie’s personal and brand accounts at the time', src: 'cotyRelease' },
		{ value: '~50/50', label: 'Sales split between her own site and retail (Ulta), per Coty’s CFO', src: 'retailDiveKylie' },
	] as Figure[],
	/** What Forbes said it had been told vs what it said Coty's filings showed, 2018 revenue, $M. */
	compare: [
		{ label: 'What Forbes says it was led to believe', usd: 360 },
		{ label: 'What Forbes says Coty’s filings showed', usd: 125 },
	],
	beats: [
		{ when: '2018', what: 'Kylie Cosmetics adds an exclusive retail partnership with Ulta on top of its own website. A year later, Coty’s CFO puts sales at about half online, half retail.', src: ['retailDiveKylie'] },
		{ when: 'May 2019', what: 'Kylie Skin launches on kylieskin.com and, per Coty, sells out in 10 hours. It reaches Ulta in September.', src: ['cotyDeck'] },
		{ when: 'Nov 18, 2019', what: 'Coty agrees to pay $600 million for 51%. Kylie and her team keep leading creative; Coty runs the portfolio’s development and plans skin care, fragrance and nail products and international expansion.', src: ['cotyRelease', 'retailDiveKylie'] },
		{ when: 'Same day', what: 'Analysts question the growth and the price. Coty’s CFO answers: “We don’t see weakness. We see strength everywhere.”', src: ['retailDiveKylie'] },
		{ when: 'May 29, 2020', what: 'Forbes drops Jenner from its billionaires list, saying Coty’s filings showed about $125 million of 2018 revenue, not the $360 million it had been led to believe. Jenner calls the article inaccurate and based on unproven assumptions.', src: ['axiosKylie'] },
	] as Beat[],
};

/* ------------------------------------------------------------------ */
/* What brands paid: the public record, plus William's ranges          */
/* ------------------------------------------------------------------ */

/**
 * Creator payments that became public because a regulator or a court wrote
 * them down. Only amounts stated in the source (or in reporting on a court
 * filing). `hi` null = a single amount. `open` = the source gives no upper bound.
 */
export type PaidCase = {
	id: string;
	when: string;
	brand: string;
	who: string;
	deliverable: string;
	paid: string;
	lo: number;
	hi: number | null;
	open?: boolean;
	result: string;
	lesson: string;
	src: string[];
};

export const paidRecord: PaidCase[] = [
	{
		id: 'warner',
		when: 'Late 2014',
		brand: 'Warner Bros. (video game)',
		who: 'Gaming YouTubers, including PewDiePie',
		deliverable: 'A sponsored gameplay video, shared on Twitter and Facebook, with a free early copy of the game',
		paid: 'From hundreds to tens of thousands of dollars each',
		lo: 100,
		hi: 10000,
		open: true,
		result: 'Over 5.5 million views; PewDiePie’s video alone passed 3.7 million. The FTC said the disclosures sat below “Show More.”',
		lesson: 'One campaign, one brief, and fees that ranged ten times or more. Brands pay by creator, not by deliverable.',
		src: ['ftcWarner'],
	},
	{
		id: 'lordtaylor',
		when: 'Mar 2015',
		brand: 'Lord & Taylor (fashion retail)',
		who: '50 fashion influencers',
		deliverable: 'One photo wearing the same dress, tagged @lordandtaylor and #DesignLab, approved by the brand before posting',
		paid: '$1,000 to $4,000 each, plus the dress',
		lo: 1000,
		hi: 4000,
		result: 'About 11.4 million Instagram users reached over one weekend, and the dress sold out.',
		lesson: 'The clearest public price for an ordinary sponsored post: one in-feed photo, a fixed caption, brand approval. Note the 4x spread inside one campaign.',
		src: ['ftcLordTaylor'],
	},
	{
		id: 'fyre',
		when: '2017',
		brand: 'Fyre Festival',
		who: 'Kendall Jenner',
		deliverable: 'Instagram promotion of the festival',
		paid: '$275,000',
		lo: 275000,
		hi: null,
		result: 'The festival collapsed. The bankruptcy trustee sued over undisclosed paid posts; Jenner agreed to pay back $90,000.',
		lesson: 'A celebrity one-off is priced like a TV spot. It also came back: money from a deal that turns out to be a fraud can be clawed back.',
		src: ['nbcJenner'],
	},
	{
		id: 'centra',
		when: '2017',
		brand: 'Crypto token sales (ICOs)',
		who: 'Floyd Mayweather Jr. and DJ Khaled',
		deliverable: 'Posts and tweets promoting token sales',
		paid: 'Khaled: $50,000. Mayweather: $300,000 across three issuers',
		lo: 50000,
		hi: 300000,
		result: 'Both settled with the SEC, repaid what they were paid plus penalties, and were barred from promoting securities for two to three years.',
		lesson: 'Financial products come with their own rules: promoting an investment means disclosing what you were paid, by whom and how much.',
		src: ['secMayweather'],
	},
	{
		id: 'emax',
		when: '2021',
		brand: 'EthereumMax (crypto token)',
		who: 'Kim Kardashian',
		deliverable: 'One Instagram post linking to the token’s website',
		paid: '$250,000',
		lo: 250000,
		hi: null,
		result: 'SEC settlement of $1.26 million, about five times the fee, and a three-year ban on promoting crypto securities.',
		lesson: 'The fee was the smallest number in the story. Some categories (crypto, investments, health claims) cost more to get wrong than they pay.',
		src: ['secKardashian'],
	},
];

/**
 * William's ranges from deals he has seen. EMPTY until he gives them. Never
 * fill these in from public data or estimate them on his behalf.
 */
export type DeskRange = { platform: string; size: string; deliverable: string; lo: number; hi: number; note?: string };
export const deskRanges: DeskRange[] = [];
/** Month the desk ranges were last updated, e.g. 'Dec 2026'. */
export const deskRangesAsOf = '';

/* ------------------------------------------------------------------ */
/* Deal teardown: a made-up but typical offer, countered and paid out  */
/* ------------------------------------------------------------------ */

export type DealLine = { label: string; usd: number; note: string; src: string[] };

/** Illustrative. Every percentage comes from a source; the dollar amounts are ours. */
export const dealAnatomy = {
	offer: {
		usd: 6000,
		lines: [
			'One TikTok and one Instagram Reel',
			'Brand can run both as ads from your handle for 90 days',
			'No other brand in the category for 60 days',
			'Paid Net 60 after posting',
		],
	},
	counter: [
		{ label: 'The two videos', usd: 6000, note: 'Keep their number for the content itself.', src: [] },
		{ label: 'Ads from your handle, 90 days', usd: 2400, note: '+40%: Later prints +30–50% for paid ads. 90 days sits mid-band in our rule of thumb.', src: ['later26'] },
		{ label: 'Exclusivity, direct competitors only, 30 days', usd: 0, note: 'Narrowed instead of priced. An attorney suggests 30 to 90 days, against direct competitors only. Nobody publishes a price for it.', src: ['revision'] },
		{ label: 'Payment: half on signing, the rest Net 30', usd: 0, note: 'What an attorney suggests instead of paying everything at the end.', src: ['revision'] },
	] as DealLine[],
	/** Where the countered fee goes. Manager commission on gross, then self-employment tax on what's left. */
	waterfall: [
		{ label: 'Manager, 20% of gross', usd: -1680, src: ['pfeiffer'] },
		{ label: 'Self-employment tax, 15.3% on 92.35% of the rest', usd: -950, src: ['irsSE'] },
	],
	timeline: {
		offer: [
			{ day: 0, label: 'Sign' },
			{ day: 14, label: 'Post' },
			{ day: 74, label: 'All $6,000 due (Net 60)' },
		],
		counter: [
			{ day: 7, label: '$4,200 deposit' },
			{ day: 14, label: 'Post' },
			{ day: 44, label: '$4,200 balance (Net 30)' },
		],
	},
};
export const dealCounterTotal = dealAnatomy.counter.reduce((a, l) => a + l.usd, 0);
export const dealTakeHome = dealCounterTotal + dealAnatomy.waterfall.reduce((a, w) => a + w.usd, 0);

/* ------------------------------------------------------------------ */
/* Interviews and the column                                           */
/* ------------------------------------------------------------------ */

/** Starter questions for each kind of guest. Interviews end as five takeaways. */
export const INTERVIEW_KITS = [
	{
		id: 'creator',
		who: 'Creators',
		questions: [
			'What was the first brand deal that paid more than you expected, and why?',
			'What’s a clause you signed once and never will again?',
			'Which income stream surprised you, up or down?',
			'What do you know now about managers that you wish you knew at signing?',
			'What would you tell yourself at 10K followers?',
		],
	},
	{
		id: 'manager',
		who: 'Managers and agents',
		questions: [
			'What makes you sign a creator, and what makes you pass?',
			'Where do creators leave the most money on the table?',
			'What do brands push back on hardest in a negotiation?',
			'How do you price usage and exclusivity?',
			'What’s a red flag in another manager’s contract?',
		],
	},
	{
		id: 'brand',
		who: 'Brand-side buyers',
		questions: [
			'How do you build a creator shortlist, and what gets someone cut?',
			'What makes you pay above your first offer?',
			'Which metrics do you actually report up, and which do you ignore?',
			'What makes a creator easy to rebook?',
			'What’s the most common mistake in a pitch you receive?',
		],
	},
];

/* ------------------------------------------------------------------ */
/* Plain-text versions for AI and Markdown copies                      */
/* ------------------------------------------------------------------ */

const contractText = (c: Contract) =>
	`${c.title}, ${c.parties}. ${c.intro}\n\n` +
	c.clauses
		.map((x) => `**${x.heading}** (${FLAG_LABEL[x.flag]})\n> ${x.text}\n\nWhat it means: ${x.plain}\n\nAsk for: ${x.ask}${x.desk ? `\n\nFrom the desk: ${x.desk}` : ''}`)
		.join('\n\n');

export const insiderWidgetText: Record<string, string> = {
	BrandDealContract: contractText(brandDeal),
	ManagementContract: contractText(managementAgreement),
	UgcContract: contractText(ugcAgreement),
	StanleyNumbers:
		stanley.figures.map((f) => `${f.value}: ${f.label}`).join('. ') +
		'. Revenue by year (CNBC, $M): ' +
		stanley.revenue.map((r) => `${r.year} ${r.usd}${r.projected ? ' (projected)' : ''}`).join(', ') +
		'.\n\nTimeline:\n' +
		stanley.beats.map((b) => `- ${b.when}: ${b.what}`).join('\n'),
	RhodeNumbers:
		rhode.figures.map((f) => `${f.value}: ${f.label}`).join('. ') +
		'. Deal ($M): ' +
		rhode.deal.map((d) => `${d.label} ${d.usd}`).join(', ') +
		'.\n\nTimeline:\n' +
		rhode.beats.map((b) => `- ${b.when}: ${b.what}`).join('\n'),
	KylieNumbers:
		kylie.figures.map((f) => `${f.value}: ${f.label}`).join('. ') +
		'. 2018 revenue ($M), per Forbes as reported by Axios: ' +
		kylie.compare.map((c) => `${c.label} ${c.usd}`).join(', ') +
		'.\n\nTimeline:\n' +
		kylie.beats.map((b) => `- ${b.when}: ${b.what}`).join('\n'),
	PaidRecord:
		'Creator payments on the public record (from regulators and court filings):\n' +
		paidRecord.map((c) => `- ${c.when}, ${c.brand}, ${c.who}: ${c.deliverable}. Paid: ${c.paid}. ${c.result} Lesson: ${c.lesson}`).join('\n') +
		(deskRanges.length
			? `\n\nWilliam Lee's ranges from deals he has seen (${deskRangesAsOf}):\n` + deskRanges.map((r) => `- ${r.platform}, ${r.size}, ${r.deliverable}: $${r.lo.toLocaleString('en-US')}–$${r.hi.toLocaleString('en-US')}${r.note ? ` (${r.note})` : ''}`).join('\n')
			: ''),
	DealAnatomy:
		`Made-up but typical offer: $${dealAnatomy.offer.usd.toLocaleString('en-US')} for ${dealAnatomy.offer.lines.map((l) => l[0].toLowerCase() + l.slice(1)).join('; ')}.\n\nCounter:\n` +
		dealAnatomy.counter.map((l) => `- ${l.label}: ${l.usd ? `$${l.usd.toLocaleString('en-US')}` : 'no charge'}. ${l.note}`).join('\n') +
		`\nTotal: $${dealCounterTotal.toLocaleString('en-US')}.\n\nWhere it goes:\n` +
		dealAnatomy.waterfall.map((w) => `- ${w.label}: -$${Math.abs(w.usd).toLocaleString('en-US')}`).join('\n') +
		`\nLeft before income tax and costs: $${dealTakeHome.toLocaleString('en-US')}.`,
	InterviewKits: INTERVIEW_KITS.map((k) => `${k.who}:\n${k.questions.map((q) => `- ${q}`).join('\n')}`).join('\n\n'),
};
