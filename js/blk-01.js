
/* أداء: (١) صور التابات المقفولة متتحمّلش (٢) طلب واحد لكل ملف (٣) كاش عادي للملفات الكبيرة */
(function(){
  var of=window.fetch&&window.fetch.bind(window); if(!of) return;
  var memo={};
  var BUILD_TAG=(document.documentElement.getAttribute("data-build")||"").trim();
  window.BUILD=BUILD_TAG||window.BUILD||"";   /* tv.js و quran-reader.js بيعتمدوا عليه في بستر البيانات */
  function sameOriginJson(u){
    if(!/\.json(\?|$)/.test(u)) return false;
    if(/^https?:\/\//i.test(u)){
      try{ return new URL(u,location.href).origin===location.origin; }catch(e){ return false; }
    }
    return true;
  }
  function withVer(u){
    if(!BUILD_TAG) return u;
    if(/[?&]v=/.test(u)) return u;
    return u+((u.indexOf("?")>=0)?"&":"?")+"v="+encodeURIComponent(BUILD_TAG);
  }
  window.fetch=function(input,init){
    var url=(typeof input==="string")?input:(input&&input.url);
    if(!url||(init&&init.method&&String(init.method).toUpperCase()!=="GET")) return of(input,init);
    var hasT=/[?&]t=\d+/.test(url);
    if(hasT){ /* تحديث صريح من المستخدم: سيب الـbust شغّال، بس من غير no-store */
      var i3={}; if(init){ for(var k3 in init) i3[k3]=init[k3]; }
      i3.cache="default";
      return of(url,i3);
    }
    var u=url.replace(/([?&])t=\d+/,"$1").replace(/[?&]$/,"");
    var isVer=/version\.json/.test(u);
    if(!isVer && sameOriginJson(u)) u=withVer(u);   /* كل ملف بيانات محلي بيتجاب بنسخة البناء */
    var key=u;
    /* الكاش بيخزّن **نص** الرد مش كائن Response: كل مستهلك بياخد Response جديد من نفس النص،
       فمفيش جسم مستهلك ولا clone ممكن يفشل */
    function asResp(txt){
      try{ return new Response(txt,{status:200,statusText:'OK',headers:{'Content-Type':'application/json; charset=utf-8'}}); }
      catch(e){ return txt; }
    }
    if(memo[key]) return memo[key].then(asResp);
    var i2=init;
    if(/\.json(\?|$)/.test(u)&&!isVer){
      i2={}; if(init){ for(var k in init) i2[k]=init[k]; }
      i2.cache="default";
    }
    var p=of(u,i2).then(function(r){
      if(!r || !r.ok) throw new Error('HTTP '+(r?r.status:'?'));
      return r.text();
    });
    memo[key]=p;
    p.catch(function(){ delete memo[key]; });
    return p.then(asResp);
  };
  (function(){
    var OP=XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open=function(m,u){
      try{
        if(String(m||"GET").toUpperCase()==="GET" && u && sameOriginJson(String(u))) u=withVer(String(u));
      }catch(e){}
      return OP.apply(this,arguments.length>2?[m,u].concat([].slice.call(arguments,2)):[m,u]);
    };
  })();
  function panelOf(n){ try{ return n.closest?n.closest('section[id^="panel-"]'):null; }catch(e){ return null; } }
  function deferImg(img){
    if(!img||img.nodeType!==1||img.tagName!=="IMG") return;
    if(img.getAttribute("data-src")) return;
    var src=img.getAttribute("src"); if(!src) return;
    var p=panelOf(img); if(!p||!p.hidden) return;
    img.setAttribute("data-src",src); img.removeAttribute("src");
  }
  function hydrate(p){
    if(!p) return;
    Array.prototype.forEach.call(p.querySelectorAll("img[data-src]"),function(i){
      var d=i.getAttribute("data-src"); if(d){ i.setAttribute("src",d); i.removeAttribute("data-src"); }
    });
  }
  function sweep(root){
    if(!root||root.nodeType!==1) return;
    if(root.tagName==="IMG") deferImg(root);
    if(root.querySelectorAll){ Array.prototype.forEach.call(root.querySelectorAll("img"),deferImg); }
  }
  try{
    var mo=new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var a=ms[i].addedNodes||[];
        for(var j=0;j<a.length;j++) sweep(a[j]);
      }
    });
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  document.addEventListener("click",function(e){
    var t=e.target&&e.target.closest?e.target.closest('.tab[data-tab]'):null; if(!t) return;
    var k=t.getAttribute("data-tab");
    if(k==="apts"){ try{ if(window.__ensureApts) window.__ensureApts(); }catch(_){} }
    setTimeout(function(){ hydrate(document.getElementById("panel-"+k)); },0);
  },true);
  /* صور بايظة تختفي بدل ما تبان مكسورة */
  document.addEventListener("error",function(e){
    var t=e.target;
    if(t&&t.tagName==="IMG"){ t.style.visibility="hidden"; }
  },true);
})();

;
(function(){try{/* 2026-12-29: ?embed=1 بيتخطى الحماية عشان الموقع يبان جوه إطار (أبيكس) — أي حالة تانية زي ما هي */if(new URLSearchParams(location.search).has("embed"))return;if(window.top!==window.self){window.top.location=window.self.location;}}catch(e){try{if(new URLSearchParams(location.search).has("embed"))return;document.documentElement.style.display="none";}catch(_){}}})();