# Lawyer review packet: Select Creators before launch

Updated 2026-12-14 for a media/internet lawyer reviewing Select Creators (creators.select) before public launch. First written 2026-11-26 for the Underground section alone; it now covers everything on the site that carries legal risk. This file is not published on the site.

## Start here (for the reviewer)

**What the site is.** A free, open-source handbook for social media creators: how platforms work, how to price and negotiate brand deals, money basics, account safety, and who represents whom. Written in plain English, with every factual claim linked to a source. Everything is live at https://creators.select and the source is public at https://github.com/shifulaboratories/creators.

**Who runs it.** William Lee, who is also building a talent agency for creators. The site says so on the [About page](https://creators.select/about/). William advises Fanfix (disclosed on the Fanfix guide) and a few talent and creator agencies. No legal entity is named as publisher yet (see Part C).

**What the site does not do, as of 2026-12-14.** These cut a lot of the risk the first version of this checklist worried about:

- No accounts, sign-ups, forms, comments or email collection. The anonymous Rate Check submissions, agency reviews, "who's paying" reports, office hours booking and weekly email were all switched off on 2026-12-06 and their addresses now redirect elsewhere. Nothing a visitor types is sent to us.
- The two tools that take text (the [offer check](https://creators.select/rate-check/) and the [contract checker](https://creators.select/contract-check/)) run entirely in the visitor's browser.
- No analytics, ads or tracking cookies of our own. No affiliate links anywhere yet.
- No AI chat or AI-generated answers on the site.

**How to use this packet.** Part A is the short list of decisions we need from you. Part B lists every page in scope with a live link. Part C has the detailed questions, grouped by risk. Tick the boxes or mark up a copy, whichever is easier. If you only have an hour, do Part A and the "Must review before launch" rows of Part B.

## Part A: decisions we need from you

1. **Publisher of record.** Publish through an LLC (to be formed) or as William personally? Does the site need Terms of Use before launch? (No Terms page exists today.)
2. **Underground section.** Launch it with the rest of the site, launch it with changes, or hold it until after launch? The rest of the site doesn't depend on it.
3. **Sample contracts.** Three made-up sample contracts are marked up clause by clause (brand deal, UGC agreement, management agreement). Each page says it is waiting for an attorney's review. Can they go live with your review, with changes, or should they come down?
4. **Contract and negotiation guides.** Do they read as education rather than legal advice? Is suggesting replacement contract language a problem anywhere (unauthorized practice of law)?
5. **Naming people and companies.** Pages that name agencies, creators and brands (rosters, agency directory, Underground, chatting agencies, teardowns). Is our "linked, dated, published reporting" rule enough, and what takedown and right-of-reply process should we commit to?
6. **DMCA agent.** Should we register a designated agent with the US Copyright Office now, given we accept contributions on GitHub?
7. **Content license.** CC BY 4.0, CC BY-NC-SA 4.0, or keep all rights reserved for the written content? (Code is MIT.)
8. **Insurance.** Is media liability / errors-and-omissions cover warranted before launch?

## Part B: what's in scope

Live links. Source files are under `src/content/docs/` in the repository unless noted. "Must review" means we'd like your sign-off before launch; "Spot check" means a quick read is enough.

| Area | Live page(s) | Why it's here | Priority |
| --- | --- | --- | --- |
| Underground: overview | https://creators.select/underground/ | Journalism on gray-market practices | Must review |
| Paid verification and badge fraud | https://creators.select/underground/paid-verification/ | Names people and companies from ProPublica (2022) | Must review |
| Username trading and account swapping | https://creators.select/underground/username-trading/ | Names a marketplace and a victim from Motherboard/VICE, Krebs, Daily Beast | Must review |
| Fake engagement | https://creators.select/underground/fake-engagement/ | Prices, court records, FTC rule summary | Must review |
| Ban and unban services | https://creators.select/underground/ban-and-unban-services/ | Written 2026-11-30 (was an outline). Sourced to VICE, ProPublica (2023), Malwarebytes, Bitdefender | Must review |
| Sample brand deal, marked up | https://creators.select/deals/sample-brand-deal/ | Clause-by-clause advice on a sample contract | Must review |
| Sample UGC agreement, marked up | https://creators.select/deals/sample-ugc-agreement/ | Same | Must review |
| Sample management agreement, marked up | https://creators.select/team/sample-management-agreement/ | Same, and we're building an agency | Must review |
| Clause library, redlining, exclusivity, usage rights | https://creators.select/deals/clause-library/ · https://creators.select/deals/redline-a-contract/ · https://creators.select/deals/exclusivity/ · https://creators.select/deals/usage-and-whitelisting/ | Suggests contract language | Must review |
| Contract red-flag checker | https://creators.select/contract-check/ (`src/pages/contract-check.astro`, `src/lib/contract-check.ts`) | Flags clauses and suggests alternatives, in the browser | Must review |
| Who reps who, agency directory | https://creators.select/team/rosters/ · https://creators.select/team/agency-directory/ | Names creators, agencies and managers; we're a future competitor | Must review |
| Chatting agencies, agency red flags | https://creators.select/paywall/chatting-agencies/ · https://creators.select/paywall/agency-red-flags/ | Journalism on an industry with documented abuse | Must review |
| Policy pages | https://creators.select/about/disclaimers/ · https://creators.select/about/privacy/ · https://creators.select/about/corrections/ · https://creators.select/about/how-we-make-money/ · https://creators.select/about/editorial-standards/ | Our promises to readers | Must review |
| Paywall platform guides | https://creators.select/paywall/ (Fanfix, OnlyFans, Fanvue, Patreon) | Adult platforms; Fanfix advisor disclosure | Spot check |
| Vetting a manager, manager vs agent vs lawyer | https://creators.select/team/vetting-a-manager/ · https://creators.select/team/manager-vs-agent-vs-lawyer/ | Advice about our future competitors | Spot check |
| Insider teardowns | https://creators.select/insider/ (Kylie Cosmetics, rhode, Stanley) | Company numbers from filings and press | Spot check |
| What brands actually paid | https://creators.select/insider/what-brands-paid/ | Names brands, creators and fees from regulator and court records (added 2026-12-14) | Must review |
| Deal teardown | https://creators.select/insider/anatomy-of-a-deal/ | A made-up offer countered line by line; negotiation advice | Spot check |
| Offer check | https://creators.select/rate-check/ (`src/pages/rate-check.astro`, `src/lib/offer-check.ts`) | Compares a pasted offer with published rate studies, in the browser | Spot check |
| Creator directory | https://creators.select/creators/ (`src/pages/creators/`) | Named creators' gear and advice, from their own posts; no photos hosted | Spot check |
| Tool directory | https://creators.select/stack/directory/ | Named companies, prices from their pricing pages | Spot check |
| Platform news, case studies, Shortlist | https://creators.select/news/ · https://creators.select/case-studies/ | Quotes from press and platforms; MrBeast handbook summary | Spot check |
| Jobs, work with us | https://creators.select/jobs/ · https://creators.select/about/work-with-us/ | Shouldn't read as a job offer or client solicitation | Spot check |

Money and tax guides (`money/`) are going to a CPA separately and are out of scope here.

## Part C: detailed questions

### 1. Defamation and false light

- [ ] Read each named person or company against its cited source. Confirm every statement is no stronger than the source supports.
- [ ] Confirm unproven conduct is written as alleged or reported ("according to ProPublica", "Meta said"), not as fact.
- [ ] Confirm that summarizing and linking published reporting is adequate. Republishing someone else's defamatory statement isn't automatically protected in the US. Advise whether any statement needs independent verification or should be cut.
- [ ] Court-record claims: confirm whether fair report privilege applies to how we describe Meta's lawsuits and the November 2022 default judgment (fake-engagement page), and whether a default judgment should be described differently from a contested one.
- [ ] Named private or semi-public individuals. Currently: Paul Rosenzweig, a victim named in Krebs on Security (username-trading page). Confirm naming a victim from published reporting is acceptable, or advise removing the name.
- [ ] Named marketplace: OGUsers (username-trading page), named because Motherboard named it, linked to the reporting only. Confirm.
- [ ] Ban and unban services: cites a 2023 ProPublica investigation into an unnamed suspect. Confirm we describe it without identifying or implying anyone ProPublica didn't name.
- [ ] Brands named in a negative context: T-Mobile (employee SIM swap, per Krebs), Spotify and Apple Music (removed fake artists, per ProPublica). Confirm wording.
- [ ] Who reps who and the agency directory: which creators were reported signing with which agencies and management firms, each linked to dated reporting. Same accuracy questions, plus how to handle a takedown request from an agency or creator. The site is run by people building a talent agency, which is disclosed; confirm whether listing competitors needs more than that.
- [ ] Chatting agencies: confirm the treatment of named companies, if any, and that patterns are described as reported, not as fact about any one firm.
- [ ] Advise on a pre-publication rule for new allegations: when we need to contact the subject for comment, and how long to wait.

### 2. Facilitation and instructional content

- [ ] Confirm the level of mechanical detail is news-story level and doesn't read as instructions. Specific items:
  - Paid verification: describes the fake-musician pipeline in four steps, including "about $1,500" per submission and "$25,000" typical client price.
  - Username trading: describes SIM swapping, phishing, escrow middlemen and a "5% cut".
  - Fake engagement: describes the storefront to reseller panel to botnet chain, with a median of about $1 per 1,000 followers at reseller panels and about $13 at storefronts.
  - Ban and unban services: describes fake impersonation reports, false copyright complaints and mass reporting as the methods used.
- [ ] House rule: no prices, names or handles that would help someone reach a seller. Confirm the historical prices above (from published research) are acceptable or should be removed.
- [ ] Confirm the "If this happened to you" guidance (report to FTC, IC3, police, platform recovery pages) is accurate and doesn't over-promise.

### 3. Contract guides and tools (legal-advice line)

- [ ] Sample contracts (brand deal, UGC, management): each clause is labeled *fair as written*, *normal to negotiate* or *don't sign as written*, with what to ask for instead. Confirm the labels and suggested language, and whether the "waiting for an attorney's review" note at the top should stay, change or come off once you've reviewed.
- [ ] Clause library, redline walkthrough, exclusivity, usage rights, negotiation: confirm these read as education, not legal advice, and that the disclaimers on those pages are enough.
- [ ] Brand deals guide cites New York's Freelance Isn't Free Act (written contract for $800+ work, pay within 30 days if no date is named). Confirm the summary.
- [ ] Contract red-flag checker: pattern matching in the browser that flags clauses and suggests alternatives. Confirm the "not legal advice" wording on the page and whether suggesting replacement language is unauthorized practice of law anywhere relevant.
- [ ] Offer check: compares a pasted fee against published rate studies and flags terms to push back on. Confirm the framing.

### 4. Regulatory statements

- [ ] Fake engagement page states the FTC's 2024 rule (16 CFR Part 465, Trade Regulation Rule on the Use of Consumer Reviews and Testimonials) bans buying or selling fake indicators of social media influence for commercial purposes. Confirm the summary, including the knowledge requirement and the commercial-purpose limit.
- [ ] Paid verification page quotes Meta's position that paying for verification violates its terms, and points readers to Meta Verified as the legitimate paid route. Confirm wording.
- [ ] Disclosure guide (https://creators.select/deals/disclosure/): summarizes FTC endorsement rules for creators. Confirm.

### 5. Copyright and trademarks

- [ ] Quotes from ProPublica, Krebs, Motherboard, The Register and others: confirm length and use are fair use.
- [ ] Platform names and logos: platform names are used nominatively. Some guide cards show small platform logos (from the open-source Simple Icons set). Confirm this is fine with the non-affiliation statement in `about/disclaimers.md`, or whether logos should come off.
- [ ] Shortlist / case studies: summarize the leaked MrBeast production handbook from published coverage and don't host or link the leaked PDF. Confirm.
- [ ] Creator directory: named creators' gear, software and advice, sourced to their own videos and posts; YouTube thumbnails load from YouTube. Confirm this use of names is fine without permission.
- [ ] Tool directory: named companies with prices from their own pricing pages. Confirm comparisons are safe from trade libel or false advertising claims.
- [ ] DMCA: the corrections page invites copyright complaints, but no designated agent is registered with the US Copyright Office. Advise whether to register and what the notice process should say.

### 6. Contributions and licensing

- [ ] Contributors submit pull requests on GitHub that editors review and merge. Advise whether Section 230 protects anything here, given editors review and edit before publishing.
- [ ] Contributor sign-off (DCO-style "Signed-off-by") and the statement in `CONTRIBUTING.md`: confirm adequate, or whether a CLA is needed.
- [ ] Content license (see Part A, item 7), including how it interacts with contributors' rights.

### 7. Policy pages

- [ ] `about/disclaimers.md`: not legal, tax or financial advice; no client relationship; no guaranteed results; non-affiliation with platforms; Underground is journalism. Confirm adequate for a site run by people building a talent agency.
- [ ] `about/privacy.md`: no analytics, no ads, no cookies set by us; Cloudflare hosting (request logs, possible bot-protection cookie); YouTube thumbnails from i.ytimg.com and click-to-play from youtube-nocookie.com; saved guides and tool settings stay in the browser's localStorage; app icons are fetched by our server, not the visitor's browser; email to support@creators.select. Confirm whether GDPR, UK GDPR or CCPA/CPRA notices need anything more (controller identity, legal basis, postal address), and whether YouTube thumbnails need consent in the EU.
- [ ] `about/how-we-make-money.md`: affiliate and sponsorship rules (none in use yet). Confirm they meet the FTC Endorsement Guides (16 CFR Part 255, revised 2023).
- [ ] `about/corrections.md`: promises a reply within five business days and removal of private details first. Confirm we can stand behind those commitments, and advise on a takedown policy for people named.
- [ ] `about/editorial-standards.md`: discloses AI-assisted research and drafting. Confirm the wording.

### 8. Business setup

- [ ] Publisher of record and Terms of Use (Part A, item 1).
- [ ] Media liability / errors-and-omissions insurance (Part A, item 8).
- [ ] Anti-SLAPP coverage: advise based on where the publisher is based.
- [ ] Contact: the site offers support@creators.select, Instagram DMs and GitHub. Advise whether a postal address is required for privacy, DMCA or legal notices.

## Status log

- **2026-11-26:** checklist written for Underground and policy pages.
- **2026-11-27:** privacy page updated; Fanfix advisor disclosure added; app icons moved behind our server. Tracked as [issue #55](https://github.com/shifulaboratories/creators/issues/55).
- **2026-11-30:** "Ban and unban services" written; sample contracts and Insider teardowns added.
- **2026-12-06:** all features that collected visitor input (Rate Check submissions, agency reviews, brand reports, office hours, weekly email) switched off. Offer check and contract checker rebuilt to run only in the browser.
- **2026-12-14:** "What brands actually paid" and a deal teardown added to Insider. Packet rewritten for launch: decisions up front, every page in scope with live links, retired features removed. **Nothing has been signed off by a lawyer yet.** William is arranging the lawyer.
