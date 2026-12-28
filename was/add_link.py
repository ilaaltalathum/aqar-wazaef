#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""was/add_link.py — يضيف أيقونة «كان بكام؟» في هيدر الموقع (index.html).

بيحط لينك واحد جوّه <div class="hdr-icons" id="hdrIcons"> بعد أيقونة الذهب،
بنفس ستايل باقي الأيقونات، وبيفتح /was/ في نفس التاب.

    python3 was/add_link.py            # يعدّل index.html في جذر الريبو
    python3 was/add_link.py --check    # يقول بس: موجود ولا لأ
    python3 was/add_link.py --undo     # يشيله

آمن يتشغّل أكتر من مرة: لو الأيقونة موجودة مش بيعمل حاجة.
مفيش أي تعديل تاني في الملف.
"""
import io, os, sys, argparse

MARK = 'id="hdrWas"'

ANCHOR = (
    '        <a href="was/" id="hdrWas" aria-label="كان بكام؟ — تاريخ سعر أي حاجة" '
    'title="كان بكام؟" data-ar="كان بكام؟" data-en="How much was it?" '
    'style="display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;'
    'border-radius:10px;color:var(--brand,#0a7c5a);text-decoration:none">'
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" '
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    '<path d="M3.5 20h17"/><path d="M7 20v-5.5"/><path d="M12 20V9.5"/><path d="M17 20v-8"/>'
    '<path d="M3.8 8.2 8.6 5l3.4 2.2L16.6 4"/></svg></a>\n'
)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--file', default=None)
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--undo', action='store_true')
    a = ap.parse_args()
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    path = a.file or os.path.join(root, 'index.html')
    src = io.open(path, encoding='utf-8').read()

    if a.check:
        print('موجود' if MARK in src else 'مش موجود')
        return

    if a.undo:
        i = src.find('        <a href="was/" id="hdrWas"')
        if i < 0:
            print('مش موجود — مفيش حاجة تتشال')
            return
        j = src.find('</a>\n', i) + len('</a>\n')
        io.open(path, 'w', encoding='utf-8').write(src[:i] + src[j:])
        print('اتشال')
        return

    if MARK in src:
        print('موجود بالفعل — مفيش تغيير')
        return

    i = src.find('id="icoGold"')
    if i < 0:
        sys.stderr.write('مش لاقي أيقونة الذهب (id="icoGold") في %s\n' % path)
        sys.exit(1)
    j = src.find('</button>', i)
    if j < 0:
        sys.stderr.write('مش لاقي آخر زر أيقونة الذهب\n')
        sys.exit(1)
    k = j + len('</button>')
    out = src[:k] + '\n' + ANCHOR.rstrip('\n') + src[k:]
    io.open(path, 'w', encoding='utf-8').write(out)
    print('اتضاف بعد أيقونة الذهب — %s' % path)
    print('اللينك: was/  (يفتح /was/ من نفس المجلد)')


if __name__ == '__main__':
    main()
