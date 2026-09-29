// localStorage wrapper. Everything stays in this browser. Every access is guarded
// because storage can be missing or throw (private windows, blocked site data).
import { normalizeStates, normalizeNames, normalizeAnswers, normalizeFamily } from './checklist.js';

const KEY = 'found-money:v1';
const THEME_KEY = 'found-money:theme';

export function emptyState() {
  return { states: [], names: [], answers: {}, family: 'me', done: {}, found: {} };
}

function cleanMap(obj, test) {
  const out = {};
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (typeof k === 'string' && k.length < 40 && test(v)) out[k] = v;
    }
  }
  return out;
}

export function sanitize(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    states: normalizeStates(s.states),
    names: normalizeNames(s.names),
    answers: normalizeAnswers(s.answers),
    family: normalizeFamily(s.family),
    done: cleanMap(s.done, (v) => v === true),
    found: cleanMap(s.found, (v) => Number.isInteger(v) && v > 0 && v <= 100_000_000_00),
  };
}

export function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : emptyState();
  } catch {
    return emptyState();
  }
}

export function save(state) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(sanitize(state)));
    return true;
  } catch {
    return false;
  }
}

export function clear() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}

export function loadTheme() {
  try {
    const t = window.localStorage.getItem(THEME_KEY);
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme) {
  try {
    if (theme) window.localStorage.setItem(THEME_KEY, theme);
    else window.localStorage.removeItem(THEME_KEY);
  } catch {
    /* ignore */
  }
}
