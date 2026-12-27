/* =====================================================================
   aqar-fix.js — باتش عيوب الموبايل، موقع «لاقيهالي»
   مراجعة ٢٥ ديسمبر ٢٠٢٦ على البيلد 2026-12-25-0922-6b944e

   كل بلوك معلَّم برقم العيب (D#). الملف مش بيعمل أي طلب شبكة
   ومش بيغيّر داتا — بس تعديلات عرض على DOM.

   التحميل: <script src="aqar-fix.js" defer></script> قبل </body>
   ===================================================================== */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width: 700px)');

  /* -------------------------------------------------------------------
     D21 — placeholder البحث «دوّر في الموقع… أو روح لقسم» مقطوع
     (١٦١px نص في ١٣٨px صندوق). لو مش داخل، بنقصّره لنص كامل.
     ------------------------------------------------------------------- */
  function fixPlaceholder() {
    var el = document.getElementById('hdrFieldPh');
    if (!el || el.dataset.aqShort) return;
    if (el.scrollWidth > el.clientWidth + 2) {
      el.textContent = 'دوّر في الموقع…';
      el.dataset.aqShort = '1';
    }
  }

  /* -------------------------------------------------------------------
     D3 — الأزرار العائمة: تختفي وهي نازلة بالسكرول، ترجع لما تقف
     أو تطلع. الـCSS بيحطها فوق الشريط السفلي؛ ده بس بيشيل التغطية
     وهي بتقرا.
     ------------------------------------------------------------------- */
  function scrollHide() {
    var last = window.pageYOffset, t = null, down = false;
    function set(v) {
      if (v === down) return;
      down = v;
      document.body.classList.toggle('aq-scroll-down', v);
    }
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset;
      var dy = y - last;
      if (Math.abs(dy) > 6) {
        set(dy > 0 && y > 240);
        last = y;
      }
      clearTimeout(t);
      t = setTimeout(function () { set(false); }, 400); /* وقف السكرول → ترجع */
    }, { passive: true });
  }

  /* -------------------------------------------------------------------
     D26 — صفحة العقارات بتكبر لـ٤٥٨٬٦٢٤px و١١٨٨ كارت مع التمرير
     (infinite scroll بـ٢٤ كارت كل مرة). الحد هنا ١٢٠ كارت، وبعد كده
     زرار «شوف المزيد» هو اللي بيزوّد — الترقيم مش بيتلمس، الداتا
     كلها لسه موجودة، بس مش بتترسم كلها مرة واحدة.
     الإصلاح الأساسي في index.html (سطر aptShown)؛ ده شبكة أمان
     لو الصفحة اتحدّثت والسطر رجع.
     ------------------------------------------------------------------- */
  function capApts() {
    var n = 0;
    var iv = setInterval(function () {
      n++;
      if (n > 14) return clearInterval(iv);
      var box = document.getElementById('aptsList') || document.querySelector('#apts .grid, #apts');
      if (!box) return;
      var cards = box.getElementsByClassName('card');
      if (cards.length > 130) {
        for (var i = 130; i < cards.length; i++) cards[i].style.display = 'none';
      }
    }, 500);
  }


  /* -------------------------------------------------------------------
     D3 — شريحة «أذكار الصباح» كانت عائمة فوق نص الكروت. بقت بانر في
     التدفق تحت الشريط الإخباري: مش فوق أي كارت ولا زرار، وبتظهر
     مرة واحدة في الجلسة، وليها زر قفل.
     ------------------------------------------------------------------- */
  var adhShown = false;
  window.__aqDockAdhkar = dockAdhkar;
  function dockAdhkar() {
    var el = document.getElementById('adRem');
    if (!el) return;
    var tk = document.getElementById('tickerBar');
    if (tk && el.previousElementSibling !== tk) {
      tk.insertAdjacentElement('afterend', el);
    }
    el.classList.add('aq-inflow');
    var seen = false;
    try { seen = sessionStorage.getItem('aq_adrem_seen') === '1'; } catch (e) {}
    if (seen && !adhShown) { el.style.display = 'none'; return; }
    el.style.display = 'flex';
    if (!adhShown) {
      adhShown = true;
      try { sessionStorage.setItem('aq_adrem_seen', '1'); } catch (e) {}
      el.addEventListener('click', function () { el.style.display = 'none'; });
    }
  }

  /* -------------------------------------------------------------------
     D1 — سطر الصلاة في شريط الصلاة بادئ بـ«الصلاة الجاية:» وبيتقصّ
     عند «دقيقة». بنشيل البادئة على الموبايل (نفس صياغة أحمد:
     «الظهر · فاضل ٢:٢٩ · القاهرة · ٠٩:٣٣»).
     ------------------------------------------------------------------- */
  function tidyNext() {
    var n = document.getElementById('pbNext');
    if (!n) return;
    var t = n.textContent || '';
    var p = 'الصلاة الجاية:';
    if (t.indexOf(p) === 0) n.textContent = t.slice(p.length).trim();
  }
  function watchNext() {
    tidyNext();
    var n = document.getElementById('pbNext');
    if (!n || n.__aqWatch) return;
    n.__aqWatch = 1;
    try {
      new MutationObserver(tidyNext).observe(n, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }

  function init() {
    fixPlaceholder();
    if (mq.matches) { scrollHide(); capApts(); }
    dockAdhkar();
    watchNext();
    setTimeout(dockAdhkar, 900);
    setTimeout(dockAdhkar, 2600);
    /* adhkar.js بيتحمّل بعد window.load، فبيخلق #adRem متأخر — بنعيد المحاولة
       لحد ما يظهر (محدود)، وإلا بيفضل position:fixed فوق الكروت. */
    (function(){ var n=0; var iv=setInterval(function(){ n++; dockAdhkar();
      var el=document.getElementById('adRem');
      if((el&&el.classList.contains('aq-inflow'))||n>40) clearInterval(iv); }, 500); })();
    setTimeout(watchNext, 900);
    setTimeout(watchNext, 2600);
    window.addEventListener('resize', fixPlaceholder);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
