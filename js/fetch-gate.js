/* 2026-12-28: تأجيل JSON الأقسام — أول فتح كان بيطلب ~٣٩ ملف JSON قبل أي تفاعل.
   البوابة بتأجّل مسارات الأقسام لحد أول تفاعل حقيقي (دوسة/لمسة) أو فتح القسم، وبعد ١٢ ثانية
   كحد أقصى لو مفيش تفاعل خالص — فمفيش حاجة بتفضل محمّلة ناقصة. */
(function(){
  var orig = window.fetch;
  if(!orig) return;
  var DEFER = [/\/quran-/i, /\/adhkar-/i, /\/skinah\.json/i, /\/donations/i, /\/med\//i, /\/offers\//i,
    /\/clothes\//i, /\/news/i, /\/gov-jobs/i, /\/gov-housing/i, /\/gov-services/i, /\/health\.json/i,
    /\/initiatives/i, /\/history\.json/i, /\/courses\.json/i, /\/data-core/i, /\/apt-gal/i,
    /\/dead-links/i, /\/link-audit/i, /\/price-changes/i, /\/truncation-fixes/i, /\/s\d{3}\.json/i,
    /\/countries\//i, /\/surah/i];
  var queue = [], released = false;
  function shouldDefer(u){
    try{
      var s = String(u && u.url ? u.url : u);
      if(!/\.json/i.test(s)) return false;
      if(/counts\.json|version\.json|ticker\.json|sections\.json|meta\.json|gold|fx\.json|currencies|fuel\.json|i18n\.json|top\.json|breaking\.json/i.test(s)) return false;
      /* المسارات النسبية زي "history.json" مفيهاش سلاش — بنطابق على آخر مقطع كمان */
      var tail = '/' + String(s).split('?')[0].split('/').pop();
      for(var i=0;i<DEFER.length;i++){ if(DEFER[i].test(s) || DEFER[i].test(tail)) return true; }
      return false;
    }catch(e){ return false; }
  }
  window.fetch = function(u, o){
    if(!released && shouldDefer(u)){
      return new Promise(function(res, rej){ queue.push(function(){ orig(u, o).then(res, rej); }); });
    }
    return orig(u, o);
  };
  function release(){
    if(released) return; released = true;
    var q = queue; queue = [];
    for(var i=0;i<q.length;i++){ try{ q[i](); }catch(e){} }
  }
  window.__aqRelease = release;
  /* نفس البوابة لـXMLHttpRequest — كتير من ملفات JSON بتتجاب بـXHR مش fetch (getJson في blk-*) */
  try{
    var XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function(m, u){ this.__aqDefer = (!released && shouldDefer(u)); this.__aqU = u; return XO.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function(){
      var x = this;
      if(x.__aqDefer && !released){ queue.push(function(){ try{ XS.apply(x, arguments); }catch(e){} }); return; }
      return XS.apply(this, arguments);
    };
  }catch(e){}

  /* أول دوسة أو لمسة = تفاعل حقيقي */
  ['pointerdown','click','touchstart','keydown'].forEach(function(ev){
    document.addEventListener(ev, release, { capture: true, once: true, passive: true });
  });
  /* شبكة أمان: لو مفيش تفاعل خالص، منسيبش الأقسام ناقصة */
  setTimeout(release, 12000);
})();

