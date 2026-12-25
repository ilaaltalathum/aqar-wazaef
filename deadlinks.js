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
        ((j && j.dead) || []).forEach(function (x) { if (x && x.url) DEAD[norm(x.url)] = x.why || 'dead'; });
        return DEAD;
      })
      .catch(function () { DEAD = {}; return DEAD; });
  }
  function sweep() {
    if (!DEAD) return;
    var links = document.querySelectorAll('.card a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.__deadChecked) continue;
      a.__deadChecked = 1;
      if (DEAD[norm(a.href)]) {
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
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
