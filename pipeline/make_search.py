#!/usr/bin/env python3
"""Builds site/data/search.json – the compact index behind the site search.

One entry per indicator of every dataset (country or currency pair), taken from
site/data/<id>/config.json. Run after fetch.py (the workflow does this); the index
depends only on the configuration, not on the numbers.
"""
import glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'site', 'data')


def clip(text, n):
    text = re.sub(r'\s+', ' ', text or '').strip()
    return text if len(text) <= n else text[:n].rsplit(' ', 1)[0]


def main():
    items = []
    for path in sorted(glob.glob(os.path.join(DATA, '*', 'config.json'))):
        cfg = json.load(open(path, encoding='utf-8'))
        cats = {c['id']: c['name'] for c in cfg.get('categories', [])}
        for ind in cfg.get('indicators', []):
            cat = cats.get(ind.get('category'), {})
            fred = ' '.join(v.get('fred', '') for v in (ind.get('inputs') or {}).values() if isinstance(v, dict))
            items.append({
                'd': cfg['id'],                                   # dataset (country or pair)
                'i': ind['id'],
                'c': ind.get('code', ''),
                'n': [ind['name'].get('de', ''), ind['name'].get('en', '')],
                's': [ind.get('short', ind['name']).get('de', ''), ind.get('short', ind['name']).get('en', '')],
                'k': [cat.get('de', ''), cat.get('en', '')],
                'u': [(ind.get('unit') or {}).get('de', ''), (ind.get('unit') or {}).get('en', '')],
                'f': ind.get('frequency', ''),
                'p': ind.get('decimals', 1),
                'x': [clip((ind.get('description') or {}).get('de'), 240), clip((ind.get('description') or {}).get('en'), 240)],
                'r': fred,
            })
    out = os.path.join(DATA, 'search.json')
    with open(out, 'w', encoding='utf-8') as fh:
        json.dump({'v': 1, 'items': items}, fh, ensure_ascii=False, separators=(',', ':'))
    print(f'search index: {len(items)} indicators, {os.path.getsize(out) // 1024} KB')


if __name__ == '__main__':
    main()
