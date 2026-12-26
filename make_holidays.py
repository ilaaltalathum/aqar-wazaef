#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني holidays.json من صفحة العطلات الرسمية على موقع رئاسة الجمهورية.
لو الصفحة ما رجعتش أو اتغيّرت، بيسيب آخر نسخة محفوظة زي ما هي (fallback)."""
import json, io, os, re, sys, datetime, urllib.request

SRC = ("https://www.presidency.eg/ar/%D9%85%D8%B5%D8%B1/"
       "%D8%A7%D9%84%D8%B9%D8%B7%D9%84%D8%A7%D8%AA-%D8%A7%D9%84%D8%B1%D8%B3%D9%85%D9%8A%D8%A9/")
OUT = "holidays.json"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/125.0 Safari/537.36")

AR = {"٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9"}
MONTHS = {"يناير": 1, "فبراير": 2, "مارس": 3, "أبريل": 4, "مايو": 5, "يونيو": 6,
          "يوليو": 7, "أغسطس": 8, "سبتمبر": 9, "أكتوبر": 10, "نوفمبر": 11, "ديسمبر": 12}
WD = {"الأحد": 6, "الإثنين": 0, "الاثنين": 0, "الثلاثاء": 1, "الأربعاء": 2,
      "الخميس": 3, "الجمعة": 4, "السبت": 5}


def _num(s):
    return int("".join(AR.get(c, c) for c in s))


def fetch():
    req = urllib.request.Request(SRC, headers={"User-Agent": UA, "Accept-Language": "ar"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8", "replace")


def text_of(html):
    html = re.sub(r"<script[\s\S]*?</script>", " ", html, flags=re.I)
    html = re.sub(r"<style[\s\S]*?</style>", " ", html, flags=re.I)
    html = re.sub(r"<br\s*/?>|</p>|</div>|</li>|</h\d>", "\n", html, flags=re.I)
    html = re.sub(r"<[^>]+>", " ", html)
    html = html.replace("&nbsp;", " ").replace("&amp;", "&")
    return "\n".join(l.strip() for l in html.splitlines() if l.strip())


def parse(txt):
    year = None
    m = re.search(r"لعام\s*([٠-٩]{4})", txt)
    if m:
        year = _num(m.group(1))
    if not year:
        year = datetime.date.today().year
    lines = [l for l in txt.splitlines() if l.strip()]
    pat = re.compile(
        r"^(ال[\u0600-\u06FF]+)\s+([٠-٩]{2})\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)"
        r"\s*(?:-\s*(ال[\u0600-\u06FF]+)\s+([٠-٩]{2})\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر))?\s*$")
    items, i = [], 0
    single = re.compile(
        r"^(ال[\u0600-\u06FF]+)\s+([٠-٩]{2})\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)\s*$")
    dash = ("-", "–", "—", "‐", "‑")
    def d_of(day, mon):
        return datetime.date(year, MONTHS[mon], _num(day))
    while i < len(lines):
        m1 = single.match(lines[i])
        if not m1:
            i += 1
            continue
        d1 = d_of(m1.group(2), m1.group(3))
        d2, name, step = d1, None, 2
        # هل بعد اليوم ده شرطة + يوم تاني؟ يبقى مدى
        j = i + 1
        WD_ONLY = re.compile(r"^ال[\u0600-\u06FF]+$")
        while j < len(lines):
            t = lines[j].strip()
            if (not t) or (t in dash) or WD_ONLY.match(t):
                j += 1
                continue
            break
        m3 = re.match(r"^([٠-٩]{2})\s+(يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)$", lines[j].strip()) if j < len(lines) else None
        if j > i + 1 and m3 and j + 1 < len(lines):
            d2 = d_of(m3.group(1), m3.group(2))
            name = lines[j + 1]
            step = (j + 2) - i
        elif i + 1 < len(lines):
            name = lines[i + 1]
        i += step
        if not name or name.strip() in dash:
            continue                      # بند من غير اسم: مايتعرضش خالص
        items.append({"date": d1.isoformat(), "end_date": d2.isoformat(),
                      "days": (d2 - d1).days + 1, "name": name.strip()})
    return year, items


def main():
    try:
        txt = text_of(fetch())
        year, items = parse(txt)
        if not items:
            raise ValueError("no items parsed")
        stamp = datetime.datetime.now().astimezone().isoformat(timespec="seconds")
        data = {"source_url": SRC, "source_name": "رئاسة الجمهورية — العطلات الرسمية",
                "year": year, "fetched_at": stamp, "items": items}
        # سنة ٢٠٢٧ مكتوبة بإيدينا من مصادر رسمية (المعهد الفلكي + قرار وزاري ٢٩٤/٢٠٢٥)
        # وبتتحفظ في holidays-2027.json — مش بتتلمس من السحب التلقائي.
        block = {"year": year, "source_url": SRC,
                 "source_name": "رئاسة الجمهورية — العطلات الرسمية",
                 "fetched_at": stamp, "items": items}
        years = [block]
        try:
            nxt = json.load(io.open("holidays-2027.json", encoding="utf-8"))
            if nxt.get("items"):
                years.append(nxt)
        except Exception as e:
            print("holidays: no 2027 file (%s)" % e)
        data["years"] = years
        io.open(OUT, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, indent=1))
        print("holidays:", len(items), "for", year, "+", len(data["years"])-1, "curated year(s)")
        return 0
    except Exception as e:
        # fallback: آخر نسخة محفوظة تفضل زي ما هي
        print("holidays: fetch/parse failed (%s) — keeping the saved copy" % e)
        return 0


if __name__ == "__main__":
    sys.exit(main())
