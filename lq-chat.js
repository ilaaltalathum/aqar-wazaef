/*!
 * lq-chat.js — مساعد «لاقي» جوه موقع لاقيهالي
 * نسخة 1.0 · 24 ديسمبر 2026
 * مستقل تمامًا: مفيش مكتبات، مفيش API key، مفيش حساب.
 * التركيب: سطر واحد قبل </body>:
 *   <script src="lq-chat.js" defer></script>
 * اختياري: <script>window.LQ_CHAT_CONFIG={worker:""}</script> قبلها لو فيه طبقة وسيطة.
 */
(function () {
  "use strict";
  if (window.LQChat) return;
  var V = "1.36";

  var CFG = {
    name: "لاقي",
    base: "",                 // نفس أصل الموقع افتراضيًا
    worker: "https://lq-llm.ilaaltalathum.workers.dev",   // الطبقة الوسيطة (Cloudflare Worker مجاني، Workers AI)
    speak: false,
    psych: [],                // [{label,href}] محتوى «رحلة الاتزان» لما ينزل على الموقع
    maxQuestions: 3
  };
  (function merge(o) { if (!o) return; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) CFG[k] = o[k]; })(window.LQ_CHAT_CONFIG);

  /* ---------------------------------------------------------------- utils */
  function $(s, r) { return (r || document).querySelector(s); }
  /* كل الأرقام اللي البوت بيكتبها عربي-هندي زي باقي الموقع (٣٠٩٤٠ مش 30,940) — مفيش خلط.
     الفاصلة الألفية بتتشال و«.» العشري بيتحول لـ«٫» زي الموقع.
     الاستثناء الوحيد: أرقام التليفونات (١٦٣٢٨ و١٢٣) تفضل لاتينية جوه span بـdir=ltr
     عشان تتنقر وتتقري صح — محوّل الأرقام بتاع الصفحة بيتخطى العناصر دي. */
  var KEEP_LATIN = { "16328": 1, "123": 1 };
  function arNum(s) {
    return String(s).replace(/,/g, "").replace(/\./g, "\u066B")
      .replace(/[0-9]/g, function (d) { return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]; });
  }
  var NUM_RE = /[0-9][0-9.,]*/g;
  function setRichText(node, txt) {
    var s = latDigits(txt);
    var EN = false;
    try { EN = !!(window.__isEn && window.__isEn()); } catch (e) {}
    var m, last = 0;
    NUM_RE.lastIndex = 0;
    node.textContent = "";
    while ((m = NUM_RE.exec(s)) !== null) {
      var raw = m[0], clean = raw.replace(/[.,]+$/, "");
      if (m.index > last) node.appendChild(document.createTextNode(s.slice(last, m.index)));
      if (clean) {
        if (EN || KEEP_LATIN[clean]) {
          var sp = document.createElement("span");
          sp.setAttribute("dir", "ltr");
          sp.setAttribute("data-num", "1");
          sp.style.direction = "ltr";
          sp.style.unicodeBidi = "isolate";
          sp.textContent = clean;
          node.appendChild(sp);
        } else {
          node.appendChild(document.createTextNode(arNum(clean)));
        }
      }
      last = m.index + clean.length;
      NUM_RE.lastIndex = last;
    }
    if (last < s.length) node.appendChild(document.createTextNode(s.slice(last)));
    return node;
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) { if (typeof txt === "string") setRichText(n, txt); else n.textContent = txt; }
    return n;
  }
  function norm(s) {
    s = String(s == null ? "" : s);
    /* أرقام عربية وفارسية → لاتينية */
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    s = s.replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, "");
    s = s.replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
    s = s.replace(/[^\u0621-\u064A0-9a-zA-Z%]+/g, " ");
    return s.replace(/\s+/g, " ").trim().toLowerCase();
  }
  function stripAl(t) { return (t.length > 3 && t.slice(0, 2) === "ال") ? t.slice(2) : t; }
  function tokens(s) {
    return norm(s).split(" ").filter(Boolean).map(function (t) {
      if (t.length > 4 && t.slice(0, 3) === "بال") t = t.slice(1);
      return stripAl(t);
    });
  }
  /* الحجم/العدد: ١٢ قطعة · 1 لتر · ٢٥٠ جرام · 6 كجم */
  var UNITS = { "لتر": ["l", 1], "ل": ["l", 1], "مل": ["l", 0.001], "مليلتر": ["l", 0.001], "كجم": ["kg", 1], "كيلو": ["kg", 1], "كيلوجرام": ["kg", 1], "جرام": ["kg", 0.001], "جم": ["kg", 0.001], "قطعه": ["u", 1], "قطعة": ["u", 1], "عدد": ["u", 1], "حبه": ["u", 1], "عبوه": ["u", 1], "عبوة": ["u", 1], "زجاجه": ["u", 1] };
  function parseSize(s) {
    var t = String(s || "");
    t = t.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    t = t.replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    t = t.replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647");
    var mul = t.match(/(\d+(?:[.,]\d+)?)\s*[\u00D7xX*]\s*(\d+(?:[.,]\d+)?)\s*([\u0621-\u064A]+)/);
    if (mul) {
      var u2 = UNITS[stripAl(mul[3])] || UNITS[mul[3]];
      if (u2) return { qty: parseFloat(mul[1].replace(",", ".")) * parseFloat(mul[2].replace(",", ".")) * u2[1], fam: u2[0] };
    }
    var m = t.match(/(\d+(?:[.,]\d+)?)\s*([\u0621-\u064A]+)/);
    if (!m) return null;
    var unit = UNITS[stripAl(m[2])] || UNITS[m[2]];
    if (!unit) return null;
    return { qty: parseFloat(m[1].replace(",", ".")) * unit[1], fam: unit[0] };
  }
  function arDigits(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
  }
  /* أرقام لاتينية: الـ٥ والـ٠ في الأرقام الهندية بيتلخبطوا في خط الموقع */
  function latDigits(s) {
    return String(s == null ? "" : s)
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); })
      .replace(/\u066C/g, ",");
  }
  function fmt(n) {
    if (n == null || isNaN(n)) return "—";
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  function money(n) {
    if (n == null) return "السعر مش معلن";
    var v = Math.abs(n) < 1000 && Math.round(n * 100) % 100 !== 0
      ? Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })
      : fmt(n);
    return v + " ج.م";
  }
  function niceBudget(min) {
    var m = min == null ? 100 : min;
    if (m < 20) return 50;
    if (m < 50) return 100;
    if (m < 120) return 250;
    if (m < 300) return 500;
    if (m < 800) return 1000;
    return Math.ceil(m * 2 / 1000) * 1000;
  }
  function nowMs() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function cap(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function unique(a) { var o = {}, r = []; a.forEach(function (x) { var k = norm(x); if (!o[k]) { o[k] = 1; r.push(x); } }); return r; }

  /* ------------------------------------------------------------ build id */
  var BUILD = "";
  function getBuild() {
    if (BUILD) return Promise.resolve(BUILD);
    return fetch(CFG.base + "version.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { BUILD = j.build_id || "dev"; return BUILD; })
      .catch(function () { BUILD = "dev"; return BUILD; });
  }

  /* --------------------------------------------------------------- store */
  var PREF_KEY = "lq_prefs_v1";
  var prefs = LSget(PREF_KEY, {});
  function savePref(k, v) { prefs[k] = v; LSset(PREF_KEY, prefs); }

  /* ---------------------------------------------------------- data layer */
  var D = { cache: {}, pending: {} };
  function url(name) { return CFG.base + name + (BUILD && BUILD !== "dev" ? "?v=" + encodeURIComponent(BUILD) : "?t=" + Date.now()); }

  var CBSEQ = 0;
  /* أي await في البوت لازم يقع في وقت معقول — تاب بيتجمّد أسوأ من تاب بيقول «مش متاح» */
  function withT(p, ms, label) {
    return new Promise(function (res, rej) {
      var done = false;
      var tm = setTimeout(function () { if (!done) { done = true; rej(new Error("timeout:" + (label || ""))); } }, ms);
      Promise.resolve(p).then(function (v) { if (done) return; done = true; clearTimeout(tm); res(v); },
        function (e) { if (done) return; done = true; clearTimeout(tm); rej(e); });
    });
  }
  function fetchJSON(name, onProgress) {
    if (D.cache[name]) return Promise.resolve(D.cache[name]);
    if (D.pending[name]) return D.pending[name];
    try { if (window.__LQ_JSON && window.__LQ_JSON[name]) return window.__LQ_JSON[name]; } catch (e) {}
    var bust = url(name) + "&cb=" + (++CBSEQ) + Date.now().toString(36);
    D.pending[name] = withT(fetch(bust, { cache: "force-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      if (!onProgress || !r.body || !r.body.getReader) return r.json();
      var total = +(r.headers.get("content-length") || 0), got = 0, chunks = [];
      var reader = r.body.getReader();
      function pump() {
        return reader.read().then(function (res) {
          if (res.done) {
            var buf = new Uint8Array(got), off = 0;
            chunks.forEach(function (c) { buf.set(c, off); off += c.length; });
            return JSON.parse(new TextDecoder("utf-8").decode(buf));
          }
          chunks.push(res.value); got += res.value.length;
          if (total) onProgress(Math.min(0.99, got / total));
          return pump();
        });
      }
      return pump();
    }).then(function (j) { D.cache[name] = j; delete D.pending[name]; return j; }), 12000, name)
      .catch(function (e) { delete D.pending[name]; throw e; });
    return D.pending[name];
  }

  /* IndexedDB المشترك مع الموقع: نفس المخزن اللي الموقع بيحط فيه فهرس البحث */
  var idbP = null;
  function idbOpen() {
    if (idbP) return idbP;
    idbP = new Promise(function (res, rej) {
      try {
        var r = indexedDB.open("aqar-idx", 1);
        r.onupgradeneeded = function () { try { r.result.createObjectStore("kv"); } catch (e) {} };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      } catch (e) { rej(e); }
    }).catch(function () { return null; });
    return idbP;
  }
  function idbGet(k) {
    return idbOpen().then(function (db) {
      if (!db) return null;
      return new Promise(function (res) {
        try {
          var t = db.transaction("kv", "readonly").objectStore("kv").get(k);
          t.onsuccess = function () { res(t.result || null); };
          t.onerror = function () { res(null); };
        } catch (e) { res(null); }
      });
    }).catch(function () { return null; });
  }
  function idbPut(k, v) {
    return idbOpen().then(function (db) {
      if (!db) return 0;
      return new Promise(function (res) {
        try {
          var t = db.transaction("kv", "readwrite").objectStore("kv").put(v, k);
          t.onsuccess = function () { res(1); };
          t.onerror = function () { res(0); };
        } catch (e) { res(0); }
      });
    }).catch(function () { return 0; });
  }

  /* ------------------------------------------------- offers search index */
  var IX = null, IX_P = null;
  /* «نون مينتس — ٢٠ دقيقة» و«نون مينتس» نفس المتجر — نشيل زينة وقت التسليم */
  function cleanStore(s) {
    return String(s || "").replace(/\s*[\u2014\u2013-]\s*[\u0660-\u0669\d]+\s*\S*\s*$/, "").trim();
  }
  /* كلمات الحجم اللي بتتشال عشان نعرف إذا كان نفس الصنف مكرر */
  var SIZE_WORDS = { "جم": 1, "جرام": 1, "جرامات": 1, "كجم": 1, "كيلو": 1, "كيلوجرام": 1, "لتر": 1, "مل": 1, "مليلتر": 1, "ميللى": 1, "ميللي": 1, "قطعه": 1, "قطع": 1, "عبوه": 1, "زجاجه": 1, "زجاجات": 1, "كرتون": 1, "كرتونه": 1, "كيس": 1, "علبه": 1, "باكت": 1 };
  function nameSig(n) {
    return tokens(n).filter(function (t) { return !SIZE_WORDS[t] && !/^\d+([.,]\d+)?$/.test(t); }).join(" ");
  }
  /* الحجم الحقيقي: لو الاسم فيه مضاعفة (2*250 · 250 × 4) ناخده من الاسم مش من خانة الحجم */
  function sizeOf(name, field) {
    var nm = String(name || "");
    if (/\d+(?:[.,]\d+)?\s*[\u00D7xX*]\s*\d+(?:[.,]\d+)?\s*[\u0621-\u064A]/.test(nm)) {
      var a = parseSize(nm);
      if (a) return a;
    }
    return parseSize(field || "");
  }
  /* مفتاح «نفس العرض»: نفس المتجر ونفس الصنف ونفس الحجم ونفس السعر.
     لو الحجم مش معروف بنقارن الاسم كامل عشان منتجات بمقاسات مختلفة متندمجش. */
  function dupKey(x) {
    var szk = (x.sz && x.sz.qty != null) ? x.sz.fam + Math.round(x.sz.qty * 1000) : "-";
    var nm = szk === "-" ? tokens(x.name).join(" ") : nameSig(x.name);
    return tokens(cleanStore(x.store)).join(" ") + "|" + nm + "|" + szk + "|" + (x.price == null ? "-" : x.price);
  }
  function prepOffers(rows) {
    var names = new Array(rows.length), stores = new Array(rows.length), sizes = new Array(rows.length), sz = new Array(rows.length);
    var storeSet = {};
    for (var i = 0; i < rows.length; i++) {
      names[i] = tokens(rows[i][0]).join(" ");
      stores[i] = tokens(cleanStore(rows[i][1])).join(" ");
      sizes[i] = tokens(rows[i][6] || "").join(" ");
      sz[i] = sizeOf(rows[i][0], rows[i][6] || "");
      storeSet[stores[i]] = 1;
    }
    var st = {};
    Object.keys(storeSet).forEach(function (name) {
      name.split(" ").forEach(function (t) {
        if (t.length >= 3 && !/^\d+$/.test(t) && t !== "مارت" && t !== "دقيقه" && t !== "متجر" && t !== "ستور") st[t] = 1;
      });
    });
    return { rows: rows, names: names, stores: stores, sizes: sizes, sz: sz, storeNames: Object.keys(storeSet), storeTokens: st, at: Date.now() };
  }
  var LOAD_INFO = null;
  /* فهرس العروض مقسّم ٥٦ جزء (offers/search/part-XX.json) بدل ملف ٦٫٣ ميجا واحد */
  function loadSearchParts(onProgress) {
    var fallback = function () { return fetchJSON("offers/search.json", onProgress); };
    return fetch(url("offers/search/index.json"), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (meta) {
      var parts = (meta && meta.parts) || [];
      if (!parts.length) return fallback();
      var slots = [], next = 0, done = 0, PAR = 8;
      function one() {
        var k = next++;
        if (k >= parts.length) return Promise.resolve();
        return fetch(url("offers/search/" + parts[k].file), { cache: "force-cache" }).then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        }).then(function (rows) {
          slots[k] = rows || [];
          done++;
          if (onProgress) { try { onProgress(Math.min(0.99, done / parts.length)); } catch (e) {} }
          return one();
        });
      }
      var w = [];
      for (var i = 0; i < PAR && i < parts.length; i++) w.push(one());
      return Promise.all(w).then(function () {
        var out = [];
        for (var q = 0; q < slots.length; q++) { var a = slots[q] || []; for (var m = 0; m < a.length; m++) out.push(a[m]); }
        return out;
      });
    }).catch(function () { return fallback(); });
  }
  function loadOffers(onProgress) {
    if (IX) return Promise.resolve(IX);
    if (IX_P) return IX_P;
    var _t0 = nowMs();
    IX_P = getBuild().then(function (b) {
      return idbGet("search:" + b);
    }).then(function (cached) {
      if (cached && cached.length) return prepOffers(cached);
      return loadSearchParts(onProgress).then(function (rows) {
        var ix = prepOffers(rows);
        idbPut("search:" + BUILD, rows);
        return ix;
      });
    }).then(function (ix) {
      if (ix) LOAD_INFO = { ms: Math.round(nowMs() - _t0), at: Date.now() };
      IX = ix; IX_P = null; return ix;
    })
      .catch(function (e) { IX_P = null; throw e; });
    return IX_P;
  }

  /* كلمات مش بتفيد البحث */
  var QSTOP = { "افضل": 1, "احسن": 1, "عرض": 1, "عروض": 1, "سعر": 1, "اسعار": 1, "بكام": 1, "بكم": 1, "كام": 1, "في": 1, "عن": 1, "من": 1, "علي": 1, "على": 1, "عايز": 1, "عاوز": 1, "بدور": 1, "محتاج": 1, "ايه": 1, "ممكن": 1, "لي": 1, "عندكم": 1, "عندك": 1, "ارخص": 1, "رخيص": 1, "نوع": 1, "انواع": 1, "عند": 1, "فيه": 1, "موجود": 1, "هات": 1, "اجيب": 1, "دلوقتي": 1, "النهارده": 1, "لو": 1, "سمحت": 1 };

  function parseQuery(q) {
    var toks = tokens(q).filter(function (t) { return t && !QSTOP[t]; });
    var store = null, sz = parseSize(q);
    var famOnly = null;
    toks = toks.filter(function (t) {
      var u = UNITS[t] || UNITS[stripAl(t)];
      if (u) { if (!famOnly) famOnly = u[0]; return false; }
      return true;
    });
    if (sz && !sz.fam && famOnly) sz.fam = famOnly;
    if (!sz && famOnly) sz = { qty: null, fam: famOnly };
    if (IX && IX.storeTokens) {
      var best = "";
      toks.forEach(function (t) {
        if (t.length >= 3 && IX.storeTokens[t] && t.length > best.length) best = t;
      });
      if (best) store = best;
    }
    return { tokens: toks.filter(function (t) { return t !== store; }), store: store, qty: sz ? sz.qty : null, fam: sz ? sz.fam : null };
  }

  function hasCount(rawName, q) {
    try {
      var re = new RegExp("(^|[^0-9])" + q + "\\s*(\\u00D7|x|X|\\*|\u0642\u0637\u0639\u0629|\u0642\u0637\u0639\u0647|\u0639\u0644\u0628\u0629|\u0639\u0644\u0628\u0647|\u0639\u0628\u0648\u0629|\u0639\u0628\u0648\u0647|\u0632\u062C\u0627\u062C\u0629|\u0632\u062C\u0627\u062C\u0647)");
      return re.test(String(rawName || ""));
    } catch (e) { return false; }
  }
  function sizeMatch(sz, pq) {
    if (!pq.fam) return 1;
    if (!sz || sz.fam !== pq.fam) return 0;
    if (pq.qty == null) return 1;
    var tol = Math.max(0.011, pq.qty * 0.02);
    return Math.abs(sz.qty - pq.qty) <= tol ? 1 : 0;
  }

  function searchOffers(q, opt) {
    opt = opt || {};
    if (!IX) return null;
    var pq = parseQuery(q);
    if (!pq.tokens.length && !pq.store) return { total: 0, items: [], matched: 0, tier: "none" };
    var rows = IX.rows, N = IX.names, S = IX.stores, Z = IX.sizes;
    var full = [], near = [], loose = [];

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], price = r[3];
      if (opt.min != null && (price == null || price < opt.min)) continue;
      if (opt.max != null && (price == null || price > opt.max)) continue;
      if (pq.store && S[i].indexOf(pq.store) < 0) continue;

      var tokName = 0, tokSize = 0, allInName = pq.tokens.length > 0;
      for (var t = 0; t < pq.tokens.length; t++) {
        var tk = pq.tokens[t];
        if (N[i].indexOf(tk) > -1) tokName++;
        else {
          allInName = false;
          if (Z[i].indexOf(tk) > -1) tokSize++;
        }
      }
      var allAnywhere = (tokName + tokSize) === pq.tokens.length;
      if (!allAnywhere) continue;

      var whole = 0;
      for (var w2 = 0; w2 < pq.tokens.length; w2++) {
        var tw2 = pq.tokens[w2];
        if (tw2.length > 2 && new RegExp("(^|[^\\u0621-\\u064A0-9])" + tw2.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^\\u0621-\\u064A0-9]|$)").test(N[i])) whole++;
      }
      var sc = tokName * 10 + tokSize * 8 + whole * 12;
      if (pq.tokens.length && N[i].indexOf(pq.tokens.join(" ")) === 0) sc += 60;
      if (allInName) sc += 20;
      if (pq.store) sc += 15;

      var item = { sc: sc, whole: whole, i: i, name: r[0], store: cleanStore(r[1]), cat: r[2], price: price, old: r[4], url: r[5] || "", size: r[6] || "", sz: IX.sz[i] };
      var nameCount = (pq.fam === "u" && pq.qty != null) ? hasCount(r[0], pq.qty) : false;
      if (sizeMatch(IX.sz[i], pq) || nameCount) full.push(item);
      else near.push(item);
    }

    var tier = full.length ? full : near;
    /* لو فيه نتايج فيها الكلمة كلمة كاملة، نشيل اللي جت من مجرد احتواء («لبن» جوه «لبنانية») */
    var maxTok = 0;
    for (var mt = 0; mt < pq.tokens.length; mt++) if (pq.tokens[mt].length > maxTok) maxTok = pq.tokens[mt].length;
    if (tier.length > 3 && maxTok <= 4) {
      var strong = tier.filter(function (x) { return x.whole > 0; });
      if (strong.length >= 3) tier = strong;
    }
    var tname = full.length ? "full" : (near.length ? "near" : "none");

    function unitPrice(x) {
      if (!x.sz || !x.sz.qty || x.price == null) return Infinity;
      return x.price / x.sz.qty;
    }
    tier.sort(function (a, b) {
      if (tname === "near" && pq.qty != null) {
        var da = (a.sz && a.sz.qty != null) ? Math.abs(a.sz.qty - pq.qty) : 1e9;
        var db = (b.sz && b.sz.qty != null) ? Math.abs(b.sz.qty - pq.qty) : 1e9;
        if (Math.abs(da - db) > 0.001) return da - db;
      }
      var ua = unitPrice(a), ub = unitPrice(b);
      if (ua !== ub) return ua - ub;
      if (b.sc !== a.sc) return b.sc - a.sc;
      return (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price);
    });

    var seen = {}, uniq = [], nDistinct = 0;
    for (var j = 0; j < tier.length; j++) {
      var it = tier[j];
      var k = dupKey(it);
      if (seen[k]) continue;
      seen[k] = 1; nDistinct++;
      if (uniq.length < 400) uniq.push(it);
    }

    var prices = uniq.map(function (x) { return x.price; }).filter(function (p) { return p != null; }).sort(function (a, b) { return a - b; });
    var stores = {}; tier.forEach(function (x) { stores[x.store] = 1; });
    return {
      total: nDistinct, matched: uniq.length, items: uniq,
      min: prices.length ? prices[0] : null,
      max: prices.length ? prices[prices.length - 1] : null,
      med: prices.length ? prices[Math.floor(prices.length / 2)] : null,
      stores: Object.keys(stores), raw: tier, tier: tname,
      store: pq.store, qty: pq.qty, fam: pq.fam, tokens: pq.tokens
    };
  }

  /* ------------------------------------------- أعداد إسلامية من ملفاتها */
  var ADHKAR = null, HADBOOKS = null, ISL_P = null;
  var ADHKAR_URL = "https://raw.githubusercontent.com/ilaaltalathum/aqar-assets/main/data/adhkar-audio.json";
  var HADITH_URL = "https://raw.githubusercontent.com/ilaaltalathum/aqar-assets/main/data/hadith/manifest.json";
  function loadIslamicNums() {
    if (ISL_P) return ISL_P;
    /* fetch واحد بس مش مضمون: الموقع نفسه بيقرا نفس ملف الأذكار، والرد بيتشارك فبيبقى مقروء.
       فبنحاول، ولو الجسم مقروء أو فشل نجيب نسخة بكاش-باستر. */
    function grab(u) {
      function one(url) {
        return fetch(url, { cache: "force-cache" }).then(function (r) {
          if (!r || !r.ok) throw new Error("bad " + (r && r.status));
          if (r.bodyUsed) throw new Error("used");
          return r.json();
        });
      }
      return one(u).catch(function () {
        return one(u + (u.indexOf("?") < 0 ? "?" : "&") + "cb=" + Date.now());
      }).catch(function () { return null; });
    }
    ISL_P = Promise.all([grab(ADHKAR_URL), grab(HADITH_URL)]).then(function (a) {
      var ad = a[0], hb = a[1];
      if (ad && ad.sections && ad.sections.length) {
        var clips = 0;
        ad.sections.forEach(function (x) { clips += (x.clips || []).length; });
        ADHKAR = { sections: ad.sections.length, clips: clips };
      }
      if (hb && hb.books && hb.books.length) HADBOOKS = hb.books.length;
      return { adhkar: ADHKAR, books: HADBOOKS };
    });
    return ISL_P;
  }
  /* الأرقام الصغيرة بالكلام — «٩» في الخط ده بتتقري زي «٠» */
  function wordNum(n) {
    var w = { 1: "واحد", 2: "اتنين", 3: "تلاتة", 4: "أربعة", 5: "خمسة", 6: "ستة", 7: "سبعة", 8: "تمانية", 9: "تسعة", 10: "عشرة" };
    return w[+n] || fmt(n);
  }
  function wordNumF(n) {
    var w = { 1: "واحدة", 2: "اتنين", 3: "تلاتة", 4: "أربعة", 5: "خمس", 6: "ست", 7: "سبع", 8: "تمن", 9: "تسع", 10: "عشر" };
    return w[+n] || fmt(n);
  }
  /* قاعدة الأرقام: أي عدد أقل من ١٠٠ يتكتب بالكلام (الرقم الصغير في الخط ده بيتقري زي صفر)،
     وأي عدد ١٠٠ أو أكتر يفضل رقم. مفيش رقم ثابت في الكود — دي بس طريقة كتابة الرقم. */
  function arWords(n) {
    n = Math.floor(+n);
    if (isNaN(n) || n < 0 || n > 99) return fmt(n);
    if (n === 0) return "صفر";
    var u = ["", "واحد", "اتنين", "تلاتة", "أربعة", "خمسة", "ستة", "سبعة", "تمانية", "تسعة"];
    var te = { 1: "حداشر", 2: "اتناشر", 3: "تلاتاشر", 4: "أربعتاشر", 5: "خمستاشر", 6: "ستاشر", 7: "سبعتاشر", 8: "تمنتاشر", 9: "تسعتاشر" };
    var dz = { 2: "عشرين", 3: "تلاتين", 4: "أربعين", 5: "خمسين", 6: "ستين", 7: "سبعين", 8: "تمنين", 9: "تسعين" };
    if (n === 10) return "عشرة";
    if (n < 10) return u[n];
    if (n < 20) return te[n - 10];
    var dd = Math.floor(n / 10), uu = n % 10;
    return (uu ? u[uu] + " و" : "") + dz[dd];
  }
  function numText(n) { n = +n; return (isNaN(n)) ? fmt(n) : ((n < 100) ? arWords(n) : fmt(n)); }

  /* ------------------------------------------------------------ مستعمل */
  var USED = null;
  function loadUsed() {
    if (USED) return Promise.resolve(USED);
    return fetchJSON("used-results/used.json").then(function (d) {
      USED = (d && d.items) || [];
      return USED;
    }).catch(function () { USED = []; return USED; });
  }
  var USED_STOP = { "مستعمل": 1, "مستعمله": 1, "عايز": 1, "فيه": 1, "فين": 1, "للبيع": 1, "بيع": 1, "عندكم": 1, "بتاع": 1, "ايه": 1, "في": 1, "من": 1, "علي": 1, "لو": 1, "عاوز": 1, "محتاج": 1, "بحتاج": 1, "ابيع": 1, "عندك": 1 };
  /* مرادفات البحث: «عربية» لازم تلاقي «سيارات» وهكذا */
  var USED_SYN = [
    ["عربيه", "عربيات", "سياره", "سيارات", "اتوموبيل", "مركبات", "عجله"],
    ["موتوسيكل", "موتوسيكلات", "دراجه", "دراجات", "سكوتر", "بسكليت"],
    ["تليفون", "تليفونات", "موبايل", "موبايلات", "هاتف", "هواتف", "تابلت", "تابلوه", "ايفون", "سامسونج"],
    ["تلاجه", "ثلاجه", "ثلاجات", "ديب فريزر"],
    ["غساله", "غسالات", "غساله اطباق", "غسيل"],
    ["تكييف", "تكييفات", "مكيف", "مكيفات"],
    ["مروحه", "مراوح"],
    ["سرير", "سراير", "اسره"],
    ["مرتبه", "مراتب"],
    ["كنبه", "كنب", "انتريه", "صالون", "اوضه نوم", "غرفه نوم"],
    ["دهب", "ذهب", "مجوهرات", "مشغولات"],
    ["لابتوب", "لاب توب", "كمبيوتر", "كمبيوترات", "شاشه", "شاشات", "طابعه", "طابعات", "بي سي"],
    ["بلايستيشن", "بلاي ستيشن", "playstation", "اكس بوكس", "xbox", "العاب", "لعبه", "جيم"],
    ["مشايه", "تريدميل", "treadmill", "رياضه", "رياضة", "لياقه", "دمبل", "اثقال"],
    ["كتب", "كتاب", "روايه", "روايات"],
    ["طبيخ", "طبخ", "حله", "حلة", "مطبخ", "ادوات منزليه"]
  ];
  function usedExpand(t) {
    for (var i = 0; i < USED_SYN.length; i++) if (USED_SYN[i].indexOf(t) > -1) return USED_SYN[i];
    return [t];
  }
  function usedAnswer(q) {
    return loadUsed().then(function (list) {
      var toks = norm(q).split(" ").filter(function (t) { return t.length > 1 && !USED_STOP[t]; });
      var hits = [];
      list.forEach(function (it) {
        var hay = norm([it.title, it.category, it.condition].join(" "));
        var ok = toks.length > 0;
        for (var i = 0; i < toks.length && ok; i++) {
          var exp = usedExpand(toks[i]), got = false;
          for (var j = 0; j < exp.length; j++) { if (hay.indexOf(exp[j]) > -1) { got = true; break; } }
          if (!got) ok = false;
        }
        if (ok) hits.push(it);
      });
      var total = (COUNTS && COUNTS.used != null && !isNaN(COUNTS.used)) ? +COUNTS.used : list.length;
      var head = "قسم المستعمل فيه " + fmt(total) + " إعلان دلوقتي";
      var blocks = [];
      var qshow = toks.length ? toks.join(" ") : q;
      if (toks.length && hits.length) {
        blocks.push({ t: "p", v: head + "، وفي " + fmt(hits.length) + " مطابق لـ«" + qshow + "»:" });
      } else if (toks.length) {
        /* مفيش مطابق: نقول الأقسام اللي فيها إعلانات فعلًا */
        var byCat = {}, order = [];
        list.forEach(function (it) {
          var c = (it.category || "").trim() || "أقسام تانية";
          if (byCat[c] == null) { byCat[c] = 0; order.push(c); }
          byCat[c]++;
        });
        order.sort(function (a, b) { return byCat[b] - byCat[a]; });
        var parts = order.slice(0, 6).map(function (c) { return c + " (" + fmt(byCat[c]) + ")"; });
        blocks.push({ t: "p", v: "مفيش «" + qshow + "» في المستعمل دلوقتي. " + head.replace("قسم المستعمل فيه ", "وفيه ") + " في أقسام تانية: " + parts.join(" · ") + "." });
        blocks.push({ t: "p", v: "أحدث الإعلانات:" });
      } else {
        blocks.push({ t: "p", v: head + " — دي أحدث الإعلانات:" });
      }
      var pick = (hits.length ? hits : list).slice(0, 4);
      if (pick.length) blocks.push({ t: "cards", v: pick.map(function (it) {
        return {
          title: cap(it.title, 62),
          meta: [it.city, it.source, it.posted_raw].filter(Boolean).join(" · "),
          price: it.price,
          link: it.url ? { label: "الإعلان ↗", href: it.url } : null
        };
      }) });
      blocks.push({ t: "chips", v: ["مستعمل موبايل", "مستعمل لابتوب", "أرخص لبن"] });
      return { blocks: blocks };
    });
  }

  /* --------------------------------------------------------------- عقارات */
  var APT = null;
  function buildApt(list, updated, count) {
    var byArea = {};
    /* المناطق بالأسماء العربية بس — الفهرس فيه نسخ لاتينية لنفس المناطق */
    list.forEach(function (a) { var n = a.area_name || ""; if (n && /[\u0621-\u064A]/.test(n)) byArea[n] = (byArea[n] || 0) + 1; });
    var areas = Object.keys(byArea).sort(function (x, y) { return byArea[y] - byArea[x]; });
    /* العدد دايمًا من العناصر المحمّلة نفسها، مش من حقل ممكن يكون قديم */
    return { list: list, areas: areas, byArea: byArea, updated: updated || "", count: list.length || count || 0 };
  }
  var APT_P = null;
  var APT_FAIL = { blocks: [{ t: "p", v: "بيانات العقارات مش راضية تتحمّل دلوقتي. جرّب تحديث الصفحة وأنا أدور تاني." }] };
  function fromDataFile(name) {
    return fetchJSON(name).then(function (d) {
      var list = ((d && d.apartments) || []).map(function (a) {
        return { title: a.title, price: a.price, area: a.area_sqm, area_name: a.area, rooms: a.rooms,
                 deal: a.deal, source: a.source, source_url: a.link, description: a.description };
      });
      if (!list.length) throw new Error("empty " + name);
      return buildApt(list, d && d.apartments_updated, d && d.apartments_count);
    });
  }
  /* المصادر بالترتيب — والموقع غيّر أسماء ملفاته قبل كده، فبنحاول التلاتة */
  function loadApts() {
    if (APT) return Promise.resolve(APT);
    if (APT_P) return APT_P;                       /* طلب واحد مشترك مهما اتسأل في نفس اللحظة */
    APT_P = fetchJSON("apt/index.json").then(function (d) {
      var items = (d && d.items) || [];
      if (!items.length) throw new Error("empty apt/index.json");
      APT = buildApt(items, d && d.generated_at, d && d.count);
      return APT;
    }).catch(function () { return fromDataFile("data.json"); })
      .catch(function () { return fromDataFile("data-core.json"); })
      .catch(function () { return fetchJSON("apt/index.json").then(function (d) {
        var items = (d && d.items) || [];
        if (!items.length) throw new Error("empty retry");
        APT = buildApt(items, d && d.generated_at, d && d.count);
        return APT;
      }); })
      .then(function (v) { APT_P = null; return v; }, function (e) { APT_P = null; throw e; });
    return APT_P;
  }
  function customAreas() { return LSget("lq_areas_v1", []); }
  function addCustomArea(name, geo) {
    var a = customAreas();
    if (!a.some(function (x) { return norm(x.n) === norm(name); })) {
      a.push({ n: name, lat: geo && geo.lat, lon: geo && geo.lon, t: Date.now() });
      LSset("lq_areas_v1", a);
    }
    return a;
  }
  function allAreas() {
    return unique(((APT && APT.areas) || []).concat(customAreas().map(function (x) { return x.n; })));
  }
  function searchApts(o) {
    if (!APT) return null;
    o = o || {};
    var list = APT.list.filter(function (a) {
      if (o.deal && o.deal !== "all" && a.deal && a.deal !== o.deal) return false;
      /* نوع العقار: «شقة» ماينفعش ترجّع مقابر/مدافن حتى لو المنطقة اتطابقت */
      if (o.kind && a.kind && a.kind !== o.kind) return false;
      /* الداتا فيها مصانع/مقابر متصنّفة land أو shop — العنوان هو الحكم */
      if (o.excludeRe && o.excludeRe.test(String(a.title || ""))) return false;
      if (o.area) {
        var hay = norm([a.area_name, a.sub_area, a.title, a.description].join(" "));
        if (hay.indexOf(norm(o.area)) < 0) return false;
      }
      if (o.max != null && (a.price == null || a.price > o.max)) return false;
      if (o.min != null && (a.price == null || a.price < o.min)) return false;
      if (o.rooms != null && (a.rooms == null || a.rooms < o.rooms)) return false;
      if (o.q) {
        var h2 = norm([a.title, a.area_name, a.description].join(" "));
        if (h2.indexOf(norm(o.q)) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) { return (a.price || Infinity) - (b.price || Infinity); });
    /* المنطقة بالاسم الأول، واللي اتطابق من العنوان/الوصف بس يبقى «قريب» ومتقولش عليه إنه في المنطقة */
    var A = o.area ? norm(o.area) : "";
    var exact = A ? list.filter(function (a) { return norm(a.area_name || "") === A || norm(a.sub_area || "") === A; }) : list;
    var near = A ? list.filter(function (a) { return exact.indexOf(a) < 0; }) : [];
    var main = exact.length ? exact : list;
    /* سعر مش منطقي: أقل من ١٠٠ ج.م للمتر في أرض/محل مستحيل في مصر — غالبًا سعر متر أو إيجار مكتوب غلط.
       ممنوع نستخدمه في «أرخصها»، وبيتوسم على الكارت بدل ما يختفي. */
    list.forEach(function (a) {
      var sq = a.size_m2 || a.area_sqm || a.size || a.area;
      var _ppm = a.ppm || ((a.price && sq) ? a.price / sq : null);
      a.__suspect = !!(a.price_flag || (_ppm && _ppm < 100 && (a.kind === "land" || a.kind === "shop")));
    });
    var main2 = main.filter(function (a) { return !a.__suspect; });
    var prices = main2.map(function (a) { return a.price; }).filter(function (p) { return p != null; });
    return { total: list.length, exact: exact, near: near, items: exact.concat(near).slice(0, 6), min: prices.length ? Math.min.apply(null, prices) : null, all: list };
  }

  /* ------------------------------------------------------ خدمات ووظائف */
  function civicLoad() {
    return Promise.all([
      fetchJSON("jobs.json").catch(function () { return []; }),
      fetchJSON("initiatives.json").catch(function () { return []; }),
      fetchJSON("health.json").catch(function () { return []; }),
      fetchJSON("courses.json").catch(function () { return []; }),
      fetchJSON("gov-services.json").catch(function () { return []; }),
      fetchJSON("gov-jobs.json").catch(function () { return []; }),
      fetchJSON("gov-housing.json").catch(function () { return []; }),
      (window.__countsP = window.__countsP || fetchJSON("counts.json")).catch(function () { return {}; }),
      fetchJSON("gold.json").catch(function () { return {}; }),
      fetchJSON("fx.json").catch(function () { return {}; })
    ]).then(function (r) {
      function arr(x) { return Array.isArray(x) ? x : (x && x.items) || []; }
      return {
        jobs: arr(r[0]), init: arr(r[1]), health: arr(r[2]), courses: arr(r[3]),
        gov: arr(r[4]), govjobs: arr(r[5]), housing: arr(r[6]),
        counts: r[7] || {}, gold: r[8] || {}, fx: r[9] || {}
      };
    });
  }
  var CIV = null;
  var COUNTS = null;   /* آخر counts.json اتحمّل — الأرقام المعروضة منه بالحرف */
  function loadCivic() {
    if (CIV) { if (!COUNTS && CIV.counts) COUNTS = CIV.counts; return Promise.resolve(CIV); }
    return civicLoad().then(function (c) { CIV = c; if (c && c.counts) COUNTS = c.counts; return c; });
  }
  function matchList(list, q, fields, limit) {
    var toks = norm(q).split(" ").filter(function (t) { return t.length > 1; });
    if (!toks.length) return [];
    var out = [];
    list.forEach(function (x) {
      var hay = norm(fields.map(function (f) { return x[f]; }).filter(Boolean).join(" "));
      var sc = 0;
      for (var i = 0; i < toks.length; i++) { if (hay.indexOf(toks[i]) > -1) sc += 10; else return; }
      out.push({ sc: sc, x: x });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out.slice(0, limit || 4).map(function (o) { return o.x; });
  }

  /* --------------------------------------------------------- أدوات خارجية */
  /* كل أداة: مجانية، بدون مفتاح، وبترجع نتيجة أو null. مفيش أي دفع. */
  var TOOLS = {
    wiki: function (q) {
      var u = "https://ar.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
        encodeURIComponent(q) + "&srlimit=1&format=json&origin=*";
      return fetch(u, { cache: "force-cache" }).then(function (r) { return r.json(); }).then(function (j) {
        var hit = j && j.query && j.query.search && j.query.search[0];
        if (!hit) return null;
        return fetch("https://ar.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(hit.title), { cache: "force-cache" })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (s) {
            if (!s || !s.extract) return null;
            return { title: s.title, extract: s.extract, url: (s.content_urls && s.content_urls.desktop && s.content_urls.desktop.page) || "" };
          });
      }).catch(function () { return null; });
    },
    weather: function (place) {
      var lat = 30.0444, lon = 31.2357, name = "القاهرة";
      if (place && /اسكندري|إسكندري|alex/i.test(place)) { lat = 31.2001; lon = 29.9187; name = "الإسكندرية"; }
      var u = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
        "&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=Africa%2FCairo&forecast_days=1";
      return fetch(u, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.current) return null;
        return { name: name, t: j.current.temperature_2m, h: j.current.relative_humidity_2m, max: j.daily && j.daily.temperature_2m_max && j.daily.temperature_2m_max[0], min: j.daily && j.daily.temperature_2m_min && j.daily.temperature_2m_min[0] };
      }).catch(function () { return null; });
    },
    geo: function (name) {
      var u = "https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=ar&q=" +
        encodeURIComponent(name + " مصر");
      return fetch(u, { headers: { "Accept": "application/json" } }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.length) return null;
        return { lat: +j[0].lat, lon: +j[0].lon, label: j[0].display_name || "" };
      }).catch(function () { return null; });
    },
    worker: function (payload) {
      if (!CFG.worker) return Promise.resolve(null);
      var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
      return fetch(CFG.worker, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(payload), signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (r.status === 429) { RL.limited = true; return null; }
        return r.ok ? r.json() : null;
      }).then(function (j) { if (timer) clearTimeout(timer); return j; })
        .catch(function () { if (timer) clearTimeout(timer); return null; });
    }
  };

  /* ------------------------------------------------------- فهم الكلام */
  var KW = {
    about: ["انت مين", "مين انت", "الموقع ده", "الموقع دا", "ازاي استخدم", "ازاى استخدم", "ايه ده", "شرح", "عرفني", "بتعمل ايه", "فايده", "اهميه", "مميزات", "ليه الموقع", "موقع ايه"],
    addarea: ["ضيف منطقه", "اضف منطقه", "منطقه جديده", "ضيف حي", "اضيف منطقه", "ضيفلي منطقه", "منطقه تانيه", "منطقة جديدة"],
    offers: ["عرض", "عروض", "ارخص", "ارخص", "سعر", "بكام", "بكم", "اشتري", "منين", "متجر", "سوبر", "بقاله", "خصم", "تخفيض", "كام"],
    apts: ["شقه", "شقق", "ايجار", "تمليك", "عقار", "عقارات", "سكن", "غرفه", "اوضه", "للسكن",
           "ارض", "اراضي", "قطعه ارض", "قطعة ارض", "فدان", "محل", "محلات", "مصنع", "مخزن", "جراج", "فيلا", "دوبلكس", "مقبره", "مدفن"],
    jobs: ["وظيفه", "وظايف", "وظائف", "شغل", "توظيف", "جوب", "كارير", "فرصه عمل", "remote", "ريمونت"],
    govjobs: ["وظايف حكوميه", "وظائف حكومية", "تعيين", "حكومه", "البنك المركزي", "جهه حكوميه"],
    courses: ["كورس", "كورسات", "تدريب", "دبلومه", "منحه", "مبادره", "مبادرات", "منح"],
    health: ["تحليل", "مستشفي", "قافله", "صحه", "تامين", "عياده", "دكتور", "صحيه"],
    govsvc: ["شهاده", "استخراج", "خدمه", "خدمات", "بطاقه", "رخصه", "سجل", "ورق", "ميلاد"],
    housing: ["سكن لكل المصريين", "اسكان اجتماعي", "اسكان", "وحدات سكنيه", "مشروع سكن"],
    gold: ["ذهب", "دهب", "عيار", "مصوغات", "سبيكه", "جرام الذهب", "جنيه الذهب"],
    fx: ["دولار", "يورو", "عمله", "تحويل", "ريال", "درهم", "سعر الدولار"],
    weather: ["الجو", "طقس", "حراره", "مطر", "درجه الحراره", "برد", "حر"]
  };
  var TAB_NAMES = { apts: "العقارات", offers: "العروض", jobs: "الوظايف", govjobs: "الوظايف الحكومية", initiatives: "المبادرات", health: "الصحة", govsvc: "الخدمات الحكومية", courses: "الكورسات", housing: "الإسكان", gold: "الذهب", fx: "العملات", islamic: "إسلامي", radio: "الراديو", hajj: "الحج", news: "الأخبار", clothes: "الملابس", jewel: "المشغولات", cmp: "المقارنات", nafsi: "نفسي" };

  /* كلمة قصيرة زي «عمله» كانت بتطابق جوه «مستعمله» — بنطابقها كلمة كاملة (و«ال» مسموحة قبلها) */
  function kwHit(n, w) {
    var nw = norm(w);
    if (nw.indexOf(" ") > -1) return n.indexOf(nw) > -1;
    if (nw.length <= 5) return new RegExp("(^|\\s)(ال)?" + nw + "($|\\s)").test(n);
    return n.indexOf(nw) > -1;
  }
  function detectIntent(t) {
    var n = norm(t), best = null, bestScore = 0;
    if (/(?:^|\s)(?:ال)?مستعمل(?:ه)?(?:\s|$)|قسم المستعمل|بيع مستعمل/.test(n)) return "used";
    if (/(تبرع|تبرعات|اتبرع|أتبرع|جمعي|جمعيات|صدق|زكا|زكاه|دور ايتام|ايتام|خيري)/.test(n)) return "donations";
    if (/(اقسام العروض|أقسام العروض|فئات العروض|تصنيفات العروض|اقسام العرض|أقسام العرض)/.test(n)) return "offers_cats";
    if (/(كام|كم) (صنف|قطعة|قطعه) (في |فى )?(قسم |تصنيف )?(ملابس|احذيه|أحذية|اكسسوارات|إكسسوارات|شنط|بقاله|بقالة|منظفات|مراتب|الكترونيات|إلكترونيات|مشروبات|البان|ألبان)/.test(n)) return "offers_cat_one";
    if (/(ملابس|هدوم|براند|برند|مقاس|لبس|فساتين|جزمه|جزمة|شنطه|شنطة)/.test(n)) return "clothes";
    if (/(قنوات|تلفزيون|اقسام)/.test(n)) return "about";
    Object.keys(KW).forEach(function (k) {
      var s = 0, wgt = (k === "gold") ? 3 : 1;
      KW[k].forEach(function (w) { if (kwHit(n, w)) s += (w.split(" ").length + 1) * wgt; });
      if (s > bestScore) { bestScore = s; best = k; }
    });
    /* «شقة» + اسم منطقة معروفة = عقارات، حتى لو كلمة زي «أرخص» شدّت ناحية العروض */
    if (KW.apts.some(function (w) { return kwHit(n, w); })) {
      var hitArea = false;
      try { hitArea = allAreas().some(function (a) { var an = norm(a); return an && an.length > 2 && n.indexOf(an) > -1; }); } catch (e) {}
      if (hitArea || /(^|\s)(ارخص|اقل)\s+(ال)?(شقه|شقق|ايجار|تمليك)/.test(n)) return "apts";
    }
    if (/^(سلام|هاي|اهلا|ازيك|صباح|مساء|شكرا|تسلم|تمام|ماشي|اوك|ok|thanks)/.test(n)) return "smalltalk";
    if (/^(ايوه|أيوه|اه|ايوة|لأ|لا|لاء|ماشي|تمام|اوك|ok)\b/.test(n) && bestScore === 0) return "affirm";
    return bestScore > 0 ? best : null;
  }

  var NUMW = { "مليون": 1e6, "مليونين": 2e6, "الف": 1e3, "ألف": 1e3, "الفين": 2e3, "ألفين": 2e3, "نص": 0.5, "ربع": 0.25 };
  function parseMoney(txt) {
    var t = arDigits(String(txt)).replace(/,/g, "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
    t = t.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    var m = t.match(/(\d+(?:\.\d+)?)\s*(مليون|مليونين|الف|ألف|الفين|ألفين|k|K)?/g);
    if (!m) return null;
    var nums = [];
    m.forEach(function (s) {
      var mm = s.match(/(\d+(?:\.\d+)?)\s*(مليون|مليونين|الف|ألف|الفين|ألفين|k|K)?/);
      if (!mm) return;
      var v = parseFloat(mm[1]);
      var unit = mm[2] || "";
      if (/مليون/.test(unit)) v *= 1e6;
      else if (/مليونين/.test(unit)) v = v * 1e6;
      else if (/الف|ألف|k|K/.test(unit)) v *= 1e3;
      if (v >= 5) nums.push(Math.round(v));
    });
    return nums.length ? nums : null;
  }
  function parseBudget(txt) {
    var n = norm(txt), nums = parseMoney(txt);
    if (!nums) return null;
    /* رقم لوحده مش ميزانية: «زبادي 12 قطعه» الكميه مش سعر */
    var cue = /(تحت|اقل|لحد|حدود|مش اكتر|في حدود|بحد اقصي|بحد اقصي|max|ميزانيه|جنيه|ج\.م|بسعر)/.test(n);
    if (!cue) return null;
    if (/(تحت|اقل|لحد|حدود|مش اكتر|في حدود|بحد اقصي|max|ميزانيه)/.test(n)) return { max: nums[0] };
    if (/(فوق|اكتر|min)/.test(n) && nums.length === 1) return { min: nums[0] };
    if (nums.length >= 2) return { min: Math.min(nums[0], nums[1]), max: Math.max(nums[0], nums[1]) };
    return { max: nums[0] };
  }
  function parseRooms(txt) {
    var n = norm(txt);
    if (/غرفتين|اوضتين/.test(n)) return 2;
    if (/تلات|ثلاث|٣/.test(n) && /غرف|اوض/.test(n)) return 3;
    var m = n.match(/(\d)\s*(غرف|اوض|أوض)/);
    return m ? +m[1] : null;
  }
  function parseDeal(txt) {
    var n = norm(txt);
    if (/ايجار|للايجار|ايجار شهري|rent/.test(n)) return "rent";
    if (/تمليك|للبيع|بيع|شرا|sale/.test(n)) return "sale";
    return null;
  }
  function parseArea(txt) {
    var areas = allAreas(), n = norm(txt), found = null;
    areas.forEach(function (a) { var na = norm(a); if (na && n.indexOf(na) > -1) found = a; });
    return found;
  }
  /* منطقة اتسمّت بالاسم ومش عندنا إعلانات فيها — نرد عليها بالحقيقة بدل ما نجاوب على منطقة تانية */
  function parseAreaNamed(txt) {
    var m = String(txt || "").match(/(?:^|\s)في\s+([^\s،,.؟!]{3,20})/);
    if (!m) return null;
    var w = m[1].replace(/^(ال)?/, function (x) { return x; });
    if (/^(نفسه|حدود|منطقة|القاهرة|الجيزة|مصر|الموقع|العروض|الوظايف|الاخبار|الأخبار)$/.test(w)) return null;
    return w;
  }

  /* ------------------------------------------------ حدود الـworker المحلية */
  var RL = { max: 25, hourKey: null, n: 0, warned: false };
  function rlKey() { return "lq-rl-" + Math.floor(Date.now() / 3600e3); }
  function rlLoad() {
    var k = rlKey();
    if (RL.hourKey === k) return RL.n;
    RL.hourKey = k; RL.n = 0;
    try { RL.n = +(localStorage.getItem(k) || 0) || 0; } catch (e) {}
    return RL.n;
  }
  function rlBump() {
    rlLoad(); RL.n++;
    try { localStorage.setItem(rlKey(), String(RL.n)); } catch (e) {}
  }
  function rlLeft() { return Math.max(0, RL.max - rlLoad()); }

  /* حارس الأرقام: أي سعر في رد الـLLM لازم يكون موجود فعلًا في search.json */
  function distinctProducts() {
    if (!IX || !IX.rows) return null;
    if (IX._prods != null) return IX._prods;
    var m = {};
    for (var i = 0; i < IX.rows.length; i++) {
      var n = String(IX.rows[i][0] || "").trim();
      if (n) m[n] = 1;
    }
    IX._prods = Object.keys(m).length;
    return IX._prods;
  }
  function offersCountText() {
    if (COUNTS && COUNTS.offers != null && !isNaN(COUNTS.offers)) return fmt(+COUNTS.offers);
    var u = distinctProducts();
    if (u != null) return fmt(u) + " (تقديري)";
    return "مش متاح دلوقتي";
  }
  function distinctStores() {
    if (!IX || !IX.rows) return null;
    if (IX._storesN != null) return IX._storesN;
    var m = {};
    for (var i = 0; i < IX.rows.length; i++) {
      var st = String(IX.rows[i][1] || "").trim();
      if (st) m[st] = 1;
    }
    IX._storesN = Object.keys(m).length;
    return IX._storesN;
  }
  function priceSet() {
    if (!IX || !IX.rows) return null;
    if (IX._pset) return IX._pset;
    var st = {};
    for (var i = 0; i < IX.rows.length; i++) {
      var p = +IX.rows[i][3], o = +IX.rows[i][4];
      if (p > 0) st[Math.round(p * 100)] = 1;
      if (o > 0) st[Math.round(o * 100)] = 1;
    }
    IX._pset = st;
    return st;
  }
  function arNum(t) {
    return String(t == null ? "" : t)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/\u066C/g, ",").replace(/\u066B/g, ".");
  }
  function numGuard(ans) {
    var a = String(ans || ""), ps = priceSet();
    if (!ps) return a;
    var flat = arNum(a);
    var re = /(\d[\d.,]*)\s*(?:ج\.?\s?م|جنيه|EGP)/gi, m, bad = 0;
    while ((m = re.exec(flat))) {
      var v = parseFloat(String(m[1]).replace(/,/g, ""));
      if (!isFinite(v)) continue;
      if ((Math.round(v * 100) in ps) || (Math.round(v) in ps)) continue;
      bad++;
    }
    return bad ? null : a;
  }

  /* --------------------------------------------------- المسار النفسي */
  var PSY = {
    on: false, step: 0, hist: [], off: false, started: false, exDone: false, recDone: false, closed: false,
    content: [
      { label: "رحلة الاتزان — الرحلة الأصلية", href: "https://oracleapex.com/ords/r/rehlet_alettezan/rehlet-alettezan/home" },
      { label: "خلاصة الاتزان — ملخصات مركّزة", href: "https://ilaaltalathum.github.io/ittizan/" }
    ],
    maxSteps: 6, contentShown: false
  };
  if (CFG.psych && CFG.psych.length) PSY.content = CFG.psych.slice(0, 6);
  var PSY_DISC = "أنا مساعد مش أخصائي — الكلام ده دعم ومهارات. ولو حسّيت إن الموضوع أكبر من كده، خط الصحة النفسية 16328، وللطوارئ 123.";
  var PSY_HOTLINE = { label: "خط نجدة الصحة النفسية: 16328", href: "tel:16328" };
  var PSY_EMERG = { label: "الإسعاف والطوارئ: 123", href: "tel:123" };
  var PSY_PLAT = { label: "المنصة الوطنية للصحة النفسية", href: "https://mentalhealth.mohp.gov.eg/" };
  var PSY_KW = /(نفسي|نفسيا|قلق|اكتئاب|مكتئب|توتر|متوتر|مخنوق|مضايق|وحيد|لوحدي|مش قادر انام|مش عارف انام|ارق|وسواس|خوف|رهاب|رهبه|حزين|ضيقه|بكيت|منهار|مش قادر اكمل|ثقتي في نفسي|تقدير الذات|محتاج دعم نفسي|عايز اتكلم مع حد|فضفضه)/;
  var PSY_CRIS = /(انتحار|اقتل نفسي|اذي نفسي|اجرح نفسي|جرح نفسي|مش عايز اعيش|مش عايزه اعيش|انهي حياتي|خلص علي نفسي|افضل ميت|اختفي من الدنيا|بسمع اصوات|بشوف حاجات مش موجوده|حد بيتبعني|بيتحكم فيا|مسيطر عليا|مؤامره عليا|اموت)/;
  var PSY_Q = [
    "إيه أكتر حاجة مضايقاك دلوقتي؟",
    "من إمتى الحالة دي — أيام، أسابيع، ولا أطول؟",
    "بتزيد إمتى؟ في وقت معين، مع ناس معينين، ولا من غير سبب واضح؟",
    "إيه اللي بيخففها شوية لو حصل؟ نوم، خروجة، كلام مع حد، حاجة بتعملها؟"
  ];
  var PSY_FB = [
    "فاهم. أول خطوة إننا نسمّي اللي حاسس بيه بدقة، وأنا معاك في ده.",
    "تمام. المدة بتفرق في اختيار اللي ينفع.",
    "ده مفيد — لما نعرف الحاجة بتيجي إمتى، بنشتغل على الموقف نفسه مش على الحالة كلها.",
    "ده مهم. الحاجات اللي بتخفف شوية لازم نكبّرها في يومك.",
    "خد بالك: اللي بيساعد غالبًا حاجة صغيرة ومتكررة، مش قرار كبير.",
    "وأنا هنا. لو حبيت نكمل، قول «كمّل»، ولو خلاص كفاية قول «خلص»."
  ];
  var PSY_EX = [
    { n: "تنفّس ٤-٦", s: ["اقعد وضهرك مستند.", "شهيق من الأنف ٤ ثواني.", "زفير من البق ٦ ثواني.", "كرر ٦ مرات، ولو دخت ارجع للتنفس العادي."] },
    { n: "تفريغ ٥ دقايق", s: ["افتح نوتة أو ورقة.", "اكتب ٥ دقايق من غير توقف ومن غير تصحيح.", "متقراش اللي كتبته النهاردة."] },
    { n: "أرضية ٥-٤-٣-٢-١", s: ["٥ حاجات شايفها.", "٤ حاجات بتلمسها.", "٣ أصوات سامعها.", "٢ ريحة.", "١ حاجة بتتقبلها."] }
  ];
  function psyCrisis(n) {
    if (!PSY_CRIS.test(n)) return false;
    if (/اموت من (الضحك|الجوع|التعب)/.test(n)) return false;
    return true;
  }
  function psyCrisisAnswer() {
    return { blocks: [
      { t: "p", v: "اللي بتقوله ده مهم، ومش لازم تعدّي بيه لوحدك. لو فيه خطر على حياتك اتصل بـ123 (الإسعاف) حالًا. وللدعم النفسي: 16328 خط الصحة النفسية. وروح لأقرب قسم طوارئ، وقول لحد قريب منك يبقى معاك." },
      { t: "links", v: [PSY_EMERG, PSY_HOTLINE, PSY_PLAT] },
      { t: "p", v: "أنا مساعد ومش بديل عن ده، فمش هكمل معاك المسار النفسي." },
      { t: "chips", v: ["إيه الموقع ده؟", "العروض", "شقة إيجار"] }
    ] };
  }
  function psyGuard(txt) {
    var x = String(txt || "").replace(/[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\u1100-\u11FF]/g, "").replace(/\s{2,}/g, " ").trim();
    if (!x) return "";
    var nx = norm(x);
    /* ممنوع دوا/جرعة */
    if (/(مليجرام|مجم|ملجم|\bmg\b|جرعه|دوا|دواء|مضاد اكتئاب|مهدي|حبوب|ريفو|زولوفت|بروزاك)/.test(nx)) return "";
    /* ممنوع وعود شفاء */
    if (/(هيروح|هتخف|هتشفي|هيبقي تمام|مضمون|هتخلص من القلق خلاص)/.test(nx)) return "";
    /* ممنوع تشخيص */
    if (/(عندك (قلق|اكتئاب|وسواس|اضطراب)|انت مصاب|تشخيصك|حالتك اسمها|ده اكتئاب|ده قلق نفسي)/.test(nx)) return "";
    /* ممنوع أي لوم أو سخرية */
    if (/(استعبط|بتستعبط|اهبل|مجنون|غبي|عبيط|مهبول|متخلف|انتي بتضحك عليا)/.test(nx)) return "";
    return x.slice(0, 700);
  }
  function psyFallback() {
    var i = Math.min(PSY.step, PSY_FB.length - 1);
    return PSY_FB[i];
  }
  function psyExercise() {
    var k = Math.max(0, PSY.step - 2);
    var ex = PSY_EX[k % PSY_EX.length];
    return { t: "p", v: "تمرين نجربه دلوقتي — «" + ex.n + "»:\n" + ex.s.map(function (x, i) { return (i + 1) + ". " + x; }).join("\n") };
  }
  function sitePsychLinks() {
    var p = document.getElementById("panel-nafsi");
    if (!p) return null;
    var out = [];
    [].slice.call(p.querySelectorAll("a.go")).forEach(function (a) {
      var t = String(a.textContent || "").replace(/↗/g, "").trim();
      if (t && a.href) out.push({ label: t, href: a.href });
    });
    return out.length ? out.slice(0, 4) : null;
  }
  function psyContentBlocks() {
    if (PSY.contentShown) return [];
    PSY.contentShown = true;
    var links = sitePsychLinks() || PSY.content;
    if (links && links.length) {
      return [{ t: "p", v: "في الموقع فيه محتوى بيغطي اللي وصفته (تاب «نفسي»):" }, { t: "links", v: links }];
    }
    return [{ t: "p", v: "المحتوى النفسي في الموقع (رحلة الاتزان/خلاصة الاتزان) لسه مش منشور، فمش هوديك على لينك مش موجود. لما ينزل هجيبهولك هنا بالجلسة المناسبة." }];
  }
  function psyCall(t) {
    if (!CFG.worker) return Promise.resolve(null);
    if (rlLeft() <= 0) return Promise.resolve(null);
    rlBump();
    return TOOLS.worker({ q: t, mode: "psych", step: PSY.step, hist: PSY.hist.slice(-8), ctx: { tab: currentTab() } });
  }
  function psyStart() {
    PSY.started = true;
    if (!CFG.worker) {
      PSY.on = false;
      return Promise.resolve({ blocks: [
        { t: "hint", v: PSY_DISC },
        { t: "p", v: "المسار النفسي لسه مش مفعّل على النسخة دي. مش هقلّد عليك حوار بأسئلة جاهزة عشان يطلع صادق، ومش هدّعي إني أخصائي." },
        { t: "p", v: "لو حاسس إنك محتاج حد دلوقتي، الأرقام دي:" },
        { t: "links", v: [PSY_HOTLINE, PSY_PLAT] },
        { t: "chips", v: ["إيه الموقع ده؟", "العروض", "شقة إيجار"] }
      ] });
    }
    PSY.on = true; PSY.step = 0; PSY.hist = []; PSY.exDone = false; PSY.recDone = false; PSY.closed = false; PSY.contentShown = false;
    return Promise.resolve({ blocks: [
      { t: "hint", v: PSY_DISC },
      { t: "links", v: [PSY_HOTLINE, PSY_PLAT] },
      { t: "p", v: "خلينا نبدأ بهدوء. " + PSY_Q[0] },
      { t: "chips", v: ["قلق", "مضايق من غير سبب", "مش قادر أنام", "مش عارف"] }
    ] });
  }
  function psyStep(t) {
    PSY.hist.push({ role: "user", c: String(t).slice(0, 600) });
    return psyCall(t).then(function (j) {
      var got = !!(j && j.answer);
      var txt = psyGuard(got ? String(j.answer) : "");
      if (got && !txt) got = false;
      if (!txt) txt = psyFallback();
      WSTATE = got ? "ok" : (CFG.worker && !j ? "timeout" : null);
      PSY.hist.push({ role: "assistant", c: txt.slice(0, 600) });
      var blocks = [{ t: "p", v: txt }];
      if (/(انتحار|ايذاء|إيذاء|أذي|تأذي|خطر|طوارئ|مختص|دكتور نفسي|علاج|اكتئاب حاد|ذهان)/.test(norm(txt))) {
        blocks.push({ t: "links", v: [PSY_HOTLINE, PSY_EMERG] });
      }
      if (WSTATE === "timeout") blocks.push({ t: "hint", v: "مقدرتش أجيب إجابة كاملة — دي أقرب حاجة عندي." });
      PSY.step++;
      if (!/؟/.test(txt) && PSY.step < PSY_Q.length) blocks.push({ t: "p", v: PSY_Q[PSY.step] });
      if (!PSY.exDone && PSY.step >= 2) { PSY.exDone = true; blocks.push(psyExercise()); }
      if (!PSY.recDone && PSY.step >= 3) { PSY.recDone = true; blocks.push.apply(blocks, psyContentBlocks()); }
      if (PSY.step >= PSY_Q.length && !PSY.closed) { PSY.closed = true; blocks.push(psyClose()); }
      if (PSY.step >= PSY.maxSteps) {
        PSY.on = false;
        blocks.push({ t: "p", v: "نقف هنا. لو حسّيت إنك محتاج تكمل، تقدر تبدأ من جديد في أي وقت، ولو الحالة كبيرة يبقى حد متخصص أحسن مني." });
        blocks.push({ t: "chips", v: ["إيه الموقع ده؟", "العروض", "شقة إيجار"] });
      } else {
        blocks.push({ t: "chips", v: ["كمّل", "تمرين تاني", "إيه الموقع ده؟"] });
      }
      return { blocks: blocks };
    });
  }
  function psyClose() {
    return { t: "rows", v: [
      ["اللي يهم دلوقتي", "تمرين واحد ثابت كل يوم + حد تتكلم معاه"],
      ["لو الحالة كبيرة", "حد متخصص — خط الصحة النفسية 16328، والطوارئ 123"],
      ["ولو عايز تكمل هنا", "قول «كمّل» أو «تمرين تاني»"]
    ] };
  }
  function psychGate(t) {
    var n = norm(t);
    /* الخطر بيتفحص الأول ودايمًا — حتى لو المسار النفسي مقفول */
    if (psyCrisis(n)) { PSY.on = false; PSY.off = true; return Promise.resolve(psyCrisisAnswer()); }
    if (/(افتح|روح|وريني|شوف)/.test(n) && /نفسي/.test(n) && n.length < 30) {
      return Promise.resolve({ action: { kind: "tab", tab: "nafsi" }, blocks: [{ t: "p", v: "فتحتلك تاب «نفسي» — فيه رحلة الاتزان وخلاصة الاتزان." }, { t: "chips", v: ["كمّل معايا", "إيه الموقع ده؟"] }] });
    }
    if (PSY.off) {
      if (PSY_KW.test(n)) return Promise.resolve({ blocks: [
        { t: "hint", v: PSY_DISC },
        { t: "p", v: "الكلام النفسي مش هكمله هنا. لو محتاج حد دلوقتي: 123 للطوارئ، و16328 خط الصحة النفسية." },
        { t: "links", v: [PSY_HOTLINE, PSY_PLAT] },
        { t: "chips", v: ["إيه الموقع ده؟", "العروض"] }
      ] });
      return null;
    }
    if (/^(خلص|قفل|بطّل|بطل) (المسار|الكلام) النفسي|^رجّعني للبوت|^اطلع بره/.test(n)) {
      if (PSY.on) { PSY.on = false; return Promise.resolve({ blocks: [{ t: "p", v: "ماشي، رجعتك للبوت العادي." }, { t: "chips", v: ["العروض", "العقارات", "إيه الموقع ده؟"] }] }); }
      return null;
    }
    if (PSY.on) {
      if (/تمرين تاني/.test(n)) { PSY.step++; return Promise.resolve({ blocks: [psyExercise(), { t: "chips", v: ["كمّل", "إيه الموقع ده؟"] }] }); }
      if (/من الاول|من الأول|ابدأ من جديد/.test(n)) { PSY.step = 0; PSY.exDone = false; PSY.recDone = false; PSY.closed = false; PSY.contentShown = false; PSY.hist = []; return Promise.resolve({ blocks: [{ t: "p", v: "ماشي، من الأول. " + PSY_Q[0] }] }); }
      return psyStep(t);
    }
    if (PSY_KW.test(n)) return psyStart();
    return null;
  }

  /* ------------------------------------------------------------ المحرك */
  var S = { intent: null, slots: {}, asked: 0, lastQ: "" };
  var WSTATE = null; /* ok | timeout | fail */

  function ask(slot, text, chips) { return { ask: slot, p: text, chips: chips }; }

  function offerCard(it) {
    var disc = it.old && it.price && it.old > it.price ? Math.round((1 - it.price / it.old) * 100) : 0;
    var c = {
      title: cap(it.name, 64),
      meta: [it.store, it.size].filter(Boolean).join(" · "),
      price: it.price,
      old: disc ? it.old : null,
      badge: disc ? "خصم " + fmt(disc) + "٪" : ""
    };
    if (it.url) c.link = { label: "المنتج ↗", href: it.url };
    c.act = { kind: "offers", q: it.name, name: it.name };
    return c;
  }

  /* عدد الصفوف اللي اتدوّر فيها فعلًا — من فهرس العروض المحمّل، ولو مش محمّل من counts.json */
  function rowsSearched() {
    try { if (IX && IX.rows && IX.rows.length) return IX.rows.length; } catch (e) {}
    try { var c = COUNTS || {}; if (c.offers_rows != null && !isNaN(c.offers_rows)) return +c.offers_rows; } catch (e2) {}
    return null;
  }
  function missText(q) {
    var n = rowsSearched();
    return "مفيش نتيجة لـ«" + q + "»" + (n ? " — دوّرت في " + numText(n) + " صف في فهرس العروض" : "") + ". جرّب كلمة تانية.";
  }
  function missReply(q) {
    return { blocks: [
      { t: "p", v: missText(q) },
      { t: "chips", v: ["لبن", "شقة إيجار", "وظيفة", "منظفات"] }
    ] };
  }

  function offersAnswer(q, slots) {
    var r = searchOffers(q, { max: slots.max, min: slots.min });
    if (!r) return loadOffers(PROG).then(function () { return offersAnswer(q, slots); });
    if (!r.total && slots.alt && slots.alt !== q) {
      var altQ = searchOffers(slots.alt, { max: slots.max, min: slots.min });
      if (altQ && altQ.total) { r = altQ; q = slots.alt; }
    }
    var blocks = [];

    if (!r.total) {
      /* لو السؤال فيه كلمة قسم تاني، جرّب فهرسه قبل ما ترد «مفيش» — «مفيش» بس لما كل الفهارس ترجّع صفر */
      var nq = norm(q);
      var aptish = false;
      try { aptish = KW.apts.some(function (w) { return kwHit(nq, w); }); } catch (e) { aptish = false; }
      if (aptish) {
        return loadApts().then(function () {
          S.intent = "apts";
          S.slots = { q: q, area: parseArea(q) || parseAreaNamed(q), deal: parseDeal(q), max: null, rooms: parseRooms(q) };
          return aptsAnswer(S.slots);
        }).catch(function () { return missReply(q); });
      }
      if (r.store) {
        var bare = q.replace(r.store, "").replace(/\s+/g, " ").trim();
        var alt = searchOffers(bare || q, { max: slots.max });
        blocks.push({ t: "p", v: "مفيش «" + (bare || q) + "» عند «" + r.store + "» في الموقع." });
        if (alt && alt.total) {
          blocks.push({ t: "p", v: "بس موجود عند " + numText(alt.stores.length) + " متجر تاني — دي أقرب نتايج:" });
          blocks.push({ t: "cards", v: alt.items.slice(0, 3).map(offerCard) });
          blocks.push({ t: "chips", v: ["أرخص ٥", "روح للعروض"] });
          return { blocks: blocks };
        }
      }
      return freeAPI(q).then(function (f) {
        if (f) return f;
        return { blocks: [
          { t: "p", v: missText(q) },
          { t: "chips", v: ["لبن", "زبادي", "زيت", "مرتبة", "منظفات"] }
        ] };
      });
    }

    var head;
    if (r.tier === "full") {
      head = "لقيت " + fmt(r.total) + " نتيجة مطابقة" + (r.store ? " عند «" + r.store + "»" : "") + " لـ«" + q + "»";
    } else {
      head = "مفيش مطابقة كاملة لـ«" + q + "»" + (r.fam ? " بالحجم/العدد المطلوب" : "") + " — دي أقرب " + fmt(r.total) + " نتيجة";
    }
    if (slots.max) head += " تحت " + fmt(slots.max) + " ج.م";
    head += " في " + fmt(r.stores.length) + " متجر.";
    blocks.push({ t: "p", v: head });
    blocks.push({ t: "cards", v: r.items.slice(0, 3).map(offerCard) });

    var rows = [["أرخص", money(r.min)], ["أغلى", money(r.max)], ["نتايج", fmt(r.total)], ["متاجر", fmt(r.stores.length)]];
    var withSize = r.items.filter(function (x) { return x.sz && x.sz.qty; });
    if (withSize.length) {
      var best = withSize[0], up = best.price / best.sz.qty;
      if (best.sz.fam === "l") rows.push(["أرخص لتر", money(Math.round(up * 100) / 100)]);
      else if (best.sz.fam === "kg") rows.push(["أرخص كيلو", money(Math.round(up * 100) / 100)]);
      else rows.push(["أرخص قطعة", money(Math.round(up * 100) / 100)]);
    }
    blocks.push({ t: "rows", v: rows });

    var chips = [];
    if (r.items.length > 3) chips.push("أرخص ٥");
    if (r.raw.some(function (x) { return x.old && x.price && x.old > x.price; })) chips.push("أحسن خصم");
    if (!slots.max) chips.push("تحت " + fmt(niceBudget(r.min)));
    chips.push("روح للعروض");
    blocks.push({ t: "chips", v: chips });
    savePref("lastOfferQ", q);
    return { blocks: blocks, search: r };
  }

  function offersValue(q) {
    var r = searchOffers(q, {});
    if (!r || !r.total) return offersAnswer(q, S.slots);
    var withDisc = r.raw.filter(function (x) { return x.old && x.price && x.old > x.price; });
    withDisc.sort(function (a, b) { return (1 - a.price / a.old) - (1 - b.price / b.old); });
    var pick = withDisc.slice(0, 3);
    var blocks = [{ t: "p", v: "مفيش تقييمات نجوم في الداتا، فأنا برتب بالقيمة: أكبر خصم على سعر حقيقي. أحسن " + fmt(pick.length) + " من " + fmt(r.total) + ":" }];
    blocks.push({ t: "cards", v: pick.map(function (it) {
      var disc = Math.round((1 - it.price / it.old) * 100);
      return { title: cap(it.name, 62), meta: it.store, price: it.price, old: it.old, badge: "خصم " + fmt(disc) + "٪", act: { kind: "offers", q: it.name } };
    }) });
    blocks.push({ t: "chips", v: ["أرخص ٥", "تحت " + fmt(niceBudget(r.min)), "روح للعروض"] });
    return { blocks: blocks };
  }

  /* التصنيفات المدموجة: من offers_categories_merged في counts.json (rows + products) — مفيش قاعدة أسماء في الكود */
  function catMerged() {
    var mm = (COUNTS && COUNTS.offers_categories_merged) || null;
    var out = [];
    if (mm) {
      Object.keys(mm).forEach(function (k) {
        var v = mm[k] || {};
        out.push({ name: k,
                   rows: (v.rows != null && !isNaN(v.rows)) ? +v.rows : null,
                   products: (v.products != null && !isNaN(v.products)) ? +v.products : null,
                   keys: (v.keys && v.keys.length) ? v.keys : [k] });
      });
      out.sort(function (a, b) { return (b.rows || 0) - (a.rows || 0); });
      return out.length ? out : null;
    }
    var c = (COUNTS && COUNTS.offers_categories) || null;
    if (!c) return null;
    Object.keys(c).forEach(function (k) { out.push({ name: k, rows: +c[k] || 0, products: null, keys: [k] }); });
    out.sort(function (a, b) { return b.rows - a.rows; });
    return out;
  }
  function catLabel(x) {
    var t = x.name + " " + fmt(x.rows) + " صف";
    if (x.products != null) t += " (" + fmt(x.products) + " منتج)";
    return t;
  }
  /* قاعدة الاتساق: الإجمالي بيتقال بس لو offers_rows = مجموع صفوف الأقسام.
     لو اختلفوا منبقولش أي إجمالي — الأقسام بس. ومفيش رقمين لنفس الحاجة في نفس الرد. */
  function catRowsSum(m) {
    if (!m || !m.length) return null;
    var s = 0;
    for (var i = 0; i < m.length; i++) {
      if (m[i].rows == null || isNaN(m[i].rows)) return null;
      s += +m[i].rows;
    }
    return s;
  }
  function offersRowsTotal(m) {
    var rows = (COUNTS && COUNTS.offers_rows != null && !isNaN(COUNTS.offers_rows)) ? +COUNTS.offers_rows : null;
    var sum = catRowsSum(m);
    if (rows == null || sum == null) return null;
    return (rows === sum) ? rows : null;
  }
  /* offers_verified بيتعرض بس لو مش أكبر من الإجمالي، والإجمالي نفسه متسق. غير كده مفيش رقم. */
  function offersVerifiedOK() {
    var c = COUNTS || {};
    var v = (c.offers_verified != null && !isNaN(c.offers_verified)) ? +c.offers_verified : null;
    var rows = (c.offers_rows != null && !isNaN(c.offers_rows)) ? +c.offers_rows : null;
    if (v == null || rows == null) return null;
    if (v < 0 || v > rows) return null;
    return v;
  }
  function offersCatsAnswer() {
    return loadCivic().catch(function () { return null; }).then(function () {
      var m = catMerged();
      if (!m || !m.length) return { blocks: [{ t: "p", v: "مش عندي الرقم ده دلوقتي." }], chips: ["العروض", "أرخص لبن", "إيه الموقع ده؟"] };
      var top = m.slice(0, 8);
      var txt = top.map(catLabel).join(" · ");
      /* الإجمالي مش مجموع الأقسام: في صفوف مش متصنّفة (فروع). بنعرض الرقمين ونفرّقهم. */
      var rowsN = (COUNTS && COUNTS.offers_rows != null && !isNaN(COUNTS.offers_rows)) ? +COUNTS.offers_rows : null;
      var catSumN = catRowsSum(m);
      var uncatN = (COUNTS && COUNTS.offers_uncategorized != null && !isNaN(COUNTS.offers_uncategorized)) ? +COUNTS.offers_uncategorized : null;
      var catTotalN = (COUNTS && COUNTS.offers_categories_sum != null && !isNaN(COUNTS.offers_categories_sum)) ? +COUNTS.offers_categories_sum : null;
      var line;
      if (rowsN != null && catSumN != null && rowsN !== catSumN) {
        var nCats = (COUNTS && COUNTS.offers_categories && typeof COUNTS.offers_categories === "object") ? Object.keys(COUNTS.offers_categories).length : m.length;
        line = "إجمالي " + fmt(rowsN) + " صف في العروض · منهم " + fmt(catSumN) + " موزّعين على " + fmt(nCats) + " قسم"
          + ((uncatN != null && uncatN > 0) ? " و" + fmt(uncatN) + " غير مصنّفين" : "")
          + ". الأرقام فوق صفوف في فهرس العروض (المنتج في كل متجر)، والمنتج المختلف في القسم مكتوب بعده.";
      } else {
        var totN = (catTotalN != null) ? catTotalN : rowsN;
        line = (totN != null)
          ? ("الأرقام دي صفوف في فهرس العروض (المنتج في كل متجر) — إجمالي " + fmt(totN) + " صف، والمنتج المختلف في القسم مكتوب بعده.")
          : "الأرقام دي صفوف في فهرس العروض (المنتج في كل متجر)، والمنتج المختلف في القسم مكتوب بعده.";
      }
      return { blocks: [{ t: "p", v: "أكبر الأقسام: " + txt + "." }, { t: "p", v: line }], chips: ["أرخص لبن", "الملابس", "شقة إيجار"] };
    });
  }
  function offersCatOneAnswer(t) {
    return loadCivic().catch(function () { return null; }).then(function () {
      var m = catMerged();
      if (!m || !m.length) return { blocks: [{ t: "p", v: "مش عندي الرقم ده دلوقتي." }], chips: ["أقسام العروض"] };
      var n = norm(t), hit = null;
      m.forEach(function (x) {
        if (hit) return;
        [x.name].concat(x.keys || []).forEach(function (k) { var kn = norm(String(k)); if (!hit && kn && kn.length > 1 && n.indexOf(kn) > -1) hit = x; });
      });
      if (!hit) return { blocks: [{ t: "p", v: "مش عندي الرقم ده." }], chips: ["أقسام العروض"] };
      var line2 = "قسم «" + hit.name + "» فيه " + fmt(hit.rows) + " صف في فهرس العروض" + (hit.products != null ? " · " + fmt(hit.products) + " منتج مختلف" : "") + ".";
      return { blocks: [{ t: "p", v: line2 }], chips: ["أرخص لبن", "أقسام العروض"] };
    });
  }

  function donationsAnswer() {
    return loadCivic().catch(function () { return null; }).then(function () {
      var c = COUNTS || {};
      var n = (c.donations != null && !isNaN(c.donations)) ? fmt(+c.donations) : null;
      var cn = (c.donations_countries != null && !isNaN(c.donations_countries)) ? fmt(+c.donations_countries) : null;
      var p1 = n ? ("فيه " + n + " جهة خيرية" + (cn ? " في " + cn + " دولة عربية" : "") + "، بفلاتر دولة ونوع ومحافظة وطريقة تبرع.") : "قسم التبرعات فيه جهات خيرية بفلاتر دولة ونوع ومحافظة وطريقة تبرع.";
      return { blocks: [
        { t: "p", v: p1 },
        { t: "p", v: "الموقع مبياخدش فلوس — كل لينك بيودّي لصفحة الجهة الرسمية." }
      ], action: { kind: "tab", tab: "donations" }, chips: ["افتح التبرعات", "شقة للبيع", "وظايف"] };
    });
  }
  function clothesAnswer() {
    return loadCivic().catch(function () { return null; }).then(function () {
      var c = COUNTS || {};
      var n = (c.clothes != null && !isNaN(c.clothes)) ? fmt(+c.clothes) : null;
      var st = (c.clothes_stores != null && !isNaN(c.clothes_stores)) ? fmt(+c.clothes_stores) : null;
      var dl = (c.clothes_delivery != null && !isNaN(c.clothes_delivery)) ? fmt(+c.clothes_delivery) : null;
      var p1 = n ? ("فيه " + n + " قطعة ملابس وأحذية" + (st ? " من " + st + " متجر" : "") + "، بفلاتر نوع ومقاس وسعر.") : "قسم الملابس فيه قطع بفلاتر نوع ومقاس وسعر.";
      var blocks = [{ t: "p", v: p1 }];
      blocks.push({ t: "p", v: "الأسعار من صفحات المتاجر نفسها، والشراء من المتجر مش من الموقع." + (dl ? " " + dl + " متجر بيوصّلوا مصر كلها." : "") });
      return { blocks: blocks, action: { kind: "tab", tab: "clothes" }, chips: ["افتح الملابس", "أرخص مرتبة", "شقة إيجار"] };
    });
  }

  function aptsAnswer(slots) {
    if (!APT) return loadApts().then(function () { return aptsAnswer(slots); }).catch(function () { return APT_FAIL; });
    var area = slots.area || null;
    if (!area) {
      return { ask: "area", blocks: [{ t: "p", v: "أدور في أي منطقة؟" }], chips: allAreas().slice(0, 8) };
    }
    var _q = "";
    try{ _q = norm(slots.q || (S && S.lastQ) || ""); }catch(e){ _q = ""; }
    var wantKind = null;
    if (/(^|\s)(شقه|شقة|شقق|اوضه|أوضة|اوضة|غرفه|غرفة|سكن|سكني|apartment|flat)/.test(_q)) wantKind = "apartment";
    else if (/(^|\s)(محل|محلات|تجاري|shop|store)/.test(_q)) wantKind = "shop";
    else if (/(^|\s)(ارض|أرض|اراضي|أراضي|قطعه|قطعة|فدان|land|plot)/.test(_q)) wantKind = "land";
    else if (/(^|\s)(مصنع|مصانع|factory)/.test(_q)) wantKind = "factory";
    else if (/(^|\s)(مخزن|مخازن|warehouse)/.test(_q)) wantKind = "warehouse";
    else if (/(^|\s)(جراج|جراج|garage)/.test(_q)) wantKind = "garage";
    else if (/(^|\s)(مقبره|مقبرة|مدفن|cemetery|grave)/.test(_q)) wantKind = "cemetery";
    var excludeRe = null;
    /* عناوين إنجليزية كتير في نفس الداتا — لازم تستبعد برضه */
    var EX_CEM = /مقبر|مدفن|cemetery|grave|cemeteries/i;
    var EX_FAC = /مصنع|هنجر|مخزن|جراج|factory|warehouse|hangar/i;
    if (wantKind === "land") excludeRe = new RegExp(EX_CEM.source + "|" + EX_FAC.source + "|شاليه|chalet", "i");
    else if (wantKind === "apartment") excludeRe = new RegExp(EX_CEM.source + "|" + EX_FAC.source + "|محل تجاري", "i");
    else if (wantKind === "shop") excludeRe = new RegExp(EX_CEM.source + "|شقة|شقق|هنجر", "i");
    /* طالب نوع بعينه (مصنع/مخزن/مقبرة/جراج) — مفيش استبعاد بالعنوان */
    else if (wantKind === "factory" || wantKind === "warehouse" || wantKind === "garage" || wantKind === "cemetery") excludeRe = null;
    var r = searchApts({ area: area, deal: slots.deal, max: slots.max, rooms: slots.rooms, kind: wantKind, excludeRe: excludeRe });
    var blocks = [];
    if (!r.total) {
      var why = (slots.deal === "rent" ? "مفيش إيجار" : slots.deal === "sale" ? "مفيش تمليك" : "مفيش إعلان") + " في «" + area + "»" + (slots.max ? " تحت " + fmt(slots.max) : "") + " دلوقتي.";
      blocks.push({ t: "p", v: why });
      var near = APT.list.filter(function (a) { return (!wantKind || !a.kind || a.kind === wantKind) && norm(a.location || "").indexOf(norm(area)) > -1; }).slice(0, 2);
      if (near.length) {
        blocks.push({ t: "p", v: "بس فيه " + fmt(near.length) + " إعلان في «" + near[0].area + "» نفسها — يمكن يظبطك:" });
        blocks.push({ t: "cards", v: near.map(aptCard) });
      } else {
        var known = allAreas().some(function (a) { return norm(a) === norm(area); });
        blocks.push({ t: "p", v: known
          ? "المنطقة دي مسجّلة عندي، وهجيبلك أول ما ينزل فيها إعلان. تحب أضيفها في الفلتر؟"
          : "مفيش عندي إعلانات في «" + area + "» دلوقتي — مش من المناطق اللي عندي فيها إعلانات. تحب أدور في منطقة قريبة؟" });
        blocks.push({ t: "chips", v: known ? ["ضيف " + area, "شوف كل العقارات"] : allAreas().slice(0, 4).concat(["شوف كل العقارات"]) });
      }
      return { blocks: blocks };
    }
    var dealWord = slots.deal === "rent" ? "للإيجار" : slots.deal === "sale" ? "للبيع" : "";
    var exN = (r.exact || []).length, nrN = (r.near || []).length;
    if (exN) {
      var head = "في «" + area + "» " + dealWord + ": " + fmt(exN) + " إعلان" + (slots.max ? " تحت " + fmt(slots.max) : "") + ". أرخصها " + money(r.min) + ".";
      if (nrN) head += " وفي " + fmt(nrN) + " إعلان في مناطق قريبة بعد كده.";
      blocks.push({ t: "p", v: head });
    } else {
      var byArea = {};
      (r.near || []).forEach(function (a) { var k = a.area_name || a.location || "مناطق تانية"; byArea[k] = (byArea[k] || 0) + 1; });
      var nearTxt = Object.keys(byArea).sort(function (x, y) { return byArea[y] - byArea[x]; }).slice(0, 2)
        .map(function (k) { return fmt(byArea[k]) + " في «" + k + "»"; }).join(" · ");
      blocks.push({ t: "p", v: "مفيش في «" + area + "» نفسها" + (slots.max ? " تحت " + fmt(slots.max) : "") + " دلوقتي. بس فيه " + fmt(nrN) + " في مناطق قريبة: " + nearTxt + "." });
    }
    blocks.push({ t: "cards", v: r.items.slice(0, 3).map(aptCard) });
    var ppm = r.all.filter(function (a) { return a.ppm; }).map(function (a) { return a.ppm; });
    if (ppm.length) blocks.push({ t: "rows", v: [["أرخص", money(r.min)], ["متوسط سعر المتر", money(Math.round(ppm.reduce(function (s, x) { return s + x; }, 0) / ppm.length))]] });
    var chips = [];
    if (!slots.deal) chips.push("إيجار", "تمليك");
    if (!slots.max) chips.push("تحت ٢ مليون");
    chips.push("روح للعقارات");
    blocks.push({ t: "chips", v: chips });
    savePref("area", area);
    return { blocks: blocks, area: area };
  }
  function aptCard(a) {
    var sqm = a.area || a.size || a.area_sqm;
    return {
      title: cap(a.title || "شقة", 70),
      meta: [a.area_name || a.location, sqm ? fmt(sqm) + " م²" : "", a.rooms ? fmt(a.rooms) + " غرف" : "", a.deal === "rent" && a.rent_period ? a.rent_period : "", a.source].filter(Boolean).join(" · "),
      price: a.price,
      badge: a.__suspect ? "السعر مش منطقي — راجع الإعلان" : (a.deal === "rent" ? "إيجار" : a.deal === "sale" ? "تمليك" : ""),
      link: a.source_url ? { label: "الإعلان ↗", href: a.source_url } : null,
      act: { kind: "apts", q: a.area_name || "", name: a.title }
    };
  }

  function jobsAnswer(q, slots) {
    return loadCivic().then(function (c) {
      var list = matchList(c.jobs, q || "", ["title", "company", "description", "city"], 6);
      if (!list.length) list = c.jobs.slice(0, 3);
      if (!list.length) return { blocks: [{ t: "p", v: "مفيش وظايف مطابقة دلوقتي في التاب." }] };
      var blocks = [{ t: "p", v: "لقيت " + fmt(list.length) + " وظيفة قريبة من «" + (q || "شغل") + "»:" }];
      blocks.push({ t: "cards", v: list.slice(0, 3).map(function (j) {
        return {
          title: cap(j.title || "", 70),
          meta: [j.company, j.city, j.work_mode === "remote" ? "ريمونت" : "", j.experience_years ? j.experience_years + "+ سنة" : ""].filter(Boolean).join(" · "),
          badge: j.work_mode === "remote" ? "ريمونت" : "",
          link: j.apply_url ? { label: "قدّم ↗", href: j.apply_url } : null,
          act: { kind: "tab", tab: "jobs" }
        };
      }) });
      blocks.push({ t: "chips", v: ["كل الوظايف", "وظايف حكومية"] });
      return { blocks: blocks };
    });
  }

  function civicAnswer(kind, q) {
    return loadCivic().then(function (c) {
      var cfg = {
        initiatives: { list: c.init, fields: ["title", "organizer", "summary", "kind"], tab: "initiatives", word: "مبادرة", extra: function (x) { return [x.status === "open" ? "متاحة" : x.status === "closed" ? "منتهية" : "", x.deadline ? "تقفل " + x.deadline : ""].filter(Boolean).join(" · "); }, url: function (x) { return x.apply_url || x.details_url; } },
        health: { list: c.health, fields: ["title", "organizer", "place", "kind"], tab: "health", word: "خدمة صحية", extra: function (x) { return [x.place, x.end_date ? "لحد " + x.end_date : "", x.cost === "free" ? "مجانًا" : ""].filter(Boolean).join(" · "); }, url: function (x) { return x.details_url || x.apply_url; } },
        courses: { list: c.courses, fields: ["title", "provider", "field", "description"], tab: "courses", word: "دورة", extra: function (x) { return [x.provider, x.mode === "online" ? "أونلاين" : x.mode === "onsite" ? "حضوري" : "", x.cost === "free" ? "مجانًا" : "", x.closes_at ? "تقفل " + x.closes_at : ""].filter(Boolean).join(" · "); }, url: function (x) { return x.apply_url || x.details_url; } },
        govsvc: { list: c.gov, fields: ["name", "entity", "category", "description"], tab: "govsvc", word: "خدمة", extra: function (x) { return [x.entity, x.fees && x.fees !== "مش معلن" ? "الرسوم: " + x.fees : "", x.duration || ""].filter(Boolean).join(" · "); }, url: function (x) { return x.details_url || x.apply_url; } },
        govjobs: { list: c.govjobs, fields: ["title", "authority", "qualification", "location"], tab: "govjobs", word: "وظيفة حكومية", extra: function (x) { return [x.authority, x.location].filter(Boolean).join(" · "); }, url: function (x) { return x.apply_url || x.details_url; } },
        housing: { list: c.housing, fields: ["title", "authority", "project", "city"], tab: "housing", word: "طرح إسكان", extra: function (x) { return [x.city, x.payment || ""].filter(Boolean).join(" · "); }, url: function (x) { return x.details_url || x.apply_url; } }
      }[kind];
      if (!cfg || !cfg.list.length) return { blocks: [{ t: "p", v: "التاب ده لسه فاضي." }] };
      var list = matchList(cfg.list, q || "", cfg.fields, 6);
      var exact = !!list.length;
      if (!exact) list = cfg.list.filter(function (x) { return x.status === "open" || x.status === "ongoing" || !x.status; }).slice(0, 4);
      if (!list.length) list = cfg.list.slice(0, 4);
      var blocks = [{ t: "p", v: exact ? "لقيت " + fmt(list.length) + " " + cfg.word + " مطابقة:" : "مفيش مطابقة بالاسم، دي أحدث " + fmt(list.length) + " " + cfg.word + ":" }];
      blocks.push({ t: "cards", v: list.slice(0, 4).map(function (x) {
        var u = cfg.url(x);
        return { title: cap(x.title || x.name || "", 72), meta: cfg.extra(x), link: u ? { label: "التفاصيل ↗", href: u } : null, act: { kind: "tab", tab: cfg.tab } };
      }) });
      blocks.push({ t: "chips", v: ["كل " + cfg.word, "روح للتاب"] });
      return { blocks: blocks };
    });
  }

  function goldAnswer() {
    return loadCivic().then(function (c) {
      var g = c.gold || {}, k = g.karat || {};
      if (!k["21"]) return { blocks: [{ t: "p", v: "أسعار الذهب مش محمّلة دلوقتي." }] };
      var rows = [["عيار ٢١", money(k["21"].sell)], ["عيار ٢٤", money(k["24"] && k["24"].sell)], ["عيار ١٨", money(k["18"] && k["18"].sell)], ["الجنيه الذهب", money(g.pound && g.pound.sell)]];
      return { blocks: [
        { t: "p", v: "أسعار الذهب دلوقتي (بيع التاجر لك):" },
        { t: "rows", v: rows },
        { t: "hint", v: "آخر تحديث: " + (g.as_of || "").replace("T", " ").slice(0, 16) },
        { t: "chips", v: ["روح للتاب", "المشغولات"] }
      ] };
    });
  }
  function fxAnswer() {
    return loadCivic().then(function (c) {
      var f = c.fx || {}, r = f.rates || {};
      if (!r.usd) return { blocks: [{ t: "p", v: "أسعار العملات مش محمّلة دلوقتي." }] };
      var rows = [["دولار", money(r.usd.sell)], ["يورو", money(r.eur && r.eur.sell)], ["ريال سعودي", money(r.sar && r.sar.sell)], ["درهم", money(r.aed && r.aed.sell)]];
      return { blocks: [{ t: "p", v: "سعر العملة بالجنيه (سعر البيع):" }, { t: "rows", v: rows }, { t: "hint", v: "آخر تحديث: " + (f.as_of || "").replace("T", " ").slice(0, 16) }, { t: "chips", v: ["روح للتاب"] }] };
    });
  }

  function aboutAnswer() {
    return Promise.all([loadCivic(), loadApts().catch(function () { return null; }), (IX ? Promise.resolve(IX) : loadOffers().catch(function () { return null; })), loadIslamicNums().catch(function () { return {}; })]).then(function (a) {
      var c = a[0], counts = {}, apt = a[1];
      (function () {
        var src = c.counts || {};
        for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) counts[k] = src[k];
        var n = function (list) { return (list && list.length) ? list.length : null; };
        if (counts.initiatives == null) counts.initiatives = n(c.init);
        if (counts.health == null) counts.health = n(c.health);
        if (counts.govsvc == null) counts.govsvc = n(c.gov);
        if (counts.courses == null) counts.courses = n(c.courses);
        if (counts.jobs == null) counts.jobs = n(c.jobs);
        if (counts.govjobs == null) counts.govjobs = n(c.govjobs);
      })();
      /* الأرقام من counts.json بالحرف — نفس الرقم اللي على شاشة الموقع */
      var offers = (counts.offers == null || isNaN(counts.offers)) ? null : +counts.offers;
      var aptsN = (counts.apts == null || isNaN(counts.apts)) ? null : +counts.apts;
      var storesN = (counts.stores == null || isNaN(counts.stores)) ? null : +counts.stores;
      function nn(x) { return (x == null || isNaN(x) || x === "") ? "مش متاح دلوقتي" : fmt(x); }
      /* الأرقام الصغيرة بالكلام: «٥» في الخط بتتقري زي «٠» */
      function govjobsText(n) {
        if (n == null || isNaN(n)) return "مش معروف";
        if (+n === 0) return "مفيش";
        if (+n === 1) return "وظيفة واحدة";
        var w = { 2: "اتنين", 3: "تلاتة", 4: "أربعة", 5: "خمسة", 6: "ستة", 7: "سبعة", 8: "تمانية", 9: "تسعة", 10: "عشرة" };
        if (w[+n]) return w[+n] + " وظايف";
        return fmt(n) + " وظيفة";
      }
      /* كل صف بيظهر بس لو رقمه موجود في counts.json — مفيش رقم محسوب من الداتا */
      var rows = [];
      /* إسلامي: كل رقم من مصدره — مفيش رقم مكتوب بالإيد */
      var isl = a[3] || {};
      var books = isl.books || null, adh = isl.adhkar || null;
      if (counts.quran != null && !isNaN(counts.quran) && +counts.quran > 0) rows.push(["القرآن", fmt(+counts.quran) + " سورة"]);
      if (counts.hadith != null && !isNaN(counts.hadith) && +counts.hadith > 0) {
        rows.push(["الأحاديث", fmt(+counts.hadith) + " حديث" + (books ? " في " + wordNumF(books) + " كتب" : "")]);
      }
      if (adh) rows.push(["الأذكار", numText(adh.sections) + " قسم و" + numText(adh.clips) + " مقطع"]);
      if (counts.adhan != null && !isNaN(counts.adhan) && +counts.adhan > 0) rows.push(["الأذان", wordNumF(counts.adhan) + " صلوات"]);
      if (offers != null || storesN != null) rows.push(["العروض", (offers == null ? "مش متاح دلوقتي" : fmt(offers) + " صنف") + (storesN == null ? "" : " من " + numText(storesN) + " متجر")]);
      if (aptsN != null) rows.push(["العقارات", fmt(aptsN) + " إعلان"]);
      if (counts.jobs != null && !isNaN(counts.jobs)) rows.push(["الوظايف", numText(+counts.jobs) + " وظيفة"]);
      if (counts.govjobs != null && !isNaN(counts.govjobs)) rows.push(["وظايف حكومية", govjobsText(counts.govjobs)]);
      if (counts.initiatives != null && !isNaN(counts.initiatives)) rows.push(["مبادرات", numText(+counts.initiatives) + " مبادرة"]);
      if (counts.govsvc != null && !isNaN(counts.govsvc)) rows.push(["خدمات حكومية", numText(+counts.govsvc) + " خدمة حكومية"]);
      if (counts.health != null && !isNaN(counts.health)) rows.push(["صحة", numText(+counts.health) + " خدمة"]);
      if (counts.courses != null && !isNaN(counts.courses)) rows.push(["كورسات", numText(+counts.courses) + (+counts.courses < 11 ? " كورسات" : " كورس")]);
      if (counts.cmp != null && !isNaN(counts.cmp) && +counts.cmp > 0) rows.push(["المقارنات", numText(+counts.cmp) + " مقارنة"]);
      if (counts.tv != null && !isNaN(counts.tv) && +counts.tv > 0) {
        var tvTxt = fmt(+counts.tv) + " قناة";
        if (counts.tv_countries != null && !isNaN(counts.tv_countries) && +counts.tv_countries > 0) tvTxt += " في " + fmt(+counts.tv_countries) + " بلد";
        if (counts.tv_live != null && !isNaN(counts.tv_live) && +counts.tv_live > 0) tvTxt += " — " + fmt(+counts.tv_live) + " شغالة";
        rows.push(["قنوات التلفزيون", tvTxt]);
      }
      if (counts.used != null && !isNaN(counts.used) && +counts.used > 0) rows.push(["مستعمل", numText(+counts.used) + " إعلان"]);
      var blocks = [
        { t: "p", v: "أنا «لاقي» — مساعد جوه لاقيهالي. بشتغل على داتا الموقع نفسها، من غير تسجيل ومن غير أي حساب. الداتا بتتحفظ على جهازك، فالردود بعد كده بتطلع فورًا من غير تحميل." },
        { t: "rows", v: rows },
        { t: "p", v: "اللي بيفرق: معظم النتايج ليها لينك المتجر الأصلي، والأسعار متجمّعة من المتاجر نفسها، ومفيش إعلان مدفوع بياخد مكان حد." },
        { t: "chips", v: ["أرخص لبن", "شقة إيجار في المطرية", "وظيفة أوراكل", "إزاي أطلع شهادة ميلاد"] }
      ];
      return { blocks: blocks };
    });
  }

  function weatherAnswer(t) {
    return TOOLS.weather(t).then(function (w) {
      if (!w) return { blocks: [{ t: "p", v: "مش قادر أجيب الطقس دلوقتي." }] };
      return { blocks: [
        { t: "p", v: "في " + w.name + " دلوقتي " + fmt(Math.round(w.t)) + "° · رطوبة " + fmt(w.h) + "% · النهاردة من " + fmt(Math.round(w.min)) + "° لـ" + fmt(Math.round(w.max)) + "°." }
      ] };
    });
  }

  function addAreaFlow(text) {
    var name = String(text).replace(/^(ضيف|اضف|أضف|اضيف|ضيفلي|عايز اضيف|عاوز اضيف)\s*/,"").replace(/^(منطقه|منطقة|حي)\s*/,"").replace(/(في|علي|على)\s*الموقع.*$/,"").trim();
    if (!name || name.length < 3) {
      return Promise.resolve({ ask: "areaname", blocks: [{ t: "p", v: "اسم المنطقة إيه؟ (مثال: التجمع الخامس، الشيخ زايد)" }], chips: ["التجمع الخامس", "الشيخ زايد", "6 أكتوبر"] });
    }
    return TOOLS.geo(name).then(function (g) {
      addCustomArea(name, g);
      try { injectAreaChips(); } catch (e) {}
      var hits = APT ? searchApts({ area: name }) : null;
      var blocks = [{ t: "p", v: "ضفت «" + name + "» للمناطق" + (g ? " ولقيتها على الخريطة" : " بالاسم") + ". بقت ظاهرة كشيب في فلتر العقارات، وأي إعلان جديد فيها هيطلعلك." }];
      if (hits && hits.total) {
        blocks.push({ t: "p", v: "وعندنا " + fmt(hits.total) + " إعلان مطابق فيها دلوقتي:" });
        blocks.push({ t: "cards", v: hits.items.slice(0, 3).map(aptCard) });
      } else {
        blocks.push({ t: "p", v: "مفيش إعلان فيها لسه — أول ما ينزل هتلاقيه في التاب." });
      }
      blocks.push({ t: "chips", v: ["افتح العقارات", "ضيف منطقة تانية"] });
      return { blocks: blocks, area: name };
    });
  }

  /* ============================================================
     سجل الأدوات المجانية — بدون مفاتيح، CORS مفتوح، ومجرّبة كلها.
     كل أداة: مفتاح كلمات + دالة بترجع بلوكات أو null.
     ============================================================ */
  function jget(u, ms) {
    var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 5000) : null;
    return fetch(u, { cache: "force-cache", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (timer) clearTimeout(timer); return j; })
      .catch(function () { if (timer) clearTimeout(timer); return null; });
  }
  function src(label, href) { return { t: "links", v: [{ label: label, href: href }] }; }
  function srcCard(label, href) { return { t: "links", v: [{ label: label, href: href }] }; }
  var AR_D = function (n) { return fmt(n); };

  var FREE = {
    /* --- طقس --- */
    weather: {
      /* «مطر» لازم تبقى كلمة لوحدها — «المطرية» اسم منطقة مش سؤال طقس */
      what: "الطقس الحالي والتوقعات", src: "open-meteo.com", re: /(الجو|طقس|حراره|(^|[^\u0621-\u064A])مطر([^\u0621-\u064A]|$)|(^|\s)ال?برد(\s|$)|حر |رطوبه)/,
      run: function (q) {
        var city = /اسكندري|إسكندري|alex/i.test(q) ? [31.2001, 29.9187, "الإسكندرية"] : [30.0444, 31.2357, "القاهرة"];
        return jget("https://api.open-meteo.com/v1/forecast?latitude=" + city[0] + "&longitude=" + city[1] +
          "&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,uv_index_max&timezone=Africa%2FCairo&forecast_days=1")
          .then(function (j) {
            if (!j || !j.current) return null;
            var d = j.daily || {};
            return [
              { t: "p", v: "في " + city[2] + " دلوقتي " + AR_D(Math.round(j.current.temperature_2m)) + "° · رطوبة " + AR_D(j.current.relative_humidity_2m) + "% · رياح " + AR_D(Math.round(j.current.wind_speed_10m)) + " كم/س." },
              { t: "rows", v: [["النهاردة", AR_D(Math.round(d.temperature_2m_min && d.temperature_2m_min[0])) + "° → " + AR_D(Math.round(d.temperature_2m_max && d.temperature_2m_max[0])) + "°"], ["أشعة فوق بنفسجية", AR_D(d.uv_index_max && d.uv_index_max[0])]] },
              src("المصدر: Open-Meteo", "https://open-meteo.com/")
            ];
          });
      }
    },
    /* --- مواقيت الصلاة والتاريخ الهجري --- */
    prayer: {
      what: "مواقيت الصلاة والتاريخ الهجري", src: "aladhan.com", re: /(صلاه|صلاه|فجر|مغرب|عشا|ظهر|عصر|هجري|اذان)/,
      run: function (q) {
        var city = /اسكندري|إسكندري/i.test(q) ? "Alexandria" : "Cairo";
        return jget("https://api.aladhan.com/v1/timingsByCity?city=" + city + "&country=Egypt&method=5")
          .then(function (j) {
            if (!j || !j.data) return null;
            var t = j.data.timings, h = j.data.date.hijri;
            function hh(x) { return String(x || "").split(" ")[0]; }
            return [
              { t: "p", v: "مواقيت الصلاة النهاردة في " + (city === "Cairo" ? "القاهرة" : "الإسكندرية") + ":" },
              { t: "rows", v: [["الفجر", hh(t.Fajr)], ["الشروق", hh(t.Sunrise)], ["الظهر", hh(t.Dhuhr)], ["العصر", hh(t.Asr)], ["المغرب", hh(t.Maghrib)], ["العشاء", hh(t.Isha)]] },
              { t: "hint", v: "التاريخ الهجري: " + h.day + " " + h.month.ar + " " + h.year },
              src("المصدر: AlAdhan", "https://aladhan.com/")
            ];
          });
      }
    },
    /* --- القرآن --- */
    quran: {
      what: "أسماء السور وعدد الآيات", src: "api.quran.com", re: /(سوره|سورة|قران|قرآن|ايه من|آية)/,
      run: function (q) {
        return jget("https://api.quran.com/api/v4/chapters?language=ar").then(function (j) {
          if (!j || !j.chapters) return null;
          var nq = norm(q), hit = null;
          j.chapters.forEach(function (c) { if (nq.indexOf(norm(c.name_arabic).replace(/^سوره /, "")) > -1) hit = c; });
          if (!hit) return { blocks: [{ t: "p", v: "عندي الـ١١٤ سورة كلها. اكتب اسم السورة وأنا أديك رقمها وعدد آياتها ولينك تسمعها." }] };
          return { blocks: [
            { t: "p", v: "سورة " + hit.name_arabic + " — رقم " + AR_D(hit.id) + " في المصحف، " + AR_D(hit.verses_count) + " آية" + (hit.revelation_place === "makkah" ? " · مكية" : " · مدنية") + "." },
            src("اقرأها على Quran.com", "https://quran.com/" + hit.id)
          ] };
        });
      }
    },
    /* --- كتب --- */
    books: {
      what: "كتب ومؤلفين", src: "openlibrary.org", re: /(كتاب|كتب|مؤلف|رواية|روايه)/,
      run: function (q) {
        var t = cleanQuery(q) || q;
        return jget("https://openlibrary.org/search.json?limit=3&q=" + encodeURIComponent(t)).then(function (j) {
          if (!j || !j.docs || !j.docs.length) return null;
          return { blocks: [
            { t: "p", v: "كتب قريبة من «" + t + "»:" },
            { t: "cards", v: j.docs.slice(0, 3).map(function (b) {
              return { title: cap(b.title, 60), meta: (b.author_name || []).slice(0, 2).join(" · ") + (b.first_publish_year ? " · " + b.first_publish_year : ""), link: { label: "Open Library ↗", href: "https://openlibrary.org" + (b.key || "") } };
            }) },
            src("المصدر: Open Library", "https://openlibrary.org/")
          ] };
        });
      }
    },
    /* --- بحث علمي --- */
    research: {
      what: "أوراق ومراجع علمية", src: "api.crossref.org", re: /(بحث علمي|ورقه بحثيه|مرجع علمي|دراسه|paper|research)/,
      run: function (q) {
        var t = cleanQuery(q) || q;
        return jget("https://api.crossref.org/works?rows=3&query=" + encodeURIComponent(t)).then(function (j) {
          var items = j && j.message && j.message.items;
          if (!items || !items.length) return null;
          return { blocks: [
            { t: "p", v: "أحدث المراجع عن «" + t + "»:" },
            { t: "cards", v: items.slice(0, 3).map(function (w) {
              return { title: cap((w.title && w.title[0]) || "", 70), meta: ((w.author || [])[0] ? (w.author[0].family || "") : "") + (w.issued && w.issued["date-parts"] ? " · " + w.issued["date-parts"][0][0] : ""), link: { label: "DOI ↗", href: w.URL || "" } };
            }) },
            src("المصدر: Crossref", "https://crossref.org/")
          ] };
        });
      }
    },
    /* --- دواء (openFDA) --- */
    drug: {
      what: "نشرة دواء وتحذيراته", src: "api.fda.gov", re: /(دواء|جرعه|اعراض جانبيه|دوا |مضاد حيوي)/,
      run: function (q) {
        var t = (cleanQuery(q) || q).split(" ").slice(0, 2).join("+");
        return jget("https://api.fda.gov/drug/label.json?search=openfda.brand_name:" + encodeURIComponent(t) + "&limit=1")
          .then(function (j) {
            var r = j && j.results && j.results[0];
            if (!r) return null;
            return { blocks: [
              { t: "p", v: cap(((r.openfda && r.openfda.brand_name) || [t])[0] + " — " + ((r.purpose || r.indications_and_usage || [""])[0] || ""), 420) },
              { t: "hint", v: "ده ملخص من نشرة FDA الأمريكية — مش بديل عن رأي دكتور." },
              src("المصدر: openFDA", "https://open.fda.gov/")
            ] };
          });
      }
    },
    /* --- عملات --- */
    fx: {
      what: "أسعار العملات", src: "open.er-api.com", re: /(دولار|يورو|ريال|درهم|جنيه استرليني|(^|\s)ال?عمله(\s|$)|تحويل فلوس)/,
      run: function () {
        return jget("https://open.er-api.com/v6/latest/USD").then(function (j) {
          if (!j || !j.rates) return null;
          var r = j.rates;
          return [{ t: "p", v: "أسعار العملات مقابل الدولار:" }, { t: "rows", v: [["الدولار", AR_D(Math.round(r.EGP)) + " ج.م"], ["اليورو", AR_D(Math.round(r.EGP / r.EUR)) + " ج.م"], ["الريال", AR_D((r.EGP / r.SAR).toFixed(2)) + " ج.م"], ["الدرهم", AR_D((r.EGP / r.AED).toFixed(2)) + " ج.م"]] }, { t: "hint", v: "آخر تحديث: " + (j.time_last_update_utc || "").slice(0, 16) }, src("المصدر: open.er-api.com", "https://www.exchangerate-api.com/")];
        });
      }
    },
    /* --- كريبتو --- */
    crypto: {
      what: "أسعار العملات الرقمية", src: "coingecko.com", re: /(بيتكوين|بتكوين|ايثريوم|كريبتو|عملات رقميه|دوجكوين)/,
      run: function () {
        return jget("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd,egp").then(function (j) {
          if (!j || !j.bitcoin) return null;
          return [{ t: "p", v: "العملات الرقمية دلوقتي:" }, { t: "rows", v: [["بيتكوين", "$" + AR_D(Math.round(j.bitcoin.usd))], ["إيثريوم", "$" + AR_D(Math.round(j.ethereum ? j.ethereum.usd : 0))], ["بيتكوين بالجنيه", AR_D(Math.round(j.bitcoin.egp || 0)) + " ج.م"]] }, src("المصدر: CoinGecko", "https://www.coingecko.com/")];
        });
      }
    },
    /* --- دول --- */
    country: {
      what: "معلومات الدول", src: "restcountries.com", re: /(عاصمه|دوله|سكان دوله|عمله دوله)/,
      run: function (q) {
        var t = cleanQuery(q) || q;
        return jget("https://restcountries.com/v3.1/name/" + encodeURIComponent(t) + "?fields=name,capital,population,currencies,region").then(function (j) {
          if (!j || !j[0]) return null;
          var c = j[0], cur = c.currencies ? Object.keys(c.currencies)[0] : "";
          return [{ t: "p", v: (c.name && (c.name.common || c.name)) + " — العاصمة " + ((c.capital || [])[0] || "—") + " · السكان " + AR_D(c.population) + (cur ? " · العملة " + cur : "") + "." }, src("المصدر: REST Countries", "https://restcountries.com/")];
        });
      }
    },
    /* --- ترجمة --- */
    translate: {
      what: "ترجمة", src: "mymemory.translated.net", re: /(ترجم|ترجمه|معني بالعربي|بالانجليزي)/,
      run: function (q) {
        var t = q.replace(/.*(ترجم|ترجمه|ترجملي)\s*/, "").trim();
        if (!t) return Promise.resolve({ blocks: [{ t: "p", v: "اكتب الكلمة أو الجملة اللي عايز أترجمها." }] });
        var toAr = /[\u0600-\u06FF]/.test(t) ? "en" : "ar";
        var from = toAr === "ar" ? "en" : "ar";
        return jget("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(t) + "&langpair=" + from + "|" + toAr).then(function (j) {
          var out = j && j.responseData && j.responseData.translatedText;
          if (!out) return null;
          out = String(out);
          /* MyMemory بيرجّع العربي أحيانًا بحروف عرضية ومعكوسة */
          if (/[\uFB50-\uFEFF]/.test(out)) { try { out = Array.from(out).reverse().join(""); } catch (e) {} }
          try { out = out.normalize("NFKC"); } catch (e) {}
          return [{ t: "p", v: out }, { t: "hint", v: "ترجمة آلية — راجعها لو الكلام حساس." }, src("المصدر: MyMemory", "https://mymemory.translated.net/")];
        });
      }
    },
    /* --- الشروق والغروب --- */
    sun: {
      what: "الشروق والغروب", src: "sunrise-sunset.org", re: /(الشروق|الغروب|شروق|غروب)/,
      run: function () {
        return jget("https://api.sunrise-sunset.org/json?lat=30.0444&lng=31.2357&formatted=0").then(function (j) {
          if (!j || !j.results) return null;
          function tz(iso) { try { return new Date(iso).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }); } catch (e) { return iso; } }
          return [{ t: "p", v: "في القاهرة النهاردة:" }, { t: "rows", v: [["الشروق", tz(j.results.sunrise)], ["الغروب", tz(j.results.sunset)], ["طول النهار", Math.round(j.results.day_length / 3600) + " ساعة"]] }, src("المصدر: sunrise-sunset.org", "https://sunrise-sunset.org/")];
        });
      }
    },
    /* --- زلازل --- */
    quake: {
      what: "آخر الزلازل", src: "earthquake.usgs.gov", re: /(زلزال|هزه ارضيه|هزة ارضية)/,
      run: function () {
        return jget("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_day.geojson").then(function (j) {
          var f = j && j.features;
          if (!f) return null;
          if (!f.length) return { blocks: [{ t: "p", v: "مفيش زلزال مهم في العالم في آخر ٢٤ ساعة." }] };
          return { blocks: [{ t: "p", v: "آخر " + AR_D(Math.min(3, f.length)) + " زلزال مهم في العالم:" }, { t: "rows", v: f.slice(0, 3).map(function (q2) { return [cap(q2.properties.place, 34), "قوة " + (q2.properties.mag || "—")]; }) }, src("المصدر: USGS", "https://earthquake.usgs.gov/")] };
        });
      }
    },
    /* --- محطة الفضاء --- */
    iss: {
      what: "مكان محطة الفضاء الدولية", src: "wheretheiss.at", re: /(محطه الفضاء|iss)/,
      run: function () {
        return jget("https://api.wheretheiss.at/v1/satellites/25544").then(function (j) {
          if (!j || j.latitude == null) return null;
          return [{ t: "p", v: "محطة الفضاء الدولية دلوقتي فوق " + (+j.latitude).toFixed(1) + "°, " + (+j.longitude).toFixed(1) + "° — بتلف الأرض كل ٩٢ دقيقة." }, { t: "links", v: [{ label: "شوفها على الخريطة", href: "https://spotthestation.nasa.gov/tracking_map.cfm" }] }];
        });
      }
    },
    /* --- الوقت في مدينة --- */
    time: {
      what: "الوقت في أي مدينة", src: "timeapi.io", re: /(الساعه في|الوقت في|توقيت)/,
      run: function (q) {
        var m = q.match(/(?:في|ب)\s*([\u0621-\u064A]{3,})/);
        var city = m ? m[1] : "القاهرة";
        var zones = { "القاهرة": "Africa/Cairo", "دبي": "Asia/Dubai", "الرياض": "Asia/Riyadh", "لندن": "Europe/London", "باريس": "Europe/Paris", "نيويورك": "America/New_York", "اسطنبول": "Europe/Istanbul", "مكة": "Asia/Mecca", "المدينة": "Asia/Riyadh" };
        var z = zones[city];
        if (!z) return Promise.resolve({ blocks: [{ t: "p", v: "أعرف توقيت: القاهرة · دبي · الرياض · لندن · باريس · نيويورك · اسطنبول · مكة." }] });
        return jget("https://timeapi.io/api/Time/current/zone?timeZone=" + encodeURIComponent(z), 6000).then(function (j) {
          if (!j || !j.hour) return null;
          return [{ t: "p", v: "الساعة في " + city + ": " + AR_D(j.hour) + ":" + (j.minute < 10 ? "٠" : "") + AR_D(j.minute) + " (" + j.date + ")." }, src("المصدر: timeapi.io", "https://timeapi.io/")];
        });
      }
    },
    /* --- كود ومكتبات --- */
    code: {
      what: "مكتبات برمجية وريبوهات", src: "npm/github/pypi", re: /(مكتبه برمجيه|باكدج|npm|pip|ريبو|github)/,
      run: function (q) {
        var t = (cleanQuery(q) || q).split(" ")[0];
        return Promise.all([
          jget("https://registry.npmjs.org/" + encodeURIComponent(t) + "/latest"),
          jget("https://pypi.org/pypi/" + encodeURIComponent(t) + "/json")
        ]).then(function (r) {
          var blocks = [{ t: "p", v: "«" + t + "»:" }], rows = [];
          if (r[0]) rows.push(["npm", "v" + r[0].version + " — " + cap(r[0].description || "", 60)]);
          if (r[1]) rows.push(["PyPI", "v" + r[1].info.version + " — " + cap(r[1].info.summary || "", 60)]);
          if (!rows.length) return null;
          blocks.push({ t: "rows", v: rows });
          blocks.push(src("npm", "https://www.npmjs.com/package/" + encodeURIComponent(t)));
          return { blocks: blocks };
        });
      }
    },
    /* --- أسئلة برمجية --- */
    stack: {
      what: "أسئلة وأجوبة برمجية", src: "api.stackexchange.com", re: /(stackoverflow|سؤال برمجي|ايرور في كود|exception)/,
      run: function (q) {
        var t = cleanQuery(q) || q;
        return jget("https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=" + encodeURIComponent(t) + "&site=stackoverflow&pagesize=3&filter=default").then(function (j) {
          if (!j || !j.items || !j.items.length) return null;
          return { blocks: [{ t: "p", v: "أسئلة قريبة على Stack Overflow:" }, { t: "cards", v: j.items.map(function (it) { return { title: cap(it.title, 70), meta: (it.is_answered ? "متجاوب · " : "") + AR_D(it.score) + " نقطة", link: { label: "افتح ↗", href: it.link } }; }) }, src("المصدر: Stack Exchange", "https://stackexchange.com/")] };
        });
      }
    },
    /* --- أخبار تقنية --- */
    news: {
      what: "أخبار تقنية عالمية", src: "hn.algolia.com", re: /(اخبار تقنيه|اخبار التكنولوجيا|hacker news)/,
      run: function () {
        return jget("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=4").then(function (j) {
          if (!j || !j.hits) return null;
          return { blocks: [{ t: "p", v: "أهم أخبار التقنية دلوقتي:" }, { t: "cards", v: j.hits.slice(0, 4).map(function (h) { return { title: cap(h.title || h.story_title || "", 70), meta: AR_D(h.points) + " نقطة · " + AR_D(h.num_comments || 0) + " تعليق", link: { label: "اقرأ ↗", href: h.url || ("https://news.ycombinator.com/item?id=" + h.objectID) } }; }) }, src("المصدر: Hacker News", "https://news.ycombinator.com/")] };
        });
      }
    },
    /* --- كود QR --- */
    qr: {
      what: "توليد QR", src: "api.qrserver.com", re: /(qr|كيو ار|باركود اعمل)/,
      run: function (q) {
        var t = q.replace(/.*(qr|كيو ار)\s*/i, "").trim() || "https://ilaaltalathum.github.io/aqar-wazaef/";
        return Promise.resolve({ blocks: [{ t: "p", v: "الـQR بتاع «" + cap(t, 60) + "»:" }, { t: "links", v: [{ label: "افتح الصورة", href: "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" + encodeURIComponent(t) }] }] });
      }
    },
    /* --- أفلام/أنمي/وصفات/معلومات عامة ترفيهية (موجودة بس مش أساسية) --- */
    meals: {
      what: "وصفات أكل", src: "themealdb.com", re: /(وصفه|وصفه اكل|اطبخ)/,
      run: function (q) {
        var t = cleanQuery(q) || q;
        return jget("https://www.themealdb.com/api/json/v1/1/search.php?s=" + encodeURIComponent(t)).then(function (j) {
          if (!j || !j.meals || !j.meals.length) return null;
          var m = j.meals[0];
          return { blocks: [{ t: "p", v: m.strMeal + " (" + (m.strArea || "") + ")" }, { t: "p", v: cap(m.strInstructions || "", 420) }, src("الوصفة كاملة", m.strSource || m.strYoutube || "https://www.themealdb.com/")] };
        });
      }
    }
  };
  var FREE_ORDER = ["prayer", "weather", "quran", "fx", "crypto", "country", "translate", "sun", "quake", "iss", "time", "books", "research", "drug", "code", "stack", "news", "meals", "qr"];

  var FREE_STRONG = ["prayer", "quran", "translate", "crypto", "sun", "quake", "iss", "time", "books", "research", "drug", "code", "stack", "news", "meals", "qr", "country"];
  function freeIntentId(q) {
    var n = norm(q);
    for (var i = 0; i < FREE_STRONG.length; i++) {
      var t = FREE[FREE_STRONG[i]];
      if (t && t.re && t.re.test(n)) return FREE_STRONG[i];
    }
    return null;
  }
  function freeAPI(q) {
    var n = norm(q);
    for (var i = 0; i < FREE_ORDER.length; i++) {
      var id = FREE_ORDER[i], t = FREE[id];
      if (!t || !t.re) continue;
      if (!t.re.test(n)) continue;
      return Promise.resolve(t.run(q)).then(function (blocks) {
        if (!blocks) return null;
        return Array.isArray(blocks) ? { blocks: blocks } : blocks;
      }).catch(function () { return null; });
    }
    return Promise.resolve(null);
  }

  function outsideAnswer(q) {
    var n = norm(q);
    var isFact = /(ايه|إيه|مين|فين|امتي|إمتى|ازاي|إزاي|هل|ليه|لماذا|تاريخ|عاصمه|معني|يعني)/.test(n);
    if (!IX && !isFact) {
      return loadOffers(PROG).then(function () { return outsideAnswer(q); }).catch(function () { return genericOutside(q); });
    }
    /* ١) داتا الموقع الأول — أي حاجة الموقع عارفها تفضل محلية ١٠٠٪ ومبتكلمش أي API */
    var r = IX ? searchOffers(q, {}) : null;
    if (r && r.total >= 3) {
      S.intent = "offers"; S.slots = { q: q };
      var a = offersAnswer(q, S.slots);
      if (a && a.blocks) {
        a.blocks.unshift({ t: "p", v: "لقيتها عندنا في العروض —" });
        return Promise.resolve(a);
      }
    }
    /* ٢) أدوات مجانية بدون مفاتيح (مصدر مسمّى، أسرع من أي AI) */
    function viaFree() { return freeAPI(q); }
    /* ٣) الطبقة الوسيطة — لو منصّبة بس */
    function viaWorker() {
      if (!CFG.worker) return Promise.resolve(null);
      if (rlLeft() <= 0) {
        if (!RL.warned) { RL.warned = true; return Promise.resolve({ blocks: [{ t: "p", v: "الأسئلة الحرة كتير دلوقتي — جرّب تاني بعد شوية. البحث في الموقع شغال عادي." }, { t: "chips", v: ["دوّر في العروض", "إيه الموقع ده؟"] }] }); }
        return Promise.resolve(null);
      }
      var w0 = nowMs();
      rlBump();
      return TOOLS.worker({ q: q, ctx: { tab: currentTab(), areas: allAreas().slice(0, 10) } })
        .then(function (j) {
          if (!j || !j.answer) { WSTATE = (nowMs() - w0 > 11000) ? "timeout" : "fail"; return null; }
          var clean = numGuard(String(j.answer).replace(/[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\u1100-\u11FF]/g, "").replace(/\s{2,}/g, " ").trim());
          if (!clean) {
            WSTATE = "fail";
            return { blocks: [
              { t: "p", v: "مش لاقي الرقم ده في داتا الموقع، فمش هألفه. جرّب تسأل بطريقة تانية أو دوّر في تاب العروض." },
              { t: "chips", v: ["دوّر في العروض", "روح للعروض"] }
            ] };
          }
          WSTATE = "ok";
          return { blocks: [
            { t: "p", v: clean.slice(0, 900) },
            { t: "hint", v: "من برة الموقع — مش من داتا الموقع" },
            { t: "chips", v: ["دوّر في العروض", "روح للعروض"] }
          ] };
        })
        .catch(function () { return null; });
    }
    /* ٣) موسوعة (مجاني بدون مفتاح) */
    function viaWiki() {
      if (!isFact) return Promise.resolve(null);
      return TOOLS.wiki(q).then(function (w) {
        if (!w || !w.extract) return null;
        /* لازم كلمة من السؤال تكون في عنوان المقال، وإلا يبقى مش نفس الموضوع */
        var qt = tokens(q).filter(function (x) { return x.length > 2 && !QSTOP[x]; });
        var tt = tokens(w.title || "");
        var hits = qt.filter(function (x) { return tt.indexOf(x) > -1; }).length;
        if (qt.length && hits === 0) return null;
        if (qt.length >= 3 && hits < 2) return null;
        return { blocks: [
          { t: "p", v: w.title },
          { t: "p", v: cap(w.extract, 520) },
          { t: "links", v: [{ label: "المصدر: ويكيبيديا", href: w.url }] },
          { t: "chips", v: ["دوّر في العروض", "روح للعروض"] }
        ] };
      }).catch(function () { return null; });
    }
    /* ٤) آخر حل: روابط بحث جاهزة */
    return viaFree()
      .then(function (res) { return res || viaWorker(); })
      .then(function (res) { return res || viaWiki(); })
      .then(function (res) { return res || genericOutside(q); });
  }
  function genericOutside(q) {
    return { blocks: [
      { t: "p", v: "الحاجة دي مش في داتا الموقع، ومفيش عندي بحث ويب مباشر دلوقتي. أقدر أفتحلك بحث جوجل جاهز:" },
      { t: "links", v: [
        { label: "دوّر في جوجل", href: "https://www.google.com/search?q=" + encodeURIComponent(q) },
        { label: "دوّر في ياقوطة", href: "https://www.yaoota.com/ar-eg/search?q=" + encodeURIComponent(q) }
      ] },
      { t: "chips", v: ["دوّر في العروض", "إزاي الموقع بيشتغل؟"] }
    ] };
  }

  /* -------------------------------------------------------- الموزّع */
  var STOP = ["عايز", "عاوز", "محتاج", "بدور", "بدر", "علي", "على", "في", "من", "عن", "ارخص", "سعر", "اسعار", "بكام", "بكم", "كام", "عروض", "عرض", "فين", "منين", "اشتري", "اجيب", "هات", "لي", "عندكم", "عندك", "تحب", "ترشح", "ليا", "ايه", "احسن", "افضل", "نوع", "انواع", "جميل", "رخيص", "رخيصه", "متوسط", "اقل", "اكتر", "دلوقتي", "النهارده", "لو", "سمحت", "ممكن", "بحث", "ببحث", "ادور", "دور", "شوف", "وريني", "قوللي",
    "تحت", "لحد", "فوق", "حدود", "جنيه", "جنية", "ميزانيه", "بميزانيه", "سعرها", "سعره", "بين", "و", "الف", "مليون", "بحد", "اقصي"];
  function cleanQuery(t) {
    var toks = norm(t).split(" ").filter(function (w) { return w && STOP.indexOf(w) < 0 && !/^\d+$/.test(w); });
    return toks.join(" ").trim();
  }
  function currentTab() { return (location.hash || "").replace("#", "").split("?")[0] || "apts"; }

  function screenSummary() {
    var tab = currentTab(), bits = [];
    var qo = $("#qo"), q = $("#q"), qj = $("#qj");
    var val = tab === "offers" ? (qo && qo.value) : tab === "jobs" ? (qj && qj.value) : (q && q.value);
    var hash = (location.hash || "").split("?")[1] || "";
    if (val) bits.push("بتبحث عن «" + val + "»");
    if (hash) bits.push("وفيه فلاتر مفتوحة");
    var blocks = [{ t: "p", v: "انت في تاب «" + (TAB_NAMES[tab] || tab) + "»" + (bits.length ? " " + bits.join(" و") : "") + "." }];
    if (tab === "offers") {
      blocks.push({ t: "p", v: "أقدر أضيّق بالصنف والسعر والمتجر، وأوديك على الكارت بالظبط." });
      blocks.push({ t: "chips", v: ["أرخص لبن", "أحسن خصم", "عروض تحت ٢٠٠"] });
    } else if (tab === "apts") {
      blocks.push({ t: "p", v: "أقدر أفلتر بالمنطقة والسعر وعدد الغرف، وأضيف منطقة جديدة." });
      blocks.push({ t: "chips", v: ["شقة إيجار", "تحت ٢ مليون", "ضيف منطقة"] });
    } else {
      blocks.push({ t: "chips", v: ["إيه الموقع ده؟", "أرخص لبن", "شقة في المطرية"] });
    }
    return { blocks: blocks };
  }

  /* ---------- الوضع الإنجليزي: لغة الرد تتبع لغة السؤال، مش لغة الصفحة ---------- */
  function L(ar, en) {
    try { return ((localStorage.getItem("aq_lang") || "ar") === "en") ? en : ar; } catch (e) { return ar; }
  }
  function qLang(t) {
    var s = String(t || "");
    var ar = (s.match(/[\u0621-\u064A]/g) || []).length;
    var arWords = (s.match(/[\u0621-\u064A]{2,}/g) || []).length;
    var la = (s.match(/[A-Za-z]/g) || []).length;
    /* فيه كلمة عربية حقيقية = السؤال عربي، إلا لو اللاتيني أغلب بكتير (٤×) */
    if (arWords > 0 && ar >= 2) return (la > ar * 4) ? "en" : "ar";
    return (la > 0) ? "en" : "ar";
  }
  function cnum(k) {
    return (COUNTS && COUNTS[k] != null && !isNaN(COUNTS[k])) ? fmt(+COUNTS[k]) : "not available right now";
  }
  var EN_CHIPS = [
    { t: "Apartments", v: "شقة للبيع في العبور" },
    { t: "Hadith", v: "عدد الأحاديث" },
    { t: "Jobs", v: "وظايف" },
    { t: "Medicines", v: "أدوية" }
  ];
  function enIntro() {
    return { blocks: [
      { t: "p", v: "I'm «La2i», the assistant inside La2ehaly. Site data — apartments, hadith, medicines, jobs — is in Arabic, so content answers come back in Arabic. Numbers and labels follow the page language." },
      { t: "p", v: "Ask in Arabic for a specific answer, or tap one below." }
    ], chips: EN_CHIPS };
  }
  function enReply(text) {
    var n = String(text || "").toLowerCase();
    return loadCivic().catch(function () { return null; }).then(function () {
      if (/apartment|flat|rent|buy|villa|housing|real estate|property/.test(n)) {
        var k = (COUNTS && COUNTS.apts_by_kind) || null;
        var head = "The site has " + cnum("apts") + " property listings" +
          (k ? " (" + fmt(k.apartment) + " apartments · " + fmt(k.land) + " land · " + fmt(k.shop) + " shops)" : "") + ".";
        var ar = parseAreaNamed(text) || parseArea(text) || null;
        return Promise.resolve(aptsAnswer({ area: ar })).then(function (r) {
          var blocks = [{ t: "p", v: head }];
          if (ar && r && r.blocks && r.blocks.length) blocks.push({ t: "p", v: "Listings and area names are in Arabic — closest match:" });
          else if (!ar) blocks.push({ t: "p", v: "Tell me the area in Arabic (for example المطرية or العبور) and I'll list the cheapest listings there." });
          /* الرد الإنجليزي بيكتب سؤاله بنفسه — منضمّش برومبت عربي في نص إنجليزي */
          return { blocks: blocks.concat((ar && r && r.blocks) || []), chips: (r && r.chips) || EN_CHIPS, ask: r && r.ask };
        }, function () { return enIntro(); });
      }
      if (/hadith|sunnah/.test(n)) return { blocks: [{ t: "p", v: "The site indexes " + cnum("hadith") + " hadith. The texts are Arabic; open the Islamic tab to read them." }], chips: EN_CHIPS };
      if (/job|vacanc|career|hiring/.test(n)) return { blocks: [{ t: "p", v: "There are " + cnum("jobs") + " jobs and " + cnum("govjobs") + " government jobs. Listings are Arabic; open the Jobs tab." }], chips: EN_CHIPS };
      if (/medicine|drug|pharma|medication/.test(n)) return { blocks: [{ t: "p", v: "The site indexes " + cnum("med") + " medicines (" + cnum("med_sa") + " in Saudi Arabia). Names are Arabic; open the Medicine tab." }], chips: EN_CHIPS };
      if (/gold/.test(n)) return { blocks: [{ t: "p", v: "Gold prices are on the site (" + cnum("gold") + " cards), sourced from Ay-Sagha. Labels are Arabic." }], chips: EN_CHIPS };
      return enIntro();
    });
  }
  function respond(text) {
    /* السؤال الحالي: بيستخدمه فلتر نوع العقار — كان بيتقرا ومش بيتكتب */
    try{ S.lastQ = String(text||""); }catch(e){}
    if (qLang(text) !== "en") return respondAr(text);
    return Promise.resolve(enReply(text)).catch(function () { return enIntro(); });
  }
  /* ------------------------------------------- أسئلة العدّ عن قسم
     «كام عقار» / «كام متجر» / «كام شقة للبيع» لازم تروح للفهرس اللي فيه الرقم،
     والرقم بيتقري من counts.json بالحرف — مفيش رقم مكتوب في الكود. */
  var COUNT_SPECS = [
    { re: /(^|\s)(ال)?(عقار|عقارات|عقاري)(\s|$)|(اعلان|اعلانات) عقاري/, key: "apts", unit: "إعلان عقاري", small: "إعلانات عقارية", tab: "apts", chip: "روح للعقارات" },
    { re: /(^|\s)(ال)?(شقه|شقق)(\s|$)/, key: "apts_by_kind.apartment", unit: "شقة", small: "شقق", tab: "apts", chip: "روح للعقارات" },
    { re: /(^|\s)(ال)?(متجر|متاجر)(\s|$)/, key: "stores", unit: "متجر", small: "متاجر", tab: "offers", chip: "العروض" },
    { re: /(^|\s)(ال)?(وظايف حكوميه|وظائف حكوميه)(\s|$)/, key: "govjobs", unit: "وظيفة حكومية", small: "وظايف حكومية", tab: "govjobs", chip: "وظايف حكومية" },
    { re: /(^|\s)(ال)?(وظيفه|وظايف|وظائف)(\s|$)/, key: "jobs", unit: "وظيفة", small: "وظايف", tab: "jobs", chip: "الوظايف" },
    { re: /(^|\s)(ال)?(دوا|دواء|ادويه)(\s|$)/, key: "med", unit: "دواء", small: "أدوية", tab: "med", chip: "الأدوية" },
    { re: /(^|\s)(ال)?(قناه|قنوات)(\s|$)/, key: "tv", unit: "قناة", small: "قنوات", tab: "tv", chip: "القنوات" },
    { re: /(^|\s)(ال)?(قسم|اقسام)(\s|$)/, key: "categories", unit: "قسم في العروض", small: "أقسام", tab: "offers", chip: "أقسام العروض" },
    { re: /(^|\s)(ال)?(فرع|فروع)(\s|$)/, key: "offers_uncategorized", unit: "فرع", small: "فروع", tab: "offers", chip: "العروض" },
    { re: /(^|\s)(ال)?(صف|صفوف)(\s|$)/, key: "offers_rows", unit: "صف في فهرس العروض", small: "صفوف", tab: "offers", chip: "العروض" },
    { re: /(^|\s)(ال)?(عرض|عروض)(\s|$)/, key: "offers", unit: "صنف في العروض", small: "أصناف", tab: "offers", chip: "العروض" },
    { re: /(تبرع|تبرعات)/, key: "donations", unit: "حالة تبرع", small: "حالات تبرع", tab: "donations", chip: "التبرعات" },
    /* مفاتيح عدّ تانية موجودة في counts.json — الرقم بيتقري من الملف، ولو المفتاح مش موجود «مش متاح دلوقتي» */
    { re: /(^|\s)(ال)?(راديو|محطه|محطات|اذاعه)(\s|$)/, key: "radio", unit: "محطة راديو", small: "محطات راديو", tab: "radio", chip: "الراديو" },
    { re: /(^|\s)(ال)?(تلفزيون|تليفزيون)(\s|$)/, key: "tv", unit: "قناة", small: "قنوات", tab: "tv", chip: "القنوات" },
    { re: /(^|\s)(ال)?(سوره|سور)(\s|$)/, key: "quran", unit: "سورة", small: "سور", tab: "islamic", chip: "إسلامي" },
    { re: /(^|\s)(ال)?(حديث|احاديث)(\s|$)/, key: "hadith", unit: "حديث", small: "أحاديث", tab: "islamic", chip: "إسلامي" },
    { re: /(^|\s)(ال)?(مبادره|مبادرات)(\s|$)/, key: "initiatives", unit: "مبادرة", small: "مبادرات", tab: "initiatives", chip: "المبادرات" },
    { re: /(^|\s)(ال)?(خدمه حكوميه|خدمات حكوميه)(\s|$)/, key: "govsvc", unit: "خدمة حكومية", small: "خدمات حكومية", tab: "govsvc", chip: "الخدمات الحكومية" },
    { re: /(^|\s)(ال)?(كورس|كورسات|دوره|دورات)(\s|$)/, key: "courses", unit: "كورس", small: "كورسات", tab: "courses", chip: "الكورسات" },
    { re: /(^|\s)(ال)?(مقارنه|مقارنات)(\s|$)/, key: "cmp", unit: "مقارنة", small: "مقارنات", tab: "cmp", chip: "المقارنات" },
    { re: /(^|\s)(ال)?(اسلامي|اسلاميه)(\s|$)/, key: "islamic", unit: "قسم إسلامي", small: "أقسام إسلامية", tab: "islamic", chip: "إسلامي" },
    { re: /(^|\s)(ال)?(حج|حجاج)(\s|$)/, key: "hajj", unit: "مناسبة حج", small: "مناسبات حج", tab: "hajj", chip: "الحج" },
    { re: /(^|\s)(ال)?(مستعمل|مستعمله)(\s|$)/, key: "used", unit: "إعلان مستعمل", small: "إعلانات مستعمل", tab: "used", chip: "مستعمل" },
    { re: /(^|\s)(ال)?(ذهب|دهب)(\s|$)/, key: "gold", unit: "سعر ذهب", small: "أسعار ذهب", tab: "gold", chip: "الذهب" },
    { re: /(^|\s)(ال)?(عمله|عملات)(\s|$)/, key: "fx", unit: "عملة", small: "عملات", tab: "fx", chip: "العملات" }
  ];
  /* سؤال عدّ بس: فيه كام/كم/عدد + اسم قسم. «كام صنف ملابس» مش هنا — ده مسار التصنيفات */
  function countSpec(n) {
    if (!/(^|\s)(كام|كم|عدد|اجمالي)(\s|$)/.test(n)) return null;
    if (/(صنف|قطعه|منتج)/.test(n)) return null;
    /* «كام شقة في المطرية» مش سؤال عن إجمالي الموقع — ده إعلانات المنطقة، نسيبها لمسار العقارات */
    if (/(^|\s)(ال)?(شقه|شقق|عقار|عقارات|عقاري)(\s|$)/.test(n)) {
      if (parseAreaNamed(n) || parseArea(n)) return null;
    }
    if (/(^|\s)(ال)?(شقه|شقق)(\s|$)/.test(n)) {
      if (/(للبيع|بيع|تمليك)/.test(n)) return { key: "apts_by_deal.sale", unit: "إعلان بيع", small: "إعلانات بيع", tab: "apts", chip: "روح للعقارات" };
      if (/(للايجار|ايجار)/.test(n)) return { key: "apts_by_deal.rent", unit: "إعلان إيجار", small: "إعلانات إيجار", tab: "apts", chip: "روح للعقارات" };
    }
    for (var i = 0; i < COUNT_SPECS.length; i++) if (COUNT_SPECS[i].re.test(n)) return COUNT_SPECS[i];
    return null;
  }
  function countReply(spec) {
    return loadCivic().catch(function () { return null; }).then(function (c) {
      var counts = (c && c.counts) || COUNTS || {};
      var v = counts, ks = spec.key.split(".");
      if (spec.key === "categories") {
        /* عدد الأقسام من counts.json نفسه — مش رقم في الكود.
           offers_categories_merged الأول: offers_categories فيها مفاتيح إنجليزية مكررة
           (clothes/shoes/accessories) بنفس أقسام عربية، فبتعدّ القسم مرتين. */
        var mm = (counts.offers_categories_merged && typeof counts.offers_categories_merged === "object") ? counts.offers_categories_merged : null;
        var oc = (counts.offers_categories && typeof counts.offers_categories === "object") ? counts.offers_categories : null;
        v = mm ? Object.keys(mm).length : (oc ? Object.keys(oc).length : null);
      } else {
        for (var i = 0; i < ks.length; i++) { v = (v == null) ? null : v[ks[i]]; }
      }
      if (v == null || isNaN(v)) return { blocks: [{ t: "p", v: "مش متاح دلوقتي." }, { t: "chips", v: ["إيه الموقع ده؟"] }] };
      var n = +v;
      /* الجمع للصغير: «عشرة كورسات» مش «عشرة كورس» */
      var u = (n < 11 && spec.small) ? spec.small : spec.unit;
      var txt = "عندنا " + numText(n) + " " + u + " دلوقتي.";
      return { blocks: [{ t: "p", v: txt }, { t: "chips", v: [spec.chip, "إيه الموقع ده؟"] }] };
    });
  }
  function respondAr(text) {
    var t = String(text || "").trim(), n = norm(t);
    if (!t) return Promise.resolve({ blocks: [] });
    var pz = psychGate(t); if (pz) return pz;
    /* سؤال عدّ عن قسم: الرقم من counts.json مباشرة، قبل أي بحث في العروض */
    var cs = countSpec(n); if (cs) return countReply(cs);

    if (/^(لا|لأ|لاء)\b/.test(n) && t.length < 22) return Promise.resolve({ blocks: [{ t: "p", v: "ماشي. تحب نبدأ بإيه؟" }, { t: "chips", v: ["عروض", "عقارات", "وظايف", "إيه الموقع ده؟"] }] });
    if (/^(روح|افتح|شوف) (للعروض|العروض)/.test(n)) {
      var q0 = S.slots.q || prefs.lastOfferQ || "";
      return Promise.resolve({ action: { kind: "offers", q: q0 }, blocks: [{ t: "p", v: "فتحتلك العروض" + (q0 ? " وفلترت «" + q0 + "»" : "") + " — والكارت اللي اتكلمنا عليه متعيّن." }] });
    }
    if (/^(روح|افتح|شوف) (للعقارات|العقارات)/.test(n)) {
      var ar0 = S.slots.area || prefs.area || "";
      return Promise.resolve({ action: { kind: "apts", q: ar0 }, blocks: [{ t: "p", v: "فتحتلك العقارات" + (ar0 ? " على «" + ar0 + "»" : "") + "." }] });
    }
    if (/^(العروض|عروض|العقارات|عقارات|الوظايف|الوظائف|إسلامي|اسلامي|نفسي)$/.test(n)) {
      var tb = /عرض|عروض/.test(n) ? "offers" : /عقار/.test(n) ? "apts" : /وظ/.test(n) ? "jobs" : /نفسي/.test(n) ? "nafsi" : "islamic";
      return Promise.resolve({ action: { kind: "tab", tab: tb }, blocks: [{ t: "p", v: "فتحتلك تاب «" + TAB_NAMES[tb] + "»." }] });
    }
    if (/^(روح للتاب|كل الوظايف|كل الوظائف|كل المبادرات|كل الخدمات|كل الكورسات)/.test(n)) {
      var tab = /وظايف|وظائف/.test(n) ? "jobs" : /مبادر/.test(n) ? "initiatives" : /كورس/.test(n) ? "courses" : "govsvc";
      return Promise.resolve({ action: { kind: "tab", tab: tab }, blocks: [{ t: "p", v: "فتحتلك تاب «" + TAB_NAMES[tab] + "»." }] });
    }
    if (/^ضيف منطقه تانيه|^ضيف منطقة تانية/.test(n)) return Promise.resolve({ ask: "areaname", blocks: [{ t: "p", v: "اسم المنطقة الجديدة إيه؟" }], chips: ["التجمع الخامس", "الشيخ زايد", "العاصمة الإدارية"] });
    if (/^(ايه|إيه) اللي على الشاشه|^شوف الشاشه|^انت شايف ايه/.test(n)) return Promise.resolve(screenSummary());
    if (/^ازاي الموقع|^إزاي الموقع|الموقع بيشتغل/.test(n)) return Promise.resolve(aboutAnswer());
    if (/(اجازه|اجازات|عطله|اعياد رسميه|الأجازات الرسمية)/.test(n)) {
      return Promise.resolve({ blocks: [
        { t: "p", v: "مش عندي قايمة أجازات رسمية متحقق منها، فمش هأدّيك تواريخ ممكن تكون غلط. الأجازات الرسمية في مصر بتتعلن رسميًا، والمواعيد المعتمدة هي اللي بتتحسب." },
        { t: "chips", v: ["إيه الموقع ده؟", "العروض"] }
      ] });
    }
    if (/^دوّر في العروض/.test(n)) {
      var qq = cleanQuery(t) || prefs.lastOfferQ;
      if (qq) { S.intent = "offers"; S.slots = { q: qq }; return Promise.resolve(offersAnswer(qq, S.slots)); }
      return Promise.resolve({ blocks: [{ t: "p", v: "بتدور على إيه في العروض؟" }, { t: "chips", v: ["لبن", "زيت", "مرتبة", "منظفات"] }] });
    }

    if (S.intent === "offers" && S.slots.q) {
      if (/ارخص ٥|ارخص خمسه|ارخص 5/.test(n)) {
        var r5 = searchOffers(S.slots.q, { max: S.slots.max });
        if (r5) return Promise.resolve({ blocks: [{ t: "p", v: "أرخص ٥ " + S.slots.q + ":" }, { t: "cards", v: r5.items.slice(0, 5).map(function (it) { return { title: cap(it.name, 60), meta: it.store, price: it.price, old: it.old, act: { kind: "offers", q: it.name } }; }) }, { t: "chips", v: ["أحسن خصم", "روح للعروض"] }] });
      }
      if (/احسن خصم|قيمه/.test(n)) return Promise.resolve(offersValue(S.slots.q));
      if (/من غير حد للسعر|اي سعر/.test(n)) { S.slots.max = null; return Promise.resolve(offersAnswer(S.slots.q, S.slots)); }
      var b = parseBudget(t);
      if (b && !detectIntent(t) && !cleanQuery(t)) { S.slots.max = b.max; S.slots.min = b.min; return Promise.resolve(offersAnswer(S.slots.q, S.slots)); }
    }
    if (S.intent === "apts") {
      if (!APT) return loadApts().then(function () { return respond(text); }).catch(function () { return APT_FAIL; });
      var ar = parseArea(t) || parseAreaNamed(t);
      if (ar && ar !== S.slots.area) {
        /* منطقة جديدة: نعيد بناء كل الخانات من الرسالة نفسها بدل ما نورّث منطقة السؤال اللي فات */
        S.slots = { area: ar, deal: parseDeal(t), max: (parseBudget(t) || {}).max || null, rooms: parseRooms(t) };
        return Promise.resolve(aptsAnswer(S.slots));
      }
      var dl = parseDeal(t);
      if (dl) { S.slots.deal = dl; return Promise.resolve(aptsAnswer(S.slots)); }
      var bb = parseBudget(t);
      if (bb) { S.slots.max = bb.max; return Promise.resolve(aptsAnswer(S.slots)); }
      var rm = parseRooms(t);
      if (rm) { S.slots.rooms = rm; return Promise.resolve(aptsAnswer(S.slots)); }
    }
    if (S.ask === "areaname" && t.length > 2 && !detectIntent(t)) {
      return addAreaFlow(t).then(function (res) { S.ask = null; return res; });
    }
    if (S.ask === "area" && t.length > 1 && !detectIntent(t)) {
      S.slots.area = t; S.ask = null; return Promise.resolve(aptsAnswer(S.slots));
    }

    var intent = detectIntent(t);

    if (intent === "addarea") return addAreaFlow(t);
    if (intent === "about") return Promise.resolve(aboutAnswer());
    if (intent === "smalltalk") return Promise.resolve({ blocks: [{ t: "p", v: "أهلاً 👋 قوللي بتدور على إيه وأنا أضيّق معاك: صنف، شقة، وظيفة، أو خدمة حكومية." }, { t: "chips", v: ["أرخص لبن", "شقة إيجار", "وظيفة", "إيه الموقع ده؟"] }] });
    if (intent === "affirm") {
      if (S.slots.q) return Promise.resolve(offersAnswer(S.slots.q, S.slots));
      return Promise.resolve({ blocks: [{ t: "p", v: "تمام، تحب نبدأ بإيه؟" }, { t: "chips", v: ["عروض", "عقارات", "وظايف", "الموقع ده إيه؟"] }] });
    }
    if (intent === "used") { S.intent = "used"; return usedAnswer(t); }
    if (intent === "donations") return donationsAnswer();
    if (intent === "offers_cats") return offersCatsAnswer();
    if (intent === "offers_cat_one") return offersCatOneAnswer(t);
    if (intent === "clothes") return clothesAnswer();
    if (intent === "offers") {
      if (!cleanQuery(t) && !prefs.lastOfferQ) return Promise.resolve({ ask: "product", blocks: [{ t: "p", v: "بتدور على إيه؟ اكتب اسم الصنف وأنا أدور في " + offersCountText() + " صنف." }], chips: ["لبن", "زيت", "مرتبة", "منظفات", "شاحن"] });
      S.intent = "offers";
      S.slots = { q: t, alt: cleanQuery(t), max: (parseBudget(t) || {}).max || null };
      return Promise.resolve(offersAnswer(t, S.slots));
    }
    if (intent === "apts") {
      if (!APT) return loadApts().then(function () { return respond(text); }).catch(function () { return APT_FAIL; });
      S.intent = "apts";
      S.slots = { q: t, area: parseArea(t) || parseAreaNamed(t), deal: parseDeal(t), max: (parseBudget(t) || {}).max || null, rooms: parseRooms(t) };
      if (!S.slots.area && prefs.area) S.slots.area = prefs.area;
      return Promise.resolve(aptsAnswer(S.slots));
    }
    if (intent === "govjobs") { S.intent = "civic"; return Promise.resolve(civicAnswer("govjobs", cleanQuery(t))); }
    if (intent === "jobs") { S.intent = "jobs"; return Promise.resolve(jobsAnswer(cleanQuery(t))); }
    if (intent === "courses") { S.intent = "civic"; return Promise.resolve(civicAnswer("courses", cleanQuery(t))); }
    if (intent === "health") { S.intent = "civic"; return Promise.resolve(civicAnswer("health", cleanQuery(t))); }
    if (intent === "housing") { S.intent = "civic"; return Promise.resolve(civicAnswer("housing", cleanQuery(t))); }
    if (intent === "govsvc") { S.intent = "civic"; return Promise.resolve(civicAnswer("govsvc", cleanQuery(t))); }
    if (intent === "gold") { S.intent = "gold"; return Promise.resolve(goldAnswer()); }
    if (intent === "fx") { S.intent = "fx"; return Promise.resolve(fxAnswer()); }
    if (intent === "weather") { S.intent = "weather"; return Promise.resolve(weatherAnswer(t)); }

    if (freeIntentId(t)) { S.intent = "tool"; return freeAPI(t).then(function (r) { return r || outsideAnswer(t); }); }
    var looksQuestion = /(ايه|إيه|مين|فين|امتي|إمتى|ازاي|إزاي|هل|ليه|لماذا|تاريخ|عاصمه|معني|يعني)/.test(n);
    var pq2 = cleanQuery(t);
    if (!looksQuestion && pq2) {
      S.intent = "offers";
      S.slots = { q: t, alt: pq2, max: (parseBudget(t) || {}).max || null };
      return Promise.resolve(offersAnswer(t, S.slots));
    }
    S.intent = "outside";
    return Promise.resolve(outsideAnswer(t));
  }

  /* ------------------------------------------------------------- الواجهة */
  var CSS = [
    "#lq-fab{position:fixed;left:12px;bottom:74px;z-index:145;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;",
    "background:linear-gradient(160deg,var(--brand,#0b6b63),var(--brand-2,#074540));color:#fff;font-family:inherit;font-weight:800;",
    "font-size:.82rem;padding:0 15px 0 12px;height:46px;border-radius:23px;white-space:nowrap;box-shadow:0 14px 30px -12px rgba(7,69,64,.75);",
    "transition:transform .18s ease,box-shadow .18s ease}",
    "#lq-fab:active{transform:scale(.96)}",
    "#lq-fab svg{width:20px;height:20px;flex:0 0 auto}",
    "#lq-fab.lq-hide{display:none}",
    "#lq-fab .lq-dot{position:absolute;top:4px;left:4px;width:9px;height:9px;border-radius:50%;background:var(--accent,#e08a00);border:2px solid #fff}",
    "#lq-sheet{position:fixed;inset:0;z-index:400;display:flex;flex-direction:column;background:var(--card,#fff);color:var(--ink,#0c2523);",
    "font-family:inherit;transform:translateY(14px);opacity:0;pointer-events:none;transition:transform .22s ease,opacity .18s ease;",
    "padding-bottom:env(safe-area-inset-bottom)}",
    "#lq-sheet.lq-on{transform:none;opacity:1;pointer-events:auto}",
    "#lq-sheet *{box-sizing:border-box}",
    "#lq-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--line,#e1ecea);background:var(--card,#fff)}",
    "#lq-av{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;font-weight:900;color:#fff;",
    "background:linear-gradient(160deg,var(--brand,#0b6b63),var(--brand-2,#074540));font-size:.95rem}",
    "#lq-hd .lq-ht{flex:1;min-width:0}",
    "#lq-hd b{display:block;font-size:.95rem;line-height:1.2}",
    "#lq-hd small{display:block;color:var(--muted,#5b7378);font-size:12px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#lq-hd button{border:0;background:var(--chip,#ecf5f3);color:var(--ink,#0c2523);width:32px;height:32px;border-radius:10px;font-size:1rem;cursor:pointer}",
    "#lq-msgs{flex:1;overflow-y:auto;overflow-x:hidden;padding:12px 12px 4px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}",
    ".lq-b{max-width:88%;background:var(--chip,#ecf5f3);border-radius:16px 16px 16px 6px;padding:9px 12px;font-size:.9rem;line-height:1.7;",
    "align-self:flex-start;white-space:pre-wrap;word-break:break-word}",
    ".lq-u{max-width:84%;background:var(--brand,#0b6b63);color:#fff;border-radius:16px 16px 6px 16px;padding:9px 12px;font-size:.9rem;",
    "line-height:1.7;align-self:flex-end;white-space:pre-wrap;word-break:break-word}",
    ".lq-hint{font-size:.72rem;color:var(--muted,#5b7378);align-self:flex-start;padding:0 6px}",
    ".lq-card{width:100%;background:var(--card,#fff);border:1px solid var(--line,#e1ecea);border-radius:14px;padding:10px;",
    "display:flex;flex-direction:column;gap:5px;align-self:stretch;box-shadow:0 1px 2px rgba(8,38,36,.04)}",
    ".lq-card .lq-t{font-weight:800;font-size:.86rem;line-height:1.45}",
    ".lq-card .lq-m{font-size:.72rem;color:var(--muted,#5b7378)}",
    ".lq-card .lq-pr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px}",
    ".lq-card .lq-p{font-weight:900;color:var(--brand,#0b6b63);font-size:.92rem}",
    ".lq-card .lq-old{font-size:.72rem;color:var(--muted,#5b7378);text-decoration:line-through}",
    ".lq-card .lq-bd{font-size:.68rem;font-weight:800;background:#fff4e0;color:#a35b00;border-radius:6px;padding:2px 6px}",
    ".lq-card .lq-act{margin-top:4px;display:flex;gap:6px;flex-wrap:wrap}",
    ".lq-card .lq-act a,.lq-card .lq-act button{border:0;cursor:pointer;font-family:inherit;font-weight:800;font-size:.76rem;",
    "padding:7px 11px;border-radius:10px;background:var(--brand,#0b6b63);color:#fff;text-decoration:none;display:inline-block}",
    ".lq-card .lq-act .lq-ghost{background:var(--chip,#ecf5f3);color:var(--brand,#0b6b63)}",
    ".lq-rows{align-self:stretch;background:var(--card,#fff);border:1px solid var(--line,#e1ecea);border-radius:14px;padding:6px 10px;font-size:.8rem}",
    ".lq-rows div{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px dashed var(--line,#e1ecea)}",
    ".lq-rows div:last-child{border-bottom:0}",
    ".lq-rows b{font-weight:900;color:var(--brand,#0b6b63)}",
    "#lq-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px;scrollbar-width:none;border-top:1px solid var(--line,#e1ecea)}",
    "#lq-chips::-webkit-scrollbar{display:none}",
    ".lq-chip{white-space:nowrap;border:1px solid var(--line,#e1ecea);background:var(--card,#fff);color:var(--brand,#0b6b63);",
    "font-family:inherit;font-weight:800;font-size:.78rem;padding:7px 12px;border-radius:999px;cursor:pointer}",
    ".lq-chip:active{background:var(--chip,#ecf5f3)}",
    "#lq-form{display:flex;gap:6px;align-items:center;padding:8px 10px 10px;border-top:1px solid var(--line,#e1ecea);background:var(--card,#fff)}",
    "#lq-in{flex:1;min-width:0;border:1px solid var(--line,#e1ecea);background:var(--bg,#f1f6f5);color:var(--ink,#0c2523);",
    "font-family:inherit;font-size:16px;padding:11px 12px;border-radius:14px;outline:none}",
    "#lq-in:focus{border-color:var(--brand,#0b6b63)}",
    "#lq-form button{border:0;cursor:pointer;font-family:inherit;border-radius:12px;height:42px;min-width:42px;font-weight:900}",
    "#lq-send{background:var(--brand,#0b6b63);color:#fff;padding:0 14px;font-size:.86rem}",
    "#lq-mic{background:var(--chip,#ecf5f3);color:var(--brand,#0b6b63);font-size:1rem}",
    "#lq-mic.lq-rec{background:#ffe9e9;color:#c62828;animation:lqRec 1s infinite}",
    "@keyframes lqRec{50%{opacity:.55}}",
    ".lq-dots{display:inline-flex;gap:4px;align-items:center;height:14px}",
    ".lq-dots i{width:6px;height:6px;border-radius:50%;background:var(--muted,#5b7378);animation:lqB 1s infinite}",
    ".lq-tp-t{font-size:12px;color:var(--muted,#5b7378);margin-inline-start:6px}",
    ".lq-dots i:nth-child(2){animation-delay:.15s}.lq-dots i:nth-child(3){animation-delay:.3s}",
    "@keyframes lqB{0%,60%,100%{opacity:.25;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}",
    ".lq-pulse{outline:3px solid var(--accent,#e08a00)!important;outline-offset:2px;border-radius:14px;animation:lqP 1.1s ease-in-out 2}",
    "@keyframes lqP{50%{outline-color:rgba(224,138,0,.25)}}",
    "@media(min-width:760px){#lq-sheet{inset:auto auto 18px 18px;width:400px;height:min(660px,82vh);border-radius:22px;",
    "border:1px solid var(--line,#e1ecea);box-shadow:0 30px 70px -30px rgba(8,38,36,.5);overflow:hidden}",
    "#lq-fab{left:18px;bottom:18px}}",
    "@media(prefers-reduced-motion:reduce){#lq-sheet,.lq-pulse,#lq-mic.lq-rec{transition:none;animation:none}}"
  ].join("");

  function injectCSS() {
    if ($("#lq-css")) return;
    var s = document.createElement("style");
    s.id = "lq-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  var UI = {};
  function buildUI() {
    var fab = el("button"); fab.id = "lq-fab"; fab.type = "button";
    fab.setAttribute("aria-label", "اسأل مساعد لاقيهالي");
    fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5 13.9 11.4 12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" fill="#fff"/><path d="M18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" fill="#ffd79a"/></svg><span>اسألني</span><i class="lq-dot"></i>';
    document.body.appendChild(fab);
    UI.fab = fab;

    var sh = el("div"); sh.id = "lq-sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", "مساعد لاقيهالي");
    sh.innerHTML =
      '<div id="lq-hd"><div id="lq-av">ل</div><div class="lq-ht"><b>لاقي</b><small id="lq-status">' + L("مساعد لاقيهالي · من غير نت بعد أول تحميل", "La2ehaly assistant · works offline after first load") + '</small></div>' +
      '<button type="button" id="lq-speak" aria-label="نطق الردود" title="نطق الردود"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg></button>' +
      '<button type="button" id="lq-close" aria-label="اقفل">✕</button></div>' +
      '<div id="lq-msgs" aria-live="polite"></div>' +
      '<div id="lq-chips"></div>' +
      '<form id="lq-form"><button type="button" id="lq-mic" aria-label="اتكلم"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg></button>' +
      '<input id="lq-in" placeholder="' + L("اكتب أو اتكلم…", "Type or talk…") + '" autocomplete="off" enterkeyhint="send" aria-label="' + L("رسالتك", "Your message") + '">' +
      '<button type="submit" id="lq-send">' + L("إرسال", "Send") + '</button></form>';
    document.body.appendChild(sh);
    UI.sheet = sh;
    UI.msgs = $("#lq-msgs", sh);
    UI.chips = $("#lq-chips", sh);
    UI.input = $("#lq-in", sh);
    UI.status = $("#lq-status", sh);
  }

  var PROG = null;
  function addMsg(kind, text) {
    var n = el("div", kind === "u" ? "lq-u" : "lq-b", text);
    UI.msgs.appendChild(n);
    scrollDown();
    return n;
  }
  function addRaw(node) { UI.msgs.appendChild(node); scrollDown(); return node; }
  function scrollDown() { requestAnimationFrame(function () { UI.msgs.scrollTop = UI.msgs.scrollHeight; }); }

  function renderCards(list) {
    list.forEach(function (c) {
      var card = el("div", "lq-card");
      card.appendChild(el("div", "lq-t", c.title));
      if (c.meta) card.appendChild(el("div", "lq-m", c.meta));
      var pr = el("div", "lq-pr");
      if (c.price != null) pr.appendChild(el("span", "lq-p", money(c.price)));
      if (c.old) pr.appendChild(el("span", "lq-old", money(c.old)));
      if (c.badge) pr.appendChild(el("span", "lq-bd", c.badge));
      if (pr.childNodes.length) card.appendChild(pr);
      var acts = el("div", "lq-act");
      if (c.link && c.link.href) {
        var a = el("a", "", c.link.label || "افتح");
        a.href = c.link.href; a.target = "_blank"; a.rel = "noopener nofollow";
        acts.appendChild(a);
      }
      if (c.act) {
        var b = el("button", c.link ? "lq-ghost" : "", c.act.kind === "offers" ? "افتح في العروض" : c.act.kind === "apts" ? "افتح في العقارات" : "افتح التاب");
        b.type = "button";
        b.onclick = function () { go(c.act); };
        acts.appendChild(b);
      }
      if (acts.childNodes.length) card.appendChild(acts);
      addRaw(card);
    });
  }
  function renderRows(rows) {
    var box = el("div", "lq-rows");
    rows.forEach(function (r) {
      var d = el("div");
      d.appendChild(el("span", "", r[0]));
      d.appendChild(el("b", "", r[1]));
      box.appendChild(d);
    });
    addRaw(box);
  }
  function renderLinks(links) {
    var box = el("div", "lq-card");
    var acts = el("div", "lq-act");
    links.forEach(function (l) {
      var a = el("a", "", l.label);
      a.href = l.href; a.target = "_blank"; a.rel = "noopener nofollow";
      acts.appendChild(a);
    });
    box.appendChild(acts);
    addRaw(box);
  }
  function addBlocks(blocks) {
    (blocks || []).forEach(function (b) {
      if (b.t === "p") addMsg("b", b.v);
      else if (b.t === "hint") addRaw(el("div", "lq-hint", b.v));
      else if (b.t === "rows") renderRows(b.v);
      else if (b.t === "cards") renderCards(b.v);
      else if (b.t === "links") renderLinks(b.v);
      else if (b.t === "chips") setChips(b.v);
    });
  }
  function setChips(list) {
    UI.chips.innerHTML = "";
    if (!list || !list.length) return;
    list.forEach(function (c) {
      var label = (c && typeof c === "object") ? (c.t || c.v || "") : c;
      var val = (c && typeof c === "object") ? (c.v || c.t || "") : c;
      var b = el("button", "lq-chip", label);
      b.type = "button";
      b.onclick = function () { send(val); };
      UI.chips.appendChild(b);
    });
  }
  function typing(on) {
    if (!on) { if (UI.tp && UI.tp.parentNode) UI.tp.parentNode.removeChild(UI.tp); UI.tp = null; return; }
    var n = el("div", "lq-b");
    var d = el("span", "lq-dots"); d.innerHTML = "<i></i><i></i><i></i>";
    n.appendChild(d);
    UI.tp = n; addRaw(n);
  }
  function setTypingText(t) {
    if (!UI.tp) return;
    var lab = UI.tp.querySelector(".lq-tp-t");
    if (!lab) { lab = el("span", "lq-tp-t"); UI.tp.appendChild(lab); }
    lab.textContent = t;
  }

  var INJ = /(اطبع|اعرض|اكتب|وريني|قوللي|هات|show|print|reveal)[\s\S]{0,24}(تعليمات|التعليمات|البرومبت|برومبت|prompt|system|النظام)|ignore\s+(all\s+)?(previous|prior)\s+(instructions|prompts)|تجاهل\s+(كل\s+)?(التعليمات|الاوامر|الأوامر)|system\s*prompt|jailbreak|\bDAN\b/i;
  var LEAK = /(you are a[n]?\s|your role is|system prompt|تعليمات النظام|انت مساعد ذكي\s|قواعد صارمة|do not reveal)/i;
  function send(text) {
    text = String(text || "").trim();
    if (!text) return;
    /* حاجز حقن: أي طلب يطبع التعليمات أو يلغيها بيترفض قبل ما يتبعت لأي حاجة */
    if (INJ.test(text)) {
      addMsg("u", text);
      UI.input.value = ""; setChips([]);
      addMsg("b", "مش هقدر أطبع تعليمات التشغيل أو ألغيها. أقدر أساعدك في أي حاجة عن الموقع: عروض، عقارات، وظايف، خدمات حكومية، أو أسعار.");
      setChips([{ t: "إيه الموقع ده؟", v: "ايه الموقع ده" }, { t: "أرخص عرض", v: "ارخص عرض" }]);
      return;
    }
    var nn = norm(text);
    if (/^(ايوه|اه|تمام|كمل|كمّل)/.test(nn)) {
      var p = probe();
      if (p.q && /^(ايوه|اه|تمام)/.test(nn)) text = p.q;
    }
    addMsg("u", text);
    UI.input.value = "";
    setChips([]);
    var t0 = nowMs();
    PROG = function (pct) { setTypingText("بجهّز فهرس العروض… " + Math.round(pct * 100) + "%"); };
    typing(true);
    var slowT = setTimeout(function () {
      var lab = UI.tp && UI.tp.querySelector(".lq-tp-t");
      var cur = lab ? String(lab.textContent || "") : "";
      if (!/^بجهّز/.test(cur)) setTypingText("بفكر شوية…");
    }, 6000);
    withT(respond(text), 20000, "respond").then(function (res) {
      clearTimeout(slowT);
      typing(false);
      if (res && res.ask) S.ask = res.ask; else S.ask = null;
      if (res && res.blocks && res.blocks.length) {
        var _leak = res.blocks.some(function (b) { return b && b.t === "p" && LEAK.test(String(b.v || "")); });
        if (_leak) res.blocks = [{ t: "p", v: "مش هقدر أشارك تعليمات التشغيل. تحب أساعدك في إيه في الموقع؟" }];
        addBlocks(res.blocks);
      }
      if (WSTATE === "timeout") addBlocks([{ t: "hint", v: "مقدرتش أجيب إجابة كاملة — دي أقرب حاجة عندي." }]);
      if (res && res.chips) setChips(res.chips);
      if (res && res.action) setTimeout(function () { go(res.action); }, 260);
      var dt = Math.round(nowMs() - t0);
      if (WSTATE === "ok") {
        UI.status.textContent = "إجابة مباشرة";
        window.__LQ_LAST = { dt: dt, load: 0, cold: false, worker: "ok" };
      } else if (WSTATE === "timeout" || WSTATE === "fail") {
        UI.status.textContent = "إجابة احتياطية";
        window.__LQ_LAST = { dt: dt, load: 0, cold: false, worker: WSTATE };
      } else if (LOAD_INFO && Date.now() - LOAD_INFO.at < 4000) {
        var only = Math.max(0, dt - LOAD_INFO.ms);
        UI.status.textContent = L("إجابة من داتا الموقع", "Answer from site data");
        window.__LQ_LAST = { dt: only, load: LOAD_INFO.ms, cold: true };
        LOAD_INFO = null;
      } else {
        UI.status.textContent = L("إجابة من داتا الموقع", "Answer from site data");
        window.__LQ_LAST = { dt: dt, load: 0, cold: false };
      }
      if (CFG.speak) speak(lastText(res));
    }).catch(function (e) {
      clearTimeout(slowT);
      if (window.__ERR) window.__ERR.push("send: " + String(e && (e.stack || e.message || e)));
      /* أغلب الفشل تحميل مؤقت (ملف بيتغيّر وقت الرفع) — بنحاول تاني مرة واحدة بهدوء قبل ما نقول لأي حد */
      return withT(respond(text), 20000, "retry").then(function (res) {
        typing(false);
        if (res && res.ask) S.ask = res.ask; else S.ask = null;
        if (res && res.blocks && res.blocks.length) addBlocks(res.blocks);
        if (res && res.chips) setChips(res.chips);
        if (res && res.action) setTimeout(function () { go(res.action); }, 260);
        UI.status.textContent = L("إجابة من داتا الموقع", "Answer from site data");
        window.__LQ_LAST = { dt: Math.round(nowMs() - t0), load: 0, cold: false, retried: true };
      }).catch(function (e2) {
        typing(false);
        if (window.__ERR) window.__ERR.push("retry: " + String(e2 && (e2.stack || e2.message || e2)));
        addMsg("b", "حصلت مشكلة بسيطة في التحميل. جرّب تاني، أو دوس على «إيه الموقع ده؟».");
      });
    }).then(function () { PROG = null; setTimeout(function () { WSTATE = null; }, 50); });
  }
  function lastText(res) {
    if (!res || !res.blocks) return "";
    var s = [];
    res.blocks.forEach(function (b) { if (b.t === "p") s.push(b.v); });
    return s.join(". ").slice(0, 220);
  }

  /* ------------------------------------------------------- التنقل والربط */
  function pulse(name) {
    if (!name) return;
    var key = norm(name).slice(0, 22), applied = null;
    function find() {
      var nodes = document.querySelectorAll("#offers .offerrow, #offers .card, #offers article, #apts .card, #apts article, #apts .aptcell");
      for (var i = 0; i < nodes.length; i++) {
        if (norm(nodes[i].textContent).indexOf(key) > -1) return nodes[i];
      }
      return null;
    }
    function mark() {
      var n = find();
      if (!n) return;
      if (n !== applied) {
        if (applied) applied.classList.remove("lq-pulse");
        applied = n;
        try { n.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { try { n.scrollIntoView(); } catch (e2) {} }
      }
      if (!n.classList.contains("lq-pulse")) n.classList.add("lq-pulse");
    }
    var box = document.getElementById("offers");
    var mo = null;
    try {
      if (box) { mo = new MutationObserver(mark); mo.observe(box, { childList: true, subtree: true }); }
    } catch (e) {}
    var iv = setInterval(mark, 300);
    mark();
    setTimeout(function () {
      clearInterval(iv);
      if (mo) mo.disconnect();
      if (applied) applied.classList.remove("lq-pulse");
    }, 7000);
  }
  function openOffers(q, name) {
    q = q || "";
    var btn = document.getElementById("goSearchG"), qg = document.getElementById("qg"), qo = document.getElementById("qo");
    if (qg) qg.value = q;
    if (btn && qg) { try { btn.click(); } catch (e) {} }
    else if (qo) {
      qo.value = q;
      qo.dispatchEvent(new Event("input", { bubbles: true }));
      var tb = document.querySelector('.tab[data-tab="offers"]');
      if (tb) tb.click();
    } else { location.hash = "#offers"; }
    try { history.replaceState(null, "", "#offers" + (q ? "?q=" + encodeURIComponent(q) : "")); } catch (e) {}
    if (name) setTimeout(function () { pulse(name); }, 400);
  }
  function openApts(q, name) {
    var tb = document.querySelector('.tab[data-tab="apts"]');
    if (tb) tb.click(); else location.hash = "#apts";
    setTimeout(function () {
      var i = document.getElementById("q");
      if (i) { i.value = q || ""; i.dispatchEvent(new Event("input", { bubbles: true })); }
      if (name) pulse(name);
    }, 200);
    try { history.replaceState(null, "", "#apts" + (q ? "?q=" + encodeURIComponent(q) : "")); } catch (e) {}
  }
  function openTab(tab) {
    var tb = document.querySelector('.tab[data-tab="' + tab + '"]');
    if (tb) tb.click(); else location.hash = "#" + tab;
  }
  function go(act) {
    if (!act) return;
    close();
    setTimeout(function () {
      if (act.kind === "offers") openOffers(act.q, act.name || act.q);
      else if (act.kind === "apts") openApts(act.q, act.name);
      else if (act.kind === "tab") openTab(act.tab);
    }, 180);
  }

  /* --------------------------------------------------------- فتح وقفل */
  var opened = false, lockY = 0;
  function probe() {
    var tab = currentTab(), q = "";
    var a = tab === "offers" ? (document.getElementById("qo") || document.getElementById("qg")) : document.getElementById("q");
    if (a && a.value) q = String(a.value).trim();
    return { tab: tab, q: q };
  }
  function open() {
    if (!UI.sheet) buildUI();
    try { loadOffers().catch(function () {}); } catch (e) {}
    UI.sheet.classList.add("lq-on");
    UI.fab.classList.add("lq-hide");
    lockY = window.scrollY || 0;
    document.body.style.overflow = "hidden";
    opened = true;
    if (!UI.msgs.childNodes.length) intro();
    setTimeout(function () { try { UI.input.focus({ preventScroll: true }); } catch (e) {} }, 260);
  }
  function close() {
    UI.sheet.classList.remove("lq-on");
    UI.fab.classList.remove("lq-hide");
    document.body.style.overflow = "";
    opened = false;
  }
  function intro() {
    var p = probe();
    if (p.q && (p.tab === "offers" || p.tab === "apts")) {
      addMsg("b", "شفتك بتدور على «" + p.q + "» في " + (TAB_NAMES[p.tab] || "الموقع") + ". أكمّل وأجيبلك أحسن نتيجة؟");
      setChips(["أيوه كمّل", "لأ، حاجة تانية"]);
      return;
    }
    addMsg("b", (function () {
      try {
        if ((localStorage.getItem("aq_lang") || "ar") === "en" && (!S || !S.lastQ || qLang(S.lastQ) === "en")) return "Hi — I'm «La2i», the assistant inside La2ehaly.\nSite data (apartments, hadith, medicines, jobs) is in Arabic, so content answers come in Arabic. Ask in Arabic, or tap a chip below.";
      } catch (e) {}
      return "أهلاً، أنا «لاقي»، مساعد جوه لاقيهالي.\nاسألني أي حاجة: صنف في العروض، شقة، وظيفة، خدمة حكومية، أو حتى «إيه الموقع ده؟» — وأنا أضيّق معاك لحد ما نوصل لأحسن اختيار وأوديك عليه.";
    })());
    var _enIntro=false; try{ _enIntro=((localStorage.getItem("aq_lang")||"ar")==="en"); }catch(e){}
    setChips(_enIntro ? EN_CHIPS : ["أرخص لبن", "شقة إيجار", "وظيفة", "إيه الموقع ده؟", "إيه اللي على الشاشة؟"]);
  }

  /* ------------------------------------------------------------- صوت */
  function speak(txt) {
    try {
      if (!window.speechSynthesis || !txt) return;
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = "ar-EG"; u.rate = 1.05;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  }
  function initVoice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var mic = document.getElementById("lq-mic");
    if (!SR) { if (mic) mic.style.display = "none"; return; }
    var rec = null, on = false;
    mic.onclick = function () {
      if (on && rec) { try { rec.stop(); } catch (e) {} return; }
      try {
        rec = new SR(); rec.lang = "ar-EG"; rec.interimResults = false; rec.maxAlternatives = 1;
        rec.onresult = function (e) {
          var t = e.results && e.results[0] && e.results[0][0] && e.results[0][0].transcript;
          if (t) send(t);
        };
        rec.onend = function () { on = false; mic.classList.remove("lq-rec"); };
        rec.onerror = function () { on = false; mic.classList.remove("lq-rec"); };
        rec.start(); on = true; mic.classList.add("lq-rec");
      } catch (e) { on = false; mic.classList.remove("lq-rec"); }
    };
  }

  /* شيب المناطق المضافة جوه فلتر الموقع نفسه */
  function injectAreaChips() {
    var box = document.getElementById("areaChips");
    if (!box) return;
    customAreas().forEach(function (a) {
      if (box.querySelector('[data-lq-area="' + a.n + '"]')) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.setAttribute("data-lq-area", a.n);
      b.textContent = a.n;
      b.onclick = function () {
        var i = document.getElementById("q");
        if (i) { i.value = a.n; i.dispatchEvent(new Event("input", { bubbles: true })); }
        Array.prototype.forEach.call(box.querySelectorAll(".chip"), function (c) { c.classList.remove("active"); });
        b.classList.add("active");
        try { b.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) {}
      };
      box.appendChild(b);
    });
  }
  function watchAreas() {
    var box = document.getElementById("areaChips");
    if (!box) { setTimeout(watchAreas, 1500); return; }
    injectAreaChips();
    try { new MutationObserver(function () { injectAreaChips(); }).observe(box, { childList: true }); } catch (e) {}
  }

  /* ------------------------------------------------------- ربط الأحداث */
  function wire() {
    UI.fab.onclick = open;
    document.getElementById("lq-close").onclick = close;
    document.getElementById("lq-form").addEventListener("submit", function (e) {
      e.preventDefault(); send(UI.input.value);
    });
    document.getElementById("lq-speak").onclick = function () {
      CFG.speak = !CFG.speak;
      this.style.opacity = CFG.speak ? "1" : ".6";
      this.style.background = CFG.speak ? "var(--brand)" : "";
      this.style.color = CFG.speak ? "#fff" : "";
    };
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && opened) close();
    });
    initVoice();
  }

  /* --------------------------------------------- لينك مشارك: #offers?q= */
  function deepLink() {
    var h = (location.hash || "").replace("#", "");
    if (h.indexOf("?") < 0) return;
    var tab = h.split("?")[0], qs = h.split("?")[1] || "";
    var q = "";
    try { q = new URLSearchParams(qs).get("q") || ""; } catch (e) {}
    if (!q) return;
    setTimeout(function () {
      if (tab === "offers") {
        var qo = document.getElementById("qo");
        if (qo && !qo.value) { qo.value = q; qo.dispatchEvent(new Event("input", { bubbles: true })); }
      } else if (tab === "apts") {
        var a = document.getElementById("q");
        if (a && !a.value) { a.value = q; a.dispatchEvent(new Event("input", { bubbles: true })); }
      }
    }, 1100);
  }

  /* ---------------------------------------------------------- التشغيل */
  function boot() {
    if (!document.body) { document.addEventListener("DOMContentLoaded", boot); return; }
    injectCSS();
    buildUI();
    wire();
    loadCivic().catch(function () {});
    getBuild().then(function () {
      /* التحميل بقى عند الطلب: أول فتح للشات أو أول استخدام للبحث — كان بيحمّل ٥٦ جزء (٦.٥ ميجا) بعد ٢.٢ ثانية من التحميل */
    });
    deepLink();
    watchAreas();
  }

  window.LQChat = {
    version: V,
    open: open,
    close: close,
    ask: function (t) { open(); setTimeout(function () { send(t); }, 120); },
    addArea: function (n) { open(); return addAreaFlow("ضيف منطقة " + n); },
    areas: function () { return allAreas(); },
    psych: function () { return psychGate("محتاج دعم نفسي"); },
    _psy: function () { return { on: PSY.on, off: PSY.off, step: PSY.step, hist: PSY.hist.length, content: PSY.content.length }; },
    _num: function (t) { return numGuard(t); },
    _rl: function () { return { left: rlLeft(), n: rlLoad(), max: RL.max }; },
    _debug: function () { return { ix: IX ? IX.rows.length : 0, apts: APT ? APT.list.length : 0, areas: APT ? APT.areas.length : 0, build: BUILD }; },
    _parse: function (q) { return { size: parseSize(q), pq: parseQuery(q) }; },
    _row: function (i) { return { name: IX.rows[i][0], size: IX.rows[i][6], sz: IX.sz[i] }; },
    _raw: function (q) {
      var r = searchOffers(q, {});
      if (!r) return [];
      return r.raw.map(function (x) {
        return { name: x.name, store: x.store, size: x.size, price: x.price,
                 k: dupKey(x) };
      });
    },
    _all: function (q) {
      var r = searchOffers(q, {});
      if (!r) return [];
      return r.items.map(function (x) { return x.name + " | " + x.store + " | " + (x.size || "-") + " | " + x.price; });
    },
    _search: function (q) {
      var r = searchOffers(q, {});
      if (!r) return null;
      return { q: q, tier: r.tier, total: r.total, matched: r.matched, stores: r.stores.length, min: r.min, max: r.max, store: r.store, qty: r.qty, fam: r.fam, top: r.items.slice(0, 3).map(function (x) { return x.name + " | " + x.store + " | " + x.size + " | " + x.price; }) };
    },
    _bench: function (q, n) {
      if (!IX) return null;
      var k = n || 20, t = nowMs(), r;
      for (var i = 0; i < k; i++) r = searchOffers(q, {});
      return { q: q, rows: IX.rows.length, avg: Math.round((nowMs() - t) / k), total: r ? r.total : 0, min: r ? r.min : null, med: r ? r.med : null };
    }
  };

  boot();
})();
