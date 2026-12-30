/* ===== دليل الصيدليات — قسم جوه تاب الأدوية ===== */
(function(){
  var IDX=null, CUR=null, CC='EG', CACHE={}, SHOWN=60, Q='', A1='all', A2='all', H24=false, NEAR=null;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function has(v){return v!==null&&v!==undefined&&String(v).trim()!=='';}
  function isEn(){ return !!(window.__isEn&&window.__isEn()); }
  function T(a,e){ return isEn()?e:a; }
  function num(n){try{return Number(n).toLocaleString('ar-EG');}catch(e){return String(n);}}
  function recs(){ return (CUR&&CUR.records)||[]; }
  /* ٢٠٢٦-١٢-٣٠: ترتيب مدن الصيدليات كان localeCompare('ar') خام ⇒ كل الأسماء اللاتينية
     («10th District Nasr City» · «169 El Hegaz St.») بتطلع قبل العربي. مفتاح موحّد + العربي الأول. */
  function phNorm(x){
    return String(x==null?"":x)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"")
      .replace(/[\u0623\u0625\u0622\u0671]/g,"\u0627")
      .replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647")
      .replace(/[\u200e\u200f\u202a-\u202e]/g,"")
      .replace(/\s+/g," ").trim().toLowerCase();
  }
  function phIsAr(x){ return /[\u0600-\u06FF]/.test(String(x||"")); }
  function filtered(){
    var out=recs().filter(function(r){
      if(A1!=='all' && (r.admin1||'')!==A1) return false;
      if(A2!=='all' && phNorm(r.city||'')!==phNorm(A2)) return false;
      if(H24 && r.open_24h!==true) return false;
      if(Q){ var q=Q.toLowerCase(); var n=((r.name||'')+' '+(r.name_en||'')).toLowerCase(); if(n.indexOf(q)<0) return false; }
      return true;
    });
    if(NEAR){ out=out.filter(function(r){return has(r.lat)&&has(r.lng);}); out.sort(function(a,b){return dist(a)-dist(b);}); }
    else { out.sort(function(a,b){ return String(a.name||a.name_en||'').localeCompare(String(b.name||b.name_en||''),'ar'); }); }
    return out;
  }
  function dist(r){ if(!NEAR) return 0; var dLat=(r.lat-NEAR.lat)*111, dLng=(r.lng-NEAR.lng)*111*Math.cos(NEAR.lat*Math.PI/180); return Math.sqrt(dLat*dLat+dLng*dLng); }
  function card(r){
    var c=el('div','phc');
    c.appendChild(el('div','phn',r.name||'—'));
    var loc=[r.admin1,r.city].filter(has).join(' · ');
    if(loc) c.appendChild(el('div','phloc',loc));
    if(has(r.address)) c.appendChild(el('div','phaddr',r.address));
    var b=el('div','phb');
    if(has(r.phone)){ var a=document.createElement('a'); a.className='phbtn'; a.href='tel:'+String(r.phone).replace(/[^\d+]/g,''); a.textContent='☎ '+r.phone; b.appendChild(a); }
    else b.appendChild(el('span','phno',T('مفيش رقم متاح','No phone available')));
    if(r.open_24h===true) b.appendChild(el('span','phb2 ph24',T('٢٤ ساعة','24h')));
    else if(r.open_24h===false) b.appendChild(el('span','phb2',T('مواعيد معروفة','Hours known')));
    else b.appendChild(el('span','phb2',T('مواعيد مش معروفة','Hours unknown')));
    if(NEAR && has(r.lat)) b.appendChild(el('span','phb2','~'+dist(r).toFixed(1)+' كم'));
    c.appendChild(b);
    if(has(r.source_url)){ var s=document.createElement('a'); s.className='phsrc'; s.href=r.source_url; s.target='_blank'; s.rel='noopener nofollow';
      var _h=''; try{ _h=new URL(r.source_url).hostname.replace(/^www\./,''); }catch(e){ _h=''; }
      s.textContent=(window.__isEn&&window.__isEn()?'Source: ':'المصدر: ')+(_h||'OpenStreetMap'); c.appendChild(s); }
    return c;
  }
  function render(){
    var box=document.getElementById('phBody'); if(!box) return;
    box.innerHTML='';
    var note=document.getElementById('phNote');
    if(CUR && CUR.meta && note) note.textContent=CUR.meta.coverage_note||'';
    if(!CUR){ box.appendChild(el('div','phempty',T('بيتحمّل…','Loading…'))); return; }
    var rows=filtered();
    var cnt=document.getElementById('phCount');
    if(cnt){ var _ph=rows.filter(function(r){ return has(r.phone); }).length;
      cnt.textContent=isEn()?(num(rows.length)+' pharmacies · phone for '+num(_ph)):(num(rows.length)+' صيدلية · تليفون متاح لـ '+num(_ph)); }
    if(!rows.length){ box.appendChild(el('div','phempty',T('مفيش صيدليات مطابقة للفلاتر.','No pharmacies match these filters.'))); return; }
    var g=el('div','phlist');
    rows.slice(0,SHOWN).forEach(function(r){ g.appendChild(card(r)); });
    box.appendChild(g);
    if(rows.length>SHOWN){
      var m=el('button','phmore',isEn()?('Show '+num(Math.min(60,rows.length-SHOWN))+' more'):('شوف '+num(Math.min(60,rows.length-SHOWN))+' كمان'));
      m.type='button'; m.onclick=function(){ SHOWN+=60; render(); };
      box.appendChild(m);
    }
  }
  function buildFilters(){
    var sel=document.getElementById('phA1');
    if(sel){
      sel.innerHTML='';
      var o0=document.createElement('option'); o0.value='all'; o0.textContent=T('كل المحافظات','All governorates'); sel.appendChild(o0);
      var c=(IDX&&IDX.countries||[]).filter(function(x){return x.cc===CC;})[0]||{};
      var names=(c.admin1_names)||(CUR&&CUR.meta&&CUR.meta.admin1_names)||[];
      names.forEach(function(n){ var o=document.createElement('option'); o.value=n; o.textContent=n; sel.appendChild(o); });
      sel.value='all'; A1='all';
    }
    buildCities();
  }
  function buildCities(){
    var sel=document.getElementById('phA2');
    if(!sel) return;
    sel.innerHTML='';
    var o0=document.createElement('option'); o0.value='all'; o0.textContent=T('كل المدن','All cities'); sel.appendChild(o0);
    var seen={}, cities=[];
    recs().forEach(function(r){
      if(A1!=='all' && (r.admin1||'')!==A1) return;
      var c=String(r.city||'').trim(); if(!c) return;
      var k=phNorm(c); if(!k) return;
      if(seen[k]!==undefined){ if(!phIsAr(cities[seen[k]]) && phIsAr(c)) cities[seen[k]]=c; return; }
      seen[k]=cities.length; cities.push(c);
    });
    cities.sort(function(a,b){
      var aa=phIsAr(a), bb=phIsAr(b);
      if(aa!==bb) return aa?-1:1;                 /* العربي الأول، اللاتيني بعده */
      return phNorm(a).localeCompare(phNorm(b),'ar');
    });
    cities.forEach(function(c){ var o=document.createElement('option'); o.value=c; o.textContent=c; sel.appendChild(o); });
    sel.value='all'; A2='all';
  }
  function loadCountry(cc){
    CC=cc; SHOWN=60; NEAR=null;
    var box=document.getElementById('phBody');
    if(CACHE[cc]){ CUR=CACHE[cc]; buildFilters(); render(); return; }
    CUR=null; if(box){ box.innerHTML=''; box.appendChild(el('div','phempty',T('بيتحمّل…','Loading…'))); }
    var c=(IDX.countries||[]).filter(function(x){return x.cc===cc;})[0];
    var file=(c&&c.file)||('pharmacies_'+cc.toLowerCase()+'.json');
    fetch('pharm/'+file+'?v='+(window.BUILD||'')).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ CACHE[cc]=j; CUR=j; buildFilters(); render(); })
      .catch(function(){ if(box){ box.innerHTML=''; box.appendChild(el('div','phempty',T('البيانات مش راضية تنزل. جرّب تاني.','Data did not load. Try again.'))); } });
  }
  function msg(t){ var m=document.getElementById('phNearMsg'); if(m){ m.textContent=t||''; m.hidden=!t; } }
  function near(){
    if(!navigator.geolocation){ msg(T('المتصفح مش بيدعم تحديد الموقع — اختار المحافظة من الفلتر.','This browser has no location support — pick a governorate from the filter.')); return; }
    msg(T('بنجيب موقعك…','Getting your location…'));
    navigator.geolocation.getCurrentPosition(function(p){
      NEAR={lat:p.coords.latitude,lng:p.coords.longitude}; SHOWN=60;
      msg(T('مرتب بالأقرب لموقعك — '+num(recs().filter(function(r){return has(r.lat)&&has(r.lng);}).length)+' صيدلية عندها إحداثيات في الدولة دي.','Sorted by distance from you — '+num(recs().filter(function(r){return has(r.lat)&&has(r.lng);}).length)+' pharmacies with coordinates in this country.'));
      render();
    },function(err){
      NEAR=null;
      msg(err&&err.code===1 ? T('مرفوض الوصول لموقعك — اختار المحافظة من الفلتر بدل كده.','Location access denied — pick a governorate from the filter instead.') : T('مش قادر أحدد موقعك دلوقتي — اختار المحافظة من الفلتر.','Could not get your location right now — pick a governorate from the filter.'));
    },{maximumAge:60000,timeout:8000});
  }
  function show(on){
    var sec=document.getElementById('phSec'); if(!sec) return;
    sec.hidden=!on;
    ['medBody','whSec','ofSec'].forEach(function(id){ var e=document.getElementById(id); if(e) e.hidden=on; });
    var fil=document.querySelector('#panel-med .filters'); if(fil) fil.hidden=on;
    var btns=document.querySelectorAll('#medSubnav button');
    Array.prototype.forEach.call(btns,function(b){ b.classList.toggle('on',(b.getAttribute('data-med')==='ph')===on); });
    if(on) init();
  }
  var started=false;
  function init(){
    if(started) return; started=true;
    fetch('pharm/index.json?v='+(window.BUILD||'')).then(function(r){ if(!r.ok) throw new Error('x'); return r.json(); })
      .then(function(j){
        IDX=j;
        var sel=document.getElementById('phCC');
        if(sel){ sel.innerHTML='';
          (j.countries||[]).forEach(function(c){ var o=document.createElement('option'); o.value=c.cc; o.textContent=((window.__isEn&&window.__isEn())?(c.country_en||c.cc):(c.country_ar||c.cc))+' ('+num(c.records)+')'; sel.appendChild(o); });
          sel.value='EG';
          sel.addEventListener('change',function(){ loadCountry(sel.value); });
        }
        loadCountry('EG');
      }).catch(function(){ var b=document.getElementById('phBody'); if(b){ b.innerHTML=''; b.appendChild(el('div','phempty',T('البيانات مش راضية تنزل. جرّب تاني.','Data did not load. Try again.'))); } });
    var q=document.getElementById('phQ');
    if(q) q.addEventListener('input',function(){ Q=q.value.trim(); SHOWN=60; render(); });
    var a=document.getElementById('phA1'); if(a) a.addEventListener('change',function(){ A1=a.value; A2='all'; SHOWN=60; buildCities(); render(); });
    var a2=document.getElementById('phA2'); if(a2) a2.addEventListener('change',function(){ A2=a2.value; SHOWN=60; render(); });
    var h=document.getElementById('ph24'); if(h) h.addEventListener('change',function(){ H24=h.checked; SHOWN=60; render(); });
    var nb=document.getElementById('phNear'); if(nb){ nb.textContent=T('📍 أقرب صيدلية','📍 Nearest pharmacy'); nb.addEventListener('click',near); }
    try{ window.addEventListener('aq-lang',function(){ var b2=document.getElementById('phNear'); if(b2) b2.textContent=T('📍 أقرب صيدلية','📍 Nearest pharmacy'); }); }catch(e){}
  }
  window.__phShow=show;
  function boot(){
    var nav=document.getElementById('medSubnav'); if(!nav||nav.__pb) return; nav.__pb=1;
    nav.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('button'):null; if(!b) return;
      var k=b.getAttribute('data-med');
      if(k==='ph') show(true);
      else { var s=document.getElementById('phSec'); if(s) s.hidden=true; }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
