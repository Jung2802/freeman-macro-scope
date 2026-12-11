import { t, L, getLang, setLang, LANGS } from './i18n.js';
import { loadCountries } from './data.js';
import { esc } from './format.js';
import { SITE } from './site-config.js';
import { adSlot, fillAds } from './ads.js';
import { renderOverview } from './views/overview.js';
import { renderIndicator } from './views/indicator.js';
import { renderCompare } from './views/compare.js';
import { renderPage } from './views/pages.js';
import { renderWorld } from './views/world.js';
import { searchButton, initSearch, refreshSearch } from './search-ui.js';
import { initCosmos, reveal, setEarth, preloadEarths } from './cosmos.js';

const app = document.getElementById('app');
const PAGES = new Set(['methodik', 'quellen', 'impressum', 'datenschutz', 'disclaimer', 'pro']);
let cleanup = () => {};
let countries = [{ id: SITE.defaultCountry, name: { de: 'USA', en: 'United States' } }];
let country = SITE.defaultCountry;
let land = (() => { try { return localStorage.getItem('fms.land'); } catch { return null; } })();
const saveLand = () => { try { localStorage.setItem('fms.land', land); } catch { /* private mode */ } };

// Routes: #/  #/us  #/us/<indicator>[/<tab>]  #/us/compare?a=..&b=..  #/world  #/<page>
function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query);
  if (!parts.length) return { view: 'overview', country };
  if (PAGES.has(parts[0])) return { view: 'page', name: parts[0], country };
  if (parts[0] === 'world') return { view: 'world', country };
  const c = countries.some((x) => x.id === parts[0]) ? parts[0] : null;
  if (!c) return { view: 'page', name: '404', country };
  if (!parts[1]) return { view: 'overview', country: c };
  if (parts[1] === 'compare') return { view: 'compare', country: c, params };
  return { view: 'indicator', country: c, id: parts[1], tab: parts[2] };
}

// Every dataset lists where it appears in the selector: land → group → (exogenous only) comparison currency.
const entries = () => countries.flatMap((c) => (c.selector?.length ? c.selector : [{ land: c.id, landName: c.name, group: 'endogenous' }]).map((s) => ({ ...s, id: c.id })));
const GROUPS = ['endogenous', 'exogenous'];

function currentEntry() {
  const all = entries();
  return all.find((e) => e.id === country && e.land === land) || all.find((e) => e.id === country) || all[0];
}

function pick({ land: l, group: g, vs }) {
  const all = entries().filter((e) => e.land === l);
  return all.find((e) => e.group === g && (!vs || e.vs === vs)) || all.find((e) => e.group === g) || all[0];
}

// The country menu, grouped by continent (the order inside a group follows countries.json).
const CONTINENTS = ['europe', 'north-america', 'south-america', 'asia', 'oceania', 'africa'];
function landOptions(lands, cur, opt) {
  const cont = (id) => countries.find((c) => c.id === id)?.continent || 'other';
  const groups = [...CONTINENTS, 'other'].map((k) => [k, lands.filter(([id]) => cont(id) === k)]).filter(([, l]) => l.length);
  return groups.map(([k, l]) => `<optgroup label="${esc(t('cont.' + k))}">${l.map(([id, n]) => opt(id, L(n), id === cur.land)).join('')}</optgroup>`).join('');
}

function selectors() {
  const cur = currentEntry();
  if (!cur) return '';
  const all = entries();
  const lands = [...new Map(all.map((e) => [e.land, e.landName])).entries()];
  const groupsHere = new Set(all.filter((e) => e.land === cur.land).map((e) => e.group));
  const vsHere = all.filter((e) => e.land === cur.land && e.group === 'exogenous');
  const opt = (v, label, sel, dis) => `<option value="${esc(v)}"${sel ? ' selected' : ''}${dis ? ' disabled' : ''}>${esc(label)}</option>`;
  return `
    <label class="sr-only" for="land-sel">${t('nav.country')}</label>
    <select id="land-sel" title="${esc(t('nav.country'))}">${landOptions(lands, cur, opt)}</select>
    <label class="sr-only" for="group-sel">${t('nav.group')}</label>
    <select id="group-sel" title="${esc(t('nav.group'))}">${GROUPS.map((g) => opt(g, t('group.' + g) + (groupsHere.has(g) ? '' : ` (${t('nav.soon')})`), g === cur.group, !groupsHere.has(g))).join('')}</select>
    ${cur.group === 'exogenous' ? `<label class="sr-only" for="vs-sel">${t('nav.vs')}</label>
    <select id="vs-sel" title="${esc(t('nav.vs'))}">${vsHere.map((e) => opt(e.vs, `${t('nav.vsShort')} ${e.vs}`, e.vs === cur.vs)).join('')}</select>` : ''}`;
}

function header() {
  const r = parseRoute();
  const nav = [
    [`#/${country}`, t('nav.overview'), r.view === 'overview' || r.view === 'indicator'],
    [`#/${country}/compare`, t('nav.compare'), r.view === 'compare'],
    ['#/world', t('nav.world'), r.view === 'world'],
    ['#/methodik', t('nav.method'), r.name === 'methodik'],
    ['#/quellen', t('nav.sources'), r.name === 'quellen'],
  ];
  document.getElementById('topbar').innerHTML = `
    <a class="brand" href="#/${country}" aria-label="${SITE.name}">
      <img src="assets/img/logo-freeman.png" alt="Freeman" width="774" height="102">
      <span class="brand-sub">Macroscope</span>
    </a>
    <nav class="mainnav">${nav.map(([h, n, a]) => `<a href="${h}" class="${a ? 'active' : ''}">${n}</a>`).join('')}</nav>
    <div class="top-controls">
      ${searchButton()}
      ${selectors()}
      <div class="lang-switch" role="group" aria-label="${esc(t('nav.lang'))}">${LANGS.map((l) => `<button data-lang="${l}" class="${l === getLang() ? 'active' : ''}">${l.toUpperCase()}</button>`).join('')}</div>
    </div>`;
}

function footer() {
  document.getElementById('footer').innerHTML = `
    ${adSlot('footer')}
    <div class="foot-inner">
      <div class="foot-brand">
        <img src="assets/img/logo.png" alt="${SITE.name}" width="774" height="157" loading="lazy">
        <p>${t('app.tagline')}. ${t('foot.disclaimer')}</p>
        <p class="muted">${t('foot.data')}</p>
      </div>
      <nav class="foot-links">
        <a href="#/methodik">${t('nav.method')}</a><a href="#/quellen">${t('nav.sources')}</a>
        <a href="#/disclaimer">${t('legal.disclaimer')}</a><a href="#/datenschutz">${t('legal.privacy')}</a><a href="#/impressum">${t('legal.imprint')}</a>
      </nav>
    </div>`;
  fillAds(document.getElementById('footer'));
}

let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
  const r = parseRoute();
  if (r.country) country = r.country;
  if (!entries().some((e) => e.id === country && e.land === land)) land = entries().find((e) => e.id === country)?.land ?? null;
  header();
  // the earth shows the selected country's continent; currency pairs and the radar get the neutral one
  setEarth(r.view === 'world' ? 'neutral' : countries.find((c) => c.id === country)?.continent || 'neutral');
  cleanup();
  cleanup = () => {};
  // The view is attached before rendering so charts measure a real container.
  const view = document.createElement('div');
  view.className = 'view';
  view.innerHTML = `<div class="loading"><div class="spinner"></div>${t('app.loading')}</div>`;
  app.replaceChildren(view);
  window.scrollTo({ top: 0 });
  try {
    const fn = { overview: renderOverview, indicator: renderIndicator, compare: renderCompare, world: renderWorld }[r.view] || renderPage;
    const c = await fn(view, r);
    if (seq !== renderSeq) { c?.(); return; }
    const unreveal = reveal(view);
    cleanup = () => { c?.(); unreveal(); };
    if (!['indicator', 'compare', 'world'].includes(r.view)) document.title = `${SITE.name} · ${t('app.tagline')}`;
  } catch (err) {
    console.error(err);
    if (seq === renderSeq) view.innerHTML = `<div class="empty">${t('err.load')}<br><small class="muted">${esc(err.message)}</small></div>`;
  }
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-lang]');
  if (!b) return;
  setLang(b.dataset.lang);
  footer();
  refreshSearch();
  render();
});
document.addEventListener('change', (e) => {
  const cur = currentEntry();
  if (!cur) return;
  let next = null;
  if (e.target.id === 'land-sel') next = pick({ land: e.target.value, group: cur.group, vs: cur.vs });
  else if (e.target.id === 'group-sel') next = pick({ land: cur.land, group: e.target.value });
  else if (e.target.id === 'vs-sel') next = pick({ land: cur.land, group: 'exogenous', vs: e.target.value });
  if (!next) return;
  land = next.land;
  saveLand();
  if (next.id === country) header();
  else location.hash = `#/${next.id}`;
});
window.addEventListener('hashchange', render);

(async function init() {
  document.documentElement.lang = getLang();
  initCosmos();
  initSearch({ country: () => country });
  try { countries = await loadCountries(); } catch { /* keep default */ }
  footer();
  await render();
  setTimeout(() => preloadEarths([...new Set(countries.map((c) => c.continent || 'neutral'))]), 2500);
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    // When a new deploy's worker takes over an already-controlled page, reload once so it shows the new version.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => reg.update()).catch(() => {});
  }
})();
