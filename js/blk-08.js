
(function(){
  function ver(u){ var b=document.documentElement.getAttribute("data-build")||""; return b? u+(u.indexOf("?")>-1?"&":"?")+"v="+encodeURIComponent(b) : u; }
  function norm(s){ return String(s==null?"":s).toLowerCase().replace(/[\u064B-\u065F\u0670]/g,"").replace(/[\u0623\u0625\u0622]/g,"\u0627").replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647").replace(/\s+/g," ").trim(); }
  function ar(v){ return String(v).replace(/[0-9]/g,function(d){ return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]; }); }
  function money(v,cc){ var n=(v==null||isNaN(+v))?null:+v; if(n==null||n<=0) return "سعر مش متاح"; return n.toFixed(2)+" "+(cc==="SA"?"ر.س":"ج.م"); }
  function esc(x){ return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function pad3(n){ return ("00"+n).slice(-3); }
  var drops=[];
  function mkDrop(panelId, iconId){
    var P=document.getElementById(panelId), I=iconId?document.getElementById(iconId):null;
    if(!P) return null;
    var d={panel:P, icon:I, open:function(){
      drops.forEach(function(o){ if(o!==d){ o.panel.hidden=true; if(o.icon) o.icon.setAttribute("aria-expanded","false"); } });
      P.hidden=false; if(I) I.setAttribute("aria-expanded","true");
      if(d.onOpen) d.onOpen();
    }};
    if(I) I.onclick=function(e){ e.stopPropagation(); if(P.hidden) d.open(); else { P.hidden=true; I.setAttribute("aria-expanded","false"); } };
    P.addEventListener("click",function(e){ e.stopPropagation(); });
    var x=P.querySelector(".dclose"); if(x) x.onclick=function(){ P.hidden=true; I.setAttribute("aria-expanded","false"); };
    drops.push(d); return d;
  }
  document.addEventListener("click",function(e){
    var t=e.target;
    if(!t||!t.closest) return;
    /* أي كليك جوه البانل نفسه ما يقفلوش (الاختيارات · الصفوف · العدّادات) */
    if(t.closest(".hdrDrop")) return;
    drops.forEach(function(o){ o.panel.hidden=true; if(o.icon) o.icon.setAttribute("aria-expanded","false"); });
  },true);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") drops.forEach(function(o){ o.panel.hidden=true; if(o.icon) o.icon.setAttribute("aria-expanded","false"); }); });

  /* ---------- الأدوية ---------- */
  var MD=mkDrop("medDrop","icoMed");
  if(MD){
    var MQ=document.getElementById("mdQ"), MCS=document.getElementById("mdCountry"), MGR=document.getElementById("mdGroup"),
        MFM=document.getElementById("mdForm"), MSR=document.getElementById("mdSort"), MRX=document.getElementById("mdRx"),
        ML=document.getElementById("mdList");
    var MROWS={}, MMETA={}, MDICT={}, mcur="EG";
    function mpush(cc, ix, into){
      var c=ix.columns||{}, d=ix.dict||MDICT[cc]||{}, n=(c.id||[]).length;
      for(var i=0;i<n;i++){ into.push({name_ar:c.name_ar[i]||"",name_en:c.name_en[i]||"",
        active:(d.actives||[])[c.active_i[i]]||"",company:(d.companies||[])[c.company_i[i]]||"",
        form:(d.forms||[])[c.form_i[i]]||"",group:(d.groups||[])[c.group_i[i]]||"",
        price:c.price[i],rx:c.rx[i]}); }
    }
    function mload(cc){
      if(MROWS[cc]){ mfill(cc); mrender(); return; }
      ML.innerHTML='<div class="dst">بنجهّب كتالوج '+cc+'…</div>';
      fetch(ver("med/"+cc.toLowerCase()+"/medicines-meta.json"),{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(m){
        MMETA[cc]=m; mfill(cc);
        /* أول صفحة ١٠٠٠ دواء (~١٫٢ ميجا بدل ٦٫١) — الباقي في الخلفية */
        return fetch(ver("med/"+cc.toLowerCase()+"/medicines-index-first.json"),{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(ix){
          MDICT[cc]=ix.dict||{};
          var out=[]; mpush(cc, ix, out);
          MROWS[cc]=out; mfill(cc); mrender();
          var total=ix.pages||1, p=2;
          (function nextPage(){
            if(p>total) return;
            fetch(ver("med/"+cc.toLowerCase()+"/pages/page-"+p+".json"),{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(pg){
              if(!MROWS[cc]) return;
              mpush(cc, {columns:pg.columns}, MROWS[cc]); p++; mrender(); nextPage();
            }).catch(function(){});
          })();
        });
      }).catch(function(){ ML.innerHTML='<div class="dst">مش قادرين نحمّل كتالوج '+cc+' دلوقتي.</div>'; });
    }
    function mfill(cc){
      var m=MMETA[cc]||{};
      var g=(m.groups||[]).slice().sort(function(a,b){ return (b.count||0)-(a.count||0); });
      MGR.innerHTML='<option value="all">كل المجموعات</option>'+g.map(function(x){ return '<option value="'+esc(x.key)+'">'+esc(x.key)+' ('+ar(x.count)+')</option>'; }).join("");
      var f=(m.forms||[]).slice().sort(function(a,b){ return (b.count||0)-(a.count||0); });
      MFM.innerHTML='<option value="all">كل الأشكال</option>'+f.map(function(x){ return '<option value="'+esc(x.key)+'">'+esc(x.key)+' ('+ar(x.count)+')</option>'; }).join("");
    }
    function mrender(){
      var rows=MROWS[mcur]||[]; if(!rows.length) return;
      var q=norm(MQ.value||""), g=MGR.value, f=MFM.value, rx=MRX.value, sort=MSR.value, out=rows;
      if(q) out=out.filter(function(it){ return norm(it.name_ar).indexOf(q)>=0||norm(it.name_en).indexOf(q)>=0||norm(it.active).indexOf(q)>=0||norm(it.company).indexOf(q)>=0; });
      if(g!=="all") out=out.filter(function(it){ return it.group===g; });
      if(f!=="all") out=out.filter(function(it){ return it.form===f; });
      if(rx==="otc") out=out.filter(function(it){ return !it.rx; });
      else if(rx==="rx") out=out.filter(function(it){ return !!it.rx; });
      if(sort==="asc"||sort==="desc"){
        /* الأصناف اللي سعرها صفر/فاضي متدخلش ترتيب السعر — بتتسجل في الآخر */
        var priced=out.filter(function(it){ return +it.price>0; });
        var free=out.filter(function(it){ return !(+it.price>0); });
        priced.sort(function(a,b){ return sort==="asc" ? (a.price-b.price) : (b.price-a.price); });
        out=priced.concat(free);
      }
      if(!out.length){ ML.innerHTML='<div class="dst">مفيش نتايج — جرّب كلمة تانية أو شيل فلتر.</div>'; return; }
      var shown=out.slice(0,30);
      ML.innerHTML='<div class="dst">'+ar(out.length)+' نتيجة'+(q?' لـ«'+esc(MQ.value)+'»':'')+' · بنعرض '+ar(shown.length)+'</div>'+
        shown.map(function(it,i){ return '<div class="dr" data-i="'+i+'"><div class="nm">'+esc(it.name_ar)+
          '<span class="sub">'+esc(it.form||"")+(it.group?' · '+esc(it.group):'')+(it.active?' · '+esc(String(it.active).slice(0,26)):'')+'</span></div><div class="pr">'+money(it.price,mcur)+'</div></div>'; }).join("");
      Array.prototype.forEach.call(ML.querySelectorAll(".dr"),function(el){
        el.onclick=function(){ var it=shown[+el.getAttribute("data-i")]; if(it) mpick(it); };
      });
    }
    function mpick(it){
      MD.panel.hidden=true;
      var tab=document.querySelector('.tab[data-tab="med"]'); if(tab) tab.click();
      setTimeout(function(){
        var cs=document.getElementById("medCountry");
        if(cs && cs.value!==mcur){ cs.value=mcur; cs.dispatchEvent(new Event("change",{bubbles:true})); }
        setTimeout(function(){
          var q=document.getElementById("medQ");
          if(q){ q.value=it.name_ar||it.name_en||""; q.dispatchEvent(new Event("input",{bubbles:true})); }
          try{ document.getElementById("panel-med").scrollIntoView({block:"start"}); }catch(e){}
        },700);
      },260);
    }
    MD.onOpen=function(){ mcur=MCS.value||"EG"; mload(mcur); setTimeout(function(){ try{ MQ.focus(); }catch(e){} },120); };
    MCS.onchange=function(){ mcur=this.value; MQ.value=""; MGR.value="all"; MFM.value="all"; MRX.value="all"; MSR.value="pop"; mload(mcur); };
    [MGR,MFM,MRX,MSR].forEach(function(sel){ sel.onchange=mrender; });
    var mt=null; MQ.oninput=function(){ clearTimeout(mt); mt=setTimeout(mrender,160); };
  }

  /* ---------- القرآن ---------- */
  var QR=mkDrop("qurDrop","icoMushaf");
  if(QR){
    var QQ=document.getElementById("qdQ"), QT=document.getElementById("qdType"), QK=document.getElementById("qdKind"),
        QJ=document.getElementById("qdJuz"), QW=document.getElementById("qdRew"), QRC=document.getElementById("qdRec"),
        QL=document.getElementById("qdList");
    var SUR=null, RECS=null, QIX=null, loaded=false;
    function juzOfPg(pg){ if(QIX&&QIX.juz){ var arr=QIX.juz, r=1; for(var i=0;i<arr.length;i++){ if(arr[i].start_page<=pg) r=arr[i].juz; } return r; } return Math.floor(((pg-1)/20)+1); }
    function juzRange(j){ if(QIX&&QIX.juz){ for(var i=0;i<QIX.juz.length;i++){ if(+QIX.juz[i].juz===+j) return {a:QIX.juz[i].start_page, b:QIX.juz[i].end_page}; } return null; } var a=(j-1)*20+1; return {a:a, b:a+19}; }
    function qload(){
      if(loaded) return;
      loaded=true;
      QL.innerHTML='<div class="dst">بنجهّب قايمة السور والشيوخ…</div>';
      Promise.all([ fetch(ver("quran-surahs.json"),{cache:"no-store"}).then(function(r){return r.json();}),
                    fetch(ver("quran-reciters.json"),{cache:"no-store"}).then(function(r){return r.json();}),
                    fetch(ver("quran-index.json"),{cache:"no-store"}).then(function(r){return r.json();}).catch(function(){return null;}) ]).then(function(a){
        SUR=(a[0]&&a[0].suwar)||[]; RECS=(a[1]&&a[1].reciters)||[];
        QIX=(a[2]&&a[2].juz)?a[2]:null;
        var jz='<option value="all">كل الأجزاء</option>';
        for(var j=1;j<=30;j++) jz+='<option value="'+j+'">الجزء '+ar(j)+'</option>';
        QJ.innerHTML=jz;
        var rw={}; RECS.forEach(function(r){ var _k=String(r.riwayah||'').replace(/\s+/g,' ').trim(); if(_k) rw[_k]=1; });
        QW.innerHTML='<option value="all">كل الروايات</option>'+Object.keys(rw).map(function(k){ return '<option value="'+esc(k)+'">'+esc(k)+'</option>'; }).join("");
        qfillRec(); qrender();
      }).catch(function(){ QL.innerHTML='<div class="dst">مش قادرين نحمّل بيانات القرآن دلوقتي.</div>'; });
    }
    function qfillRec(){
      var rw=QW.value;
      var list=RECS.filter(function(r){ return rw==="all"||String(r.riwayah||'').replace(/\s+/g,' ').trim()===rw; }).slice(0,120);
      QRC.innerHTML=list.map(function(r,i){ return '<option value="'+r.rid+'">'+esc(r.name_ar||r.name_en)+(r.type?' — '+esc(r.type):'')+'</option>'; }).join("");
    }
    function curRec(){ var rid=+QRC.value; return RECS.filter(function(r){ return r.rid===rid; })[0]||RECS[0]; }
    function qrender(){
      if(!SUR||!SUR.length) return;
      var q=norm(QQ.value||"").replace(/[\u0660-\u0669]/g,function(d){ return String(d.charCodeAt(0)-0x0660); });
      var kind=QK.value, jz=QJ.value, out=SUR.filter(function(su){
        if(kind!=="all" && su.type!==kind) return false;
        if(jz!=="all"){
          /* السورة تظهر في الجزء لو ليها صفحات جواه (مش بس لو بتبدأ فيه) */
          var jr=juzRange(+jz), a0=su.start_page||1, b0=su.end_page||a0;
          if(!jr || b0<jr.a || a0>jr.b) return false;
        }
        if(q){ if(String(su.number)===q) return true; return norm(su.name_ar).indexOf(q)>=0||norm(su.name_en).indexOf(q)>=0; }
        return true;
      });
      if(!out.length){
        var msg=(jz!=="all") ? ('مفيش سور في الجزء '+ar(jz)+'.') : 'مفيش سورة بالاسم ده.';
        QL.innerHTML='<div class="dst">'+msg+'</div>'; return;
      }
      var mode=QT.value, rec=curRec(), shown=out.slice(0,40);
      var MODE_LBL={listen:"مسموع",read:"مقروء",memorize:"تحفيظ",tafsir:"تفسير",plans:"خطط الحفظ"};
      QL.innerHTML='<div class="dst">'+ar(out.length)+' سورة · '+(MODE_LBL[mode]||"")+(mode==="listen"&&rec?' · '+esc(rec.name_ar||""):'')+'</div>'+
        shown.map(function(su,i){
          var j=juzOfPg(su.start_page||1);
          var pgs=(su.end_page&&su.start_page)?Math.max(1,(su.end_page-su.start_page)+1):null;
          return '<div class="dr" data-i="'+i+'"><div class="nm">'+ar(su.number)+' — '+esc(su.name_ar)+
            '<span class="sub">'+(su.type==="makki"?"مكية":"مدنية")+' · الجزء '+ar(j)+' · من صفحة '+ar(su.start_page||1)+(pgs?' ('+ar(pgs)+' صفحة)':'')+'</span></div><div class="pr">'+(mode==="listen"?"▶":(mode==="read"?"📖":"✎"))+'</div></div>';
        }).join("");
      Array.prototype.forEach.call(QL.querySelectorAll(".dr"),function(el){
        el.onclick=function(){ var su=shown[+el.getAttribute("data-i")]; if(su) qpick(su, mode, rec); };
      });
      if(mode==="plans"||mode==="tafsir"){
        Array.prototype.forEach.call(QL.querySelectorAll(".dr"),function(el){ el.onclick=function(){ qmode(mode); }; });
      }
    }
    function qpick(su, mode, rec){
      QR.panel.hidden=true;
      if(mode==="listen"){
        var has=(rec.surah_list||[]).indexOf(su.number)>=0;
        if(!has){ QL.innerHTML='<div class="dst">الشيخ ده مش عنده السورة دي — اختار شيخ تاني.</div>'; QR.panel.hidden=false; return; }
        var url=rec.server+pad3(su.number)+".mp3";
        if(window.__aqPlayFile){ window.__aqPlayFile((rec.name_ar||"")+" — "+su.name_ar, url, false); }
        return;
      }
      var tab=document.querySelector('.tab[data-tab="quran"]'); if(tab) tab.click();
      setTimeout(function(){
        if(mode==="read"){
          var rd=document.querySelector('.qr-tab[data-m="read"]'); if(rd) rd.click();
          if(window.__mushafGo) window.__mushafGo(su.start_page||1);
        } else {
          var mm=document.querySelector('.qr-tab[data-m="memorize"]'); if(mm) mm.click();
          var ms=document.getElementById("qrMSurah"); if(ms){ ms.value=String(su.number); ms.dispatchEvent(new Event("change",{bubbles:true})); }
        }
      },420);
    }
    function qmode(mode){
      QR.panel.hidden=true;
      var tab=document.querySelector('.tab[data-tab="quran"]'); if(tab) tab.click();
      setTimeout(function(){
        if(mode==="tafsir"){ var t2=document.querySelector("[data-qm=tafsir]"); if(t2) t2.click(); }
        else if(mode==="plans"){ var p2=document.querySelector('.qr-tab[data-m="plans"]'); if(p2) p2.click(); }
      },420);
    }
    QR.onOpen=function(){ qload(); setTimeout(function(){ try{ QQ.focus(); }catch(e){} },120); };
    /* نحمّل قوايم القرآن بعد تحميل الصفحة — عشان تبقى مليانة من أي مدخل (كارت إسلامي أو شيت الأدوات) */
    try{ setTimeout(qload, 2500); }catch(e){}
    QQ.oninput=qrender; QT.onchange=qrender; QK.onchange=qrender; QJ.onchange=qrender;
    QW.onchange=function(){ qfillRec(); qrender(); };
    QRC.onchange=qrender;
  }

  /* ---------- الأدعية ---------- */
  /* صفوف قايمة الأدعية كانت <div> — مش بتتفتح بالكيبورد. نخليها زرار حقيقي */
  (function(){
    var wire=function(){
      var rows=document.querySelectorAll('#duaMenu .dr');
      for(var i=0;i<rows.length;i++){
        var r=rows[i];
        if(r._kb) continue; r._kb=true;
        if(!r.getAttribute('role')) r.setAttribute('role','button');
        if(!r.hasAttribute('tabindex')) r.setAttribute('tabindex','0');
        r.addEventListener('keydown',function(e){
          if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){ e.preventDefault(); r.click(); }
        });
      }
    };
    wire(); setTimeout(wire,800); setTimeout(wire,2500);
    try{ new MutationObserver(function(){ wire(); }).observe(document.getElementById('duaMenu')||document.body,{childList:true,subtree:true}); }catch(e){}
  })();
  var DM=mkDrop("duaMenu","icoDua");
  var DU=mkDrop("duaDrop",null);
  if(DU){
    var DQ=document.getElementById("ddQ"), DO=document.getElementById("ddOcc"), DD=document.getElementById("ddDup"), DL=document.getElementById("ddList");
    var DUAS=null, DUP={}, loadedD=false;
    function dload(){
      if(loadedD) return;
      loadedD=true;
      DL.innerHTML='<div class="dst">بنجهّب الأدعية…</div>';
      Promise.all([ fetch(ver("duas.json"),{cache:"no-store"}).then(function(r){return r.json();}),
                    fetch(ver("occasions.json"),{cache:"no-store"}).then(function(r){return r.json();}).catch(function(){return null;}),
                    fetch(ver("duas-overlap.json"),{cache:"no-store"}).then(function(r){return r.json();}).catch(function(){return null;}) ]).then(function(a){
        DUAS=a[0]||[]; var occ=a[1], ov=a[2]||[];
        ov.forEach(function(r){ var f=String(r.flag||""), mt=String(r.match||""); if((mt==="exact"||mt==="strong")&&f!=="different") DUP[r.duas_index]=r; });
        var counts={};
        DUAS.forEach(function(x){ (x.occasions||[]).forEach(function(o){ counts[o]=(counts[o]||0)+1; }); });
        var opts='<option value="all">كل الأبواب ('+ar(DUAS.length)+')</option>';
        ((occ&&occ.occasions)||[]).forEach(function(o){ var nm=o.name||o.title||o.id; if(!counts[nm]) return; opts+='<option value="'+esc(nm)+'">'+esc(nm)+' ('+ar(counts[nm])+')</option>'; });
        DO.innerHTML=opts;
        try{
          var na=DUAS.filter(function(x){ return !!x.audio; }).length;
          var a1=document.getElementById("dmAudio"); var sb=a1?a1.querySelector(".sub"):null;
          if(sb) sb.textContent=(window.__isEn()?(na+" duas with audio out of "+DUAS.length):(ar(na)+" دعاء بصوت من "+ar(DUAS.length)));
        }catch(e){}
        drender();
      }).catch(function(){ DL.innerHTML='<div class="dst">مش قادرين نحمّل الأدعية دلوقتي.</div>'; });
    }
    function drender(){
      if(!DUAS) return;
      var q=norm(DQ.value||""), oc=DO.value, nodup=(DD.value==="no"), out=[];
      DUAS.forEach(function(x,i){
        if(oc!=="all" && (x.occasions||[]).indexOf(oc)<0) return;
        if(nodup && DUP[i]) return;
        if(DD.value==="audio" && !x.audio_ready) return;
        if(q){ var hay=norm((x.text||"")+" "+(x.title||"")+" "+((x.search_terms||[]).join(" "))); if(hay.indexOf(q)<0) return; }
        out.push({i:i,x:x});
      });
      if(!out.length){ DL.innerHTML='<div class="dst">مفيش دعاء بالكلمة دي.</div>'; return; }
      var shown=out.slice(0,30);
      DL.innerHTML='<div class="dst">'+ar(out.length)+' دعاء'+(q?' لـ«'+esc(DQ.value)+'»':'')+' · بنعرض '+ar(shown.length)+'</div>'+
        shown.map(function(r,i){ return '<div class="dr" data-i="'+i+'"><div class="nm">'+esc((window.__duaTitle?window.__duaTitle(r.x):(r.x.title||"دعاء")))+
          '<span class="sub">'+esc(String(r.x.text||"").slice(0,60))+'…</span></div><div class="pr">'+
          (r.x.audio?'<button class="ddplay" type="button" aria-label="اسمع الدعاء">▶</button>':'<span class="dnoaudio">الصوت مش متاح</span>')+(DUP[r.i]?"↗":"")+'</div></div>'; }).join("");
      try{
        shown.slice(0,3).forEach(function(r){ if(r.x&&r.x.audio){ fetch(r.x.audio,{cache:"force-cache",mode:"cors"}).catch(function(){}); } });
      }catch(_pf){}
      Array.prototype.forEach.call(DL.querySelectorAll(".dr"),function(el){
        el.onclick=function(ev){
          var r=shown[+el.getAttribute("data-i")]; if(!r) return;
          var pb=ev.target&&ev.target.closest?ev.target.closest(".ddplay"):null;
          if(pb){
            ev.stopPropagation(); ev.preventDefault();
            if(r.x.audio && typeof window.__aqPlay==="function"){
              try{ window.__aqPlay(r.x.title||"دعاء", r.x.audio, []); }catch(e){}
              pb.textContent="⏸"; setTimeout(function(){ pb.textContent="▶"; },1200);
            }
            return;
          }
          dpick(r);
        };
      });
    }
    function dpick(r){
      DU.panel.hidden=true;
      var tab=document.querySelector('.tab[data-tab="islamic"]'); if(tab) tab.click();
      setTimeout(function(){
        var b=null, q=document.querySelectorAll("#panel-islamic button");
        for(var i=0;i<q.length;i++){ if((q[i].textContent||"").trim()==="الأدعية"){ b=q[i]; break; } }
        if(b) b.click(); else if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW("doaa");
        setTimeout(function(){
          var want=norm(r.x.title||"");
          var cards=document.querySelectorAll("#islSec-doaa .ititle");
          for(var k=0;k<cards.length;k++){ if(norm(cards[k].textContent)===want){ cards[k].scrollIntoView({block:"center"}); return; } }
          var m=document.getElementById("islSec-doaa"); if(m) m.scrollIntoView({block:"start"});
        },900);
      },420);
    }
    DU.onOpen=function(){ dload(); setTimeout(function(){ try{ DQ.focus(); }catch(e){} },120); };
    window.__openDuaAudio=function(){ DU.open(); DD.value="audio"; drender(); };
    var a1=document.getElementById("dmAudio"); if(a1) a1.onclick=function(){ DM.panel.hidden=true; window.__openDuaAudio(); };
    var a2=document.getElementById("dmRuqya"); if(a2) a2.onclick=function(){ DM.panel.hidden=true; goIsl("الرقية الشرعية"); };
    var a3=document.getElementById("dmAdhan"); if(a3) a3.onclick=function(){ DM.panel.hidden=true; goIsl("الأذان"); };
    DQ.oninput=function(){ clearTimeout(window.__ddT); window.__ddT=setTimeout(drender,160); };
    DO.onchange=drender; DD.onchange=drender;
  }

  /* كل الأيقونات في مكان واحد: زرار واحد في الهيدر يفتح شيت فيه الأدوات كلها */
  (function(){
    var btn=document.getElementById("hdrApps"), row=document.getElementById("hdrIcons");
    if(!btn||!row) return;
    var sheet=document.createElement("div");
    sheet.id="appsSheet"; sheet.hidden=true;
    sheet.innerHTML='<div class="ap-panel" role="dialog" aria-label="كل الأدوات"><div class="ap-h"><b>كل الأدوات</b><button type="button" class="ap-x" aria-label="اقفل">✕</button></div><div class="ap-grid" id="appsGrid"></div></div>';
    document.body.appendChild(sheet);
    var grid=sheet.querySelector("#appsGrid");
    grid.appendChild(row);
    row.style.cssText="display:contents";
    /* الطقس أداة تاسعة جوه الشيت (خطوة لوحدها، من غير أي تغيير تاني في الهيدر) */
    (function(){
      var wx=document.getElementById("wxChip");
      if(!wx || wx.__inSheet) return;
      wx.__inSheet=true;
      var ww=document.createElement("div");
      ww.style.cssText="display:flex;flex-direction:column;align-items:center;gap:2px";
      var wl=document.createElement("span"); wl.className="ap-lbl"; wl.textContent="الطقس";
      ww.appendChild(wx); ww.appendChild(wl); grid.appendChild(ww);
    })();
    /* الوضع الليلي اتنقل جوه الإعدادات › عام (خطوة لوحدها) */
    (function(){
      var th=document.getElementById("themeBtn");
      var gen=document.querySelector('#setDrawer .setpane[data-setp="general"]');
      if(!th || !gen || th.__inSet) return;
      th.__inSet=true;
      var r=document.createElement("div"); r.className="setrow";
      var k=document.createElement("span"); k.className="setk"; k.textContent="الوضع الليلي";
      r.appendChild(k); r.appendChild(th); gen.appendChild(r);
    })();
    var LBL={icoGold:"الذهب",icoFuel:"البنزين",icoCur:"العملة",icoRadio:"الراديو",icoMushaf:"القرآن",icoDua:"الأدعية",icoMed:"الأدوية",pbCity:"الإعدادات"};
    var rb=document.getElementById("icoRadio");
    if(rb && !rb.__wired){ rb.__wired=true; rb.addEventListener("click",function(){ var pb=document.getElementById("pbPlay"); if(pb) pb.click(); }); }
    Array.prototype.forEach.call(row.children,function(b){
      if(!b.id || !LBL[b.id]) return;
      if(b.querySelector(".ap-lbl")) return;
      var sp=document.createElement("span"); sp.className="ap-lbl"; sp.textContent=LBL[b.id];
      var wrap=document.createElement("div");
      wrap.style.cssText="display:flex;flex-direction:column;align-items:center;gap:2px";
      b.parentNode.insertBefore(wrap,b); wrap.appendChild(b); wrap.appendChild(sp);
    });
    function close(){ sheet.hidden=true; btn.setAttribute("aria-expanded","false"); }
    function open(){ sheet.hidden=false; btn.setAttribute("aria-expanded","true"); }
    btn.onclick=function(e){ e.stopPropagation(); if(sheet.hidden) open(); else close(); };
    sheet.querySelector(".ap-x").onclick=close;
    /* الإغلاق لازم يحصل قبل ما الأيقونة تشتغل — وإلا الشيت (z 9600) بيغطي القايمة (z 330) */
    sheet.addEventListener("click",function(e){
      if(e.target===sheet){ close(); return; }
      var b=e.target.closest && e.target.closest(".hico");
      if(b) close();
    },true);
    document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!sheet.hidden) close(); });
    window.__appsOpen=open; window.__appsClose=close;
    var cb2=document.getElementById("hdrCompactApps");
    if(cb2) cb2.onclick=function(e){ e.stopPropagation(); open(); };
  })();

  function goIsl(label){
    var tab=document.querySelector('.tab[data-tab="islamic"]'); if(tab) tab.click();
    setTimeout(function(){
      var q=document.querySelectorAll("#panel-islamic button, #prayerBar button");
      for(var i=0;i<q.length;i++){ if((q[i].textContent||"").trim()===label){ q[i].click(); return; } }
      if(label==="الأذان"){ var ac=document.getElementById("adhanCard"); if(ac){ ac.scrollIntoView({block:"center"}); var bb=ac.querySelector("button,a"); if(bb) bb.click(); } }
    },420);
  }
  window.__goIsl=goIsl;

  /* قسم الأدعية مكانش بيحمّل بياناته أبدًا: AQ_DUAS_LOAD معرّفة ومش مستدعاة في أي مكان */
  var duasLoaded=false;
  function ensureDuas(){
    var sec=document.getElementById("islSec-doaa");
    if(!sec || sec.hidden || duasLoaded) return;
    if(typeof window.AQ_DUAS_LOAD!=="function") return;
    duasLoaded=true; try{ window.AQ_DUAS_LOAD(); }catch(e){ duasLoaded=false; }
  }
  setInterval(ensureDuas,700);
  document.addEventListener("click",function(){ setTimeout(ensureDuas,500); },true);
  window.__ensureDuas=ensureDuas;
})();

;

(function(){
  var sheet=document.getElementById("dateSheet"); if(!sheet) return;
  var nowEl=document.getElementById("dClockNow"), apEl=document.getElementById("dClockAP"), pray=document.getElementById("dPray");
  if(!nowEl||!pray) return;
  var ORD=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
  var t=null;
  function ar(v){ return String(v).replace(/[0-9]/g,function(d){ return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]; }); }
  function mins(x){ var p=String(x||"").split(":"); return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0); }
  function getT(){ try{ var c=JSON.parse(localStorage.getItem("aq_prayer")||"null"); return (c&&c.timings)?c.timings:null; }catch(e){ return null; } }
  function paint(){
    var d=new Date(), hh=d.getHours(), mm=d.getMinutes(), ss=d.getSeconds(), h12=hh%12||12;
    nowEl.textContent=ar(("0"+h12).slice(-2))+":"+ar(("0"+mm).slice(-2))+":"+ar(("0"+ss).slice(-2));
    try{
      var hh2=document.getElementById("dHourHand"), mh=document.getElementById("dMinHand"), sh=document.getElementById("dSecHand");
      if(hh2&&mh&&sh){
        var hAng=((hh%12)+mm/60)*30, mAng=(mm+ss/60)*6, sAng=ss*6;
        function setHand(el,ang,len){ el.setAttribute("x2", String(50+len*Math.sin(ang*Math.PI/180)).slice(0,5)); el.setAttribute("y2", String(50-len*Math.cos(ang*Math.PI/180)).slice(0,5)); }
        setHand(hh2,hAng,23); setHand(mh,mAng,32); setHand(sh,sAng,36);
      }
    }catch(e){}
    apEl.textContent=hh<12?"صباحًا":"مساءً";
    var T=getT();
    if(!T){ pray.innerHTML='<div class="drow"><span class="dk">مواقيت الصلاة</span><span class="dv">مش متاحة دلوقتي</span></div>'; return; }
    var cur=hh*60+mm, next=null, nextM=0, html="";
    ORD.forEach(function(o){
      var v=T[o[0]]||""; var m=mins(v);
      if(m>cur && !next){ next=o; nextM=m; }
      html+='<div class="drow"><span class="dk">'+o[1]+'</span><span class="dv">'+(v?ar(v):"—")+'</span></div>';
    });
    if(!next){ next=["Fajr","الفجر"]; nextM=mins(T.Fajr)+1440; }
    var left=Math.max(0,nextM-cur), h2=Math.floor(left/60), m2=left%60;
    html+='<div class="drow"><span class="dk">الجاي: '+next[1]+'</span><span class="dv" style="color:var(--brand,#0a7c5a);font-weight:900">باقي '+ar(h2)+':'+ar(("0"+m2).slice(-2))+'</span></div>';
    pray.innerHTML=html;
  }
  function start(){ if(t) return; paint(); t=setInterval(paint,1000); }
  function stop(){ if(t){ clearInterval(t); t=null; } }
  ["pbDate","clockDate"].forEach(function(id){ var b=document.getElementById(id); if(b) b.addEventListener("click",function(){ setTimeout(start,80); }); });
  var cl=document.getElementById("dateClose"); if(cl) cl.addEventListener("click",stop);
  document.addEventListener("click",function(){ if(sheet.hidden) stop(); },true);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") stop(); });
  window.__dClockStart=start; window.__dClockStop=stop;
})();
