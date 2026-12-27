
(function(){
  var face=document.getElementById('clkFace'); if(!face) return;
  var NS='http://www.w3.org/2000/svg';
  function mk(t,a,par){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(par) par.appendChild(e); return e; }
  var CITIES=[['القاهرة','Africa/Cairo'],['الرياض','Asia/Riyadh'],['دبي','Asia/Dubai'],['لندن','Europe/London'],['نيويورك','America/New_York'],['طوكيو','Asia/Tokyo'],['إستانبول','Europe/Istanbul'],['برلين','Europe/Berlin']];
  var ring=mk('g',{id:'skRing'},face);
  var nodes=CITIES.map(function(c,i){
    var ang=(i*(360/CITIES.length)-90)*Math.PI/180, r=95;
    var x=100+Math.cos(ang)*r, y=100+Math.sin(ang)*r;
    var g=mk('g',{},ring);
    var nm=mk('text',{x:x.toFixed(1),y:(y-2).toFixed(1),'text-anchor':'middle','font-size':'6.2',fill:'#9fb9bd'},g);
    nm.textContent=c[0];
    var tm=mk('text',{x:x.toFixed(1),y:(y+6).toFixed(1),'text-anchor':'middle','font-size':'6.6',fill:'#eaf6f7','font-weight':'900'},g);
    tm.textContent='--:--';
    return {tz:c[1], el:tm};
  });
  function toAr(n){ return String(n).replace(/[0-9]/g,function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function upd(){
    var _sk=document.documentElement.getAttribute('data-clock-skin'); if(_sk!=='13') return;
    var now=new Date();
    nodes.forEach(function(n){
      try{ var f=new Intl.DateTimeFormat('en-GB',{timeZone:n.tz,hour:'2-digit',minute:'2-digit',hour12:false}).format(now).split(':');
        n.el.textContent=toAr(f[0])+':'+toAr(f[1]); }catch(e){}
    });
  }
  var dig=document.getElementById('clkDig');
  if(dig) new MutationObserver(upd).observe(dig,{childList:true,characterData:true,subtree:true});
  var prev=window.__clkSkin;
  window.__clkSkin=function(n){ if(prev) prev(n); ring.style.display=(n===13)?'':'none'; upd(); };
  upd();
})();

;

(function(){
  var sheet=document.getElementById('clkSheet'); if(!sheet) return;
  var SKINS=[1,2,3,4,5,6,7,8,9,10,11,13];
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  var bar=document.createElement('div'); bar.id='clkSkinBar';
  bar.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;padding:0 12px 8px';
  var prev=document.createElement('button'); prev.type='button'; prev.className='clkbtn'; prev.style.cssText='flex:0 0 44px;min-height:36px;font-weight:900'; prev.textContent='\u2039';
  var lbl=document.createElement('span'); lbl.style.cssText='font-size:.78rem;font-weight:900;color:var(--muted)';
  var next=document.createElement('button'); next.type='button'; next.className='clkbtn'; next.style.cssText='flex:0 0 44px;min-height:36px;font-weight:900'; next.textContent='\u203a';
  bar.appendChild(prev); bar.appendChild(lbl); bar.appendChild(next);
  var tabs=sheet.querySelector('.clktabs'); if(tabs&&tabs.parentNode) tabs.parentNode.insertBefore(bar,tabs);
  function cur(){ try{ return parseInt(localStorage.getItem('clock_skin')||'0',10)||0; }catch(e){ return 0; } }
  function apply(n){
    if(window.__clkSkin) window.__clkSkin(n);
    else document.documentElement.setAttribute('data-clock-skin',String(n));
    try{ localStorage.setItem('clock_skin',String(n)); }catch(e){}
    var i=SKINS.indexOf(n);
    lbl.textContent=T('الشكل ','Skin ')+(i>=0?i+1:0)+' / '+SKINS.length;
  }
  function step(d){
    var n=cur(); var i=SKINS.indexOf(n);
    if(i<0) i=0;
    i=(i+d+SKINS.length)%SKINS.length;
    apply(SKINS[i]);
  }
  prev.onclick=function(e){ e.preventDefault(); step(-1); };
  next.onclick=function(e){ e.preventDefault(); step(1); };
  var saved=cur(); if(saved) apply(saved);
  var ob=document.getElementById('pbClock');
  if(ob) ob.addEventListener('click',function(){ var n=cur(); if(n) setTimeout(function(){ apply(n); },60); });
  window.__clkApplySkin=apply;
})();

;

(function(){
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  function panels(){ return {isl:document.getElementById('panel-islamic'), qr:document.getElementById('panel-quran')}; }
  /* ---------- زرار رجوع واحد عايم (id واحد، ٤٤px) ---------- */
  var bk=document.createElement('button');
  bk.type='button'; bk.id='islNavBack'; bk.className='qr-btn';
  bk.style.cssText='position:fixed;bottom:74px;inset-inline-start:12px;z-index:940;min-height:44px;padding:0 14px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.28);font-weight:900;display:none';
  bk.textContent=T('‹ رجوع','‹ Back');
  /* شال الأب الزرار العايم: fixed فوق المحتوى = بيغطي كروت وفورمات. الرجوع من الهيدر + Esc. */
  /* document.body.appendChild(bk); */
  function goBack(){
    var p=panels();
    if(p.qr && !p.qr.hidden){
      if(window.__qrMode && window.__qrChooser){ window.__qrChooser(); return; }
      var t=document.querySelector('.tab[data-tab="islamic"]'); if(t){ t.click(); return; }
    }
    if(p.isl && !p.isl.hidden){
      var any=false;
      ['quran','adhkar','doaa','ruqya','zad','skinah','plans'].forEach(function(k){ var m=document.getElementById('islSec-'+k); if(m&&!m.hidden) any=true; });
      var aw=document.getElementById('adWrap'); if(aw && aw.style.display!=='none' && aw.style.display!=='') any=true;
      if(!any){ if(window.__goHome) window.__goHome(); return; }
      var ch=document.getElementById('qrLevels'); if(ch) ch.hidden=true;
      if(window.__onlyIsl) window.__onlyIsl(null);
      var aw2=document.getElementById('adWrap'); if(aw2) aw2.style.display='none';
      var qr=document.getElementById('quranReader'); if(qr) qr.style.display='none';
      try{ document.querySelectorAll('#islSectionsRow button').forEach(function(b){ b.classList.remove('on'); }); }catch(e){}
      var r=document.getElementById('islSectionsRow'); if(r) r.scrollIntoView({block:'center'});
    }
  }
  bk.onclick=goBack;
  function sync(){
    var p=panels();
    var on=!!((p.isl&&!p.isl.hidden)||(p.qr&&!p.qr.hidden));
    bk.style.display=on?'block':'none';
  }
  setInterval(sync,600); sync();
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape') return;
    var p=panels(); if(!((p.isl&&!p.isl.hidden)||(p.qr&&!p.qr.hidden))) return;
    var cs=document.getElementById('clkSheet'); if(cs && !cs.hidden) return;
    var t=e.target||{}, tag=(t.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
    e.preventDefault(); e.stopImmediatePropagation(); goBack();
  },true);
  /* ---------- «امسح الفلاتر» لأذكار وأدعية ---------- */
  function addClear(){
    [['adhkar','adWrap'],['doaa','islSec-doaa']].forEach(function(pair){
      var host=document.getElementById(pair[1]); if(!host) return;
      var chips=host.querySelector('.adchips, .chips, .ccr'); if(!chips) return;
      if(host.querySelector('.islClear')) return;
      var b=document.createElement('button'); b.type='button'; b.className='chip islClear';
      b.style.cssText='min-height:40px;margin:0 0 8px;font-weight:900';
      b.textContent=T('امسح الفلاتر','Clear filters');
      b.onclick=function(){
        try{
          var all=chips.querySelector('button');
          if(all) all.click();
          chips.querySelectorAll('button.on,button.active').forEach(function(c){ c.classList.remove('on'); c.classList.remove('active'); });
        }catch(e){}
      };
      chips.parentNode.insertBefore(b, chips);
    });
  }
  setInterval(addClear, 1200); addClear();
})();
