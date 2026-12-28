
(function(){
  /* أقسام تاب إسلامي — بتتبني من مصفوفة، عشان الأدعية والرقية يتركبوا لما الداتا توصل من غير إعادة بناء التاب */
  var box=document.getElementById("islSectionsRow"); if(!box) return;
  function _islClick(label){
    if(window.__islClickBusy) return;
    window.__islClickBusy=1;
    try{ var q=document.querySelectorAll('#panel-islamic button');
      for(var i=0;i<q.length;i++){ if((q[i].textContent||"").trim()===label){ q[i].click(); break; } } }catch(e){}
    setTimeout(function(){ window.__islClickBusy=0; },0);
  }
  /* كل قسم بيعرض محتواه هو بس — القارئ (٤ تبويبات) بيظهر مع «القرآن» بس */
  window.AQ_ISL_SHOW=function(k){
    k=k||"quran";
    if(window.__islShowing===k) return;   /* منع إعادة الدخول: openAdhkar بينادي __islMark اللي بينادي select اللي بينادي الدالة دي */
    window.__islShowing=k;
    try{
    var qr=document.getElementById("quranReader"); if(qr) qr.style.display=(k==="quran")?"":"none";
    /* 2026-12-28: كارت «القرآن — اختار اللي عايزه» (#islQuranRow) لازم يظهر مع اختيار قسم القرآن
       في أي مسار — مش بس من كليك الشبكة (blk-07). كان بيفضل مخفي في بعض المسارات فيطلع القسم فاضي. */
    try{ var _iq=document.getElementById('islQuranRow'); if(_iq) _iq.hidden = (k!=="quran"); }catch(e){}
    /* قسم القرآن مش ماونت: كارت الأربع اختيارات بيظهر والشبكة السبعة تفضل فوقه (زي ٠٣٣٢) */
    if(k==="quran"){ var _qm=document.getElementById("islSec-quran"); if(_qm) _qm.hidden=true; }
    ["quran","adhkar","doaa","ruqya","zad"].forEach(function(x){ var m=document.getElementById("islSec-"+x); if(m) m.hidden=(x!==k); });
    var aw=document.getElementById("adWrap"); if(aw) aw.style.display=(k==="adhkar")?"block":"none";
    if(k==="adhkar"){ if(window.AQ_ADH_OPEN) window.AQ_ADH_OPEN(); }
    else if(k==="quran" && window.AQ_ADH_QURAN){ window.AQ_ADH_QURAN(); }
    /* openQuran() جوه adhkar.js بيكتب __islSel="quran" — منرجّعه للقسم اللي المستخدم اختاره */
    window.__islSel=k;
    } finally { window.__islShowing=null; }
  };
  var SECTIONS=[
    {k:"quran", label:"القرآن", ready:true, go:function(){
        /* goTab هو المبدّل الحقيقي في التطبيق — الكليك على التاب لوحده مش كفاية */
        var t=document.querySelector('.tab[data-tab="quran"]');
        if(t){ try{ t.click(); }catch(e){} }
        /* لو الكليك مش فتح اللوحة (زي حالة الـhub) بنعمل نفس اللي التطبيق بيعمله */
        setTimeout(function(){
          var q=document.getElementById('panel-quran');
          if(q && (q.hidden || q.offsetParent===null)){
            document.querySelectorAll('section[id^="panel-"]').forEach(function(pn){ pn.hidden=(pn.id!=='panel-quran'); });
            document.querySelectorAll('.tab').forEach(function(x){ x.classList.toggle('active', x.getAttribute('data-tab')==='quran'); });
            try{ document.body.classList.remove('wallmode'); document.documentElement.removeAttribute('data-home'); }catch(e){}
            var sw=document.getElementById('swall'); if(sw){ sw.hidden=true; sw.style.display='none'; }
            try{ window.scrollTo(0,0); }catch(e){}
          }
        },80);
      }},
    {k:"adhkar", label:"الأذكار", ready:true, go:function(){ _islClick("الأذكار"); }},
    {k:"doaa", label:"الأدعية", ready:true, go:function(){ onlyIsl("doaa"); var m=document.getElementById("islSec-doaa"); if(m){ m.hidden=false; m.scrollIntoView({block:"start"}); } }},
    {k:"ruqya", label:"الرقية الشرعية", ready:true, go:function(){ onlyIsl("ruqya"); var m=document.getElementById("islSec-ruqya"); if(m){ m.hidden=false; m.scrollIntoView({block:"start"}); } }},
    {k:"zad", label:"سلسلة زاد", ready:true, go:function(){ onlyIsl("zad"); var m=document.getElementById("islSec-zad"); if(m){ m.hidden=false; m.scrollIntoView({block:"start"}); } }},
    {k:"skinah", label:"السكينة", ready:true, go:function(){ onlyIsl("skinah"); if(window.__skOpen) window.__skOpen(); }},
    {k:"plans", label:"خطط الحفظ", ready:true, go:function(){
        var t=document.querySelector('.tab[data-tab="quran"]'); if(t) t.click();
        setTimeout(function(){
          var p=null, bs=document.querySelectorAll(".qr-tab");
          for(var i=0;i<bs.length;i++){ if(/خطط/.test(bs[i].textContent||"")){ p=bs[i]; break; } }
          if(p){ p.click(); try{ p.scrollIntoView({block:"nearest",inline:"center"}); }catch(e){} }
        },520);
      }}
  ];
  /* قسم واحد بس ظاهر + زرار رجوع للأقسام */
  function onlyIsl(k){
    ["quran","adhkar","doaa","ruqya","zad","skinah","plans"].forEach(function(x){
      var m=document.getElementById("islSec-"+x); if(m) m.hidden=(x!==k);
    });
    var qr=document.getElementById("quranReader"); if(qr) qr.style.display=(k==="quran")?"":"none";
    var aw=document.getElementById("adWrap"); if(aw) aw.style.display=(k==="adhkar")?"block":"none";
    /* زرار رجوع واحد ثابت (مش جوه القسم — لأن محتوى الأقسام بيتعاد رسمه) */
    var bk=document.getElementById("islBackBtn");
    if(!bk){
      var ms=document.getElementById("islSecMounts");
      if(ms){
        bk=document.createElement("button");
        bk.id="islBackBtn"; bk.type="button"; bk.className="qr-btn";
        bk.textContent="\u2039 \u0631\u062c\u0648\u0639 \u0644\u0644\u0623\u0642\u0633\u0627\u0645";
        bk.style.cssText="margin:0 0 8px;min-height:40px";
        bk.onclick=function(){ onlyIsl(null); var row=document.getElementById("islSectionsRow"); if(row) row.scrollIntoView({block:"center"}); };
        ms.insertBefore(bk, ms.firstChild);
      }
    }
    if(bk) bk.hidden = !k;
  }
  window.__onlyIsl=onlyIsl;
  document.addEventListener('click',function(ev){
    var t=ev.target.closest?ev.target.closest('#islSectionsRow [data-isl]'):null;
    if(t){ window.__islPicked=1; }
  },true);
  /* زرار «الأقسام» في الهيدر: لو انت جوه قسم إسلامي يرجّعك لشبكة الـ٧ أقسام، مش لكروت الموقع */
  try{
    var _hb=document.getElementById("hdrBackCards");
    if(_hb) _hb.addEventListener("click",function(ev){
      var any=false;
      ["quran","adhkar","doaa","ruqya","zad","skinah","plans"].forEach(function(x){
        var m=document.getElementById("islSec-"+x); if(m && !m.hidden) any=true;
      });
      if(!any) return;
      ev.preventDefault(); ev.stopPropagation();
      onlyIsl(null);
      var row=document.getElementById("islSectionsRow"); if(row) row.scrollIntoView({block:"center"});
    },true);
  }catch(e){}
  window.ISL_SECTIONS=SECTIONS;
  /* كل قسم له حاوية خاصة — الداتا (أدعية/رقية/أذكار) تتركب جوه islSec-<key> لما توصل */
  var mounts=document.getElementById("islSecMounts");
  if(mounts){ SECTIONS.forEach(function(x){ if(document.getElementById("islSec-"+x.k)) return; var m=document.createElement("div"); m.id="islSec-"+x.k; m.hidden=true; mounts.appendChild(m); }); }
  box.innerHTML="";
  /* القرآن/الأذكار: بنعيد استخدام زرارَي adSwitch نفسهم بدل ما نكررهم — ونشيل الحاوية القديمة من الـDOM */
  var _seg=document.getElementById("adSwitch");
  if(_seg){
    Array.prototype.slice.call(_seg.children).forEach(function(b){
      b.style.cssText="min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-weight:900;font-size:.9rem;cursor:pointer";
      b.setAttribute("data-isl", b.getAttribute("data-adm")==="q" ? "quran" : "adhkar");
      if(b.getAttribute("data-isl")==="quran") return;   /* القرآن بقى تاب مستقل — مفيش زرار هنا */
      box.appendChild(b);
    });
    if(_seg.parentNode) _seg.parentNode.removeChild(_seg);
  }
  SECTIONS.forEach(function(x){
    var b=document.createElement("button"); b.type="button"; b.className="go"; b.style.margin="0";
    b.textContent=x.label+(x.ready?"":" — قريبًا");
    if(!x.ready){ b.disabled=true; b.setAttribute("aria-disabled","true"); b.style.opacity=".55"; }
    else b.onclick=function(){ if(x.go) x.go(); select(x.k); };
    b.setAttribute("data-isl",x.k);
    box.appendChild(b);
  });
  window.__islMark=function(k){ try{ select(k); }catch(e){} };
  function select(k){
    box.querySelectorAll('button').forEach(function(e){ e.classList.toggle('on', e.getAttribute('data-isl')===k); });
    /* «القرآن» تاب مستقل: go() بيضغط التاب ويفتحه. لو ندهنا AQ_ISL_SHOW بعده
       بيرجّع لوحة الإسلامي ويكتم القارئ — فالقرآن بيتخطّى هنا. */
    if(k==='quran') return;
    if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW(k);
  }
  box.addEventListener('click',function(e){ var t=e.target.closest?e.target.closest('button'):null; if(t&&t.getAttribute('data-isl')) select(t.getAttribute('data-isl')); });
  select('quran');
})();
