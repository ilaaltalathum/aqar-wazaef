
/* رجوع من مستوى القرآن للشبكة السبعة — من زرار الهيدر نفسه، من غير أي زرار عايم */
(function(){
  var btn=document.getElementById('hdrBackCardsTop'); if(!btn) return;
  function inLevel(){
    /* «جوه القرآن» = لوحة القرآن ظاهرة (أي مستوى) — مش فلاج المود */
    var q=document.getElementById('panel-quran'), i=document.getElementById('panel-islamic');
    var qv=!!(q && !q.hidden && q.offsetParent!==null);
    return qv || !!window.__qrMode;
  }
  function label(){
    var want=inLevel()?'القرآن':'الأقسام';
    var cur=(btn.textContent||'').replace(/[\u200f\s]/g,'');
    if(cur!=='‹'+want && cur!=='<'+want){ btn.innerHTML='<span aria-hidden="true">‹</span> '+want; }
  }
  setInterval(label,400); label();
  /* capture على المستند: بيشتغل قبل أي هاندلر متسجّل على الزرار نفسه */
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('#hdrBackCardsTop'):null;
    if(!t) return;
    if(!inLevel()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try{ window.__qrMode=null; if(window.__qrChooser) window.__qrChooser(); }catch(_){}
    var t=document.querySelector('.tab[data-tab="islamic"]'); if(t){ t.click(); }
    setTimeout(function(){
      try{ if(window.__onlyIsl) window.__onlyIsl(null); }catch(_){}
      var r=document.getElementById('islSectionsRow'); if(r){ try{ r.scrollIntoView({block:'center'}); }catch(_){} }
    },220);
  },true);
})();

;

/* زرار «اسألني» العايم: يختفي وانت نازل في القايمة ويرجع لما تطلع — عشان ميغطيش شارات الكروت */
(function(){
  var last=0;
  function fab(){ return document.getElementById('lq-fab'); }
  window.addEventListener('scroll',function(){
    var f=fab(); if(!f) return;
    var y=window.scrollY||document.documentElement.scrollTop||0;
    if(y>last+36){ f.classList.add('lq-hide'); }
    else if(y<last-36){ f.classList.remove('lq-hide'); }
    last=y;
  },{passive:true});
})();

;

/* أي صورة مش محدّد لها تحميل: تتأجل لحد ما تقرب من الشاشة + فك ترميز غير حاجز */
(function(){
  function tag(root){
    var list=(root||document).querySelectorAll? (root||document).querySelectorAll('img:not([loading])') : [];
    for(var i=0;i<list.length;i++){ list[i].setAttribute('loading','lazy'); list[i].setAttribute('decoding','async'); }
  }
  tag(document);
  document.addEventListener('DOMContentLoaded',function(){ tag(document); });
  var n=0; var t=setInterval(function(){ tag(document); if(++n>20) clearInterval(t); },1500);
  try{ new MutationObserver(function(m){ m.forEach(function(x){ x.addedNodes&&x.addedNodes.forEach&&x.addedNodes.forEach(function(nd){ if(nd.nodeType===1) tag(nd); }); }); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

;

/* «اسألني» بقى عنصر في الشريط السفلي — مفيش زرار عايم فوق المحتوى */
(function(){
  function move(){
    var f=document.getElementById('lq-fab'), bar=document.getElementById('bottombar');
    if(!f||!bar||f.__moved||f.parentElement===bar) { if(f&&bar&&f.parentElement===bar) f.__moved=1; return; }
    f.__moved=1; f.className='bbtn'; f.removeAttribute('style');
    bar.insertBefore(f, bar.firstChild);
  }
  var n=0; var t=setInterval(function(){ move(); if(++n>40) clearInterval(t); },500);
  document.addEventListener('DOMContentLoaded',move);
  try{ new MutationObserver(move).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

;

/* التاب النشط في شريط قسم الأدوية يتزحلق لحد ما يبان */
(function(){
  function reveal(){
    var nav=document.getElementById('medSubnav'); if(!nav) return;
    var on=nav.querySelector('button.on'); if(!on) return;
    var nr=nav.getBoundingClientRect(), or_=on.getBoundingClientRect();
    if(or_.left<nr.left+4 || or_.right>nr.right-4){ try{ on.scrollIntoView({block:'nearest',inline:'center'}); }catch(e){} }
  }
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('#medSubnav button'):null;
    if(b) setTimeout(reveal,60);
  },true);
  setTimeout(reveal,800);
})();
