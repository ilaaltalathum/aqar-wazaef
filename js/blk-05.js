
/* inlined ph.js */
/* ===== بديل مباشر لـ div.noph النصّي =====
   بدل:
     var ph=el("div","noph","مفيش صورة"); ph.style.cssText="width:100%;height:150px;..."; c.appendChild(ph);
   بقى:
     c.appendChild(phBlock({name:r.title, tab:"initiatives", h:150}));

   للشبكة الصغيرة (الملابس ٤ أعمدة): phBlock({name:t, tab:"clothes", h:120, small:true})
   نفس المقاس بالظبط — الشبكة مش هتتكسّر.
*/
(function(){
  var ICONS = {
    initiatives:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
    health:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/><path d="M12 9.5v4M10 11.5h4"/></svg>',
    hajj:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V8l7-4 7 4v12"/><path d="M4 20h16"/><path d="M10 20v-5h4v5"/></svg>',
    news:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9.5h6M7 13h10M7 16h7"/></svg>',
    clothes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3"/><path d="M9 4a3 3 0 0 0 6 0"/></svg>',
    'default':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 15.5l4-4 4 4 3-3 5 5"/></svg>'
  };
  var LABELS = {initiatives:'مبادرة', health:'خدمة صحية', hajj:'باقة', news:'خبر', clothes:'منتج'};
  var SKIP = ['مبادرة','برنامج','مشروع','فندق','قناة','شركة','هيئة','وزارة','صندوق','جهاز','مركز','بنك','the','a','an','of'];
  function words(s){ s=String(s||'').replace(/\s+/g,' ').trim(); return s? s.split(' ') : []; }
  function startIndex(w){
    for (var i=0;i<w.length;i++){
      var t=w[i].replace(/[«»"'\(\)،,.:؛;!?]/g,'');
      if (t && SKIP.indexOf(t.toLowerCase())<0) return i;
    }
    return 0;
  }
  function shortName(s,max){
    max=max||44;
    var w=words(s);
    if (!w.length) return 'بلا صورة';
    var i=startIndex(w), out=[];
    for (var j=i;j<w.length && out.length<4;j++){
      var cand=out.concat([w[j]]).join(' ');
      if (out.length && cand.length>22) break;
      out.push(w[j]);
    }
    var t=out.join(' ');
    if (t.length>max){ t=t.slice(0,max).replace(/\s+\S*$/,''); }
    /* لو الاسم اتقطع جوّه قوس مفتوح، نرجّع لآخر كلمة كاملة قبل القوس */
    var op=(t.match(/[\(\[\{«]/g)||[]).length, cl=(t.match(/[\)\]\}»]/g)||[]).length;
    if (op>cl){ var cut=t.search(/[\(\[\{«][^\)\]\}»]*$/); if (cut>0) t=t.slice(0,cut); }
    t=t.replace(/[\s\-–—،,.:؛;]+$/,'').trim();
    if (!t) t=w[i]||w[0]||'';
    return t;
  }
  window.phBlock = function(opts){
    opts=opts||{};
    var name=opts.name||'', tab=opts.tab||'default';
    var d=document.createElement('div');
    d.className='ph-card'+(opts.small?' ph-card--sm':'');
    if (opts.h) d.style.setProperty('--ph-h', opts.h+'px');
    d.setAttribute('role','img');
    d.setAttribute('aria-label',(LABELS[tab]||'بطاقة')+(name?' — '+name:'')+' — بلا صورة');
    var mark=document.createElement('div'); mark.className='ph-card__mark';
    var txt=name? shortName(name) : '';
    if (txt){ var sp=document.createElement('span'); sp.textContent=txt; if (txt.length>16) d.classList.add('ph-card--long'); mark.appendChild(sp); }
    var badge=document.createElement('span'); badge.className='ph-card__badge';
    badge.innerHTML=(ICONS[tab]||ICONS['default'])+'<span>'+(LABELS[tab]||'بطاقة')+'</span>';
    d.appendChild(mark); d.appendChild(badge);
    return d;
  };
})();


;

/* inlined deadlinks.js */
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
  /* 2026-12-30: الرابط ما يتشالش غير لما يطلع ميت في جولتين مختلفتين. جولة واحدة = إشارة مش دليل. */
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


;

/* يحوّل أي «مفيش صورة» قديم لبلوك بديل بنفس المقاس — من غير ما نلمس الـ٩ مواضع */
(function(){
  var busy=false;
  function tabOf(el){ var p=el.closest?el.closest('[id^="panel-"]'):null; return p?p.id.replace('panel-',''):''; }
  function nameOf(card){
    try{
      var t=card.querySelector('.ititle,.ctitle,h3,h4');
      if(t&&t.textContent.trim()) return t.textContent.trim();
      var o=card.querySelector('.ostore');
      if(o&&o.textContent.trim()) return o.textContent.trim();
    }catch(e){}
    return '';
  }
  function pass(){
    if(busy||typeof window.phBlock!=="function") return;
    busy=true;
    try{
      var nodes=document.querySelectorAll('.noph');
      for(var i=0;i<nodes.length;i++){
        var el=nodes[i];
        if(el.__ph) continue;
        el.__ph=1;
        var card=el.closest?el.closest('.card'):el.parentNode;
        var h=Math.round(el.getBoundingClientRect().height)||150;
        var b=null;
        try{ b=window.phBlock({name:(('__phname' in el)?el.__phname:nameOf(card||el)), tab:tabOf(el), h:h, small:h<=150}); }catch(e){ b=null; }
        if(b&&el.parentNode){ b.setAttribute('data-ph-upgraded','1'); el.parentNode.replaceChild(b,el); }
      }
    }catch(e){}
    busy=false;
  }
  function debounce(){ clearTimeout(window.__phT); window.__phT=setTimeout(pass,220); }
  document.addEventListener('DOMContentLoaded',debounce);
  document.addEventListener('click',debounce,true);
  try{ new MutationObserver(debounce).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setTimeout(pass,1200); setTimeout(pass,3000);
})();
