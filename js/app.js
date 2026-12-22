import { AUTHOR_NAME, AUTHOR_URL, REPO_URL, SITE_URL, GOATCOUNTER } from './config.js';
import { STATES, STATE_BY_CODE, QUESTIONS, FAMILY_MODES, GROUPS, FEE_CAPS, STATS, GUIDANCE, CHECKED_LABEL } from './data.js';
import {
  buildChecklist,
  totalMinutes,
  parseMoney,
  formatMoney,
  totalFound,
  progress,
  shareText,
  statesFromHash,
  parentsText,
  normalizeNames,
  normalizeStates,
} from './checklist.js';
import { buildIcs } from './ics.js';
import * as store from './store.js';
import { drawCard, loadCardFonts } from './card.js';

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const $ = (sel, root = document) => root.querySelector(sel);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k in node && typeof v !== 'string') node[k] = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function icon(kind) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2.2');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  path.setAttribute('d', kind === 'x' ? 'M4 4l8 8M12 4l-8 8' : 'M5 11l6-6M6 5h5v5');
  svg.append(path);
  return svg;
}

function newTab(text) {
  return el('span', { class: 'sr-only', text: ` ${text || '(opens in a new tab)'}` });
}

function extLink(href, label, attrs = {}) {
  return el('a', { href, target: '_blank', rel: 'noopener', ...attrs }, label, newTab());
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => {
      if (!t.classList.contains('show')) t.textContent = '';
    }, 400);
  }, 2600);
}

let liveTimer;
function announce(msg, id = '#live') {
  clearTimeout(liveTimer);
  const region = $(id);
  liveTimer = setTimeout(() => {
    region.textContent = msg;
  }, 250);
}

async function copyText(text, fallbackEl) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (fallbackEl) {
      fallbackEl.focus();
      fallbackEl.select();
      try {
        return document.execCommand('copy');
      } catch {
        return false;
      }
    }
    return false;
  }
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

let state = store.load();
let items = [];
let lastTotal = 0;

function persist() {
  store.save(state);
}

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function effectiveTheme() {
  const t = document.documentElement.getAttribute('data-theme');
  if (t === 'light' || t === 'dark') return t;
  return darkQuery.matches ? 'dark' : 'light';
}

function syncThemeUi() {
  const btn = $('#theme-toggle');
  const dark = effectiveTheme() === 'dark';
  btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', bg));
}

function initTheme() {
  $('#theme-toggle').addEventListener('click', () => {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    store.saveTheme(next);
    syncThemeUi();
  });
  darkQuery.addEventListener?.('change', syncThemeUi);
  syncThemeUi();
}

/* ------------------------------------------------------------------ */
/* Builder: states                                                     */
/* ------------------------------------------------------------------ */

function renderStateOptions() {
  const box = $('#state-options');
  box.replaceChildren();
  for (const s of STATES) {
    const input = el('input', { type: 'checkbox', class: 'box', value: s.code, id: `opt-${s.code}` });
    input.addEventListener('change', () => toggleState(s.code, input.checked));
    box.append(
      el('label', { class: 'opt', for: `opt-${s.code}`, dataset: { name: s.name.toLowerCase(), code: s.code.toLowerCase() } },
        input,
        el('span', { text: s.name }),
        el('span', { class: 'code', 'aria-hidden': 'true', text: s.code }),
      ),
    );
  }
  box.append(el('p', { class: 'options-empty', id: 'options-empty', hidden: true, text: 'No state matches that. Try the full name.' }));
}

function syncStateOptions() {
  const picked = new Set(state.states);
  for (const input of $('#state-options').querySelectorAll('input')) input.checked = picked.has(input.value);
  const chips = $('#state-chips');
  chips.replaceChildren(
    ...state.states.map((code) => {
      const s = STATE_BY_CODE[code];
      const btn = el('button', { type: 'button', 'aria-label': `Remove ${s.name}` }, icon('x'));
      btn.addEventListener('click', () => {
        toggleState(code, false);
        $('#state-filter').focus();
      });
      return el('li', { class: 'chip' }, el('span', { text: s.name }), btn);
    }),
  );
}

function toggleState(code, on) {
  const set = new Set(state.states);
  if (on) set.add(code);
  else set.delete(code);
  state.states = normalizeStates([...set]);
  persist();
  syncStateOptions();
  renderReceipt();
  const name = STATE_BY_CODE[code].name;
  const extra = on && !STATE_BY_CODE[code].onMissingMoney ? ' MissingMoney can’t search it, so it’s on your list on its own.' : '';
  announce(`${name} ${on ? 'added' : 'removed'}.${extra} ${state.states.length} picked.`, '#state-status');
}

function filterStates(q) {
  const query = q.trim().toLowerCase();
  let visible = 0;
  for (const opt of $('#state-options').querySelectorAll('.opt')) {
    const match = !query || opt.dataset.name.includes(query) || opt.dataset.code === query;
    opt.hidden = !match;
    if (match) visible++;
  }
  $('#options-empty').hidden = visible > 0;
  return visible;
}

function initStateFilter() {
  const input = $('#state-filter');
  input.addEventListener('input', () => filterStates(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const query = input.value.trim().toLowerCase();
      if (!query) return;
      const opts = [...$('#state-options').querySelectorAll('.opt')].filter((o) => !o.hidden);
      const exact = opts.find((o) => o.dataset.code === query || o.dataset.name === query);
      const starts = opts.find((o) => o.dataset.name.startsWith(query));
      const pick = exact || starts || opts[0];
      if (!pick) return;
      const code = pick.dataset.code.toUpperCase();
      if (!state.states.includes(code)) toggleState(code, true);
      else announce(`${STATE_BY_CODE[code].name} is already on your list.`, '#state-status');
      input.value = '';
      filterStates('');
    } else if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      filterStates('');
    }
  });
}

/* ------------------------------------------------------------------ */
/* Builder: names                                                      */
/* ------------------------------------------------------------------ */

function syncNames() {
  const chips = $('#name-chips');
  chips.replaceChildren(
    ...state.names.map((name) => {
      const btn = el('button', { type: 'button', 'aria-label': `Remove the name ${name}` }, icon('x'));
      btn.addEventListener('click', () => {
        state.names = state.names.filter((n) => n !== name);
        persist();
        syncNames();
        renderReceipt();
        $('#name-input').focus();
      });
      return el('li', { class: 'chip chip-name' }, el('span', { text: name }), btn);
    }),
  );
}

function addName() {
  const input = $('#name-input');
  const value = input.value;
  if (!value.trim()) return;
  const before = state.names.length;
  state.names = normalizeNames([...state.names, value]);
  input.value = '';
  if (state.names.length === before) {
    toast(before >= 8 ? 'That’s the max of 8 names.' : 'Already on the list.');
    return;
  }
  persist();
  syncNames();
  renderReceipt();
  announce(`Added. ${state.names.length} ${state.names.length === 1 ? 'name' : 'names'} to search.`, '#state-status');
}

function initNames() {
  $('#name-add').addEventListener('click', addName);
  $('#name-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addName();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Builder: questions + family mode                                    */
/* ------------------------------------------------------------------ */

const FAMILY_HINTS = {
  me: 'Just you. Switch this any time to run the list for family.',
  living: 'Add their names in step 2 and the states they’ve lived in. They file their own claims, you do the legwork.',
  deceased: 'Added: the NAIC life insurance locator, IRS Form 1310, VA insurance and savings bonds. The paperwork heirs usually need is further down the page.',
};

function renderQuestions() {
  const box = $('#questions');
  box.replaceChildren(
    ...QUESTIONS.map((q) => {
      const input = el('input', { type: 'checkbox', class: 'box', id: `q-${q.key}` });
      input.addEventListener('change', () => {
        if (input.checked) state.answers[q.key] = true;
        else delete state.answers[q.key];
        persist();
        renderReceipt();
      });
      return el('label', { class: 'q', for: `q-${q.key}` }, input, el('span', { text: q.label }));
    }),
  );
}

function syncQuestions() {
  for (const q of QUESTIONS) $(`#q-${q.key}`).checked = !!state.answers[q.key];
}

function renderFamily() {
  const box = $('#family-modes');
  box.setAttribute('role', 'radiogroup');
  box.setAttribute('aria-label', 'Who are you checking for?');
  box.replaceChildren(
    ...FAMILY_MODES.map((m) => {
      const input = el('input', { type: 'radio', name: 'family', value: m.key, id: `fam-${m.key}` });
      input.addEventListener('change', () => {
        if (input.checked) setFamily(m.key, false);
      });
      return el('label', { class: 'seg', for: `fam-${m.key}` }, input, el('span', { text: m.label }));
    }),
  );
}

function syncFamily() {
  for (const m of FAMILY_MODES) $(`#fam-${m.key}`).checked = state.family === m.key;
  $('#family-hint').textContent = FAMILY_HINTS[state.family];
}

function setFamily(mode, scroll) {
  state.family = mode;
  persist();
  syncFamily();
  renderReceipt();
  if (scroll) {
    const target = $('#builder');
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
    toast(mode === 'deceased' ? 'Checklist set to someone who died.' : 'Checklist set to a parent or grandparent.');
  }
}

/* ------------------------------------------------------------------ */
/* Receipt                                                             */
/* ------------------------------------------------------------------ */

function namesFor(item) {
  if (!state.names.length) return null;
  const whose = state.family === 'me' ? 'Your names' : 'Names to search';
  const dd = el('dd', { class: 'names-line' });
  dd.append('Run the search once for each: ');
  state.names.forEach((n, i) => {
    if (i) dd.append(i === state.names.length - 1 ? ' and ' : ', ');
    dd.append(el('strong', { text: n }));
  });
  dd.append('.');
  return [el('dt', { text: whose }), dd];
}

function coverageLine(item) {
  if (item.id !== 'missingmoney' || !state.states.length) return null;
  const n = item.covers.length;
  const m = state.states.length;
  let text = `Covers ${n} of your ${m} ${m === 1 ? 'state' : 'states'}.`;
  if (item.misses.length) {
    const names = item.misses.map((c) => STATE_BY_CODE[c].name).join(', ');
    text += ` It can’t search ${names}, so ${item.misses.length === 1 ? 'that one is' : 'those are'} next on the list.`;
  }
  return el('p', { class: 'badge badge-mm', text });
}

function itemNode(item) {
  const id = item.id;
  const done = state.done[id] === true;
  const cents = state.found[id];

  const check = el('input', { type: 'checkbox', class: 'box', id: `chk-${id}`, checked: done, 'aria-describedby': `what-${id}` });
  check.addEventListener('change', () => setDone(id, check.checked));

  const amount = el('input', {
    type: 'text',
    inputmode: 'decimal',
    autocomplete: 'off',
    id: `amt-${id}`,
    placeholder: '0.00',
    value: cents ? formatMoney(cents).slice(1) : '',
    'aria-label': `Dollars found at ${item.title}`,
    'aria-describedby': `err-${id}`,
  });
  const err = el('p', { class: 'found-error', id: `err-${id}` });
  const field = el('label', { class: `found${cents ? ' has-value' : ''}`, for: `amt-${id}` },
    el('span', { text: 'Found', 'aria-hidden': 'true' }),
    el('span', { class: 'dollar', text: '$', 'aria-hidden': 'true' }),
    amount,
  );
  amount.addEventListener('input', () => {
    const v = amount.value.trim();
    const bad = v !== '' && parseMoney(v) === null;
    field.classList.toggle('is-invalid', bad);
    amount.setAttribute('aria-invalid', bad ? 'true' : 'false');
    err.textContent = bad ? 'Use a dollar amount, like 42.50' : '';
  });
  amount.addEventListener('change', () => commitAmount(item, amount, field, err));
  amount.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitAmount(item, amount, field, err);
    }
  });

  const link = el('a', { class: 'go', href: item.url, target: '_blank', rel: 'noopener' },
    item.linkLabel, icon('arrow'), newTab());

  let badge = null;
  if (item.kind === 'state') {
    badge = item.mustDo
      ? el('p', { class: 'badge badge-must', text: 'Not on MissingMoney. Search it here.' })
      : null;
  }

  const dl = el('dl', {},
    el('dt', { text: 'Who should check' }), el('dd', { text: item.who }),
    el('dt', { text: 'Tip' }), el('dd', { text: item.tip }),
    namesFor(item),
    el('dt', { text: 'Checked' }),
    el('dd', {}, `${CHECKED_LABEL}, against `, extLink(item.source, hostOf(item.source))),
    item.note ? [el('dt', { text: 'Note' }), el('dd', { text: item.note })] : null,
  );

  return el('li', { class: `item${done ? ' is-done' : ''}`, dataset: { id } },
    el('div', { class: 'item-check' }, check),
    el('div', { class: 'item-body' },
      el('div', { class: 'item-top' },
        el('label', { class: 'item-title', for: `chk-${id}`, text: item.title }),
        el('span', { class: 'item-lead', 'aria-hidden': 'true' }),
        el('span', { class: 'item-mins', text: `~${item.mins} min` }),
      ),
      el('p', { class: 'item-org', text: item.org }),
      badge,
      coverageLine(item),
      el('p', { class: 'item-what', id: `what-${id}`, text: item.what }),
      el('div', { class: 'item-actions' }, link, field, err),
      el('details', { class: 'details' }, el('summary', { text: 'Who should check, plus a tip' }), dl),
    ),
    el('span', { class: 'stamp', 'aria-hidden': 'true', text: 'SEARCHED' }),
  );
}

function renderReceipt() {
  items = buildChecklist(state);
  const holder = $('#receipt-items');
  const openDetails = new Set([...holder.querySelectorAll('details[open]')].map((d) => d.closest('.item')?.dataset.id));
  holder.replaceChildren();
  for (const g of GROUPS) {
    const groupItems = items.filter((i) => i.group === g.key);
    if (!groupItems.length) continue;
    const list = el('ul', { class: 'r-list' }, ...groupItems.map(itemNode));
    holder.append(el('section', { class: 'r-group', 'aria-label': g.label }, el('h3', { class: 'r-group-title', text: g.label }), list));
  }
  for (const id of openDetails) {
    const d = holder.querySelector(`.item[data-id="${CSS.escape(id || '')}"] details`);
    if (d) d.open = true;
  }
  const mins = totalMinutes(items);
  $('#r-summary').textContent = `${items.length} places · about ${mins} minutes`;
  updateProgress(false);
}

function setDone(id, on) {
  if (on) state.done[id] = true;
  else delete state.done[id];
  persist();
  const node = $(`#receipt-items .item[data-id="${CSS.escape(id)}"]`);
  if (node) node.classList.toggle('is-done', on);
  const cb = $(`#chk-${CSS.escape(id)}`);
  if (cb && cb.checked !== on) cb.checked = on;
  updateProgress(true);
}

function commitAmount(item, input, field, err) {
  const raw = input.value.trim();
  const before = totalFound(items, state.found);
  if (!raw) {
    delete state.found[item.id];
    field.classList.remove('has-value', 'is-invalid');
    err.textContent = '';
    input.setAttribute('aria-invalid', 'false');
  } else {
    const cents = parseMoney(raw);
    if (cents === null) {
      field.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      err.textContent = 'Use a dollar amount, like 42.50';
      return;
    }
    field.classList.remove('is-invalid');
    input.setAttribute('aria-invalid', 'false');
    err.textContent = '';
    if (cents === 0) delete state.found[item.id];
    else state.found[item.id] = cents;
    input.value = cents ? formatMoney(cents).slice(1) : '';
    field.classList.toggle('has-value', cents > 0);
    if (cents > 0 && !state.done[item.id]) {
      state.done[item.id] = true;
      const node = input.closest('.item');
      node.classList.add('is-done');
      node.querySelector('.item-check .box').checked = true;
    }
  }
  persist();
  const after = totalFound(items, state.found);
  if (after > before) toast(`+${formatMoney(after - before)}. Nice.`);
  updateProgress(true);
}

function animateTotal(from, to) {
  const out = $('#total');
  if (reduceMotion.matches || from === to) {
    out.textContent = formatMoney(to);
    return;
  }
  const start = performance.now();
  const dur = 650;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    out.textContent = formatMoney(Math.round(from + (to - from) * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  if (to > from) {
    out.classList.remove('bump');
    void out.offsetWidth;
    out.classList.add('bump');
  }
}

function updateProgress(speak) {
  const p = progress(items, state.done);
  const total = totalFound(items, state.found);
  const meter = $('#meter');
  meter.setAttribute('aria-valuemax', String(Math.max(1, p.total)));
  meter.setAttribute('aria-valuenow', String(p.done));
  meter.setAttribute('aria-valuetext', `${p.done} of ${p.total} places searched`);
  $('#meter-fill').style.width = `${p.pct}%`;
  $('#progress-text').textContent =
    p.done === p.total && p.total > 0 ? `All ${p.total} searched. You did the whole list.` : `${p.done} of ${p.total} searched`;
  $('#tally-total').textContent = formatMoney(total);
  $('#tally-progress').textContent = `${p.done} of ${p.total} places searched`;
  animateTotal(lastTotal, total);
  lastTotal = total;
  if (speak) announce(`${p.done} of ${p.total} places searched. ${formatMoney(total)} found so far.`);
  updateShare();
  syncListBar();
}

/* On phones the receipt sits below the whole form, so keep a way to reach it in view. */
const onScreen = { form: false, receipt: false };

function syncListBar() {
  const bar = $('#list-bar');
  const show = state.states.length > 0 && onScreen.form && !onScreen.receipt;
  if (show) {
    const p = progress(items, state.done);
    const total = totalFound(items, state.found);
    $('#list-bar-text').textContent = total > 0
      ? `${p.total} places, ${formatMoney(total)} found`
      : `${p.total} places to check`;
  }
  bar.hidden = !show;
  document.body.classList.toggle('has-list-bar', show);
}

function initListBar() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) onScreen[e.target.id === 'receipt' ? 'receipt' : 'form'] = e.isIntersecting;
    syncListBar();
  });
  io.observe($('#builder-form'));
  io.observe($('#receipt'));
}

/* ------------------------------------------------------------------ */
/* Share                                                               */
/* ------------------------------------------------------------------ */

const SITE_LABEL = SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
let cardTimer;

function shareData() {
  const p = progress(items, state.done);
  return { total: totalFound(items, state.found), checked: p.done };
}

function updateShare() {
  const { total, checked } = shareData();
  $('#share-text').value = shareText(total, checked, SITE_URL);
  $('#parents-text').value = parentsText(SITE_URL);
  clearTimeout(cardTimer);
  cardTimer = setTimeout(async () => {
    await loadCardFonts();
    const d = shareData();
    drawCard($('#card'), { totalCents: d.total, placesChecked: d.checked, siteLabel: SITE_LABEL });
  }, 120);
}

function cardBlob() {
  return new Promise((resolve) => $('#card').toBlob((b) => resolve(b), 'image/png'));
}

async function redrawNow() {
  clearTimeout(cardTimer);
  await loadCardFonts();
  const d = shareData();
  drawCard($('#card'), { totalCents: d.total, placesChecked: d.checked, siteLabel: SITE_LABEL });
}

const actions = {
  async 'download-card'() {
    await redrawNow();
    const blob = await cardBlob();
    if (blob) download(blob, 'found-money.png');
  },
  async 'copy-card'() {
    await redrawNow();
    try {
      if (!window.ClipboardItem || !navigator.clipboard?.write) throw new Error('no clipboard');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': cardBlob() })]);
      toast('Card copied. Paste it anywhere.');
    } catch {
      toast('This browser won’t copy images. Use Download instead.');
    }
  },
  async 'share-card'() {
    await redrawNow();
    const text = $('#share-text').value;
    try {
      const blob = await cardBlob();
      const file = blob ? new File([blob], 'found-money.png', { type: 'image/png' }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    if (await copyText(text, $('#share-text'))) toast('Post copied. Paste it wherever you post.');
  },
  async 'copy-share-text'() {
    if (await copyText($('#share-text').value, $('#share-text'))) toast('Post copied.');
  },
  async 'share-parents'() {
    const text = parentsText(SITE_URL);
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    if (await copyText(text, $('#parents-text'))) toast('Copied. Paste it into a text to your parents.');
  },
  async 'copy-parents'() {
    if (await copyText($('#parents-text').value, $('#parents-text'))) toast('Copied. Now send it.');
  },
  ics() {
    const ics = buildIcs({ now: new Date(), url: SITE_URL });
    download(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), 'found-money-reminder.ics');
    toast('Reminder downloaded. Open it to add it to your calendar.');
  },
  print() {
    for (const d of document.querySelectorAll('#receipt-items details')) d.open = true;
    window.print();
  },
  reset() {
    if (!window.confirm('Clear your states, names, checkmarks and amounts from this browser?')) return;
    store.clear();
    state = store.emptyState();
    syncAll();
    renderReceipt();
    toast('Cleared. Fresh receipt.');
  },
};

function initActions() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (btn && actions[btn.dataset.action]) {
      e.preventDefault();
      actions[btn.dataset.action]();
      return;
    }
    const fam = e.target.closest('[data-family]');
    if (fam) {
      e.preventDefault();
      setFamily(fam.dataset.family, true);
    }
  });
}

/* ------------------------------------------------------------------ */
/* Static sections from data                                           */
/* ------------------------------------------------------------------ */

function renderDirectory() {
  const list = $('#directory');
  list.replaceChildren(
    ...STATES.map((s) =>
      el('li', { dataset: { name: s.name.toLowerCase(), code: s.code.toLowerCase() } },
        el('a', { class: 'dir-card', href: s.url, target: '_blank', rel: 'noopener' },
          el('span', { class: 'dir-name' }, el('span', { text: s.name }), el('span', { class: 'dir-code', text: s.code })),
          el('span', { class: 'dir-agency', text: s.agency }),
          s.onMissingMoney ? null : el('span', { class: 'badge badge-must', text: 'Not on MissingMoney' }),
          el('span', { class: 'dir-host' }, ...hostOf(s.url).split('.').flatMap((part, i) => (i ? ['.', el('wbr'), part] : [part]))),
          newTab(),
        ),
      ),
    ),
  );
  const input = $('#dir-filter');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let n = 0;
    for (const li of list.children) {
      const match = !q || li.dataset.name.includes(q) || li.dataset.code === q;
      li.hidden = !match;
      if (match) n++;
    }
    announce(n ? `${n} ${n === 1 ? 'state' : 'states'} shown.` : 'No state matches that.', '#dir-status');
  });
}

function renderCaps() {
  $('#caps-body').replaceChildren(
    ...FEE_CAPS.map((c) => el('tr', {}, el('td', {}, extLink(c.source, c.state)), el('td', { text: c.cap }))),
  );
}

function renderSources() {
  const rows = [
    [STATS.oneInSeven.value + ' ' + STATS.oneInSeven.text, STATS.oneInSeven.source, STATS.oneInSeven.sourceName],
    [STATS.returned.value + ' returned by states in fiscal 2025', STATS.returned.source, STATS.returned.sourceName],
    [STATS.averageClaim.value + ' average claim', STATS.averageClaim.source, STATS.averageClaim.sourceName],
    ['Hawaii is the only state MissingMoney can’t search', GUIDANCE.mmIndex.url, GUIDANCE.mmIndex.label],
    ['Official state sites', GUIDANCE.naupaDirectory.url, GUIDANCE.naupaDirectory.label],
    ['Federal sources, all in one place', GUIDANCE.usaGov.url, GUIDANCE.usaGov.label],
    ['Treasury Hunt shut down September 30, 2025', 'https://www.treasurydirect.gov/savings-bonds/treasury-hunt/', 'TreasuryDirect'],
  ];
  $('#sources-list').replaceChildren(
    ...rows.map(([claim, url, label]) => el('li', {}, `${claim}: `, extLink(url, label))),
  );
}

function renderConfigLinks() {
  const author = $('#author-link');
  author.href = AUTHOR_URL;
  author.textContent = AUTHOR_NAME;
  $('#source-link').href = REPO_URL;
  const issue = `${REPO_URL}/issues/new`;
  $('#footer-issue-link').href = issue;
  $('#issue-link').href = issue;
}

function loadAnalytics() {
  if (!GOATCOUNTER) return;
  const endpoint = /^https?:\/\//.test(GOATCOUNTER) ? GOATCOUNTER : `https://${GOATCOUNTER}.goatcounter.com/count`;
  const s = document.createElement('script');
  s.async = true;
  s.src = '//gc.zgo.at/count.js';
  s.dataset.goatcounter = endpoint;
  document.head.append(s);
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

function syncAll() {
  syncStateOptions();
  syncNames();
  syncQuestions();
  syncFamily();
}

function init() {
  // A link like #ohio starts the list with that state already picked.
  const linked = statesFromHash(location.hash);
  if (linked.length) state.states = normalizeStates([...state.states, ...linked]);
  initTheme();
  renderConfigLinks();
  renderStateOptions();
  initStateFilter();
  initNames();
  renderQuestions();
  renderFamily();
  syncAll();
  $('#r-date').textContent = new Date()
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .toUpperCase();
  lastTotal = 0;
  renderReceipt();
  renderDirectory();
  renderCaps();
  renderSources();
  initActions();
  initListBar();
  if (linked.length) requestAnimationFrame(() => $('#builder').scrollIntoView({ behavior: 'instant', block: 'start' }));
  loadAnalytics();
}

init();
