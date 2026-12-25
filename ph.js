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
