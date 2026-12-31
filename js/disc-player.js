/* 2026-12-31 — مشغل «الأسطوانة» (اختيار أحمد).
   بيشتغل ورا مفتاح: ?player=disc  أو localStorage.aqPlayer="disc".
   بيلف حوالين عنصر الصوت الموجود #aqAudio — مفيش عنصر صوت جديد، والصوت واحد في المرة. */
(function(){
  "use strict";
  /* ٢٠٢٦-١٢-٣١ (قرار الأب): الأسطوانة بقت الافتراضية — الشريط القديم #recBar ورا ?player=bar كطريق رجوع */
  var OFF=(function(){
    try{
      if(/[?&]player=bar\b/.test(location.search) || /[?&]player=old\b/.test(location.search)){
        try{ localStorage.setItem("aqPlayer","bar"); }catch(e){} return true;
      }
      if(/[?&]player=disc\b/.test(location.search)) { try{ localStorage.removeItem("aqPlayer"); }catch(e){} return false; }
      return localStorage.getItem("aqPlayer")==="bar";
    }catch(e){ return false; }
  })();
  if(OFF) return;
  var A=document.getElementById("aqAudio"); if(!A) return;

  var CSS="";
  CSS+=".aqd{position:fixed;inset-inline-end:12px;inset-block-end:var(--aqdb,12px);z-index:9998;width:300px;background:var(--card,#fff);border:1px solid var(--line,#e5e7eb);border-radius:20px;box-shadow:0 12px 34px rgba(0,0,0,.16);padding:14px 14px 12px;font-family:inherit;display:none;direction:rtl}";
  CSS+=".aqd.on{display:block}";
  CSS+="#recBar{display:none !important}";
  CSS+="@media(max-width:520px){.aqd{inset-inline:8px;inset-block-end:var(--aqdb,8px);width:auto;border-radius:18px;padding:12px}}";
  CSS+=".aqd-hd{display:flex;align-items:center;gap:8px;margin-block-end:8px}";
  CSS+=".aqd-t{font-size:.86rem;font-weight:800;color:var(--ink,#0f172a);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}";
  CSS+=".aqd-x{width:30px;height:30px;border-radius:50%;border:1px solid var(--line,#e5e7eb);background:transparent;color:var(--ink,#0f172a);font-weight:800;cursor:pointer;line-height:1}";
  CSS+=".aqd-body{display:flex;align-items:center;gap:12px}";
  CSS+=".aqd-disc{position:relative;width:150px;height:150px;flex:0 0 150px;cursor:pointer;touch-action:none}";
  CSS+=".aqd-disc svg{width:100%;height:100%;display:block}";
  CSS+=".aqd-ring{fill:none;stroke:#e2e8e6;stroke-width:5}";
  CSS+=".aqd-fg{fill:none;stroke:url(#aqdgrad);stroke-width:5;stroke-linecap:round;transform:rotate(-90deg);transform-origin:50px 50px;transition:stroke-dashoffset .15s linear}";
  CSS+=".aqd-core{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;pointer-events:none}";
  CSS+=".aqd-play{pointer-events:auto;width:52px;height:52px;border-radius:50%;border:0;background:linear-gradient(135deg,#0b6b63,#e08a00);color:#fff;font-size:19px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(11,107,99,.28)}";
  CSS+=".aqd-time{font-size:.74rem;font-weight:800;color:#475569;direction:ltr}";
  CSS+=".aqd-side{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}";
  CSS+=".aqd-sub{font-size:.74rem;color:#64748b;font-weight:700}";
  CSS+=".aqd-dl{font-size:.76rem;font-weight:800;color:#0b6b63;text-decoration:none}";
  CSS+=".aqd-note{font-size:.7rem;color:#94a3b8;font-weight:700}";
  CSS+="@media(min-width:1024px){.aqd{width:420px}.aqd-disc{width:170px;height:170px;flex-basis:170px}}";

  var st=document.createElement("style"); st.id="aqdCss"; st.textContent=CSS; document.head.appendChild(st);

  var wrap=document.createElement("div");
  wrap.className="aqd"; wrap.id="aqd"; wrap.setAttribute("role","group"); wrap.setAttribute("aria-label","مشغل الصوت");
  wrap.innerHTML=''
   +'<div class="aqd-hd"><div class="aqd-t" id="aqdTitle">مشغل الصوت</div><button type="button" class="aqd-x" id="aqdX" aria-label="إغلاق المشغل">✕</button></div>'
   +'<div class="aqd-body">'
   +'  <div class="aqd-disc" id="aqdDisc" role="slider" aria-label="التقدّم" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">'
   +'    <svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="aqdgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b6b63"/><stop offset="1" stop-color="#e08a00"/></linearGradient></defs>'
   +'      <circle class="aqd-ring" cx="50" cy="50" r="44"></circle>'
   +'      <circle class="aqd-fg" id="aqdFg" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="276.46"></circle>'
   +'    </svg>'
   +'    <div class="aqd-core"><button type="button" class="aqd-play" id="aqdPlay" aria-label="تشغيل">▶</button><div class="aqd-time" id="aqdTime">٠:٠٠ / ٠:٠٠</div></div>'
   +'  </div>'
   +'  <div class="aqd-side"><div class="aqd-sub" id="aqdSub">جاهز</div><a class="aqd-dl" id="aqdDl" href="#" download hidden>تحميل الملف</a><div class="aqd-note" id="aqdNote"></div></div>'
   +'</div>';
  document.body.appendChild(wrap);

  var elT=wrap.querySelector("#aqdTitle"), elPlay=wrap.querySelector("#aqdPlay"), elTime=wrap.querySelector("#aqdTime"),
      elFg=wrap.querySelector("#aqdFg"), elSub=wrap.querySelector("#aqdSub"), elDl=wrap.querySelector("#aqdDl"),
      elNote=wrap.querySelector("#aqdNote"), elDisc=wrap.querySelector("#aqdDisc"), elX=wrap.querySelector("#aqdX");
  var CIRC=2*Math.PI*44;

  function fmt(s){ s=Math.max(0,Math.round(s||0)); var m=Math.floor(s/60), r=s%60; function ar(x){return String(x).replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[+d];});} return ar(m)+":"+(r<10?"٠":"")+ar(r); }
  function pct(){ var d=A.duration; if(!d||!isFinite(d)) return 0; return Math.min(1,Math.max(0,(A.currentTime||0)/d)); }
  function paint(){
    var p=pct(); elFg.setAttribute("stroke-dashoffset", String(CIRC*(1-p)));
    elDisc.setAttribute("aria-valuenow", String(Math.round(p*100)));
    elTime.textContent=fmt(A.currentTime)+" / "+(A.duration&&isFinite(A.duration)?fmt(A.duration):"٠:٠٠");
    elPlay.textContent=(A.paused?"▶":"❚❚");
    if(A.duration&&isFinite(A.duration)) elSub.textContent=(A.paused?"متوقف":"بيتشغّل")+" · "+Math.round(A.currentTime)+"ث من "+Math.round(A.duration)+"ث";
  }
  function show(on){ wrap.classList.toggle("on",!!on); }
  function setTitle(n){ elT.textContent=n||"مشغل الصوت"; show(true); }
  function dl(u){ if(u&&/^https?:|^\//.test(u)){ elDl.href=u; elDl.hidden=false; } else { elDl.hidden=true; } }

  A.addEventListener("timeupdate",paint);
  A.addEventListener("loadedmetadata",paint);
  A.addEventListener("play",paint);
  A.addEventListener("pause",paint);
  A.addEventListener("waiting",function(){ elSub.textContent="بيحمّل…"; });
  A.addEventListener("error",function(){ elSub.textContent="الملف مش متاح دلوقتي"; });
  A.addEventListener("ended",function(){ elSub.textContent="خلص"; paint(); });

  elPlay.onclick=function(ev){ ev.stopPropagation(); if(!A.src){ elSub.textContent="مفيش حاجة مختارة"; return; } if(A.paused){ A.play().catch(function(){ elSub.textContent="مش قادر يشغّل — جرّب تاني"; }); } else { A.pause(); } };
  elX.onclick=function(){ show(false); };
  elDisc.addEventListener("keydown",function(e){ if(e.key==="ArrowRight"&&A.duration){ A.currentTime=Math.min(A.duration,A.currentTime+5); } if(e.key==="ArrowLeft"&&A.duration){ A.currentTime=Math.max(0,A.currentTime-5); } });
  (function(){
    var drag=false;
    function seek(ev){
      var r=elDisc.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
      var x=(ev.touches?ev.touches[0].clientX:ev.clientX)-cx, y=(ev.touches?ev.touches[0].clientY:ev.clientY)-cy;
      var ang=Math.atan2(y,x)+Math.PI/2; if(ang<0) ang+=2*Math.PI;
      var p=ang/(2*Math.PI); if(A.duration&&isFinite(A.duration)){ A.currentTime=p*A.duration; paint(); }
    }
    elDisc.addEventListener("pointerdown",function(e){ if(!A.duration) return; drag=true; elDisc.setPointerCapture&&elDisc.setPointerCapture(e.pointerId); seek(e); });
    elDisc.addEventListener("pointermove",function(e){ if(drag) seek(e); });
    elDisc.addEventListener("pointerup",function(){ drag=false; });
    elDisc.addEventListener("pointercancel",function(){ drag=false; });
  })();

  /* ربط بالـAPI الموجود — من غير ما نلمس الأقسام */
  var _play=window.__aqPlay, _stop=window.__aqStop;
  window.__aqPlay=function(name,url,fb){
    if(typeof _play==="function") _play(name,url,fb);
    setTitle(name||"مشغل الصوت"); dl(url); elNote.textContent=""; show(true); fitBottom(); setTimeout(paint,300); setTimeout(fitBottom,600);
  };
  window.__aqStop=function(){
    if(typeof _stop==="function") _stop();
    elSub.textContent="متوقف"; elNote.textContent=""; paint();
  };
  /* ٢٠٢٦-١٢-٣١: «اسمع» في الأحاديث كان بيروح لمشغّل تاني (شريط recBar) — مش المشغّل الموحّد.
     بقى يعدّي على نفس #aqAudio، والزرار يقول «إيقاف» وهو شغال. */
  var _rec=window.__recPlay, _recBtn=null;
  function recLabel(t){ try{ if(_recBtn&&_recBtn.tagName==="BUTTON") _recBtn.textContent=t; }catch(e){} }
  window.__recPlay=function(url,btn,title){
    if(!url){ if(typeof _rec==="function") return _rec.apply(window,arguments); return; }
    var same=!!A.src && A.src===url;
    if(same && !A.paused){ try{ A.pause(); }catch(e){} if(btn&&btn.tagName==="BUTTON") btn.textContent="اسمع"; return; }
    _recBtn=(btn&&btn.tagName==="BUTTON")?btn:_recBtn;
    recLabel("… بيتحمّل");
    window.__aqPlay(title||"حديث", url);
    var reset=function(){ recLabel("اسمع"); try{ A.removeEventListener("pause",reset); A.removeEventListener("ended",reset); }catch(e){} };
    try{ A.addEventListener("pause",reset); A.addEventListener("ended",reset); }catch(e){}
    try{ A.addEventListener("playing",function once(){ recLabel("إيقاف"); A.removeEventListener("playing",once); },{once:true}); }catch(e){}
    setTimeout(function(){ if(A.src&&!A.paused) recLabel("إيقاف"); },700);
    setTimeout(function(){ if(A.src&&A.paused&&A.readyState===0) recLabel("الصوت مش متاح"); },15000);
  };

  /* الزرار القديم في الشريط يفضل يشتغل لو ظهر */
  window.__aqdOpen=function(){ show(true); };


  /* المشغل لازم يقف فوق الشريط السفلي الثابت — مش تحته */
  function fitBottom(){
    var pad=0;
    var cand=document.querySelectorAll("body div, body nav, body footer, body aside, body section, body > *");
    for(var i=0;i<cand.length;i++){
      var e=cand[i]; if(!e||e===wrap||e.tagName==="SCRIPT"||e.tagName==="STYLE") continue;
      var cs; try{ cs=getComputedStyle(e); }catch(err){ continue; }
      if(cs.position!=="fixed") continue;
      var r=e.getBoundingClientRect();
      if(!r.height||r.height>220) continue;
      if(Math.abs(r.bottom-innerHeight)<=2 && r.height>pad) pad=r.height;
    }
    wrap.style.setProperty("--aqdb",(pad>0?pad+10:12)+"px");
  }
  fitBottom(); window.addEventListener("resize",fitBottom); setTimeout(fitBottom,1200);

  paint();
})();
