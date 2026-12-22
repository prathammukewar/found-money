// Run with: node test/test.mjs   (no dependencies)
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STATES,
  STATE_BY_CODE,
  NATIONAL,
  QUESTIONS,
  FEE_CAPS,
  STATS,
  GUIDANCE,
  CHECKED,
  MISSING_MONEY_ID,
} from '../js/data.js';
import {
  buildChecklist,
  missingMoneyCoverage,
  normalizeStates,
  normalizeNames,
  parseMoney,
  formatMoney,
  totalFound,
  totalMinutes,
  progress,
  shareText,
  statesFromHash,
  parentsText,
} from '../js/checklist.js';
import { buildIcs, foldLine, nextReminderDate, escapeText } from '../js/ics.js';
import { sanitize } from '../js/store.js';
import * as config from '../js/config.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ok  ${name}`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${name}\n       ${e.message.split('\n').join('\n       ')}`);
  }
}

const everyoneIds = NATIONAL.filter((n) => n.when === 'everyone').map((n) => n.id);
const ids = (list) => list.map((i) => i.id);

/* ------------------------------------------------------------------ */
console.log('\nData integrity');

const EXPECTED = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');

test('all 50 states plus DC are present, once each', () => {
  assert.equal(STATES.length, 51);
  assert.deepEqual([...STATES.map((s) => s.code)].sort(), [...EXPECTED].sort());
  assert.equal(new Set(STATES.map((s) => s.name)).size, 51);
});

test('every state has an https url, https source, agency and checked date', () => {
  for (const s of STATES) {
    assert.match(s.url, /^https:\/\//, `${s.code} url`);
    assert.match(s.source, /^https:\/\//, `${s.code} source`);
    assert.ok(s.agency && s.agency.length > 3, `${s.code} agency`);
    assert.equal(s.checked, '2026-09', `${s.code} checked`);
    assert.equal(typeof s.onMissingMoney, 'boolean', `${s.code} onMissingMoney`);
  }
});

test('Hawaii is the only jurisdiction MissingMoney cannot search', () => {
  assert.deepEqual(STATES.filter((s) => !s.onMissingMoney).map((s) => s.code), ['HI']);
});

test('every national item has the required fields, https links and checked date', () => {
  const whens = new Set(['everyone', 'deceased', ...QUESTIONS.map((q) => q.key)]);
  for (const n of NATIONAL) {
    for (const k of ['id', 'group', 'title', 'org', 'what', 'who', 'url', 'linkLabel', 'tip', 'source']) {
      assert.ok(typeof n[k] === 'string' && n[k].length > 1, `${n.id}.${k}`);
    }
    assert.match(n.url, /^https:\/\//, `${n.id} url`);
    assert.match(n.source, /^https:\/\//, `${n.id} source`);
    assert.equal(n.checked, '2026-09', `${n.id} checked`);
    assert.ok(Number.isInteger(n.mins) && n.mins > 0, `${n.id} mins`);
    assert.ok(whens.has(n.when), `${n.id} when=${n.when}`);
  }
});

test('every question unlocks at least one source', () => {
  for (const q of QUESTIONS) assert.ok(NATIONAL.some((n) => n.when === q.key), q.key);
});

test('no duplicate ids anywhere', () => {
  const all = [...NATIONAL.map((n) => n.id), ...STATES.map((s) => `state-${s.code}`)];
  assert.equal(new Set(all).size, all.length);
  assert.equal(new Set(QUESTIONS.map((q) => q.key)).size, QUESTIONS.length);
});

test('stats, fee caps and guidance links are https and dated', () => {
  for (const s of Object.values(STATS)) {
    assert.match(s.source, /^https:\/\//);
    assert.equal(s.checked, CHECKED);
  }
  for (const c of FEE_CAPS) {
    assert.match(c.source, /^https:\/\//);
    assert.equal(c.checked, CHECKED);
  }
  for (const g of Object.values(GUIDANCE)) {
    assert.match(g.url, /^https:\/\//);
    assert.equal(g.checked, CHECKED);
  }
});

test('no paid finder or lead-gen domains in the data', () => {
  const text = readFileSync(join(root, 'js/data.js'), 'utf8');
  for (const bad of ['unclaimedmoneyguy', 'claimowedmoney', 'themissingmint', 'unclaimed.money', 'recordinglaw', 'elayne.com']) {
    assert.ok(!text.includes(bad), bad);
  }
});

/* ------------------------------------------------------------------ */
console.log('\nChecklist building');

test('no states: MissingMoney plus the everyone items, nothing else', () => {
  const list = buildChecklist({});
  assert.deepEqual(ids(list), [MISSING_MONEY_ID, ...everyoneIds.filter((i) => i !== MISSING_MONEY_ID)]);
});

test('states are added once each, invalid codes dropped', () => {
  const list = buildChecklist({ states: ['ca', 'CA', 'TX', 'ZZ', '', null, 'tx'] });
  const stateIds = ids(list).filter((i) => i.startsWith('state-'));
  assert.deepEqual(stateIds, ['state-CA', 'state-TX']);
  assert.equal(new Set(ids(list)).size, list.length);
});

test('MissingMoney comes first, then states it misses, then covered states', () => {
  const list = buildChecklist({ states: ['TX', 'HI', 'AL'] });
  assert.deepEqual(ids(list).slice(0, 4), [MISSING_MONEY_ID, 'state-HI', 'state-AL', 'state-TX']);
  const hi = list.find((i) => i.id === 'state-HI');
  assert.equal(hi.mustDo, true);
  assert.equal(list.find((i) => i.id === 'state-TX').mustDo, false);
});

test('MissingMoney coverage lists covered and missed states', () => {
  const mm = buildChecklist({ states: ['HI', 'NY', 'CA'] })[0];
  assert.deepEqual(mm.covers, ['CA', 'NY']);
  assert.deepEqual(mm.misses, ['HI']);
  assert.deepEqual(missingMoneyCoverage(['HI']), { covered: [], missed: ['HI'] });
  assert.deepEqual(missingMoneyCoverage(['WY', 'DC']), { covered: ['DC', 'WY'], missed: [] });
});

test('state tips mention the vendor host when the search lives off the .gov page', () => {
  const ga = buildChecklist({ states: ['GA'] }).find((i) => i.id === 'state-GA');
  assert.ok(ga.tip.includes('gaclaims.unclaimedproperty.com'));
  const hi = buildChecklist({ states: ['HI'] }).find((i) => i.id === 'state-HI');
  assert.ok(/only way/.test(hi.tip));
});

test('answers unlock only their sources', () => {
  const base = ids(buildChecklist({}));
  const withRet = ids(buildChecklist({ answers: { retirement: true } }));
  const added = withRet.filter((i) => !base.includes(i));
  assert.deepEqual(added.sort(), ['dol-lost-found', 'nrurb', 'pbgc']);
  const junk = ids(buildChecklist({ answers: { retirement: 'yes', nonsense: true } }));
  assert.deepEqual(junk, base);
});

test('every answer at once still has no duplicates', () => {
  const answers = Object.fromEntries(QUESTIONS.map((q) => [q.key, true]));
  const list = buildChecklist({ states: EXPECTED, answers, family: 'deceased' });
  assert.equal(new Set(ids(list)).size, list.length);
  assert.equal(list.length, 1 + 51 + NATIONAL.length - 1);
});

test('family mode "deceased" adds NAIC, IRS 1310, VA and savings bonds', () => {
  const list = ids(buildChecklist({ family: 'deceased' }));
  for (const id of ['naic', 'irs-1310', 'va', 'bonds']) assert.ok(list.includes(id), id);
  const living = ids(buildChecklist({ family: 'living' }));
  assert.ok(!living.includes('naic'));
  assert.ok(!living.includes('irs-1310'));
});

test('unknown family mode falls back to "me"', () => {
  assert.deepEqual(ids(buildChecklist({ family: 'aliens' })), ids(buildChecklist({})));
});

test('groups come out in receipt order', () => {
  const answers = Object.fromEntries(QUESTIONS.map((q) => [q.key, true]));
  const order = ['state', 'federal', 'retirement', 'family'];
  const groups = buildChecklist({ states: ['CA'], answers, family: 'deceased' }).map((i) => order.indexOf(i.group));
  assert.deepEqual(groups, [...groups].sort((a, b) => a - b));
});

test('minutes add up', () => {
  const list = buildChecklist({ states: ['CA', 'HI'] });
  assert.equal(totalMinutes(list), list.reduce((s, i) => s + i.mins, 0));
  assert.equal(list.find((i) => i.id === 'state-HI').mins, 3);
});

test('normalizers', () => {
  assert.deepEqual(normalizeStates(['wy', 'AL', 'al']), ['AL', 'WY']);
  assert.deepEqual(normalizeNames([' Ana  Ruiz ', 'ana ruiz', '', 'Ana R.']), ['Ana Ruiz', 'Ana R.']);
  assert.equal(normalizeNames(Array.from({ length: 12 }, (_, i) => `N${i}`)).length, 8);
});

/* ------------------------------------------------------------------ */
console.log('\nMoney math');

test('parseMoney accepts normal dollar input', () => {
  assert.equal(parseMoney('$1,234.56'), 123456);
  assert.equal(parseMoney('12'), 1200);
  assert.equal(parseMoney('0.5'), 50);
  assert.equal(parseMoney('.99'), 99);
  assert.equal(parseMoney(' 300 '), 30000);
  assert.equal(parseMoney('0'), 0);
  assert.equal(parseMoney(19.99), 1999);
});

test('parseMoney rejects junk', () => {
  for (const bad of ['', 'abc', '-5', '1.234', '1.2.3', '$', '.', '1e5', '999999999999', null, undefined, -3, NaN]) {
    assert.equal(parseMoney(bad), null, String(bad));
  }
});

test('formatMoney', () => {
  assert.equal(formatMoney(0), '$0.00');
  assert.equal(formatMoney(5), '$0.05');
  assert.equal(formatMoney(123456), '$1,234.56');
  assert.equal(formatMoney(30000, { short: true }), '$300');
  assert.equal(formatMoney(30050, { short: true }), '$300.50');
  assert.equal(formatMoney(123456789), '$1,234,567.89');
  assert.equal(formatMoney(-50), '$0.00');
});

test('totalFound sums cents for items on the list only', () => {
  const list = buildChecklist({ states: ['CA'] });
  const found = { 'state-CA': 30000, irs: 4250, 'state-TX': 99999, fdic: -5, ncua: 1.5 };
  assert.equal(totalFound(list, found), 34250);
  assert.equal(totalFound(list, null), 0);
});

test('adding up many small amounts has no float drift', () => {
  const list = buildChecklist({ states: EXPECTED });
  const found = {};
  for (const i of list) found[i.id] = parseMoney('0.10');
  assert.equal(totalFound(list, found), list.length * 10);
  assert.equal(formatMoney(totalFound(list, found)), `$${(list.length * 10 / 100).toFixed(2)}`);
});

test('progress counts only true, on-list items', () => {
  const list = buildChecklist({ states: ['CA'] });
  const p = progress(list, { 'state-CA': true, irs: true, 'state-TX': true, fdic: 'yes' });
  assert.equal(p.done, 2);
  assert.equal(p.total, list.length);
  assert.equal(progress([], {}).pct, 0);
});

test('share text before anything is ticked does not say 0 places', () => {
  const t0 = shareText(0, 0, 'https://x.test/');
  assert.ok(!/\b0\b/.test(t0), t0);
  assert.ok(t0.endsWith('https://x.test/'));
});

test('a link can start the list with states picked', () => {
  assert.deepEqual(statesFromHash('#ohio'), ['OH']);
  assert.deepEqual(statesFromHash('#OH'), ['OH']);
  assert.deepEqual(statesFromHash('#new-york,pa').sort(), ['NY', 'PA']);
  assert.deepEqual(statesFromHash('#New%20York'), ['NY']);
  for (const s of STATES) assert.deepEqual(statesFromHash(`#${s.name}`), [s.code], s.name);
  for (const h of ['', '#', '#builder', '#share', '#scams', '#states', '#family', '#main', '#ohio,share', '#%E0%A4%A']) assert.deepEqual(statesFromHash(h), [], h);
});

test('share text never includes names or states', () => {
  const t1 = shareText(31240, 9, 'https://x.test/');
  assert.ok(t1.includes('$312.40'));
  const t2 = shareText(0, 9, 'https://x.test/');
  assert.ok(t2.includes('9 official places'));
  for (const s of STATES) {
    assert.ok(!t1.includes(s.name) && !t2.includes(s.name), s.name);
  }
  assert.ok(parentsText('https://x.test/').endsWith('https://x.test/'));
});

test('stored state is sanitized on load', () => {
  const s = sanitize({
    states: ['CA', 'XX', 'ca'],
    names: ['A', 'a', 42],
    answers: { retirement: true, fake: true, bonds: 'yes' },
    family: 'nope',
    done: { irs: true, fdic: 'true' },
    found: { irs: 500, fdic: -1, ncua: 2.5, x: 'lots' },
  });
  assert.deepEqual(s.states, ['CA']);
  assert.deepEqual(s.names, ['A', '42']);
  assert.deepEqual(s.answers, { retirement: true });
  assert.equal(s.family, 'me');
  assert.deepEqual(s.done, { irs: true });
  assert.deepEqual(s.found, { irs: 500 });
});

/* ------------------------------------------------------------------ */
console.log('\n.ics reminder');

const fixedNow = new Date(Date.UTC(2026, 8, 29, 18, 30, 0));
const ics = buildIcs({ now: fixedNow, uid: 'test-uid@found-money', url: 'https://prathammukewar.github.io/found-money/' });

test('uses CRLF line endings and ends with CRLF', () => {
  assert.ok(ics.endsWith('\r\n'));
  assert.ok(!/[^\r]\n/.test(ics), 'bare LF found');
});

test('no physical line is longer than 75 octets', () => {
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line, 'utf8') <= 75, line);
});

test('BEGIN/END blocks balance and nest', () => {
  const stack = [];
  const unfolded = ics.replace(/\r\n[ \t]/g, '').split('\r\n').filter(Boolean);
  for (const l of unfolded) {
    if (l.startsWith('BEGIN:')) stack.push(l.slice(6));
    if (l.startsWith('END:')) assert.equal(stack.pop(), l.slice(4));
  }
  assert.equal(stack.length, 0);
  assert.equal(unfolded[0], 'BEGIN:VCALENDAR');
  assert.equal(unfolded.at(-1), 'END:VCALENDAR');
});

test('has the required properties with valid formats', () => {
  const u = ics.replace(/\r\n[ \t]/g, '');
  assert.match(u, /\r\nVERSION:2\.0\r\n/);
  assert.match(u, /\r\nPRODID:[^\r]+\r\n/);
  assert.match(u, /\r\nUID:test-uid@found-money\r\n/);
  assert.match(u, /\r\nDTSTAMP:20260929T183000Z\r\n/);
  assert.match(u, /\r\nDTSTART;VALUE=DATE:\d{8}\r\n/);
  assert.match(u, /\r\nDTEND;VALUE=DATE:\d{8}\r\n/);
  assert.match(u, /\r\nRRULE:FREQ=YEARLY\r\n/);
  assert.match(u, /BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:[^\r]+\r\nTRIGGER:PT9H\r\nEND:VALARM/);
});

test('reminder lands on the next February 1', () => {
  assert.equal(nextReminderDate(new Date(2026, 8, 29)).toDateString(), new Date(2027, 1, 1).toDateString());
  assert.equal(nextReminderDate(new Date(2027, 0, 15)).toDateString(), new Date(2027, 1, 1).toDateString());
  assert.equal(nextReminderDate(new Date(2027, 1, 1)).toDateString(), new Date(2027, 1, 1).toDateString());
  assert.match(ics, /DTSTART;VALUE=DATE:20270201/);
  assert.match(ics, /DTEND;VALUE=DATE:20270202/);
});

test('text escaping and folding follow RFC 5545', () => {
  assert.equal(escapeText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
  const long = 'DESCRIPTION:' + 'é'.repeat(80);
  const folded = foldLine(long);
  for (const part of folded.split('\r\n')) assert.ok(Buffer.byteLength(part) <= 75);
  assert.equal(folded.replace(/\r\n /g, ''), long);
});

/* ------------------------------------------------------------------ */
console.log('\nSite files');

function walk(dir) {
  const out = [];
  for (const f of readdirSync(dir)) {
    if (f === '.git' || f === 'node_modules') continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const files = walk(root).filter((f) => /\.(html|css|js|mjs|md|svg|txt|xml|json)$/.test(f) || f.endsWith('LICENSE'));

test('config has the right author and URLs', () => {
  assert.equal(config.AUTHOR_NAME, 'Pratham Mukewar');
  assert.equal(config.AUTHOR_URL, 'https://github.com/prathammukewar');
  assert.equal(config.SITE_URL, 'https://prathammukewar.github.io/found-money/');
  assert.equal(config.REPO_URL, 'https://github.com/prathammukewar/found-money');
  assert.equal(typeof config.GOATCOUNTER, 'string');
});

test('no em dashes in any file', () => {
  for (const f of files) assert.ok(!readFileSync(f, 'utf8').includes(String.fromCharCode(0x2014)), f);
});

// Words that must never appear in shipped files. Stored encoded so this file passes its own scan.
const BANNED = ['Y2xhdWRl', 'YW50aHJvcGlj', 'Y2hhdGdwdA==', 'b3BlbmFp', 'Z2VuZXJhdGVk'].map((w) => Buffer.from(w, 'base64').toString());
const BANNED_CAPS = Buffer.from('QUk=', 'base64').toString();

test('no banned words in any file', () => {
  for (const f of files) {
    const t = readFileSync(f, 'utf8');
    for (const w of BANNED) assert.ok(!new RegExp(`\\b${w}\\b`, 'i').test(t), `${f}: ${w}`);
    assert.ok(!new RegExp(`\\b${BANNED_CAPS}\\b`).test(t), f);
  }
});

test('no package.json, node_modules or notes files shipped', () => {
  const names = readdirSync(root);
  const notes = Buffer.from('Q0xBVURFLm1k', 'base64').toString();
  for (const bad of ['package.json', 'node_modules', notes, 'NOTES.md', 'TODO.md']) assert.ok(!names.includes(bad), bad);
});

test('index.html uses relative asset paths and absolute social URLs', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const v = m[1];
    if (/^(https?:|#|mailto:)/.test(v)) continue;
    assert.ok(!v.startsWith('/'), `absolute path: ${v}`);
  }
  assert.match(html, /<link rel="canonical" href="https:\/\/prathammukewar\.github\.io\/found-money\/">/);
  assert.match(html, /og:image" content="https:\/\/prathammukewar\.github\.io\/found-money\/og-image\.png"/);
  assert.match(html, /Links last checked September 2026/);
});

console.log(`\n${passed} passed, ${failed} failed\n`);
if (failed) process.exit(1);
