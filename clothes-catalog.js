/* قسم الملابس — كتالوج بفلاتر تدريجية (بيانات من clothes/catalog.json) */
(function(){
  var root=document.getElementById('panel-fashion'); if(!root) return;
  var DATA=null, LOADED=false, SHOWN=60, OFF=0, CAP=500;
  var FEED={on:false,index:null,files:[],next:0,per:1000,labels:{},deliv:{},wantAll:false,busy:false};
  var CATNORM={'ملابس':'clothes','clothes':'clothes','تيشيرت':'clothes','قميص':'clothes','بنطلون':'clothes','فستان':'clothes','جاكيت':'clothes','أحذية':'shoes','shoes':'shoes','شنط':'bags','bags':'bags','إكسسوارات':'accessories','accessories':'accessories'};
  function catNorm(c){ return CATNORM[String(c||'').trim()]||'other'; }
  /* 2026-12-29: كارت الملابس كان نص بس — صفر <img> في ٦٠ كارت. الصورة موجودة في الفيد (995 من ١٠٠٠).
     لو المتجر مالوش صورة: مستطيل رمادي، مش src فاضي. */
  /* 2026-12-30: الصور المحلية (images/… و img/…) بقت من aqar-assets عبر IMG_BASE — الريبو بيتخفّ */
  function ccAbs(u){
    u=String(u||'');
    if(!u) return u;
    if(/^https?:/i.test(u) || u.indexOf('//')===0 || u.indexOf('data:')===0) return u;
    if(/^(images|img|ofimg|logos)\//.test(u)) return String(window.IMG_BASE||'')+u;
    return u;
  }
  function ccThumb(card, src){
    if(src){
      src=ccAbs(src);
      var im=el('img','ccimg'); im.alt=''; im.loading='lazy'; im.decoding='async';
      im.width=160; im.height=110; im.referrerPolicy='no-referrer';
      im.onerror=function(){ try{ var ph=el('div','ccph',''); if(this.parentNode) this.parentNode.replaceChild(ph,this); }catch(e){} };
      im.src=src; card.appendChild(im);
    } else { card.appendChild(el('div','ccph','')); }
  }
  function norm(o){
    return {t:o.title||'', p:o.price, pb:o.was, d:(o.disc!=null?Math.round(Number(o.disc)):null),
      u:o.url, s:o.shop, sn:o.shopLabel||o.shop, b:String(o.brand||''), ba:o.brand_ar||'',
      g:o.gender||'unisex', c:catNorm(o.cat), z:(o.size?String(o.size).split(',').map(function(x){return x.trim();}).filter(Boolean):[]), im:(o.images&&o.images[0])||'', co:o.color||''};
  }
  /* 2026-12-31 (قرار الأب): كان بيجرّ الـ٣٢ ملف (≈٢٣ ميجا) ورا أول كارت — على الموبايل ده بيجمّد الصفحة.
     بقى: ملف واحد في المرة، وبيرسم بعد كل ملف، وبيكمّل بس لما المستخدم يطلب (سكرول لتحت/فلتر/شوف المزيد). */
  function loadMore(){
    if(!FEED.on || FEED.next>=FEED.files.length) return Promise.resolve(false);
    if(FEED.busy) return Promise.resolve(false);
    FEED.busy=true;
    return feedNext().then(function(ok){
      FEED.busy=false;
      if(!ok) return false;
      try{ if(LOADED){ render(); cards(); } }catch(e){}
      if(FEED.wantAll && FEED.next<FEED.files.length) return loadMore();
      return true;
    }, function(){ FEED.busy=false; return false; });
  }
  function wantAll(){ FEED.wantAll=true; return loadMore(); }
  function anyFilter(){ return ['g','c','b','s','sz','pr','d','dl','co'].some(function(k){ return F[k] && F[k]!=='all'; }); }
  function feedNext(){
    if(FEED.next>=FEED.files.length) return Promise.resolve(false);
    var f=FEED.files[FEED.next], b=encodeURIComponent(document.documentElement.getAttribute('data-build')||'');
    return fetch('clothes/feed/'+f.file+'?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ if(!j||!j.items) return false;
        j.items.forEach(function(it){ DATA.offers.push(norm(it)); if(it.shop&&it.shopLabel) FEED.labels[it.shop]=it.shopLabel; });
        FEED.next++;
        DATA.stores=Object.keys(FEED.labels).map(function(k){ return {k:k, ar:FEED.labels[k], en:FEED.labels[k], count:0, ok:false}; });
        return true; })
      .catch(function(){ return false; });
  }
  var F={g:'all',c:'all',b:'all',s:'all',sz:'all',pr:'all',d:'all',co:'all'};
  var PR=[['0-500',0,500],['500-1000',500,1000],['1000-2000',1000,2000],['2000-5000',2000,5000],['5000-',5000,1e12]];
  var DS=[10,20,30,40,50];
  var CO_EN={'أسود':'Black','أزرق':'Blue','بيج':'Beige','أخضر':'Green','رمادي':'Grey','أبيض':'White','بني':'Brown','أحمر':'Red','وردي':'Pink','بنفسجي':'Purple','كحلي':'Navy','برتقالي':'Orange','أصفر':'Yellow','ذهبي':'Gold','تركواز':'Turquoise','فضي':'Silver'};
  function coLabel(x){ return isEn()?(CO_EN[x]||x):x; }
  function isEn(){ return !!(window.__isEn&&window.__isEn()); }
  /* 2026-12-30: كل كارت ملابس لازم يقول آخر تحقق. المصدر clothes/feed/index.json (as_of). */
  var CC_M=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var CC_ME=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function ccAn(x){ return String(x).replace(/[0-9]/g,function(ch){ return '٠١٢٣٤٥٦٧٨٩'[+ch]; }); }
  function ccDate(iso){
    try{
      var p=String(iso||'').split('-'); var y=+p[0], m=+p[1], d=+p[2];
      if(!y||!m||!d||m>12) return '';
      return isEn() ? (d+' '+CC_ME[m-1]+' '+y) : (ccAn(d)+' '+CC_M[m-1]+' '+ccAn(y));
    }catch(e){ return ''; }
  }
  function T(a,e){ return isEn()?e:a; }
  function fmt(n){
    try{
      if(n==null||n==='') return '—';
      var x=Number(n); if(!isFinite(x)) return '—';
      if(isEn()) return x.toLocaleString('en-US');
      /* أرقام عربية صريحة: toLocaleString مش مضمونة تطلع هندية على كل المتصفحات */
      var parts=String(Math.round(x)).split('');
      var out='', c=0;
      for(var i=parts.length-1;i>=0;i--){ out=parts[i]+out; c++; if(c%3===0 && i>0) out='\u066C'+out; }
      return out;
    }catch(e){ return String(n); }
  }
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function readURL(){
    var q={}; location.search.replace(/^\?/,'').split('&').forEach(function(p){ if(!p) return; var kv=p.split('='); q[decodeURIComponent(kv[0])]=decodeURIComponent(kv[1]||''); });
    ['g','c','b','s','sz','pr','d'].forEach(function(k){ if(q[k]) F[k]=q[k]; });
  }
  function writeURL(){
    var parts=[];
    ['g','c','b','s','sz','pr','d'].forEach(function(k){ if(F[k]&&F[k]!=='all') parts.push(k+'='+encodeURIComponent(F[k])); });
    var qs=parts.length?('?'+parts.join('&')):'';
    try{ history.replaceState(null,'',location.pathname+qs+'#fashion'); }catch(e){}
  }
  function pass(o,skip){
    if(F.g!=='all'&&o.g!==F.g) return false;
    if(F.c!=='all'&&o.c!==F.c) return false;
    if(F.b!=='all'){ if(F.b==='none'){ if(o.b) return false; } else if(String(o.b||'')!==F.b) return false; }
    if(F.dl&&F.dl!=='all'){ var _d=(FEED.deliv[o.s]||{}).delivery||''; if(F.dl==='all_eg'){ if(_d!=='كل مصر') return false; } else if(F.dl==='cairo'){ if(_d!=='القاهرة والجيزة') return false; } else if(F.dl==='unv'){ if(_d==='كل مصر'||_d==='القاهرة والجيزة') return false; } }
    if(F.s!=='all'&&o.s!==F.s) return false;
    if(F.co&&F.co!=='all'){ if(F.co==='none'){ if(o.co) return false; } else if(String(o.co||'')!==F.co) return false; }
    if(skip!=='pr'&&F.pr!=='all'){ var r=PR.filter(function(x){return x[0]===F.pr;})[0]; if(r){ var p=Number(o.p); if(!(p>=r[1]&&p<r[2])) return false; } }
    if(skip!=='d'&&F.d!=='all'){ var dmin=Number(F.d); if(!(Number(o.d||0)>=dmin)) return false; }
    if(skip!=='sz'&&F.sz!=='all'){ var z=o.z||[]; if(F.sz==='none'){ if(z.length) return false; } else if(z.indexOf(F.sz)<0) return false; }
    return true;
  }
  function brandOf(id){ if(!DATA) return null; for(var i=0;i<DATA.brands.length;i++){ if(String(DATA.brands[i].id)===String(id)) return DATA.brands[i]; } return null; }
  function storeOf(k){ if(!DATA) return null; for(var i=0;i<DATA.stores.length;i++){ if(DATA.stores[i].k===k) return DATA.stores[i]; } return null; }
  function counts(){
    var out={g:{},c:{},b:{},s:{},pr:{},d:{},sz:{}};
    DATA.offers.forEach(function(o){
      if(pass(o,'g')) out.g[o.g]=(out.g[o.g]||0)+1;
      if(pass(o,'c')) out.c[o.c]=(out.c[o.c]||0)+1;
      if(pass(o,'b')) out.b[String(o.b||'')]=(out.b[String(o.b||'')]||0)+1;
      if(pass(o,'s')) out.s[o.s]=(out.s[o.s]||0)+1;
      if(pass(o,'pr')) PR.forEach(function(r){ var p=Number(o.p); if(p>=r[1]&&p<r[2]) out.pr[r[0]]=(out.pr[r[0]]||0)+1; });
      if(pass(o,'d')) DS.forEach(function(d){ if(Number(o.d||0)>=d) out.d[d]=(out.d[d]||0)+1; });
      if(pass(o,'sz')){ (o.z||[]).forEach(function(z){ out.sz[z]=(out.sz[z]||0)+1; }); }
    });
    return out;
  }
  function chip(label,n,on,cb){
    var b=el('button','chip'+(on?' active':''),label);
    b.type='button';
    /* الاسم والرقم في data-* — عشان أي معالجة لاحقة (تقسيم النص) متلمسهمش */
    try{ b.setAttribute('data-label',String(label)); if(n!=null) b.setAttribute('data-count',String(n)); }catch(e){}
    if(n!=null){ var sp=el('span','cnt',fmt(n)); b.appendChild(sp); }
    if(n===0&&!on){ b.disabled=true; b.style.opacity='.45'; }
    else b.onclick=cb;
    return b;
  }
  /* أعداد الشيبس: من إجماليات الفيد كله لو متاحة، وإلا من المحمّل */
  function TG(k){ if(FEED.on&&FEED.totals&&FEED.totals.g) return Number(FEED.totals.g[k]||0); return (countsCache().g[k]||0); }
  function TC(k){ if(FEED.on&&FEED.totals&&FEED.totals.c) return Number(FEED.totals.c[k]||0); return (countsCache().c[k]||0); }
  var __cc=null, __ccKey='';
  function countsCache(){ var key=String(F.g)+'|'+String(F.c)+'|'+String(F.b)+'|'+String(F.s)+'|'+String(F.sz)+'|'+String(F.pr)+'|'+String(F.d)+'|'+(DATA?DATA.offers.length:0);
    if(__cc && __ccKey===key) return __cc; __cc=counts(); __ccKey=key; return __cc; }
  /* المنتجات = (brand + عنوان) مميزين — نفس تعريف إجماليات الفيد */
  function prodKey(o){ return String(o.b||'')+'|'+String(o.t||'').replace(/\s+/g,' ').trim().toLowerCase(); }
  /* 2026-12-28: أول منتج كان بيبدأ بعد ١٬٢٤٥px فلاتر — بنطوي كل المجموعات ما عدا النوع/الفئة/المتجر */
  function group(host,title,items,extra){
    if(!items.length) return;
    var g=el('div','ccg'); g.appendChild(el('div','ccl',title));
    var row=el('div','ccr'); items.forEach(function(b){ row.appendChild(b); }); g.appendChild(row);
    if(extra && !window.__ccAll){ g.hidden=true; g.setAttribute('data-ccx','1'); }
    host.appendChild(g);
  }
  function render(){
    if(!DATA) return;
    var host=document.getElementById('ccFilters'); if(!host) return;
    host.innerHTML='';
    var N=countsCache();
    /* 2026-12-31: عدّاد الشيبة = نتيجة الفلتر. المتجر/اللون/السعر/الخصم أرقامهم كانت بتتحسب على
       اللي اتحمّل بس، والفلتر بيشتغل على الفيد كامل بعد wantAll → رقم بيتغيّر تحت إيد الزائر.
       بقى: الرقم يظهر بس لما كل ملفات الفيد تخلص تحميل (النوع/الفئة/المقاس من إجماليات الفيد، مش من هنا). */
    var _FULL=!(FEED.on&&FEED.next<FEED.files.length);
    group(host,T('النوع','Type'),[
      chip(T('الكل','All'),null,F.g==='all',function(){F.g='all';paint();}),
      chip(T('رجالي','Men'),TG('men'),F.g==='men',function(){F.g='men';paint();}),
      chip(T('نسائي','Women'),TG('women'),F.g==='women',function(){F.g='women';paint();}),
      chip(T('ولادي','Kids'),TG('kids'),F.g==='kids',function(){F.g='kids';paint();}),
      chip(T('يونيسكس','Unisex'),TG('unisex'),F.g==='unisex',function(){F.g='unisex';paint();})
    ]);
    /* ٢٠٢٦-١٢-٣١: فئة عددها صفر كانت بتتعرض («شنط · ٠») — تتشال. لو هي المختارة تفضل عشان الزائر يقدر يخرج منها. */
    var _catChips=[chip(T('الكل','All'),null,F.c==='all',function(){F.c='all';paint();})];
    /* ٢٠٢٦-١٢-٣١: الفئات من totals.c = {clothes 31011 · accessories 370 · shoes 117 · other 244}.
       «شنط» صفرها حقيقي (مش موجودة في الداتا) — و«أخرى» ٢٤٤ كانت **فئة مخفية** ملهاش شيب خالص.
       المجموع لازم يساوي إجمالي القسم ٣١٧٤٢. */
    [[T('ملابس','Clothes'),'clothes'],[T('أحذية','Shoes'),'shoes'],[T('شنط','Bags'),'bags'],[T('إكسسوارات','Accessories'),'accessories'],[T('أخرى','Other'),'other']].forEach(function(cc){
      var _n=TC(cc[1]);
      if((Number(_n)||0)<=0) return;   /* قاعدة الأب: صفر = تتشال، مفيش استثناء */
      _catChips.push(chip(cc[0],_n,F.c===cc[1],function(){F.c=cc[1];paint();}));
    });
    group(host,T('الفئة','Category'),_catChips);
    var bchips=[chip(T('الكل','All'),null,F.b==='all',function(){F.b='all';paint();})];
    if(FEED.on&&DATA.brandTotals&&DATA.brandTotals.without_brand){
      bchips.push(chip(T('من غير براند','No brand'),DATA.brandTotals.without_brand,F.b==='none',function(){F.b='none';paint();}));
    }
    /* براند بـid فاضي = دلو «من غير براند» — الشيب المخصص بيمثله، فمنعرضوش مرتين */
    var bs=DATA.brands.filter(function(b){ if(b.id==null||String(b.id).trim()==='') return false; return FEED.on ? (Number(b.count)||0)>0 : ((N.b[String(b.id)]||0)>0 || String(F.b)===String(b.id)); })
      .sort(function(a,b){ return (Number(b.count)||0)-(Number(a.count)||0); }).slice(0,45);
    bs.forEach(function(b){ bchips.push(chip(isEn()?(b.en||b.ar):(b.ar||b.en),FEED.on?(Number(b.count)||0):(N.b[String(b.id)]||0),String(F.b)===String(b.id),function(){F.b=String(b.id);paint();})); });
    group(host,T('البراند','Brand'),bchips,true);
    var _allSt=DATA.stores.filter(function(s){ return (N.s[s.k]||0)>0 || F.s===s.k; })
      .sort(function(a,b){ return (N.s[b.k]||0)-(N.s[a.k]||0); });
    /* 2026-12-28: ١٠ متاجر بس + «كل المتاجر» — المجموعة كانت ٣٩ شيب بتدفع أول منتج لتحت */
    var ss=window.__ccStoresAll?_allSt:_allSt.slice(0,10);
    var schips=[chip(T('الكل','All'),null,F.s==='all',function(){F.s='all';paint();})];
    ss.forEach(function(s){ schips.push(chip(isEn()?(s.en||s.ar):(s.ar||s.en),_FULL?(N.s[s.k]||0):null,F.s===s.k,function(){F.s=s.k;paint();})); });
    if(_allSt.length>ss.length){
      /* الشيب ده لازم يبقى في أول الصف — الصف `.ccr` ارتفاعه ثابت ١٣٢px وبيسكرول، فلو حطّيناه في الآخر بيقع تحت الشاشة */
      /* 2026-12-31: الرقم كان بيعدّ المتاجر اللي وصلت (٣٨ → ٤٥ في نفس الجلسة). بقى من فهرس الفيد النهائي */
      var _allStN=(FEED.on&&FEED.index&&FEED.index.shops&&FEED.index.shops.length)?FEED.index.shops.length:_allSt.length;
      schips.splice(1,0,chip(T('كل المتاجر','All stores')+' ('+_allStN+') ▾',null,false,function(){ window.__ccStoresAll=true; paint(); }));
    }
    group(host,T('المتجر','Store'),schips);
    /* اللون: بعد المتجر وقبل المقاس — إجماليات الفيد كله من index.colors (زي المقاس) */
    if(FEED.on && FEED.index && FEED.index.colors && FEED.index.colors.length){
      var _cos=FEED.index.colors.slice().sort(function(a,b){ return (Number(b.count)||0)-(Number(a.count)||0); });
      var cochips=[chip(T('الكل','All'),null,(F.co||'all')==='all',function(){F.co='all';paint();})];
      _cos.forEach(function(c0){ if(!c0||!c0.label||!(Number(c0.count)>0)) return;
        cochips.push(chip(coLabel(c0.label),_FULL?Number(c0.count):null,F.co===c0.label,function(){F.co=c0.label;paint();})); });
      var _cn=Number(FEED.index.colors_null||0);
      if(_cn>0) cochips.push(chip(T('غير محدد','Not specified'),_FULL?_cn:null,F.co==='none',function(){F.co='none';paint();}));
      group(host,T('اللون','Colour'),cochips,true);
    }
    if(FEED.on){
      var dchips=[chip(T('الكل','All'),null,!F.dl||F.dl==='all',function(){F.dl='all';paint();})];
      dchips.push(chip(T('بيوصّل مصر','Delivers Egypt'),null,F.dl==='all_eg',function(){F.dl='all_eg';paint();}));
      dchips.push(chip(T('القاهرة والجيزة','Cairo & Giza'),null,F.dl==='cairo',function(){F.dl='cairo';paint();}));
      dchips.push(chip(T('مش متحقق','Unverified'),null,F.dl==='unv',function(){F.dl='unv';paint();}));
      group(host,T('التوصيل','Delivery'),dchips,true);
    }
    var LET=['XXS','XS','S','M','L','XL','2XL','3XL','4XL','5XL'];
    var sizes=Object.keys(N.sz).filter(function(z){ return N.sz[z]>0; }).sort(function(a,b){
      var ia=LET.indexOf(a), ib=LET.indexOf(b);
      if(ia>=0||ib>=0){ return (ia<0?99:ia)-(ib<0?99:ib); }
      return Number(a)-Number(b);
    });
    if(FEED.on && DATA.sizeTotals && DATA.sizeTotals.length){
      var zc0=[chip(T('الكل','All'),null,F.sz==='all',function(){F.sz='all';paint();})];
      if(DATA.sizeNo>0) zc0.push(chip(T('من غير مقاس','No size'),DATA.sizeNo,F.sz==='none',function(){F.sz='none';paint();}));
      DATA.sizeTotals.slice(0,16).forEach(function(sz){ zc0.push(chip(sz.label,Number(sz.count)||0,F.sz===sz.label,function(){F.sz=sz.label;paint();})); });
      group(host,T('المقاس','Size'),zc0,true);
    } else if(sizes.length){
      var zc=[chip(T('الكل','All'),null,F.sz==='all',function(){F.sz='all';paint();})];
      sizes.slice(0,16).forEach(function(z){ zc.push(chip(z,N.sz[z],F.sz===z,function(){F.sz=z;paint();})); });
      group(host,T('المقاس','Size'),zc,true);
    }
    var pc=[chip(T('الكل','All'),null,F.pr==='all',function(){F.pr='all';paint();})];
    PR.forEach(function(r){
      var lab = (r[2]>=1e12) ? (fmt(r[1])+'+') : (T('حتى ','Up to ').trim()+' '+fmt(r[2])+T(' ج.م',' EGP'));
      pc.push(chip(lab,_FULL?(N.pr[r[0]]||0):null,F.pr===r[0],function(){F.pr=r[0];paint();}));
    });
    group(host,T('السعر','Price'),pc,true);
    var dc=[chip(T('الكل','All'),null,F.d==='all',function(){F.d='all';paint();})];
    DS.forEach(function(d){ dc.push(chip(fmt(d)+'%+',_FULL?(N.d[d]||0):null,String(F.d)===String(d),function(){F.d=String(d);paint();})); });
    group(host,T('الخصم','Discount'),dc,true);
    /* زرار طيّ باقي الفلاتر — المجموعات الإضافية مخفية لحد ما يتدوس */
    if(host.querySelector('[data-ccx]')){
      var tg=el('button','chip'); tg.type='button'; tg.id='ccMore';
      tg.textContent=window.__ccAll?T('أقل فلاتر ▴','Fewer filters ▴'):T('باقي الفلاتر ▾','More filters ▾');
      tg.onclick=function(){ window.__ccAll=!window.__ccAll; render(); };
      host.appendChild(tg);
    }
  }
  function activeChips(){
    var host=document.getElementById('ccActive'); if(!host) return;
    host.innerHTML='';
    var any=false;
    var labels={g:{men:'رجالي',women:'نسائي',kids:'ولادي',unisex:'يونيسكس'},c:{clothes:'ملابس',shoes:'أحذية',bags:'شنط',accessories:'إكسسوارات'}};
    Object.keys(F).forEach(function(k){
      if(!F[k]||F[k]==='all') return;
      any=true;
      var lab=(k==='co'&&coLabel(F[k]))||(labels[k]&&labels[k][F[k]])||(k==='b'&&(F.b==='none'?T('من غير براند','No brand'):(brandOf(F.b)||{}).ar))||(k==='s'&&(storeOf(F.s)||{}).ar)||F[k];
      var b=el('button','chip on',lab+' ✕'); b.type='button';
      b.onclick=function(){ F[k]='all'; paint(); };
      host.appendChild(b);
    });
    var clr=document.getElementById('ccClear');
    if(clr){ clr.hidden=!any; }
  }
  function cards(){
    var host=document.getElementById('ccBody'); if(!host) return;
    /* حارس السباق: الزرار أو الرسم قبل ما الكتالوج يجهز كان بيرمي TypeError */
    if(!DATA || !DATA.offers){
      var mb0=document.getElementById('ccMore'); if(mb0){ mb0.disabled=true; mb0.hidden=false; mb0.textContent=T('بيحمّل الكتالوج…','Loading catalogue…'); }
      return;
    }
    var mbx=document.getElementById('ccMore'); if(mbx) mbx.disabled=false;
    var list=DATA.offers.filter(function(o){ return pass(o); });
    list.sort(function(a,b){ return (b.d||0)-(a.d||0); });
    var meta=document.getElementById('ccMeta');
    var _tot=(list.length<DATA.offers.length)?list.length:((FEED.on&&DATA.total)?DATA.total:list.length);
    /* الرقم الكبير صفوف (نفس المنتج في أكتر من متجر) — بنقولها صريحة بدل ما تضلّل */
    /* المنتجات الأول (اللي تهم الزائر) والصفوف جنبها — الرقم الكبير يبقى مفهوم مش مضلّل */
    /* مع فلتر: نعدّ المنتجات من نفس الليستة المفلترة. من غير فلتر: إجمالي الفيد من نفس الـ٣٢ ملف */
    var _filtered=(list.length<DATA.offers.length);
    var _prods;
    if(_filtered){ var _seen={}, _n=0; list.forEach(function(o){ var k=prodKey(o); if(!_seen[k]){ _seen[k]=1; _n++; } }); _prods=_n; }
    else { _prods=(FEED.on && FEED.totals && FEED.totals.products) || (FEED.on && FEED.index && FEED.index.products) || (DATA && DATA.meta && DATA.meta.products) || 0; }
    /* ٢٠٢٦-١٢-٢٩: العدّاد كان بيعرض رقم من الملفات المحمّلة بس في أول ثواني (٣٢ من ٢٣٤ بدل ٢٬٨٢٧)
       → رقم غلط بيتغيّر تحت إيد المستخدم. لحد ما الفيد يخلص: حالة تحميل، مش رقم. */
    var _loadingFeed = !!(FEED.on && FEED.next < FEED.files.length);
    if(meta && _loadingFeed && _filtered){
      meta.textContent = T('بيتحمّل الكتالوج…','Loading catalogue…');
    } else if(meta){
      /* 2026-12-30: قاعدة المالك — رقم العدّاد = عدد الكروت = رقم القسم. كان بيعدّ «منتجات» (٢٣٬٦٥٩)
         والقسم ٣١٬٧٤٢ صف، والكروت ٦٠ → تلات أرقام مختلفة على نفس الشاشة. بقى صفوف بس. */
      var _shownRows=Math.min(OFF+SHOWN,list.length);
      meta.textContent = T('بتشوف ','Showing ')+fmt(_shownRows)+T(' من ',' of ')+fmt(_tot)+T(' عرض',' offers');
    }
    host.innerHTML='';
    list.slice(OFF,OFF+SHOWN).forEach(function(o){
      var c=el('article','card ccc');
      ccThumb(c, o.im);
      var b=brandOf(o.b), s=storeOf(o.s);
      var h=el('div','cch',(b&&(isEn()?(b.en||b.ar):(b.ar||b.en)))||o.sn||'');
      c.appendChild(h);
      c.appendChild(el('div','cct',o.t||''));
      var pr=el('div','ccp');
      pr.appendChild(el('span','ccnow',fmt(o.p)+T(' ج.م',' EGP')));
      if(o.pb&&Number(o.pb)>Number(o.p)) pr.appendChild(el('span','ccwas',fmt(o.pb)));
      if(o.d) pr.appendChild(el('span','ccd',fmt(o.d)+'%'));
      c.appendChild(pr);
      var f=el('div','ccf');
      f.appendChild(el('span','ccs',(s&&(isEn()?(s.en||s.ar):(s.ar||s.en)))||o.sn||''));
      var _dst=(s&&s.deliv)||'';
      var dl=el('span','ccdl'+(_dst==='كل مصر'?' ok':' unk'),
        _dst==='كل مصر'?T('توصيل مؤكد','Delivery confirmed'):
        (_dst==='القاهرة والجيزة'?T('القاهرة والجيزة بس','Cairo & Giza only'):T('التوصيل غير متحقق','Delivery unverified')));
      f.appendChild(dl);
      if(o.cf==='unconfirmed') f.appendChild(el('span','ccu',T('سعر غير مؤكد','Price unconfirmed')));
      c.appendChild(f);
      if(o.u){ var a=el('a','ccgo',T('شوف العرض ↗','See offer ↗')); a.href=o.u; a.target='_blank'; a.rel='noopener nofollow'; c.appendChild(a); }
      else { var na=el('div','ccno',T('موقع المتجر مش متاح دلوقتي','Store site unavailable right now')); c.appendChild(na); }
      var _ck=ccDate((FEED.index&&FEED.index.as_of)||(DATA&&DATA.meta&&DATA.meta.as_of));
      if(_ck){ var nk=el('div','ccd2',T('آخر تحقق: ','Last checked: ')+_ck);
        nk.style.cssText='font-size:.72rem;color:#6b7280;font-weight:700;margin-top:2px'; c.appendChild(nk); }
      host.appendChild(c);
    });
    if(!list.length) host.appendChild(el('div','empty',T('مفيش عروض بالفلاتر دي','No offers match these filters')));
    var more=document.getElementById('ccMore');
    if(more){ more.hidden = (OFF+SHOWN)>=list.length; }
    /* كل rebuild للصفوف بيمسح الكلاس — لازم يتحدد تاني في آخر render نفسه */
    try{ markScroll(); }catch(e){}
    /* وبعد أول layout: على ١٤٤٠ القراءة بدري بتطلع scrollWidth==clientWidth فالكلاس مبيتحطش */
    try{ if(window.requestAnimationFrame) requestAnimationFrame(function(){ requestAnimationFrame(function(){ try{ markScroll(); }catch(e){} }); }); }catch(e){}
  }
  /* 2026-12-29: شريط السكرول مش ظاهر (CSS) والتدرّج على الحافة الشمال للصفوف اللي فيها فايض بس.
     على ١٢٨٠ صف المتجر كان ١٣٢٨px في ١١٨٠px، و«النوع»/«الفئة» مش بيسكرولوا فمينفعش يتدرّجوا. */
  function markScroll(){
    var host=document.getElementById('ccFilters'); if(!host) return;
    [].slice.call(host.querySelectorAll('.ccr')).forEach(function(r){
      r.classList.toggle('is-scroll', r.scrollWidth > r.clientWidth + 1);
      /* الصف بيتقاس قبل ما القسم يبان أو قبل ما الشيب تتملي → القياس بيطلع صفر.
         ResizeObserver بيعيد الحساب أول ما الصف ياخد مقاسه الحقيقي. */
      if(!r.__ccRO && window.ResizeObserver){
        try{
          r.__ccRO=new ResizeObserver(function(){ try{ r.classList.toggle('is-scroll', r.scrollWidth > r.clientWidth + 1); }catch(e){} });
          r.__ccRO.observe(r);
        }catch(e){}
      }
    });
  }
  function paint(){ if(FEED.on && FEED.next<FEED.files.length && !FEED.wantAll && anyFilter()) wantAll(); writeURL(); render(); activeChips(); cards(); markScroll(); }
  var LOADING=null, LASTERR=null;
  function load(){
    /* تحميل واحد في المرة، والفشل بيتسجل بدل ما يختفي */
    if(LOADED) return Promise.resolve();
    if(LOADING) return LOADING;
    LOADING = _loadOnce().then(function(r){ LOADING=null; return r; }, function(e){ LOADING=null; LASTERR=e||'unknown'; throw e; });
    return LOADING;
  }
  /* الحارس: التاب مفتوح و#ccBody فاضي → نعيد النداء لحد ٣ مرات، وبعدها نكتب السبب في الكونسول */
  function ensure(tries){
    tries=tries||0;
    var host=document.getElementById('ccBody');
    if(host && host.children.length>0) return Promise.resolve(true);
    return Promise.resolve(load()).catch(function(e){ LASTERR=e||LASTERR; })
      .then(function(){
        return new Promise(function(res){
          setTimeout(function(){
            var h=document.getElementById('ccBody');
            if(h && h.children.length>0) return res(true);
            if(tries<2) return res(ensure(tries+1));
            try{ console.error('[clothes] #ccBody empty after '+(tries+1)+' tries · LOADED='+LOADED+' · err='+LASTERR); }catch(e){}
            res(false);
          },900);
        });
      });
  }
  function _loadOnce(){
    if(LOADED) return Promise.resolve();
    var b=encodeURIComponent(document.documentElement.getAttribute('data-build')||'');
    return fetch('clothes/feed/index.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
      .then(function(ix){
        if(!ix||!ix.files||!ix.files.length) throw 0;
        FEED.on=true; FEED.index=ix; FEED.files=ix.files; FEED.next=0; FEED.per=ix.per_file||1000;
        /* إجماليات الفيد كله (من نفس الـ٣٢ ملف) — الشيبس والعدّاد بياخدوا منها مش من المحمّل */
        fetch('clothes/feed/totals.json?v='+encodeURIComponent(document.documentElement.getAttribute('data-build')||''),{cache:'no-store'})
          .then(function(r){ return r.ok?r.json():null; }).then(function(t){ if(t){ FEED.totals=t; try{ render(); }catch(e){} } }).catch(function(){});
        fetch('clothes/shops-delivery.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).then(function(dj){
          if(dj&&dj.shops){ FEED.deliv=dj.shops; DATA.stores.forEach(function(st){ var d=FEED.deliv[st.k]; if(d){ st.deliv=d.delivery; st.ok=(d.delivery==='كل مصر'); } }); if(LOADED){ render(); cards(); } }
        }).catch(function(){});
        DATA={offers:[],brands:(ix.brands||[]).map(function(x){ return {id:x.id,ar:x.label_ar,en:x.label,count:x.count}; }),
          stores:(ix.shops||[]).map(function(s){ return {k:s.key,ar:s.key,en:s.key,count:s.count,ok:false}; }),
          total:ix.total||0, brandTotals:ix.brand_counts_total||{}, sizeTotals:ix.sizes||[],
          sizeNo:(ix.size_counts_total&&ix.size_counts_total.without_size)||0};
        /* ٦٠ كارت أول ما يفتح (مش ١٠٠٠) — «شوف المزيد» بيزوّد. الرسم بـ١٠٠٠ كارت كان بيعمل DOM ٢٦ ألف عنصر */
        return feedNext().then(function(){ if(!DATA.offers.length) throw 0; SHOWN=Math.min(60,FEED.per); LOADED=true; readURL(); paint();
          /* ٢٠٢٦-١٢-٢٩: الفلاتر كانت بتشتغل على الملفات المحمّلة بس (١٠٠٠ صف) وأرقام الشيبس على الفيد كله
             → رقمين لنفس الحاجة. بنكمّل الـ٣٢ ملف في الخلفية من غير رسم، وبعدها نرسم مرة واحدة. */
          /* مفيش تحميل تلقائي للباقي — بيبدأ بسكرول المستخدم أو فلتر أو «شوف المزيد» */
        });
      })
      .catch(function(){
        return fetch('clothes/catalog.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
          .then(function(j){ if(!j) throw 0; FEED.on=false; DATA=j; LOADED=true; readURL(); paint(); });
      })
      .catch(function(){ var h=document.getElementById('ccBody'); if(h) h.innerHTML='<div class="empty">'+(isEn()?'Clothes catalogue is loading…':'كتالوج الملابس بيحمّل…')+'</div>'; });
  }
  /* سكرول: لما الزائر يقرب من آخر الكروت نكمّل الملف اللي بعده (مش كلهم مرة واحدة) */
  window.addEventListener('scroll', function(){
    if(!LOADED || !FEED.on || FEED.next>=FEED.files.length) return;
    var b=document.getElementById('ccBody'); if(!b) return;
    var r=b.getBoundingClientRect();
    if(r.bottom - window.innerHeight < 700) wantAll();
  }, {passive:true});
  var btn=document.getElementById('ccMore');
  if(btn) btn.onclick=function(){
    var self=this;
    /* دفعات ٦٠ زي العروض — قبل كده كانت الضغطة بتزود ١٠٠٠ كارت مرة واحدة */
    if(!LOADED || !DATA || !DATA.offers){ self.disabled=true; load().then(function(){ self.disabled=false; render(); cards(); }).catch(function(){ self.disabled=false; }); return; }
    /* ٢٠٢٦-١٢-٢٩: سقف ٥٠٠ كارت في الصفحة — بعدها «شوف المزيد» يفتح الصفحة اللي بعدها بدل تكديس DOM */
    if(SHOWN<CAP){ SHOWN=Math.min(CAP,SHOWN+60); }
    else { OFF+=CAP; }
    render(); cards();
  };
  var clr=document.getElementById('ccClear');
  if(clr) clr.onclick=function(){ ['g','c','b','s','sz','pr','d','dl','co'].forEach(function(k){ F[k]='all'; }); SHOWN=(FEED.on?Math.min(60,FEED.per):60); paint(); };
  var open=document.getElementById('ccFiltersBtn');
  if(open) open.onclick=function(){ var w=document.getElementById('ccFilters'); if(!w) return; var vis=w.style.display!=='none'; w.style.display=vis?'none':'block'; open.setAttribute('aria-expanded',vis?'false':'true'); };
  /* التاب واحد دلوقتي واسمه clothes — الربط القديم على fashion بقى ميت */
  document.querySelectorAll('.tab[data-tab="fashion"], .tab[data-tab="clothes"]').forEach(function(t){ t.addEventListener('click',function(){ load(); }); });
  /* ولو القسم مفتوح أصلًا وقت تحميل السكربت (مسار الحايط/الهاش) نحمّل على طول */
  try{ if((location.hash||'').indexOf('fashion')>=0 || (location.hash||'').indexOf('clothes')>=0) load(); }catch(e){}
  window.addEventListener('aq-lang',function(){
    if(!LOADED) return;
    render(); activeChips(); cards();
    /* الترجمة العكسية بتمشي على عقد النص بعد الرسم، فبتسيب الأرقام لاتينية —
       نعيد الرسم بعدها بمهلة قصيرة عشان الأرقام تطلع من fmt بلغة الواجهة */
    setTimeout(function(){ try{ render(); cards(); if(CAT) catRender(); }catch(e){} }, 400);
  });
  if(location.hash==='#fashion') load();
  /* براندات وعروض — من clothes/catalog.json، قسم منفصل تحت الفيد */
  var CAT=null, CATB='all', CATSHOW=60;
  function catLoad(){
    if(CAT) return Promise.resolve();
    var b=encodeURIComponent(document.documentElement.getAttribute('data-build')||'');
    return fetch('clothes/catalog.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ if(!j||!j.offers) return; CAT=j; catRender(); }).catch(function(){});
  }
  function catStore(k){ if(!CAT) return null; for(var i=0;i<(CAT.stores||[]).length;i++){ if(CAT.stores[i].key===k) return CAT.stores[i]; } return null; }
  function catRender(){
    if(!CAT) return;
    var cnt=document.getElementById('ccbCount'); if(cnt) cnt.textContent=fmt(CAT.offers.length);
    var ch=document.getElementById('ccbChips');
    if(ch){ ch.innerHTML='';
      ch.appendChild(chip(T('الكل','All'),CAT.offers.length,CATB==='all',function(){CATB='all';CATSHOW=60;catRender();}));
      var seen={}, order=[];
      CAT.offers.forEach(function(o){ var k=o.brand||''; if(!seen[k]){ seen[k]=0; order.push(k); } seen[k]++; });
      order.sort(function(a,b){ return seen[b]-seen[a]; }).slice(0,14).forEach(function(k){
        var lab=k||T('من غير براند','No brand');
        ch.appendChild(chip(lab,seen[k],CATB===k,function(){CATB=k;CATSHOW=60;catRender();}));
      });
    }
    var body=document.getElementById('ccbBody'); if(!body) return;
    var list=CAT.offers.filter(function(o){ return CATB==='all'||(o.brand||'')===CATB; });
    var meta=document.getElementById('ccbMeta');
    if(meta) meta.textContent=T('بتشوف ','Showing ')+fmt(Math.min(CATSHOW,list.length))+T(' من ',' of ')+fmt(list.length)+T(' عرض',' offers');
    body.innerHTML='';
    list.slice(0,CATSHOW).forEach(function(o){
      var c=el('article','card ccc');
      ccThumb(c, o.image||o.img||(o.images&&o.images[0])||'');
      var st=catStore(o.store)||{};
      c.appendChild(el('div','cch',isEn()?(st.name_en||o.store):(st.name_ar||o.store)));
      c.appendChild(el('div','cct',o.title||''));
      var pr=el('div','ccp');
      pr.appendChild(el('span','ccnow',fmt(o.price)+T(' ج.م',' EGP')));
      if(o.price_before&&Number(o.price_before)>Number(o.price)) pr.appendChild(el('span','ccwas',fmt(o.price_before)));
      if(o.discount_pct) pr.appendChild(el('span','ccd',fmt(o.discount_pct)+'%'));
      c.appendChild(pr);
      var f=el('div','ccf');
      var _dv=st.delivery||'';
      f.appendChild(el('span','ccdl'+(_dv.indexOf('كل')===0?' ok':' unk'),
        _dv.indexOf('كل')===0?T('توصيل مؤكد','Delivery confirmed'):T('التوصيل غير متحقق','Delivery unverified')));
      c.appendChild(f);
      if(o.url){ var a=el('a','ccgo',T('شوف العرض ↗','See offer ↗')); a.href=o.url; a.target='_blank'; a.rel='noopener nofollow'; c.appendChild(a); }
      body.appendChild(c);
    });
    var more=document.getElementById('ccbMore');
    if(more) more.hidden=list.length<=CATSHOW;
  }
  var _bm=document.getElementById('ccbMore');
  if(_bm){ _bm.onclick=function(){ CATSHOW+=60; catRender(); }; }
  var _det=document.getElementById('ccBrands');
  if(_det){ _det.addEventListener('toggle',function(){ if(_det.open) catLoad(); }); }
  window.__ccLoad=load;
  window.__ccEnsure=ensure;
  window.__ccMarkScroll=markScroll;
  window.addEventListener('resize', function(){ try{ markScroll(); }catch(e){} });
  window.addEventListener('load', function(){ try{ markScroll(); }catch(e){} });
  /* الخطوط بتغيّر عرض الشيب بعد التحميل */
  try{ if(document.fonts && document.fonts.ready && document.fonts.ready.then){ document.fonts.ready.then(function(){ try{ markScroll(); }catch(e){} }); } }catch(e){}
})();
