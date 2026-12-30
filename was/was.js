/* كان بكام؟ — تاريخ سعر أي حاجة
   مفيش مكتبات. كل رقم من ملف موجود على الموقع، وكل تاريخ من الملف نفسه. */
(function () {
  'use strict';

  var SITE = new URL('../', location.href);
  var HERE = new URL('./', location.href);
  var COLS = ['i', 'n', 'k', 's', 'p', 'o', 'd', 'u', 'e', 'od'];
  var KIND = { g: 'ذهب', x: 'عملة', f: 'وقود', d: 'دواء', o: 'عرض', p: 'صيدلية', c: 'مقارنة' };
  var CUR = { g: 'ج.م', x: 'ج.م', f: 'ج.م', d: 'ج.م', o: 'ج.م', c: 'ج.م' };

  var CORE = null, SHARDS = {}, HIST = null, DAILY = null, CROSS = null;
  var loadedLetters = {};
  var results = [];

  function $(s) { return document.querySelector(s); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function url(p, base) { return new URL(p, base || SITE).href; }

  function getJSON(p, base) {
    return fetch(url(p, base), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(p + ' → ' + r.status);
      return r.json();
    });
  }
  function tryJSON(p, base) { return getJSON(p, base).catch(function () { return null; }); }

  /* ---------- تطبيع عربي (نفس منطق build_was.py) ---------- */
  var DIAC = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
  function norm(s) {
    s = (s || '').toString().trim().toLowerCase().replace(DIAC, '');
    s = s.replace(/أ|إ|آ|ٱ/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
         .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
    s = s.replace(/\s+/g, ' ');
    if (s.length > 4 && s.slice(0, 2) === 'ال') s = s.slice(2);
    return s;
  }
  function bucket(s) {
    var n = norm(s);
    if (!n) return 'O';
    var ch = n[0];
    if (ch >= 'a' && ch <= 'z') return 'L' + ch;
    if (ch >= '0' && ch <= '9') return 'D';
    return ch;
  }

  /* ---------- تنسيق ---------- */
  var AR = 'ar-EG';
  function num(v) { return (v == null || v === '' || isNaN(v)) ? null : +v; }
  function money(v, cur) {
    var n = num(v);
    if (n == null) return '—';
    var txt = n.toLocaleString(AR, { maximumFractionDigits: 2 });
    return txt + ' ' + (cur || 'ج.م');
  }
  /* النسبة بتتكتب بأرقام عربية وبفاصلة عشرية واضحة (نقطة) وبإشارة صريحة — عشان «-٣٫٢٪» ما تتقريش «-٣٢٪» */
  function pct(v) {
    var sign = v < 0 ? '-' : '+';
    var txt = Math.abs(v).toFixed(1).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
    return sign + txt + '٪';
  }
  function dayLabel(t) {
    if (!t) return 'تاريخ غير مسجل';
    var d = new Date(t.length === 10 ? t + 'T12:00:00' : t);
    if (isNaN(d)) return t;
    return d.toLocaleDateString(AR, { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function shortDay(t) {
    if (!t) return '';
    var d = new Date(t.length === 10 ? t + 'T12:00:00' : t);
    if (isNaN(d)) return t;
    return d.toLocaleDateString(AR, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function tKey(t) { return (t || '').slice(0, 10); }

  /* ---------- تحميل ---------- */
  function loadCore() {
    return getJSON('c/core.json', HERE).then(function (d) {
      CORE = d;
      CORE.core = (d.core || []).map(rowObj);
      return d;
    });
  }
  function rowObj(a) { var o = {}; for (var i = 0; i < COLS.length; i++) o[COLS[i]] = a[i]; return o; }

  var PENDING = {};
  function loadLetter(letter) {
    if (SHARDS[letter]) return Promise.resolve(SHARDS[letter]);
    if (PENDING[letter]) return PENDING[letter];
    var ids = (CORE && (CORE.letters || {})[letter]) || null;
    if (!ids) return Promise.resolve([]);
    PENDING[letter] = Promise.all(ids.map(function (id) {
      return tryJSON('c/' + id + '.json', HERE).then(function (d) {
        return d ? d.rows.map(rowObj) : [];
      });
    })).then(function (lists) {
      var out = [];
      lists.forEach(function (l) { out = out.concat(l); });
      SHARDS[letter] = out;
      return out;
    });
    return PENDING[letter];
  }

  function loadHist() {
    if (HIST) return Promise.resolve(HIST);
    HIST = tryJSON('history.json').then(function (h) { return h || []; });
    return HIST;
  }
  function loadDaily() {
    if (DAILY) return Promise.resolve(DAILY);
    DAILY = tryJSON('c/daily.json', HERE).then(function (d) { return d && d.days ? d : { days: {} }; });
    return DAILY;
  }

  /* ---------- بحث ---------- */
  var timer = null;
  function onType() {
    var q = $('#q').value;
    $('#clr').hidden = !q;
    clearTimeout(timer);
    timer = setTimeout(function () { runSearch(q); }, 130);
  }

  function runSearch(q) {
    var nq = norm(q);
    if (nq.length < 2) { home(); return; }
    var letter = bucket(q);
    $('#status').textContent = 'بندوّر…';
    loadLetter(letter).then(function (rows) {
      var all = (CORE.core || []).concat(rows || []);
      var seen = {}, hits = [];
      all.forEach(function (r) {
        if (seen[r.i]) return;
        var n = norm(r.n);
        var at = n.indexOf(nq);
        if (at < 0) return;
        seen[r.i] = 1;
        hits.push({ r: r, at: at, len: n.length });
      });
      hits.sort(function (a, b) { return a.at - b.at || a.len - b.len; });
      results = hits.slice(0, 60).map(function (h) { return h.r; });
      renderResults(nq);
    });
  }

  function renderResults(nq) {
    var ul = $('#results'); ul.innerHTML = '';
    $('#item').hidden = true; $('#feed').hidden = true;
    if (!results.length) {
      $('#status').textContent = 'مفيش نتيجة لـ «' + $('#q').value.trim() + '» — جرّب تكتب أول كلمة من الاسم.';
      return;
    }
    $('#status').textContent = results.length + ' نتيجة';
    results.forEach(function (r) {
      var li = el('li', 'res');
      li.setAttribute('role', 'button'); li.tabIndex = 0;
      var kd = el('div', 'kd', KIND[r.k] || '');
      var txt = el('div', 'txt');
      txt.appendChild(el('span', 'nm', r.n));
      txt.appendChild(el('span', 'sb', r.s || ''));
      var pr = el('div', 'pr', money(r.p, curOf(r)));
      li.appendChild(kd); li.appendChild(txt); li.appendChild(pr);
      li.onclick = function () { open(r, true); };
      li.onkeydown = function (e) { if (e.key === 'Enter') open(r, true); };
      ul.appendChild(li);
    });
  }

  var CURAR = { EGP: 'ج.م', SAR: 'ر.س', AED: 'د.إ', KWD: 'د.ك', QAR: 'ر.ق', BHD: 'د.ب', OMR: 'ر.ع', JOD: 'د.أ' };
  function curOf(r) {
    if (r.k === 'p') {
      var p = (r.e || '').split('|');
      return CURAR[p[0]] || p[0] || 'ج.م';
    }
    return CUR[r.k] || 'ج.م';
  }

  /* ---------- نقاط السعر ---------- */
  function ptsPush(list, t, p, note) {
    p = num(p);
    if (p == null) return;
    list.push({ t: t || '', p: p, note: note || '' });
  }

  function seriesFor(it) {
    var base = [];
    var k = it.k;

    if (k === 'g' || k === 'x') {
      return loadHist().then(function (h) {
        var key = it.e || '';
        if (key === 'g21' || key === 'g24' || key === 'gounce') {
          var f = key === 'g21' ? 'gold21' : key === 'g24' ? 'gold24' : 'ounce_usd';
          h.forEach(function (r) { if (r[f]) ptsPush(base, r.t, r[f]); });
        } else if (key === 'g18') {
          return tryJSON('gold-history.json').then(function (g) {
            ((g && g.readings) || []).forEach(function (r) { ptsPush(base, r.at, r.k18); });
            ptsPush(base, it.d, it.p, 'آخر قراءة');
            return mergeDaily(base, it);
          });
        } else if (key === 'USD') {
          h.forEach(function (r) { if (r.usd) ptsPush(base, r.t, r.usd); });
        } else if (key === 'SAR') {
          return tryJSON('fx-history.json').then(function (f) {
            ((f && f.readings) || []).forEach(function (r) { ptsPush(base, r.at, r.sar_egp); });
            ptsPush(base, it.d, it.p, 'آخر قراءة');
            return mergeDaily(base, it);
          });
        }
        if (!base.length) ptsPush(base, it.d, it.p, 'آخر قراءة');
        else ptsPush(base, it.d, it.p, 'آخر قراءة');
        return mergeDaily(base, it);
      });
    }

    if (k === 'f') {
      ptsPush(base, it.d, it.p, 'السعر الحالي');
      if (it.o != null) ptsPush(base, it.od || '', it.o, 'السعر اللي قبله');
      return mergeDaily(base, it);
    }

    if (k === 'd') {
      if (it.o != null) ptsPush(base, it.od || '', it.o, 'السعر اللي قبله');
      ptsPush(base, it.d, it.p, 'آخر قراءة');
      return mergeDaily(base, it);
    }

    if (k === 'o' || k === 'p') {
      ptsPush(base, it.d, it.p, 'السعر الحالي');
      if (it.o != null) ptsPush(base, '', it.o, 'سعر قبل الخصم (من المتجر)');
      return mergeDaily(base, it);
    }

    ptsPush(base, it.d, it.p, 'آخر قراءة');
    return mergeDaily(base, it);
  }

  function mergeDaily(base, it) {
    /* المصادر اللي عندها سلسلة كاملة من history.json مش بنخلطها بلقطات gold.json (مصدر تاني) */
    if ((it.k === 'g' && (it.e === 'g21' || it.e === 'g24' || it.e === 'gounce')) ||
        (it.k === 'x' && (it.e === 'USD' || it.e === 'SAR'))) return Promise.resolve(base);
    return loadDaily().then(function (db) {
      var key = it.e || '';
      Object.keys(db.days).sort().forEach(function (day) {
        var s = db.days[day] || {};
        var v = null;
        if (it.k === 'g' && s.gold) v = s.gold[key.replace('g', '')];
        else if (it.k === 'x' && s.fx) v = s.fx[key];
        else if (it.k === 'f' && s.fuel) v = s.fuel[key];
        else if (it.k === 'd') v = (s.drugs && s.drugs[key.split('|')[0]]) || (s.drugs_base && s.drugs_base[key.split('|')[0]]);
        if (v != null) ptsPush(base, day, v, 'تسجيل يومي');
      });
      return base;
    });
  }

  /* ---------- عرض الصنف ---------- */
  function open(it, push) {
    $('#feed').hidden = true;
    $('#results').innerHTML = '';
    $('#status').textContent = '';
    var box = $('#item');
    box.hidden = false;
    box.innerHTML = '<p class="status">بنجهّز التاريخ…</p>';
    if (push) history.pushState({ id: it.i }, '', '?id=' + encodeURIComponent(it.i));
    document.title = it.n + ' — كان بكام؟';
    seriesFor(it).then(function (pts) {
      pts = dedupe(pts);
      renderItem(it, pts);
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function dedupe(pts) {
    var by = {}, order = [];
    pts.forEach(function (p) {
      var k = tKey(p.t) || ('u' + order.length);
      if (by[k] == null) { by[k] = p; order.push(k); }
      else if (p.note === 'آخر قراءة') by[k] = p;
    });
    return order.map(function (k) { return by[k]; });
  }

  function renderItem(it, pts) {
    var box = $('#item');
    box.innerHTML = '';
    var cur = curOf(it);

    box.appendChild(el('h2', null, it.n));
    if (it.s) box.appendChild(el('p', 'sub', it.s));

    var pr = el('div', 'price');
    pr.appendChild(el('span', 'big', money(it.p, cur)));
    if (it.k === 'g' && it.o != null) {
      pr.appendChild(el('span', 'cur', 'البيع ' + money(it.o, cur)));
    } else if ((it.k === 'o' || it.k === 'p') && it.o != null && it.o > it.p) {
      pr.appendChild(el('span', 'cur', 'قبل الخصم ' + money(it.o, cur)));
    }
    box.appendChild(pr);
    box.appendChild(el('p', 'asof', it.d ? 'آخر قراءة: ' + dayLabel(it.d) : 'مفيش تاريخ مسجّل للقراءة'));

    var v = verdict(it, pts);
    if (!(v.c === 'mut' && v.t.indexOf('أول قراءة') === 0)) box.appendChild(el('span', 'pill ' + v.c, v.t));

    var dated = pts.filter(function (p) { return p.t; }).sort(function (a, b) { return tKey(a.t) < tKey(b.t) ? -1 : 1; });

    if (dated.length >= 3) {
      box.appendChild(chart(dated));
      box.appendChild(stats(dated, it));
      box.appendChild(pointList(pts));
    } else if (dated.length === 2) {
      box.appendChild(pointList(pts));
      var n2 = el('p', 'note');
      n2.textContent = 'نقطتين مسجّلتين بس — من ' + money(Math.min(dated[0].p, dated[1].p)) + ' لـ ' +
        money(Math.max(dated[0].p, dated[1].p)) + '. مش خط: دي القراءات اللي عندنا فعلًا.';
      box.appendChild(n2);
    } else {
      var n = el('p', 'note');
      n.textContent = 'أول قراءة: ' + dayLabel(it.d || (pts[0] && pts[0].t)) + ' — لسه مفيش تاريخ كافي. الخط بيبدأ يترسم لما يبقى عندنا ٣ قراءات بتاريخهم.';
      box.appendChild(n);
      if (pts.length >= 2) box.appendChild(pointList(pts));
    }

    if (it.u) {
      var src = el('p', 'src');
      var a = el('a', null, 'المصدر الأصلي ↗');
      a.href = it.u; a.target = '_blank'; a.rel = 'noopener';
      src.appendChild(a);
      box.appendChild(src);
    }

    var evs = (CORE.events || []).filter(function (ev) { return norm(ev.n) === norm(it.n); });
    if (evs.length) {
      var eb = el('div', 'evs');
      eb.appendChild(el('h3', null, 'تغيير رسمي مسجّل'));
      evs.forEach(function (ev) {
        var row = el('div', 'ev');
        row.appendChild(el('span', 'evd', dayLabel(ev.d)));
        row.appendChild(el('span', 'evp', 'من ' + money(ev.o) + ' لـ ' + money(ev.p)));
        if (ev.u) { var a = el('a', null, 'المصدر'); a.href = ev.u; a.target = '_blank'; a.rel = 'noopener'; row.appendChild(a); }
        eb.appendChild(row);
      });
      box.appendChild(eb);
    }

    box.appendChild(shareBtns(it));
    if (results.length) {
      var back = el('button', 'btn', '→ رجوع للنتائج');
      back.type = 'button';
      back.onclick = function () { history.pushState(null, '', location.pathname + '?q=' + encodeURIComponent($('#q').value)); $('#item').hidden = true; renderResults(norm($('#q').value)); window.scrollTo(0, 0); };
      box.appendChild(back);
    }

    if (it.k === 'c') crossTable(it, box);
  }

  function verdict(it, pts) {
    var d = pts.filter(function (p) { return p.t; }).sort(function (a, b) { return tKey(a.t) < tKey(b.t) ? -1 : 1; });
    var isDiscount = (it.k === 'o' || it.k === 'p');
    var hasOld = isDiscount && it.o != null && it.o > it.p;
    if (d.length < 2) {
      if (hasOld) return { c: 'mut', t: 'خصم المتجر — مش متحقق' };
      return { c: 'mut', t: 'أول قراءة — لسه مفيش تاريخ كافي' };
    }
    var last = d[d.length - 1], prev = d[d.length - 2];
    var min = Math.min.apply(null, d.map(function (p) { return p.p; }));
    if (last.p < prev.p) {
      if (last.p <= min) return { c: 'ok', t: 'خصم حقيقي — أقل سعر اتسجل' };
      return { c: 'ok', t: 'السعر قل عن آخر قراءة' };
    }
    if (last.p > prev.p) {
      if (hasOld && prev.p < it.o) return { c: 'warn', t: 'السعر اتضخّم قبل الخصم' };
      return { c: 'warn', t: 'السعر زاد عن آخر قراءة' };
    }
    return { c: 'mut', t: 'السعر ثابت' };
  }

  function chart(d) {
    var wrap = el('div', 'chart');
    var w = 100, h = 36, pad = 2;
    var ps = d.map(function (p) { return p.p; });
    var min = Math.min.apply(null, ps), max = Math.max.apply(null, ps);
    var span = (max - min) || 1;
    var step = d.length > 1 ? (w - pad * 2) / (d.length - 1) : 0;
    var coords = d.map(function (p, i) {
      var x = pad + i * step;
      var y = pad + (h - pad * 2) * (1 - (p.p - min) / span);
      return [x, y];
    });
    var line = coords.map(function (c) { return c[0].toFixed(2) + ',' + c[1].toFixed(2); }).join(' ');
    var area = 'M' + pad + ',' + (h - pad) + ' L' + line.replace(/ /g, ' L') + ' L' + (pad + (d.length - 1) * step).toFixed(2) + ',' + (h - pad) + ' Z';
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('preserveAspectRatio', 'none');
    var g1 = document.createElementNS(ns, 'path');
    g1.setAttribute('d', area); g1.setAttribute('fill', 'var(--acc)'); g1.setAttribute('opacity', '.12');
    var pl = document.createElementNS(ns, 'polyline');
    pl.setAttribute('points', line); pl.setAttribute('fill', 'none');
    pl.setAttribute('stroke', 'var(--acc)'); pl.setAttribute('stroke-width', '1.1');
    pl.setAttribute('stroke-linejoin', 'round'); pl.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(g1); svg.appendChild(pl);
    wrap.appendChild(svg);
    var lbl = el('div', 'lbl');
    lbl.appendChild(el('span', null, shortDay(d[0].t) + ' · ' + money(d[0].p)));
    lbl.appendChild(el('span', null, shortDay(d[d.length - 1].t) + ' · ' + money(d[d.length - 1].p)));
    wrap.appendChild(lbl);
    return wrap;
  }

  function stats(d, it) {
    var g = el('div', 'stats');
    var ps = d.map(function (p) { return p.p; });
    var last = d[d.length - 1];
    var min = Math.min.apply(null, ps), max = Math.max.apply(null, ps);
    var avg = ps.reduce(function (a, b) { return a + b; }, 0) / ps.length;

    var cut = new Date(tKey(last.t) + 'T00:00:00');
    cut.setDate(cut.getDate() - 30);
    var old = null;
    for (var i = d.length - 1; i >= 0; i--) {
      if (new Date(tKey(d[i].t) + 'T00:00:00') <= cut) { old = d[i]; break; }
    }
    var c30 = old ? ((last.p - old.p) / old.p) * 100 : null;

    function cell(k, v, cls) {
      var b = el('div', 'st');
      b.appendChild(el('span', 'k', k));
      b.appendChild(el('span', 'v' + (cls ? ' ' + cls : ''), v));
      return b;
    }
    var _c30 = cell('التغيير في آخر ٣٠ يوم', c30 == null ? 'مفيش قراءة قبل كده' : pct(c30), c30 == null ? '' : c30 > 0 ? 'up' : 'down');
    var _v30 = _c30.querySelector('.v'); if (_v30) { _v30.setAttribute('dir', 'ltr'); _v30.style.unicodeBidi = 'isolate'; }
    g.appendChild(_c30);
    g.appendChild(cell('أقل سعر اتسجل', money(min, curOf(it))));
    g.appendChild(cell('أعلى سعر', money(max, curOf(it))));
    g.appendChild(cell('المتوسط (' + d.length + ' قراءة)', money(Math.round(avg * 100) / 100, curOf(it))));
    return g;
  }

  function pointList(pts) {
    var ul = el('ul', 'pts');
    var sorted = pts.slice().sort(function (a, b) { return tKey(a.t) < tKey(b.t) ? 1 : -1; });
    sorted.slice(0, 8).forEach(function (p) {
      var li = el('li');
      li.appendChild(el('span', 'd', p.t ? dayLabel(p.t) + (p.note ? ' · ' + p.note : '') : p.note || 'تاريخ غير مسجل'));
      li.appendChild(el('span', 'p', money(p.p)));
      ul.appendChild(li);
    });
    return ul;
  }

  function shareBtns(it) {
    var wrap = el('div', 'btns');
    var link = location.origin + location.pathname + '?id=' + encodeURIComponent(it.i);
    var copy = el('button', 'btn', 'انسخ اللينك');
    copy.type = 'button';
    copy.onclick = function () {
      var done = function () { copy.textContent = 'اتنسخ ✓'; setTimeout(function () { copy.textContent = 'انسخ اللينك'; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, done);
      else { window.prompt('اللينك:', link); }
    };
    var wa = el('a', 'btn', 'ابعته على واتساب');
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(it.n + ' — كان بكام؟\n' + link);
    wa.target = '_blank'; wa.rel = 'noopener';
    wrap.appendChild(copy); wrap.appendChild(wa);
    return wrap;
  }

  function crossTable(it, box) {
    var load = CROSS ? Promise.resolve(CROSS) : tryJSON('cross.json');
    CROSS = load;
    load.then(function (c) {
      if (!c || !c.rows) return;
      var row = null;
      c.rows.forEach(function (r) { if (norm(r.item) === norm(it.n)) row = r; });
      if (!row) return;
      var t = el('table', 'cmp');
      var head = el('tr');
      head.appendChild(el('th', null, 'المتجر'));
      head.appendChild(el('th', null, 'السعر'));
      head.appendChild(el('th', null, ''));
      t.appendChild(head);
      (row.prices || []).forEach(function (p) {
        var tr = el('tr');
        tr.appendChild(el('td', null, p.store || ''));
        tr.appendChild(el('td', null, money(p.unitPrice != null ? p.unitPrice : p.price, row.unitLabel ? '' : 'ج.م') + (row.unitLabel ? ' / ' + row.unitLabel : '')));
        var td = el('td');
        if (p.url) { var a = el('a', null, 'لينك'); a.href = p.url; a.target = '_blank'; a.rel = 'noopener'; td.appendChild(a); }
        tr.appendChild(td);
        t.appendChild(tr);
      });
      box.appendChild(t);
    });
  }

  /* ---------- الشاشة الرئيسية ---------- */
  function chips() {
    var box = $('#chips'); box.innerHTML = '';
    var picks = [];
    (CORE.core || []).forEach(function (r) {
      if (r.e === 'g21' || r.e === 'g24' || r.e === 'USD' || r.e === 'gasoline_92' || r.e === 'gasoline_80') picks.push(r);
    });
    var SHORT = { g24: 'ذهب عيار ٢٤', g21: 'ذهب عيار ٢١', USD: 'الدولار', gasoline_92: 'بنزين ٩٢', gasoline_80: 'بنزين ٨٠' };
    picks.forEach(function (r) {
      var b = el('button', 'chip', SHORT[r.e] || r.n);
      b.type = 'button';
      b.onclick = function () { open(r, true); };
      box.appendChild(b);
    });
  }

  function feed() {
    var evs = (CORE.events || []).slice();
    if (!evs.length) return;
    evs.sort(function (a, b) { return (b.d || '') < (a.d || '') ? -1 : 1; });
    var sec = $('#feed');
    sec.innerHTML = '';
    sec.appendChild(el('h2', null, 'آخر تغييرات رسمية مسجّلة'));
    var ul = el('ul');
    evs.slice(0, 8).forEach(function (ev) {
      var li = el('li');
      var left = el('div');
      left.appendChild(el('b', null, ev.n));
      var diff = el('span', 'muted', ' · من ' + money(ev.o) + ' لـ ' + money(ev.p));
      left.appendChild(diff);
      li.appendChild(left);
      li.appendChild(el('span', 't', dayLabel(ev.d)));
      li.onclick = function () { $('#q').value = ev.n; runSearch(ev.n); };
      ul.appendChild(li);
    });
    sec.appendChild(ul);
    sec.hidden = false;
  }

  function home() {
    $('#results').innerHTML = '';
    $('#item').hidden = true;
    $('#status').textContent = 'اكتب حرفين على الأقل — أو اختار من اللي تحت.';
    $('#feed').hidden = false;
    if (location.search) history.replaceState(null, '', location.pathname);
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    $('#q').addEventListener('input', onType);
    $('#clr').addEventListener('click', function () { $('#q').value = ''; $('#clr').hidden = true; home(); $('#q').focus(); });
    window.addEventListener('popstate', function () { route(true); });

    loadCore().then(function () {
      chips(); feed();
      route(false);
    }).catch(function () {
      $('#status').innerHTML = '';
      var e = el('p', 'err', 'الفهرس لسه مش مبني على السيرفر (was/c/core.json). شغّل python3 was/build_was.py وارفعه.');
      $('#status').appendChild(e);
    });
  }

  function route(fromPop) {
    var sp = new URLSearchParams(location.search);
    var id = sp.get('id');
    var q = sp.get('q');
    if (!id && q) { $('#q').value = q; $('#clr').hidden = false; runSearch(q); return; }
    if (!id) { home(); return; }
    var parts = id.split('-');
    var code = parts[1];
    var letter = (CORE.codes || {})[code] || null;
    var pool = (CORE.core || []).filter(function (r) { return r.i === id; });
    if (pool.length) { open(pool[0], false); return; }
    if (code === '00' || !letter) { home(); return; }
    loadLetter(letter).then(function () {
      var hit = (SHARDS[letter] || []).filter(function (r) { return r.i === id; })[0];
      if (hit) open(hit, false);
      else { $('#status').textContent = 'الصنف ده مش موجود في الفهرس — يمكن الاسم اتغيّر.'; }
    });
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
