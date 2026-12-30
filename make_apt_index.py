#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""apt-index.json — فهرس فلترة خفيف لكل الشقق (2999) منفصل عن داتا الكروت.
كل صف: [id, kind, deal, rooms, finish, price, areaText, titleText]
"""
import json, io, re

def norm(s):
    s = str(s or "")
    for a, b in (("أ","ا"),("إ","ا"),("آ","ا"),("ى","ي"),("ة","ه")):
        s = s.replace(a, b)
    return re.sub(r"\s+", " ", s).strip()

src = json.load(io.open("apt/index.json", encoding="utf-8"))
rows = src.get("items") or src.get("apartments") or []
out = []
for r in rows:
    area = r.get("area_name") or r.get("area") or ""
    sub = r.get("district_title") or r.get("district_registered") or ""
    kind = r.get("kind") or "apartment"
    deal = r.get("deal") or "sale"
    rooms = r.get("rooms")
    finish = r.get("finish")
    price = r.get("price")
    title = " ".join([str(r.get("property_type") or ""), str(area)]).strip()
    desc = (r.get("description") or "")[:45]
    out.append([r.get("id"), kind, deal, rooms, finish, (int(price) if isinstance(price,(int,float)) else price), (area + " " + sub).strip(), (title + " " + desc).strip()])

doc = {"v": 1, "count": len(out), "fields": ["id","kind","deal","rooms","finish","price","area","text"], "rows": out}
io.open("apt-index.json", "w", encoding="utf-8").write(json.dumps(doc, ensure_ascii=False, separators=(",", ":")))
print("rows", len(out), "bytes", len(io.open("apt-index.json", encoding="utf-8").read()))
