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
