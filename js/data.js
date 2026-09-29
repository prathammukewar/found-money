// Every link and claim on the site lives here, with the page it was checked against.
// checked: 'YYYY-MM' is when a person last loaded that page and confirmed it.

export const CHECKED = '2026-09';
export const CHECKED_LABEL = 'September 2026';

const MM_INDEX = 'https://missingmoney.com/app/state-index';
const NAUPA_DIR = 'https://unclaimed.org/search/';

/* ------------------------------------------------------------------ */
/* Headline numbers                                                    */
/* ------------------------------------------------------------------ */

export const STATS = {
  oneInSeven: {
    value: '1 in 7',
    text: 'people have unclaimed property',
    sourceName: 'MissingMoney.com',
    source: 'https://missingmoney.com/',
    checked: CHECKED,
  },
  returned: {
    value: '$4.25 billion',
    text: 'went back to owners from state programs in fiscal 2025 (July 2024 to June 2025, 49 offices reporting)',
    sourceName: 'NAUPA fiscal 2025 report',
    source: 'https://unclaimed.org/wp-content/uploads/NAUPA-FY-25-Report.pdf',
    checked: CHECKED,
  },
  averageClaim: {
    value: '$2,080',
    text: 'is the average claim on MissingMoney',
    sourceName: 'MissingMoney.com',
    source: 'https://missingmoney.com/',
    checked: CHECKED,
  },
  free: {
    value: '$0',
    text: 'is what it costs to search or claim through official sites',
    sourceName: 'FDIC',
    source: 'https://www.fdic.gov/consumer-resource-center/2020-12/how-find-long-lost-bank-account-or-safe-deposit-box',
    checked: CHECKED,
  },
};

/* ------------------------------------------------------------------ */
/* All 50 states plus DC                                               */
/* onMissingMoney: shown as searchable on MissingMoney's state map.    */
/* ------------------------------------------------------------------ */

const S = (code, name, agency, url, extra = {}) => ({
  code,
  name,
  agency,
  url,
  onMissingMoney: true,
  source: MM_INDEX,
  checked: CHECKED,
  ...extra,
});

export const STATES = [
  S('AL', 'Alabama', 'Alabama State Treasury', 'https://unclaimed.alabama.gov/'),
  S('AK', 'Alaska', 'Alaska Department of Revenue, Treasury Division', 'https://unclaimedproperty.alaska.gov/'),
  S('AZ', 'Arizona', 'Arizona Department of Revenue', 'https://azdor.gov/unclaimed-property/owners-file-claim/search-for-property', {
    tip: 'Arizona runs its public search through MissingMoney, and this page sends you there. If you already searched MissingMoney, you’ve done Arizona.',
    source: 'https://azdor.gov/unclaimed-property/owners-file-claim/search-for-property',
  }),
  S('AR', 'Arkansas', 'Arkansas Auditor of State', 'https://www.claimitar.gov/'),
  S('CA', 'California', 'California State Controller’s Office', 'https://claimit.ca.gov/', {
    note: 'The Controller’s main site blocks automated checks. claimit.ca.gov loaded fine and is the link MissingMoney uses.',
  }),
  S('CO', 'Colorado', 'Colorado Department of the Treasury (Great Colorado Payback)', 'https://unclaimedproperty.colorado.gov/'),
  S('CT', 'Connecticut', 'Connecticut Office of the State Treasurer', 'https://ctbiglist.gov/'),
  S('DE', 'Delaware', 'Delaware Department of Finance, Office of Unclaimed Property', 'https://unclaimedproperty.delaware.gov/'),
  S('DC', 'District of Columbia', 'DC Office of Finance and Treasury', 'https://unclaimedproperty.dc.gov/'),
  S('FL', 'Florida', 'Florida Department of Financial Services', 'https://claimyourcashfl.gov/', {
    tip: 'Florida says about 1 in 5 Floridians have abandoned property. It also says it will never text you about it, so ignore texts that claim otherwise.',
    source: 'https://claimyourcashfl.gov/',
  }),
  S('GA', 'Georgia', 'Georgia Department of Revenue', 'https://dor.georgia.gov/unclaimed-property', {
    host: 'gaclaims.unclaimedproperty.com',
    source: 'https://dor.georgia.gov/unclaimed-property-program/how-do-i-search-unclaimed-property',
  }),
  S('HI', 'Hawaii', 'Hawaii Department of Budget and Finance', 'https://budget.hawaii.gov/finance/unclaimedproperty/', {
    onMissingMoney: false,
    host: 'unclaimedproperty.ehawaii.gov',
    tip: 'Hawaii is the one state MissingMoney can’t search. This page is the only way to check it.',
  }),
  S('ID', 'Idaho', 'Idaho State Treasurer’s Office', 'https://yourmoney.idaho.gov/'),
  S('IL', 'Illinois', 'Illinois State Treasurer (I-Cash)', 'https://icash.illinoistreasurer.gov/'),
  S('IN', 'Indiana', 'Indiana Attorney General, Unclaimed Property Division', 'https://indianaunclaimed.gov/', {
    note: 'This site blocks automated checks. Confirmed through the MissingMoney and NAUPA directories and in.gov event listings that point to it.',
  }),
  S('IA', 'Iowa', 'Iowa Treasurer of State (Great Iowa Treasure Hunt)', 'https://www.greatiowatreasurehunt.gov/'),
  S('KS', 'Kansas', 'Kansas State Treasurer', 'https://missingmoney.ks.gov/'),
  S('KY', 'Kentucky', 'Kentucky State Treasury', 'https://treasury.ky.gov/unclaimedproperty/Pages/overview.aspx', {
    host: 'kyclaims.unclaimedproperty.com',
  }),
  S('LA', 'Louisiana', 'Louisiana Department of the Treasury', 'https://unclaimedproperty.la.gov/'),
  S('ME', 'Maine', 'Maine Office of the State Treasurer', 'https://www.maineunclaimedproperty.gov/'),
  S('MD', 'Maryland', 'Comptroller of Maryland', 'https://www.claimitmd.gov/'),
  S('MA', 'Massachusetts', 'Massachusetts State Treasurer, Unclaimed Property Division', 'https://www.findmassmoney.gov/'),
  S('MI', 'Michigan', 'Michigan Department of Treasury', 'https://unclaimedproperty.michigan.gov/'),
  S('MN', 'Minnesota', 'Minnesota Department of Commerce', 'https://unclaimedproperty.mn.gov/'),
  S('MS', 'Mississippi', 'Mississippi State Treasury', 'https://treasury.ms.gov/for-citizens/unclaimed-property/', {
    host: 'ms.findyourunclaimedproperty.com',
  }),
  S('MO', 'Missouri', 'Missouri State Treasurer', 'https://treasurer.mo.gov/UnclaimedProperty/'),
  S('MT', 'Montana', 'Montana Department of Revenue', 'https://revenue.mt.gov/unclaimed-property/'),
  S('NE', 'Nebraska', 'Nebraska State Treasurer', 'https://nebraskalostcash.nebraska.gov/'),
  S('NV', 'Nevada', 'Nevada State Treasurer', 'https://www.nvup.gov/'),
  S('NH', 'New Hampshire', 'New Hampshire State Treasury', 'https://www.findnhmoney.gov/'),
  S('NJ', 'New Jersey', 'New Jersey Department of the Treasury', 'https://unclaimedfunds.nj.gov/'),
  S('NM', 'New Mexico', 'New Mexico Taxation and Revenue Department', 'https://www.tax.newmexico.gov/individuals/what-is-unclaimed-property/search-unclaimed-property/', {
    host: 'nmclaims.unclaimedproperty.com',
  }),
  S('NY', 'New York', 'Office of the New York State Comptroller', 'https://www.osc.ny.gov/unclaimed-funds', {
    tip: 'New York only lists items worth at least $20 (or one share of stock) online.',
    source: 'https://www.osc.ny.gov/unclaimed-funds/claimants/claims-deceased-owners-and-estates',
  }),
  S('NC', 'North Carolina', 'North Carolina Department of State Treasurer', 'https://unclaimed.nccash.gov/'),
  S('ND', 'North Dakota', 'North Dakota Department of Trust Lands', 'https://unclaimedproperty.nd.gov/'),
  S('OH', 'Ohio', 'Ohio Department of Commerce, Division of Unclaimed Funds', 'https://unclaimedfunds.ohio.gov/'),
  S('OK', 'Oklahoma', 'Oklahoma State Treasurer', 'https://yourmoney.ok.gov/'),
  S('OR', 'Oregon', 'Oregon Department of State Lands', 'https://unclaimed.oregon.gov/'),
  S('PA', 'Pennsylvania', 'Pennsylvania Treasury', 'https://www.searchandclaimpa.gov/'),
  S('RI', 'Rhode Island', 'Rhode Island Office of the General Treasurer', 'https://www.findrimoney.gov/'),
  S('SC', 'South Carolina', 'South Carolina State Treasurer', 'https://treasurer.sc.gov/what-we-do/for-citizens/unclaimed-property-program/', {
    host: 'southcarolina.findyourunclaimedproperty.com',
  }),
  S('SD', 'South Dakota', 'South Dakota State Treasurer', 'https://sdtreasurer.gov/unclaimed-property/', {
    host: 'southdakota.findyourunclaimedproperty.com',
    source: 'https://sdtreasurer.gov/unclaimed-property/',
  }),
  S('TN', 'Tennessee', 'Tennessee Department of Treasury', 'https://treasury.tn.gov/Unclaimed-Property/Claim-Unclaimed-Property/Find-Your-Missing-Money'),
  S('TX', 'Texas', 'Texas Comptroller of Public Accounts', 'https://www.claimittexas.gov/'),
  S('UT', 'Utah', 'Utah State Treasurer', 'https://mycash.utah.gov/'),
  S('VT', 'Vermont', 'Vermont State Treasurer', 'https://www.vermonttreasurer.gov/content/unclaimed-property', {
    host: 'vermont.unclaimedproperty.com',
    source: 'https://www.vermonttreasurer.gov/content/unclaimed-property',
  }),
  S('VA', 'Virginia', 'Virginia Department of the Treasury', 'https://www.vamoneysearch.gov/'),
  S('WA', 'Washington', 'Washington Department of Revenue', 'https://ucp.dor.wa.gov/'),
  S('WV', 'West Virginia', 'West Virginia State Treasurer', 'https://www.wvunclaimedproperty.gov/'),
  S('WI', 'Wisconsin', 'Wisconsin Department of Revenue', 'https://www.revenue.wi.gov/Pages/UnclaimedProperty/Home.aspx'),
  S('WY', 'Wyoming', 'Wyoming State Treasurer', 'https://statetreasurer.wyo.gov/unclaimed-property/', {
    tip: 'Wyoming doesn’t cap what finders can charge, so be extra skeptical of any letter offering to “recover” money for you.',
    source: 'https://statetreasurer.wyo.gov/asset-finders/',
  }),
];

export const STATE_BY_CODE = Object.fromEntries(STATES.map((s) => [s.code, s]));

/* ------------------------------------------------------------------ */
/* Questions that unlock extra national sources                        */
/* ------------------------------------------------------------------ */

export const QUESTIONS = [
  { key: 'retirement', label: 'Had a 401(k), 403(b) or pension at an old job' },
  { key: 'investing', label: 'Owned stocks, funds or a brokerage account' },
  { key: 'bonds', label: 'Got paper savings bonds as a gift (thanks, Grandma)' },
  { key: 'fha', label: 'Had an FHA mortgage, or your parents did' },
  { key: 'military', label: 'Served in the military, or someone in the family did' },
  { key: 'bankruptcy', label: 'Was owed money by a person or company that went bankrupt' },
  { key: 'tribal', label: 'Am a Native American or Alaska Native trust account beneficiary' },
];

export const FAMILY_MODES = [
  { key: 'me', label: 'Just me' },
  { key: 'living', label: 'A parent or grandparent' },
  { key: 'deceased', label: 'Someone who died' },
];

/* ------------------------------------------------------------------ */
/* National sources                                                    */
/* when: 'everyone' | a QUESTIONS key | 'deceased'                     */
/* group: where it sits on the receipt                                 */
/* ------------------------------------------------------------------ */

export const MISSING_MONEY_ID = 'missingmoney';

export const NATIONAL = [
  {
    id: MISSING_MONEY_ID,
    group: 'state',
    when: 'everyone',
    title: 'MissingMoney.com',
    org: 'The state treasurers’ official multi-state search, endorsed by NAUPA',
    what: 'Dormant bank accounts, uncashed paychecks, refunds, deposits, insurance payouts and stock that businesses turned over to states. One search covers every state plus DC, except Hawaii.',
    who: 'Everyone. MissingMoney says 1 in 7 people have something waiting.',
    mins: 3,
    url: 'https://missingmoney.com/',
    linkLabel: 'Search MissingMoney',
    tip: 'Start with just your last name, then add a first name if the list is huge. Old addresses in the results are how you spot yours. MissingMoney’s own advice is to also try previous names, common misspellings, and relatives’ names if you might be their heir.',
    source: MM_INDEX,
    note: 'MissingMoney blocks most automated checks. Its state map loaded normally in a browser in September 2026 and showed every state and DC as searchable except Hawaii.',
    checked: CHECKED,
  },
  {
    id: 'irs',
    group: 'federal',
    when: 'everyone',
    title: 'IRS refunds',
    org: 'Internal Revenue Service',
    what: 'Refunds that never reached you, plus refunds you never claimed because you didn’t file. You have 3 years to claim a refund.',
    who: 'Anyone who had tax withheld from a paycheck, especially if you moved or skipped filing a year when you didn’t earn much.',
    mins: 2,
    url: 'https://www.irs.gov/refunds',
    linkLabel: 'Open IRS refunds (Where’s My Refund?)',
    tip: 'Where’s My Refund? only tracks returns you actually filed. For a year you skipped, the only way to get that money is to file the return before the 3-year window closes.',
    source: 'https://www.irs.gov/refunds/about-refunds',
    checked: CHECKED,
  },
  {
    id: 'fdic',
    group: 'federal',
    when: 'everyone',
    title: 'FDIC failed-bank funds',
    org: 'Federal Deposit Insurance Corporation',
    what: 'Money from banks that failed: unclaimed insured deposits, plus dividends paid out on claims against the bank.',
    who: 'Anyone who has had a bank account. Banks fail more often than people remember, and your old one might have.',
    mins: 1,
    url: 'https://closedbanks.fdic.gov/funds/',
    linkLabel: 'Search FDIC unclaimed funds',
    tip: 'Search by name. You can narrow it by the failed bank’s name, city or state.',
    source: 'https://closedbanks.fdic.gov/funds/',
    checked: CHECKED,
  },
  {
    id: 'ncua',
    group: 'federal',
    when: 'everyone',
    title: 'NCUA closed credit unions',
    org: 'National Credit Union Administration',
    what: 'Accounts from federally insured credit unions that were liquidated. Claims within 18 months get paid in full. After that, payment may be partial.',
    who: 'Anyone who has ever been a credit union member.',
    mins: 1,
    url: 'https://ncua.gov/support-services/conservatorships-liquidations/unclaimed-deposits',
    linkLabel: 'Check NCUA’s list',
    tip: 'The list shows last names and first initials. If you see a match, NCUA’s member verification form is the next step.',
    source: 'https://ncua.gov/support-services/conservatorships-liquidations/unclaimed-deposits',
    checked: CHECKED,
  },
  {
    id: 'wow',
    group: 'federal',
    when: 'everyone',
    title: 'Workers Owed Wages',
    org: 'U.S. Department of Labor, Wage and Hour Division',
    what: 'Back pay the Labor Department recovered from employers who broke wage laws, waiting for workers it couldn’t find. After 3 years it goes to the U.S. Treasury.',
    who: 'Anyone who has worked a job. Hourly, restaurant, retail and warehouse jobs especially.',
    mins: 1,
    url: 'https://webapps.dol.gov/wow/',
    linkLabel: 'Search Workers Owed Wages',
    tip: 'Search your name. If you get a hit, the page tells you how to claim it before it goes to the Treasury.',
    source: 'https://webapps.dol.gov/wow/',
    checked: CHECKED,
  },
  {
    id: 'ftc',
    group: 'federal',
    when: 'everyone',
    title: 'FTC refund programs',
    org: 'Federal Trade Commission',
    what: 'Refunds from FTC cases against companies. The active list changes every month. Amazon refunds were on it in September 2026.',
    who: 'Anyone who buys things online. So, you.',
    mins: 2,
    url: 'https://www.ftc.gov/enforcement/refunds',
    linkLabel: 'See active FTC refunds',
    tip: 'Skim the list for companies you’ve paid. The FTC says it will never make you pay or transfer money to get a refund.',
    source: 'https://www.ftc.gov/enforcement/refunds',
    checked: CHECKED,
  },
  {
    id: 'cfpb',
    group: 'federal',
    when: 'everyone',
    title: 'CFPB payments to harmed consumers',
    org: 'Consumer Financial Protection Bureau',
    what: 'Money from cases against banks, lenders, debt collectors and other financial companies. Some is paid by the company, some from the CFPB’s victims relief fund.',
    who: 'Anyone with a bank account, credit card, car loan, student loan or mortgage.',
    mins: 2,
    url: 'https://www.consumerfinance.gov/enforcement/payments-harmed-consumers/',
    linkLabel: 'Browse CFPB payments',
    tip: 'Open “payments by case” and look for any company you’ve done business with.',
    source: 'https://www.consumerfinance.gov/enforcement/payments-harmed-consumers/',
    checked: CHECKED,
  },
  {
    id: 'dol-lost-found',
    group: 'retirement',
    when: 'retirement',
    title: 'Retirement Savings Lost and Found',
    org: 'U.S. Department of Labor (EBSA)',
    what: 'A federal database, created by the SECURE 2.0 Act, of retirement plans that may still owe you benefits.',
    who: 'Anyone who had a 401(k), 403(b) or pension at a past job.',
    mins: 8,
    url: 'https://lostandfound.dol.gov/',
    linkLabel: 'Open Lost and Found',
    tip: 'You verify your identity through Login.gov first, which is why this one takes longer. The Labor Department says it will never call, text or email you asking for your password.',
    source: 'https://lostandfound.dol.gov/',
    checked: CHECKED,
  },
  {
    id: 'pbgc',
    group: 'retirement',
    when: 'retirement',
    title: 'PBGC unclaimed pensions',
    org: 'Pension Benefit Guaranty Corporation',
    what: 'Pension money from plans that ended while the plan couldn’t find you. Your old employer may have handed it to PBGC for safekeeping.',
    who: 'Anyone who worked somewhere with a pension, especially if the company closed, merged or went under.',
    mins: 1,
    url: 'https://www.pbgc.gov/workers-retirees/find-unclaimed-retirement-benefits/search-unclaimed',
    linkLabel: 'Search PBGC',
    tip: 'You need your last name and the last 4 digits of your Social Security number. PBGC updates the list every quarter.',
    source: 'https://www.pbgc.gov/workers-retirees/find-unclaimed-retirement-benefits/search-unclaimed',
    checked: CHECKED,
  },
  {
    id: 'nrurb',
    group: 'retirement',
    when: 'retirement',
    title: 'National Registry of Unclaimed Retirement Benefits',
    org: 'Private registry, free to search',
    what: 'Retirement plan balances that employers registered after losing track of the account holder.',
    who: 'Anyone with an old workplace retirement account.',
    mins: 1,
    url: 'https://www.unclaimedretirementbenefits.com/',
    linkLabel: 'Search the registry',
    tip: 'It isn’t a government site, but PBGC and New York’s comptroller both send people here. Check that the address bar says unclaimedretirementbenefits.com before you type anything.',
    source: 'https://www.pbgc.gov/workers-retirees/find-unclaimed-retirement-benefits/other-resources',
    note: 'The registry blocks automated checks. It is listed on PBGC’s external resources page and the New York State Comptroller’s “other places to search” page, both fetched September 2026.',
    checked: CHECKED,
  },
  {
    id: 'sec',
    group: 'federal',
    when: 'investing',
    title: 'SEC distributions to harmed investors',
    org: 'U.S. Securities and Exchange Commission',
    what: 'Money collected in SEC enforcement cases and paid back to investors who got hurt.',
    who: 'Anyone who has owned stocks or funds, or had a brokerage account.',
    mins: 2,
    url: 'https://www.sec.gov/enforcement-litigation/distributions-harmed-investors',
    linkLabel: 'See SEC distributions',
    tip: 'Look for the company or fund you owned. Some payouts run through a court-appointed fund administrator, and the case page names it.',
    source: 'https://www.sec.gov/enforcement-litigation/distributions-harmed-investors',
    note: 'sec.gov rate-limits scripted requests. The page loaded through a regular fetch and USA.gov links to it.',
    checked: CHECKED,
  },
  {
    id: 'bonds',
    group: 'federal',
    when: 'bonds',
    title: 'Old paper savings bonds',
    org: 'TreasuryDirect (U.S. Treasury)',
    what: 'Paper savings bonds that got lost, destroyed or never cashed. Treasury Hunt, the old lookup tool, shut down on September 30, 2025, so now you file a claim instead.',
    who: 'Anyone who got savings bonds for birthdays, graduations or from grandparents.',
    mins: 5,
    url: 'https://www.treasurydirect.gov/savings-bonds/manage-bonds/lost-stolen-destroyed-ee-or-i-bonds/',
    linkLabel: 'Claim a lost bond',
    tip: 'The claim form is FS Form 1048, and you sign it in front of a notary or certifying individual. Ask family whether anyone kept copies or a list of the bonds.',
    source: 'https://www.treasurydirect.gov/savings-bonds/treasury-hunt/',
    checked: CHECKED,
  },
  {
    id: 'hud',
    group: 'federal',
    when: 'fha',
    title: 'HUD FHA refunds',
    org: 'U.S. Department of Housing and Urban Development',
    what: 'Refunds of FHA mortgage insurance premiums, and sometimes a share of the insurance fund’s earnings.',
    who: 'Anyone who had an FHA-insured mortgage. Ask your parents about this one.',
    mins: 1,
    url: 'https://entp.hud.gov/dsrs/refunds/',
    linkLabel: 'Search HUD refunds',
    tip: 'Search by last name or FHA case number. If your name shows up, HUD says to call 1-800-697-6967.',
    source: 'https://entp.hud.gov/dsrs/refunds/',
    checked: CHECKED,
  },
  {
    id: 'va',
    group: 'federal',
    when: 'military',
    title: 'VA unclaimed life insurance',
    org: 'U.S. Department of Veterans Affairs',
    what: 'Death awards, dividend checks and premium refunds from older VA life insurance programs that came back undeliverable. Some have sat for years.',
    who: 'Veterans and their families, especially if a veteran in the family has died.',
    mins: 1,
    url: 'https://insurance.va.gov/UnclaimedFunds/Search',
    linkLabel: 'Search VA unclaimed funds',
    tip: 'Search the original policyholder’s last name. SGLI and VGLI policies from 1965 on aren’t in this database.',
    source: 'https://insurance.va.gov/UnclaimedFunds/Search',
    checked: CHECKED,
  },
  {
    id: 'courts',
    group: 'federal',
    when: 'bankruptcy',
    title: 'Bankruptcy court unclaimed funds',
    org: 'U.S. Courts',
    what: 'Money bankruptcy courts are holding for creditors who never received or cashed their payment.',
    who: 'Anyone owed money by a person or company that filed for bankruptcy: an old employer, a landlord, a store that owed you a refund.',
    mins: 2,
    url: 'https://ucf.uscourts.gov/',
    linkLabel: 'Search the Unclaimed Funds Locator',
    tip: 'Put your name in the creditor field. One search covers most bankruptcy courts in the country.',
    source: 'https://www.uscourts.gov/court-programs/bankruptcy/unclaimed-funds-bankruptcy',
    checked: CHECKED,
  },
  {
    id: 'doi',
    group: 'federal',
    when: 'tribal',
    title: 'Individual Indian Money accounts',
    org: 'U.S. Department of the Interior, Bureau of Trust Funds Administration',
    what: 'Unclaimed Individual Indian Money (IIM) accounts. Interior says tens of thousands of beneficiaries haven’t claimed theirs.',
    who: 'Native American and Alaska Native trust beneficiaries, and their heirs.',
    mins: 2,
    url: 'https://www.doi.gov/ost/search-unclaimed-accounts',
    linkLabel: 'Search unclaimed IIM accounts',
    tip: 'Search by name, Tribe or both. Last name alone, or “last name, first name”, works best.',
    source: 'https://www.doi.gov/ost/search-unclaimed-accounts',
    checked: CHECKED,
  },
  {
    id: 'naic',
    group: 'family',
    when: 'deceased',
    title: 'NAIC Life Insurance Policy Locator',
    org: 'National Association of Insurance Commissioners',
    what: 'One free request that asks participating insurers to check for life insurance policies and annuities held by someone who died. NAIC says it has connected people with more than $10 billion in benefits.',
    who: 'Beneficiaries, executors and legal representatives of someone who died.',
    mins: 10,
    url: 'https://eapps.naic.org/life-policy-locator/',
    linkLabel: 'Start a locator request',
    tip: 'You’ll need their Social Security number, legal name, date of birth and date of death. Insurers contact you only if they find something, and NAIC says it can take 90 business days or more.',
    source: 'https://content.naic.org/article/naic-life-insurance-tool-helps-connect-consumers-more-10-billion-unclaimed-benefits',
    note: 'The locator blocks automated checks. Confirmed through NAIC’s own articles (fetched September 2026) and state insurance department pages that link to it.',
    checked: CHECKED,
  },
  {
    id: 'irs-1310',
    group: 'family',
    when: 'deceased',
    title: 'A tax refund owed to someone who died',
    org: 'Internal Revenue Service',
    what: 'If the person who died was owed a federal refund, someone can still claim it. Form 1310 is the statement you file to do that.',
    who: 'A surviving spouse, executor, or the person handling their affairs.',
    mins: 5,
    url: 'https://www.irs.gov/forms-pubs/about-form-1310',
    linkLabel: 'About Form 1310',
    tip: 'The IRS page on final tax returns for a deceased person explains who files what. Read it before you fill anything out.',
    source: 'https://www.irs.gov/individuals/file-the-final-income-tax-returns-of-a-deceased-person',
    checked: CHECKED,
  },
];

export const NATIONAL_BY_ID = Object.fromEntries(NATIONAL.map((n) => [n.id, n]));

// When checking for someone who died, these conditional sources always apply too.
export const DECEASED_ALSO = ['va', 'bonds'];

export const GROUPS = [
  { key: 'state', label: 'State money' },
  { key: 'federal', label: 'Federal money' },
  { key: 'retirement', label: 'Old retirement accounts' },
  { key: 'family', label: 'For someone who died' },
];

/* ------------------------------------------------------------------ */
/* Finder fee caps. Only states whose own pages we read.               */
/* ------------------------------------------------------------------ */

export const FEE_CAPS = [
  { state: 'Tennessee', cap: '10%, or $50 if that’s more', source: 'https://treasury.tn.gov/Unclaimed-Property/About-Unclaimed-Property/Third-Party-Locators', checked: CHECKED },
  { state: 'Vermont', cap: '10%', source: 'https://www.vermonttreasurer.gov/content/unclaimed-property/heir-finders', checked: CHECKED },
  { state: 'Wisconsin', cap: '10%', source: 'https://www.revenue.wi.gov/Pages/FAQS/ucp-heir-finders.aspx', checked: CHECKED },
  { state: 'New York', cap: '15%', source: 'https://www.osc.ny.gov/unclaimed-funds/resources/location-service-providers', checked: CHECKED },
  { state: 'Arizona', cap: '30%', source: 'https://azdor.gov/unclaimed-property/owners-file-claim/heir-finder', checked: CHECKED },
  { state: 'Florida', cap: '30%', source: 'https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0700-0799/0717/Sections/0717.135.html', checked: CHECKED },
  { state: 'Wyoming', cap: 'No cap', source: 'https://statetreasurer.wyo.gov/asset-finders/', checked: CHECKED },
];

/* ------------------------------------------------------------------ */
/* Official guidance used in the family and scam sections              */
/* ------------------------------------------------------------------ */

export const GUIDANCE = {
  usaGov: { label: 'USA.gov: unclaimed money from the government', url: 'https://www.usa.gov/unclaimed-money', checked: CHECKED },
  nyEstates: { label: 'NY Comptroller: claims for deceased owners and estates', url: 'https://www.osc.ny.gov/unclaimed-funds/claimants/claims-deceased-owners-and-estates', checked: CHECKED },
  irsFinal: { label: 'IRS: final tax returns of a deceased person', url: 'https://www.irs.gov/individuals/file-the-final-income-tax-returns-of-a-deceased-person', checked: CHECKED },
  bondForms: { label: 'TreasuryDirect: savings bond forms (including ones for estates)', url: 'https://www.treasurydirect.gov/savings-bonds/forms/', checked: CHECKED },
  fdicFraud: { label: 'FDIC: how to find a long lost bank account', url: 'https://www.fdic.gov/consumer-resource-center/2020-12/how-find-long-lost-bank-account-or-safe-deposit-box', checked: CHECKED },
  tnLocators: { label: 'Tennessee Treasury: third-party locators', url: 'https://treasury.tn.gov/Unclaimed-Property/About-Unclaimed-Property/Third-Party-Locators', checked: CHECKED },
  azFinders: { label: 'Arizona DOR: heir finders', url: 'https://azdor.gov/unclaimed-property/owners-file-claim/heir-finder', checked: CHECKED },
  ftcRefunds: { label: 'FTC refund programs', url: 'https://www.ftc.gov/enforcement/refunds', checked: CHECKED },
  reportFraud: { label: 'ReportFraud.ftc.gov', url: 'https://reportfraud.ftc.gov/', checked: CHECKED },
  naupaDirectory: { label: 'NAUPA state directory', url: NAUPA_DIR, checked: CHECKED },
  mmIndex: { label: 'MissingMoney state map', url: MM_INDEX, checked: CHECKED },
  upDay: { label: 'NAUPA: Unclaimed Property Day is February 1', url: 'https://unclaimed.org/unclaimed-property-day/', checked: CHECKED },
  newDaily: { label: 'MissingMoney: new properties are added daily', url: 'https://missingmoney.com/', checked: CHECKED },
};
