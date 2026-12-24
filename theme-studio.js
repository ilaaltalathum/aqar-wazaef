/* ============================================================
   استوديو الشكل — بيحفظ شكل الموقع على الجهاز، ويشتغل على
   نفس متغيرات الألوان اللي الصفحة مبنية عليها.
   ============================================================ */
(function () {
  "use strict";
  if (window.LookStudio) return;

  var KEY = "lq_look_v1";
  var root = document.documentElement;
  var DEF = { v: 1, mode: "auto", hue: 190, chroma: 0.095, colors: {}, radius: 20, icons: "soft", dens: 1, wall: true, hist: [] };
  var S = load();
  var undoStack = [];
  var applying = false;
  var ui = {};
  var saveT;

  /* ---------------- تخزين ---------------- */
  function load() {
    var o;
    try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { o = null; }
    if (!o || typeof o !== "object") return clone(DEF);
    var s = clone(DEF);
    ["mode", "hue", "chroma", "radius", "icons", "dens", "wall"].forEach(function (k) {
      if (o[k] !== undefined && o[k] !== null) s[k] = o[k];
    });
    if (o.colors && typeof o.colors === "object") s.colors = o.colors;
    if (Array.isArray(o.hist)) s.hist = o.hist.slice(0, 6);
    return s;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pushUndo() {
    undoStack.push(JSON.stringify(S));
    if (undoStack.length > 40) undoStack.shift();
  }

  /* ---------------- حساب الألوان ---------------- */
  function srgb2lin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function lin2srgb(c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }

  function oklch(L, C, h) {
    var a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    var l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    var m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    var s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    var l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    var r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    var g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    var bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    if (r < -0.0005 || g < -0.0005 || bl < -0.0005 || r > 1.0005 || g > 1.0005 || bl > 1.0005) {
      var lo = 0, hi = C;
      for (var i = 0; i < 14; i++) {
        var mid = (lo + hi) / 2, t = oklchRaw(L, mid, h);
        if (t[0] < 0 || t[0] > 1 || t[1] < 0 || t[1] > 1 || t[2] < 0 || t[2] > 1) hi = mid; else lo = mid;
      }
      var q = oklchRaw(L, lo, h);
      return [clamp255(q[0]), clamp255(q[1]), clamp255(q[2])];
    }
    return [clamp255(lin2srgb(r)), clamp255(lin2srgb(g)), clamp255(lin2srgb(bl))];
  }
  function oklchRaw(L, C, h) {
    var a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    var l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    var m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    var s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    var l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    return [
      lin2srgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      lin2srgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      lin2srgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    ];
  }
  function clamp255(v) { return Math.max(0, Math.min(255, Math.round(v * 255))); }

  function toOklch(rgb) {
    var r = srgb2lin(rgb[0] / 255), g = srgb2lin(rgb[1] / 255), b = srgb2lin(rgb[2] / 255);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    var C = Math.sqrt(A * A + B * B);
    var h = Math.atan2(B, A) * 180 / Math.PI;
    if (h < 0) h += 360;
    return { L: L, C: C, h: h };
  }
  function hex2rgb(h) {
    h = String(h || "").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return [0, 0, 0];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgb2hex(c) {
    return "#" + c.map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("");
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(c1, c2, t) {
    return [Math.round(c1[0] + (c2[0] - c1[0]) * t), Math.round(c1[1] + (c2[1] - c1[1]) * t), Math.round(c1[2] + (c2[2] - c1[2]) * t)];
  }
  function lum(c) {
    var r = srgb2lin(c[0] / 255), g = srgb2lin(c[1] / 255), b = srgb2lin(c[2] / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function ratio(a, b) {
    var l1 = lum(a), l2 = lum(b);
    if (l1 < l2) { var t = l1; l1 = l2; l2 = t; }
    return (l1 + 0.05) / (l2 + 0.05);
  }
  function withL(c, L) { var o = toOklch(c); return oklch(Math.max(0, Math.min(1, L)), o.C, o.h); }
  function fix(fg, bg, min) {
    if (ratio(fg, bg) >= min) return { c: fg, fixed: false };
    var o = toOklch(fg), b = toOklch(bg);
    var dir = b.L > 0.5 ? -1 : 1, L = o.L, out = fg, n = 0;
    while (ratio(out, bg) < min && n < 70) {
      L += dir * 0.02; n++;
      if (L < 0.02) { dir = 1; L = 0.06; }
      if (L > 0.98) { dir = -1; L = 0.94; }
      out = oklch(L, o.C * (1 - Math.min(0.8, n * 0.01)), o.h);
    }
    return { c: out, fixed: true };
  }
  function onColor(bg) {
    return ratio([255, 255, 255], bg) >= 4.5 ? [255, 255, 255] : oklch(0.17, 0.02, toOklch(bg).h);
  }

  /* ---------------- لوحة الألوان ---------------- */
  function isDark() {
    if (S.mode === "dark") return true;
    if (S.mode === "light") return false;
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function pal() {
    var dark = isDark(), H = ((+S.hue || 0) % 360 + 360) % 360;
    var C = Math.max(0, Math.min(0.18, +S.chroma || 0));
    var col = S.colors || {};
    var P = { dark: dark, H: H };

    P.bg = col.bg ? hex2rgb(col.bg) : oklch(dark ? 0.176 : 0.972, dark ? 0.016 : 0.010, H);
    P.card = col.card ? hex2rgb(col.card) : oklch(dark ? 0.223 : 0.998, dark ? 0.014 : 0.003, H);
    P.ink = col.ink ? hex2rgb(col.ink) : oklch(dark ? 0.945 : 0.215, dark ? 0.010 : 0.028, H);
    P.muted = oklch(dark ? 0.74 : 0.50, 0.018, H);
    P.line = oklch(dark ? 0.315 : 0.905, 0.016, H);
    P.brand = col.brand ? hex2rgb(col.brand) : oklch(dark ? 0.70 : 0.435, dark ? Math.min(C, 0.11) : Math.min(C, 0.115), H);
    P.brand2 = col.brand2 ? hex2rgb(col.brand2) : oklch(dark ? 0.255 : 0.30, dark ? 0.045 : 0.075, H);
    var ah = (H >= 140 && H <= 330) ? 68 + (H - 140) * 0.10 : (H + 190) % 360;
    P.accent = col.accent ? hex2rgb(col.accent) : oklch(dark ? 0.755 : 0.665, dark ? 0.125 : 0.145, ah);

    var ga = fix(P.accent, P.bg, 3.1); P.accent = ga.c;
    var g = fix(P.ink, P.bg, 7); P.ink = g.c; P.inkFixed = g.fixed;
    g = fix(P.muted, P.bg, 4.5); P.muted = g.c; P.mutedFixed = g.fixed;
    P.onBrand = onColor(P.brand);
    P.onAccent = onColor(P.accent);
    P.onHead = [255, 255, 255];

    P.price = dark ? withL(P.brand, 0.84) : P.brand2;
    if (ratio(P.price, P.card) < 4.5) P.price = withL(P.brand, dark ? 0.88 : 0.26);
    P.chip = mix(P.card, P.brand, dark ? 0.14 : 0.06);
    P.tint = rgba(P.brand, dark ? 0.17 : 0.09);
    P.deep = dark ? mix(P.bg, [0, 0, 0], 0.3) : mix(P.brand2, [0, 0, 0], 0.18);
    P.glass = "rgba(255,255,255,.12)";
    var sh = mix(P.brand2, [0, 0, 0], dark ? 0.55 : 0.35);
    P.shade = sh[0] + "," + sh[1] + "," + sh[2];
    var hc = Math.max(0.05, Math.min(0.13, toOklch(P.brand).C * 1.05));
    P.headA = oklch(dark ? 0.185 : 0.262, hc * (dark ? 0.55 : 0.82), H);
    P.headB = oklch(dark ? 0.232 : 0.378, hc * (dark ? 0.7 : 0.98), H);
    P.headC = oklch(dark ? 0.282 : 0.452, hc * (dark ? 0.75 : 1.0), H + 7);
    P.headGlow = rgba(P.accent, dark ? 0.26 : 0.3);
    P.ok = oklch(dark ? 0.78 : 0.5, 0.13, 150);
    P.warn = oklch(dark ? 0.8 : 0.55, 0.12, 75);
    P.bad = oklch(dark ? 0.72 : 0.52, 0.16, 25);
    P.okbg = rgba(P.ok, 0.14);
    P.warnbg = rgba(P.warn, 0.14);
    P.badbg = rgba(P.bad, 0.14);
    P.shadow = dark ? "none" : "0 1px 2px rgba(8,38,36,.05), 0 16px 36px -20px " + rgba(P.brand2, 0.34);
    P.radius = Math.round(+S.radius || 0);
    P.pill = P.radius >= 18 ? 999 : (8 + P.radius * 4);
    P.dens = +S.dens || 1;
    P.icoR = { soft: "11px", round: "50%", sharp: "4px", diamond: "2px" }[S.icons] || "11px";
    P.icoClip = S.icons === "diamond" ? "polygon(50% 0,100% 50%,50% 100%,0 50%)" : "none";
    P.fabR = S.icons === "diamond" ? "2px" : (S.icons === "round" ? "50%" : (S.icons === "sharp" ? "6px" : "14px"));
    return P;
  }

  var TILE_OFFSET = [0, -14, 12, -26, 22, -6, 18, -32, 8, 30, -20, 4, 24, -22, 14, -34, 20, -10, 28, -28, 2];
  function tiles(P) {
    var out = {};
    for (var i = 0; i < 21; i++) {
      var h = P.H + TILE_OFFSET[i];
      var a = oklch(P.dark ? 0.425 : 0.475, 0.105, h);
      var b = oklch(P.dark ? 0.265 : 0.305, 0.078, h);
      out["--t" + (i + 1)] = "linear-gradient(150deg," + rgb2hex(a) + "," + rgb2hex(b) + ")";
    }
    return out;
  }

  /* ---------------- التطبيق ---------------- */
  function applyVars() {
    if (!document.documentElement) return null;
    root = document.documentElement;
    var P = pal(), st = root.style;
    st.setProperty("--bg", rgb2hex(P.bg));
    st.setProperty("--card", rgb2hex(P.card));
    st.setProperty("--ink", rgb2hex(P.ink));
    st.setProperty("--muted", rgb2hex(P.muted));
    st.setProperty("--line", rgb2hex(P.line));
    st.setProperty("--brand", rgb2hex(P.brand));
    st.setProperty("--brand-2", rgb2hex(P.brand2));
    st.setProperty("--accent", rgb2hex(P.accent));
    st.setProperty("--chip", rgb2hex(P.chip));
    st.setProperty("--radius", P.radius + "px");
    st.setProperty("--shadow", P.shadow);
    st.setProperty("--mark-gold", rgb2hex(P.accent));
    st.setProperty("--on-brand", rgb2hex(P.onBrand));
    st.setProperty("--on-accent", rgb2hex(P.onAccent));
    st.setProperty("--on-head", rgb2hex(P.onHead));
    st.setProperty("--price", rgb2hex(P.price));
    st.setProperty("--tint", P.tint);
    st.setProperty("--deep", rgb2hex(P.deep));
    st.setProperty("--on-deep", "#ffffff");
    st.setProperty("--glass", P.glass);
    st.setProperty("--shade", P.shade);
    st.setProperty("--track", rgb2hex(mix(P.card, P.ink, P.dark ? 0.26 : 0.16)));
    st.setProperty("--head-a", rgb2hex(P.headA));
    st.setProperty("--head-b", rgb2hex(P.headB));
    st.setProperty("--head-c", rgb2hex(P.headC));
    st.setProperty("--head-glow", P.headGlow);
    st.setProperty("--pill", P.pill + "px");
    st.setProperty("--dens", P.dens);
    st.setProperty("--ico-r", P.icoR);
    st.setProperty("--ico-clip", P.icoClip);
    st.setProperty("--fab-r", P.fabR);
    st.setProperty("--ok", rgb2hex(P.ok));
    st.setProperty("--warn", rgb2hex(P.warn));
    st.setProperty("--bad", rgb2hex(P.bad));
    st.setProperty("--okbg", P.okbg);
    st.setProperty("--warnbg", P.warnbg);
    st.setProperty("--badbg", P.badbg);
    var t = tiles(P);
    for (var k in t) st.setProperty(k, t[k]);

    root.setAttribute("data-look", "1");
    root.setAttribute("data-ico", S.icons || "soft");
    root.setAttribute("data-look-dark", P.dark ? "1" : "0");
    root.setAttribute("data-wall", S.wall ? "1" : "0");
    applying = true;
    if (P.dark) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    applying = false;
    try { localStorage.setItem("aq_theme", S.mode); } catch (e) {}
    var tb = document.getElementById("themeBtn");
    if (tb) tb.textContent = P.dark ? "☀ نهاري" : "☾ ليلي";
    return P;
  }

  function apply() {
    var P = applyVars();
    if (!P) return null;
    save();
    syncUI(P);
    noteHist();
    return P;
  }

  function commit(fn) {
    pushUndo();
    fn();
    apply();
  }

  /* ---------------- اسم ← ثيم ---------------- */
  var WORDS = {
    "بحري": [232, .105], "بحر": [232, .105], "ذهبي": [82, .125], "ذهب": [82, .125], "زيتوني": [116, .06],
    "حجري": [70, .014], "فجري": [18, .09], "ليلي": [262, .055], "ليل": [262, .055], "نعناعي": [168, .095],
    "عنابي": [8, .105], "بنفسجي": [300, .105], "رملي": [72, .05], "نحاسي": [40, .10], "فستقي": [98, .065],
    "سماوي": [222, .085], "خمري": [350, .105], "فحمي": [250, .012], "وردي": [348, .085], "فيروزي": [196, .095],
    "برتقالي": [50, .13], "ليموني": [108, .115], "ارجواني": [318, .105], "أرجواني": [318, .105],
    "ثلجي": [215, .045], "صحراوي": [62, .065], "ياقوتي": [2, .115], "زمردي": [158, .10], "عسلي": [68, .115],
    "كحلي": [266, .07], "مرجاني": [28, .11], "نبيتي": [352, .11], "قهوي": [45, .05], "فضي": [245, .012],
    "زيتي": [112, .055], "موف": [296, .065], "توتي": [330, .095], "أخضر": [148, .095], "اخضر": [148, .095],
    "أزرق": [248, .10], "ازرق": [248, .10], "أحمر": [27, .14], "احمر": [27, .14], "أصفر": [96, .13], "اصفر": [96, .13],
    "برونزي": [36, .08], "بترولي": [200, .075], "نيلي": [272, .095], "سالمون": [22, .10], "لبني": [218, .07],
    "نحاس": [38, .09], "زبرجدي": [162, .09], "كستنائي": [30, .095], "خردلي": [88, .095], "بمبي": [338, .095]
  };
  var MODS = { "داكن": "dark", "غامق": "dark", "ليلي": "dark", "ليل": "dark", "مظلم": "dark",
    "فاتح": "light", "نهاري": "light", "صبح": "light", "مضيء": "light",
    "هادي": "calm", "هادئ": "calm", "بسيط": "calm", "جريء": "bold", "قوي": "bold", "زاهي": "bold", "فاقع": "bold" };

  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^\u0621-\u064Aa-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  }
  function hashHue(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 3600;
    return h / 10;
  }
  function fromName(txt) {
    var t = norm(txt), hit = null, hitWord = "", mode = null, mood = null, key;
    for (key in WORDS) { if (t.indexOf(norm(key)) >= 0) { hit = WORDS[key]; hitWord = key; break; } }
    for (key in MODS) { if (t.indexOf(norm(key)) >= 0) { if (MODS[key] === "dark" || MODS[key] === "light") mode = MODS[key]; else mood = MODS[key]; } }
    var hue = hit ? hit[0] : hashHue(t || "لاقيهالي");
    var ch = hit ? hit[1] : 0.09;
    if (mood === "calm") ch *= 0.55;
    if (mood === "bold") ch = Math.min(0.18, ch * 1.7 + 0.03);
    return { hue: hue, chroma: ch, mode: mode, known: !!hit, word: hitWord, mood: mood };
  }

  /* ---------------- صورة ← ألوان ---------------- */
  function fromImage(file, done) {
    if (!file || !/^image\//.test(file.type || "")) { done(null); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      try {
        var n = 60, cv = document.createElement("canvas");
        cv.width = n; cv.height = n;
        var ctx = cv.getContext("2d"), s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, n, n);
        var d = ctx.getImageData(0, 0, n, n).data;
        var buckets = new Array(24).fill(0), chromaSum = new Array(24).fill(0), counts = new Array(24).fill(0);
        var q = {}, sw = [];
        for (var i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          var rgb = [d[i], d[i + 1], d[i + 2]], o = toOklch(rgb);
          if (o.L > 0.95 || o.L < 0.08 || o.C < 0.02) continue;
          var b = Math.floor(o.h / 15) % 24;
          buckets[b] += o.C; chromaSum[b] += o.C; counts[b]++;
          var kq = ((rgb[0] >> 4) << 8) | ((rgb[1] >> 4) << 4) | (rgb[2] >> 4);
          if (!q[kq]) { q[kq] = 1; sw.push(rgb); } else q[kq]++;
        }
        var best = 0;
        for (var j = 1; j < 24; j++) if (buckets[j] > buckets[best]) best = j;
        var hue = best * 15 + 7.5;
        if (!buckets[best]) { hue = hashHue("image"); }
        var ch = counts[best] ? Math.max(0.05, Math.min(0.16, chromaSum[best] / counts[best] * 1.15)) : 0.09;
        var uniq = [], seen = [];
        sw.sort(function (a, b2) { return q[((b2[0] >> 4) << 8) | ((b2[1] >> 4) << 4) | (b2[2] >> 4)] - q[((a[0] >> 4) << 8) | ((a[1] >> 4) << 4) | (a[2] >> 4)]; });
        for (var m = 0; m < sw.length && uniq.length < 6; m++) {
          var c = sw[m], far = true;
          for (var z = 0; z < seen.length; z++) if (Math.abs(seen[z][0] - c[0]) + Math.abs(seen[z][1] - c[1]) + Math.abs(seen[z][2] - c[2]) < 60) { far = false; break; }
          if (far) { seen.push(c); uniq.push(c); }
        }
        done({ hue: hue, chroma: ch, swatches: uniq.map(rgb2hex) });
      } catch (e) { done(null); }
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { done(null); URL.revokeObjectURL(url); };
    img.src = url;
  }

  /* ---------------- الواجهة ---------------- */
  var ICO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18h1.6a2 2 0 0 0 0-4h-.6a2 2 0 0 1 0-4H17a4 4 0 0 0 4-4c0-3.3-4-6-9-6Z"/><circle cx="7.5" cy="10" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15" cy="8.5" r="1"/></svg>';
  var UP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function build() {
    if (document.getElementById("lqs")) return;

    var fab = el("button", "", ICO_SVG);
    fab.id = "lqs-fab"; fab.type = "button";
    fab.setAttribute("aria-label", "استوديو الشكل — غيّر ألوان الموقع وشكله");
    fab.title = "شكل الموقع";
    document.body.appendChild(fab);
    ui.fab = fab;

    var sh = el("div", "");
    sh.id = "lqs";
    sh.setAttribute("role", "dialog");
    sh.setAttribute("aria-modal", "true");
    sh.setAttribute("aria-label", "استوديو الشكل");
    sh.innerHTML =
      '<div id="lqs-hd">' +
        '<div class="lqs-ttl"><span class="lqs-stamp" id="lqsStamp"></span>' +
        '<div class="lqs-tx"><b>استوديو الشكل</b><small id="lqsSub">غيّر وش الموقع — بيتحفظ لوحده</small></div></div>' +
        '<button class="lqs-hbtn" id="lqsUndo" type="button" aria-label="تراجع" title="رجّع اللي قبله">↶</button>' +
        '<button class="lqs-hbtn" id="lqsPeek" type="button" aria-label="اضغط مطوّل وشوف الأصل" title="اضغط مطوّل: شوف الأصل">قبل</button>' +
        '<button class="lqs-hbtn" id="lqsClose" type="button" aria-label="اقفل">✕</button>' +
      '</div>' +
      '<div id="lqs-body">' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>معاينة حية</h3><span class="lqs-tag ok" id="lqsGuardTag">الوضوح تمام</span></div>' +
        '<div id="lqsPv"><div class="pv-hd"><b>لاقيهالي</b><span class="pv-chip">الدهب ٠,١٢٠</span></div>' +
        '<div class="pv-body"><div class="pv-tabs"><span class="pv-tab on">شقق</span><span class="pv-tab">وظايف</span><span class="pv-tab">عروض</span></div>' +
        '<div class="pv-card"><span class="pv-k">تمليك · المطرية</span><span class="pv-t">شقة ١٢٠ متر — ٣ أوض وريسبشن</span>' +
        '<span class="pv-pr">٢,٤٥٠,٠٠٠ ج</span><span class="pv-m">آخر تأكيد للسعر: النهاردة</span>' +
        '<div class="pv-b"><span class="pv-go">شوف الإعلان</span><span class="pv-go alt">قارن</span></div></div>' +
        '<div class="pv-ico"><i></i></div></div></div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>ابدأ من إيه؟</h3><span class="lqs-tag">٣ طرق</span></div>' +
        '<div class="lqs-seg" id="lqsSeedSeg"><button type="button" data-pane="color" class="on">لون</button><button type="button" data-pane="name">اسم</button><button type="button" data-pane="photo">صورة</button></div>' +
        '<div class="lqs-pane on" data-pane="color" style="margin-top:10px">' +
          '<div class="lqs-hue"><canvas id="lqsRing" width="236" height="236" aria-label="دايرة درجات اللون"></canvas>' +
          '<div class="side"><div class="lqs-dots" id="lqsDots"></div>' +
          '<label class="lqs-row" style="border:0;padding:0"><span class="lbl">الحيوية</span><input type="range" id="lqsChroma" min="0" max="18" step="1" aria-label="حيوية اللون"><span class="val" id="lqsChromaV"></span></label>' +
          '</div></div>' +
          '<p class="lqs-hint">اسحب على الدايرة واختار درجة، والباقي بيتولّد لوحده: خلفية، كروت، أزرار، وألوان الأقسام.</p>' +
        '</div>' +
        '<div class="lqs-pane" data-pane="name" style="margin-top:10px">' +
          '<input class="lqs-in" id="lqsName" type="text" placeholder="اكتب: بحري · ذهبي · زيتوني · فجر…" autocomplete="off" aria-label="اسم الثيم">' +
          '<div class="lqs-sug" id="lqsSug"></div>' +
          '<p class="lqs-hint">تقدر تزوّد كلمة زي «داكن» أو «هادي» أو «جريء» — والاسم اللي مش معروف بيعمل ثيم ثابت من حروفه.</p>' +
        '</div>' +
        '<div class="lqs-pane" data-pane="photo" style="margin-top:10px">' +
          '<div class="lqs-drop" id="lqsDrop">' + UP_SVG + '<b>ارفع صورة والثيم يطلع منها</b><small>صورة شقة، بحر، قماش… أي حاجة</small></div>' +
          '<input type="file" id="lqsFile" accept="image/*" hidden>' +
          '<div class="lqs-swatches" id="lqsSws"></div>' +
        '</div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>الشكل</h3></div>' +
        '<div class="lqs-row"><span class="lbl">الوضع</span><div class="lqs-seg" id="lqsMode" style="flex:1"><button type="button" data-v="auto">تلقائي</button><button type="button" data-v="light">فاتح</button><button type="button" data-v="dark">داكن</button></div></div>' +
        '<div class="lqs-row"><span class="lbl">الزوايا</span><input type="range" id="lqsRadius" min="0" max="28" step="1" aria-label="الزوايا"><span class="val" id="lqsRadiusV"></span></div>' +
        '<div class="lqs-row"><span class="lbl">الكثافة</span><div class="lqs-seg" id="lqsDens" style="flex:1"><button type="button" data-v="0.92">مضغوط</button><button type="button" data-v="1">عادي</button><button type="button" data-v="1.08">واسع</button></div></div>' +
        '<div class="lqs-sh" style="margin:14px 0 8px"><h3>شكل الأيقونات</h3></div>' +
        '<div class="lqs-shapes" id="lqsShapes">' +
          '<button type="button" class="lqs-shape" data-ico="soft"><span class="box"></span>ناعم</button>' +
          '<button type="button" class="lqs-shape" data-ico="round"><span class="box"></span>دايري</button>' +
          '<button type="button" class="lqs-shape" data-ico="sharp"><span class="box"></span>حاد</button>' +
          '<button type="button" class="lqs-shape" data-ico="diamond"><span class="box"></span>معيّن</button>' +
        '</div>' +
        '<div class="lqs-row" style="margin-top:10px"><span class="lbl">ألوان الأقسام</span><div class="lqs-seg" id="lqsWall" style="flex:1"><button type="button" data-v="1">مع الثيم</button><button type="button" data-v="0">أصلية</button></div></div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>الألوان</h3><span class="lqs-tag">حارس الوضوح شغال</span></div>' +
        '<div id="lqsColorRows"></div>' +
        '<div class="lqs-guard" id="lqsGuard"></div>' +
        '<div class="lqs-note" id="lqsFixNote" hidden></div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>آخر الأشكال</h3><span class="lqs-tag">دوس ترجع</span></div>' +
        '<div class="lqs-hist" id="lqsHist"></div></section>' +

      '</div>' +
      '<div id="lqs-ft"><div class="lqs-saved"><i></i><span id="lqsSavedTxt">محفوظ على جهازك</span></div>' +
        '<button type="button" id="lqsReset">الأصل</button><button type="button" id="lqsDone">تم</button></div>';
    document.body.appendChild(sh);
    ui.sheet = sh;
    ui.body = sh.querySelector("#lqs-body");

    buildColorRows();
    wire();
    drawRing();
  }

  var VARS = ["--bg", "--card", "--ink", "--muted", "--line", "--brand", "--brand-2", "--accent", "--chip",
    "--radius", "--shadow", "--mark-gold", "--on-brand", "--on-accent", "--on-head", "--price", "--tint",
    "--deep", "--on-deep", "--glass", "--head-a", "--head-b", "--head-c", "--head-glow", "--pill", "--dens",
    "--ico-r", "--ico-clip", "--fab-r", "--ok", "--warn", "--bad", "--okbg", "--warnbg", "--badbg", "--shade", "--track"];
  for (var ti = 1; ti <= 21; ti++) VARS.push("--t" + ti);

  function clearVars() {
    for (var i = 0; i < VARS.length; i++) root.style.removeProperty(VARS[i]);
    root.removeAttribute("data-look");
    root.removeAttribute("data-ico");
    root.removeAttribute("data-look-dark");
    root.removeAttribute("data-wall");
  }

  function buildColorRows() {
    var rows = [
      ["brand", "الأساسي", "لون الموقع الأساسي"],
      ["accent", "التمييز", "لون الأزرار التانية واللمسات"],
      ["bg", "الخلفية", "خلفية الصفحة"],
      ["ink", "النص", "لون الكلام"]
    ];
    var host = ui.sheet.querySelector("#lqsColorRows"), P = pal();
    host.innerHTML = "";
    rows.forEach(function (r) {
      var cur = rgb2hex({ brand: P.brand, accent: P.accent, bg: P.bg, ink: P.ink }[r[0]]);
      var row = el("div", "lqs-row");
      row.innerHTML = '<span class="lbl">' + r[1] + '</span><span class="hex" id="lqsHex-' + r[0] + '">' + cur + '</span>' +
        '<input type="color" id="lqsCol-' + r[0] + '" value="' + cur + '" aria-label="' + r[2] + '">';
      host.appendChild(row);
      row.querySelector("input").addEventListener("input", function () {
        var hex = this.value, key = r[0];
        commit(function () {
          S.colors = S.colors || {};
          S.colors[key] = hex;
          if (key === "brand") {
            var o = toOklch(hex2rgb(hex));
            S.hue = o.h; S.chroma = Math.max(0, Math.min(0.18, o.C));
          }
        });
      });
    });
  }

  function meter(nm, a, b, min) {
    var r = ratio(a, b), pct = Math.max(4, Math.min(100, r / 14 * 100));
    var cls = r >= min ? "" : (r >= min * 0.82 ? "mid" : "low");
    return '<div class="lqs-meter"><span class="nm">' + nm + '</span><span class="bar"><i class="' + cls +
      '" style="width:' + pct + '%"></i></span><span class="n">' + r.toFixed(1) + '</span></div>';
  }

  function syncUI(P) {
    if (!ui.sheet) return;
    P = P || pal();
    ui.sheet.querySelector("#lqsStamp").style.background =
      "conic-gradient(" + rgb2hex(P.brand) + " 0 28%," + rgb2hex(P.accent) + " 0 54%," + rgb2hex(P.bg) + " 0 78%," + rgb2hex(P.ink) + " 0)";
    var mode = ui.sheet.querySelector("#lqsMode");
    mode.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === S.mode); });
    var dens = ui.sheet.querySelector("#lqsDens");
    dens.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", Math.abs(+b.dataset.v - S.dens) < 0.001); });
    var wall = ui.sheet.querySelector("#lqsWall");
    wall.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", (b.dataset.v === "1") === !!S.wall); });
    ui.sheet.querySelectorAll(".lqs-shape").forEach(function (b) { b.classList.toggle("on", b.dataset.ico === S.icons); });
    var r = ui.sheet.querySelector("#lqsRadius");
    r.value = S.radius; ui.sheet.querySelector("#lqsRadiusV").textContent = S.radius + "px";
    var ch = ui.sheet.querySelector("#lqsChroma");
    ch.value = Math.round((+S.chroma || 0) * 100);
    ui.sheet.querySelector("#lqsChromaV").textContent = Math.round((+S.chroma || 0) * 100) + "";
    ["brand", "accent", "bg", "ink"].forEach(function (k) {
      var inp = document.getElementById("lqsCol-" + k), hx = document.getElementById("lqsHex-" + k);
      var v = rgb2hex({ brand: P.brand, accent: P.accent, bg: P.bg, ink: P.ink }[k]);
      if (inp && document.activeElement !== inp) inp.value = v;
      if (hx) hx.textContent = v;
    });
    ui.sheet.querySelector("#lqsGuard").innerHTML =
      meter("النص على الخلفية", P.ink, P.bg, 7) + meter("النص الباهت", P.muted, P.bg, 4.5) +
      meter("الأساسي على الخلفية", P.brand, P.bg, 3) + meter("التمييز على الخلفية", P.accent, P.bg, 3) +
      meter("الكلام على الأزرار", P.onBrand, P.brand, 4.5);
    var ok = ratio(P.ink, P.bg) >= 7 && ratio(P.muted, P.bg) >= 4.5 && ratio(P.brand, P.bg) >= 3 &&
      ratio(P.accent, P.bg) >= 3 && ratio(P.onBrand, P.brand) >= 4.5;
    var tag = ui.sheet.querySelector("#lqsGuardTag");
    tag.textContent = ok ? "الوضوح تمام" : "فيه لون مش مقروء";
    tag.className = "lqs-tag " + (ok ? "ok" : "bad");
    var note = ui.sheet.querySelector("#lqsFixNote");
    if (P.inkFixed || P.mutedFixed) {
      note.hidden = false;
      note.className = "lqs-note warn";
      note.textContent = "ظبّطنا درجة " + (P.inkFixed ? "النص" : "النص الباهت") + " شوية عشان يفضل مقروء على الخلفية اللي اخترتها.";
    } else { note.hidden = true; }
    var u = ui.sheet.querySelector("#lqsUndo");
    u.disabled = !undoStack.length;
    renderHist(P);
    drawRing();
  }

  function renderHist(P) {
    var host = ui.sheet.querySelector("#lqsHist");
    host.innerHTML = "";
    if (!S.hist.length) {
      host.innerHTML = '<p class="lqs-hint" style="margin:0">لسه مفيش أشكال محفوظة. أي تغيير هيتسجل هنا ترجعله بضغطة.</p>';
      return;
    }
    S.hist.forEach(function (h, i) {
      var c = h.c || ["#000", "#000", "#fff", "#fff"];
      var b = el("button", "lqs-hi" + (i === 0 ? " on" : ""));
      b.type = "button";
      b.innerHTML = '<span class="st" style="background:conic-gradient(' + c[0] + ' 0 28%,' + c[1] + ' 0 54%,' + c[2] + ' 0 78%,' + c[3] + ' 0)"></span><span>' + (i === 0 ? "دلوقتي" : (i + 1)) + '</span>';
      b.onclick = function () {
        commit(function () {
          var keepHist = S.hist;
          var st = clone(h); delete st.k; delete st.c;
          S = Object.assign(clone(DEF), st);
          S.hist = keepHist;
        });
      };
      host.appendChild(b);
    });
  }

  var histT;
  function noteHist() {
    clearTimeout(histT);
    histT = setTimeout(function () {
      var P = pal();
      var c = [rgb2hex(P.brand), rgb2hex(P.accent), rgb2hex(P.bg), rgb2hex(P.ink)];
      var k = c.join("|");
      if (S.hist[0] && S.hist[0].k === k) return;
      var snap = clone(S); delete snap.hist;
      snap.k = k; snap.c = c;
      S.hist = [snap].concat(S.hist || []).slice(0, 6);
      save(); syncUI(P);
    }, 700);
  }

  function drawRing() {
    var cv = ui.sheet && ui.sheet.querySelector("#lqsRing");
    if (!cv) return;
    var ctx = cv.getContext("2d"), W = cv.width, R = W / 2, rad = R - 13, i, steps = 144;
    ctx.clearRect(0, 0, W, W);
    ctx.lineWidth = 20;
    for (i = 0; i < steps; i++) {
      var a0 = i / steps * Math.PI * 2 - Math.PI / 2, a1 = (i + 1.4) / steps * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(R, R, rad, a0, a1);
      ctx.strokeStyle = rgb2hex(oklch(0.66, 0.15, (i / steps * 360 + 180) % 360));
      ctx.stroke();
    }
    var ang = (S.hue || 0) * Math.PI / 180 - Math.PI / 2;
    var kx = R + rad * Math.cos(ang), ky = R + rad * Math.sin(ang);
    ctx.beginPath(); ctx.arc(kx, ky, 13, 0, Math.PI * 2);
    ctx.fillStyle = rgb2hex(oklch(0.6, Math.min(0.18, +S.chroma || 0.09), S.hue || 0));
    ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.beginPath(); ctx.arc(R, R, 34, 0, Math.PI * 2);
    ctx.fillStyle = rgb2hex(pal().card); ctx.fill();
    ctx.fillStyle = rgb2hex(pal().ink); ctx.font = "700 13px Cairo, Tahoma, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(Math.round(S.hue) + "°", R, R);
  }

  /* ---------------- الأحداث ---------------- */
  var peeking = null;

  function openSheet() {
    build();
    if (ui.sheet.classList.contains("on")) return;
    ui.sheet.classList.add("on");
    ui._scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    syncUI(pal());
    setTimeout(function () { try { ui.body.scrollTop = 0; } catch (e) {} }, 10);
  }
  function closeSheet() {
    if (!ui.sheet) return;
    ui.sheet.classList.remove("on");
    document.body.style.overflow = ui._scroll || "";
  }

  function resetAll() {
    clearTimeout(histT);
    clearVars();
    try { localStorage.removeItem(KEY); localStorage.setItem("aq_theme", "auto"); } catch (e) {}
    var d = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    applying = true;
    if (d) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    applying = false;
    var tb = document.getElementById("themeBtn");
    if (tb) tb.textContent = d ? "☀ نهاري" : "☾ ليلي";
    S = clone(DEF); undoStack.length = 0; hasSaved = false;
    if (ui.sheet) syncUI(pal());
  }

  function wire() {
    var $ = function (s) { return ui.sheet.querySelector(s); };
    ui.fab.onclick = openSheet;
    $("#lqsClose").onclick = closeSheet;
    $("#lqsDone").onclick = closeSheet;
    $("#lqsReset").onclick = function () {
      resetAll();
      $("#lqsSavedTxt").textContent = "رجّعنا الشكل الأصلي";
      setTimeout(function () { var t = document.getElementById("lqsSavedTxt"); if (t) t.textContent = "محفوظ على جهازك"; }, 2400);
    };
    $("#lqsUndo").onclick = function () {
      if (!undoStack.length) return;
      S = JSON.parse(undoStack.pop());
      apply();
    };
    var pk = $("#lqsPeek");
    var peekOn = function (e) {
      e.preventDefault();
      if (peeking) return;
      peeking = {
        css: root.getAttribute("style") || "",
        look: root.getAttribute("data-look"), ico: root.getAttribute("data-ico"),
        dark: root.getAttribute("data-look-dark"), wall: root.getAttribute("data-wall"),
        theme: root.getAttribute("data-theme")
      };
      clearVars();
      var saved = "auto";
      try { saved = localStorage.getItem("aq_theme") || "auto"; } catch (er) {}
      var d = saved === "dark" || (saved === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      if (d) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
      pk.textContent = "الأصل";
    };
    var peekOff = function () {
      if (!peeking) return;
      root.setAttribute("style", peeking.css);
      if (peeking.look) root.setAttribute("data-look", peeking.look);
      if (peeking.ico) root.setAttribute("data-ico", peeking.ico);
      if (peeking.dark) root.setAttribute("data-look-dark", peeking.dark);
      if (peeking.wall) root.setAttribute("data-wall", peeking.wall);
      if (peeking.theme) root.setAttribute("data-theme", peeking.theme); else root.removeAttribute("data-theme");
      peeking = null;
      pk.textContent = "قبل";
      syncUI(pal());
    };
    pk.addEventListener("pointerdown", peekOn);
    pk.addEventListener("pointerup", peekOff);
    pk.addEventListener("pointerleave", peekOff);
    pk.addEventListener("pointercancel", peekOff);

    $("#lqsSeedSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      this.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      ui.sheet.querySelectorAll(".lqs-pane").forEach(function (p) { p.classList.toggle("on", p.dataset.pane === b.dataset.pane); });
      if (b.dataset.pane === "color") drawRing();
    });

    /* دايرة اللون */
    var ring = $("#lqsRing"), dragging = false;
    function ringMove(ev) {
      var r = ring.getBoundingClientRect();
      var x = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      var y = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
      var cx = r.width / 2, cy = r.height / 2;
      var h = (Math.atan2(y - cy, x - cx) + Math.PI / 2) * 180 / Math.PI;
      h = ((h % 360) + 360) % 360;
      S.hue = Math.round(h);
      if (!dragging) { S.colors = {}; dragging = true; }
      apply();
    }
    ring.addEventListener("pointerdown", function (e) {
      e.preventDefault(); pushUndo(); S.colors = {}; dragging = false;
      ring.setPointerCapture && ring.setPointerCapture(e.pointerId);
      ringMove(e);
      ring._down = true;
    });
    ring.addEventListener("pointermove", function (e) { if (ring._down) ringMove(e); });
    ring.addEventListener("pointerup", function () { ring._down = false; noteHist(); });
    ring.addEventListener("pointercancel", function () { ring._down = false; });

    $("#lqsChroma").addEventListener("input", function () {
      S.chroma = (+this.value) / 100;
      $("#lqsChromaV").textContent = this.value;
      apply();
    });
    $("#lqsChroma").addEventListener("change", noteHist);

    /* ألوان جاهزة */
    var seeds = [[190, .095], [82, .125], [232, .105], [350, .105], [148, .095], [28, .11], [268, .07], [300, .105]];
    var dots = $("#lqsDots");
    seeds.forEach(function (s) {
      var b = el("button", "lqs-dot");
      b.type = "button";
      b.style.background = rgb2hex(oklch(0.62, s[1], s[0]));
      b.setAttribute("aria-label", "لون");
      b.onclick = function () {
        commit(function () { S.hue = s[0]; S.chroma = s[1]; S.colors = {}; });
        noteHist();
      };
      dots.appendChild(b);
    });

    /* الاسم */
    var nameT;
    $("#lqsName").addEventListener("input", function () {
      var v = this.value;
      clearTimeout(nameT);
      nameT = setTimeout(function () {
        if (!norm(v)) return;
        var f = fromName(v);
        commit(function () {
          S.hue = Math.round(f.hue); S.chroma = +f.chroma.toFixed(3);
          if (f.mode) S.mode = f.mode;
          S.colors = {};
        });
        noteHist();
      }, 420);
    });
    var sug = $("#lqsSug");
    ["بحري", "ذهبي", "زيتوني", "فجري", "عنابي", "نعناعي", "حجري", "ليل داكن"].forEach(function (w) {
      var b = el("button", "", w); b.type = "button";
      b.onclick = function () {
        $("#lqsName").value = w;
        var f = fromName(w);
        commit(function () {
          S.hue = Math.round(f.hue); S.chroma = +f.chroma.toFixed(3);
          if (f.mode) S.mode = f.mode;
          S.colors = {};
        });
        noteHist();
      };
      sug.appendChild(b);
    });

    /* الصورة */
    var drop = $("#lqsDrop"), file = $("#lqsFile");
    drop.onclick = function () { file.click(); };
    file.addEventListener("change", function () {
      var f = this.files && this.files[0];
      if (!f) return;
      drop.querySelector("b").textContent = "بنقرا الصورة…";
      fromImage(f, function (res) {
        drop.querySelector("b").textContent = "ارفع صورة والثيم يطلع منها";
        if (!res) { drop.querySelector("small").textContent = "مقدرناش نقرا الصورة — جرّب صورة تانية"; return; }
        commit(function () { S.hue = Math.round(res.hue); S.chroma = +res.chroma.toFixed(3); S.colors = {}; });
        noteHist();
        var host = $("#lqsSws"); host.innerHTML = "";
        res.swatches.forEach(function (hex) {
          var b = el("button", "lqs-sw"); b.type = "button"; b.style.background = hex;
          b.setAttribute("aria-label", "ابدأ من " + hex);
          b.onclick = function () {
            var o = toOklch(hex2rgb(hex));
            commit(function () { S.hue = Math.round(o.h); S.chroma = Math.max(0.03, Math.min(0.18, o.C)); S.colors = {}; });
            noteHist();
          };
          host.appendChild(b);
        });
      });
    });
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("hot"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("hot"); });
    });
    drop.addEventListener("drop", function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      var dt = new DataTransfer(); dt.items.add(f); file.files = dt.files;
      file.dispatchEvent(new Event("change"));
    });

    /* الوضع / الكثافة / الزوايا / الأيقونات / الألوان */
    $("#lqsMode").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      commit(function () { S.mode = b.dataset.v; });
    });
    $("#lqsDens").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      commit(function () { S.dens = +b.dataset.v; });
    });
    $("#lqsRadius").addEventListener("input", function () {
      S.radius = +this.value; $("#lqsRadiusV").textContent = S.radius + "px"; apply();
    });
    $("#lqsRadius").addEventListener("change", noteHist);
    $("#lqsShapes").addEventListener("click", function (e) {
      var b = e.target.closest(".lqs-shape"); if (!b) return;
      commit(function () { S.icons = b.dataset.ico; });
    });
    $("#lqsWall").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      commit(function () { S.wall = b.dataset.v === "1"; });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && ui.sheet && ui.sheet.classList.contains("on")) closeSheet();
    });
  }

  function addNavLink() {
    var dr = document.getElementById("navdrawer");
    if (!dr || document.getElementById("lqs-navlink")) return;
    var b = el("button", "", ICO_SVG + "<span>شكل الموقع</span>");
    b.id = "lqs-navlink"; b.type = "button";
    b.onclick = function () {
      try { document.getElementById("navback").click(); } catch (e) {}
      openSheet();
    };
    dr.appendChild(b);
  }

  function watchTheme() {
    try {
      new MutationObserver(function () {
        if (applying) return;
        var dark = root.getAttribute("data-theme") === "dark";
        var cur = S.mode === "dark" || (S.mode === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
        if (dark !== cur) { S.mode = dark ? "dark" : "light"; apply(); }
      }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    } catch (e) {}
    if (window.matchMedia) {
      try {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
          if (S.mode === "auto" && hasSaved) apply();
        });
      } catch (e) {}
    }
  }

  /* ---------------- تشغيل ---------------- */
  var hasSaved = false;
  try { hasSaved = !!localStorage.getItem(KEY); } catch (e) {}

  function after() {
    build();
    addNavLink();
    if (hasSaved) applyVars();
    syncUI(pal());
    watchTheme();
    var tb = document.getElementById("themeBtn");
    if (tb) tb.addEventListener("dblclick", openSheet);
  }

  if (hasSaved) { try { applyVars(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", after);
  else after();

  window.LookStudio = {
    open: openSheet,
    close: closeSheet,
    reset: resetAll,
    state: function () { return clone(S); },
    set: function (patch) { pushUndo(); Object.keys(patch).forEach(function (k) { S[k] = patch[k]; }); hasSaved = true; apply(); },
    pal: function () { return pal(); }
  };
})();
