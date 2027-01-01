/* قسم التبرعات — عرض جهات موثقة وغير موثقة. مفيش أي دفع من الموقع. */
/* 2026-12-30: كل تاريخ على الموقع بالسنة — تواريخ التحقق بتتطبع «٣٠ ديسمبر ٢٠٢٦» مش 2026-12-30 */
var _DN_M=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function _dnDate(s){ try{ var p=String(s||'').split('-'); if(p.length<3) return String(s||'');
  var d=parseInt(p[2],10), m=parseInt(p[1],10)-1, y=p[0];
  if(isNaN(d)||isNaN(m)) return String(s);
  return d+' '+(_DN_M[m]||p[1])+' '+y; }catch(e){ return String(s||''); } }
(function(){
  var root=document.getElementById('panel-donations'); if(!root) return;
  var DATA=null, SHOWN=60, SEC='all', F={co:'all',type:'all',gov:'all',m:'all',cur:'all',cz:'all'}, LOADED=false;
  function isEn(){ return !!(window.__isEn&&window.__isEn()); }
  var TYPE_EN={'جمعية خيرية':'Charity','مؤسسة خيرية':'Charity foundation','دار أيتام':'Orphanage','جمعية تنموية':'Development association','جمعية شرعية':'Sharia association','منصة وطنية':'National platform','مؤسسة':'Foundation','جمعية':'Association','هيئة':'Authority','مبادرة':'Initiative','وقف':'Endowment','الهلال الأحمر':'Red Crescent','الاتحاد':'Union','مؤسسة تنموية':'Development foundation'};
  function T(a,e){ return isEn()?e:a; }
  /* اسم الدولة من كود ISO، مش من النص العربي: عربي في AR وإنجليزي في EN */
  var CO_CC={};
  var COUNTRY_AR={SA:'السعودية',BH:'البحرين',EG:'مصر',KW:'الكويت',OM:'عُمان',AE:'الإمارات',JO:'الأردن',YE:'اليمن',QA:'قطر',LY:'ليبيا',PS:'فلسطين',SY:'سوريا',MA:'المغرب',LB:'لبنان',SD:'السودان',MR:'موريتانيا',IQ:'العراق',TN:'تونس',DZ:'الجزائر',SO:'الصومال',KM:'جزر القمر',DJ:'جيبوتي'};
  var COUNTRY_EN={SA:'Saudi Arabia',BH:'Bahrain',EG:'Egypt',KW:'Kuwait',OM:'Oman',AE:'UAE',JO:'Jordan',YE:'Yemen',QA:'Qatar',LY:'Libya',PS:'Palestine',SY:'Syria',MA:'Morocco',LB:'Lebanon',SD:'Sudan',MR:'Mauritania',IQ:'Iraq',TN:'Tunisia',DZ:'Algeria',SO:'Somalia',KM:'Comoros',DJ:'Djibouti'};
  function countryLabel(co){
    var cc=CO_CC[co]||'';
    if(!cc) return co;
    return isEn() ? (COUNTRY_EN[cc]||co) : (COUNTRY_AR[cc]||co);
  }
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function cnt(n){ var s=el('span','cnt'); s.setAttribute('dir','ltr'); s.textContent=String(n); return s; }
  function copy(v,btn){
    var done=function(){ var old=btn.textContent; btn.textContent=T('اتنسخ ✓','Copied ✓'); setTimeout(function(){ btn.textContent=old; },1400); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(String(v)).then(done,done); }
    else { try{ var ta=document.createElement('textarea'); ta.value=String(v); document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }catch(e){} }
  }
  function inSec(e){ return SEC==='all'||e.cat===SEC; }
  function pass(e,skip){
    if(!inSec(e)) return false;
    if(skip!=='co'&&F.co!=='all'&&(e.co||'مصر')!==F.co) return false;
    if(skip!=='type'&&F.type!=='all'&&e.type!==F.type) return false;
    if(skip!=='gov'&&F.gov!=='all'){ var ok=false; (e.br||[]).forEach(function(b){ if((b.g||'')===F.gov) ok=true; }); if(!ok) return false; }
    if(skip!=='m'&&F.m!=='all'){ var ok2=false; (e.m||[]).forEach(function(m){ if((m.t||'')===F.m) ok2=true; }); if(!ok2) return false; }
    if(skip!=='cur'&&F.cur!=='all'&&(e.cur||'')!==F.cur) return false;
    if(skip!=='cz'&&F.cz!=='all'){ var ok3=false; (e.cz||[]).forEach(function(c){ if(c===F.cz) ok3=true; }); if(!ok3) return false; }
    return true;
  }
  function cascCounts(){
    var o={co:{},type:{},gov:{},m:{},cur:{},cz:{}};
    DATA.entities.filter(inSec).forEach(function(e){
      if(pass(e,'co')){ var c=e.co||'مصر'; o.co[c]=(o.co[c]||0)+1; }
      if(pass(e,'type')&&e.type) o.type[e.type]=(o.type[e.type]||0)+1;
      if(pass(e,'gov')) (e.br||[]).forEach(function(b){ if(b.g) o.gov[b.g]=(o.gov[b.g]||0)+1; });
      if(pass(e,'m')) (e.m||[]).forEach(function(m){ if(m.t) o.m[m.t]=(o.m[m.t]||0)+1; });
      if(pass(e,'cur')&&e.cur) o.cur[e.cur]=(o.cur[e.cur]||0)+1;
      if(pass(e,'cz')) (e.cz||[]).forEach(function(c){ o.cz[c]=(o.cz[c]||0)+1; });
    });
    return o;
  }
  function setIntro(){
    var el=document.getElementById('dnIntro'); if(!el) return;
    /* 2026-12-30: الهيدر بيعدّ حقل don من الداتا نفسها — مفيش رقم مكتوب بالإيد.
       لو المولّد ضاف قيمة خامسة بكرة، بتظهر لوحدها. */
    var cnt={}, order=['link','site','hq','need','branch'];
    var L={link:['لينك تبرع مباشر','direct donation link'],site:['زيارة موقع الجهة','organisation site'],hq:['التبرع عبر مقر الجمعية','donate at premises'],need:['محتاجة تأكيد','needs confirmation'],branch:['فرع تابع لجهة','branch of an organisation']};
    try{ (DATA.entities||[]).forEach(function(e){ var d=donOf(e); cnt[d]=(cnt[d]||0)+1; }); }catch(x){}
    var keys=order.filter(function(k){return cnt[k];}).concat(Object.keys(cnt).filter(function(k){return order.indexOf(k)<0;}));
    var tot=keys.reduce(function(a,k){return a+cnt[k];},0);
    var en=isEn();
    function _n(v){ try{ return Number(v||0).toLocaleString(en?'en-US':'ar-EG'); }catch(x){ return String(v); } }
    var parts=keys.map(function(k){ return _n(cnt[k])+' '+(en?((L[k]&&L[k][1])||k):((L[k]&&L[k][0])||k)); });
    el.innerHTML = (en
      ? 'Charities with official donation channels. <b>No payment happens on this site</b> — every button leads to the organisation\'s own channel.'
      : 'جهات خيرية بطرق التبرع الرسمية. <b>مفيش أي دفع من الموقع</b> — كل زرار بيودّي على قناة الجهة نفسها.')
      + (keys.length? ('<div class="dnsum" style="margin-top:6px;font-size:.82rem;font-weight:700">'+parts.join(' · ')+' = '+_n(tot)+'</div>') : '');
  }
  /* 2026-12-30: don هو المصدر الوحيد للحالة — لو مش موجود نستنتجه من نفس القواعد */
  function donOf(e){
    /* ٢٠٢٧-٠١-٠١ (الأب): الفروع (١٧٢) كانت بتتحسب «لينك» فالسطر يقول ٤١٠ بدل ٢٣٨ — بقت نوع لوحده */
    if(e.don==='branch') return 'branch';
    if(e.don==='link'||e.don==='site'||e.don==='hq'||e.don==='need') return e.don;
    if(e.need) return 'need';
    if(e.nor) return 'hq';
    return e.url?'link':'hq';
  }
  function card(e){
    if(e.verified===false) e.v=false;
    var c=el('article','card dnc'+(e.v?'':' unv'));
    var h=el('div','dnh');
    h.appendChild(el('b',null,e.name||''));
    /* 2026-12-31 (الأب): صفوف الفروع (١٧٢) لازم تعرض الجهة الأم. */
    try{
      if(e.parent_name && String(e.parent_name).trim() && String(e.parent_name).trim()!==String(e.name||'').trim()){
        h.appendChild(el('span','dntype',T('فرع من: ','Branch of: ')+(e.parent_short||e.parent_name)));
      }
    }catch(err){}
    if(e.type) h.appendChild(el('span','dntype',e.type));
    if(e.co) h.appendChild(el('span','dntype',e.co));
    c.appendChild(h);
    /* 2026-12-30: الحالة كلها من حقل don (link/site/hq/need) اللي جاي من المولّد — مفيش شارة «متحققة» لوحدها */
    var _don=donOf(e);
    if(_don==='need') c.appendChild(el('div','dnneed',T('محتاجة تأكيد — متتبرعش من هنا','Needs confirmation — do not donate from here')));
    else if(_don==='hq') c.appendChild(el('div','dnnor',T('التبرع عبر مقر الجمعية','Donate at the organisation’s premises')));
    if(e.vchk && _don!=='need') c.appendChild(el('div','dnchk',T('آخر تحقق: ','Last verified: ')+_dnDate(e.vchk)));
    if(e.chk) c.appendChild(el('div','dnnote',T('آخر فحص للموقع: ','Last site check: ')+_dnDate(e.chk)+(e.ed?(' · '+e.ed):'')));
    else if(e.dok===null) c.appendChild(el('div','dnnote',T('الموقع ما استجابش لآخر فحص — اتأكد بنفسك','Site did not respond on last check — verify yourself')));
    if(e.dwm){ c.appendChild(el('div','dnwarn',T('⚠ دومين مش بتاعها: '+e.dwm+' — متستخدمهوش','⚠ Not their domain: '+e.dwm+' — do not use'))); }
    if((e.m||[]).length){
      var wrap=el('div','dnm');
      e.m.forEach(function(m){
        var row=el('div','dnmrow');
        row.appendChild(el('span','dnmt',m.t||''));
        row.appendChild(el('span','dnmv',String(m.v||'')));
        /* 2026-12-30: أكواد داخلية (no_online_route) كانت بتتطبع للزائر — بتتحول لعربي أو تتخفي */
        var _STM={no_online_route:['مفيش قناة أونلاين','no online channel'],published:['منشور','published'],unverified:['غير متحقق','unverified']};
        var _stt=m.st?(_STM[m.st]||null):null;
        if(_stt){ var st=el('span','dnst',T(_stt[0],_stt[1])); row.appendChild(st); }
        if(m.bank||m.pr){ var sub=el('div','dnsub',[m.bank,m.pr,m.cur].filter(Boolean).join(' · ')); row.appendChild(sub); }
        var b=el('button','dncopy',T('نسخ','Copy')); b.type='button';
        b.setAttribute('aria-label',T('انسخ ','Copy ')+(m.t||''));
        b.onclick=function(){ copy(m.v,b); };
        row.appendChild(b);
        wrap.appendChild(row);
      });
      c.appendChild(wrap);
    }
    if((e.br||[]).length){
      var bs=el('div','dnbr');
      if(e.br_label) bs.appendChild(el('div','dnbrh',T(e.br_label,e.br_label_en||e.br_label)));
      e.br.slice(0,6).forEach(function(b){
        var _c=(b.c && b.g && String(b.c)===String(b.g))?null:b.c;
        var line=[b.g,_c,b.a].filter(Boolean).join(' · ');
        var r=el('div','dnbrr');
        r.appendChild(el('span',null,line));
        if(b.p){ var pb=el('button','dncopy','📞 '+b.p); pb.type='button'; pb.onclick=function(){ copy(b.p,pb); }; r.appendChild(pb); }
        /* 2026-12-30: زرار للفرع بس لو عنده لينك (u) — ٥٥٥ فرع، واحد بس عنده */
        if(b.u){ var bl=el('a','dnbrl',T('صفحة الفرع ↗','Branch page ↗')); bl.href=b.u; bl.target='_blank'; bl.rel='noopener nofollow'; r.appendChild(bl); }
        bs.appendChild(r);
      });
      /* ٢٠٢٦-١٢-٣١: جهة don=hq عندها فروع معروضة ⇒ سطر عن شغلنا إحنا، مش عن الجهة:
         «الفروع المعروضة هي اللي اتأكدنا منها — والباقي مش منشور رسميًا».
         لو الداتا جابت br_note بنستخدمه زي ما هو. جهة ملهاش فروع = مفيش سطر خالص. */
      var _brn=e.br_note;
      if(!_brn && e.don==='hq' && (e.br||[]).length) _brn='الفروع المعروضة هي اللي اتأكدنا منها — والباقي مش منشور رسميًا';
      if(_brn) bs.appendChild(el('div','dnbrnote',T(_brn,(e.br_note_en||_brn))));
      c.appendChild(bs);
    }
    if((e.cs||[]).length){
      /* حالات جهة واحدة (مثلاً islah): عنوان · مبلغ · لينك — من غير أي «جديد» ومن غير تاريخ نشر.
         التاريخ الوحيد اللي عندنا هو chk = يوم الفحص، فبيتكتب «اتفحص في». */
      var csb=el('div','dncs');
      csb.appendChild(el('div','dncsh',T('حالات ('+e.cs.length+')','Cases ('+e.cs.length+')')));
      var _tot=0;
      e.cs.forEach(function(cc){
        _tot += (+cc.a||0);
        var r=el('div','dncsr');
        r.style.display='grid'; r.style.gridTemplateColumns='minmax(0,1fr) auto'; r.style.gap='6px';
        r.style.alignItems='start'; r.style.padding='6px 0'; r.style.borderTop='1px solid rgba(255,255,255,.08)';
        var t=el('div','dncst',cc.t||''); t.style.minWidth='0'; t.style.overflowWrap='anywhere';
        r.appendChild(t);
        r.appendChild(el('div','dncsa',cc.at||(cc.a?String(cc.a):'')));
        if(cc.u){ var ca=el('a','dncsu',T('التفاصيل ↗','Details ↗')); ca.href=cc.u; ca.target='_blank'; ca.rel='noopener nofollow';
          ca.style.gridColumn='1 / -1'; ca.style.fontSize='12px'; r.appendChild(ca); }
        if(cc.chk){ var cd=el('div','dncsd',T('اتفحص في ','Checked ')+cc.chk);
          cd.style.gridColumn='1 / -1'; cd.style.fontSize='11px'; cd.style.opacity='.7'; r.appendChild(cd); }
        csb.appendChild(r);
      });
      var tt=el('div','dncstot',T('الإجمالي ','Total ')+_tot.toLocaleString('en-US'));
      tt.style.paddingTop='8px'; tt.style.fontWeight='700';
      csb.appendChild(tt);
      c.appendChild(csb);
    }
    var _bad=(DATA&&DATA.meta&&DATA.meta.dw_domains)||[];
    var _uok=function(u){ try{ var h=String(u||'').toLowerCase().replace(/^https?:\/\//,'').split('/')[0].split(':')[0];
      return !_bad.some(function(d){ return h===d || h.slice(-(d.length+1))==='.'+d; }); }catch(x){ return true; } };
    /* 2026-12-30: الزرار بيتبع don مش مجرد وجود url:
       link ⇒ زرار «تبرع» · site ⇒ «زيارة موقع الجهة» (مش تبرع) · hq/need ⇒ مفيش زرار خالص */
    if(e.url && _uok(e.url) && (_don==='link'||_don==='site')){
      var _lbl=(_don==='link')?T('تبرع ↗','Donate ↗'):(e.ns?T('صفحة الجهة الرسمية (IFRC)','Official society page (IFRC)'):T('زيارة موقع الجهة ↗','Visit organisation site ↗'));
      var a=el('a','dngo'+(_don==='link'?' dnlink':' dnsite')+(e.ns?' dnifrc':''),_lbl);
      a.href=e.url; a.target='_blank'; a.rel='noopener nofollow'; c.appendChild(a);
      if(_don==='site') c.appendChild(el('div','dnnor',T('التبرع عبر مقر الجمعية','Donate at the organisation’s premises')));
    }
    else if(e.url && _uok(e.url)){ c.appendChild(el('div','dndown', T('اللينك مش على نطاق الجهة — متستخدموش','Link is not on the organisation domain — do not use'))); }
    else if(_don!=='need' && _don!=='hq'){ c.appendChild(el('div','dnnor', T('التبرع عبر مقر الجمعية','Donate at the organisation’s premises'))); }
    if(e.dok===false){ c.appendChild(el('div','dndown', T('الموقع مش متاح','Site not available'))); }
    return c;
  }
  function render(){
    if(!DATA) return;
    var secs=[['all',T('الكل','All')],['sharia',T('الجمعية الشرعية','Sharia association')],['assoc',T('جمعيات ومؤسسات','Charities')],['orphans',T('دور أيتام','Orphanages')],['posts',T('بوستات موثقة','Verified posts')]];
    setIntro();
    var sb=document.getElementById('dnSecs'); if(sb){ sb.innerHTML='';
      /* ٢٠٢٧-٠١-٠١ (الأب): شيب القسم كان بيعد كل الجهات في القسم متجاهل باقي الفلاتر،
         فكان يقول «دور أيتام · ٣٤٢» والكليك بيرجّع ٤. بقى بيعد اللي الكليك بيرجّعه فعلًا. */
      var _secN={};
      (function(){ var _save=SEC; SEC='all';
        (DATA.entities||[]).forEach(function(e){ if(pass(e)){ var k=e.cat||''; _secN[k]=(_secN[k]||0)+1; _secN.all=(_secN.all||0)+1; } });
        SEC=_save; })();
      secs.forEach(function(s){
        var n=_secN[s[0]]||0;
        if(!n && s[0]!=='all') return;   /* قسم فاضي مايظهرش */
        var b=el('button','chip'+(SEC===s[0]?' active':'')); b.type='button';
        var sl=el('span','lbl',s[1]); b.appendChild(sl);
        b.appendChild(cnt(n));
        b.onclick=function(){ SEC=s[0]; SHOWN=60; render(); };
        sb.appendChild(b);
      });
    }
    var fb=document.getElementById('dnFilters'); if(fb){ fb.innerHTML='';
      var N=cascCounts();
      var anyOn=(F.co!=='all'||F.type!=='all'||F.gov!=='all'||F.m!=='all');
      function grp(title,obj,key){
        var keys=Object.keys(obj).filter(function(k){ return obj[k]>0 || F[key]===k; });
        if(!keys.length) return;
        var g=el('div','ccg'); g.appendChild(el('div','ccl',title));
        var row=el('div','ccr');
        var all=el('button','chip'+(F[key]==='all'?' active':'')); all.type='button';
        var al=el('span','lbl',T('الكل','All')); all.appendChild(al);
        /* ٢٠٢٦-١٢-٣١ (الأب): «الكل» = عدد الجهات اللي الكليك بيرجّعها فعلًا (باقي الفلاتر مطبقة)،
           مش مجموع الوسوم. المجال كان ١٤٠٦ والمحافظة ٤٢٠ والتوتال ٧٤٦. */
        var _allN=0;
        try{
          var _saved=F[key]; F[key]='all';
          _allN=DATA.entities.filter(pass).length;
          F[key]=_saved;
        }catch(e){ _allN=DATA.entities.length; }
        all.appendChild(cnt(_allN));
        all.onclick=function(){ F[key]='all'; SHOWN=60; render(); }; row.appendChild(all);
        keys.sort(function(a,b){ return obj[b]-obj[a]; }).forEach(function(k){
          var b=el('button','chip'+(F[key]===k?' active':'')); b.type='button';
          var _lt=(key==='co')?countryLabel(k):T(k,TYPE_EN[k]||k);
          var lb=el('span','lbl',_lt); lb.setAttribute('dir',isEn()?'ltr':'rtl'); b.appendChild(lb);
          b.appendChild(cnt(obj[k]));
          if(!obj[k]&&F[key]!==k){ b.disabled=true; b.style.opacity='.45'; }
          else b.onclick=function(){ F[key]=k; SHOWN=60; render(); };
          row.appendChild(b);
        });
        g.appendChild(row); fb.appendChild(g);
      }
      grp(T('الدولة','Country'),N.co,'co');
      grp(T('النوع','Type'),N.type,'type');
      grp(T('المحافظة','Governorate'),N.gov,'gov');
      grp(T('المجال','Cause'),N.cz,'cz');
      grp(T('طريقة التبرع','Donation method'),N.m,'m');
      grp(T('العملة','Currency'),N.cur,'cur');
      var clr=document.getElementById('dnClear');
      if(clr){ clr.hidden=!anyOn; clr.onclick=function(){ F={co:'all',type:'all',gov:'all',m:'all'}; SHOWN=60; render(); }; }
    }
    var body=document.getElementById('dnBody'); if(!body) return;
    body.innerHTML='';
    var list=DATA.entities.filter(pass);
    var meta=document.getElementById('dnMeta');
    var shown=Math.min(SHOWN,list.length);
    if(meta){
      var tot=DATA.entities.length;
      meta.textContent = isEn()
        ? ('Showing '+shown+' of '+list.length+(list.length!==tot?(' (total '+tot+')'):' organisations'))
        : ('بيظهر '+shown+' من '+list.length+(list.length!==tot?(' (إجمالي '+tot+')'):' جهة'));
    }
    if(!list.length){ body.appendChild(el('div','empty',T('مفيش جهات مطابقة للفلاتر دي','No organisations match these filters'))); return; }
    var t0=(window.performance&&performance.now)?performance.now():Date.now();
    for(var i=0;i<shown;i++) body.appendChild(card(list[i]));
    var t1=(window.performance&&performance.now)?performance.now():Date.now();
    window.__dnLastMs=Math.round(t1-t0);
    if(list.length>shown){
      var more=el('button','chip dmore',T('شوف ٦٠ كمان ('+String(shown)+' من '+String(list.length)+')','Show 60 more ('+String(shown)+' of '+String(list.length)+')'));
      more.type='button'; more.style.cssText='margin:12px auto;display:block;min-height:44px;font-weight:900';
      more.onclick=function(){ SHOWN+=60; render(); };
      body.appendChild(more);
    }
  }
  var LOADING=false;
  /* الملف الكامل ٨٨٠ كيلو — بنرسم أول صفحة من ملف صغير، والباقي بيوصل في الخلفية */
  function loadFull(){
    var b=encodeURIComponent(document.documentElement.getAttribute('data-build')||'');
    return fetch('donations/donations.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ if(!j) throw 0;
        try{ var _dw=(j.meta&&j.meta.dw_domains)||[]; var _hid=0;
          /* 2026-12-31 (الأب): أي صف فيه merged_from = صف مدموج — ميتعرضش للزائر. */
          j.entities=(j.entities||[]).filter(function(e){ return !e.merged_from; });
          try{ j.entities.forEach(function(e){ if(e.cc&&e.co&&!CO_CC[e.co]) CO_CC[e.co]=e.cc; }); }catch(e){}
          window.__dnHidden=_hid; }catch(_x){}
        LOADING=false; DATA=j; LOADED=true; render();
        try{ var t=document.querySelector('.stile[data-skey="donations"] .scnt'); if(t) t.textContent=String(j.entities.length); }catch(e){} })
      .catch(function(){ LOADING=false; var h=document.getElementById('dnBody'); if(h) h.innerHTML='<div class="empty">'+(isEn()?'Donations data is loading…':'بيان\u0627\u062a التبرعات مش راضية تتحمّل — جرّب تحديث')+'</div>'; });
  }
  function load(){
    if(LOADED) return Promise.resolve();
    if(LOADING) return Promise.resolve();
    LOADING=true;
    var h0=document.getElementById('dnBody');
    if(h0 && !(h0.innerText||'').trim()) h0.innerHTML='<div class="empty">'+(isEn()?'Loading donations…':'بيتحمّل التبرعات…')+'</div>';
    var b=encodeURIComponent(document.documentElement.getAttribute('data-build')||'');
    return fetch('donations/first.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){
        if(!j || !j.entities || !j.entities.length){ LOADING=false; return loadFull(); }
        try{ j.entities=(j.entities||[]).filter(function(e){ return !e.merged_from; }); }catch(e){}
        DATA=j; LOADED=true; LOADING=false; render();
        try{ var tot=(j.meta&&j.meta.counts&&j.meta.counts.entities)||j.entities.length;
             var t=document.querySelector('.stile[data-skey="donations"] .scnt'); if(t) t.textContent=String(tot);
             try{ var nt=document.getElementById('n-donations'); if(nt && !(nt.textContent||'').trim()) nt.textContent=String(tot).replace(/[0-9]/g,function(x){return '٠١٢٣٤٥٦٧٨٩'[+x];}); }catch(e){} }catch(e){}
        fetch('donations/donations.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
          .then(function(fj){ if(fj && fj.entities && fj.entities.length){
                 /* 2026-12-31 (الأب): الملف الكامل فيه الصفوف المدموجة — تتشال هنا كمان، مش في الصفحة الأولى بس. */
                 fj.entities=fj.entities.filter(function(e){ return !e.merged_from; });
                 DATA=fj; render(); } }).catch(function(){});
      })
      .catch(function(){ LOADING=false; return loadFull(); });
  }
  document.querySelectorAll('.tab[data-tab="donations"]').forEach(function(t){ t.addEventListener('click',load); });
  window.addEventListener('aq-lang',function(){ if(LOADED) render(); });
  /* الحارس: السكربت بيتحمّل عند الضغط، فالـhash ممكن يتغيّر بعد تنفيذه — بنحاول لحد ٤ ثواني */
  (function dnBoot(t){
    t=t||0;
    var p=document.getElementById('panel-donations');
    var open=((location.hash||'').indexOf('donations')>=0) || (p && !p.hidden);
    if(open && !LOADED){ try{ load(); }catch(e){} if(!LOADED && t<10) setTimeout(function(){ dnBoot(t+1); },400); return; }
    if(!open && t<10) setTimeout(function(){ dnBoot(t+1); },400);
  })();
  window.__dnLoad=load;

  /* تايل «تبرعات» في شبكة كروت الرئيسية */
  (function(){
    var tries=0;
    var iv=setInterval(function(){
      tries++;
      var host=document.getElementById('swall');
      if(host && !host.querySelector('.stile[data-skey="donations"]')){
        var a=document.createElement('a');
        a.className='stile'; a.href='#donations'; a.setAttribute('data-skey','donations');
        a.setAttribute('aria-label',T('تبرعات','Donations'));
        a.style.cssText='background:#7c3aed';
        var grad=document.createElement('div'); grad.className='sgrad'; a.appendChild(grad);
        var inn=document.createElement('div'); inn.className='sin';
        var nm=document.createElement('div'); nm.className='snm'; nm.textContent=T('تبرعات','Donations');
        /* 2026-12-28: كان رقم ثابت (15) على البلاطة — بيتكتب من الداتا بعدين (سطور 207/222) */
        var cn=document.createElement('div'); cn.className='scnt';
        inn.appendChild(nm); inn.appendChild(cn); a.appendChild(inn);
        a.onclick=function(ev){ ev.preventDefault(); var t=document.querySelector('.tab[data-tab="donations"]'); if(t){ t.click(); try{ t.scrollIntoView({block:'nearest',inline:'center'}); }catch(e){} } };
        host.appendChild(a);
        /* البلاطة لازم تتكلم بنفس لغة الصفحة لما تتغيّر */
        try{
          window.addEventListener('aq-lang',function(){
            var tt=document.querySelector('.stile[data-skey="donations"]'); if(!tt) return;
            var l1=tt.querySelector('.snm'); if(l1) l1.textContent=T('تبرعات','Donations');
            tt.setAttribute('aria-label',T('تبرعات','Donations'));
          });
        }catch(e){}
      }
      else if(host){
        /* البلاطة موجودة: خلّي ليبلها متبع اللغة الحالية (اللغة بتتطبق بعد إنشاء البلاطة) */
        var ex=host.querySelector('.stile[data-skey="donations"]');
        if(ex){
          var want=T('تبرعات','Donations');
          var lab=ex.querySelector('.snm'); if(lab && lab.textContent!==want) lab.textContent=want;
          if(ex.getAttribute('aria-label')!==want) ex.setAttribute('aria-label',want);
        }
      }
      if(tries>60) clearInterval(iv);
    },300);
  })();
})();
