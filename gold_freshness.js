/* gold_freshness.js — سطر "قراءة" و"آخر تغير في السعر" + تحذير السعر القافل + سطر المصدر التاني.
   الإدراج: <script src="gold_freshness.js" defer></script> بعد سكربت الصفحة.
   بيقرا: gold.json · fx.json · gold_sources.json  (كلهم على نفس المسار)
   مش بيلمس أي عنصر موجود — بيضيف عناصر جديدة تحت #goldMeta و#fxMeta بس.
   أي خطأ بيتمسك ويسكت، عشان ما يكسرش التاب. */
(function () {
  'use strict';
  var BUILD = window.BUILD || '';
  function q(id) { return document.getElementById(id); }
  function num(n, d) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    try { return Number(n).toLocaleString((window.__isEn&&window.__isEn())?'en-GB':'ar-EG', { maximumFractionDigits: d == null ? 2 : d }); }
    catch (e) { return String(n); }
  }
  function when(iso) {
    if (!iso) return '—';
    try {
      var d = new Date(iso);
      if (isNaN(d)) return String(iso);
      return d.toLocaleString((window.__isEn&&window.__isEn())?'en-GB':'ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) { return String(iso); }
  }
  function get(url) {
    return fetch(url + '?v=' + encodeURIComponent(BUILD), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function line(host, text, color, weight) {
    if (!host) return null;
    /* 2026-12-31 (الأب): نفس السطر كان بيترسم مرتين (التحذير البرتقالي فوق الحاسبة).
       أي سطر بنفس النص موجود جنب الـhost خلاص ⇒ مش بنضيفه تاني. */
    try {
      var _sib = host.parentNode ? host.parentNode.children : null;
      if (_sib) for (var _i = 0; _i < _sib.length; _i++) {
        var _e = _sib[_i];
        if (_e !== host && _e.nodeType === 1 && (_e.textContent || '').trim() === text) return _e;
      }
    } catch (e) {}
    var el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = 'font-size:.78rem;margin-top:4px;line-height:1.7;color:' + (color || 'inherit') +
      ';font-weight:' + (weight || '400');
    host.parentNode.insertBefore(el, host.nextSibling);
    return el;
  }
  function freshness(host, obj, label) {
    if (!host || !obj) return;
    var asOf = obj.as_of;
    var changed = null, worst = 0;
    var holders = [];
    /* العيارات بس — الجنيه المصري ليه سطره لوحده، وعمره مختلف تمامًا */
    if (obj.karat) { Object.keys(obj.karat).forEach(function (k) { holders.push(obj.karat[k]); }); }
    var nowMs = Date.now();
    function hoursSince(t) {
      if (!t) return null;
      var d = new Date(t).getTime();
      if (isNaN(d)) return null;
      return Math.max(0, (nowMs - d) / 3600000);
    }
    holders.forEach(function (v) {
      if (!v) return;
      /* العمر بيتحسب وقت العرض من price_changed_at — مش من static_hours المكتوبة وقت الحفظ */
      var h = hoursSince(v.price_changed_at);
      if (h !== null && h > worst) { worst = h; changed = v.price_changed_at; }
    });
    if (!changed) return;
    /* ٢٠٢٧-٠١-٠١ (الأب): سطر واحد للقدم في الهيدر — مش سطر للقراءة وسطر للتحذير.
       وقت «آخر فحص» أصلاً في سطر الميتا فوقه، فمش بنكرره هنا. */
    var _hLeft = Math.round(worst);
    line(host, 'السعر ثابت من ' + when(changed) +
      (worst >= 6 ? (window.__isEn&&window.__isEn() ? (' — unchanged for ' + num(_hLeft,0) + ' hours, the market may have moved.') : (' — السوق ممكن يكون اتحرك (' + num(_hLeft,0) + ' ساعة)')) : ''),
      worst >= 6 ? '#b45309' : null, worst >= 6 ? '700' : '600');
    /* أساس الحقل (إنه أول قراءة شفنا فيها الرقم، مش وقت تغيّر السوق) في tooltip — مش في السطر */
    try {
      var basis = null;
      if (obj.karat) {
        Object.keys(obj.karat).forEach(function (k) {
          var v = obj.karat[k];
          if (v && v.price_changed_at === changed && v.price_changed_at_basis) basis = v.price_changed_at_basis;
        });
      }
      if (basis && host.lastElementChild) host.lastElementChild.title = basis;
    } catch (e) {}
    /* 2026-12-31: في تاب العملات (fxMeta) البيانات دي عيارات ذهب — التحذير بيقول للزائر حاجة عن غير اللي
       قدامه. تاب العملات عنده تحذيره لكل عملة ([data-fx-stale]). */
    /* سطر التحذير المنفصل اتشال — دخل جوّه سطر القدم نفسه فوق */
    /* سطر منفصل: قدم القراءة نفسها. السعر ممكن يكون ثابت والسوق شغال، والقراءة ممكن تكون قديمة */
    /* الجنيه المصري: مصدره مختلف وعمره بيتحسب لوحده */
    try {
      var pd = obj.pound;
      var ph = pd ? (typeof pd.static_hours === 'number' ? pd.static_hours : hoursSince(pd.price_changed_at)) : null;
      if (ph !== null && ph >= 6) {
        line(host, '⚠ سعر الجنيه من iSagha مش بيتحدّث من ' + num(Math.round(ph), 0) + ' ساعة.', '#b45309', '700');
      }
    } catch (e) {}
    var asOfH = hoursSince(asOf);
    if (asOfH !== null && asOfH >= 6) {
      line(host, '⚠ آخر قراءة للأسعار بقالها ' + num(Math.round(asOfH), 0) + ' ساعة — الرقم ممكن يكون قديم.',
        '#b45309', '700');
    }
  }
  function secondSource(host) {
    if (!host) return;
    get('gold_sources.json').then(function (j) {
      if (!j || !j.diff) return;
      var d = j.diff['21'];
      if (!d || Math.abs(d.egp) < 25) return;
      var alt = (j.sources || []).filter(function (s) { return !s.is_primary; })[0];
      if (!alt) return;
      var v = alt.karat && alt.karat['21'];
      if (!v) return;
      line(host, 'مصدر تاني — ' + alt.name + ': عيار ٢١ ' + num(v.buy) + ' / ' + num(v.sell) +
        ' (قراءة ' + when(alt.read_at) + ') · الفرق ' + num(Math.abs(d.egp)) + ' ج.م (' +
        num(Math.abs(d.pct)) + '٪)', '#6b7280', '600');
      line(host, 'الرقم الأساسي من ' + ((j.sources[0] || {}).name || 'آي صاغة') + '.', '#9ca3af', '400');
    });
  }
  function run() {
    try {
      var goldHost = q('goldMeta'), fxHost = q('fxMeta');
      if (goldHost) get('gold.json').then(function (j) { try { freshness(goldHost, j); } catch (e) {} });
      if (fxHost) get('currencies.json').then(function (j) { try { freshness(fxHost, j); } catch (e) {} });
      if (goldHost) secondSource(goldHost);
    } catch (e) { /* never break the tab */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else setTimeout(run, 800);
})();
