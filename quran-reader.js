/*! quran-reader.js — قارئ القرآن (مسموع · مقروء · تحفيظ · خطط الحفظ)
 *  ملف مستقل: بيركّب نفسه في #quranReader أو جوّه تاب «إسلامي».
 *  المصادر: النص alquran.cloud (تنزيل عثماني) · الصور مصحف المدينة (مجمع الملك فهد) ·
 *  صوت السورة mp3quran.net API v3 · صوت الآية everyayah.com. كل الأرقام من quran/index.json.
 */
(function () {
  'use strict';
  if (window.__QURAN_READER__) return;
  window.__QURAN_READER__ = 1;

  var BASE = (function () {
    var s = document.currentScript;
    if (s && s.src) return s.src.replace(/[^\/]*$/, '');
    return './';
  })();

  var DATA = BASE + 'quran/';
  var TEXT_API = 'https://api.alquran.cloud/v1/surah/';
  var TEXT_EDITION = 'quran-uthmani';
  var AYAH_AUDIO = 'https://everyayah.com/data/';
  var T = 'مش متاح دلوقتي';

  var AYAH_RECITERS = [
    { d: 'Minshawy_Murattal_128kbps', ar: 'محمد صديق المنشاوي (مرتل)', en: 'Minshawy Murattal', f: 1 },
    { d: 'mahmoud_ali_al_banna_32kbps', ar: 'محمود علي البنا', en: 'Banna', f: 1 },
    { d: 'Husary_128kbps', ar: 'محمود خليل الحصري', en: 'Husary', f: 1 },
    { d: 'Mustafa_Ismail_48kbps', ar: 'مصطفى إسماعيل', en: 'Mustafa Ismail', f: 1 },
    { d: 'Abdul_Basit_Murattal_192kbps', ar: 'عبد الباسط عبد الصمد (مرتل)', en: 'Abdul Basit Murattal', f: 1 },
    { d: 'Alafasy_128kbps', ar: 'مشاري العفاسي', en: 'Alafasy', f: 1 },
    { d: 'Abdul_Basit_Mujawwad_128kbps', ar: 'عبد الباسط عبد الصمد (مجوّد)', en: 'Abdul Basit Mujawwad', f: 0 },
    { d: 'Husary_Muallim_128kbps', ar: 'الحصري (المصحف المعلم)', en: 'Husary Muallim', f: 0 },
    { d: 'Minshawy_Mujawwad_64kbps', ar: 'المنشاوي (مجوّد)', en: 'Minshawy Mujawwad', f: 0 },
    { d: 'Abdurrahmaan_As-Sudais_192kbps', ar: 'عبد الرحمن السديس', en: 'Sudais', f: 0 },
    { d: 'MaherAlMuaiqly128kbps', ar: 'ماهر المعيقلي', en: 'Maher', f: 0 },
    { d: 'Hudhaify_128kbps', ar: 'علي الحذيفي', en: 'Hudhaify', f: 0 },
    { d: 'Muhammad_Ayyoub_128kbps', ar: 'محمد أيوب', en: 'Muhammad Ayyoub', f: 0 },
    { d: 'Ghamadi_40kbps', ar: 'سعد الغامدي', en: 'Ghamadi', f: 0 },
    { d: 'Saood_ash-Shuraym_128kbps', ar: 'سعود الشريم', en: 'Shuraym', f: 0 },
    { d: 'Yasser_Ad-Dussary_128kbps', ar: 'ياسر الدوسري', en: 'Yasser Al-Dossari', f: 0 },
    { d: 'Muhammad_Jibreel_128kbps', ar: 'محمد جبريل', en: 'Muhammad Jibreel', f: 0 },
    { d: 'Abdullah_Basfar_192kbps', ar: 'عبد الله بصفر', en: 'Basfar', f: 0 },
    { d: 'Hani_Rifai_192kbps', ar: 'هاني الرفاعي', en: 'Hani Rifai', f: 0 },
    { d: 'Nasser_Alqatami_128kbps', ar: 'ناصر القطامي', en: 'Alqatami', f: 0 },
    { d: 'khalefa_al_tunaiji_64kbps', ar: 'خليفة الطنيجي', en: 'Al Tunaiji', f: 0 },
    { d: 'aziz_alili_128kbps', ar: 'عزيز عليلي', en: 'Aziz Alili', f: 0 },
    { d: 'Yaser_Salamah_128kbps', ar: 'ياسر سلامة', en: 'Yaser Salamah', f: 0 },
    { d: 'Ayman_Sowaid_64kbps', ar: 'أيمن سويد', en: 'Ayman Sowaid', f: 0 },
    { d: 'Fares_Abbad_64kbps', ar: 'فارس عباد', en: 'Fares Abbad', f: 0 },
    { d: 'Akram_AlAlaqimy_128kbps', ar: 'أكرم العلاقمي', en: 'Akram Alalaqimy', f: 0 },
    { d: 'Ali_Hajjaj_AlSuesy_128kbps', ar: 'علي حجاج السويسي', en: 'Ali Hajjaj', f: 0 },
    { d: 'Ibrahim_Akhdar_32kbps', ar: 'إبراهيم الأخضر', en: 'Ibrahim Akhdar', f: 0 },
    { d: 'Mohammad_al_Tablaway_128kbps', ar: 'محمد الطبلاوي', en: 'Tablaway', f: 0 },
    { d: 'Ahmed_Neana_128kbps', ar: 'أحمد نعينع', en: 'Ahmed Neana', f: 0 },
    { d: 'Muhsin_Al_Qasim_192kbps', ar: 'محسن القاسم', en: 'Muhsin Al Qasim', f: 0 },
    { d: 'Sahl_Yassin_128kbps', ar: 'سهل ياسين', en: 'Sahl Yassin', f: 0 },
    { d: 'Nabil_Rifa3i_48kbps', ar: 'نبيل الرفاعي', en: 'Nabil Rifa3i', f: 0 },
    { d: 'Karim_Mansoori_40kbps', ar: 'كريم منصوري', en: 'Karim Mansoori', f: 0 },
    { d: 'Parhizgar_48kbps', ar: 'پرهيزغار', en: 'Parhizgar', f: 0 },
    { d: 'Ali_Jaber_64kbps', ar: 'علي جابر', en: 'Ali Jaber', f: 0 }
  ];

  var FEATURED_SURAH_MOSHAF = [112, 118, 121, 125, 53, 123];

  var EDITIONS = [
    {
      id: 'madinah',
      ar: 'مصحف المدينة النبوية — أبيض',
      sub: 'مجمع الملك فهد · ٦٠٤ صفحة · خلفية بيضا',
      ok: true,
      url: function (p) { return 'https://cdn.jsdelivr.net/gh/AhmedElaaserAI/islamic-data-json@main/mushaf/madinah-pages/' + p + '.png'; },
      alt: function (p) { return 'https://raw.githubusercontent.com/AhmedElaaserAI/islamic-data-json/main/mushaf/madinah-pages/' + p + '.png'; },
      src: 'صور صفحات مصحف المدينة النبوية (طبعة مجمع الملك فهد) على خلفية بيضا — ١٢٠٠×١٩٤١'
    },
    {
      id: 'tajweed',
      ar: 'مصحف التجويد الملون',
      sub: 'دار المعرفة · ٦٠٤ صفحة',
      ok: true,
      url: function (p) { return 'https://cdn.jsdelivr.net/gh/jahedev/tajweed-quran-pages@1f8a59b8b11e9ecfa859971a5dcfb326679757b3/hafs/tajweed-' + pad3(p) + '.jpg'; },
      alt: function (p) { return 'https://raw.githubusercontent.com/jahedev/tajweed-quran-pages/1f8a59b8b11e9ecfa859971a5dcfb326679757b3/hafs/tajweed-' + pad3(p) + '.jpg'; },
      src: 'صور صفحات مصحف التجويد الملون (دار المعرفة) — ١٧٩٢×٢٥٦٠'
    }
  ];

  var S = {
    mode: 'read',
    kind: 'all',
    idx: null,
    reciters: null,
    recitersErr: false,
    riwayah: 'all',
    recRows: [],
    surahReciter: null,
    ayahReciter: AYAH_RECITERS[0].d,
    surah: 1,
    from: 1,
    to: 7,
    edition: 'madinah',
    page: 1,
    filter: 'all',
    fval: {},
    textCache: {},
    imgCache: {},
    playing: false,
    queue: [], qi: 0, cur: null,
    memo: { on: false, reps: 3, mode: 'ayah', pause: 0.5, i: 0, r: 0, total: 0, timer: null, stopFlag: false },
    zoom: 100
  };

  window.__QR_TEST = { plays: 0, gaps: [], startedAt: 0 };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function PAGES(){ try{ return (window.COUNTS&&window.COUNTS.mushaf_pages)||604; }catch(e){ return 604; } }
  function pad3(n) { return ('00' + n).slice(-3); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function on(e, ev, fn) { if (e) e.addEventListener(ev, fn); }
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  }

  /* الحزب = نص الجزء: (٢ك-١) = أول الجزء ك، (٢ك) = الربع الخامس من الجزء ك.
     المصدر فيه ١٢٠ مدخل (أنصاف) فالاشتقاق من juz + rub مش من hizb. */
  function hizbList() {
    if (!S.idx) return [];
    var juz = S.idx.juz || [], rub = S.idx.rub || [], out = [];
    if (juz.length === 30 && rub.length >= 237) {
      for (var k = 0; k < 30; k++) {
        out.push(juz[k]);
        out.push(rub[k * 8 + 4]);
      }
      return out;
    }
    return S.idx.hizb || [];
  }

  /* ---------- audio ---------- */
  function audio() {
    var a = document.getElementById('aqAudio');
    if (!a) {
      a = el('audio'); a.id = 'aqAudio'; a.preload = 'none';
      a.style.cssText = 'position:absolute;width:0;height:0;opacity:0;pointer-events:none';
      a.addEventListener('timeupdate', function () {
        var t = U.time; if (!t) return;
        var s = Math.floor(a.currentTime || 0);
        t.textContent = ar(Math.floor(s / 60)) + ':' + ('0' + ar(s % 60)).slice(-2);
      });
      document.body.appendChild(a);
    }
    return a;
  }
  function stopAudio() {
    var a = audio();
    try { a.pause(); } catch (e) {}
    S.playing = false;
    S.queue = []; S.qi = 0;
    clearTimeout(S.memo.timer);
    S.memo.on = false;
    paintPlay();
  }
  function playUrl(url, onEnd) {
    var a = audio();
    try { a.pause(); } catch (e) {}
    a.src = url;
    a.onended = function () { if (onEnd) onEnd(); };
    if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(a);
    var p = a.play();
    if (p && p.catch) p.catch(function () { toast('المتصفح منع التشغيل — اضغط ▶ تاني'); });
  }

  /* ---------- styles ---------- */
  function injectCss() {
    if (document.getElementById('qrCss')) return;
    var css = ''
      + '.qr{--qra:var(--accent,#0f7b6c);--qrs:var(--card,#fff);--qrb:var(--chip,#f6f7f5);--qrc:var(--line,#e3e7e2);--qrd:var(--ink,#1c2b28);--qrm:var(--muted,#63736f);direction:rtl;font-family:inherit;color:var(--qrd);max-width:100%;box-sizing:border-box}html[data-theme="dark"] .qr{--qra:var(--accent,#2fd3b4);--qrs:var(--card,#1a2029);--qrb:var(--chip,#232c36);--qrc:var(--line,#2a3340);--qrd:var(--ink,#e6e8ea);--qrm:var(--muted,#a8b0ba)}@media(prefers-color-scheme:dark){html:not([data-theme="light"]) .qr{--qra:var(--accent,#2fd3b4);--qrs:var(--card,#1a2029);--qrb:var(--chip,#232c36);--qrc:var(--line,#2a3340);--qrd:var(--ink,#e6e8ea);--qrm:var(--muted,#a8b0ba)}}'
      + '.qr *,.qr *:before,.qr *:after{box-sizing:border-box}'
      + '.qr-tabs{display:flex;gap:6px;background:var(--qrb);border-radius:14px;padding:4px;margin:0 0 10px}'
      + '.qr-tab{flex:1 1 0;min-width:0;min-height:44px;border:0;border-radius:11px;background:transparent;color:var(--qrm);font:inherit;font-size:13px;font-weight:800;cursor:pointer;padding:0 4px}'
      + '.qr-tab[aria-selected="true"]{background:var(--qra);color:#fff;box-shadow:0 2px 8px rgba(15,123,108,.25)}'
      + '.qr-jump{display:flex;gap:6px;margin:-4px 0 10px}'
      + '.qr-jb{flex:1 1 0;min-height:40px;border:1px solid var(--line);border-radius:11px;background:var(--card);color:var(--ink);font:inherit;font-size:13px;font-weight:900;cursor:pointer}'
      + '.qr-card{background:var(--qrs);border:1px solid var(--qrc);border-radius:16px;padding:12px;margin:0 0 10px}'
      + '.qr-lbl{font-size:12px;font-weight:800;color:var(--qrm);margin:0 0 6px;letter-spacing:.2px}'
      + '.qr-in,.qr-sel{width:100%;max-width:100%;min-height:44px;border:1px solid var(--qrc);border-radius:12px;background:var(--qrs);font:inherit;font-size:14px;padding:0 10px;color:var(--qrd);margin:0 0 8px}'
      + '.qr-row{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}'
      + '.qr-row>*{flex:1 1 120px;min-width:0}'
      + '.qr-row label{display:block;font-size:12px;font-weight:700;color:var(--qrm)}'
      + '.qr-row input{width:100%;min-height:44px;border:1px solid var(--qrc);border-radius:12px;background:var(--qrs);color:var(--qrd);font:inherit;font-size:14px;padding:0 10px;margin-top:4px}'
      + '.qr-btn{min-height:44px;border:1px solid var(--qrc);background:var(--qrs);border-radius:12px;font:inherit;font-size:13px;font-weight:800;padding:0 12px;cursor:pointer;color:var(--qrd)}'
      + '.qr-btn.p{background:var(--qra);border-color:var(--qra);color:#fff}'
      + '.qr-btn.d{opacity:.55}'
      + '.qr-btn[disabled]{opacity:.45;cursor:not-allowed}'
      + '.qr-acts{display:flex;gap:6px;flex-wrap:wrap}'
      + '.qr-acts .qr-btn{flex:1 1 auto}'
      + '.qr-listwrap{position:relative}'
      + '.qr-list{max-height:min(52vh,340px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;border:1px solid var(--qrc);border-radius:12px;margin:0 0 10px;background:var(--qrs);scrollbar-width:none;-ms-overflow-style:none}'
      + '.qr-list::-webkit-scrollbar{width:0;height:0;display:none}'
      + '.qr-sb{position:absolute;left:3px;width:6px;border-radius:6px;background:var(--qrm);opacity:0;transition:opacity .15s;pointer-events:none;z-index:2}'
      + '.qr-sb.on{opacity:.8}'
      + '.qr-rec{display:flex;flex-wrap:wrap;align-items:flex-start;gap:3px 6px;width:100%;min-height:48px;border:0;border-bottom:1px solid var(--qrc);background:var(--qrs);font:inherit;font-size:13px;line-height:1.55;text-align:right;padding:8px 10px;cursor:pointer;color:var(--qrd)}'
      + '.qr-rec:last-child{border-bottom:0}'
      + '.qr-rec[aria-pressed="true"]{background:rgba(15,123,108,.1);font-weight:800;color:var(--qra)}'
      + '.qr-rec .nm{flex:1 1 100%;white-space:normal;overflow-wrap:anywhere;font-weight:700}'
      + '.qr-rec .b{font-size:12px;font-weight:700;color:var(--qrm);background:var(--qrb);border-radius:8px;padding:2px 6px;white-space:normal;overflow-wrap:anywhere}'
      + '.qr-rec .b.p{color:var(--qra);background:rgba(15,123,108,.12)}'
      + '.qr-chips{display:flex;gap:6px;overflow-x:auto;padding:0 0 6px;margin:0 0 6px;-webkit-overflow-scrolling:touch;scrollbar-width:none}'
      + '.qr-chips::-webkit-scrollbar{display:none}'
      + '.qr-chip{flex:0 0 auto;min-height:44px;border:1px solid var(--qrc);background:var(--qrs);border-radius:999px;font:inherit;font-size:12px;font-weight:800;padding:0 12px;cursor:pointer;color:var(--qrm);white-space:nowrap}'
      + '.qr-chip[aria-pressed="true"]{background:var(--qra);border-color:var(--qra);color:#fff}'
      + '.qr-ayah{font-size:17px;line-height:2;background:var(--qrb);border-radius:12px;padding:10px 12px;margin:0 0 10px;min-height:44px}'
      + '.qr-ayah .n{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;border-radius:50%;background:var(--qra);color:#fff;font-size:12px;font-weight:800;margin-inline-end:6px;vertical-align:middle}'
      + '.qr-status{font-size:12px;color:var(--qrm);margin:8px 0 0;min-height:18px;line-height:1.6}'
      + '.qr-prog{display:flex;align-items:center;gap:8px;margin:8px 0 0}'
      + '.qr-bar{flex:1 1 auto;height:8px;border-radius:999px;background:var(--qrc);overflow:hidden}'
      + '.qr-bar>i{display:block;height:100%;width:0;background:var(--qra);transition:width .25s linear}'
      + '.qr-progtxt{font-size:12px;font-weight:800;color:var(--qrd);white-space:nowrap}'
      + '.qr-ed{display:grid;grid-template-columns:1fr;gap:8px;margin:0 0 10px}'
      + '.qr-edb{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:56px;border:1px solid var(--qrc);border-radius:14px;background:var(--qrs);padding:8px 12px;font:inherit;text-align:right;cursor:pointer}'
      + '.qr-edb b{font-size:14px}'
      + '.qr-edb span{font-size:12px;color:var(--qrm)}'
      + '.qr-edb[aria-pressed="true"]{border-color:var(--qra);background:rgba(15,123,108,.07)}'
      + '.qr-edb[aria-pressed="true"] b{color:var(--qra)}'
      + '.qr-edb[disabled]{opacity:.6;cursor:not-allowed;background:var(--qrb)}'
      + '.qr-page{background:var(--qrs);border:1px solid var(--qrc);border-radius:14px;padding:8px;margin:0 0 10px}'
      + '.qr-pagehead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:800;color:var(--qrm);margin:0 0 6px}'
      + '.qr-pagehead>span:first-child{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.qr-pagehead .pn{color:var(--qra);font-size:13px;flex:0 0 auto;white-space:nowrap}'
      + '.qr-imgwrap{position:relative;width:100%;background:#fff;border-radius:10px;overflow:hidden;min-height:120px}'
      + '.qr-imgwrap img{display:block;width:100%;height:auto;max-width:100%}'
      + '.qr-time{font-weight:900;font-size:14px;color:var(--qrink,#0f766e);font-variant-numeric:tabular-nums;direction:ltr;padding:0 8px}'
      + '.qr-zoom{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0}'
      + '.qr-zoom button{min-height:44px}'
      + '.qr-zoom span{font-weight:900;font-size:13px;min-width:52px;text-align:center}'
      + '.qr-imgwrap{scroll-margin-top:60px}'
      + '.qr-imgwrap .st{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--qrm);background:var(--qrs);text-align:center;padding:12px}'
      + '.qr-pagenav{display:flex;align-items:center;gap:8px;margin:8px 0 0}'
      + '.qr-pagenav .qr-btn{flex:1 1 auto}'
      + '.qr-pagenav .pg{font-size:13px;font-weight:800;min-width:96px;text-align:center;font-variant-numeric:tabular-nums}'
      + '.qr-text{margin:10px 0 0;border-top:1px solid var(--qrc);padding-top:8px}'
      + '.qr-text summary{cursor:pointer;font-size:12px;font-weight:800;color:var(--qra);min-height:36px;display:flex;align-items:center}'
      + '.qr-text .t{font-size:17px;line-height:2;margin:6px 0 0}'
      + '.qr-text .t .n{color:var(--qra);font-size:12px;font-weight:800;margin:0 2px}'
      + '.qr-plan{border:1px solid var(--qrc);border-radius:14px;padding:10px 12px;margin:0 0 8px;background:var(--qrs)}'
      + '.qr-plan h4{margin:0 0 4px;font-size:14px}'
      + '.qr-plan p{margin:0 0 4px;font-size:12.5px;line-height:1.7;color:var(--qrd)}'
      + '.qr-plan .src{font-size:12px;color:var(--qrm);line-height:1.6;word-break:break-word}'
      + '.qr-plan .meta{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}'
      + '.qr-plan .meta span{font-size:12px;font-weight:800;background:var(--qrb);border-radius:8px;padding:3px 7px;color:var(--qrm)}'
      + '.qr-plan .qr-btn{margin-top:6px;width:100%}'
      + '.qr-note{font-size:12px;color:var(--qrm);line-height:1.7;margin:6px 0 0}'
      + '.qr-err{background:#fff4f2;border:1px solid #f3cdc5;color:#8a2c17;border-radius:12px;padding:8px 10px;font-size:12.5px;margin:0 0 8px}'
      + '.qr-toast{position:fixed;inset-inline:0;bottom:16px;margin:auto;width:max-content;max-width:90vw;background:#1c2b28;color:#fff;font-size:13px;padding:10px 14px;border-radius:12px;z-index:99999;opacity:0;transition:opacity .2s;pointer-events:none}'
      + '.qr-toast.on{opacity:1}'
      + '@media(min-width:520px){.qr-ed{grid-template-columns:1fr 1fr}}'
      + '@media(min-width:760px){.qr-tab{font-size:14px}.qr-card{padding:14px}}'
      + '@media(min-width:1100px){.qr{max-width:860px;margin:0 auto}}';
    var st = el('style'); st.id = 'qrCss'; st.textContent = css;
    document.head.appendChild(st);
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('qrToast');
    if (!t) { t = el('div', 'qr-toast'); t.id = 'qrToast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  /* ---------- data ---------- */
  function ver(u) {
    if (!window.BUILD || /^https?:/i.test(u)) return u;
    return u + (u.indexOf('?') > -1 ? '&' : '?') + 'v=' + encodeURIComponent(window.BUILD);
  }
  function getJson(url) {
    return fetch(ver(url), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function loadIndex() {
    var inline = document.getElementById('quranIndexData');
    if (inline) { try { return Promise.resolve(JSON.parse(inline.textContent)); } catch (e) {} }
    return getJson(DATA + 'index.json');
  }
  function loadReciters() {
    var inline = document.getElementById('quranRecitersData');
    if (inline) { try { var j0 = JSON.parse(inline.textContent); return Promise.resolve(j0 && j0.reciters ? j0 : { reciters: j0 }); } catch (e) {} }
    /* ملف الشيوخ موجود في جذر الموقع. لو السكربت في مجلد فرعي (معاينة) بنطلع مستوى فوق. */
    var tries = [BASE + 'quran-reciters.json', BASE + '../quran-reciters.json', BASE + '../../quran-reciters.json'];
    function step(i) {
      if (i >= tries.length) return getJson('https://www.mp3quran.net/api/v3/reciters?language=ar');
      return getJson(tries[i]).catch(function () { return step(i + 1); });
    }
    return step(0);
  }
  function surahText(n) {
    if (S.textCache[n]) return Promise.resolve(S.textCache[n]);
    /* النص محلي أولًا (assets/quran/sNNN.json) — الـAPI الخارجي احتياطي بس */
    var pad = ('00' + n).slice(-3);
    return getJson('assets/quran/s' + pad + '.json').then(function (j) {
      var list = (j && j.ayahs) || [];
      if (!list.length) throw new Error('bad');
      var arr = list.map(function (a, i) { return { n: a.number || (i + 1), t: a.text }; });
      S.textCache[n] = arr;
      return arr;
    }).catch(function () {
      return getJson(TEXT_API + n + '/' + TEXT_EDITION).then(function (j) {
        var d = j && j.data;
        if (!d || !d.ayahs) throw new Error('bad');
        var arr = d.ayahs.map(function (a) { return { n: a.numberInSurah, t: a.text }; });
        S.textCache[n] = arr;
        return arr;
      });
    });
  }

  /* ---------- build UI ---------- */
  var U = {};
  function build(root) {
    root.className = 'qr';
    /* المحتوى بقى مكتوب في الـHTML — لو موجود منبنيهوش تاني (hydrate بس) */
    if (!root.querySelector('.qr-tabs')) root.innerHTML = ''
      + '<div class="qr-tabs" role="tablist">'
      + '  <button class="qr-tab" role="tab" data-m="read" aria-selected="true">مقروء</button>'
      + '  <button class="qr-tab" role="tab" data-m="listen" aria-selected="false">مسموع</button>'
      + '  <button class="qr-tab" role="tab" data-m="memorize" aria-selected="false">تحفيظ</button>'
      + '  <button class="qr-tab" role="tab" data-m="plans" aria-selected="false">خطط الحفظ</button>'
      + '</div>'
      + '<div class="qr-jump"><button type="button" class="qr-jb" data-jump="tafsirSec">تفسير</button><button type="button" class="qr-jb" data-jump="mushafSec">مصحف</button></div>'

      + '<div class="qr-pane" data-p="listen">'
      + '  <div class="qr-card">'
      + '    <div class="qr-lbl">الشيخ والسورة</div>'
      + '    <input class="qr-in" id="qrRecQ" type="search" placeholder="دوّر على شيخ بالعربي أو اللاتيني" aria-label="بحث عن شيخ">'
      + '    <select class="qr-sel" id="qrRewaya" aria-label="الرواية"></select>'
      + '    <div class="qr-status" id="qrRecCount" style="margin:0 0 6px">—</div>'
      + '    <div class="qr-listwrap"><div class="qr-list" id="qrRecList" role="listbox" aria-label="قايمة الشيوخ" tabindex="0"></div><i class="qr-sb" id="qrRecSb" aria-hidden="true"></i></div>'
      + '    <div class="qr-lbl">٢) السورة</div>'
      + '    <select class="qr-sel" id="qrKind" aria-label="مكية أو مدنية"><option value="all">مكية ومدنية</option><option value="meccan">مكية</option><option value="medinan">مدنية</option></select>'
      + '    <select class="qr-sel" id="qrSurah" aria-label="السورة"></select>'
      + '    <div class="qr-status" id="qrSurahCount" style="margin:0 0 6px">—</div>'
      + '    <div class="qr-acts"><button class="qr-btn p" id="qrPlaySurah" type="button">▶ تشغيل السورة</button><span class="qr-time" id="qrTime">٠:٠٠</span></div>'
      + '  </div>'
      + '  <div class="qr-card">'
      + '    <div class="qr-lbl">آية أو مدى آيات — آية بآية</div>'
      + '    <select class="qr-sel" id="qrAyahRec" aria-label="شيخ الآية"></select>'
      + '    <div class="qr-row">'
      + '      <label>من آية<input type="number" id="qrFrom" min="1" inputmode="numeric"></label>'
      + '      <label>إلى آية<input type="number" id="qrTo" min="1" inputmode="numeric"></label>'
      + '    </div>'
      + '    <div class="qr-ayah" id="qrAyahText">اختار سورة وآية…</div>'
      + '    <div class="qr-acts">'
      + '      <button class="qr-btn p" id="qrPlayRange" type="button">▶ تشغيل المدى</button>'
      + '      <button class="qr-btn" id="qrStop" type="button">■ وقف</button>'
      + '    </div>'
      + '    <div class="qr-status" id="qrStatus"></div>'
      + '  </div>'
      + '</div>'

      + '<div class="qr-pane" data-p="memorize" hidden>'
      + '  <div class="qr-card">'
      + '    <div class="qr-lbl">١) المدى — السورة والآيات</div>'
      + '    <select class="qr-sel" id="qrMSurah" aria-label="السورة"></select>'
      + '    <div class="qr-row">'
      + '      <label>من آية<input type="number" id="qrMFrom" min="1" inputmode="numeric"></label>'
      + '      <label>إلى آية<input type="number" id="qrMTo" min="1" inputmode="numeric"></label>'
      + '    </div>'
      + '    <div class="qr-ayah" id="qrMemoRange">—</div>'
      + '    <div class="qr-ayah" id="qrMemoText" dir="rtl">—</div>'
      + '    <button class="qr-btn alt" id="qrMemoToggle" type="button">اخفي النص</button>'
      + '    <div class="qr-status" id="qrMemoStatus"></div>'
      + '    <div class="qr-status" id="qrMemoRw">الرواية: حفص عن عاصم — كل شيوخ الآية في القايمة على حفص.</div>'
      + '  </div>'
      + '  <div class="qr-card">'
      + '    <div class="qr-lbl">٢) عدد التكرار</div>'
      + '    <div class="qr-chips" id="qrReps">'
      + '      <button class="qr-chip" type="button" data-r="3">٣</button>'
      + '      <button class="qr-chip" type="button" data-r="5">٥</button>'
      + '      <button class="qr-chip" type="button" data-r="7">٧</button>'
      + '      <button class="qr-chip" type="button" data-r="10">١٠</button>'
      + '    </div>'
      + '    <div class="qr-row">'
      + '      <label>مخصص<input type="number" id="qrRepsCustom" min="1" max="50" inputmode="numeric" placeholder="عدد"></label>'
      + '      <label>طريقة التكرار<select id="qrMemoMode" class="qr-sel" style="margin-top:4px">'
      + '        <option value="ayah">كل آية تتكرر لوحدها</option>'
      + '        <option value="seg">المقطع كله يتكرر</option>'
      + '      </select></label>'
      + '      <label>وقفة بين التكرار<select id="qrMemoPause" class="qr-sel" style="margin-top:4px">'
      + '        <option value="0">٠ ثانية</option>'
      + '        <option value="0.5" selected>٠٫٥ ثانية</option>'
      + '        <option value="1">١ ثانية</option>'
      + '        <option value="2">٢ ثانية</option>'
      + '      </select></label>'
      + '    </div>'
      + '  </div>'
      + '  <div class="qr-card">'
      + '    <div class="qr-lbl">٣) الشيخ — قارئ التحفيظ</div>'
      + '    <select class="qr-sel" id="qrMemoRec" aria-label="قارئ التحفيظ"></select>'
      + '    <div class="qr-note">نفس الشياخ اللي في «مسموع». اللي عليه ★ عنده تسجيل آية لكل سورة — الباقي بيتشغّل بالسورة كاملة من «مسموع».</div>'
      + '  </div>'
      + '  <div class="qr-card">'
      + '    <div class="qr-acts">'
      + '      <button class="qr-btn p" id="qrMemoStart" type="button">▶ ابدأ التحفيظ</button>'
      + '      <button class="qr-btn" id="qrMemoStop" type="button">■ وقف</button>'
      + '    </div>'
      + '    <div class="qr-prog"><div class="qr-bar"><i id="qrMemoBar"></i></div><span class="qr-progtxt" id="qrMemoProg">—</span></div>'
      + '    <div class="qr-note">الوقف بيرجعك لأول المدى. صوت واحد بس في المرة — على نفس المشغّل الموحّد. الشيخ بيتظبط من تبويب «مسموع».</div>'
      + '  </div>'
      + '</div>'

      + '<div class="qr-pane" data-p="read" hidden>'
      + '  <div class="qr-card">'
      + '    <div class="qr-lbl">نسخة المصحف</div>'
      + '    <div class="qr-ed" id="qrEds"></div>'
      + '  </div>'
      + '  <div class="qr-card">'
      + '    <div class="qr-lbl">الفلاتر</div>'
      + '    <div class="qr-chips" id="qrFilters">'
      + '      <button class="qr-chip" type="button" data-f="all" aria-pressed="true">المصحف كامل</button>'
      + '      <button class="qr-chip" type="button" data-f="half">النصف</button>'
      + '      <button class="qr-chip" type="button" data-f="juz">الجزء</button>'
      + '      <button class="qr-chip" type="button" data-f="hizb">الحزب</button>'
      + '      <button class="qr-chip" type="button" data-f="rub">الربع</button>'
      + '      <button class="qr-chip" type="button" data-f="surah">السورة</button>'
      + '      <button class="qr-chip" type="button" data-f="ayah">الآية</button>'
      + '      <button class="qr-chip" type="button" data-f="page">الصفحة</button>'
      + '    </div>'
      + '    <div id="qrFilterBox"></div>'
      + '  </div>'
      + '  <div class="qr-page">'
      + '    <div class="qr-pagehead"><span id="qrPageSurah">—</span><span class="pn" id="qrPageNum">—</span></div>'
      + '    <div class="qr-zoom"><button class="qr-btn" id="qrZoomOut" type="button">− تصغير</button><span id="qrZoomLbl" dir="ltr">١٠٠٪</span><button class="qr-btn" id="qrZoomIn" type="button">+ تكبير</button></div>'
      + '    <div class="qr-imgwrap"><div class="st" id="qrPageSt">بيتحمّل…</div><img id="qrPageImg" alt="صفحة المصحف" decoding="async" style="visibility:hidden"></div>'
      + '    <div class="qr-pagenav">'
      + '      <button class="qr-btn" id="qrPageNext" type="button">‹ اللي بعدها</button>'
      + '      <span class="pg" id="qrPageLbl">—</span>'
      + '      <button class="qr-btn" id="qrPagePrev" type="button">اللي قبلها ›</button>'
      + '    </div>'
      + '    <div class="qr-status" id="qrPageSrc"></div>'
      + '    <details class="qr-text"><summary>نص الصفحة (تنزيل عثماني)</summary><div class="t" id="qrPageText">—</div></details>'
      + '  </div>'
      + '</div>'

      + '<div class="qr-pane" data-p="plans" hidden><div id="qrPlans"><div class="qr-status">بيتحمّل…</div></div></div>';

    U.root = root;
    U.tabs = root.querySelectorAll('.qr-tab');
    U.panes = root.querySelectorAll('.qr-pane');
    U.recQ = $('#qrRecQ', root); U.recList = $('#qrRecList', root);
    U.rewaya = $('#qrRewaya', root); U.recCount = $('#qrRecCount', root);
    U.recSb = $('#qrRecSb', root);
    U.surah = $('#qrSurah', root); U.playSurah = $('#qrPlaySurah', root); U.time = $('#qrTime', root);
    U.surahCount = $('#qrSurahCount', root);
    U.ayahRec = $('#qrAyahRec', root); U.from = $('#qrFrom', root); U.to = $('#qrTo', root);
    U.ayahText = $('#qrAyahText', root); U.playRange = $('#qrPlayRange', root); U.stop = $('#qrStop', root);
    U.status = $('#qrStatus', root);
    U.reps = $('#qrReps', root); U.repsCustom = $('#qrRepsCustom', root);
    U.mSurah = $('#qrMSurah', root); U.mFrom = $('#qrMFrom', root); U.mTo = $('#qrMTo', root);
    U.memoRange = $('#qrMemoRange', root);
    U.memoMode = $('#qrMemoMode', root); U.memoPause = $('#qrMemoPause', root);
    U.memoStart = $('#qrMemoStart', root); U.memoStop = $('#qrMemoStop', root); U.memoRec = $('#qrMemoRec', root);
    U.memoProg = $('#qrMemoProg', root); U.memoBar = $('#qrMemoBar', root);
    U.memoText = $('#qrMemoText', root); U.memoToggle = $('#qrMemoToggle', root); U.memoStatus = $('#qrMemoStatus', root);
    U.kind = $('#qrKind', root);
    U.eds = $('#qrEds', root); U.filters = $('#qrFilters', root); U.filterBox = $('#qrFilterBox', root);
    U.pageImg = $('#qrPageImg', root); U.pageSt = $('#qrPageSt', root); U.pageNum = $('#qrPageNum', root);
    U.zoomIn = $('#qrZoomIn', root); U.zoomOut = $('#qrZoomOut', root); U.zoomLbl = $('#qrZoomLbl', root);
    U.pageSurah = $('#qrPageSurah', root); U.pageLbl = $('#qrPageLbl', root);
    U.pagePrev = $('#qrPagePrev', root); U.pageNext = $('#qrPageNext', root);
    U.pageSrc = $('#qrPageSrc', root); U.pageText = $('#qrPageText', root);
    U.plans = $('#qrPlans', root);

    Array.prototype.forEach.call(U.tabs, function (b) {
      b.addEventListener('click', function () { setMode(b.getAttribute('data-m')); });
    });
    if (U.kind) U.kind.addEventListener('change', function () {
      S.kind = this.value;
      var first = (S.idx ? S.idx.surahs : []).filter(function (s) {
        if (S.kind === 'all') return true;
        var ty = String(s.type || '').toLowerCase();
        return S.kind === 'meccan' ? ty.indexOf('mecc') === 0 : ty.indexOf('medin') === 0;
      })[0];
      if (first) S.surah = Number(first.n);
      paintSurahSelect(); paintAyahText();
    });
    Array.prototype.forEach.call(root.querySelectorAll('.qr-jb'), function (b) {
      b.addEventListener('click', function () {
        var t = document.getElementById(b.getAttribute('data-jump'));
        if (t) t.scrollIntoView({ block: 'start' });
      });
    });
  }

  function memoRecName() {
    var r = AYAH_RECITERS.filter(function (x) { return x.d === S.ayahReciter; })[0];
    return r ? r.ar : String(S.ayahReciter || '');
  }
  function refreshStatus() {
    if (!U.status) return;
    if (S.memo && S.memo.on) return;
    if (S.mode === 'memorize') {
      var su = S.idx && S.idx.surahs[S.surah - 1];
      U.status.textContent = 'تحفيظ — الشيخ: ' + memoRecName()
        + ' · آية ' + ar(S.from) + (S.to !== S.from ? '–' + ar(S.to) : '')
        + (su ? ' من ' + ar(su.ayat) : '')
        + ' · تكرار ' + ar(S.memo.reps);
    } else if (S.mode === 'listen') {
      U.status.textContent = S.surahReciter ? ('الشيخ: ' + recName(S.surahReciter) + ' — ' + (S.surahReciter.rewaya || '')) : '';
    } else {
      U.status.textContent = '';
    }
  }
  function setMode(m) {
    S.mode = m;
    Array.prototype.forEach.call(U.tabs, function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-m') === m)); });
    Array.prototype.forEach.call(U.panes, function (p) { p.hidden = p.getAttribute('data-p') !== m; });
    try { document.body.classList.toggle('qr-read', m === 'read'); } catch (e) {}
    if (m === 'read') paintPage();
    if (m === 'memorize') syncRange();
    if (m === 'plans') paintPlans();
    refreshStatus();
  }

  /* ---------- listen ---------- */
  var REC_STEP = 60;
  function recitersList() {
    var all = (S.reciters && S.reciters.reciters) || [];
    return all.filter(function (r) { return r && r.server; });
  }
  function recName(r) { return r.name_ar || r.name || r.name_en || ''; }
  /* ٢٠٢٦-١٢-٣١: الداتا فيها 'شعبة  عن عاصم' (مسافتين) و'شعبة عن عاصم' (مسافة واحدة) لنفس الرواية
     → كانوا بيطلعوا اختيارين بنفس الاسم. التطبيع بيخليهم صف واحد بعدّاد مجموع. */
  function rwNorm(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function riwayahOf(r) { return rwNorm(r.riwayah) || rwNorm(String(r.rewaya || '').split(' - ')[0]); }
  function riwayahStats() {
    var map = {}, tot = 0;
    recitersList().forEach(function (r) { var k = riwayahOf(r); if (!k) return; map[k] = (map[k] || 0) + 1; tot++; });
    return { total: tot, list: Object.keys(map).sort(function (a, b) { return map[b] - map[a]; }).map(function (k) { return { k: k, n: map[k] }; }) };
  }
  function uniqPeople(list) {
    var m = {};
    (list || recitersList()).forEach(function (r) { m[String(r.rid || r.moshaf_id)] = 1; });
    return Object.keys(m).length;
  }
  function paintRewaya() {
    if (!U.rewaya) return;
    var st = riwayahStats();
    if (S.riwayah !== 'all' && !st.list.some(function (o) { return o.k === S.riwayah; })) S.riwayah = 'all';
    U.rewaya.innerHTML = '<option value="all">كل الروايات (' + ar(st.total) + ' تلاوة · ' + ar(uniqPeople()) + ' شيخ)</option>'
      + st.list.map(function (o) {
        return '<option value="' + esc(o.k) + '"' + (S.riwayah === o.k ? ' selected' : '') + '>' + esc(o.k) + ' (' + ar(o.n) + ')</option>';
      }).join('');
    U.rewaya.value = S.riwayah;
  }
  function filteredReciters() {
    var nq = norm(U.recQ ? U.recQ.value : '');
    var nq2 = nq.replace(/\s+/g, '');
    var out = recitersList().filter(function (r) {
      if (S.riwayah !== 'all' && riwayahOf(r) !== S.riwayah) return false;
      if (!nq) return true;
      var hay = norm(recName(r) + ' ' + (r.name_en || '') + ' ' + (r.rewaya || '') + ' ' + (r.rewaya_en || '') + ' ' + (r.type || ''));
      if (hay.indexOf(nq) >= 0) return true;
      return hay.replace(/\s+/g, '').indexOf(nq2) >= 0;
    });
    return out.sort(function (a, b) {
      var fa = FEATURED_SURAH_MOSHAF.indexOf(Number(a.moshaf_id)) >= 0 ? 1 : 0;
      var fb = FEATURED_SURAH_MOSHAF.indexOf(Number(b.moshaf_id)) >= 0 ? 1 : 0;
      return fb - fa;
    });
  }
  function recRow(r) {
    var badges = '<span class="b">' + esc(r.type || '') + '</span>';
    if (Number(r.surah_total) > 0 && Number(r.surah_total) < 114) badges += '<span class="b p">' + ar(r.surah_total) + ' سورة</span>';
    return '<button class="qr-rec" type="button" role="option" data-id="' + esc(r.moshaf_id) + '" aria-pressed="' + (String(S.surahReciter && S.surahReciter.moshaf_id) === String(r.moshaf_id)) + '">'
      + '<span class="nm">' + esc(recName(r)) + '</span>'
      + '<span class="b">' + esc(rwNorm(r.rewaya || riwayahOf(r))) + '</span>' + badges + '</button>';
  }
  function recCountText() {
    if (!U.recCount) return;
    var n = U.recList ? U.recList.querySelectorAll('.qr-rec').length : 0, tot = (S.recRows || []).length;
    U.recCount.textContent = (S.riwayah === 'all' ? 'كل الروايات' : S.riwayah) + ' · ' + ar(tot) + ' تلاوة · ' + ar(uniqPeople(S.recRows)) + ' شيخ'
      + (n < tot ? ' · ظاهر ' + ar(n) + ' لحد دلوقتي' : '');
  }
  function updateSb() {
    var l = U.recList, sb = U.recSb;
    if (!l || !sb) return;
    var sh = l.scrollHeight, ch = l.clientHeight;
    if (sh <= ch + 2) { sb.className = 'qr-sb'; sb.style.height = '0px'; return; }
    var track = ch - 8, th = Math.max(28, Math.round(track * ch / sh));
    var top = Math.round((l.scrollTop / (sh - ch)) * (track - th));
    sb.className = 'qr-sb on';
    sb.style.top = (4 + top) + 'px';
    sb.style.height = th + 'px';
  }
  function appendRecs() {
    var list = S.recRows || [];
    var n = U.recList ? U.recList.querySelectorAll('.qr-rec').length : 0;
    if (n >= list.length) { recCountText(); return; }
    var more = document.getElementById('qrMore');
    if (more) more.parentNode.removeChild(more);
    U.recList.insertAdjacentHTML('beforeend', list.slice(n, n + REC_STEP).map(recRow).join(''));
    var n2 = U.recList.querySelectorAll('.qr-rec').length;
    if (n2 < list.length) U.recList.insertAdjacentHTML('beforeend', '<div class="qr-status" id="qrMore" style="padding:10px;text-align:center">…</div>');
    recCountText();
    updateSb();
  }
  function paintReciters(reset) {
    var list = filteredReciters();
    S.recRows = list;
    if (reset && U.recList) U.recList.scrollTop = 0;
    if (!list.length) {
      var msg = (S.riwayah === 'all')
        ? 'مفيش شيخ بالاسم ده'
        : 'مفيش شيخ بالاسم ده في رواية ' + S.riwayah;
      U.recList.innerHTML = '<div class="qr-status" style="padding:10px">' + esc(msg) + '</div>';
      recCountText(); updateSb();
      return;
    }
    var n = Math.min(REC_STEP, list.length);
    U.recList.innerHTML = list.slice(0, n).map(recRow).join('')
      + (n < list.length ? '<div class="qr-status" id="qrMore" style="padding:10px;text-align:center">…</div>' : '');
    recCountText();
    setTimeout(updateSb, 0);
  }
  function selectSurahReciter(id) {
    var r = recitersList().filter(function (x) { return String(x.moshaf_id) === String(id); })[0];
    if (!r) return;
    S.surahReciter = r;
    try { localStorage.setItem('aq_quran_surah_rec', String(r.moshaf_id)); } catch (e) {}
    /* القارئ عنده رواية واحدة: فلتر الرواية يبان على روايته بدل ما يفضل فاضي أو على «الكل» */
    try { var rr = riwayahOf(r); if (rr) { S.riwayah = rr; paintRewaya(); } } catch (e) {}
    paintReciters(false);
    U.status.textContent = 'الشيخ: ' + recName(r) + ' — ' + (r.rewaya || '');
    try { syncSurahToRiwayah(); } catch (e) {}
    /* اختيار الشيخ يشغّل التلاوة على طول — مش تحديد بس */
    try { if (S.surah) { playSurah(); } } catch (e) {}
  }
  function surahUrl(n) {
    var r = S.surahReciter; if (!r) return '';
    var s = String(r.server || '');
    if (!/^https?:\/\//.test(s)) return '';
    if (s.slice(-1) !== '/') s += '/';
    var list = r.surah_list || [];
    if (list.length && list.indexOf(n) < 0) return '';
    return s + pad3(n) + '.mp3';
  }
  function ayahUrl(n) { return AYAH_AUDIO + S.ayahReciter + '/' + pad3(S.surah) + pad3(n) + '.mp3'; }
  function paintPlay() {
    U.playSurah.className = 'qr-btn' + (S.playing ? '' : ' p');
    U.playSurah.textContent = S.playing ? '⏸ شغّال…' : '▶ تشغيل السورة';
  }

  /* سور الرواية المختارة: اتحاد سور كل الشيوخ اللي في الرواية دي (بما فيهم الشيخ المختار) */
  /* قايمة سور كل رواية — ملف محلي مع الموقع، بيتقرأ مرة واحدة ويتكاش، صفر طلبات وقت الاستخدام */
  var SURAH_LISTS = null, SURAH_LISTS_STATE = 0; /* 0 = مش متحمّل، 1 = بيتحمّل، 2 = جاهز، -1 = فشل */
  function loadSurahLists(cb) {
    if (SURAH_LISTS_STATE === 2) { if (cb) cb(); return; }
    if (SURAH_LISTS_STATE === 1) return;
    if (SURAH_LISTS_STATE === -1) { if (cb) cb(); return; }
    SURAH_LISTS_STATE = 1;
    var v = encodeURIComponent(document.documentElement.getAttribute('data-build') || '');
    getJson('data/surah-lists.json?v=' + v)
      .then(function (j) { SURAH_LISTS = (j && typeof j === 'object') ? j : null; SURAH_LISTS_STATE = 2; })
      .catch(function () { SURAH_LISTS = null; SURAH_LISTS_STATE = -1; })
      .then(function () { if (cb) { try { cb(); } catch (e) {} } });
  }
  /* سور الشيخ المختار الأول — والاتحاد بس لما يبقى «كل الشيوخ» في الرواية */
  function riwayahSurahs() {
    if (S.surahReciter) {
      var own = (S.surahReciter.surah_list || []).map(Number);
      if (own.length) return own.sort(function (a, b) { return a - b; });
      var tot = Number(S.surahReciter.surah_total || 0);
      if (tot >= 114) return null;
      var e = SURAH_LISTS && SURAH_LISTS[riwayahOf(S.surahReciter)];
      if (e && e.surahs && e.surahs.length) return e.surahs.slice();
      return null;
    }
    if (S.riwayah === 'all') return null;
    var e2 = SURAH_LISTS && SURAH_LISTS[S.riwayah];
    if (e2 && e2.surahs && e2.surahs.length) return e2.surahs.slice();
    return null;
  }
  function surahScopeLabel() {
    if (S.surahReciter) return 'الشيخ المختار';
    if (S.riwayah !== 'all') return 'كل الشيوخ';
    return '';
  }
  function surahCountLabel(shownCount) {
    if (!U.surahCount) return;
    var list = riwayahSurahs();
    var n = (typeof shownCount === 'number') ? shownCount : (list ? list.length : 114);
    var known = !!list || S.riwayah === 'all' || Number(S.surahReciter && S.surahReciter.surah_total) >= 114;
    var scope = surahScopeLabel();
    U.surahCount.textContent = ar(n) + ' سورة' + (scope ? ' (' + scope + ')' : '') + (known ? '' : ' · قايمة السور مش متاحة');
  }
  /* لما الرواية أو الشيخ يتغيّر: نأكد إن السورة المختارة موجودة، ونعيد بناء قايمة السور */
  function syncSurahToRiwayah() {
    if (S.surahReciter && S.riwayah !== 'all' && riwayahOf(S.surahReciter) !== S.riwayah) {
      S.surahReciter = null;
      try { localStorage.removeItem('aq_quran_surah_rec'); } catch (e) {}
    }
    var avail = riwayahSurahs(), note = '';
    if (avail && avail.length && avail.indexOf(Number(S.surah)) < 0) {
      S.surah = avail[0];
      S.from = 1; S.to = 1;
      note = 'السورة اللي كانت مختارة مش موجودة في «' + (S.riwayah === 'all' ? 'الشيخ المختار' : S.riwayah) + '» — اخترنا ' + ar(S.surah) + ' بدلها.';
    }
    paintSurahSelect();
    refreshStatus();
    if (note && U.status) U.status.textContent = note;
  }
  function paintSurahSelect() {
    var avail = riwayahSurahs();
    var opts = (S.idx ? S.idx.surahs : []).filter(function (s) {
      if (avail && avail.indexOf(Number(s.n)) < 0) return false;
      if (S.kind === 'all') return true;
      var ty = String(s.type || '').toLowerCase();
      return S.kind === 'meccan' ? (ty.indexOf('mecc') === 0 || ty.indexOf('مك') === 0) : (ty.indexOf('medin') === 0 || ty.indexOf('مدن') === 0);
    }).map(function (s) {
      return '<option value="' + s.n + '"' + (s.n === S.surah ? ' selected' : '') + '>'
        + ar(s.n) + ' — ' + esc(s.ar.replace(/^سُورَةُ\s*/, '')) + ' (' + ar(s.ayat) + ')</option>';
    });
    if (!opts.length) opts = ['<option value="1">مفيش سور متاحة للاختيار ده</option>'];
    var h = opts.join('');
    U.surah.innerHTML = h;
    if (U.mSurah) U.mSurah.innerHTML = h;
    try { surahCountLabel(opts.length && opts[0].indexOf('مفيش سور') < 0 ? (S.idx ? (S.idx.surahs || []).filter(function (x) { return !avail || avail.indexOf(Number(x.n)) >= 0; }).length : null) : 0); } catch (e) {}
    syncRange();
  }
  /* المدى مشترك بين «مسموع» و«تحفيظ»: نفس الحالة، وكل تبويب بيعرضه لنفسه. */
  function syncRange() {
    if (!S.idx) return;
    try { paintMemoText(); } catch (e) {}
    var su = S.idx.surahs[S.surah - 1] || { ar: '', ayat: 1 };
    if (U.surah) U.surah.value = String(S.surah);
    if (U.mSurah) U.mSurah.value = String(S.surah);
    if (U.from) { U.from.value = S.from; U.from.max = su.ayat; }
    if (U.to) { U.to.value = S.to; U.to.max = su.ayat; }
    if (U.mFrom) { U.mFrom.value = S.from; U.mFrom.max = su.ayat; }
    if (U.mTo) { U.mTo.value = S.to; U.mTo.max = su.ayat; }
    if (U.memoRange) {
      U.memoRange.innerHTML = '<div style="font-size:12px;color:#63736f;margin:0 0 4px">' + esc(su.ar.replace(/^سُورَةُ\s*/, '')) + ' · ' + ar(S.from) + (S.to !== S.from ? '–' + ar(S.to) : '') + '</div>'
        + '<div style="font-size:13px">' + ar(S.to - S.from + 1) + ' آية × ' + ar(S.memo.reps) + ' تكرار = ' + ar((S.to - S.from + 1) * S.memo.reps) + ' تشغيل</div>';
    }
  }
  function paintAyahRecSelect() {
    var opts = AYAH_RECITERS.map(function (r) {
      return '<option value="' + esc(r.d) + '"' + (r.d === S.ayahReciter ? ' selected' : '') + '>' + esc(r.ar) + (r.f ? ' ★' : '') + '</option>';
    }).join('');
    if (U.ayahRec) U.ayahRec.innerHTML = opts;
    if (U.memoRec) { U.memoRec.innerHTML = opts; U.memoRec.value = S.ayahReciter; }
  }
  function clampAyah() {
    var s = S.idx.surahs[S.surah - 1];
    var max = s ? s.ayat : 7;
    if (!isFinite(S.from) || S.from < 1) S.from = 1;
    if (S.from > max) S.from = max;
    if (!isFinite(S.to) || S.to < S.from) S.to = S.from;
    if (S.to > max) S.to = max;
    U.from.value = S.from; U.to.value = S.to;
    U.from.max = max; U.to.max = max;
    if (U.mFrom) { U.mFrom.value = S.from; U.mFrom.max = max; }
    if (U.mTo) { U.mTo.value = S.to; U.mTo.max = max; }
  }
  function paintAyahText() {
    surahText(S.surah).then(function (arr) {
      var s = S.idx.surahs[S.surah - 1];
      var parts = [];
      for (var a = S.from; a <= S.to && a - S.from < 6; a++) {
        var it = arr[a - 1];
        parts.push('<span class="n">' + ar(a) + '</span>' + esc(it ? it.t : ''));
      }
      if (S.to - S.from > 5) parts.push('<span class="n">…</span>');
      U.ayahText.innerHTML = '<div style="font-size:12px;color:#63736f;margin:0 0 4px">' + esc(s ? s.ar.replace(/^سُورَةُ\s*/, '') : '') + ' · ' + ar(S.from) + (S.to !== S.from ? '–' + ar(S.to) : '') + '</div>' + parts.join(' ');
    }).catch(function () {
      U.ayahText.innerHTML = '<span style="font-size:13px">' + T + '</span>';
    });
  }

  function playSurah() {
    stopAudio();
    var url = surahUrl(S.surah);
    if (!url) { toast('الشيخ ده مش عنده السورة دي'); return; }
    S.playing = true; paintPlay();
    U.status.textContent = 'بيشغّل ' + S.idx.surahs[S.surah - 1].ar + ' — ' + recName(S.surahReciter || {});
    playUrl(url, function () { S.playing = false; paintPlay(); U.status.textContent = 'خلصت'; });
  }

  function rangeSteps() {
    var out = [];
    for (var a = S.from; a <= S.to; a++) out.push(a);
    return out;
  }
  function playRange() {
    stopAudio();
    var steps = rangeSteps();
    if (!steps.length) return;
    S.queue = steps.map(function (a) { return { a: a, url: ayahUrl(a) }; });
    S.qi = 0; S.playing = true;
    rangeNext();
  }
  function rangeNext() {
    if (!S.playing) return;
    var it = S.queue[S.qi];
    if (!it) { S.playing = false; U.status.textContent = 'خلص المدى'; return; }
    U.status.textContent = 'آية ' + ar(it.a) + ' من ' + ar(S.queue.length) + ' — ' + S.idx.surahs[S.surah - 1].ar.replace(/^سُورَةُ\s*/, '');
    playUrl(it.url, function () { S.qi++; setTimeout(rangeNext, 120); });
  }

  /* ---------- memorization ---------- */
  function memoPlan() {
    var n = S.to - S.from + 1, N = S.memo.reps, steps = [], i, r;
    if (S.memo.mode === 'ayah') { for (i = 0; i < n; i++) for (r = 0; r < N; r++) steps.push({ a: S.from + i, r: r, i: i }); }
    else { for (r = 0; r < N; r++) for (i = 0; i < n; i++) steps.push({ a: S.from + i, r: r, i: i }); }
    return steps;
  }
  /* نص الآية جوه تاب التحفيظ — الحافظ يشوف المكتوب، ويقدر يخفيه */
  function paintMemoText() {
    if (!U.memoText) return;
    var s = S.idx && S.idx.surahs ? S.idx.surahs[S.surah - 1] : null;
    surahText(S.surah).then(function (arr) {
      var parts = [];
      for (var a = S.from; a <= S.to && a - S.from < 6; a++) {
        var it = arr[a - 1];
        parts.push('<span class="n">' + ar(a) + '</span>' + esc(it ? it.t : ''));
      }
      if (S.to - S.from > 5) parts.push('<span class="n">…</span>');
      U.memoText.innerHTML = '<div style="font-size:12px;color:#63736f;margin:0 0 4px">'
        + esc(s ? s.ar.replace(/^سُورَةُ\s*/, '') : '') + ' · ' + ar(S.from) + (S.to !== S.from ? '–' + ar(S.to) : '') + '</div>'
        + parts.join(' ');
    }).catch(function () { U.memoText.textContent = 'مش قادرين نجيب نص الآية دلوقتي.'; });
  }
  function memoPaint(st) {
    var n = S.to - S.from + 1, N = S.memo.reps;
    U.memoProg.textContent = 'آية ' + ar(st.i + 1) + ' من ' + ar(n) + ' · تكرار ' + ar(st.r + 1) + ' من ' + ar(N);
    if (U.memoStatus) U.memoStatus.textContent = 'بيشغّل آية ' + ar(st.a) + ' — تكرار ' + ar(st.r + 1) + ' من ' + ar(N) + ' · ' + memoRecName();
    var done = S.memo.k, total = S.memo.steps.length;
    U.memoBar.style.width = (total ? Math.round(done * 100 / total) : 0) + '%';
  }
  function memoStart() {
    if (!S.from || !S.to || S.to < S.from) { toast('اختار مدى صحيح'); return; }
    stopAudio();
    S.memo.on = true; S.memo.stopFlag = false; S.memo.k = 0;
    S.memo.steps = memoPlan();
    window.__QR_TEST.startedAt = Date.now();
    memoPlay();
  }
  function memoPlay() {
    var m = S.memo;
    if (!m.on || m.stopFlag) return;
    if (m.k >= m.steps.length) { memoDone(); return; }
    var st = m.steps[m.k];
    memoPaint(st);
    U.status.textContent = 'تحفيظ: آية ' + ar(st.a) + ' — تكرار ' + ar(st.r + 1);
    window.__QR_TEST.plays++;
    window.__QR_TEST.stamps = window.__QR_TEST.stamps || [];
    var t0 = Date.now();
    window.__QR_TEST.stamps.push({ play: t0, a: st.a, r: st.r });
    playUrl(ayahUrl(st.a), function () {
      window.__QR_TEST.stamps[window.__QR_TEST.stamps.length - 1].end = Date.now();
      m.k++;
      if (!m.on) return;
      clearTimeout(m.timer);
      m.timer = setTimeout(memoPlay, Math.round(m.pause * 1000));
    });
  }
  function memoDone() {
    S.memo.on = false;
    U.memoProg.textContent = 'خلص — ' + ar(S.memo.steps.length) + ' تشغيل';
    U.memoBar.style.width = '100%';
    U.status.textContent = 'خلص التحفيظ';
    window.__QR_TEST.doneAt = Date.now();
  }
  function memoStop() {
    stopAudio();
    S.memo.on = false; S.memo.stopFlag = true;
    clearTimeout(S.memo.timer);
    S.memo.k = 0;
    U.memoBar.style.width = '0';
    U.memoProg.textContent = 'وقفت — رجعنا لأول المدى';
    U.status.textContent = 'وقف';
  }

  /* ---------- read ---------- */
  function pageOf(s, a) {
    var P = S.idx.pages, lo = 0, hi = P.length - 1, ans = 0;
    while (lo <= hi) {
      var m = (lo + hi) >> 1;
      if ((P[m].s < s) || (P[m].s === s && P[m].a <= a)) { ans = m; lo = m + 1; } else { hi = m - 1; }
    }
    return ans + 1;
  }
  /* تكبير صورة المصحف على الموبايل: ٧٥٪–٣٠٠٪ مع سكرول أفقي */
  function setZoom(z) {
    S.zoom = Math.max(75, Math.min(300, z));
    if (U.pageImg) { U.pageImg.style.width = S.zoom + '%'; U.pageImg.style.maxWidth = 'none'; }
    var wrap = U.pageImg ? U.pageImg.parentElement : null;
    if (wrap) { wrap.style.overflowX = S.zoom > 100 ? 'auto' : 'hidden'; }
    if (U.zoomLbl) U.zoomLbl.textContent = ar(S.zoom) + '٪';
  }
  function juzOf(p) {
    var j = S.idx.juz, best = 1;
    for (var i = 0; i < j.length; i++) { if (pageOf(j[i].s, j[i].a) <= p) best = i + 1; }
    return best;
  }
  function edition() { return EDITIONS.filter(function (e) { return e.id === S.edition; })[0] || EDITIONS[0]; }
  function paintEditions() {
    U.eds.innerHTML = EDITIONS.map(function (e) {
      return '<button class="qr-edb" type="button" data-ed="' + e.id + '" aria-pressed="' + (e.id === S.edition) + '"' + (e.ok ? '' : ' disabled aria-disabled="true"') + '>'
        + '<b>' + esc(e.ar) + '</b><span>' + esc(e.sub) + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(U.eds.querySelectorAll('.qr-edb'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-ed');
        var e = EDITIONS.filter(function (x) { return x.id === id; })[0];
        if (!e || !e.ok) { toast('قيد التحقق — مش متاح دلوقتي'); return; }
        S.edition = id; paintEditions(); paintPage();
      });
    });
  }
  function loadImg(p) {
    var ed = edition();
    var img = U.pageImg;
    if (!img) return;
    /* ممنوع نحمّل صورة المصحف (CDN خارجي) قبل ما القسم يبان — كانت بتعلّق load ١٥ ثانية */
    var _r = img.getBoundingClientRect();
    var _vis = _r.width > 0 && _r.height > 0 && _r.bottom > 0 && _r.top < (window.innerHeight || 800);
    if (!_vis) {
      if (!U._io && typeof IntersectionObserver !== 'undefined') {
        try {
          U._io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
              if (e.isIntersecting) { try { U._io.disconnect(); } catch (x) {} U._io = null; loadImg(S.page || p); }
            });
          }, { rootMargin: '200px' });
          U._io.observe(img);
        } catch (e) {}
      }
      return;
    }
    U.pageSt.style.display = 'flex';
    U.pageSt.innerHTML = 'بيتحمّل…';
    img.style.visibility = 'hidden';
    img.dataset.step = '0';
    img.onload = function () {
      U.pageSt.style.display = 'none';
      img.style.visibility = 'visible';
      if (p < PAGES() && img.offsetParent) { var nx = new Image(); nx.src = ed.url(p + 1); }
    };
    img.onerror = function () {
      if (img.dataset.step === '0') { img.dataset.step = '1'; img.src = ed.alt(p); return; }
      U.pageSt.style.display = 'flex';
      U.pageSt.innerHTML = '<div>مش متاح دلوقتي<br><button class="qr-btn" type="button" id="qrRetry" style="margin-top:8px">جرّب تاني</button></div>';
      var rb = document.getElementById('qrRetry');
      if (rb) rb.onclick = function () { loadImg(p); };
    };
    img.src = ed.url(p);
  }
  function paintPage() {
    if (!S.idx) return;
    var p = S.page, P = S.idx.pages, start = P[p - 1], end = (p < P.length ? P[p] : { s: 114, a: 6 });
    var s1 = S.idx.surahs[start.s - 1], s2 = S.idx.surahs[end.s - 1];
    var nm1 = s1.ar.replace(/^سُورَةُ\s*/, '');
    var lastA = (end.s === start.s) ? Math.max(start.a, end.a - 1) : s1.ayat;
    var label = nm1 + ' ' + ar(start.a) + (end.s === start.s ? '–' + ar(lastA) : ' ← ' + s2.ar.replace(/^سُورَةُ\s*/, ''));
    U.pageSurah.textContent = label + ' · الجزء ' + ar(juzOf(p));
    U.pageNum.textContent = 'صفحة ' + ar(p) + ' من ' + ar(P.length);
    U.pageLbl.textContent = ar(p) + ' / ' + ar(P.length);
    U.pageSrc.textContent = 'المصدر: ' + edition().src;
    /* قائمة «اختار السورة» في كارت التفسير تتزامن مع سورة الصفحة */
    try {
      var ts = document.getElementById('tfSurah');
      if (ts && String(ts.value) !== String(start.s)) {
        ts.value = String(start.s);
        try { ts.dispatchEvent(new Event('change', { bubbles: true })); } catch (e2) {}
      }
    } catch (e1) {}
    loadImg(p);
    U.pagePrev.disabled = p <= 1;
    U.pageNext.disabled = p >= P.length;
    var t = document.getElementById('qrPageText');
    if (t) {
      t.innerHTML = 'بيتحمّل…';
      var need = [start.s]; if (end.s !== start.s) need.push(end.s);
      Promise.all(need.map(surahText)).then(function (all) {
        var out = [];
        for (var k = 0; k < need.length; k++) {
          var sN = need[k], arr = all[k];
          var a0 = (sN === start.s) ? start.a : 1;
          var a1 = (sN === end.s) ? Math.max(a0, end.a - 1) : arr.length;
          for (var a = a0; a <= a1; a++) out.push('<span class="n">' + ar(sN) + ':' + ar(a) + '</span>' + esc(arr[a - 1].t));
        }
        t.innerHTML = out.join(' ');
      }).catch(function () { t.textContent = T; });
    }
  }
  function gotoPage(p) {
    p = Math.max(1, Math.min(PAGES(), p | 0));
    S.page = p; paintPage();
  }
  function paintFilterBox() {
    var f = S.filter, h = '';
    var sel = function (id, opts) { return '<select class="qr-sel" id="' + id + '">' + opts + '</select>'; };
    if (f === 'all') {
      h = '<div class="qr-note">المصحف كامل: من صفحة ١ لـ ٦٠٤ — استخدم «اللي قبلها / اللي بعدها».</div>';
    } else if (f === 'half') {
      h = sel('qrFv', '<option value="1">النصف الأول (١–٣٠٢)</option><option value="2">النصف الثاني (٣٠٣–٦٠٤)</option>');
    } else if (f === 'juz') {
      h = sel('qrFv', S.idx.juz.map(function (j, i) {
        return '<option value="' + (i + 1) + '">الجزء ' + ar(i + 1) + ' — يبدأ ' + esc(S.idx.surahs[j.s - 1].ar.replace(/^سُورَةُ\s*/, '')) + ' ' + ar(j.a) + '</option>';
      }).join(''));
    } else if (f === 'hizb') {
      h = sel('qrFv', hizbList().map(function (j, i) {
        return '<option value="' + (i + 1) + '">الحزب ' + ar(i + 1) + ' — ' + esc(S.idx.surahs[j.s - 1].ar.replace(/^سُورَةُ\s*/, '')) + ' ' + ar(j.a) + '</option>';
      }).join(''));
    } else if (f === 'rub') {
      h = sel('qrFv', S.idx.rub.map(function (j, i) {
        return '<option value="' + (i + 1) + '">الربع ' + ar(i + 1) + ' — ' + esc(S.idx.surahs[j.s - 1].ar.replace(/^سُورَةُ\s*/, '')) + ' ' + ar(j.a) + '</option>';
      }).join(''));
    } else if (f === 'surah') {
      h = sel('qrFv', S.idx.surahs.map(function (s) {
        return '<option value="' + s.n + '">' + ar(s.n) + ' — ' + esc(s.ar.replace(/^سُورَةُ\s*/, '')) + ' (ص ' + ar(s.page) + ')</option>';
      }).join(''));
    } else if (f === 'ayah') {
      h = '<div class="qr-row">'
        + '<label>السورة' + sel('qrFvS', S.idx.surahs.map(function (s) { return '<option value="' + s.n + '">' + ar(s.n) + ' — ' + esc(s.ar.replace(/^سُورَةُ\s*/, '')) + '</option>'; }).join('')) + '</label>'
        + '<label>الآية<input type="number" id="qrFvA" min="1" inputmode="numeric" value="1"></label>'
        + '</div><button class="qr-btn p" type="button" id="qrFvGo" style="width:100%">روح للآية</button>';
    } else if (f === 'page') {
      h = '<div class="qr-row"><label>رقم الصفحة (١–' + PAGES() + ')<input type="number" id="qrFvA" min="1" max="604" inputmode="numeric" value="' + S.page + '"></label></div>'
        + '<button class="qr-btn p" type="button" id="qrFvGo" style="width:100%">روح للصفحة</button>';
    }
    U.filterBox.innerHTML = h;
    var fv = document.getElementById('qrFv');
    if (fv) fv.addEventListener('change', function () {
      var v = Number(fv.value);
      if (f === 'half') gotoPage(v === 1 ? 1 : 303);
      else if (f === 'juz') gotoPage(pageOf(S.idx.juz[v - 1].s, S.idx.juz[v - 1].a));
      else if (f === 'hizb') gotoPage(pageOf(hizbList()[v - 1].s, hizbList()[v - 1].a));
      else if (f === 'rub') gotoPage(pageOf(S.idx.rub[v - 1].s, S.idx.rub[v - 1].a));
      else if (f === 'surah') gotoPage(S.idx.surahs[v - 1].page);
    });
    var go = document.getElementById('qrFvGo');
    if (go) go.addEventListener('click', function () {
      if (f === 'ayah') {
        var s = Number(document.getElementById('qrFvS').value), a = Number(document.getElementById('qrFvA').value) || 1;
        gotoPage(pageOf(s, a));
      } else if (f === 'page') {
        gotoPage(Number(document.getElementById('qrFvA').value) || 1);
      }
    });
  }

  /* ---------- plans ---------- */
  var plansLoaded = false;
  function paintPlans() {
    if (!U.plans) return;
    if (plansLoaded) return;
    U.plans.innerHTML = '<div class="qr-status">بيتحمّل…</div>';
    getJson(DATA + 'plans.json').then(function (list) {
      plansLoaded = true;
      U.plans.innerHTML = '<div class="qr-card"><div class="qr-lbl">خطط حفظ معروفة — باسمها ومصدرها</div>'
        + list.map(function (p, i) {
          return '<div class="qr-plan">'
            + '<h4>' + esc(p.name) + '</h4>'
            + '<div class="meta"><span>تكرار: ' + esc(p.reps_label) + '</span><span>الجلسة: ' + esc(p.session) + '</span><span>المراجعة: ' + esc(p.review_short) + '</span></div>'
            + '<p>' + esc(p.how) + '</p>'
            + '<p class="src">المصدر: ' + linkifySource(p.source) + '</p>'
            + '<button class="qr-btn p" type="button" data-plan="' + i + '">▶ شغّل الخطة</button>'
            + '</div>';
        }).join('') + '</div>';
      Array.prototype.forEach.call(U.plans.querySelectorAll('[data-plan]'), function (b) {
        b.addEventListener('click', function () { runPlan(list[Number(b.getAttribute('data-plan'))]); });
      });
    }).catch(function () {
      U.plans.innerHTML = '<div class="qr-card"><div class="qr-status">' + T + '</div></div>';
      plansLoaded = false;
    });
  }
  /* روابط المصادر: اللينكات جوّه النص تتحول <a> بأرقام لاتينية في الـURL */
  function linkifySource(txt) {
    var out = esc(txt || '');
    return out.replace(/((?:https?:\/\/)?[A-Za-z0-9][A-Za-z0-9.\-]*\.(?:com|org|net|edu|gov|info|io)(?:\/[A-Za-z0-9._%\-\/?=&]*)?)/g, function (u) {
      var href = u.indexOf('http') === 0 ? u : 'https://' + u;
      href = href.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
      return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + u + '</a>';
    });
  }
  function runPlan(p) {
    var r = p.run || {};
    var suAyat = S.idx.surahs[S.surah - 1].ayat;
    S.from = Math.max(1, S.from || 1);
    /* المدى بتاع المستخدم هو اللي يمشي: الخطة بتحدده بس لو المستخدم مسابه على آية واحدة */
    if (!(S.to > S.from)) S.to = Math.min(suAyat, S.from + (r.count || 5) - 1);
    S.to = Math.min(suAyat, S.to);
    S.memo.reps = r.reps || 5;
    S.memo.mode = r.mode || 'ayah';
    S.memo.pause = (r.pause == null ? 0.5 : r.pause);
    clampAyah(); paintAyahText();
    U.memoMode.value = S.memo.mode; U.memoPause.value = String(S.memo.pause);
    setMode('memorize');
    toast('الخطة اتظبطت: ' + ar(S.to - S.from + 1) + ' آية × ' + ar(S.memo.reps));
    memoStart();
  }

  /* ---------- wiring ---------- */
  function wire() {
    on(U.recQ, 'input', function () { clearTimeout(U.recQ._t); U.recQ._t = setTimeout(function () { paintReciters(true); }, 150); });
    on(U.rewaya, 'change', function () { S.riwayah = U.rewaya.value || 'all'; paintReciters(true); try { syncSurahToRiwayah(); } catch (e) {} });
    loadSurahLists(function () { try { paintSurahSelect(); } catch (e) {} });
    on(U.recList, 'scroll', function () {
      var el = U.recList;
      updateSb();
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 120) appendRecs();
    });
    on(window, 'resize', updateSb);
    on(U.recList, 'click', function (e) {
      var b = e.target.closest ? e.target.closest('.qr-rec') : null;
      if (b) selectSurahReciter(b.getAttribute('data-id'));
    });
    on(U.surah, 'change', function () {
      S.surah = Number(U.surah.value) || 1;
      S.from = 1; S.to = 1; clampAyah(); paintAyahText();
    });
    on(U.playSurah, 'click', playSurah);
    on(U.ayahRec, 'change', function () { S.ayahReciter = U.ayahRec.value; if (U.memoRec) U.memoRec.value = S.ayahReciter; refreshStatus(); });
    on(U.memoRec, 'change', function () {
      S.ayahReciter = U.memoRec.value;
      if (U.ayahRec) U.ayahRec.value = S.ayahReciter;
      if (S.memo && S.memo.on) {
        S.memo.stopFlag = true; S.memo.on = false;
        stopAudio();                                   /* الصوت يقف فورًا */
        if (U.memoStatus) U.memoStatus.textContent = 'التحفيظ وقف — اتغيّر الشيخ لـ' + memoRecName() + '.';
        if (U.memoProg) U.memoProg.textContent = 'التحفيظ وقف — اتغيّر الشيخ.';
        if (U.memoBar) U.memoBar.style.width = '0%';
        if (U.status) U.status.textContent = 'التحفيظ وقف — اتغيّر الشيخ.';
      }
      else refreshStatus();
    });
    on(U.from, 'change', function () { S.from = Number(U.from.value) || 1; clampAyah(); paintAyahText(); });
    on(U.to, 'change', function () { S.to = Number(U.to.value) || S.from; clampAyah(); paintAyahText(); });
    on(U.playRange, 'click', playRange);
    on(U.stop, 'click', function () { stopAudio(); U.status.textContent = 'وقف'; });
    on(U.reps, 'click', function (e) {
      var b = e.target.closest ? e.target.closest('.qr-chip') : null;
      if (!b) return;
      S.memo.reps = Number(b.getAttribute('data-r'));
      U.repsCustom.value = '';
      Array.prototype.forEach.call(U.reps.querySelectorAll('.qr-chip'), function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      syncRange();
    });
    on(U.repsCustom, 'input', function () {
      var v = Number(U.repsCustom.value);
      if (v >= 1 && v <= 50) { S.memo.reps = v; Array.prototype.forEach.call(U.reps.querySelectorAll('.qr-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); }); syncRange(); }
    });
    on(U.mSurah, 'change', function () { S.surah = Number(U.mSurah.value) || 1; S.from = 1; S.to = 1; clampAyah(); syncRange(); paintAyahText(); });
    on(U.mFrom, 'change', function () { S.from = Number(U.mFrom.value) || 1; clampAyah(); syncRange(); paintAyahText(); });
    on(U.mTo, 'change', function () { S.to = Number(U.mTo.value) || S.from; clampAyah(); syncRange(); paintAyahText(); });
    on(U.memoMode, 'change', function () { S.memo.mode = U.memoMode.value; syncRange(); });
    on(U.memoPause, 'change', function () { S.memo.pause = Number(U.memoPause.value) || 0; });
    on(U.memoToggle, 'click', function () {
      if (!U.memoText) return;
      var hid = U.memoText.style.display === 'none';
      U.memoText.style.display = hid ? '' : 'none';
      U.memoToggle.textContent = hid ? 'اخفي النص' : 'اوريه';
    });
    on(U.memoStart, 'click', memoStart);
    on(U.memoStop, 'click', memoStop);
    on(U.zoomIn, 'click', function () { setZoom(S.zoom + 25); });
    on(U.zoomOut, 'click', function () { setZoom(S.zoom - 25); });
    on(U.pagePrev, 'click', function () { gotoPage(S.page - 1); });
    on(U.pageNext, 'click', function () { gotoPage(S.page + 1); });
    /* سحب الصفحة: شمال = اللي بعدها · يمين = اللي قبلها (لمس + ماوس + أسهم) */
    (function () {
      var wrap = U.pageImg && U.pageImg.parentNode;
      if (!wrap) return;
      try { wrap.style.touchAction = 'pan-y'; } catch (e) {}
      try { U.pageImg.draggable = false; wrap.style.webkitUserSelect = 'none'; } catch (e) {}
      var canSwipe = function () { return S.mode === 'read' && (S.zoom || 100) === 100; };
      var sx = 0, sy = 0, live = false;
      wrap.addEventListener('pointerdown', function (e) {
        if (!canSwipe()) { live = false; return; }
        if (e.pointerType === 'mouse' && e.button !== 0) { live = false; return; }
        live = true; sx = e.clientX; sy = e.clientY;
      }, { passive: true });
      var tSX = 0, tSY = 0, tLive = false, lastTouch = 0;
      wrap.addEventListener('touchstart', function (e) {
        if (!canSwipe() || !e.touches || e.touches.length !== 1) { tLive = false; return; }
        tSX = e.touches[0].clientX; tSY = e.touches[0].clientY; tLive = true;
      }, { passive: true });
      wrap.addEventListener('touchend', function (e) {
        if (!tLive) return; tLive = false; lastTouch = Date.now();
        if (!canSwipe()) return;
        var t = (e.changedTouches && e.changedTouches[0]); if (!t) return;
        var dx = t.clientX - tSX, dy = t.clientY - tSY;
        if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
        gotoPage(S.page + (dx < 0 ? 1 : -1));
      }, { passive: true });
      wrap.addEventListener('pointerup', function (e) {
        if (Date.now() - lastTouch < 700) return;
        if (!live) return; live = false;
        if (!canSwipe()) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
        gotoPage(S.page + (dx < 0 ? 1 : -1));
      }, { passive: true });
      wrap.addEventListener('pointercancel', function () { live = false; }, { passive: true });
      window.addEventListener('keydown', function (e) {
        if (!canSwipe()) return;
        if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
        if (e.key === 'ArrowLeft') { gotoPage(S.page + 1); }
        else if (e.key === 'ArrowRight') { gotoPage(S.page - 1); }
      });
    })();
    on(U.filters, 'click', function (e) {
      var b = e.target.closest ? e.target.closest('.qr-chip') : null;
      if (!b) return;
      S.filter = b.getAttribute('data-f');
      Array.prototype.forEach.call(U.filters.querySelectorAll('.qr-chip'), function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      paintFilterBox();
    });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') stopAudio(); });
  }

  function init() {
    injectCss();
    /* عدّاد الوقت لازم يتعلّق بالعنصر الموجود كمان (مش بس اللي بنعمله إحنا) */
    try {
      var _a = audio();
      if (_a && !_a._qt) {
        _a._qt = 1;
        _a.addEventListener('timeupdate', function () {
          var t = U.time; if (!t) return;
          var sec = Math.floor(_a.currentTime || 0);
          t.textContent = ar(Math.floor(sec / 60)) + ':' + ('0' + ar(sec % 60)).slice(-2);
        });
      }
    } catch (e) {}
    var mount = document.getElementById('quranReader');
    if (!mount) {
      var host = document.getElementById('panel-islamic') || document.body;
      mount = el('section'); mount.id = 'quranReader';
      mount.style.cssText = 'margin:12px 0 0';
      host.appendChild(mount);
    }
    build(mount);
    paintAyahRecSelect();
    paintEditions();
    wire();
    loadIndex().then(function (idx) {
      S.idx = idx;
      paintSurahSelect(); clampAyah(); paintAyahText(); paintFilterBox(); paintPage();
    }).catch(function () {
      U.status.textContent = 'فهرس المصحف ' + T;
      if (U.pageSt) U.pageSt.textContent = T;
    });
    loadReciters().then(function (r) {
      S.reciters = r;
      var saved = null;
      try { saved = localStorage.getItem('aq_quran_surah_rec'); } catch (e) {}
      var rows = recitersList();
      var pick = null;
      if (saved) pick = rows.filter(function (x) { return String(x.moshaf_id) === String(saved); })[0];
      if (!pick) pick = rows.filter(function (x) { return Number(x.moshaf_id) === 112; })[0];
      S.surahReciter = pick || rows[0] || null;
      paintRewaya();
      paintReciters(true);
      refreshStatus();
    }).catch(function () {
      S.recitersErr = true;
      U.recList.innerHTML = '<div class="qr-status" style="padding:10px">قايمة الشيوخ ' + T + '</div>';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
