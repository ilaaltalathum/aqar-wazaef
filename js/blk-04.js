
(function(){
  "use strict";
  if(window.__aqWx) return; window.__aqWx=true;
  var HDR=document.getElementById("hdr"), TOP=HDR&&HDR.querySelector(".hdr-top");
  if(!HDR||!TOP) return;
  var THEME=document.getElementById("themeBtn"), COMPACT=document.getElementById("hdrCompact"), PB=document.getElementById("prayerBar");

  /* ===== إعدادات ===== */
  var TTL=30*60*1000;        /* كاش التوقع: نص ساعة */
  var NEWS_TTL=30*60*1000;   /* كاش فحص الأخبار: نص ساعة */
  var KEEP=6*60*60*1000;     /* أقدم قراءة محفوظة نعرضها (بوقتها) */
  var NEWS_MAX_AGE=36*60*60*1000;  /* أقدم خبر يتحسب تنبيه */
  var DAYS=4;
  /* العتبات — كلها في مكان واحد ومكتوب في الواجهة إنها محسوبة من التوقع */
  var TH={
    rain:10, rainSev:20, rainProb:70,   /* مم/يوم · مم للشديد · احتمال % مع نص الكمية */
    wind:40, windSev:55, gust:60, gustSev:90,   /* كم/س */
    heat:38, heatSev:42,                /* °C */
    dust:250, dustSev:600               /* ميكروجرام/م³ */
  };
  var RAIN_CODE=[65,67,82,95,96,99];
  /* إحداثيات المدن — نفس مفاتيح CITIES بتاعة شريط الصلاة (c.city) */
  var COORDS={
    "Cairo":[30.0626,31.2497],"Alexandria":[31.2018,29.9158],"Giza":[30.0094,31.2086],
    "Mansoura":[31.0409,31.3785],"Tanta":[30.7885,31.0019],"Asyut":[27.181,31.1837],
    "Luxor":[25.6989,32.6421],"Aswan":[24.0908,32.8994],"Port Said":[31.2653,32.3019],
    "Suez":[29.9737,32.5263],"Makkah":[21.4266,39.8256],"Madinah":[24.4686,39.6142],
    "Riyadh":[24.6877,46.7219],"Jeddah":[21.4901,39.1862],"Dubai":[25.0772,55.3093],
    "Doha":[25.2855,51.531],"Kuwait City":[29.367,47.9743],"Amman":[31.9552,35.945],
    "Beirut":[33.8933,35.5016],"Istanbul":[41.0138,28.9497],"London":[51.5085,-0.1257],
    "Paris":[48.8534,2.3488],"New York":[40.7143,-74.006]
  };
  var WMO={0:["صافي","Clear","☀️"],1:["صحو غالبًا","Mostly clear","🌤️"],2:["غيوم متفرقة","Partly cloudy","⛅"],3:["غائم","Cloudy","☁️"],
    45:["شبورة","Fog","🌫️"],48:["شبورة","Rime fog","🌫️"],
    51:["رش خفيف","Light drizzle","🌦️"],53:["رش","Drizzle","🌦️"],55:["رش غزير","Heavy drizzle","🌧️"],
    56:["رش متجمد","Freezing drizzle","🌧️"],57:["رش متجمد","Freezing drizzle","🌧️"],
    61:["مطر خفيف","Light rain","🌦️"],63:["مطر","Rain","🌧️"],65:["مطر غزير","Heavy rain","🌧️"],
    66:["مطر متجمد","Freezing rain","🌧️"],67:["مطر متجمد","Freezing rain","🌧️"],
    71:["تلج خفيف","Light snow","🌨️"],73:["تلج","Snow","🌨️"],75:["تلج غزير","Heavy snow","❄️"],77:["حبيبات تلج","Snow grains","🌨️"],
    80:["رش متفرق","Showers","🌦️"],81:["رش غزير","Heavy showers","🌧️"],82:["رش عنيف","Violent showers","⛈️"],
    85:["زخات تلج","Snow showers","🌨️"],86:["زخات تلج","Snow showers","❄️"],
    95:["عاصفة رعدية","Thunderstorm","⛈️"],96:["رعدية بحبيبات","Thunderstorm, hail","⛈️"],99:["رعدية بحبيبات","Thunderstorm, hail","⛈️"]};

  /* ===== أدوات ===== */
  function L(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function T(ar,en){ return window.__isEn()?en:ar; }
  function num(n){ var s=String(Math.round(n)); return window.__isEn()?s:s.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function wmo(c){ return WMO[c]||["—","—","🌡️"]; }
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }

  /* ===== المدن: نفس قائمة واختيار شريط الصلاة ===== */
  function cities(){ return (window.AQ_CITIES&&window.AQ_CITIES.length)?window.AQ_CITIES:[]; }
  function cityManual(){ return get("aq_city_manual")==="1"; }
  function cairoIdx(){ var c=cities(); for(var i=0;i<c.length;i++){ if(String(c[i].city||"").toLowerCase()==="cairo") return i; } return 0; }
  function cityIdx(){ if(!cityManual()) return cairoIdx(); var i=parseInt(get("aq_city")||"0",10); var c=cities(); return (i>=0&&i<c.length)?i:0; }
  function city(){ var c=cities(); return c.length?c[cityIdx()]:null; }
  function cityName(c){ return window.__isEn()?c.en:c.ar; }

  /* ===== الحالة والكاش ===== */
  var st={data:null,stale:false,news:[],newsAt:0,newsFail:false};
  (function(){
    try{ var d=JSON.parse(get("aq_wx")||"null"); if(d&&d.daily&&d.cityKey) st.data=d; }catch(e){}
    try{ var n=JSON.parse(get("aq_wx_news")||"null"); if(n&&n.at){ st.news=n.items||[]; st.newsAt=n.at; } }catch(e){}
  })();
  function saveWx(){ try{ localStorage.setItem("aq_wx",JSON.stringify(st.data)); }catch(e){} }
  function saveNews(){ try{ localStorage.setItem("aq_wx_news",JSON.stringify({at:st.newsAt,items:st.news})); }catch(e){} }

  /* ===== جلب التوقع ===== */
  function geocode(c){
    return fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(c.city)+"&count=5&language=en")
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ var rs=j.results||[], m=null, i;
        for(i=0;i<rs.length;i++){ if(rs[i].country===c.country){ m=rs[i]; break; } }
        if(!m) m=rs[0]; if(!m) throw 0; return [m.latitude,m.longitude]; });
  }
  function loadWx(force){
    var c=city(); if(!c) return;
    if(!force && st.data && st.data.cityKey===c.city && (Date.now()-st.data.at)<TTL){ render(); return; }
    var co=COORDS[c.city]||COORDS[c.en];
    var p=co?Promise.resolve(co):geocode(c);
    p.then(function(ll){
      var q="latitude="+ll[0]+"&longitude="+ll[1]+"&timezone=auto&forecast_days="+DAYS;
      var f1=fetch("https://api.open-meteo.com/v1/forecast?"+q+
        "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day"+
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max",
        {cache:"no-store"}).then(function(r){ if(!r.ok) throw 0; return r.json(); });
      var f2=fetch("https://air-quality-api.open-meteo.com/v1/air-quality?"+q+"&hourly=dust",{cache:"no-store"})
        .then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; });
      Promise.all([f1.catch(function(){ return null; }),f2]).then(function(res){
        var w=res[0], a=res[1];
        if(w&&w.daily&&w.daily.time){
          var dust={}, h=(a&&a.hourly)?a.hourly:null;
          if(h&&h.time){ for(var i=0;i<h.time.length;i++){ var d=h.time[i].slice(0,10), v=h.dust?h.dust[i]:null;
            if(v==null) continue; if(dust[d]==null||v>dust[d]) dust[d]=v; } }
          st.data={at:Date.now(),cityKey:c.city,city:c,lat:ll[0],lon:ll[1],tz:(w.timezone||"UTC"),cur:w.current||null,daily:w.daily,dust:dust};
          st.stale=false; saveWx();
        } else if(st.data&&st.data.cityKey===c.city){ st.stale=true; }
        render();
      });
    }).catch(function(){ if(st.data&&st.data.cityKey===c.city) st.stale=true; render(); });
  }

  /* ===== فحص الأخبار: جوجل نيوز (نسخة مصر، عربي) — مفيش مفتاح ومفيش فلوس ===== */
  var NEWS_Q=[
    "(تحذير OR تحذيرات OR تنبيه OR إنذار) (أمطار OR سيول OR رياح OR عاصفة OR حرارة OR برد OR أتربة OR غبار) مصر when:2d",
    "(أمطار غزيرة OR سيول OR عاصفة ترابية OR موجة حارة OR موجة باردة OR رياح شديدة) مصر when:2d"
  ];
  function norm(s){
    s=String(s||"").replace(/[\u064B-\u0652\u0670\u0640]/g,"");
    return s.replace(/أ/g,"ا").replace(/إ/g,"ا").replace(/آ/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي");
  }
  var FAM={rain:["امطار","مطر","سيول","رعد"],wind:["رياح","عاصف","هبوب"],
           temp:["حراره","موجه حار","برد","بروده","صقيع","موجه بار"],
           dust:["تراب","اتربه","غبار","انخفاض الرؤيه","الرؤيه الافقيه"]};
  var SEV=["غزير","شديد","عنيف","قوي","كثيف","موجه","سيول","ذروه","عاصف","انخفاض الرؤيه","ارتفاع كبير"];
  var CUE=["تحذير","تنبيه","انذار","يحذر","تحذر","حذرت","مخاطر"];
  var EGY=["مصر","الجمهوريه","المحافظات","القاهره","الاسكندريه","الجيزه","الدلتا","الصعيد","السواحل","سيناء","البحر الاحمر","الوجه البحري","انحاء"];
  function matchNews(title){
    var n=norm(title), k, hit=false;
    for(k in FAM){ if(FAM[k].some(function(w){ return n.indexOf(w)>=0; })){ hit=true; break; } }
    if(!hit) return false;
    if(!SEV.some(function(w){ return n.indexOf(w)>=0; })) return false;
    if(!CUE.some(function(w){ return n.indexOf(w)>=0; })) return false;
    return EGY.some(function(w){ return n.indexOf(w)>=0; });
  }
  function sourceOf(t){
    var i=t.lastIndexOf(" - ");
    return i>10?t.slice(i+3).trim():"جوجل نيوز";
  }
  function parseDate(s){
    s=String(s||"").trim();
    var t=Date.parse(s);
    if(isFinite(t)) return t;
    t=Date.parse(s.replace(" ","T")+"Z");
    return isFinite(t)?t:NaN;
  }
  function parseRSS(xml){
    var doc=new DOMParser().parseFromString(xml,"text/xml");
    if(doc.getElementsByTagName("parsererror").length) throw 0;
    var its=doc.getElementsByTagName("item"), out=[];
    for(var i=0;i<its.length;i++){
      var n=its[i], g=function(tag){ var e=n.getElementsByTagName(tag)[0]; return e?e.textContent:""; };
      out.push({title:g("title"),pubDate:g("pubDate"),link:g("link"),source:g("source")});
    }
    return out;
  }
  function fetchFeed(q){
    var inner="https://news.google.com/rss/search?q="+encodeURIComponent(q)+"&hl=ar&gl=EG&ceid=EG:ar";
    /* 1) جسر JSON سريع (بدون مفتاح) */
    return fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(inner)+"&count=20",{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ if(!j||j.status!=="ok"||!j.items) throw 0;
        return j.items.map(function(it){ return {title:it.title,pubDate:it.pubDate,link:it.link,source:""}; }); })
      .catch(function(){
        /* 2) جسر احتياطي بيرجّع الـRSS نفسه */
        return fetch("https://api.allorigins.win/get?url="+encodeURIComponent(inner),{cache:"no-store"})
          .then(function(r){ if(!r.ok) throw 0; return r.json(); })
          .then(function(j){ return parseRSS((j&&j.contents)||""); });
      });
  }
  function loadNews(force){
    if(!force && st.newsAt && (Date.now()-st.newsAt)<NEWS_TTL){ render(); return; }
    /* المصدر بقى محلي: weather_alerts.json (تنبيهات رسمية) وإلا news.json العام — مفيش بروكسي خارجي */
    function loc(u){ return fetch(u+(u.indexOf('?')>-1?'&':'?')+'t='+Date.now(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }); }
    loc('weather_alerts.json').catch(function(){ return {alerts:[]}; }).then(function(wa){
      var al=(wa&&wa.alerts)||[];
      if(al.length){
        var seenA={}, outA=[];
        al.forEach(function(a){
          var t=String(a.title||a.text||'').trim(); if(!t) return;
          var ts=parseDate(a.published_at||a.ts||a.date)||Date.now();
          var k=t.slice(0,50); if(seenA[k]) return; seenA[k]=1;
          outA.push({t:t,ts:ts,link:String(a.url||a.link||''),src:String(a.source||'تنبيه رسمي')});
        });
        if(outA.length){
          outA.sort(function(x,y){ return y.ts-x.ts; });
          st.news=outA.slice(0,3); st.newsAt=Date.now(); st.newsFail=false; saveNews(); render(); return;
        }
      }
      /* مفيش تنبيه: أخبار news.json العامة */
      return loc('news-latest.json').catch(function(){ return loc('news.json'); }).catch(function(){ return []; }).then(function(j){
        var arr=Array.isArray(j)?j:((j&&j.items)||[]);
        var seen={}, out=[];
        arr.forEach(function(x){
          var t=String(x.title||'').trim(); if(!t) return;
          var ts=parseDate(x.published_at||x.pubDate||x.date)||0;
          if(ts && Date.now()-ts>NEWS_MAX_AGE) return;
          var k=t.slice(0,50); if(seen[k]) return; seen[k]=1;
          out.push({t:t,ts:ts||Date.now(),link:String(x.source_url||x.link||''),src:String(x.source_name||'')});
        });
        out.sort(function(a,b){ return b.ts-a.ts; });
        st.news=out.slice(0,3); st.newsAt=Date.now(); st.newsFail=!out.length; saveNews(); render();
      });
    });
  }
  function _oldLoadNews(force){
    if(!force && st.newsAt && (Date.now()-st.newsAt)<NEWS_TTL){ render(); return; }
    Promise.all(NEWS_Q.map(function(q){ return fetchFeed(q).catch(function(){ return null; }); })).then(function(lists){
      var got=false, items=[];
      lists.forEach(function(l){ if(l){ got=true; items=items.concat(l); } });
      if(!got){ st.newsFail=true; render(); return; }   /* الشبكة فشلت: مفيش تنبيه كاذب */
      var seen={}, out=[];
      items.forEach(function(it){
        var t=String(it.title||"").trim(); if(!t) return;
        if(!matchNews(t)) return;
        var ts=parseDate(it.pubDate);
        if(!isFinite(ts)) return;
        if(Date.now()-ts>NEWS_MAX_AGE) return;
        var k=t.slice(0,50); if(seen[k]) return; seen[k]=1;
        var src=String(it.source||"").trim()||sourceOf(t);
        out.push({t:t,ts:ts,link:String(it.link||""),src:src});
      });
      out.sort(function(a,b){ return b.ts-a.ts; });
      st.news=out.slice(0,3); st.newsAt=Date.now(); st.newsFail=false;
      saveNews(); render();
    });
  }

  /* ===== تنبيه من التوقع (احتياطي: يظهر بس لو مفيش خبر) ===== */
  function fcAlerts(){
    var d=st.data; if(!d||!d.daily||!d.daily.time) return [];
    var out=[], n=Math.min(d.daily.time.length,DAYS);
    for(var i=0;i<n;i++){
      var iso=d.daily.time[i], code=d.daily.weather_code[i];
      var tmax=d.daily.temperature_2m_max[i];
      var mm=d.daily.precipitation_sum[i]||0, prob=d.daily.precipitation_probability_max[i]||0;
      var w=d.daily.wind_speed_10m_max[i]||0, g=d.daily.wind_gusts_10m_max[i]||0;
      var dust=(d.dust&&d.dust[iso]!=null)?d.dust[iso]:null;
      if(mm>=TH.rain || RAIN_CODE.indexOf(code)>=0 || (mm>=TH.rain*0.5 && prob>=TH.rainProb))
        out.push({i:i,iso:iso,k:"rain",sev:(mm>=TH.rainSev||code>=82),mm:mm,prob:prob,code:code});
      if(w>=TH.wind || g>=TH.gust)
        out.push({i:i,iso:iso,k:"wind",sev:(w>=TH.windSev||g>=TH.gustSev),w:w,g:g});
      if(tmax>=TH.heat)
        out.push({i:i,iso:iso,k:"heat",sev:(tmax>=TH.heatSev),tmax:tmax});
      if(dust!=null && dust>=TH.dust)
        out.push({i:i,iso:iso,k:"dust",sev:(dust>=TH.dustSev),dust:dust});
    }
    return out;
  }
  function alText(a){
    if(a.k==="rain") return T("مطر غزير: "+num(a.mm)+" مم متوقعة · احتمال "+num(a.prob)+"٪","Heavy rain: "+num(a.mm)+" mm · "+num(a.prob)+"% chance");
    if(a.k==="wind") return T("رياح شديدة: لحد "+num(a.w)+" كم/س"+(a.g>=TH.gust?" وهبّات "+num(a.g):""),"Strong wind: up to "+num(a.w)+" km/h"+(a.g>=TH.gust?", gusts "+num(a.g):""));
    if(a.k==="heat") return T("حرارة عالية: العظمى "+num(a.tmax)+"°","High heat: "+num(a.tmax)+"°");
    return T("عاصفة ترابية: تركيز تراب "+num(a.dust)+" · الرؤية ممكن تقل","Dust: concentration "+num(a.dust)+" · visibility may drop");
  }
  function newsAlert(){
    if(!st.news||!st.news.length) return null;
    var it=st.news[0];
    return (Date.now()-it.ts<=NEWS_MAX_AGE)?it:null;
  }
  function dayLabel(i,iso){
    if(i===0) return T("النهاردة","Today");
    if(i===1) return T("بكرة","Tomorrow");
    if(i===2) return T("بعد بكرة","In 2 days");
    var d=new Date(iso+"T12:00:00");
    if(window.__isEn()) return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()];
    return ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][d.getDay()];
  }
  function fmtWhen(ts){
    var d=new Date(ts), now=new Date();
    var sameDay=function(a,b){ return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); };
    var y=new Date(now.getTime()-864e5);
    var hm=new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{hour:"2-digit",minute:"2-digit",hour12:true}).format(d);
    if(sameDay(d,now)) return T("النهاردة ","Today ")+hm;
    if(sameDay(d,y)) return T("امبارح ","Yesterday ")+hm;
    var dm=new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{day:"numeric",month:"short"}).format(d);
    if(d.getFullYear()!==now.getFullYear()) dm=dm+" "+new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{year:"numeric"}).format(d);
    return dm+" · "+hm;
  }

  /* ===== الواجهة ===== */
  var chip=document.createElement("button");
  chip.type="button"; chip.id="wxChip"; chip.className="wx-chip";
  chip.setAttribute("aria-expanded","false"); chip.setAttribute("aria-controls","wxSheet");
  chip.innerHTML='<span class="wx-i"></span><span class="wx-t"></span><span class="wx-b" hidden></span>';
  TOP.insertBefore(chip, THEME||null);
  /* درجة الحرارة في الهيدر: نفس نص شريحة الطقس، من غير ما المستخدم يدوس حاجة */
  (function(){
    var t=document.getElementById("hdrTemp"), src=chip.querySelector(".wx-t"), isrc=chip.querySelector(".wx-i");
    if(!t||!src) return;
    var ti=t.querySelector(".hdrtemp-t"), ii=t.querySelector(".hdrtemp-i");
    var lastI="";
    var sync=function(){
      var v=(src.textContent||"").trim();
      if(v){
        if(ti) ti.textContent=v;
        t.setAttribute("data-on","1");
        var l=t.getAttribute("aria-label")||"";
        t.setAttribute("aria-label","درجة الحرارة "+v+" — افتح الطقس");
      }
      if(isrc&&ii){
        var h=(isrc.textContent||"").trim();
        if(h!==lastI){
          /* الإيموجي مش مضمون على كل الأجهزة (طلع مربع/نجمة) — شمس SVG inline */
          if(h.indexOf('\u2600')>=0){
            ii.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>';
          } else { ii.textContent=h; }
          lastI=h;
        }
      }
    };
    t.onclick=function(ev){ ev.stopPropagation(); var c=document.getElementById("wxChip"); if(c) c.click(); };
    sync();
    try{ new MutationObserver(sync).observe(src,{childList:true,characterData:true,subtree:true}); }catch(e){}
    if(isrc){ try{ new MutationObserver(sync).observe(isrc,{childList:true,characterData:true,subtree:true}); }catch(e){} }
    setInterval(sync,60000);
  })();

  var mini=null;
  if(COMPACT){
    mini=document.createElement("button");
    mini.type="button"; mini.className="wx-mini";
    mini.innerHTML='<span class="wx-i"></span><span class="wx-t"></span><span class="wx-b" hidden></span>';
    COMPACT.insertBefore(mini, document.getElementById("hdrCompactSearch")||null);
  }
  var sheet=document.createElement("div");
  sheet.id="wxSheet"; sheet.setAttribute("role","dialog");
  document.body.appendChild(sheet);
  var picking=false;

  function clock(ts){
    try{ return new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{timeZone:(st.data&&st.data.tz)||undefined,hour:"2-digit",minute:"2-digit",hour12:true}).format(new Date(ts)); }
    catch(e){ return new Date(ts).toTimeString().slice(0,5); }
  }
  function headline(t){ var i=t.lastIndexOf(" - "); return i>10?t.slice(0,i).trim():t; }

  function render(){
    var c=city(); if(!c) return;
    var d=(st.data&&st.data.cityKey===c.city)?st.data:null;
    if(!d || (Date.now()-d.at)>KEEP){ chip.hidden=true; if(mini) mini.hidden=true; return; }
    chip.hidden=false; if(mini) mini.hidden=false;
    var w0=wmo(d.cur?d.cur.weather_code:0);
    var temp=num(d.cur&&d.cur.temperature_2m!=null?d.cur.temperature_2m:0)+"°";
    var na=newsAlert(), fa=fcAlerts();
    var old=(st.stale||(Date.now()-d.at)>TTL);
    chip.querySelector(".wx-i").textContent=w0[2];
    chip.querySelector(".wx-t").textContent=temp;
    chip.style.opacity=old?".72":"";
    chip.setAttribute("aria-label",T("الطقس في ","Weather in ")+cityName(c)+" — "+temp+" "+(window.__isEn()?w0[1]:w0[0])+(na?" — "+T("فيه تنبيه من الأخبار","news alert"):""));
    var b=chip.querySelector(".wx-b"); b.hidden=!(na||fa.length); b.className="wx-b"+(na?"":" fc");
    if(mini){
      mini.querySelector(".wx-i").textContent=w0[2];
      mini.querySelector(".wx-t").textContent=temp;
      mini.style.opacity=old?".72":"";
      var mb=mini.querySelector(".wx-b"); mb.hidden=!(na||fa.length); mb.className="wx-b"+(na?"":" fc");
    }
    if(sheet.classList.contains("open")&&!picking) renderSheet();
  }

  function renderSheet(){
    var c=city(); if(!c) return;
    var d=(st.data&&st.data.cityKey===c.city)?st.data:null;
    sheet.innerHTML="";
    var h=el("div","wx-h");
    h.appendChild(el("span","wx-city",cityName(c)));
    var chg=el("button","wx-chg",T("تغيير المدينة","Change city")); chg.type="button";
    chg.onclick=function(ev){ ev.stopPropagation(); openPick(); };
    var x=el("button","wx-x","✕"); x.type="button"; x.setAttribute("aria-label",T("إغلاق","Close"));
    x.onclick=function(ev){ ev.stopPropagation(); closeSheet(); };
    h.appendChild(chg); h.appendChild(x); sheet.appendChild(h);
    if(!d){ sheet.appendChild(el("div","wx-line",T("الطقس مش متاح دلوقتي.","Weather is unavailable right now."))); return; }

    var cur=d.cur||{}, w0=wmo(cur.weather_code);
    var now=el("div","wx-now");
    now.appendChild(el("span","wx-emo",w0[2]));
    now.appendChild(el("span","wx-big",num(cur.temperature_2m||0)+"°"));
    var col=el("div");
    col.appendChild(el("div","wx-cond",T("دلوقتي · ","Now · ")+(window.__isEn()?w0[1]:w0[0])));
    col.appendChild(el("div","wx-sub",T("رياح ","Wind ")+num(cur.wind_speed_10m||0)+T(" كم/س"," km/h")+" · "+T("رطوبة ","Humidity ")+num(cur.relative_humidity_2m||0)+"%"));
    now.appendChild(col); sheet.appendChild(now);

    var D=d.daily, code0=D.weather_code[0], c0=wmo(code0), prob=D.precipitation_probability_max[0]||0;
    var line=el("div","wx-line");
    line.appendChild(el("b",null,T("متوقع النهاردة: ","Today: ")));
    line.appendChild(document.createTextNode((window.__isEn()?c0[1]:c0[0])+" · "+T("العظمى ","High ")+num(D.temperature_2m_max[0])+"° "+T("والصغرى ","/ low ")+num(D.temperature_2m_min[0])+"° · "+T("الرياح ","wind ")+num(D.wind_speed_10m_max[0])+T(" كم/س"," km/h")+(prob>=20?" · "+T("احتمال مطر ","rain ")+num(prob)+"%":"")));
    sheet.appendChild(line);

    var na=newsAlert(), fa=fcAlerts(), sec;
    if(na){
      sec=el("div","wx-sec");
      sec.appendChild(el("div","wx-tag news",T("تنبيه من الأخبار","From the news")));
      /* اللينك اتشال: روابط Google News بتفتح صفحة فاضية من غير الخبر — بنسيب المصدر والتاريخ بس */
      sec.appendChild(el("div","wx-news-t",headline(na.t)));
      sec.appendChild(el("div","wx-news-m",na.src+" · "+fmtWhen(na.ts)));
      sec.appendChild(el("div","wx-note",T("الخبر منقول من المصدر بالاسم والتاريخ (لينك الخبر مش موثوق فمش معروض).","From the source, with its name and date (the article link is unreliable, so it is not shown).")));
      sheet.appendChild(sec);
    } else if(fa.length){
      sec=el("div","wx-sec");
      sec.appendChild(el("div","wx-tag fc",T("تنبيه من التوقع","Forecast notice")));
      fa.slice(0,3).forEach(function(al){
        var row=el("div","wx-al"+(al.sev?" sev":""));
        row.appendChild(el("span","wx-d",dayLabel(al.i,al.iso)));
        row.appendChild(el("span","wx-t2",alText(al)));
        sec.appendChild(row);
      });
      sec.appendChild(el("div","wx-note",T("محسوب من التوقع بعتبات ثابتة في الموقع (مطر "+num(TH.rain)+" مم · رياح "+num(TH.wind)+" كم/س · حرارة "+num(TH.heat)+"° · تراب "+num(TH.dust)+") — مش تحذير رسمي.","Computed from the forecast with fixed thresholds — not an official warning.")));
      sheet.appendChild(sec);
    }

    var days=el("div","wx-days");
    for(var i=1;i<Math.min(D.time.length,DAYS);i++){
      var dd=el("div","wx-day");
      dd.appendChild(el("span","n",dayLabel(i,D.time[i])));
      dd.appendChild(el("span","i",wmo(D.weather_code[i])[2]));
      dd.appendChild(el("span","t",num(D.temperature_2m_max[i])+"° / "+num(D.temperature_2m_min[i])+"°"));
      days.appendChild(dd);
    }
    sheet.appendChild(days);

    var foot=el("div","wx-foot");
    foot.appendChild(el("span",null,(st.stale||(Date.now()-d.at)>TTL)?T("آخر قراءة محفوظة "+clock(d.at),"Saved reading "+clock(d.at)):T("آخر تحديث "+clock(d.at),"Updated "+clock(d.at))));
    foot.appendChild(el("span",null,st.newsFail&&!st.news.length?T("فحص الأخبار متعطل دلوقتي","News check unavailable"):"Open-Meteo"));
    sheet.appendChild(foot);
  }

  function openPick(){
    picking=true; sheet.innerHTML="";
    var h=el("div","wx-h");
    h.appendChild(el("span","wx-city",T("اختار المدينة","Choose city")));
    var x=el("button","wx-x","✕"); x.type="button"; x.setAttribute("aria-label",T("إغلاق","Close"));
    x.onclick=function(ev){ ev.stopPropagation(); closeSheet(); };
    h.appendChild(x);
    var wrap=el("div","wx-pick");
    var inp=document.createElement("input"); inp.type="search"; inp.placeholder=T("دوّر على مدينة…","Search a city…");
    var list=el("div","wx-list");
    function fill(){
      list.innerHTML="";
      var q=(inp.value||"").trim().toLowerCase(), cur=cityIdx();
      cities().forEach(function(c,i){
        var nm=cityName(c);
        if(q && nm.toLowerCase().indexOf(q)<0 && c.en.toLowerCase().indexOf(q)<0) return;
        var bt=el("button",null,nm); bt.type="button";
        if(i===cur) bt.setAttribute("aria-current","true");
        bt.onclick=function(ev){ ev.stopPropagation(); pick(i); };
        list.appendChild(bt);
      });
    }
    inp.addEventListener("input",fill);
    wrap.appendChild(inp); wrap.appendChild(list);
    sheet.appendChild(h); sheet.appendChild(wrap);
    fill(); place();
    setTimeout(function(){ try{ inp.focus(); }catch(e){} },60);
  }
  function pick(i){
    picking=false;
    set("aq_city",String(i)); set("aq_city_manual","1");
    try{ window.dispatchEvent(new CustomEvent("aq-city")); }catch(e){}
  }

  function place(){
    var r=(chip.offsetWidth?chip:mini).getBoundingClientRect();
    var W=Math.min(340,window.innerWidth-16);
    sheet.style.width=W+"px";
    var top=r.bottom+8;
    if(PB){ var pr=PB.getBoundingClientRect(); if(pr.bottom>0&&pr.bottom<window.innerHeight*0.6) top=Math.max(top,pr.bottom+8); }
    var maxH=Math.max(220,window.innerHeight-top-12);
    sheet.style.maxHeight=maxH+"px";
    sheet.style.top=Math.round(top)+"px";
    sheet.style.left=Math.round(Math.min(Math.max(8,r.left+r.width/2-W/2),window.innerWidth-W-8))+"px";
  }
  function openSheet(){ renderSheet(); sheet.classList.add("open"); chip.setAttribute("aria-expanded","true"); place(); }
  function closeSheet(){ picking=false; sheet.classList.remove("open"); chip.setAttribute("aria-expanded","false"); }
  function toggle(){ if(sheet.classList.contains("open")) closeSheet(); else openSheet(); }

  chip.onclick=function(ev){ ev.stopPropagation();
    /* لو الطقس اتفتح من جوه شيت الأدوات: اقفل الشيت الأول عشان البانل مايتغطّاش */
    var ap=document.getElementById("appsSheet");
    if(ap && !ap.hidden){ ap.hidden=true; var ab=document.getElementById("hdrApps"); if(ab) ab.setAttribute("aria-expanded","false"); }
    toggle(); };
  if(mini) mini.onclick=function(ev){ ev.stopPropagation(); toggle(); };
  document.addEventListener("click",function(ev){
    if(sheet.classList.contains("open") && !sheet.contains(ev.target) && !chip.contains(ev.target) && (!mini||!mini.contains(ev.target))) closeSheet();
  });
  document.addEventListener("keydown",function(ev){ if(ev.key==="Escape") closeSheet(); });
  window.addEventListener("resize",function(){ if(sheet.classList.contains("open")) place(); });
  window.addEventListener("aq-lang",function(){ render(); if(sheet.classList.contains("open")&&!picking) renderSheet(); });
  window.addEventListener("aq-city",function(){ picking=false; renderSheet(); loadWx(true); });

  /* ===== البداية ===== */
  var tries=0;
  function boot(){
    if(!cities().length){ if(tries++<25) return setTimeout(boot,120); return; }
    render(); loadWx(false); loadNews(false);
    setInterval(function(){ if(document.hidden) return; loadWx(false); loadNews(false); },30*60*1000);
  }
  boot();
})();

;

/* ===== أقسام تاب إسلامي: الرقية الشرعية (مشغل) — والأدعية/الأذكار حسب الحالة (خلف مفتاح لحد جدول التداخل) ===== */
(function(){
  var RQ=null, RQI=null, AUD=null, CUR="ayn";
  function norm(t){
    return String(t||"")
      .replace(/[\u064B-\u0652\u0670\u0640]/g,"")   /* تشكيل وتطويل */
      .replace(/[\u0623\u0625\u0622]/g,"\u0627")     /* أ إ آ → ا */
      .replace(/\u0649/g,"\u064A")                    /* ى → ي */
      .replace(/\u0629/g,"\u0647")                    /* ة → ه */
      .replace(/\s+/g," ").trim().toLowerCase();
  }
  window.AQNORM=norm;

  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function box(id){ return document.getElementById(id); }

  function stopAudio(){ try{ if(AUD){ AUD.pause(); AUD.currentTime=0; } }catch(e){} }
  window.__rqStop=stopAudio;

  function play(file,label){
    stopAudio();
    if(!AUD){ AUD=document.createElement("audio"); AUD.setAttribute("playsinline",""); document.body.appendChild(AUD); }
    AUD.src=file;
    if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(AUD);
    var pr = AUD.play();
    if(pr&&pr.catch) pr.catch(function(){});
    var st=box("rqNow"); if(st) st.textContent="بيشتغل: "+label;
  }

  function paint(){
    var tabs=box("rqTabs"), body=box("rqBody");
    if(!tabs||!body||!RQ) return;
    tabs.innerHTML="";
    (RQ.sections||[]).forEach(function(s){
      var b=el("button","go"+(CUR===s.id?"":" alt"),s.name); b.type="button";
      b.onclick=function(){ CUR=s.id; paint(); };
      tabs.appendChild(b);
    });
    var cont=el("button","go alt","تشغيل متواصل (الملف الكامل)"); cont.type="button";
    cont.onclick=function(){ var f=(RQ.continuous_playlist||{}).audio_file||"ruqyah-full.mp3"; play(f,"الملف الكامل"); };
    tabs.appendChild(cont);
    body.innerHTML="";
    var s=(RQ.sections||[]).filter(function(x){ return x.id===CUR; })[0];
    if(!s) return;
    if(s.summary_masri){ var p=el("p","desc",s.summary_masri); body.appendChild(p); }
    if(s.audio&&s.audio.file){
      var row=el("div","acts");
      var pb=el("button","go","▶ اسمع القسم ("+(s.audio.duration_hms||"")+")"); pb.type="button";
      pb.onclick=function(){ play(s.audio.file,s.name); };
      row.appendChild(pb);
      var sb=el("button","go alt","■ وقف"); sb.type="button"; sb.onclick=stopAudio;
      row.appendChild(sb);
      body.appendChild(row);
      if(s.audio.reciter){ body.appendChild(el("div","posted","القارئ: "+s.audio.reciter)); }
    }
    if(s.how_to_masri){ body.appendChild(el("div","posted",s.how_to_masri)); }
    (s.parts||[]).forEach(function(pt){
      var c=el("div","card"); c.style.margin="8px 0";
      c.appendChild(el("div","ititle",pt.title||""));
      var tx=el("div","desc",pt.text||""); tx.setAttribute("dir","auto"); c.appendChild(tx);
      if(pt.source) c.appendChild(el("div","posted","المصدر: "+pt.source));
      body.appendChild(c);
    });
    (s.links||[]).forEach(function(l){
      var a=el("a","go alt",(l.label||l.title||"لينك")+" ↗"); a.href=l.url||l.href; a.target="_blank"; a.rel="noopener";
      var w=el("div"); w.style.margin="6px 0"; w.appendChild(a); body.appendChild(w);
    });
  }

  function loadRuqyah(){
    var host=document.getElementById("rqSection");
    if(window.RQ_SECTION && host && !host.getAttribute("data-mounted")){
      host.setAttribute("data-mounted","1");
      var t0=document.getElementById("rqTabs"), b0=document.getElementById("rqBody");
      if(t0) t0.style.display="none";
      if(b0) b0.style.display="none";
      try{ window.RQ_SECTION.mount(host); return; }catch(e){}
    }
    if(RQ){ paint(); return; }
    fetch("ruqyah.json?v="+(document.documentElement.getAttribute("data-build")||""),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ RQ=j; paint(); })
      .catch(function(){ var b=box("rqBody"); if(b) b.innerHTML='<div class="empty">مش قادرين نحمّل الرقية دلوقتي.</div>'; });
  }

  /* ===== الأدعية + أذكار حسب الحالة (بتشتغل بس لما المفتاح يتفتح) ===== */
  var DUAS=null, OCC=null, Q="", OCCSEL="all", SHOWN=40, DUP={};
  /* بحث الأدعية: تشكيل + همزات + «ال» التعريف، ومطابقة على حدود الكلمة (مش جوه «اللهم») */
  function duaNorm(s){
    return String(s||"").toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"")
      .replace(/[\u0623\u0625\u0622]/g,"\u0627")
      .replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647");
  }
  function duaWords(s){
    return duaNorm(s).split(/[^\u0621-\u064Aa-z0-9]+/).filter(Boolean)
      .map(function(w){ return w.replace(/^ال(?=[\u0621-\u064A]{2})/,""); });
  }
  function paintDuas(){
    var body=box("duaBody"); if(!body||!DUAS) return;
    body.innerHTML="";
    var qw=duaWords(Q);
    var list=DUAS.filter(function(x){
      if(OCCSEL!=="all" && (x.occasions||[]).indexOf(OCCSEL)<0) return false;
      if(!qw.length) return true;
      var hay=duaWords((x.text||"")+" "+(x.title||"")+" "+((x.search_terms||[]).join(" ")));
      for(var i=0;i<qw.length;i++){
        var w=qw[i], hit=false;
        for(var j=0;j<hay.length;j++){
          if(hay[j]===w){ hit=true; break; }
          /* حرفين: من بداية الكلمة بس. ٣ حروف أو أكتر: في أي مكان جوه الكلمة. */
          if(w.length>=3 ? hay[j].indexOf(w)>=0 : hay[j].indexOf(w)===0){ hit=true; break; }
        }
        if(!hit) return false;
      }
      return true;
    });
    var visReal=0, visDup=0;
    list.forEach(function(x){ if(DUP[DUAS.indexOf(x)]) visDup++; else visReal++; });
    var meta=box("duaMeta");
    var ar2=function(v){ return String(v).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); };
    var fixName=window.fixName||function(v){ return String(v==null?"":v).replace(/_+/g," ").replace(/\s+/g," ").trim(); };
    if(meta) meta.textContent=ar2(list.length)+" دعاء"+(visDup?" · و"+ar2(visDup)+" منهم في «أذكار»":"");
    var mergedCount=0, fullCount=0;
    list.forEach(function(x){ var i=DUAS.indexOf(x); if(DUP[i]) mergedCount++; else fullCount++; });
    window.AQ_DUAS_STATS={visible:list.length,total:DUAS.length,merged:mergedCount,full:fullCount};
    list.slice(0,SHOWN).forEach(function(x){
      var idx=DUAS.indexOf(x), m=DUP[idx];
      var mcard=null;
      if(m){
        /* الدعاء الموجود في «أذكار» بيتعرض كامل هنا كمان + شارة ووصلة — مش سطر فاضي */
        mcard=el("div","card"); mcard.style.margin="8px 0";
        var badge=el("div","posted","موجود كذلك في «أذكار»");
        badge.style.cssText="color:var(--brand);font-weight:900";
        mcard.appendChild(badge);
        var _dt1=duaTitle(x);
        mcard.appendChild(el("div","ititle",_dt1));
        if(!duaSameTitle(_dt1,x)){ var mt2=el("div","desc",x.text||""); mt2.setAttribute("dir","auto"); mcard.appendChild(mt2); }
        if(x.chapter && String(x.chapter).trim() && !duaSameTitle(_dt1,{text:x.chapter})) mcard.appendChild(el("div","posted","الباب: "+x.chapter));
        if(x.source) mcard.appendChild(el("div","posted","المصدر: "+x.source));
        var gb=el("button","go alt duaGo","افتح في الأذكار"); gb.type="button";
        var _aw=el("span","arw","\u2197"); _aw.setAttribute("aria-hidden","true"); gb.appendChild(_aw);
        gb.onclick=function(){
          try{
            if(window.AQ_ADH_FIND && window.AQ_ADH_FIND(x.text)) return;
            if(window.AQ_ADH_OPEN) window.AQ_ADH_OPEN();
          }catch(e){}
        };
        mcard.appendChild(gb); body.appendChild(mcard); return;
      }
      var c=el("div","card"); c.style.margin="8px 0";
      var _dt2=duaTitle(x);
      c.appendChild(el("div","ititle",_dt2));
      var t=el("div","desc",x.text||"");
      if(!duaSameTitle(_dt2,x)){ t.setAttribute("dir","auto"); c.appendChild(t); } else { t=el("div","posted",""); }
      if(x.chapter && String(x.chapter).trim() && !duaSameTitle(_dt2,{text:x.chapter})) c.appendChild(el("div","posted","الباب: "+x.chapter));
      var clamped=(x.text||"").length>120;
      if(x.source) c.appendChild(el("div","posted","المصدر: "+x.source));
      if(x.takhrij) c.appendChild(el("div","posted","التخريج — "+String(x.takhrij||"").replace(/^\s*الآيات\s*:\s*/,"الآيات — ")));
      if(x.virtue_masri) c.appendChild(el("div","posted","الفضل: "+x.virtue_masri));   /* بس لو موجود */
      if(x.meaning_masri){ var mm=el("div","posted","بالمصري: "+x.meaning_masri); c.appendChild(mm); }
      body.appendChild(c);
      if(clamped && t.scrollHeight>t.clientHeight+2){
        var more=el("button","go alt","اقرا الباقي"); more.type="button";
        more.onclick=function(){ var op=t.classList.toggle("open"); more.textContent=op?"اقفل":"اقرا الباقي"; };
        c.appendChild(more);
      }
    });
    if(list.length>SHOWN){
      var mb=el("button","go","زوّد ٤٠ ("+(list.length-SHOWN)+" فاضل)"); mb.type="button";
      mb.onclick=function(){ SHOWN+=40; paintDuas(); };
      body.appendChild(mb);
    }
  }
  /* عنوان الكارت: بعض العناوين جاية من المصدر مقطوعة بـ«…» — نبنيه من نص الدعاء وقت الرسم */
  function duaTitle(x){
    var strip=function(v){ return String(v||"").replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g,""); };
    var t=String(x.title||"").trim();
    var full=String(x.text||"").trim();
    if(t && t.indexOf("\u2026")<0) return fixName(t);
    if(!full) return fixName(t);
    /* نص قصير: العنوان = الباب، والنص نفسه بيتعرض تحته — بدل تكرار النص مرتين */
    if(strip(full).length<=90) return fixName(full);
    var words=full.split(/\s+/), acc="", i;
    for(i=0;i<words.length;i++){
      var nxt=(acc?acc+" ":"")+words[i];
      if(strip(nxt).length>70) break;
      acc=nxt;
    }
    if(!acc) acc=words[0]||full;
    acc=acc.replace(/[\u060C,\u061B;:.\s]+$/,"");
    return fixName(acc+"\u2026");
  }
  window.__duaTitle=duaTitle;
  function duaSameTitle(t,x){
    var n=function(v){ return String(v||"").replace(/\s+/g," ").replace(/[\u064B-\u0652\u0670]/g,"").trim(); };
    return n(t)===n(x.text||"");
  }
  function loadDuas(cb){
    if(DUAS){ cb&&cb(); return; }
    Promise.all([
      fetch("duas.json",{cache:"no-store"}).then(function(r){ return r.json(); }),
      fetch("occasions.json",{cache:"no-store"}).then(function(r){ return r.json(); }).catch(function(){ return null; }),
      fetch("duas-overlap.json",{cache:"no-store"}).then(function(r){ return r.json(); }).catch(function(){ return null; })
    ]).then(function(a){
      DUAS=a[0]||[]; OCC=a[1];
      var ov=a[2]||[]; var MERGE={"same":1,"extra_in_duas":1,"spelling_or_period":1,"extra_in_adhkar":1};
      DUP={};
      ov.forEach(function(r){
        var f=String(r.flag||"");
        var mt=String(r.match||"");
        var merge=(mt==="exact"||mt==="strong") && f!=="different";   /* match لازم exact/strong، ومش different */
        if(merge) DUP[r.duas_index]=r;
      });
      var chips=box("occChips");
      if(chips&&OCC&&OCC.occasions){
        chips.innerHTML="";
        var all=el("button","chip active","الكل"); all.type="button";
        all.onclick=function(){ OCCSEL="all"; SHOWN=40; [].forEach.call(chips.children,function(c){c.classList.remove("active");}); all.classList.add("active"); paintDuas(); };
        chips.appendChild(all);
        OCC.occasions.forEach(function(o){
          var _nm=o.name||o.title||o.id;
          var _has=(DUAS||[]).some(function(x){ return (x.occasions||[]).indexOf(_nm)>=0; });
          if(!_has) return;   /* باب فاضي في البيانات: ميتعرضش كفلتر */
          var b=el("button","chip",_nm); b.type="button";
          b.onclick=function(){ OCCSEL=(o.name||o.title||o.id); SHOWN=40; [].forEach.call(chips.children,function(c){c.classList.remove("active");}); b.classList.add("active"); paintDuas(); };
          chips.appendChild(b);
        });
      }
      cb&&cb(); paintDuas();
    }).catch(function(){});
  }
  window.AQ_DUAS_LOAD=loadDuas;
  window.AQ_DUAS_PAINT=paintDuas;
  window.AQ_DUAS_SETQ=function(v){ Q=v; SHOWN=40; paintDuas(); };

  /* ربط الأزرار اللي في ISL_SECTIONS */
  /* قسم واحد ظاهر بس: أي ضغطة تقفل باقي الحاويات (كانت بتفضل مفتوحة فبيبان القسم القديم) */
  /* زر رجوع ثابت في أول كل قسم فرعي — لازم يرجّع للأقسام مهما كان القسم اللي فتحته */
  function ensureBack(m){
    if(!m || m.querySelector(":scope > .islback")) return;
    var b=document.createElement("button");
    b.className="go islback"; b.type="button"; b.textContent="↩ رجوع للأقسام";
    b.style.cssText="min-height:44px;width:100%;margin:0 0 10px;border:0;border-radius:14px;background:#0f766e;color:#fff;font-family:inherit;font-weight:900;font-size:14px;cursor:pointer";
    b.onclick=function(){ backToTree(); };
    m.insertBefore(b, m.firstChild);
  }
  function backToTree(){
    var ms=document.getElementById("islSecMounts");
    if(ms) Array.prototype.forEach.call(ms.children,function(m){ m.hidden=true; });
    var sec=document.getElementById("islSections"); if(sec) sec.hidden=false;
    window.__islSel=null;
    try{ var row=document.getElementById("islSectionsRow");
      if(row) Array.prototype.forEach.call(row.querySelectorAll("button"),function(b){ b.classList.remove("on"); }); }catch(e){}
    try{ var p=document.getElementById("panel-islamic");
      if(p && p.getBoundingClientRect().height>0) p.scrollIntoView({block:"start"}); }catch(e){}
  }
  window.AQ_ISL_BACK=backToTree;
  function showOnly(k){
    var ms=document.getElementById("islSecMounts"); if(!ms) return;
    Array.prototype.forEach.call(ms.children,function(m){
      m.hidden = (m.id !== "islSec-"+k);
      if(!m.hidden) ensureBack(m);
    });
  }
  window.AQ_ISL_SHOW_ONLY=showOnly;
  function wire(){
    var S=window.ISL_SECTIONS||[];
    S.forEach(function(x){
      if(x.k==="ruqya"){ x.ready=true; x.go=function(){ var m=box("islSec-ruqya"); if(m){ m.hidden=false; ensureBack(m); loadRuqyah(); m.scrollIntoView({block:"start"}); } }; }
      if(x.k==="doaa"){ x.ready=true; x.go=function(){ var m=box("islSec-doaa"); if(m){ m.hidden=false; ensureBack(m); loadDuas(); m.scrollIntoView({block:"start"}); } }; }
    });
    var row=box("islSectionsRow");
    if(row){ row.innerHTML=""; S.forEach(function(x){
      var b=el("button","go"+(x.ready?"":" alt"),x.label+(x.ready?"":" — قريبًا")); b.type="button";
      b.setAttribute("data-isl",x.k);
      if(!x.ready){ b.disabled=true; b.style.opacity=".55"; } else b.onclick=function(){ showOnly(x.k); selectIsl(x.k); if(x.go) x.go(); var _qp=document.getElementById("panel-quran"); var _v=_qp&&getComputedStyle(_qp).display!=="none"&&_qp.getBoundingClientRect().height>0; if(x.k==="quran"){ try{ var _r=document.getElementById("islQuranRow"); if(_r){ _r.hidden=false; var _ms=document.getElementById("islSecMounts"); if(_ms) Array.prototype.forEach.call(_ms.children,function(n){ n.hidden=true; }); } }catch(e){} } };
      row.appendChild(b);
    });
    /* 2026-12-29: قسم إسلامي كان بيبني نفس الأزرار مرتين (islamic.js + هنا) فبيطلع زرّين «الأذكار» واحد منهم ميت */
    try{ var _all=Array.prototype.slice.call(row.querySelectorAll("button[data-isl]")), _keep={}; _all.forEach(function(bb){ var kk=bb.getAttribute("data-isl"); _keep[kk]=bb; }); _all.forEach(function(bb){ if(_keep[bb.getAttribute("data-isl")]!==bb) bb.parentNode.removeChild(bb); }); }catch(e){}
    selectIsl(window.__islSel||"quran"); }
  }
  function selectIsl(k){
    window.__islSel=k;
    /* الإخفاء بتاع قايمة السور القديمة للقرآن بس — أي اختيار تاني بترجّع الفلاتر والشيبس والجسم */
    try{
      if(k!=="quran"){
        ["islChips","islMeta","islBody"].forEach(function(id){ var n=document.getElementById(id); if(n) n.style.display=""; });
        var _p=document.getElementById("panel-islamic");
        var _f=_p&&_p.querySelector(".filters");
        if(_f) _f.style.display="";
      }
    }catch(e){}
    var row=document.getElementById("islSectionsRow");
    if(row) Array.prototype.forEach.call(row.querySelectorAll("button"),function(e){ e.classList.toggle("on", e.getAttribute("data-isl")===k); });
    if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW(k);
  }
  window.AQ_ISL_SELECT=selectIsl;
  function bindQ(){ var q=box("duaQ"); if(q&&!q._w){ q._w=1; q.addEventListener("input",function(){ window.AQ_DUAS_SETQ(this.value); }); } }
  var _w0=wire; wire=function(){ _w0(); bindQ(); };
  window.AQ_ISL_WIRE=wire;
  /* ترتيب قسم إسلامي: الأقسام ← التعريف ← محتوى القسم ← الأذان ← سلسلة زاد */
  function orderPanel(){
    var p=document.getElementById("panel-islamic"); if(!p) return;
    try{
      var vis = getComputedStyle(p).display!=="none" && p.getBoundingClientRect().height>0;
      /* إعادة الدخول للقسم = نرجع لشجرة الأقسام، مش نلاقي القسم اللي كان مفتوح */
      if(vis && !window.__islWasVis){ backToTree(); }
      window.__islWasVis = vis;
      document.body.classList.toggle("aq-isl-open", vis);
      var qp=document.getElementById("panel-quran");
      var qvis = !!qp && getComputedStyle(qp).display!=="none" && qp.getBoundingClientRect().height>0;
      document.body.classList.toggle("aq-quran-open", qvis);
    }catch(e){}
    var sec=document.getElementById("islSections");
    var zad=document.getElementById("zadBlock");
    var chips=document.getElementById("islChips");
    var meta=document.getElementById("islMeta");
    var body=document.getElementById("islBody");
    var qr=document.getElementById("quranReader");
    var mounts=document.getElementById("islSecMounts");
    var filters=p.querySelector(":scope > .filters");
    var adwrap=document.getElementById("adWrap");
    if(!sec||!zad) return;
    var content=document.getElementById("islContent");
    if(!content){ content=document.createElement("div"); content.id="islContent"; }
    /* قارئ القرآن مش بيتنقل جوه «إسلامي» — مكانه تاب «القرآن» */
    [filters,chips,meta,body,mounts,adwrap].forEach(function(n){ if(n && n.parentElement!==content) content.appendChild(n); });
    /* القرآن في القسم = القارئ بـ٤ تبويبات (مسموع/مقروء/تحفيظ/خطط) — قايمة السور القديمة بتتشال من الشوف */
    if(qr && !document.getElementById("panel-quran") && (window.__islSel||"quran")==="quran"){
      if(content.firstChild!==qr) content.insertBefore(qr, content.firstChild);
      var oldF=filters||content.querySelector(":scope > .filters");
      [oldF,chips,meta,body].forEach(function(n){ if(n) n.style.display="none"; });
      if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW(window.__islSel||"quran");
    }
    /* 2026-12-29: بطّلنا ننقل zadBlock جوه #islSec-zad — كان بيختفي (الماونت مخفي)
       والتلات لينكات بتاعة أحمد مكانت بتظهر. مكانه النهائي في المصدر، مفيش نقل = مفيش إزاحة. */
    var am=document.getElementById("islSec-adhkar");
    if(am && adwrap && adwrap.parentElement!==am) am.appendChild(adwrap);
    [sec,content].forEach(function(n){ if(n) p.appendChild(n); });
  }
  /* الترتيب الجديد مقفول لحد ما محتوى القرآن (٤ تبويبات) يوصل — يتفتح بـ window.AQ_ISL_ORDER_ON */
  /* الترتيب بيتشغّل عند فتح البانل وعند تغيير الاختيار بس — مش كل ٥٠٠ms لـ٢٠ ثانية */
  function islOrderOnce(){ try{ orderPanel(); }catch(e){} }
  window.AQ_ISL_ORDER_ONCE=islOrderOnce;
  (function(){
    var p=document.getElementById("panel-islamic");
    if(p && window.MutationObserver){
      try{
        var _lastVis=false;
        new MutationObserver(function(){
          var vis=getComputedStyle(p).display!=="none" && p.getBoundingClientRect().height>0;
          if(vis && !_lastVis) islOrderOnce();
          _lastVis=vis;
        }).observe(p,{attributes:true,attributeFilter:["style","class"]});
      }catch(e){}
    }
    document.addEventListener("click",function(e){
      var t=e.target;
      while(t && t!==document){
        if(t.id==="islSectionsRow" || t.id==="islChips"){ setTimeout(islOrderOnce,80); break; }
        t=t.parentElement;
      }
    },true);
    /* 2026-12-29: الترتيب كان بيتعمل على 400ms بعد أول رسم = إزاحة 0.66. بنعمله دلوقتي فورًا
       (السكربتات deferred فالـDOM جاهز) — والنداءات المتأخرة بتبقى no-op لأن الدالة idempotent. */
    islOrderOnce();
    setTimeout(islOrderOnce,400);
    setTimeout(islOrderOnce,1600);
  })();
  window.AQ_ISL_ORDER=orderPanel;
  function safeWire(){ try{ wire(); }catch(e){ try{ console.warn("isl wire",e&&e.message); }catch(_){} } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",safeWire); else safeWire();
  setTimeout(safeWire,400); setTimeout(safeWire,1500);
})();

;

/* ارتفاع الشريط الثابت كمتغير CSS — عشان مفيش حاجة تتدفن تحته */
(function(){
  function setB(){ try{ var b=document.getElementById("bottombar"); var h=b?Math.round(b.getBoundingClientRect().height):72; document.documentElement.style.setProperty("--bbh",(h||72)+"px"); }catch(e){} }
  function setH(){ try{ var h=document.querySelector("header.top"); var v=h?Math.round(h.getBoundingClientRect().height):52; document.documentElement.style.setProperty("--hdrh",(v||52)+"px"); }catch(e){} }
  function setAll(){ setB(); setH(); }
  setAll(); window.addEventListener("resize",setAll); window.addEventListener("orientationchange",setAll);
  setTimeout(setAll,600); setTimeout(setAll,1800); setTimeout(setAll,4000);
  /* تثبيت شريط الصلاة (وفيه الأذان والإذاعة) تحت الهيدر بعد السكرول — fixed مش sticky */
  var pinned=false, spacer=null;
  function pin(){
    var pb=document.getElementById("prayerBar"); if(!pb) return;
    var hd=document.querySelector("header.top"); var h=hd?Math.round(hd.getBoundingClientRect().height):52;
    var need=window.scrollY>h+4;
    if(need&&!pinned){
      var bh=pb.getBoundingClientRect().height;
      spacer=document.createElement("div"); spacer.id="pbSpacer"; spacer.style.height=bh+"px";
      pb.parentNode.insertBefore(spacer, pb);
      pb.style.position="fixed"; pb.style.top=h+"px"; pb.style.left="0"; pb.style.right="0"; pb.style.zIndex="129";
      pb.style.background="var(--bg)"; pb.style.borderBottom="1px solid var(--line)";
      pinned=true;
    } else if(need&&pinned){ pb.style.top=h+"px"; }
    else if(!need&&pinned){
      pb.style.position=""; pb.style.top=""; pb.style.left=""; pb.style.right=""; pb.style.zIndex=""; pb.style.background=""; pb.style.borderBottom="";
      if(spacer&&spacer.parentNode) spacer.parentNode.removeChild(spacer);
      spacer=null; pinned=false;
    }
  }
  window.addEventListener("scroll",function(){ try{ pin(); }catch(e){} },{passive:true});
  setTimeout(pin,900); setTimeout(pin,2200);
  setTimeout(setB,600); setTimeout(setB,1800); setTimeout(setB,4000);
})();

;

/* زرار «فيه نسخة جديدة» — بيقارن version.json بالبيلد اللي في الصفحة */
(function(){
  function cur(){ var e=document.getElementById('build'); var t=e?e.textContent.trim():''; var m=t.match(/(\d{4}-\d{2}-\d{2}-\d{4}-[0-9a-f]{6})/); return m?m[1]:''; }
  function show(nid){
    if(document.getElementById('aqUpd')) return;
    try{ if(localStorage.getItem('aqUpdHide')===nid) return; }catch(e){}
    var wrap=document.createElement('div'); wrap.id='aqUpdWrap';
    wrap.style.cssText='position:fixed;inset-inline:12px;bottom:76px;z-index:400;display:flex;gap:8px;align-items:stretch';
    var b=document.createElement('button'); b.id='aqUpd'; b.type='button';
    b.style.flex='1 1 auto';
    b.textContent='فيه نسخة جديدة — حدّث';
    b.style.cssText='position:static;flex:1 1 auto;min-height:44px;border:0;border-radius:14px;background:#0f766e;color:#fff;font-family:inherit;font-weight:900;font-size:14px;box-shadow:0 12px 28px -14px rgba(8,38,36,.65);cursor:pointer';
    b.onclick=function(){ location.href=location.pathname+'?v='+encodeURIComponent(nid)+location.hash; };
    var x=document.createElement('button'); x.type='button'; x.setAttribute('aria-label','اقفل');
    x.textContent='✕';
    x.style.cssText='flex:0 0 44px;min-height:44px;border:0;border-radius:14px;background:#0f766e;color:#fff;font-size:16px;font-weight:900';
    x.onclick=function(){ try{ localStorage.setItem('aqUpdHide',nid); }catch(e){} wrap.remove(); try{ document.body.style.paddingBottom=''; }catch(e){} };
    wrap.appendChild(b); wrap.appendChild(x);
    document.body.appendChild(wrap);
    /* 2026-12-29: البانر position:fixed — الـpadding كان بيزح الصفحة كلها ١٢٨px ويولّد CLS */

    setTimeout(function(){ try{ wrap.remove(); }catch(e){} }, 60000);
  }
  function check(){
    fetch('version.json?cb='+Date.now(),{cache:'no-store'}).then(function(r){ return r.json(); }).then(function(d){
      var c=cur();
      if(d&&d.build_id&&c&&d.build_id!==c){
        /* مفيش إعادة تحميل ذاتية — المستخدم مش لازم يخسر مكانه.
           التحديث بيظهر كإشعار، وبينفّذ بس لما يدوس عليه. */
        show(d.build_id);
      }
    }).catch(function(){});
  }
  setTimeout(check,1200); setInterval(check,120000);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) check(); });
})();

;

/* عنصر صوت واحد للموقع: أي تشغيل جديد بيوقف اللي قبله (قرآن/رقية/أذان/إذاعة/أذكار) */
/* الأزرار العائمة تختفي طول ما قسم إسلامي ظاهر (orderPanel مكانش بيشتغل على تايمر) */
(function(){
  function sync(){
    try{
      var p=document.getElementById('panel-islamic'); if(!p) return;
      var vis=getComputedStyle(p).display!=='none' && p.getBoundingClientRect().height>0;
      document.body.classList.toggle('aq-isl-open', vis);
      var qp=document.getElementById('panel-quran');
      var qvis=!!qp && getComputedStyle(qp).display!=='none' && qp.getBoundingClientRect().height>0;
      document.body.classList.toggle('aq-quran-open', qvis);
    }catch(e){}
  }
  setInterval(sync,500); document.addEventListener('visibilitychange',sync);
})();
window.AQ_AUDIO_STOP_ALL=function(keep){
  try{
    var els=document.querySelectorAll('audio');
    for(var i=0;i<els.length;i++){ var a=els[i]; if(a===keep) continue; try{ if(!a.paused) a.pause(); }catch(e){} }
  }catch(e){}
};
