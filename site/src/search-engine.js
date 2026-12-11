// The search engine: pure functions, no DOM, so it can be tested with node.
//
//   const engine = createSearch(items, countries);
//   engine.search('leitzns deutschland', { country: 'us' })  →  { hits, countryHits, didYouMean, tokens }
//
// What it does, roughly in the order a query goes through it:
//   1. Normalises text (case, accents, ß/ä/ö/ü, "30 Jahre" → "30y"), splits it into words, drops filler words.
//   2. Every indicator is indexed in several fields (title, code, keywords, country, category, description).
//      The keywords come from search-terms.js: synonyms in German, English, French, Spanish, Italian, …
//   3. Each query word is matched against all indexed words: exact, same stem, beginning of a word (while
//      typing), part of a compound ("zins" in "Leitzins"), and with typos (edit distance).
//   4. Indicators are ranked by how many of the words they answer and where (title beats description).

import { GROUPS, CURRENCIES, PAIR_WORDS, CENTRAL_BANKS, COUNTRY_ALIASES, STOPWORDS } from './search-terms.js';

// ── text normalisation ─────────────────────────────────────────────────────
const UNIT_RE = /(\d+)\s*-?\s*(?:y|yr|yrs|year|years|jahr\w*|jaehrig\w*|j|ans|an|anos|ano|anni|anno|jaar)\b/g;
const MONTH_RE = /(\d+)\s*-?\s*(?:m|mo|mon|month|months|monat\w*|mois|meses|mesi|maanden)\b/g;

export function fold(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')   // German spellings: ä = ae …
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')                                  // é → e, ñ → n …
    .replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i');
}

// "30 Jahre" / "30-year" / "30J" → "30y", "3 Monate" → "3m"
function units(s) {
  return s.replace(UNIT_RE, '$1y').replace(MONTH_RE, '$1m');
}

// Light stemming for German, English, French, Spanish, Italian plurals and endings.
export function stem(w) {
  if (w.length < 5 || /\d/.test(w)) return w;
  let s = w;
  s = s.replace(/(ies)$/, 'y').replace(/(ations|ation)$/, 'at').replace(/(ments|ment)$/, 'ment');
  if (s.length > 5) s = s.replace(/(ungen|ung|keit|heit|lich|isch|ing|ed)$/, '');
  if (s.length > 4) s = s.replace(/(en|er|es|e|n|s)$/, '');
  return s.length >= 3 ? s : w;
}

const WORDS = /[\p{L}\p{N}]+/gu;
export function tokenize(text) {
  return (units(fold(text)).match(WORDS) || []);
}

const hasDigit = (w) => /\d/.test(w);

// Optimal string alignment distance (insert, delete, replace, swap of neighbours), stops early above `max`.
export function distance(a, b, max = 2) {
  if (a === b) return 0;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  let prev2 = new Array(lb + 1).fill(0);
  let prev = Array.from({ length: lb + 1 }, (_, j) => j);
  for (let i = 1; i <= la; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[lb];
}

// How well a typed word `q` fits an indexed word `v` (0 = not at all, 1 = identical).
// `typed` marks the word being typed right now, which may still be unfinished.
export function wordMatch(q, v, qs = stem(q), vs = stem(v)) {
  if (q === v) return 1;
  if (qs === vs) return 0.95;
  const digits = hasDigit(q) || hasDigit(v);
  if (digits) return /^\d+$/.test(q) && q.length >= 2 && v.startsWith(q) && /^[a-z]/.test(v.slice(q.length)) ? 0.8 : 0;
  const n = q.length;
  if (n >= 2 && (v.startsWith(q) || (qs.length >= 3 && vs.startsWith(qs)))) {
    const base = n >= 4 ? 0.9 : n === 3 ? 0.78 : 0.55;
    return base * (0.88 + 0.12 * Math.min(1, n / v.length));
  }
  if (n >= 4 && v.length > n && v.includes(q)) return v.endsWith(q) ? 0.72 : 0.62;
  if (v.length >= 5 && n > v.length && q.includes(v)) return 0.55;
  if (n >= 4) {
    const k = n >= 8 ? 2 : 1;
    const d = Math.min(distance(q, v, k), distance(qs, vs, k));
    if (d <= k) return d === 0 ? 0.95 : d === 1 ? 0.72 : 0.6;
    if (n >= 5 && v.length > n && distance(q, v.slice(0, n), 1) <= 1) return 0.55;    // typo in a word that is still being typed
  }
  return 0;
}

// ── the index ───────────────────────────────────────────────────────────────
const FIELD_WEIGHT = { title: 1, name: 0.92, code: 0.95, country: 0.9, kw: 0.8, cat: 0.5, desc: 0.35 };

export function createSearch(items, countries = []) {
  const cinfo = new Map(countries.map((c) => [c.id, c]));
  const isPair = (id) => !cinfo.get(id)?.continent;
  const docs = [];
  const vocab = new Map();          // word → { stem, postings: Map(docIndex → weight), shown, count }

  const add = (docIdx, word, weight, shown) => {
    if (!word) return;
    let e = vocab.get(word);
    if (!e) { e = { stem: stem(word), postings: new Map(), shown: shown || word, count: 0 }; vocab.set(word, e); }
    e.count++;
    if ((e.postings.get(docIdx) || 0) < weight) e.postings.set(docIdx, weight);
  };
  const addText = (docIdx, text, field, shownSource, wmul = 1) => {
    const w = FIELD_WEIGHT[field] * wmul;
    const shown = shownSource ? String(shownSource).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean) : [];
    const words = tokenize(text);
    words.forEach((t, k) => add(docIdx, t, w, field === 'desc' ? null : (shown.length === words.length ? shown[k] : t)));
  };

  // group triggers, normalised once
  const groups = GROUPS.map((g) => ({
    ...g,
    trig: g.t.map((p) => tokenize(p).map(stem)),
    not: new Set((g.n || []).flatMap((p) => tokenize(p).map(stem))),
    words: g.w.replace(/\s+/g, ' ').trim(),
  }));

  items.forEach((it, idx) => {
    const c = cinfo.get(it.d);
    const pair = isPair(it.d);
    const titleText = [it.n[0], it.n[1], it.s[0], it.s[1]].join(' ');
    const titleSet = new Set(tokenize(titleText).map(stem));
    const doc = { idx, it, pair, titleFold: tokenize(titleText).join(' ') };
    docs.push(doc);

    // "Debt / GDP" is about debt: what stands after the slash counts less
    for (const [field, pair2] of [['title', it.s], ['name', it.n]]) {
      for (const lang of pair2) {
        const [main, ...rest] = lang.split(/\s\/\s/);
        addText(idx, main, field, main);
        if (rest.length) addText(idx, rest.join(' '), field, rest.join(' '), 0.8);
      }
    }
    doc.words = tokenize(it.s[1]).length;
    addText(idx, `${it.c} ${it.r}`, 'code');
    addText(idx, `${it.k[0]} ${it.k[1]}`, 'cat');
    addText(idx, `${it.x[0]} ${it.x[1]}`, 'desc');

    // country: names, other names, and for a pair its currencies
    if (pair) {
      const code = (c?.name?.en || it.d).replace(/[^A-Za-z]/g, '').toUpperCase();
      const parts = [code.slice(0, 3), code.slice(3, 6)];
      addText(idx, `${c?.name?.en || it.d} ${code}`, 'country');
      addText(idx, `${parts.map((p) => CURRENCIES[p] || '').join(' ')}`, 'kw');
      addText(idx, PAIR_WORDS, 'kw');
    } else {
      addText(idx, `${c?.name?.de || ''} ${c?.name?.en || ''} ${COUNTRY_ALIASES[it.d] || ''} ${c?.currency || ''}`, 'country');
    }

    // synonyms
    for (const g of groups) {
      if (g.trig.some((p) => p.every((w) => titleSet.has(w))) && ![...g.not].some((w) => titleSet.has(w))) {
        addText(idx, g.words, 'kw');
        if (g.cb && CENTRAL_BANKS[it.d]) addText(idx, CENTRAL_BANKS[it.d], 'kw');
      }
    }
  });

  // Shown form of a word for "did you mean": the most frequent spelling in titles and keywords.
  const entries = [...vocab.entries()];

  function parse(query) {
    const all = tokenize(query);
    const rest = all.filter((w) => !STOPWORDS.has(w));
    return rest.length ? rest : all;
  }

  // which indexed words answer a typed word (cached per query)
  function expand(q, cache) {
    if (cache.has(q)) return cache.get(q);
    const qs = stem(q);
    const hits = [];
    for (const [v, e] of entries) {
      const m = wordMatch(q, v, qs, e.stem);
      if (m >= 0.5) hits.push({ v, m, e });
    }
    cache.set(q, hits);
    return hits;
  }

  function search(query, { country = null, limit = 80 } = {}) {
    const tokens = parse(query);
    if (!tokens.length) return { hits: [], countryHits: [], didYouMean: null, tokens, total: 0 };
    const cache = new Map();
    const T = tokens.length;
    const perDoc = new Map();          // doc → array of best score per token
    const fuzzyOnly = [];              // tokens answered only through a typo

    tokens.forEach((q, ti) => {
      const hits = expand(q, cache);
      let best = null;
      for (const { v, m, e } of hits) {
        if (!best || m > best.m || (m === best.m && e.count > best.e.count)) best = { v, m, e };
        for (const [d, w] of e.postings) {
          const s = m * w;
          let arr = perDoc.get(d);
          if (!arr) { arr = new Array(T).fill(0); perDoc.set(d, arr); }
          if (s > arr[ti]) arr[ti] = s;
        }
      }
      // a typo: the best answer is not a clean hit, and it is a real title/keyword word
      const last = ti === T - 1;
      const clean = hits.some((h) => h.m >= 0.95 || (last && h.v.startsWith(q)));
      if (!clean && best && best.m >= 0.55) fuzzyOnly.push({ q, shown: best.e.shown, ti });
    });

    // a whole query that names a country → a link to the country page
    const countryHits = [];
    for (const c of countries) {
      if (!c.continent) continue;
      const names = tokenize(`${c.name.de} ${c.name.en} ${COUNTRY_ALIASES[c.id] || ''}`);
      const ok = tokens.every((q) => names.some((n) => wordMatch(q, n) >= 0.78));
      if (ok) countryHits.push(c);
    }

    const named = new Set(countryHits.map((c) => c.id));
    const phrase = tokens.join(' ');
    const scored = [];
    for (const [d, arr] of perDoc) {
      const matched = arr.filter((s) => s >= 0.3).length;
      if (!matched) continue;
      const coverage = matched / T;
      let score = (arr.reduce((a, b) => a + b, 0) / T) * coverage * coverage;
      const doc = docs[d];
      if (doc.titleFold.includes(phrase)) score += 0.25;
      score /= 1 + 0.04 * Math.max(0, doc.words - 1);                       // the plainer title wins a tie
      if (doc.pair && doc.it.i === 'spot' && coverage === 1) score *= 1.2;      // naming a pair finds its exchange rate first
      else if (doc.pair) score *= 0.9;                                           // currency pairs only after the country's own indicators
      if (named.has(doc.it.d)) score *= 1.35;                               // the query names this country
      else if (country && doc.it.d === country) score *= 1.12;
      scored.push({ doc, score, coverage, arr });
    }
    scored.sort((a, b) => b.score - a.score || a.doc.idx - b.doc.idx);

    const full = scored.filter((s) => s.coverage === 1);
    let list = full.length >= 6 || T === 1 ? full : [...full, ...scored.filter((s) => s.coverage < 1 && s.coverage >= 0.5)].sort((a, b) => b.coverage - a.coverage || b.score - a.score);
    if (list.length && T === 1) list = list.filter((s) => s.score >= Math.max(0.2, list[0].score * 0.22));

    let didYouMean = null;
    if (fuzzyOnly.length) {
      const fix = new Map(fuzzyOnly.map((f) => [f.ti, f.shown]));
      const text = tokens.map((q, i) => fix.get(i) || q).join(' ');
      if (fold(text) !== fold(query).trim()) didYouMean = text;
    }
    return { hits: list.slice(0, limit).map((s) => ({ item: s.doc.it, score: s.score, pair: s.doc.pair })), total: list.length, countryHits, didYouMean, tokens };
  }

  // Does a displayed word belong to the query (for highlighting)?
  function matches(tokens, word) {
    const w = fold(word);
    return tokens.some((q) => wordMatch(q, w) >= 0.7);
  }

  const counts = new Map();
  for (const it of items) counts.set(it.d, (counts.get(it.d) || 0) + 1);

  return { search, matches, counts, size: docs.length, vocabSize: vocab.size };
}
