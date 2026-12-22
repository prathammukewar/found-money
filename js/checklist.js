// Pure logic: no DOM, no storage. The tests import this file directly.
import {
  STATES,
  STATE_BY_CODE,
  NATIONAL,
  NATIONAL_BY_ID,
  MISSING_MONEY_ID,
  DECEASED_ALSO,
  GROUPS,
  QUESTIONS,
  FAMILY_MODES,
} from './data.js';

const GROUP_ORDER = GROUPS.map((g) => g.key);
const QUESTION_KEYS = new Set(QUESTIONS.map((q) => q.key));
const FAMILY_KEYS = new Set(FAMILY_MODES.map((f) => f.key));

/** Unique, valid state codes, in alphabetical order by state name. */
export function normalizeStates(codes) {
  const set = new Set();
  for (const c of Array.isArray(codes) ? codes : []) {
    const code = String(c || '').trim().toUpperCase();
    if (STATE_BY_CODE[code]) set.add(code);
  }
  return STATES.filter((s) => set.has(s.code)).map((s) => s.code);
}

/** Trimmed, de-duplicated (case-insensitive) names. Max 8, 60 chars each. */
export function normalizeNames(names) {
  const out = [];
  const seen = new Set();
  for (const n of Array.isArray(names) ? names : []) {
    const clean = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 8) break;
  }
  return out;
}

export function normalizeFamily(mode) {
  return FAMILY_KEYS.has(mode) ? mode : 'me';
}

export function normalizeAnswers(answers) {
  const out = {};
  if (answers && typeof answers === 'object') {
    for (const k of Object.keys(answers)) if (QUESTION_KEYS.has(k) && answers[k] === true) out[k] = true;
  }
  return out;
}

function stateItem(s) {
  const hostLine = s.host ? ` The search itself opens on ${s.host}, which this official page links to.` : '';
  const tip = s.tip
    ? s.tip + hostLine
    : `MissingMoney already searches ${s.name}. If it turns up a hit, this is the site that handles the claim.${hostLine}`;
  return {
    id: `state-${s.code}`,
    kind: 'state',
    group: 'state',
    code: s.code,
    title: s.name,
    org: s.agency,
    what: `Money that businesses turned over to ${s.name} after losing track of the owner.`,
    who: `Anyone who has lived, worked or banked in ${s.name}. States file money under your last known address.`,
    mins: s.onMissingMoney ? 1 : 3,
    url: s.url,
    linkLabel: `Open ${s.name}’s official site`,
    tip,
    onMissingMoney: s.onMissingMoney,
    mustDo: !s.onMissingMoney,
    source: s.source,
    note: s.note,
    checked: s.checked,
  };
}

function nationalApplies(item, answers, family) {
  if (item.when === 'everyone') return true;
  if (item.when === 'deceased') return family === 'deceased';
  if (answers[item.when]) return true;
  if (family === 'deceased' && DECEASED_ALSO.includes(item.id)) return true;
  return false;
}

/**
 * Build the personal checklist.
 * Order: MissingMoney, states it can't search, the rest of the states, then
 * federal, retirement and family sources.
 */
export function buildChecklist({ states = [], answers = {}, family = 'me' } = {}) {
  const codes = normalizeStates(states);
  const ans = normalizeAnswers(answers);
  const fam = normalizeFamily(family);

  const covered = codes.filter((c) => STATE_BY_CODE[c].onMissingMoney);
  const uncovered = codes.filter((c) => !STATE_BY_CODE[c].onMissingMoney);

  const items = [];
  const seen = new Set();
  const push = (item) => {
    if (seen.has(item.id)) return;
    seen.add(item.id);
    items.push(item);
  };

  const mm = NATIONAL_BY_ID[MISSING_MONEY_ID];
  push({ ...mm, kind: 'national', covers: covered, misses: uncovered });
  for (const c of uncovered) push(stateItem(STATE_BY_CODE[c]));
  for (const c of covered) push(stateItem(STATE_BY_CODE[c]));

  const national = NATIONAL.filter((n) => n.id !== MISSING_MONEY_ID && nationalApplies(n, ans, fam));
  national.sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
  for (const n of national) push({ ...n, kind: 'national' });

  return items;
}

/** Which of the picked states MissingMoney covers and which it doesn't. */
export function missingMoneyCoverage(states) {
  const codes = normalizeStates(states);
  return {
    covered: codes.filter((c) => STATE_BY_CODE[c].onMissingMoney),
    missed: codes.filter((c) => !STATE_BY_CODE[c].onMissingMoney),
  };
}

export function totalMinutes(items) {
  return items.reduce((sum, i) => sum + (Number.isFinite(i.mins) ? i.mins : 0), 0);
}

/* ------------------------------------------------------------------ */
/* Money                                                               */
/* ------------------------------------------------------------------ */

const MAX_CENTS = 100_000_000_00; // $100 million. Anything above is a typo.

/** "$1,234.56" -> 123456. Returns null for empty, negative or junk input. */
export function parseMoney(input) {
  if (typeof input === 'number') {
    if (!Number.isFinite(input) || input < 0) return null;
    const c = Math.round(input * 100);
    return c <= MAX_CENTS ? c : null;
  }
  const raw = String(input ?? '').trim();
  if (!raw) return null;
  const cleaned = raw.replace(/^\$/, '').replace(/,/g, '').replace(/\s+/g, '');
  if (!/^\d*(\.\d{0,2})?$/.test(cleaned) || cleaned === '' || cleaned === '.') return null;
  const [whole, frac = ''] = cleaned.split('.');
  const cents = Number(whole || '0') * 100 + Number((frac + '00').slice(0, 2));
  if (!Number.isFinite(cents) || cents > MAX_CENTS) return null;
  return cents;
}

/** 123456 -> "$1,234.56". With { short: true }, drops ".00". */
export function formatMoney(cents, { short = false } = {}) {
  const c = Number.isFinite(cents) && cents > 0 ? Math.round(cents) : 0;
  const dollars = Math.floor(c / 100);
  const rem = c % 100;
  const whole = '$' + dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (short && rem === 0) return whole;
  return `${whole}.${String(rem).padStart(2, '0')}`;
}

/** Sum of logged amounts, counting only items that are on the current list. */
export function totalFound(items, found) {
  if (!found || typeof found !== 'object') return 0;
  let sum = 0;
  for (const item of items) {
    const v = found[item.id];
    if (Number.isInteger(v) && v > 0) sum += v;
  }
  return sum;
}

export function progress(items, done) {
  const d = done && typeof done === 'object' ? done : {};
  const count = items.filter((i) => d[i.id] === true).length;
  return { done: count, total: items.length, pct: items.length ? Math.round((count / items.length) * 100) : 0 };
}

/* ------------------------------------------------------------------ */
/* Share text. Never includes names or states.                         */
/* ------------------------------------------------------------------ */

export function shareText(totalCents, placesChecked, siteUrl) {
  if (totalCents > 0) {
    return `I just found ${formatMoney(totalCents, { short: true })} sitting in official state and federal databases. Checking cost $0. Check yours: ${siteUrl}`;
  }
  const n = Math.max(0, placesChecked | 0);
  if (n === 0) {
    return `1 in 7 people have unclaimed money sitting with a state. This free checklist has the official places to look, and it takes about 20 minutes: ${siteUrl}`;
  }
  const places = n === 1 ? '1 official place' : `${n} official places`;
  return `I just checked ${places} for unclaimed money with my name on it. 1 in 7 people have some, and checking is free. Takes about 20 minutes: ${siteUrl}`;
}

/** States named in a link like #ohio, #OH or #new-york,pa. Anything else is ignored, so #share still works. */
export function statesFromHash(hash) {
  let text;
  try {
    text = decodeURIComponent(String(hash || '').replace(/^#/, ''));
  } catch {
    return [];
  }
  const slug = (t) => t.trim().toLowerCase().replace(/[\s_]+/g, '-');
  const codes = text.split(',').map(slug).filter(Boolean).map((t) => STATES.find((s) => s.code.toLowerCase() === t || slug(s.name) === t));
  return codes.every(Boolean) ? normalizeStates(codes.map((s) => s.code)) : [];
}

export function parentsText(siteUrl) {
  return `Can you do something for me? Spend 20 minutes on this. 1 in 7 people have unclaimed money sitting with a state: old paychecks, deposits, insurance, savings bonds. Checking the official sites is free, and this builds you the list: ${siteUrl}`;
}
