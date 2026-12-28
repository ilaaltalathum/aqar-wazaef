"""تقسيم فهرس الأدوية: أول صفحة + صفحات ١٠٠٠ صف، بنفس شكل الأعمدة."""
import json, io, os, sys

SRC = 'med/eg/medicines-index.json'
OUT = 'med/eg'
PER = 1000

d = json.load(io.open(SRC, encoding='utf-8'))
cols = d.get('columns') or {}
n = len(cols.get('id') or [])
if n <= 0:
    raise SystemExit('split_med: no rows in %s' % SRC)

pages = (n + PER - 1) // PER
os.makedirs(os.path.join(OUT, 'pages'), exist_ok=True)

def slice_cols(a, b):
    return {k: (v[a:b] if isinstance(v, list) else v) for k, v in cols.items()}

first = {k: v for k, v in d.items() if k != 'columns'}
first['columns'] = slice_cols(0, PER)
first['pages'] = pages
first['page_size'] = PER
first['rows_total'] = n
io.open(os.path.join(OUT, 'medicines-index-first.json'), 'w', encoding='utf-8').write(
    json.dumps(first, ensure_ascii=False, separators=(',', ':')))

for p in range(2, pages + 1):
    a = (p - 1) * PER
    part = {'columns': slice_cols(a, min(a + PER, n)), 'page': p}
    io.open(os.path.join(OUT, 'pages', 'page-%d.json' % p), 'w', encoding='utf-8').write(
        json.dumps(part, ensure_ascii=False, separators=(',', ':')))

fb = os.path.getsize(os.path.join(OUT, 'medicines-index-first.json'))
tot = sum(os.path.getsize(os.path.join(OUT, 'pages', f)) for f in os.listdir(os.path.join(OUT, 'pages')))
print('rows %d | pages %d | first %.2f MB | rest %.2f MB | old %.2f MB' % (
    n, pages, fb / 1048576, tot / 1048576, os.path.getsize(SRC) / 1048576))
