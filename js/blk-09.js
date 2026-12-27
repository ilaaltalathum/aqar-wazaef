
(function(){
  var sheet=document.getElementById('clkSheet'); if(!sheet) return;
  var face=document.getElementById('clkFace'); if(!face) return;
  var NS='http://www.w3.org/2000/svg';
  function mk(t,attrs,parent){ var e=document.createElementNS(NS,t); for(var k in attrs) e.setAttribute(k,attrs[k]); if(parent) parent.appendChild(e); return e; }
  /* أرقام ١٢ ٣ ٦ ٩ للشكل ١ و٢ و٨ */
  var nums=mk('g',{id:'skNums'},face);
  [[12,100,30],[3,172,104],[6,100,180],[9,28,104]].forEach(function(p){
    var t=mk('text',{x:p[1],y:p[2],'text-anchor':'middle','font-size':'14'},nums);
    t.textContent=String(p[0]).replace(/[0-9]/g,function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  });
  nums.style.display='none';
  /* قوس الثواني (٣) — SVG مستقل حوالين الرقم الكبير */
  var dig0=document.getElementById('clkDig');
  var arcSvg=document.createElementNS(NS,'svg');
  arcSvg.setAttribute('viewBox','0 0 200 200'); arcSvg.id='skArcSvg';
  arcSvg.style.cssText='display:none;width:200px;height:200px;margin:2px auto -150px;position:relative;z-index:1';
  var arc=mk('circle',{id:'skArc',cx:'100',cy:'100',r:'92',fill:'none',stroke:'#22d3ee','stroke-width':'4','stroke-linecap':'round','stroke-dasharray':'578','stroke-dashoffset':'578',transform:'rotate(-90 100 100)'},arcSvg);
  var arcBg=mk('circle',{cx:'100',cy:'100',r:'92',fill:'none',stroke:'rgba(255,255,255,.10)','stroke-width':'4'},arcSvg);
  if(dig0&&dig0.parentNode) dig0.parentNode.insertBefore(arcSvg,dig0);
  arc.style.display='';
  /* حلقات (٦) */
  var rings=mk('g',{id:'skRings'},face);
  var R=[[86,'#f2b544',1],[70,'#22d3ee',1],[54,'#f472b6',1]];
  var ringEls=R.map(function(r){
    var c=mk('circle',{cx:'100',cy:'100',r:r[0],fill:'none',stroke:r[1],'stroke-width':'6','stroke-linecap':'round','stroke-dasharray':'1 999',opacity:'.9'},rings);
    return c;
  });
  rings.style.display='none';
  /* شرائط (١٠) */
  var page=document.querySelector('.clkpage[data-clkpage="clock"]');
  if(page){
    var bars=document.createElement('div'); bars.id='skBars';
    bars.innerHTML='<div><div class="sklab"><span>\u0633\u0627\u0639\u0629</span><span id="skVh"></span></div><div class="skb h"><i id="skBh"></i></div></div>'+
      '<div><div class="sklab"><span>\u062f\u0642\u064a\u0642\u0629</span><span id="skVm"></span></div><div class="skb m"><i id="skBm"></i></div></div>'+
      '<div><div class="sklab"><span>\u062b\u0627\u0646\u064a\u0629</span><span id="skVs"></span></div><div class="skb s"><i id="skBs"></i></div></div>';
    var digEl=document.getElementById('clkDig');
    if(digEl&&digEl.parentNode) digEl.parentNode.insertBefore(bars,digEl.nextSibling);
    var sb=document.createElement('div'); sb.id='skSecBar'; sb.innerHTML='<i></i>';
    if(digEl&&digEl.parentNode) digEl.parentNode.insertBefore(sb,digEl);
  }
  /* تحديث الشكل عند كل تغيّر في الرقم — من غير مؤقت إضافي */
  function tick(){
    var d=document.getElementById('clkDig'); var txt=(d&&d.textContent)||'';
    var p=txt.split(':'); if(p.length<3) return;
    var toN=function(s){ return parseInt(String(s).replace(/[\u0660-\u0669]/g,function(c){ return String(c.charCodeAt(0)-0x0660); }),10)||0; };
    var h=toN(p[0]), m=toN(p[1]), sec=toN(p[2]);
    if(arc) arc.setAttribute('stroke-dashoffset', String(578-578*sec/60));
    if(ringEls[0]) ringEls[0].setAttribute('stroke-dasharray', (2*Math.PI*86*sec/60).toFixed(1)+' 999');
    if(ringEls[1]) ringEls[1].setAttribute('stroke-dasharray', (2*Math.PI*70*(m+sec/60)/60).toFixed(1)+' 999');
    if(ringEls[2]) ringEls[2].setAttribute('stroke-dasharray', (2*Math.PI*54*((h%12)+m/60)/12).toFixed(1)+' 999');
    var bh=document.getElementById('skBh'), bm=document.getElementById('skBm'), bs=document.getElementById('skBs');
    if(bh){ bh.style.width=(100*(h%12)/12)+'%'; bm.style.width=(100*m/60)+'%'; bs.style.width=(100*sec/60)+'%'; }
    var vh=document.getElementById('skVh'), vm=document.getElementById('skVm'), vs=document.getElementById('skVs');
    if(vh){ vh.textContent=p[0]; vm.textContent=p[1]; vs.textContent=p[2]; }
    var sb2=document.querySelector('#skSecBar i'); if(sb2) sb2.style.width=(100*sec/60)+'%';
  }
  var dig=document.getElementById('clkDig');
  if(dig){ new MutationObserver(tick).observe(dig,{childList:true,characterData:true,subtree:true}); }
  window.addEventListener('aq-lang',function(){ setTimeout(tick,60); });
  tick();
  window.__clkSkin=function(n){ document.documentElement.setAttribute('data-clock-skin',String(n)); nums.style.display=(n===2||n===8||n===1)?'':'none'; arcSvg.style.display=(n===3)?'block':'none'; rings.style.display=(n===6)?'':'none'; tick(); };
})();

;

(function(){
  var isl=document.getElementById('panel-islamic'), qp=document.getElementById('panel-quran');
  if(!isl||!qp) return;
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  function islOpen(){ return !!(isl && !isl.hidden); }
  function qOpen(){ return !!(qp && !qp.hidden); }
  function anySec(){ var n=false; ['quran','adhkar','doaa','ruqya','zad','skinah','plans'].forEach(function(k){ var m=document.getElementById('islSec-'+k); if(m&&!m.hidden) n=true; }); return n; }
  function mkBack(host,id){
    var b=document.createElement('button'); b.type='button'; b.id=id||'islNavBack'; b.className='qr-btn';
    b.style.cssText='min-height:40px;margin:0 0 8px;width:100%;font-weight:900';
    b.textContent=T('\u2039 \u0631\u062c\u0648\u0639','\u2039 Back');
    b.onclick=function(){ goBack(); };
    host.insertBefore(b, host.firstChild);
    return b;
  }
  var back1=null, back2=null;
  function ensure(){
    /* الزرار بقى واحد عايم في السكريبت الجديد */
  }
  function goBack(){
    if(qOpen()){
      if(window.__qrMode && window.__qrMode!=='__chooser'){ if(window.__qrChooser){ window.__qrChooser(); return; } }
      var t=document.querySelector('.tab[data-tab="islamic"]'); if(t){ t.click(); setTimeout(function(){ var r=document.getElementById('islSectionsRow'); if(r) r.scrollIntoView({block:'center'}); },200); }
      return;
    }
    if(islOpen()){
      /* المعيار: هل المستخدم دخل قسم فعلاً؟ (مش هل ماونت مفتوح — Quran mount بيفضل ظاهر عند الشبكة) */
      var _anyOpen=!!window.__islPicked;
      /* adWrap ممكن يفضل display:block من زيارة قديمة — المعيار هو القسم نفسه */
      var _adSec=document.getElementById('islSec-adhkar');
      if(_adSec && !_adSec.hidden) _anyOpen=true;
      if(!_anyOpen){ window.__islPicked=0; if(window.__goHome){ window.__goHome(); } return; }   /* مفيش مستوى مفتوح → ارجع للرئيسية */
      try{ var ch=document.getElementById('qrLevels'); if(ch) ch.hidden=true; }catch(e){}
      try{ var iq=document.getElementById('islQuranRow'); if(iq) iq.hidden=true; }catch(e){}
      try{ var aw3=document.getElementById('adWrap'); if(aw3) aw3.style.display='none'; }catch(e){}
      window.__islPicked=0;
      if(window.__onlyIsl) window.__onlyIsl(null);
      try{ document.querySelectorAll('#islSectionsRow button').forEach(function(b){ b.classList.remove('on'); }); }catch(e){}
      var aw=document.getElementById('adWrap'); if(aw) aw.style.display='none';
      var qr=document.getElementById('quranReader'); if(qr) qr.style.display='none';
      var r=document.getElementById('islSectionsRow'); if(r) r.scrollIntoView({block:'center'});
    }
  }
  function sync(){
    ensure();
    if(back1) back1.hidden = !islOpen();
    if(back2) back2.hidden = !qOpen();
  }
  setInterval(sync, 700);
  sync();
  document.addEventListener('keydown', function(e){
    if(e.key!=='Escape') return;
    if(!islOpen() && !qOpen()) return;
    var t=e.target||{}, tag=(t.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
    if(document.getElementById('clkSheet') && !document.getElementById('clkSheet').hidden) return;
    e.preventDefault(); e.stopImmediatePropagation(); goBack();
  }, true);
  window.addEventListener('aq-lang', function(){ if(back1) back1.textContent=T('\u2039 \u0631\u062c\u0648\u0639','\u2039 Back'); if(back2) back2.textContent=T('\u2039 \u0631\u062c\u0648\u0639','\u2039 Back'); });
})();

;

(function(){
  var isl=document.getElementById('panel-islamic'); if(!isl) return;
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  function addClear(){
    ['adhkar','doaa'].forEach(function(k){
      var m=document.getElementById('islSec-'+k); if(!m) return;
      if(m.querySelector('.islClear')) return;
      var b=document.createElement('button'); b.type='button'; b.className='qr-btn islClear';
      b.style.cssText='min-height:40px;margin:0 0 8px;font-weight:900';
      b.textContent=T('امسح الفلاتر','Clear filters');
      b.onclick=function(){
        try{ document.querySelectorAll('#islSec-'+k+' .chip.on, #islSec-'+k+' .chip.active, #islSec-'+k+' .qr-chip[aria-pressed="true"]').forEach(function(c){ c.classList.remove('on'); c.classList.remove('active'); });
          var all=document.querySelector('#islSec-'+k+' [data-cat="all"], #islSec-'+k+' [data-a="all"], #islSec-'+k+' .chip');
          if(all) all.click();
          var first=document.querySelectorAll('#islSec-'+k+' .chip');
          if(first.length) first[0].click();
        }catch(e){}
      };
      m.insertBefore(b, m.firstChild);
    });
  }
  setInterval(addClear, 1200); addClear();
})();
