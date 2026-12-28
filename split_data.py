#!/usr/bin/env python3
"""data-core.json: نفس data.json من غير مصفوفة الشقق (2.9 ميجا).
الشقق بتيجي من apt/index.json (375 كيلو) اللي التطبيق بيحمّله عند الطلب."""
import json, io, os
src = "data.json"
out = "data-core.json"
d = json.load(io.open(src, encoding="utf-8"))
apts = d.pop("apartments", None)
io.open(out, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
print("data-core.json %d bytes (apartments dropped: %d)" % (os.path.getsize(out), len(apts or [])))

# ---------- تقسيم الملفات الكبيرة لصفحات ٦٠ عنصر ----------
# المبدأ: التقسيم بيتعمل من الملف اللي في الريبو وقت كل نشر، فلو المولّد الخارجي
# كتب ملف جديد، النشر الجاي بيقسّمه من جديد — الصفحات مستحيل تبقى قديمة.
PER = 60
PAGED = [
    ("jewelry.json", "items", "jewelry-pages"),
    ("news.json", None, "news-pages"),
    ("initiatives.json", None, "initiatives-pages"),
    ("cross.json", "rows", "cross-pages"),
    ("offers/compare.json", "items", "compare-pages"),
    ("shoes.json", "items", "shoes-pages"),
]

def _split(src, key, outdir):
    if not os.path.exists(src):
        raise SystemExit("split: MISSING source %s" % src)
    d = json.load(io.open(src, encoding="utf-8"))
    meta = {}
    if key is None:
        arr = d if isinstance(d, list) else None
    else:
        arr = d.get(key) if isinstance(d, dict) else None
        if isinstance(d, dict):
            # بنشيل المصفوفة الكبيرة بس. أي حاجة تانية (زي shops في المشغولات) لازم تفضل،
            # وإلا الفلاتر بتكسر. بنقصّها بس لو حجمها كبر أوي.
            meta = {k: v for k, v in d.items() if k != key}
            try:
                if len(json.dumps(meta, ensure_ascii=False)) > 150000:
                    meta = {k: v for k, v in meta.items() if not isinstance(v, list)}
            except Exception:
                pass
    if not isinstance(arr, list) or not arr:
        raise SystemExit("split: %s has no usable array (%s)" % (src, key))
    n = len(arr)
    pages = (n + PER - 1) // PER
    files = ["first.json"] + ["page-%d.json" % i for i in range(2, pages + 1)]
    if not os.path.isdir(outdir):
        os.makedirs(outdir)
    for i in range(pages):
        chunk = arr[i * PER:(i + 1) * PER]
        obj = {"page": i + 1}
        if i == 0:
            m = dict(meta)
            m["pages"] = {"per_page": PER, "pages": pages, "total": n, "files": files, "source": src}
            obj["meta"] = m
        obj[key if key else "items"] = chunk
        fn = os.path.join(outdir, files[i])
        io.open(fn, "w", encoding="utf-8").write(json.dumps(obj, ensure_ascii=False, separators=(",", ":")))
    tot = sum(os.path.getsize(os.path.join(outdir, f)) for f in files)
    print("%s -> %s: %d pages, %d items, first %d KB, total %d KB" % (
        src, outdir, pages, n,
        os.path.getsize(os.path.join(outdir, "first.json")) // 1024, tot // 1024))

for _s, _k, _o in PAGED:
    _split(_s, _k, _o)
