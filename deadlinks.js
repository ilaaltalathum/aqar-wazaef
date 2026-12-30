/* deadlinks.js — بيشيل زرار اللينك من أي كارت رابطه اتفحص وطلع ميت (dead-links.json).
   الكارت بيفضل زي ما هو (عنوان/صورة/مصدر) — الزرار بس اللي بيختفي. */
(function () {
  'use strict';
  var DEAD = null, KEY = 'lq_dead_links_v1';
  function norm(u) {
    try { u = String(u || '').split('#')[0].replace(/\/+$/, ''); } catch (e) { return ''; }
    return u.toLowerCase();
  }
  function load() {
    if (DEAD) return Promise.resolve(DEAD);
    var b = window.BUILD || (document.getElementById('build') || {}).textContent || '';
    return fetch('dead-links.json?v=' + encodeURIComponent(String(b).replace('build ', '')), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        DEAD = {};
        ((j && j.dead) || []).forEach(function (x) { if (x && x.url) DEAD[norm(x.url)] = x; });
        return DEAD;
      })
      .catch(function () { DEAD = {}; return DEAD; });
  }
  /* 2026-12-30: الرابط ما يتشالش غير لما يطلع ميت في جولتين مختلفتين.
     جولة واحدة = إشارة، مش دليل. ولو مفيش dead_rounds خالص، منعتبرهاش جولة. */
  function roundsOf(x) {
    var r = (x && x.dead_rounds) || [], seen = {}, n = 0;
    for (var i = 0; i < r.length; i++) { var d = String(r[i] || '').slice(0, 10); if (d && !seen[d]) { seen[d] = 1; n++; } }
    return n;
  }
  function isDead(x) { return roundsOf(x) >= 2; }
  function sweep() {
    if (!DEAD) return;
    var links = document.querySelectorAll('.card a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.__deadChecked) continue;
      a.__deadChecked = 1;
      if (isDead(DEAD[norm(a.href)])) {
        try { a.parentNode.removeChild(a); } catch (e) { a.style.display = 'none'; }
      }
    }
  }
  function boot() {
    load().then(function () {
      sweep();
      try {
        new MutationObserver(function () { clearTimeout(window.__dlT); window.__dlT = setTimeout(sweep, 250); })
          .observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
      setTimeout(sweep, 1500);
      setTimeout(sweep, 4000);
      /* 2026-12-30: الكروت بتترسم بعد البوت (تبويبات، فلاتر، «المزيد»)، والكنس كان بيخلص
         قبلها فكانت لينكات ميتة بتفضل ظاهرة. كنس مستمر + حارس كليك. */
      try { setInterval(sweep, 2500); } catch (e) {}
      try {
        document.addEventListener('click', function (ev) {
          var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
          if (a && isDead(DEAD && DEAD[norm(a.href)])) {
            ev.preventDefault(); ev.stopPropagation();
            try { if (typeof window.toast === 'function') window.toast('الرابط ده مش شغال'); } catch (e2) {}
          }
        }, true);
      } catch (e) {}
      try { window.__deadLinks = { isDead: function (u) { return !!(DEAD && isDead(DEAD[norm(u)])); }, rounds: roundsOf }; } catch (e) {}
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
