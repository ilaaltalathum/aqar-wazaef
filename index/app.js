'use strict';
/* مؤشرات — كل رقم هنا محسوب في المتصفح من ملفات الموقع نفسها.
   مفيش رقم مكتوب بالإيد. القواعد مكتوبة تحت كل قسم. */

var BASE = 'https://ilaaltalathum.github.io/aqar-wazaef/';

/* ---------- أدوات ---------- */
function $(s, r){ return (r || document).querySelector(s); }
function el(tag, cls, txt){
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}
function num(n, d){
  if (n == null || isNaN(n)) return '—';
  var f = new Intl.NumberFormat('en-US', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d == null ? 0 : d });
  return f.format(n);
}
function pct(x){ return (x > 0 ? '+' : '') + num(x, 1) + '٪'; }
function median(a){
  var s = a.slice().sort(function(x, y){ return x - y; }), n = s.length;
  if (!n) return null;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
function quant(a, q){
  var s = a.slice().sort(function(x, y){ return x - y; });
  return s[Math.floor(q * (s.length - 1))];
}
function arDate(iso){
  if (!iso) return '';
  var d = new Date(iso);
  if (isNaN(d)) return '';
  try {
    return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
  } catch (e) { return d.toISOString().slice(0, 10); }
}
function fetchJSON(url){
  return fetch(url, { cache: 'no-store' }).then(function(r){
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  });
}

/* ---------- تطبيع عربي ---------- */
var AR_D = '٠١٢٣٤٥٦٧٨٩', FA_D = '۰۱۲۳۴۵۶۷۸۹';
function norm(s){
  return (s == null ? '' : String(s))
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, function(d){ return AR_D.indexOf(d); })
    .replace(/[۰-۹]/g, function(d){ return FA_D.indexOf(d); })
    .toLowerCase();
}
function tokens(raw){
  return String(raw == null ? '' : raw).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(function(t){
    var x = t;
    if (/^ال/.test(x) && x.length > 3) x = x.slice(2);
    return norm(x);
  });
}

/* =========================================================
   ١) مؤشر العقارات
   ========================================================= */

/* مرجع خارجي للمقارنة — أرقام معلنة على الصفحة نفسها، مش محسوبة عندنا */
var REF = {
  'مصر الجديدة': { med: 36900, q1: 29900, q3: 49300, n: 1708 },
  'مدينة نصر':   { med: 27000, q1: 23100, q3: 32500, n: 3844 },
  'الزيتون':     { med: 16700, q1: 14000, q3: 20000, n: 3319 },
  'عين شمس':     { med: 12700, q1: 10000, q3: 15400, n: 10884 },
  'جسر السويس':  { med: 11300, q1: 8500,  q3: 17100, n: 1203 },
  'العبور':      { med: 22400, q1: 19600, q3: 25900, n: 3657 },
  'القاهرة الجديدة': { med: 57400, q1: 40000, q3: 78200, n: 100731 }
};
var REF_SRC = 'AqarHawk (٢٥ ديسمبر ٢٠٢٦)';

var RE_MIN_PPM = 2000, RE_MAX_PPM = 150000, RE_MIN_N = 10;

/* علامات أسماء أحياء في العنوان/الوصف — عشان نمسك الإعلانات المتوسمة غلط.
   a = الحي اللي العلامة بتخصه. 'خارج الأحياء' = حي مش في الداتا أصلًا. */
var SUSPECT_MARKERS = [
  { m: 'أرض الجولف', p: 1, a: 'مصر الجديدة' }, { m: 'Ard El Golf', p: 1, a: 'مصر الجديدة' }, { m: 'Ard El-Golf', p: 1, a: 'مصر الجديدة' },
  { m: 'الميرغني', p: 1, a: 'مصر الجديدة' }, { m: 'هليوبوليس', a: 'مصر الجديدة' }, { m: 'Heliopolis', a: 'مصر الجديدة' },
  { m: 'Maryland', p: 1, a: 'مصر الجديدة' }, { m: 'مصر الجديدة', a: 'مصر الجديدة' },
  { m: 'City Gate', p: 1, a: 'القاهرة الجديدة' }, { m: 'مدينتي', p: 1, a: 'القاهرة الجديدة' }, { m: 'Madinaty', a: 'القاهرة الجديدة' },
  { m: 'Palm Hills', p: 1, a: 'القاهرة الجديدة' }, { m: 'التجمع', a: 'القاهرة الجديدة' }, { m: 'الرحاب', a: 'القاهرة الجديدة' },
  { m: 'New Cairo', a: 'القاهرة الجديدة' }, { m: 'القاهرة الجديدة', a: 'القاهرة الجديدة' },
  { m: 'مدينة نصر', a: 'مدينة نصر' }, { m: 'Nasr City', a: 'مدينة نصر' },
  { m: 'عين شمس', a: 'عين شمس' }, { m: 'المطرية', a: 'المطرية' }, { m: 'العبور', a: 'العبور' },
  { m: 'الفسطاط', a: 'الفسطاط' }, { m: 'شبرا الخيمة', a: 'خارج الأحياء' }, { m: 'شبرا', a: 'شبرا' },
  { m: 'الزيتون', a: 'الزيتون' }, { m: 'جسر السويس', a: 'جسر السويس' },
  { m: 'الزمالك', a: 'خارج الأحياء' }, { m: 'Zamalek', a: 'خارج الأحياء' },
  { m: 'المعادي', a: 'خارج الأحياء' }, { m: 'Maadi', a: 'خارج الأحياء' },
  { m: 'حدائق القبة', a: 'خارج الأحياء' }, { m: 'المرج', a: 'خارج الأحياء' },
  { m: 'العباسية', a: 'خارج الأحياء' }, { m: 'المقطم', a: 'خارج الأحياء' }
].sort(function(x, y){ return y.m.length - x.m.length; });

function findMarker(text){
  if (!text) return null;
  for (var i = 0; i < SUSPECT_MARKERS.length; i++){
    var k = SUSPECT_MARKERS[i];
    if (text.indexOf(k.m) >= 0) return k;
  }
  return null;
}
function snippetAround(text, marker){
  if (!text) return '';
  var i = text.indexOf(marker);
  if (i < 0) return '';
  var s = Math.max(0, i - 42), e = Math.min(text.length, i + marker.length + 42);
  return (s > 0 ? '…' : '') + text.slice(s, e).replace(/\s+/g, ' ').trim() + (e < text.length ? '…' : '');
}

function buildRealEstate(data){
  var all = data.items || [];
  var knownAreas = [];
  all.forEach(function(i){
    var a = i.area_name;
    if (a && knownAreas.indexOf(a) < 0) knownAreas.push(a);
  });

  function ppm(i){
    var p = +i.price, a = +i.area;
    if (!(p > 0) || !(a > 0)) return null;
    return p / a;
  }
  function titleMentionsOther(i){
    var t = i.title || '';
    for (var k = 0; k < knownAreas.length; k++){
      var a = knownAreas[k];
      if (a !== i.area_name && t.indexOf(a) >= 0) return a;
    }
    return null;
  }

  var sale = all.filter(function(i){ return i.kind === 'apartment' && i.deal === 'sale'; });
  var valid = sale.filter(function(i){ return ppm(i) != null; });
  var inRange = valid.filter(function(i){ var v = ppm(i); return v >= RE_MIN_PPM && v <= RE_MAX_PPM; });
  var outliers = valid.length - inRange.length;

  /* المشتبه فيهم: عنوان أو وصف بيذكر حي تاني */
  var suspects = [];
  inRange.forEach(function(i){
    var tHit = findMarker(i.title || '');
    var dHit = tHit ? null : findMarker(i.description || '');
    var hit = tHit || dHit;
    if (!hit) return;
    if (hit.a === i.area_name) return;
    var where = tHit ? (i.title || '') : (i.description || '');
    suspects.push({
      area: i.area_name, title: i.title || '—', price: +i.price, ppm: ppm(i),
      url: i.source_url || '', marker: hit.m, markerArea: hit.a, prio: hit.p || 2,
      snippet: snippetAround(where, hit.m), inTitle: !!tHit
    });
  });
  suspects.sort(function(a, b){
    var pa = a.prio || 2, pb = b.prio || 2;
    if (pa !== pb) return pa - pb;
    return b.ppm - a.ppm;
  });

  var clean = [], titleMis = 0;
  inRange.forEach(function(i){
    if (titleMentionsOther(i)) titleMis++; else clean.push(i);
  });
  var seen = {}, dedup = [], dups = 0;
  clean.forEach(function(i){
    var k = i.area_name + '|' + (i.title || '').trim() + '|' + i.price + '|' + i.area;
    if (seen[k]) { dups++; return; }
    seen[k] = 1; dedup.push(i);
  });

  var byArea = {};
  dedup.forEach(function(i){ (byArea[i.area_name] = byArea[i.area_name] || []).push(i); });

  var susByArea = {};
  suspects.forEach(function(s){ (susByArea[s.area] = susByArea[s.area] || []).push(s); });

  var rows = Object.keys(byArea).map(function(a){
    var list = byArea[a], vals = list.map(ppm);
    var n = vals.length, med = median(vals), q1 = quant(vals, .25), q3 = quant(vals, .75);
    var r = REF[a] || null;
    var marks = {};
    (susByArea[a] || []).forEach(function(s){ marks[s.marker] = (marks[s.marker] || 0) + 1; });
    var topMarks = Object.keys(marks).sort(function(x, y){ return marks[y] - marks[x]; }).slice(0, 4);
    var row = {
      area: a, n: n, med: med, q1: q1, q3: q3,
      spread: med ? (q3 - q1) / med : null,
      ref: r, diff: r ? (med - r.med) / r.med * 100 : null,
      pass: n >= RE_MIN_N, flags: [], marks: topMarks, markCount: (susByArea[a] || []).length
    };
    if (!row.pass) return row;
    if (n < 20) row.flags.push({ code: 'thin', text: 'عينة صغيرة: ' + n + ' إعلان بس' });
    if (row.spread > 0.6) row.flags.push({ code: 'mixed', text: 'عينة مختلطة: نص الإعلانات بين ' + num(q1) + ' و' + num(q3) + ' جنيه/م² (الفرق ' + num(row.spread, 2) + '× الوسيط)' });
    if (r && Math.abs(row.diff) > 25) row.flags.push({ code: 'ref', text: 'بيخالف المرجع الخارجي بـ' + pct(row.diff) + ' (' + num(r.med) + ' جنيه عند ' + REF_SRC + ')' });
    row.tagRatio = n ? row.markCount / n : 0;
    if (row.tagRatio >= 0.15) row.flags.push({ code: 'tag', text: row.markCount + ' من ' + n + ' إعلان (' + num(row.tagRatio * 100) + '٪) عنوانه أو وصفه بيذكر حي تاني: ' + topMarks.join('، ') });
    return row;
  });

  rows.sort(function(a, b){ return b.med - a.med; });

  return {
    generatedAt: data.generated_at, version: data.version,
    totalItems: all.length, apartments: all.filter(function(i){ return i.kind === 'apartment'; }).length,
    sale: sale.length, valid: valid.length, outliers: outliers, titleMis: titleMis,
    dups: dups, used: dedup.length, rows: rows, suspects: suspects,
    shown: rows.filter(function(r){ return r.pass; }),
    hidden: rows.filter(function(r){ return !r.pass; })
  };
}

function statusOf(r){
  if (!r.pass) return { cls: 'mute', txt: 'مستبعد' };
  var refAgrees = r.ref && Math.abs(r.diff) <= 15;
  var hard = r.flags.some(function(f){
    if (f.code !== 'tag') return true;
    return (r.tagRatio || 0) >= 0.3 && !refAgrees;
  });
  if (hard) return { cls: 'warn', txt: 'محتاج تدقيق' };
  if (r.flags.length) return { cls: 'mute', txt: 'عينة فيها خلط' };
  if (!r.ref) return { cls: 'mute', txt: 'مفيش مرجع' };
  return { cls: 'ok', txt: Math.abs(r.diff) <= 15 ? 'متوافق مع المرجع' : 'قريب من المرجع' };
}

function renderRealEstate(m){
  var host = $('#reBody');
  host.innerHTML = '';

  /* بانر التاريخ */
  var snap = el('div', 'snap');
  snap.innerHTML = '<span class="snapTag">لقطة يوم واحد</span>' +
    '<span>الملف <code>apt/index.json</code> نسخة ' + (m.version || '—') + '، اتبنى ' + (arDate(m.generatedAt) || '—') +
    '. دي <b>لقطة</b> مش خط زمني، ومفيش مقارنة بشهر فات — كل رقم تحت هو حال الإعلانات في اللقطة دي.</span>';
  host.appendChild(snap);

  /* KPIs */
  var flagged = m.shown.filter(function(r){ return statusOf(r).cls === 'warn'; });
  var kpis = el('div', 'kpis');
  [
    ['أحياء عدّت شرط n ≥ ' + RE_MIN_N, m.shown.length + ' من ' + m.rows.length],
    ['إعلانات داخلة الحساب', num(m.used)],
    ['أعلى وسيط', m.shown.length ? m.shown[0].area + ' · ' + num(m.shown[0].med) : '—'],
    ['أحياء محتاجة تدقيق', flagged.length + ' من ' + m.shown.length]
  ].forEach(function(k){
    var d = el('div', 'kpi');
    d.appendChild(el('b', null, k[1]));
    d.appendChild(el('span', null, k[0]));
    kpis.appendChild(d);
  });
  host.appendChild(kpis);

  /* الرسم */
  host.appendChild(chartCard(m.shown));

  /* قائمة الأحياء */
  var list = el('div', 'areas');
  m.shown.forEach(function(r){
    var st = statusOf(r);
    var card = el('div', 'area' + (st.cls === 'warn' ? ' flag' : ''));
    var head = el('div', 'areaHead');
    head.appendChild(el('span', 'areaName', r.area));
    head.appendChild(el('span', 'badge ' + st.cls, st.txt));
    var med = el('span', 'areaMed', num(r.med) + ' ');
    med.appendChild(el('small', null, 'ج/م²'));
    head.appendChild(med);
    card.appendChild(head);

    var meta = el('div', 'meta');
    meta.appendChild(el('span', null, 'عدد الإعلانات: ' + r.n));
    meta.appendChild(el('span', null, 'نص الإعلانات بين ' + num(r.q1) + ' و' + num(r.q3)));
    if (r.ref) meta.appendChild(el('span', null, 'المرجع: ' + num(r.ref.med) + ' (' + pct(r.diff) + ')'));
    else meta.appendChild(el('span', null, 'مفيش مرجع خارجي للحي ده'));
    card.appendChild(meta);

    if (!r.flags.length && r.markCount){
      var note = el('div', 'why');
      note.textContent = r.markCount + ' إعلان من ' + r.n + ' (' + num(r.tagRatio * 100) + '٪) بيذكر حي تاني في العنوان أو الوصف — أقل من ١٥٪، مش كفاية يغيّر الرقم، وباين في قايمة الإعلانات المشبوهة تحت.';
      card.appendChild(note);
    }
    if (r.flags.length){
      var why = el('div', 'why');
      why.innerHTML = 'السبب: ' + r.flags.map(function(f){ return f.text; }).join(' · ') +
        (r.flags.some(function(f){ return f.code === 'mixed' || f.code === 'thin'; }) ? ' — الرقم ده مش حقيقة، بيتعرض للمراجعة بس.' : '');
      card.appendChild(why);
    }
    list.appendChild(card);
  });
  host.appendChild(list);

  /* المستبعد */
  if (m.hidden.length){
    var hid = el('div', 'card');
    hid.appendChild(el('h2', null, 'أحياء مستبعدة (n أقل من ' + RE_MIN_N + ')'));
    var ul = el('ul', 'plain');
    m.hidden.forEach(function(r){
      ul.appendChild(el('li', null, r.area + ' — ' + r.n + ' إعلان بس، فالوسيط بتاعه (' + num(r.med) + ') مش رقم ننشره.'));
    });
    hid.appendChild(ul);
    hid.appendChild(el('p', 'note', 'الشرط ده مش بيرفض الحي، بيرفض إننا نطلع رقم من عينة صغيرة. أول ما الإعلانات توصل ' + RE_MIN_N + ' هيدخل الجدول.'));
    host.appendChild(hid);
  }

  /* الإعلانات المشبوهة */
  host.appendChild(suspectsCard(m.suspects));

  /* طريقة الحساب */
  var det = el('details', 'funnel');
  det.innerHTML = '<summary>إزاي اتحسبت الأرقام دي (الخطوات بالأعداد)</summary>' +
    '<table><tbody>' +
    row('إجمالي مدخلات الملف', num(m.totalItems)) +
    row('شقق بس (kind = apartment)', num(m.apartments)) +
    row('منها للبيع بس (deal = sale)', num(m.sale)) +
    row('فيها سعر ومساحة صالحين', num(m.valid)) +
    row('اتشال شواذ السعر: أقل من ' + num(RE_MIN_PPM) + ' أو أعلى من ' + num(RE_MAX_PPM) + ' جنيه/م²', '−' + num(m.outliers)) +
    row('اتشال إعلان عنوانه بيذكر حي تاني غير area_name', '−' + num(m.titleMis)) +
    row('اتشال التكرار الحرفي (نفس العنوان والسعر والمساحة)', '−' + num(m.dups)) +
    row('الإعلانات اللي اتحسب عليها الوسيط', num(m.used)) +
    row('أحياء ظهرت', num(m.rows.length)) +
    row('أحياء عدّت شرط n ≥ ' + RE_MIN_N, num(m.shown.length)) +
    row('إعلانات عنوانها/وصفها بيذكر حي تاني (مشتبه في تصنيفها)', num(m.suspects.length)) +
    '</tbody></table>' +
    '<ul class="rules">' +
    '<li><b>الوسيط</b> مش المتوسط: نص الإعلانات أغلى منه ونصها أرخص، عشان إعلان واحد غالي مقلبش الرقم.</li>' +
    '<li><b>سعر المتر</b> = السعر ÷ المساحة، لكل إعلان لوحده، وبعدين وسيط الأرقام.</li>' +
    '<li><b>الأحياء اللي بتاخد «محتاج تدقيق»</b>: عينة أقل من ٢٠ إعلان، أو الفرق بين الربع الأول والثالث أكبر من ٠٫٦× الوسيط (يعني الإعلانات مش على سعر واحد)، أو الرقم بيبعد أكتر من ٢٥٪ عن المرجع الخارجي.</li>' +
    '<li>كل الأرقام <b>أسعار مطلوبة في إعلانات</b>، مش أسعار بيع مقفولة.</li>' +
    '</ul>';
  host.appendChild(det);

  function row(k, v){
    return '<tr><td>' + k + '</td><td>' + v + '</td></tr>';
  }
}

function suspectsCard(list){
  var card = el('div', 'card');
  card.appendChild(el('h2', null, 'إعلانات محتاجة تصليح في الداتا (' + num(list.length) + ')'));
  var p = el('p', 'hint');
  p.innerHTML = 'كل إعلان هنا عنوانه أو وصفه بيذكر حي تاني غير الحي المتوسم بيه. بعضها «قرب …» وده سليم، وبعضها متوسم غلط فعلًا — واللينك جنب كل واحد عشان اللي بيصلّح الداتا يفتحه ويقرر.';
  card.appendChild(p);

  var by = {};
  list.forEach(function(s){ (by[s.area] = by[s.area] || []).push(s); });
  var areas = Object.keys(by).sort(function(a, b){ return by[b].length - by[a].length; });

  var limit = 15, shown = 0, perArea = 4;
  var box = el('div', 'susList');
  areas.forEach(function(a){
    if (shown >= limit) return;
    var head = el('div', 'susHead', a + ' — ' + by[a].length + ' إعلان');
    box.appendChild(head);
    var inArea = 0;
    by[a].forEach(function(s){
      if (shown >= limit || inArea >= perArea) return;
      shown++; inArea++;
      var row = el('div', 'susItem');
      var t = el('a', 'susTitle', s.title);
      t.href = s.url || '#'; t.target = '_blank'; t.rel = 'noopener';
      row.appendChild(t);
      var meta = el('div', 'susMeta');
      meta.innerHTML = num(s.ppm) + ' ج/م² · ' + num(s.price) + ' ج · ' +
        '<span class="mk">' + s.marker + '</span> ' +
        (s.inTitle ? '<span class="badge mute">متشال من الحساب</span>' : '<span class="badge warn">محسوب دلوقتي</span>');
      row.appendChild(meta);
      if (s.snippet) row.appendChild(el('div', 'susSnip', s.snippet));
      box.appendChild(row);
    });
  });
  card.appendChild(box);

  if (list.length > limit){
    var b = el('button', 'btn ghost', 'اعرض الكل (' + list.length + ')');
    b.onclick = function(){
      box.innerHTML = '';
      areas.forEach(function(a){
        box.appendChild(el('div', 'susHead', a + ' — ' + by[a].length + ' إعلان'));
        by[a].forEach(function(s){
          var row = el('div', 'susItem');
          var t = el('a', 'susTitle', s.title);
          t.href = s.url || '#'; t.target = '_blank'; t.rel = 'noopener';
          row.appendChild(t);
          var meta = el('div', 'susMeta');
          meta.innerHTML = num(s.ppm) + ' ج/م² · ' + num(s.price) + ' ج · <span class="mk">' + s.marker + '</span> ' +
            (s.inTitle ? '<span class="badge mute">متشال من الحساب</span>' : '<span class="badge warn">محسوب دلوقتي</span>');
          row.appendChild(meta);
          if (s.snippet) row.appendChild(el('div', 'susSnip', s.snippet));
          box.appendChild(row);
        });
      });
      b.remove();
    };
    card.appendChild(b);
  }
  return card;
}

function chartCard(rows){
  var card = el('div', 'chart card');
  card.appendChild(el('h2', null, 'وسيط سعر المتر — والمدى اللي نص الإعلانات واقعة فيه'));
  var W = 360, rowH = 42, padTop = 4, H = padTop + rows.length * rowH + 18;
  var x0 = 2, x1 = W - 2;
  var maxV = Math.max.apply(null, rows.map(function(r){ return r.q3; })) || 1;
  function sc(v){ return Math.max(0, (v / maxV) * (x1 - x0)); }
  var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="وسيط سعر المتر لكل حي">';
  rows.forEach(function(r, i){
    var y = padTop + i * rowH;
    var wMed = sc(r.med), wq1 = sc(r.q1), wq3 = sc(r.q3);
    svg += '<text class="lbl" x="' + (W - 2) + '" y="' + (y + 12) + '" text-anchor="start">' + r.area + '</text>';
    svg += '<text class="val" x="' + (W - 2) + '" y="' + (y + 25) + '" text-anchor="start">' + num(r.med) + ' ج/م² · ' + r.n + ' إعلان</text>';
    svg += '<rect class="bar" x="' + (x1 - wMed) + '" y="' + (y + 29) + '" width="' + Math.max(2, wMed) + '" height="8" rx="4"></rect>';
    svg += '<rect class="band" x="' + (x1 - wq3) + '" y="' + (y + 29) + '" width="' + Math.max(2, wq3 - wq1) + '" height="8" rx="4"></rect>';
    svg += '<circle class="dot" cx="' + (x1 - wMed) + '" cy="' + (y + 33) + '" r="4.4"></circle>';
  });
  svg += '<text class="legend" x="' + (W - 2) + '" y="' + (H - 2) + '" text-anchor="start">الطول = الوسيط · الشريط الغامق = نص الإعلانات · النقطة = الوسيط</text>';
  svg += '</svg>';
  card.innerHTML += svg;
  return card;
}

/* =========================================================
   ٢) التضخم الشخصي
   ========================================================= */

var CATS = [
  { id: 'chicken', label: 'فراخ', cats: ['دواجن ولحوم', 'لحوم وأسماك ومجمدات'], kw: ['فراخ', 'دجاج', 'دجاجه', 'بانيه'],
    prefer: ['طازج', 'كامل', 'دجاجه', 'دجاج'], avoid: ['ستربس', 'ستريبس', 'ناجتس', 'اصابع', 'برجر', 'سناك', 'شيبس', 'مفروم', 'رقائق', 'وجبه', 'مقلي', 'مخبوز', 'اعواد', 'نكهه', 'شوربه', 'مرقه', 'مكعبات', 'توابل', 'بهارات'] },
  { id: 'oil', label: 'زيت', cats: ['زيوت طعام', 'زيوت'], kw: ['زيت'],
    prefer: ['خليط', 'مخلوط', 'عباد', 'ذره', 'صويا', 'قلي', 'طعام'], avoid: ['زيتون'] },
  { id: 'rice', label: 'أرز', cats: ['أرز'], kw: ['ارز'], prefer: ['مصري', 'ابيض'], avoid: ['محشي', 'كيك'] },
  { id: 'dairy', label: 'ألبان', cats: ['ألبان وأجبان', 'ألبان', 'جبن', 'أجبان'], kw: ['لبن', 'حليب', 'جبن', 'جبنه', 'زبادي', 'قشطه'],
    prefer: ['لبن', 'حليب'], avoid: ['منكه', 'فراوله', 'شوكولاته', 'مجفف', 'بودر'] },
  { id: 'clean', label: 'منظفات', cats: ['منظفات', 'منظفات منزلية', 'صابون', 'مستلزمات منزل'],
    kw: ['منظف', 'كلور', 'صابون', 'ديتول', 'فلاش', 'جف', 'معطر', 'مسحوق غسيل'], avoid: [] },
  { id: 'eggs', label: 'بيض', cats: ['بيض'], kw: ['بيض', 'بيضه'], avoid: ['كهربائ', 'غلايه', 'جهاز', 'سلق'] },
  { id: 'sugar', label: 'سكر', cats: ['سكر ومحليات', 'سكر'], kw: ['سكر'], avoid: ['دايت', 'فركتوز', 'بديل', 'خالي', 'بدون سكر', 'جلي', 'جيلي'] },
  { id: 'pasta', label: 'مكرونة', cats: ['مكرونة ونودلز', 'مكرونة'], kw: ['مكرونه', 'معكرونه', 'اسباجتي', 'شعيريه'], avoid: ['شوفان'] },
  { id: 'tea', label: 'شاي', cats: ['شاي', 'شاي ومشروبات ساخنة'], kw: ['شاي'], avoid: ['بسكويت', 'شايني'] },
  { id: 'ghee', label: 'سمن', cats: ['مكونات طبخ'], kw: ['سمن'], avoid: [] },
  { id: 'flour', label: 'دقيق', cats: ['مكونات طبخ'], kw: ['دقيق'], avoid: ['بسكويت', 'كيك', 'جاهز'] },
  { id: 'water', label: 'مياه', cats: ['مياه', 'مشروبات'], kw: ['مياه'], avoid: ['عصير', 'غازيه'] }
];

/* فئات عامة في المتاجر بتخزن البقالة كلها تحت اسم واحد */
var GENERIC_CATS = ['بقاله', 'مكونات طبخ', 'اطعمه طازجه', 'مجمدات'];
/* فئات مش أكل — بتتجاهل إلا لو البند نفسه بيطلبها (زي منظفات/صابون) */
var NONFOOD_CATS = ['ملابس', 'مراتب واثاث', 'الكترونيات', 'مستلزمات منزل', 'اطفال', 'عنايه شخصيه', 'سناكس وحلويات'];
/* كلمات بتأكد إن الصنف مش أكل أصلًا (المتاجر بتغلط في التصنيف) */
var NONFOOD_WORDS = ['كهربائ', 'غلايه', 'ماكينه', 'جهاز', 'غساله', 'ثلاجه', 'مكنسه', 'تلفزيون', 'لاب توب',
  'موبايل', 'خلاط', 'مفرمه', 'قلايه', 'ميكروويف', 'سخان', 'مروحه', 'بطانيه', 'قميص', 'تيشيرت', 'حذاء',
  'بنطلون', 'فستان', 'لعبه', 'ملايه', 'وساده', 'كوبايه', 'مؤقت', 'ديكور', 'مسلوق', 'فنبلاست'];

var STORE_LABEL = {
  carrefour: 'كارفور', kazyon: 'كازيون', noon_express: 'نون مينتس', noon: 'نون', alhana: 'الهنا ماركت'
};
var storeCache = {};
var chosen = { chicken: 1, oil: 1, rice: 1, dairy: 1, clean: 1 };
var swapIdx = {};
var currentStore = 'carrefour';

function loadStore(id){
  if (storeCache[id]) return Promise.resolve(storeCache[id]);
  return fetchJSON(BASE + 'offers/' + id + '.json').then(function(d){
    var arr = (d.offers || []).map(function(o){
      return {
        name: o.item || o.name || '', size: o.size || '', price: +o.price,
        cat: o.category || '', url: o.url || '', old: o.old || null, store: STORE_LABEL[id] || id
      };
    }).filter(function(o){ return o.name && o.price > 0; });
    storeCache[id] = arr;
    return arr;
  });
}

function parseSize(s){
  var t = norm(s);
  var m = t.match(/([\d.]+)\s*(كجم|كج|كيلو|كيلوجرام|جم|جرام|لتر|مل|مليلتر|قطعه|قطعة|بيضه|بيضة|ورقه)/);
  if (!m) return null;
  var q = parseFloat(m[1]);
  if (!(q > 0)) return null;
  var u = m[2];
  if (/كجم|كج|كيلو/.test(u)) return { qty: q, unit: 'kg' };
  if (/جم|جرام/.test(u)) return { qty: q / 1000, unit: 'kg' };
  if (/لتر/.test(u)) return { qty: q, unit: 'L' };
  if (/مل|مليلتر/.test(u)) return { qty: q / 1000, unit: 'L' };
  return { qty: q, unit: 'pc' };
}

function hasAny(text, arr){
  var t = norm(text);
  for (var i = 0; i < arr.length; i++){ if (t.indexOf(norm(arr[i])) >= 0) return true; }
  return false;
}

function matches(o, cat){
  if (hasAny(o.name, NONFOOD_WORDS)) return false;
  var catN = norm(o.cat);
  var inOwn = cat.cats.some(function(c){ return catN === norm(c); });
  if (NONFOOD_CATS.indexOf(catN) >= 0 && !inOwn) return false;
  var okCat = !o.cat || inOwn || GENERIC_CATS.indexOf(catN) >= 0;
  if (!okCat) return false;
  if (cat.avoid && cat.avoid.length && hasAny(o.name, cat.avoid)) return false;
  var tk = tokens(o.name);
  return cat.kw.some(function(k){
    var kn = norm(k);
    if (kn.indexOf(' ') >= 0) return norm(o.name).indexOf(kn) >= 0;
    return tk.indexOf(kn) >= 0;
  });
}

function pickFor(items, cat){
  var m = items.filter(function(o){ return matches(o, cat); });
  if (!m.length) return null;
  /* لو فيه أصناف متصنفة في المتجر تحت الفئة الصح، هي بس اللي تتحسب */
  var exact = m.filter(function(o){
    var cn = norm(o.cat);
    return cat.cats.some(function(c){ return cn === norm(c); });
  });
  if (exact.length >= 2) m = exact;
  /* لو فيه أصناف «مفضلة» للبند، اقصر عليها */
  if (cat.prefer && cat.prefer.length){
    var p = m.filter(function(o){ return hasAny(o.name, cat.prefer); });
    if (p.length) m = p;
  }
  var withUnit = m.map(function(o){
    var ps = parseSize(o.size) || parseSize(o.name);
    return { o: o, ps: ps, up: ps && ps.qty ? o.price / ps.qty : null };
  }).filter(function(x){ return x.up && isFinite(x.up); });

  var pool;
  if (withUnit.length >= 3){
    /* نوع الوحدة الأغلب (كجم/لتر/قطعة) — عشان مانقارنش كيلو بقطعة */
    var cnt = {};
    withUnit.forEach(function(x){ cnt[x.ps.unit] = (cnt[x.ps.unit] || 0) + 1; });
    var domUnit = Object.keys(cnt).sort(function(a, b){ return cnt[b] - cnt[a]; })[0];
    pool = withUnit.filter(function(x){ return x.ps.unit === domUnit; });
    var medUp = median(pool.map(function(x){ return x.up; }));
    /* استبعاد الشواذ: برّه ٣× الوسيط في أي اتجاه */
    var kept = pool.filter(function(x){ return x.up <= medUp * 3 && x.up >= medUp / 3; });
    if (kept.length) pool = kept;
    var med2 = median(pool.map(function(x){ return x.up; }));
    pool.sort(function(a, b){ return Math.abs(a.up - med2) - Math.abs(b.up - med2); });
    var alts = pool.slice().sort(function(a, b){ return a.up - b.up; }).slice(0, 10);
    return { cands: alts, ref: pool[0], n: m.length, unit: domUnit };
  }

  /* مفيش أحجام مقروءة كفاية: نقارن بالسعر نفسه */
  var medP = median(m.map(function(o){ return o.price; }));
  var list = m.slice().sort(function(a, b){ return a.price - b.price; }).slice(0, 10)
    .map(function(o){ return { o: o, ps: parseSize(o.size) || parseSize(o.name), up: null }; });
  var ref = m.slice().sort(function(a, b){ return Math.abs(a.price - medP) - Math.abs(b.price - medP); })[0];
  return { cands: list, ref: { o: ref, ps: parseSize(ref.size) || parseSize(ref.name), up: null }, n: m.length, unit: null };
}

function computeBasket(items, catIds){
  var out = [];
  catIds.forEach(function(id){
    var cat = CATS.filter(function(c){ return c.id === id; })[0];
    if (!cat) return;
    var p = pickFor(items, cat);
    if (!p){ out.push({ cat: cat, miss: true }); return; }
    var list = [p.ref].concat(p.cands.filter(function(x){ return x !== p.ref; }));
    var idx = (swapIdx[id] || 0) % list.length;
    out.push({ cat: cat, pick: list[idx], n: p.n, alts: list.length, unit: p.unit });
  });
  return out;
}

function renderBasket(){
  var host = $('#basket');
  host.innerHTML = '';
  var load = el('div', 'load');
  load.innerHTML = '<div class="spinner"></div><p>بنقرأ أسعار ' + (STORE_LABEL[currentStore] || currentStore) + '…</p>';
  host.appendChild(load);

  loadStore(currentStore).then(function(items){
    host.innerHTML = '';
    var ids = Object.keys(chosen).filter(function(k){ return chosen[k]; });
    if (!ids.length){ host.appendChild(el('p', 'empty', 'اختار بند واحد على الأقل.')); return; }
    var rows = computeBasket(items, ids);
    var total = 0, found = 0;
    rows.forEach(function(r){
      var row = el('div', 'bitem');
      if (r.miss){
        row.innerHTML = '<div><div class="catName">' + r.cat.label + '</div><div class="pname">مش لاقيينه في ' + (STORE_LABEL[currentStore]) + '</div></div><div class="price">—</div>';
        host.appendChild(row);
        return;
      }
      found++; total += r.pick.o.price;
      var o = r.pick.o, ps = r.pick.ps;
      var upTxt = ps ? (ps.unit === 'pc' ? num(o.price / ps.qty, 1) + ' ج/وحدة' : num(o.price / ps.qty, 1) + ' ج/' + (ps.unit === 'kg' ? 'كجم' : 'لتر')) : '';
      var left = el('div');
      left.appendChild(el('div', 'catName', r.cat.label + ' · ' + r.n + ' صنف مطابق في المتجر'));
      left.appendChild(el('div', 'pname', o.name));
      var sizeTxt = o.size || (ps ? (ps.qty + ' ' + (ps.unit === 'kg' ? 'كجم' : ps.unit === 'L' ? 'لتر' : 'قطعة')) : 'حجم غير مكتوب');
      left.appendChild(el('div', 'psize', sizeTxt + (upTxt ? ' · ' + upTxt : '')));
      var price = el('div', 'price', num(o.price, 2) + ' ج');
      if (o.old && o.old > o.price) price.appendChild(el('small', null, 'قبل الخصم ' + num(o.old, 2)));
      row.appendChild(left); row.appendChild(price);
      var acts = el('div', 'acts');
      if (o.url) acts.innerHTML = '<a href="' + o.url + '" target="_blank" rel="noopener">افتح المنتج ↗</a>';
      else acts.innerHTML = '<span>مفيش لينك مباشر للمنتج ده</span>';
      if (r.alts > 1){
        var b = el('button', 'swap', 'بدّل (' + ((swapIdx[r.cat.id] || 0) + 1) + '/' + r.alts + ')');
        b.onclick = function(){ swapIdx[r.cat.id] = ((swapIdx[r.cat.id] || 0) + 1) % r.alts; renderBasket(); };
        acts.appendChild(b);
      }
      row.appendChild(acts);
      host.appendChild(row);
    });

    var t = el('div', 'total');
    t.innerHTML = '<span>إجمالي السلة في ' + (STORE_LABEL[currentStore]) + ' · ' + found + ' من ' + rows.length + ' بند</span><b>' + num(total, 2) + ' ج</b>';
    host.appendChild(t);

    var note = el('p', 'note');
    note.innerHTML = 'دي <b>تكلفة النهاردة</b> بس. مفيش نسبة تغيير لأن مفيش سلسلة أسعار مسجلة — <b>التاريخ هيبدأ يبان بعد ٣٠ يوم من التسجيل</b>. ' +
      'الصنف اللي بيمثل البند هو أقرب صنف لوسيط سعر الوحدة بين الأصناف المطابقة، ومش شرط يكون اللي بتشتريه انت.';
    host.appendChild(note);

    var src = el('p', 'tiny');
    src.innerHTML = 'المصدر: <a href="' + BASE + 'offers/' + currentStore + '.json" target="_blank" rel="noopener">offers/' + currentStore + '.json</a> · عدد أصناف المتجر المقروءة: ' + num(items.length);
    host.appendChild(src);
  }).catch(function(e){
    host.innerHTML = '<p class="empty">مقدرناش نقرا ملف المتجر (' + e.message + '). جرّب متجر تاني.</p>';
  });
}

function renderCats(){
  var host = $('#cats');
  host.innerHTML = '';
  CATS.forEach(function(c){
    var b = el('button', 'cat' + (chosen[c.id] ? ' on' : ''), c.label);
    b.setAttribute('aria-pressed', chosen[c.id] ? 'true' : 'false');
    b.onclick = function(){
      chosen[c.id] = !chosen[c.id];
      swapIdx[c.id] = 0;
      b.className = 'cat' + (chosen[c.id] ? ' on' : '');
      b.setAttribute('aria-pressed', chosen[c.id] ? 'true' : 'false');
      renderBasket();
    };
    host.appendChild(b);
  });
}

function renderCompare(){
  var host = $('#cmpOut');
  host.innerHTML = '<div class="load"><div class="spinner"></div><p>بنقرأ ملفات المتاجر…</p></div>';
  var ids = Object.keys(chosen).filter(function(k){ return chosen[k]; });
  var stores = ['carrefour', 'kazyon', 'noon_express', 'noon'];
  Promise.all(stores.map(function(s){ return loadStore(s).catch(function(){ return null; }); })).then(function(res){
    var rows = [];
    res.forEach(function(items, i){
      if (!items) return;
      var b = computeBasket(items, ids);
      var total = 0, found = 0;
      b.forEach(function(r){ if (!r.miss){ total += r.pick.o.price; found++; } });
      rows.push({ store: stores[i], total: total, found: found, of: b.length });
    });
    rows.sort(function(a, b){ return a.total - b.total; });
    if (!rows.length){ host.innerHTML = '<p class="empty">مفيش متاجر اتقرأت.</p>'; return; }
    var t = '<table class="cmp"><thead><tr><th>المتجر</th><th>إجمالي السلة</th><th>بنود اتلقيت</th></tr></thead><tbody>';
    rows.forEach(function(r, i){
      t += '<tr class="' + (i === 0 ? 'cheap' : '') + '"><td>' + (STORE_LABEL[r.store] || r.store) + '</td><td class="num">' + num(r.total, 2) + ' ج</td><td>' + r.found + ' من ' + r.of + '</td></tr>';
    });
    t += '</tbody></table>';
    var cheapest = rows[0], priciest = rows[rows.length - 1];
    var gap = cheapest.total ? (priciest.total - cheapest.total) / cheapest.total * 100 : 0;
    host.innerHTML = t + '<p class="note">أرخص سلة النهاردة عند <b>' + (STORE_LABEL[cheapest.store]) + '</b>، وأغلاها عند <b>' + (STORE_LABEL[priciest.store]) + '</b> — فرق ' + pct(gap) + '. ' +
      'الفرق ده مش تضخم: كل متجر باكيت وحجم مختلف، والمقارنة على «بند مقابل بند» بالصنف الأقرب لوسيط سعر الوحدة، مش نفس المنتج.</p>' +
      '<p class="tiny">مصادر: offers/carrefour.json · offers/kazyon.json · offers/noon_express.json · offers/noon.json</p>';
  });
}

function renderHistory(){
  var host = $('#histOut');
  host.innerHTML = '<div class="load"><div class="spinner"></div><p>بنقرأ ملف التغييرات…</p></div>';
  fetchJSON(BASE + 'offers/price-changes-10pct.json').then(function(list){
    var byStore = {};
    list.forEach(function(x){ byStore[x.store] = (byStore[x.store] || 0) + 1; });
    var groceryKw = ['فراخ', 'دجاج', 'زيت', 'ارز', 'أرز', 'لبن', 'حليب', 'جبن', 'زبادي', 'منظف', 'صابون', 'سكر', 'مكرونه', 'شاي', 'سمن', 'دقيق', 'بيض'];
    var groc = list.filter(function(x){
      var n = norm(x.item);
      return groceryKw.some(function(k){ return n.indexOf(norm(k)) >= 0; });
    });
    var top = Object.keys(byStore).sort(function(a, b){ return byStore[b] - byStore[a]; }).slice(0, 3);
    var html = '<p class="note">الملف فيه <b>' + num(list.length) + '</b> صنف اتغير سعره ≥ ١٠٪. أكتر متجرين/تلاتة فيهم: ' +
      top.map(function(s){ return s + ' (' + byStore[s] + ')'; }).join(' · ') + '.</p>';
    html += '<p class="note">منهم <b>' + groc.length + '</b> أصناف بس من البقالة/البيت. يعني الملف ده <b>مش مؤشر تضخم شخصي</b>: أغلب اللي فيه ملابس، ومفيهوش تواريخ ولا سلسلة زمنية — قبل/بعد بس.</p>';
    if (groc.length){
      html += '<ul class="plain">' + groc.map(function(x){
        return '<li>' + x.item + ' — ' + num(x.before, 2) + ' ← ' + num(x.after, 2) + ' ج (' + pct(x.pct) + ') · ' + x.store + '</li>';
      }).join('') + '</ul>';
    }
    html += '<p class="tiny">المصدر الوحيد: <a href="' + BASE + 'offers/price-changes-10pct.json" target="_blank" rel="noopener">offers/price-changes-10pct.json</a></p>';
    host.innerHTML = html;
  }).catch(function(e){
    host.innerHTML = '<p class="empty">مقدرناش نقرا الملف (' + e.message + ').</p>';
  });
}

function renderMeds(){
  var host = $('#medNote');
  host.textContent = 'بنفحص ملف الأدوية…';
  fetchJSON(BASE + 'med/eg/medicines-top.json').then(function(d){
    var items = d.items || [];
    var withPrev = items.filter(function(i){ return i.price_prev != null && i.price_prev > 0; });
    var withChg = items.filter(function(i){ return i.change_pct != null; });
    host.innerHTML = 'الملف فيه <b>' + num(items.length) + '</b> صنف، متقرية في ' + (d.generated_at || '—') + '. ' +
      'أصناف عندها <b>سعر سابق</b> مسجل: <b>' + num(withPrev.length) + '</b> · أصناف عندها نسبة تغيير: <b>' + num(withChg.length) + '</b>. ' +
      'يعني مفيش مؤشر أسعار أدوية لسه — أول ما يبقى فيه سعرين متسجلين لنفس الصنف هيتحسب هنا. ' +
      '<a href="' + BASE + 'med/eg/medicines-index.json" target="_blank" rel="noopener">ملف الأدوية الكامل</a>';
  }).catch(function(e){
    host.textContent = 'مقدرناش نقرا ملف الأدوية (' + e.message + ').';
  });
}

/* =========================================================
   تشغيل
   ========================================================= */
function initTabs(){
  var t1 = $('#tab-re'), t2 = $('#tab-inf');
  function go(which){
    var re = which === 're';
    t1.classList.toggle('on', re); t2.classList.toggle('on', !re);
    t1.setAttribute('aria-selected', re); t2.setAttribute('aria-selected', !re);
    $('#pane-re').hidden = !re; $('#pane-inf').hidden = re;
    if (!re && !window.__infInit){ window.__infInit = 1; initInflation(); }
    try { if (re) history.replaceState(null, '', location.pathname); else location.hash = 'inf'; } catch (e) {}
  }
  if (typeof location !== 'undefined' && location.hash === '#inf') setTimeout(function(){ go('inf'); }, 0);
  t1.onclick = function(){ go('re'); };
  t2.onclick = function(){ go('inf'); };
}

/* أول يوم فيه لقطة أسعار بقالة محفوظة. لسه مفيش — عشان كده اليوم ٠. */
var HISTORY_START = null;

function renderBuild(){
  var badge = $('#dayBadge'), fill = $('#barFill'), note = $('#buildNote');
  var d = HISTORY_START ? Math.max(0, Math.floor((Date.now() - new Date(HISTORY_START).getTime()) / 86400000)) : 0;
  if (badge) badge.textContent = 'اليوم ' + d + ' من ٣٠';
  if (fill) fill.style.width = Math.min(100, d / 30 * 100) + '%';
  if (note) note.innerHTML = d === 0
    ? 'مفيش لقطة أسعار يومية محفوظة لسه، فمفيش سلسلة نقيس عليها. أول لقطة تتحفظ يبدأ منها العدّاد، وبعد ٣٠ يوم يبقى عندنا تغيير حقيقي لكل صنف نقدر نعرضه. لحد ساعتها: تكلفة السلة النهاردة والمقارنة بين المتاجر تحت — أرقام مقيسة مش مقدّرة.'
    : 'عدّى <b>' + d + '</b> يوم من أول لقطة. باقي <b>' + Math.max(0, 30 - d) + '</b> يوم ويبقى عندنا نسبة تغيير حقيقية.';
}

function initInflation(){
  renderBuild();
  renderCats();
  renderBasket();
  renderMeds();
  $('#store').onchange = function(e){
    currentStore = e.target.value;
    swapIdx = {};
    renderBasket();
  };
  $('#cmpBtn').onclick = renderCompare;
  $('#histBtn').onclick = function(){ this.disabled = true; renderHistory(); };
}

function init(){
  initTabs();
  fetchJSON(BASE + 'apt/index.json').then(function(data){
    renderRealEstate(buildRealEstate(data));
  }).catch(function(e){
    $('#reBody').innerHTML = '<div class="snap warn"><span class="snapTag">مشكلة</span><span>مقدرناش نقرا ملف العقارات (' + e.message + '). جرّب تحديث الصفحة.</span></div>';
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
