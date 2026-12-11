// The search window: a magnifier in the header opens it ( "/" or Ctrl/⌘+K work too ).
// Type → results appear at once, arrow keys + Enter, Esc closes. The engine lives in search-engine.js.

import { t, L, getLang } from './i18n.js';
import { esc, num, period } from './format.js';
import { loadCountries, loadSearchIndex, loadSeries } from './data.js';
import { createSearch } from './search-engine.js';

const RECENT_KEY = 'fms.search.recent';
const PAGE = 30;
const POPULAR = {
  de: ['Leitzins', 'Inflation Deutschland', 'Arbeitslosenquote', '10 Jahre Rendite', 'Bruttoinlandsprodukt', 'Ölpreis', 'EUR/USD', 'Hypothekenzins'],
  en: ['Policy rate', 'Inflation Germany', 'Unemployment rate', '10 year yield', 'GDP', 'Oil price', 'EUR/USD', 'Mortgage rate'],
};
const ICON = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2L17 17"/></svg>';

let getCountry = () => null;
let root = null;                    // the overlay
let engine = null;
let engineState = 'idle';           // idle | loading | ready | error
let countries = [];
let byId = new Map();
let query = '';
let result = null;
let shown = PAGE;
let active = -1;
let lastFocus = null;
let seq = 0;

const recent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; } };
const saveRecent = (q) => {
  q = q.trim();
  if (q.length < 2) return;
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...recent().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6))); } catch { /* storage blocked */ }
};

export const searchButton = () => `<button type="button" class="icon-btn" id="search-open" data-search-open aria-label="${esc(t('search.label'))}" title="${esc(t('search.open'))} ( / )" aria-haspopup="dialog">${ICON}</button>`;

async function ensureEngine() {
  if (engineState === 'ready' || engineState === 'loading') return;
  engineState = 'loading';
  try {
    const [index, cs] = await Promise.all([loadSearchIndex(), loadCountries()]);
    countries = cs;
    byId = new Map(cs.map((c) => [c.id, c]));
    engine = createSearch(index.items, cs);
    engineState = 'ready';
  } catch (err) {
    console.error(err);
    engineState = 'error';
  }
  if (isOpen()) render();
}

const isOpen = () => !!root && !root.hidden;
const $ = (sel) => root.querySelector(sel);
const li = () => (getLang() === 'de' ? 0 : 1);

function build() {
  root = document.createElement('div');
  root.className = 'sx';
  root.hidden = true;
  root.innerHTML = `
    <div class="sx-backdrop" data-sx-close></div>
    <div class="sx-dialog" role="dialog" aria-modal="true" aria-labelledby="sx-title">
      <h2 class="sr-only" id="sx-title"></h2>
      <div class="sx-bar">
        <span class="sx-ico">${ICON}</span>
        <input id="sx-input" type="search" role="combobox" aria-expanded="true" aria-controls="sx-list" aria-autocomplete="list" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="sx-x" id="sx-clear" hidden></button>
        <button type="button" class="sx-esc" data-sx-close></button>
      </div>
      <div class="sx-body" id="sx-list" role="listbox"></div>
      <div class="sx-foot" aria-hidden="true"></div>
    </div>`;
  document.body.appendChild(root);
  texts();

  const input = $('#sx-input');
  let timer = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    query = input.value;
    $('#sx-clear').hidden = !query;
    timer = setTimeout(() => { shown = PAGE; active = -1; render(); }, 40);
  });
  input.addEventListener('keydown', onKey);
  root.addEventListener('keydown', trapTab);
  root.addEventListener('click', onClick);
  root.addEventListener('mousemove', (e) => {
    const row = e.target.closest('.sx-row');
    if (row) setActive(+row.dataset.i, false);
  });
}

function texts() {
  if (!root) return;
  $('#sx-title').textContent = t('search.label');
  const input = $('#sx-input');
  input.placeholder = t('search.placeholder');
  input.setAttribute('aria-label', t('search.label'));
  $('#sx-clear').setAttribute('aria-label', t('search.clear'));
  $('#sx-clear').innerHTML = '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15"/></svg>';
  $('.sx-esc').textContent = 'Esc';
  $('.sx-esc').setAttribute('aria-label', t('search.close'));
  $('.sx-foot').innerHTML = `<span><kbd>↑</kbd><kbd>↓</kbd> ${t('search.kNav')}</span><span><kbd>↵</kbd> ${t('search.kOpen')}</span><span><kbd>Esc</kbd> ${t('search.kClose')}</span>`;
}

export function openSearch(prefill) {
  if (!root) build();
  lastFocus = document.activeElement;
  root.hidden = false;
  document.documentElement.classList.add('sx-lock');
  const input = $('#sx-input');
  if (typeof prefill === 'string') { input.value = prefill; query = prefill; }
  $('#sx-clear').hidden = !input.value;
  shown = PAGE; active = -1;
  render();
  ensureEngine();
  input.focus();
  input.select();
}

export function closeSearch() {
  if (!isOpen()) return;
  root.hidden = true;
  document.documentElement.classList.remove('sx-lock');
  const back = document.getElementById('search-open');
  (lastFocus && document.contains(lastFocus) ? lastFocus : back)?.focus?.({ preventScroll: true });
}

// Called when the language changes: labels and results are rebuilt.
export function refreshSearch() {
  if (!root) return;
  texts();
  if (isOpen()) render();
}

// ── rendering ───────────────────────────────────────────────────────────────
function highlight(text, tokens) {
  return esc(text).replace(/[\p{L}\p{N}]+/gu, (w) => (engine.matches(tokens, w) ? `<mark>${w}</mark>` : w));
}

function row(hit, i, tokens) {
  const it = hit.item;
  const c = byId.get(it.d);
  const lang = li();
  const place = c ? L(c.name) : it.d.toUpperCase();
  const chip = hit.pair ? 'FX' : it.d.toUpperCase();
  const meta = [hit.pair ? t('search.fx') + ' ' + place : place, it.k[lang], it.u[lang], it.f ? t('freq.' + it.f) : ''].filter(Boolean);
  return `<a class="sx-row" role="option" id="sx-o-${i}" data-i="${i}" data-d="${esc(it.d)}" data-id="${esc(it.i)}" href="#/${esc(it.d)}/${esc(it.i)}" aria-selected="false">
    <span class="cc sx-cc">${esc(chip)}</span>
    <span class="sx-main"><span class="sx-title">${highlight(it.s[lang] || it.n[lang], tokens)}</span><span class="sx-sub">${meta.map(esc).join(' · ')}</span></span>
    <span class="sx-val" aria-hidden="true"></span>
  </a>`;
}

function countryRow(c, i, count) {
  return `<a class="sx-row sx-country" role="option" id="sx-o-${i}" data-i="${i}" href="#/${esc(c.id)}" aria-selected="false">
    <span class="cc sx-cc">${esc(c.id.toUpperCase())}</span>
    <span class="sx-main"><span class="sx-title">${esc(L(c.name))}</span><span class="sx-sub">${t('search.countryPage')} · ${t('search.indicatorsN', { n: count })}</span></span>
    <span class="sx-arrow" aria-hidden="true">→</span>
  </a>`;
}

function emptyState() {
  const rec = recent();
  const chips = (list) => list.map((q) => `<button type="button" class="sx-chip" data-q="${esc(q)}">${esc(q)}</button>`).join('');
  return `
    ${rec.length ? `<section class="sx-sec"><div class="sx-head"><span>${t('search.recent')}</span><button type="button" class="sx-link" data-sx-forget>${t('search.clearHistory')}</button></div><div class="sx-chips">${chips(rec)}</div></section>` : ''}
    <section class="sx-sec"><div class="sx-head"><span>${t('search.popular')}</span></div><div class="sx-chips">${chips(POPULAR[getLang()] || POPULAR.en)}</div></section>
    <p class="sx-tip">${t('search.tip')}</p>`;
}

function render() {
  if (!root) return;
  const body = $('#sx-list');
  const input = $('#sx-input');
  const q = query.trim();
  const mine = ++seq;
  result = null;
  input.removeAttribute('aria-activedescendant');
  if (!q) { body.innerHTML = emptyState(); return; }
  if (engineState === 'error') { body.innerHTML = `<p class="sx-none">${t('search.error')}</p>`; return; }
  if (engineState !== 'ready') { body.innerHTML = '<div class="sx-wait"><div class="spinner"></div></div>'; return; }

  result = engine.search(q, { country: getCountry() });
  const { hits, countryHits, didYouMean, tokens, total } = result;
  let html = '';
  let i = 0;
  if (didYouMean) html += `<div class="sx-dym">${t('search.dym')} <button type="button" class="sx-link" data-q="${esc(didYouMean)}">${esc(didYouMean)}</button>?</div>`;
  if (!total && !countryHits.length) {
    body.innerHTML = `${html}<div class="sx-none"><strong>${esc(t('search.none', { q }))}</strong><p>${t('search.noneHint')}</p></div>${emptyState()}`;
    return;
  }
  if (countryHits.length) {
    html += `<section class="sx-sec"><div class="sx-head"><span>${t('search.countries')}</span></div>${countryHits.slice(0, 3).map((c) => countryRow(c, i++, indicatorCount(c.id))).join('')}</section>`;
  }
  if (total) {
    const slice = hits.slice(0, shown);
    html += `<section class="sx-sec"><div class="sx-head"><span>${t('search.indicators')}</span><span class="sx-count" aria-live="polite">${total === 1 ? t('search.count1') : t('search.count', { n: total })}</span></div>`
      + slice.map((h) => row(h, i++, tokens)).join('')
      + (total > slice.length ? `<button type="button" class="sx-more" data-sx-more>${t('search.more')}</button>` : '')
      + '</section>';
  }
  body.innerHTML = html;
  active = -1;
  setActive(0, false);
  body.scrollTop = 0;
  fillValues(mine);
}

const indicatorCount = (id) => engine.counts.get(id) || 0;

// latest values for the first rows (series files are cached after the first request)
function fillValues(mine) {
  const rows = [...root.querySelectorAll('.sx-row[data-id]')].slice(0, 10);
  rows.forEach((el) => {
    const hit = result?.hits.find((h) => h.item.d === el.dataset.d && h.item.i === el.dataset.id);
    if (!hit) return;
    loadSeries(hit.item.d, hit.item.i).then((s) => {
      if (mine !== seq || !el.isConnected) return;
      const last = s?.values?.[s.values.length - 1];
      if (!last) return;
      el.querySelector('.sx-val').innerHTML = `<span class="sx-num">${num(last[1], hit.item.p ?? 1)}</span><span class="sx-per">${esc(period(last[0], hit.item.f))}</span>`;
    }).catch(() => {});
  });
}

// ── interaction ─────────────────────────────────────────────────────────────
const rows = () => [...root.querySelectorAll('.sx-row')];

function setActive(i, scroll = true) {
  const list = rows();
  if (!list.length) { active = -1; return; }
  i = Math.max(0, Math.min(list.length - 1, i));
  if (i === active) return;
  list[active]?.setAttribute('aria-selected', 'false');
  list[active]?.classList.remove('is-active');
  active = i;
  const el = list[i];
  el.setAttribute('aria-selected', 'true');
  el.classList.add('is-active');
  $('#sx-input').setAttribute('aria-activedescendant', el.id);
  if (scroll) el.scrollIntoView({ block: 'nearest' });
}

function go(el) {
  if (!el) return;
  saveRecent(query);
  closeSearch();
  const href = el.getAttribute('href');
  if (href) location.hash = href;
}

function onKey(e) {
  if (e.isComposing) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
  else if (e.key === 'Enter') { e.preventDefault(); go(rows()[active] || rows()[0]); }
  else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
}

function trapTab(e) {
  if (e.key !== 'Tab') return;
  const f = [...root.querySelectorAll('input, button:not([hidden]), a[href]')].filter((el) => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function setQuery(q) {
  const input = $('#sx-input');
  input.value = q;
  query = q;
  $('#sx-clear').hidden = !q;
  shown = PAGE; active = -1;
  render();
  input.focus();
}

function onClick(e) {
  if (e.target.closest('[data-sx-close]')) { closeSearch(); return; }
  const q = e.target.closest('[data-q]');
  if (q) { setQuery(q.dataset.q); return; }
  if (e.target.closest('#sx-clear')) { setQuery(''); return; }
  if (e.target.closest('[data-sx-forget]')) { try { localStorage.removeItem(RECENT_KEY); } catch { /* ignore */ } render(); return; }
  if (e.target.closest('[data-sx-more]')) { shown += PAGE; const keep = active; render(); setActive(keep, false); return; }
  const a = e.target.closest('.sx-row');
  if (a && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button)) { e.preventDefault(); go(a); }
}

export function initSearch({ country }) {
  getCountry = country;
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-search-open]')) { e.preventDefault(); openSearch(); }
  });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      isOpen() ? closeSearch() : openSearch();
    } else if (e.key === 'Escape' && isOpen()) closeSearch();
  });
  // warm the index shortly after start, so the first search is instant
  setTimeout(() => ensureEngine(), 4000);
}
