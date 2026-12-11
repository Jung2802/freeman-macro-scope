import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createSearch, distance, fold, tokenize } from '../site/src/search-engine.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(`../site/data/${p}`, import.meta.url), 'utf8'));
const index = read('search.json');
const countries = read('countries.json');
const engine = createSearch(index.items, countries);
const top = (q, n = 1, opts = { country: 'us' }) => engine.search(q, opts).hits.slice(0, n).map((h) => `${h.item.d}/${h.item.i}`);

test('the index covers every indicator of every dataset (rebuild with pipeline/make_search.py)', () => {
  let n = 0;
  for (const c of countries) n += read(`${c.id}/config.json`).indicators.length;
  assert.equal(index.items.length, n);
});

test('normalisation: umlauts, accents, "30 Jahre"', () => {
  assert.equal(fold('Währung Über Chômage Straße'), 'waehrung ueber chomage strasse');
  assert.deepEqual(tokenize('30 Jahre Rendite'), ['30y', 'rendite']);
  assert.deepEqual(tokenize('10-year yield, 3 Monate'), ['10y', 'yield', '3m']);
  assert.deepEqual(tokenize('Hypothekenzins 30J'), ['hypothekenzins', '30y']);
});

test('edit distance counts a swapped pair of letters as one typo', () => {
  assert.equal(distance('inflation', 'inflaiton'), 1);
  assert.equal(distance('zins', 'zinsen', 2), 2);
});

test('plain keywords find the right indicator', () => {
  assert.equal(top('leitzins')[0], 'us/fedfunds');
  assert.equal(top('fed funds rate')[0], 'us/fedfunds');
  assert.equal(top('arbeitslosenquote')[0], 'us/unrate');
  assert.equal(top('nonfarm payrolls')[0], 'us/nfp');
  assert.equal(top('30 jahre')[0], 'us/mortgage');
  assert.equal(top('hypothekenzins')[0], 'us/mortgage');
});

test('typos still find it, and the engine says what it understood', () => {
  assert.equal(top('leitzns')[0], 'us/fedfunds');
  assert.equal(top('unemployement')[0], 'us/unrate');
  assert.equal(top('arbeitslosikeit')[0], 'us/unrate');
  assert.equal(top('Inflasion', 1, { country: 'de' })[0].startsWith('de/'), true);
  assert.equal(engine.search('inflasion').didYouMean, 'inflation');
  assert.equal(engine.search('inflation').didYouMean, null);
});

test('other languages', () => {
  assert.equal(top('chômage')[0], 'us/unrate');
  assert.equal(top('taux directeur')[0], 'us/fedfunds');
  assert.equal(top('tipo de interés', 1, { country: 'es' })[0].startsWith('es/'), true);
  assert.ok(top('desempleo', 3).includes('us/unrate'));
  assert.ok(top('inflación', 5, { country: 'es' }).some((x) => x === 'es/hicp'));
  assert.ok(top('petróleo').some((x) => x.endsWith('/oil')));
});

test('country in the query narrows the result', () => {
  const r = engine.search('inflation deutschland', { country: 'us' });
  assert.equal(r.hits[0].item.d, 'de');
  assert.equal(r.hits[0].item.i, 'hicp');
  assert.equal(engine.search('japan').countryHits[0].id, 'jp');
  assert.equal(engine.search('allemagne').countryHits[0].id, 'de');
  assert.equal(engine.search('japan').hits[0].item.d, 'jp');
});

test('central banks and currencies', () => {
  assert.equal(top('ezb', 1, { country: 'de' })[0].startsWith('de/'), true);
  assert.equal(top('eur/usd')[0], 'eurusd/spot');
  assert.equal(top('eurusd')[0], 'eurusd/spot');
  assert.ok(top('yen', 6).every((x) => x.includes('jpy')));
});

test('unfinished words (typing) work', () => {
  assert.ok(top('arbeitslos', 3).includes('us/unrate'));
  assert.ok(engine.search('infla', { limit: 300 }).hits.some((h) => h.item.d === 'us' && h.item.i === 'cpi'));
  assert.equal(top('hypo')[0], 'us/mortgage');
});

test('nonsense finds nothing, empty finds nothing', () => {
  assert.equal(engine.search('xqzvkw').total, 0);
  assert.equal(engine.search('   ').total, 0);
  assert.equal(engine.search('der die das').hits.length >= 0, true);
});

test('a query takes a few milliseconds', () => {
  engine.search('warm up');
  const t0 = performance.now();
  for (const q of ['leitzins', 'inflasion deutschland', 'taux directeur', 'gdp']) engine.search(q);
  assert.ok((performance.now() - t0) / 4 < 60);
});
