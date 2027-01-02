/* Daksha free test series — Read → Test → Revise, per chapter.
   Storage keys (unchanged, per device): daksha-read, daksha-last, daksha-best, daksha-rev; new: daksha-hist, daksha-pref. */
(function () {
  var T = window.TESTS || [];
  var XT = [];   // extra tests published from the CMS (data/extra-tests.json)
  var BOOK = {};
  (window.BOOK || []).forEach(function (b) { BOOK[b.ch] = b; });
  var app = document.getElementById("app");
  var title = document.getElementById("q-title");
  var sub = document.getElementById("q-sub");
  var K = ["ಅ", "ಆ", "ಇ", "ಈ"];
  var MIX = 25;
  var cur = null, tick = null;

  /* ---------- storage (per device; never required) ---------- */
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function mark(k, id, v) { var o = get(k); o[id] = v; put(k, o); }
  function readOf(n) { return get("daksha-read")[n]; }
  function lastOf(id) { return get("daksha-last")[id]; }
  function bestOf(id) { return get("daksha-best")[id]; }
  function revOf(n) { return get("daksha-rev")[n]; }
  function pref() { var p = get("daksha-pref"); return { timer: !!p.timer, instant: !!p.instant, exam: !!p.exam, neg: +p.neg || 0 }; }
  /* exam mode: the student picks the penalty from their own exam's notification; we never claim an exam's rule */
  var NEG = [[0, "ಇಲ್ಲ · none"], [0.25, "−¼ (0.25)"], [0.3333, "−⅓ (0.33)"]];
  function negLbl(v) { var x = NEG.find(function (o) { return Math.abs(o[0] - v) < 0.01; }); return x ? x[1] : String(v); }
  var STAR = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
  var FLAG = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4h11l-2 4 2 4H5"/></svg>';
  var BMQ = {};   // qid → question, for the bookmark buttons

  /* ---------- map quiz: the books' numbered practice maps + their printed answer keys (data/map-keys.json) ---------- */
  var MQ = [];
  function mapQs(path, key) {
    var bk = path.indexOf("/maps/in/") >= 0 ? "in" : "ka", m = path.match(/c(\d+)_practice/), n = m ? +m[1] : 0;
    return key.map(function (ans, i) {
      var others = shuffle(key.filter(function (x, j) { return j !== i && x.slice(0, 6) !== ans.slice(0, 6); })).slice(0, 3);
      if (others.length < 3 || !n) return null;
      var o = shuffle([ans].concat(others));
      return { ch: bk === "in" ? 100 + n : n, mk: bk + "-" + n, tag: "ನಕ್ಷೆ", img: path, o: o, a: o.indexOf(ans),
        q: (bk === "in" ? "ಭಾರತ" : "ಕರ್ನಾಟಕ") + " ಅಭ್ಯಾಸ ನಕ್ಷೆ " + n + ": ನಕ್ಷೆಯಲ್ಲಿ ಸಂಖ್ಯೆ " + (i + 1) + " ಏನನ್ನು ಸೂಚಿಸುತ್ತದೆ?",
        x: "ಸಂಖ್ಯೆ " + (i + 1) + " = " + ans + " (ದಕ್ಷ ಪುಸ್ತಕದ ಅಧ್ಯಾಯ " + n + " ಅಭ್ಯಾಸ ನಕ್ಷೆಯ ಉತ್ತರ ಕೀಲಿ)" };
    }).filter(Boolean);
  }
  var MQP = fetch("/data/map-keys.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
    var k = (d && d.keys) || {}; Object.keys(k).forEach(function (p) { MQ = MQ.concat(mapQs(p, k[p])); });
  }).catch(function () {});
  function bmBtn(q, cls) {
    if (!window.LEARN) return "";
    var id = LEARN.qid(q), on = LEARN.isBm(q); BMQ[id] = q;
    return '<button type="button" class="qtool' + (cls ? " " + cls : "") + '" data-bm="' + id + '" aria-pressed="' + on + '">' + STAR + "<span>" + (on ? "ಉಳಿಸಲಾಗಿದೆ" : "ಉಳಿಸಿ") + "</span></button>";
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function top() { window.scrollTo({ top: 0, behavior: "smooth" }); }
  /* three books: Karnataka geography (ch 1–29), Indian geography (ch 101–118, shown as 1–18) and
     Land Reforms (ch 201–204 = Parts ಎ–ಡಿ; one test per part, read PDF = that part) */
  /* + UPSC CSE Prelims year papers (ch 300 + yy, from tests-upsc.js; "read" = that year in the PYQ bank) */
  /* + Paper-2 PYQ books: General Kannada 601+, General English 701+, Computer 801+ (tests-comm.js: index; questions load on demand, long chapters in sets) */
  function bookOf(n) { return n > 4800 ? "ws" : n > 4500 ? "gp" : n > 4300 ? "fd" : n > 4100 ? "gp" : n > 4000 ? "je" : n > 3900 ? "ao" : n > 3700 ? "gp" : n > 3600 ? "ie" : n > 3000 ? "bf" : n > 2700 && n < 2800 ? "mx" : n > 2200 && n < 2300 ? "sch" : n > 2100 && n < 2200 ? "ec" : n > 2000 && n < 2100 ? "sg" : n > 1900 && n < 2000 ? "ca" : n > 1800 && n < 1900 ? "gs" : n > 1700 && n < 1800 ? "ma" : n > 1500 ? "gk" : n > 1400 ? "po" : n > 1300 ? "kh" : n > 1200 ? "mo" : n > 1100 ? "md" : n > 1000 ? "ah" : n > 800 ? "cs" : n > 700 ? "en" : n > 600 ? "kn" : n > 500 ? "pr" : n > 400 ? "sc" : n > 300 ? "up" : n > 200 ? "lr" : n > 100 ? "in" : "ka"; }
  function isIn(n) { return bookOf(n) === "in"; }
  function dn(n) { return n > 2700 && n < 2800 ? n - 2700 : n > 2200 && n < 2300 ? n - 2200 : n > 2100 && n < 2200 ? n - 2100 : n > 2000 && n < 2100 ? n - 2000 : n > 1900 && n < 2000 ? n - 1900 : n > 1800 && n < 1900 ? (n - 1800) % 30 : n > 1700 && n < 1800 ? n - 1700 : n > 1500 && n < 3000 ? n - 1500 : n % 100; }
  var PL = ["", "ಎ", "ಬಿ", "ಸಿ", "ಡಿ"];
  var UWD = { lr: "ಭಾಗ", up: "ಪತ್ರಿಕೆ" }, GEN = { "ಅಧ್ಯಾಯ": "ಅಧ್ಯಾಯದ", "ಭಾಗ": "ಭಾಗದ", "ಪತ್ರಿಕೆ": "ಪತ್ರಿಕೆಯ" };
  function UB(bk) { return UWD[bk] || "ಅಧ್ಯಾಯ"; }                          // unit word of a book
  function U(n) { return UB(bookOf(n)); }                                   // unit word: chapter / part / paper
  function num(n) { var b = bookOf(n); return n === 2799 ? "★" : b === "lr" ? PL[dn(n)] : b === "gs" ? "PCB".charAt(Math.floor((n - 1800) / 30)) + dn(n) : b === "up" ? String(2000 + dn(n)) : String(dn(n)); }
  function lbl(n) { return n > 3000 ? (n > 4800 ? "Women Supervisor · " : n > 4500 ? "GPSTR · " : n > 4300 ? "FDA · SDA · " : n > 4100 ? "GPSTR · " : n > 4000 ? "JE Civil · " : n > 3900 ? "AO/AAO · " : n > 3700 ? "GPSTR · " : n > 3600 ? "IEO · " : "ಬೀಟ್ ಫಾರೆಸ್ಟರ್ · ") + (LN && LN.seriesNames[n] || [n])[0] : bookOf(n) === "up" ? "UPSC " + num(n) : { ka: "", "in": "ಭಾರತ · ", lr: "ಭೂ ಸುಧಾರಣೆ · ", sc: "ವಿಜ್ಞಾನ · ", pr: "ಪಂಚಾಯತ್ ರಾಜ್ · ", ah: "ಪ್ರಾಚೀನ ಭಾರತ · ", md: "ಮಧ್ಯಕಾಲೀನ ಭಾರತ · ", mo: "ಆಧುನಿಕ ಭಾರತ · ", kh: "ಕರ್ನಾಟಕ ಇತಿಹಾಸ · ", po: "ರಾಜ್ಯವ್ಯವಸ್ಥೆ · ", gk: "ಸಾಮಾನ್ಯ ಜ್ಞಾನ · ", ma: "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · ", mx: "CDS / CSAT · ", gs: "ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ · ", ca: "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ 2026 · ", sg: "Static GK · ", ec: "ಆರ್ಥಿಕತೆ · ", sch: "ಯೋಜನೆಗಳು · ", kn: "ಕನ್ನಡ · ", en: "English · ", cs: "ಕಂಪ್ಯೂಟರ್ · " }[bookOf(n)] + (n === 531 ? "ಪ್ರಶ್ನೆ ಬ್ಯಾಂಕ್" : n === 2799 ? "ಮಿಶ್ರ ಅಭ್ಯಾಸ" : n > 2028 && n < 2032 ? "ಅಣಕು ಪರೀಕ್ಷೆ " + (n - 2028) : U(n) + " " + num(n)); }
  function home(n) { var b = bookOf(n); return b === "ka" ? "#" : "#" + b; }
  function ecEn(n) { var lp = window.LOOP && LOOP.get(), b = bookOf(n); return (b === "ec" || b === "sch") && !!BOOK[n] && (!!window.I18N_EN || !!(lp && lp.en && bookOf(+lp.ch) === b)); }   // Economy, Schemes: open the English chapter
  function pdf(n) {
    if (ecEn(n)) return BOOK[n].file.replace(/\/book-(ec|sch)\//, "/book-$1-en/");
    if (bookOf(n) === "up") return "/pyq/#ex=" + encodeURIComponent("UPSC CSE Prelims") + "&yr=" + num(n);
    var lp = window.LOOP && LOOP.get();
    if (lp && lp.en && bookOf(n) === "ah" && bookOf(+lp.ch) === "ah" && BOOK[n]) return BOOK[n].file.replace("/book-ah/", "/book-ah-en/");      // reading the English edition: stay in it
    if (bookOf(n) === "lr" || bookOf(n) === "sc" || bookOf(n) === "pr" || n > 600) return (BOOK[n] || {}).file || "/library/";
    var d = dn(n); return (isIn(n) ? "/assets/book-india/ch" : "/assets/book/ch") + (d < 10 ? "0" : "") + d + ".pdf";
  }
  var BK = {
    ka: { name: "ಕರ್ನಾಟಕ ಭೂಗೋಳ", mix: "mix", src: "ದಕ್ಷ “ಕರ್ನಾಟಕದ ಭೂಗೋಳಶಾಸ್ತ್ರ – ನಕ್ಷೆಗಳ ಮೂಲಕ” ಪುಸ್ತಕದಿಂದ, ಜೊತೆಗೆ ಪ್ರತಿ ಅಧ್ಯಾಯಕ್ಕೆ ಸಂಬಂಧಿಸಿದ KAS (2014–2026), UPSC ಪ್ರಿಲಿಮ್ಸ್, KPSC FDA ಮತ್ತು KEA PSI ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (PYQ)." },
    "in": { name: "ಭಾರತದ ಭೂಗೋಳ", mix: "mix-in", src: "ದಕ್ಷ “ಭಾರತದ ಭೂಗೋಳ – ನಕ್ಷೆ ಆಧಾರಿತ ಕೈಪಿಡಿ (ಭಾಗ 1)” ಪುಸ್ತಕದಿಂದ, ಜೊತೆಗೆ ಪ್ರತಿ ಅಧ್ಯಾಯಕ್ಕೆ ಸಂಬಂಧಿಸಿದ UPSC ಪ್ರಿಲಿಮ್ಸ್ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (PYQ)." },
    sc: { name: "ವಿಜ್ಞಾನ-ತಂತ್ರಜ್ಞಾನ", mix: "mix-sc", src: "ದಕ್ಷ “ವಿಜ್ಞಾನ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ” ದ್ವಿಭಾಷಾ ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಅಭ್ಯಾಸ MCQಗಳು (ವಿವರಣೆ ಸಹಿತ) ಮತ್ತು ಪುಸ್ತಕದಲ್ಲಿರುವ ಆ ಅಧ್ಯಾಯದ UPSC ಪ್ರಿಲಿಮ್ಸ್ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (PYQ). ಪ್ರತಿ ಪ್ರಶ್ನೆಯ English ಮೂಲ ಫೋಲ್ಡ್-ಔಟ್‌ನಲ್ಲಿ." },
    pr: { name: "ಪಂಚಾಯತ್ ರಾಜ್", mix: "mix-pr", src: "ದಕ್ಷ “ಕರ್ನಾಟಕ ಪಂಚಾಯತ್ ರಾಜ್, ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಮತ್ತು ಸಹಕಾರ ಚಳವಳಿ” ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಅಭ್ಯಾಸ MCQಗಳು, ಆ ಅಧ್ಯಾಯದ ನೈಜ KPSC/KEA ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (ವಿವರಣೆ ಮತ್ತು English ಮೂಲ ಸಹಿತ) ಹಾಗೂ ಕೊನೆಯಲ್ಲಿ 100 ಪ್ರಶ್ನೆಗಳ ಪ್ರಶ್ನೆ ಬ್ಯಾಂಕ್." },
    mx: { name: "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · CDS / CSAT ಉನ್ನತ ಹಂತ", mix: "mix-mx", src: "UPSC CDS ಗಣಿತ (2016–2026) ಮತ್ತು CSAT (2016–2023) ಪತ್ರಿಕೆಗಳಿಂದ – ದಕ್ಷ “ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ” ಪುಸ್ತಕದಲ್ಲಿ ಇಲ್ಲದ ಹೆಚ್ಚುವರಿ ಪ್ರಶ್ನೆಗಳು, ಸರಿಯಾದ ಉತ್ತರ ಮತ್ತು ಹಂತ ಹಂತದ ಪರಿಹಾರದೊಂದಿಗೆ. ದೊಡ್ಡ ಅಧ್ಯಾಯಗಳು ಸುಮಾರು 25 ಪ್ರಶ್ನೆಗಳ ಸೆಟ್‌ಗಳಲ್ಲಿವೆ." },
    ma: { name: "ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ", mix: "mix-ma", src: "ದಕ್ಷ “ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ” ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಎಲ್ಲ ಪ್ರಶ್ನೆಗಳು: ನೈಜ KEA, KPSC, ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಮತ್ತು UPSC ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು, ಸರಿಯಾದ ಉತ್ತರ ಮತ್ತು ಹಂತ ಹಂತದ ಪರಿಹಾರದೊಂದಿಗೆ." },
    gk: { name: "ಸಾಮಾನ್ಯ ಜ್ಞಾನ", mix: "mix-gk", src: "ದಕ್ಷ “ಸಾಮಾನ್ಯ ಜ್ಞಾನ” ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಎಲ್ಲ ಪ್ರಶ್ನೆಗಳು: ನೈಜ KEA, KPSC, ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಮತ್ತು UPSC ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು ಹಾಗೂ ದಕ್ಷ ಮಾದರಿ ಪ್ರಶ್ನೆಗಳು, ಸರಿಯಾದ ಉತ್ತರ ಮತ್ತು ವಿವರಣೆಯೊಂದಿಗೆ; ಕೊನೆಯಲ್ಲಿ 100 ಪ್ರಶ್ನೆಗಳ 3 ಅಭ್ಯಾಸ ಪರೀಕ್ಷೆಗಳು." },
    sch: { name: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ", mix: "mix-sch", src: "ದಕ್ಷ “ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ” ಪುಸ್ತಕದಿಂದ – 36 ಅಧ್ಯಾಯಗಳು, 397 ಪ್ರಶ್ನೆಗಳು: 184 ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (UPSC, KPSC, KEA, ಪೊಲೀಸ್) ಮತ್ತು 213 ಪರೀಕ್ಷಾ ಮಟ್ಟದ ಮಾದರಿ ಪ್ರಶ್ನೆಗಳು, ವಿವರಣೆಯೊಂದಿಗೆ. ಪ್ರಶ್ನೆಗಳು ಕನ್ನಡ ಮತ್ತು English ಎರಡರಲ್ಲೂ ಇವೆ." },
    ec: { name: "ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕದ ಆರ್ಥಿಕತೆ", mix: "mix-ec", src: "ದಕ್ಷ “ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕದ ಆರ್ಥಿಕತೆ” ಪುಸ್ತಕದಿಂದ – 44 ಅಧ್ಯಾಯಗಳು, 1,325 ಪ್ರಶ್ನೆಗಳು: 871 ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (UPSC, KPSC, KEA, ಪೊಲೀಸ್) ಮತ್ತು 454 ಪರೀಕ್ಷಾ ಮಟ್ಟದ ಮಾದರಿ ಪ್ರಶ್ನೆಗಳು, ವಿವರಣೆಯೊಂದಿಗೆ. ಪ್ರಶ್ನೆಗಳು ಕನ್ನಡ ಮತ್ತು English ಎರಡರಲ್ಲೂ ಇವೆ." },
    sg: { name: "ದಕ್ಷ ಸ್ಥಿರ ಸಾಮಾನ್ಯ ಜ್ಞಾನ", mix: "mix-sg", src: "ದಕ್ಷ “ಸ್ಥಿರ ಸಾಮಾನ್ಯ ಜ್ಞಾನ (Static GK)” ಪುಸ್ತಕದಿಂದ – 28 ಅಧ್ಯಾಯಗಳ 1,534 ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು (KEA, KPSC, ಪೊಲೀಸ್, UPSC) ಮತ್ತು 100 ಪ್ರಶ್ನೆಗಳ 3 ಅಣಕು ಪರೀಕ್ಷೆಗಳು, ವಿವರಣೆ ಮತ್ತು ಪುಸ್ತಕದ ವಿಭಾಗದ ಸಂಖ್ಯೆಯೊಂದಿಗೆ. ಪ್ರಶ್ನೆಗಳು ಕನ್ನಡ ಮತ್ತು English ಎರಡರಲ್ಲೂ ಇವೆ." },
    ca: { name: "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ 2026", mix: "mix-ca", src: "ದಕ್ಷ “ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ 2026” ಪುಸ್ತಕದಿಂದ – ಪುಸ್ತಕದ ಎಲ್ಲ 400 ಮಾದರಿ ಪ್ರಶ್ನೆಗಳು, ವಿವರಣೆ ಮತ್ತು ಪುಸ್ತಕದ ಪುಟ ಸಂಖ್ಯೆಯೊಂದಿಗೆ: ಹೇಳಿಕೆಗಳು, ಜೋಡಿಗಳು, ಪ್ರತಿಪಾದನೆ–ಕಾರಣ, ಕಾಲಾನುಕ್ರಮ ಮತ್ತು 13 ನಕ್ಷೆಗಳ ಪ್ರಶ್ನೆಗಳು. ಪ್ರಶ್ನೆಗಳು ಕನ್ನಡ ಮತ್ತು English ಎರಡರಲ್ಲೂ ಇವೆ." },
    gs: { name: "ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ PYQ", mix: "mix-gs", src: "ದಕ್ಷ “General Science & Technology – PYQ Analysis” (ಕನ್ನಡ ಮತ್ತು English, 3 ಸಂಪುಟ) ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಎಲ್ಲ ಪ್ರಶ್ನೆಗಳು: ನೈಜ KEA, KPSC, KAS, UPSC (CSE, CDS, NDA, CAPF, EPFO) ಮತ್ತು ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು ಹಾಗೂ ದಕ್ಷ ಮಾದರಿ ಪ್ರಶ್ನೆಗಳು, ಸರಿಯಾದ ಉತ್ತರ ಮತ್ತು ವಿವರಣೆಯೊಂದಿಗೆ. ಪ್ರಶ್ನೆಗಳು ಕನ್ನಡ ಮತ್ತು English ಎರಡರಲ್ಲೂ ಇವೆ." },
    po: { name: "ಭಾರತದ ರಾಜ್ಯವ್ಯವಸ್ಥೆ", mix: "mix-po", src: "ದಕ್ಷ “ಭಾರತದ ರಾಜ್ಯವ್ಯವಸ್ಥೆ” ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ನೈಜ UPSC (CSE, CDS, NDA, CAPF), KPSC, KEA ಮತ್ತು ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು, ಸರಿಯಾದ ಉತ್ತರ ಮತ್ತು ದಕ್ಷ ವಿವರಣೆಯೊಂದಿಗೆ; ಕಡಿಮೆ PYQ ಇರುವ ಅಧ್ಯಾಯಗಳಲ್ಲಿ ಪುಸ್ತಕದ ಅಭ್ಯಾಸ MCQಗಳೂ ಇವೆ." },
    kh: { name: "ಕರ್ನಾಟಕ ಇತಿಹಾಸ", mix: "mix-kh", src: "ದಕ್ಷ “ಕರ್ನಾಟಕದ ಇತಿಹಾಸ” ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಅಭ್ಯಾಸ MCQಗಳು (ಉತ್ತರ ಮತ್ತು ವಿವರಣೆ ಸಹಿತ) ಹಾಗೂ ಆ ಅಧ್ಯಾಯದ ನೈಜ UPSC, KPSC, KEA ಮತ್ತು ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು, ದಕ್ಷ ವಿವರಣೆಯೊಂದಿಗೆ." },
    mo: { name: "ಆಧುನಿಕ ಭಾರತ", mix: "mix-mo", src: "ದಕ್ಷ “ಆಧುನಿಕ ಭಾರತದ ಇತಿಹಾಸ” (NCERT ಆಧಾರಿತ) ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಅಭ್ಯಾಸ MCQಗಳು (ಉತ್ತರ ಮತ್ತು ಪುಸ್ತಕದ ವಿಭಾಗ ಸೂಚಿ ಸಹಿತ) ಹಾಗೂ ಆ ಅಧ್ಯಾಯದ ನೈಜ UPSC, KPSC, KEA ಮತ್ತು ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು, ದಕ್ಷ ವಿವರಣೆಯೊಂದಿಗೆ." },
    md: { name: "ಮಧ್ಯಕಾಲೀನ ಭಾರತ", mix: "mix-md", src: "ದಕ್ಷ “ಮಧ್ಯಕಾಲೀನ ಭಾರತದ ಇತಿಹಾಸ” (NCERT ಆಧಾರಿತ) ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಅಭ್ಯಾಸ MCQಗಳು (ಉತ್ತರ ಮತ್ತು ಪುಸ್ತಕದ ವಿಭಾಗ ಸೂಚಿ ಸಹಿತ) ಹಾಗೂ ಆ ಅಧ್ಯಾಯದ ನೈಜ UPSC, KPSC, KEA ಮತ್ತು ಇತರ ಆಯೋಗಗಳ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು, ದಕ್ಷ ವಿವರಣೆಯೊಂದಿಗೆ." },
    ah: { name: "ಪ್ರಾಚೀನ ಭಾರತ", mix: "mix-ah", src: "ದಕ್ಷ “ಪ್ರಾಚೀನ ಭಾರತದ ಇತಿಹಾಸ” (NCERT ಆಧಾರಿತ) ಪುಸ್ತಕದಿಂದ – ಪ್ರತಿ ಅಧ್ಯಾಯದ ಅಭ್ಯಾಸ MCQಗಳು (ಉತ್ತರ ಮತ್ತು ಪುಸ್ತಕದ ವಿಭಾಗ ಸೂಚಿ ಸಹಿತ) ಹಾಗೂ ಆ ಅಧ್ಯಾಯದ ನೈಜ UPSC, KPSC, KEA ಮತ್ತು ಇತರ ಆಯೋಗಗಳ ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆಗಳು, ದಕ್ಷ ವಿವರಣೆಯೊಂದಿಗೆ." },
    kn: { name: "ಸಾಮಾನ್ಯ ಕನ್ನಡ", mix: "mix-kn", src: "ದಕ್ಷ “ಸಾಮಾನ್ಯ ಕನ್ನಡ – PYQ ಬ್ಯಾಂಕ್” ಪುಸ್ತಕದಿಂದ: KPSC ಮತ್ತು KEA Group-C, FDA, SDA, VAO, CTI ಸಂವಹನ ಪತ್ರಿಕೆಗಳ (Paper-2) ನೈಜ ಪ್ರಶ್ನೆಗಳು, ವಿವರಣೆ ಸಹಿತ. ದೊಡ್ಡ ಅಧ್ಯಾಯಗಳು ಸುಮಾರು 25 ಪ್ರಶ್ನೆಗಳ ಸೆಟ್‌ಗಳಲ್ಲಿವೆ." },
    en: { name: "ಸಾಮಾನ್ಯ ಇಂಗ್ಲಿಷ್", mix: "mix-en", src: "ದಕ್ಷ “General English – PYQ Bank” ಪುಸ್ತಕದಿಂದ: KPSC ಮತ್ತು KEA Group-C, FDA, SDA, VAO, CTI ಸಂವಹನ ಪತ್ರಿಕೆಗಳ (Paper-2) ನೈಜ ಪ್ರಶ್ನೆಗಳು, ವಿವರಣೆ ಸಹಿತ. ದೊಡ್ಡ ಅಧ್ಯಾಯಗಳು ಸುಮಾರು 25 ಪ್ರಶ್ನೆಗಳ ಸೆಟ್‌ಗಳಲ್ಲಿವೆ." },
    cs: { name: "ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ", mix: "mix-cs", src: "ದಕ್ಷ “ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ – PYQ ಬ್ಯಾಂಕ್” ಪುಸ್ತಕದಿಂದ: KPSC ಮತ್ತು KEA Group-C, SDA, VAO, CTI ಸಂವಹನ ಪತ್ರಿಕೆಗಳ (Paper-2) ನೈಜ ಪ್ರಶ್ನೆಗಳು, ವಿವರಣೆ ಮತ್ತು English ಪ್ರಶ್ನೆ ಸಹಿತ. ದೊಡ್ಡ ಅಧ್ಯಾಯಗಳು ಸುಮಾರು 25 ಪ್ರಶ್ನೆಗಳ ಸೆಟ್‌ಗಳಲ್ಲಿವೆ." },
    lr: { name: "ಭೂ ಸುಧಾರಣೆ", mix: "mix-lr", src: "ದಕ್ಷ “ಭೂ ಸುಧಾರಣೆಗಳು – ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ” ಪುಸ್ತಕದ ಪ್ರಶ್ನೆ ಬ್ಯಾಂಕ್‌ನಿಂದ (ಮಾದರಿ ಪ್ರಶ್ನೆಗಳು, ವಿವರಣೆ ಸಹಿತ). ಪ್ರತಿ ಭಾಗದ ಟೆಸ್ಟ್ ಆ ಭಾಗದ ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳನ್ನು ಒಳಗೊಳ್ಳುತ್ತದೆ." },
    up: { name: "UPSC ಪ್ರಿಲಿಮ್ಸ್", mix: "mix-up", src: "UPSC ನಾಗರಿಕ ಸೇವಾ ಪ್ರಾಥಮಿಕ ಪರೀಕ್ಷೆಯ ಸಾಮಾನ್ಯ ಅಧ್ಯಯನ ಪತ್ರಿಕೆ I ರ ಮೂಲ ಪ್ರಶ್ನೆಗಳು (ಇಂಗ್ಲಿಷ್ ಮೂಲ ಸಹಿತ), ಕನ್ನಡ ಅನುವಾದ ಮತ್ತು ದಕ್ಷ ವಿವರಣೆಯೊಂದಿಗೆ." }
  };
  var MIXB = { mix: "ka", "mix-in": "in", "mix-sc": "sc", "mix-pr": "pr", "mix-ah": "ah", "mix-md": "md", "mix-mo": "mo", "mix-kh": "kh", "mix-po": "po", "mix-gk": "gk", "mix-ma": "ma", "mix-mx": "mx", "mix-gs": "gs", "mix-ca": "ca", "mix-sg": "sg", "mix-ec": "ec", "mix-sch": "sch", "mix-kn": "kn", "mix-en": "en", "mix-cs": "cs", "mix-lr": "lr", "mix-up": "up" };
  function ofBook(bk) { return T.filter(function (t) { return bookOf(t.ch) === bk; }); }
  function chap(n) { return T.find(function (x) { return x.ch === n; }); }
  function pyq(q) { return q.pyq ? [q.pyq].concat(q.rep || []).map(function (p) { return ' <span class="tag pyq">PYQ · ' + esc(p) + "</span>"; }).join("") : ""; }
  var CM = window.COMM, ok = window.LEARN.ok, rich = window.LEARN.rich;
  function cnt(t) { return t.n || t.qs.length; }                            // chapters know their size before the questions load (tests-idx.js, tests-comm.js)
  function nset(t) { return t.cut ? t.cut.length : 1; }
  /* one set of a long chapter as a test of its own: id ch-607-3, same chapter number */
  function setOf(t, k) { return { ch: t.ch, title: t.title, en: t.en, set: k, qs: t.qs.slice(t.cut[k - 1], t.cut[k]) }; }
  function tOf(n, k) { var t = chap(n); return !t || (k && (nset(t) < 2 || k > nset(t))) ? null : k ? setOf(t, k) : t; }
  function key(t) { return t.ch + (t.set ? "-" + t.set : ""); }
  function setLbl(t) { return t.set ? " · ಸೆಟ್ " + t.set : ""; }
  /* chapter line = its sets together: average of the sets written so far */
  function rollUp(ch) {
    var t = chap(ch), L = get("daksha-last"), B = get("daksha-best"), n = 0, p = 0, b = 0, w = 0;
    for (var k = 1; k <= nset(t); k++) { var l = L["ch-" + ch + "-" + k]; if (l) { n++; p += l.pct; w += l.w || 0; b += B["ch-" + ch + "-" + k] || 0; } }
    mark("daksha-last", "ch-" + ch, { pct: Math.round(p / n), at: Date.now(), w: w, sets: n }); mark("daksha-best", "ch-" + ch, Math.round(b / n));
  }
  function srcOf(q) { return q.pyq ? q.pyq.replace(/\s*\(.*\)$/, "").replace(/\s+\d{4}.*$/, "").replace(/\s+(Dec|Re-exam).*$/i, "").trim() : "ದಕ್ಷ ಪುಸ್ತಕ"; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  /* question text + (for PYQs) the original English question in a fold-out */
  function qhead(q, shut) {
    var h = LEARN.passage(q, shut) + "<h2" + (q.q.length > 160 ? ' class="long"' : "") + ">" + rich(q, q.q) + "</h2>" +
      (q.img && /^\/assets\/(maps|gs-fig)\//.test(q.img) ? '<button type="button" class="qimg" data-zoom="' + esc(q.img) + '" aria-label="' + (/gs-fig/.test(q.img) ? "ಚಿತ್ರ" : "ನಕ್ಷೆ") + ' ದೊಡ್ಡದಾಗಿ ನೋಡಿ"><img src="' + esc(q.img) + '" alt="' + (/gs-fig/.test(q.img) ? "ಪ್ರಶ್ನೆಯ ಚಿತ್ರ" : "ಅಭ್ಯಾಸ ನಕ್ಷೆ") + '" loading="lazy"></button>' : "");
    return h + LEARN.other(q);
  }
  function explain(q) {
    return (q.x ? '<div class="expl"><b>ವಿವರಣೆ:</b> ' + rich(q, q.x) + "</div>" : "") +
      (q.x_kn && q.x_kn !== q.x ? '<details class="en-q" data-noi18n><summary>ಕನ್ನಡದಲ್ಲಿ · In Kannada</summary><p>' + rich(q.h ? q : null, q.x_kn) + "</p></details>" : "") + (q.note ? '<div class="kn-note">ℹ️ ' + esc(q.note) + "</div>" : "");
  }
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }

  /* ---------- routing ---------- */
  /* questions this address needs: jobs for banks.js (a chapter, a subject or a Paper-2 book); the lists need none */
  function need(h) {
    var m, L = [];
    if ((m = h.match(/^(?:ch|rev|srs)-(\d+)/))) { if (+m[1] < 3000) L.push(+m[1]); }
    else if (MIXB[h]) L.push(MIXB[h]);
    else if (h === "daily") L.push("ka", "in");
    else if (h === "resume") { m = LN.inprog(); if (m && m.qs) L = [+m.ch || 0].concat(m.qs.filter(function (q) { return q.h; }).map(function (q) { return +q.ch || 0; })); }
    else if (/^pyq(\?|$)/.test(h)) {
      m = new URLSearchParams(h.slice(4)); var sec = m.get("bk") || CM.secOf(+m.get("ch"));
      L = sec ? [sec] : m.get("ch") ? [+m.get("ch")] : BANKS.pyqChs(m.get("ex"), m.get("yr"));
    }
    else if (h === "srs" || h === "bm") {
      var R = LN.revision(), B = LN.get("daksha-bm");
      (h === "bm" ? Object.keys(B).map(function (id) { return { id: id, ch: B[id].ch }; }) : R.overdue.concat(R.due)).forEach(function (x) { var b = x.id.split("-")[0]; L.push(CM.secs.indexOf(b) >= 0 ? b : +x.ch || 0); });
    }
    return BANKS.want(L);
  }
  /* Beat Forester series questions (ids bf…) for Smart Revision and saved questions: fetched from the series files */
  var SQ = {};
  function needSeries(h) {
    if (!LN || !/^(srs(-\d+)?|bm)$/.test(h)) return [];
    var R = LN.revision();
    return (h === "bm" ? Object.keys(LN.get("daksha-bm")) : R.overdue.concat(R.due, h === "srs" ? [] : R.later).map(function (x) { return x.id; })).filter(function (id) { return /^(bf|ie|ih|ga|gb|gk|gc|ge|ao|je|fa|fb|ws)\d/.test(id) && !(id in SQ); });
  }
  var turn = 0;
  function route() {
    stopTick();
    var h = location.hash.replace("#", ""), m, my = ++turn, nd = need(h), sq = needSeries(h);
    if (/^(ch|rev)-[34]\d{3}$/.test(h)) { location.replace(DUI.to("/series/#") + (+h.slice(-4) > 4800 ? "kea-women-supervisor" : +h.slice(-4) > 4500 ? "gpstr-eng" : +h.slice(-4) > 4400 ? "kea-fda-sda-2" : +h.slice(-4) > 4300 ? "kea-fda-sda-1" : +h.slice(-4) > 4200 ? "gpstr-cst" : +h.slice(-4) > 4100 ? "gpstr-kannada" : +h.slice(-4) > 4000 ? "kea-je-civil" : +h.slice(-4) > 3900 ? "kea-aao" : +h.slice(-4) > 3800 ? "gpstr-2" : +h.slice(-4) > 3700 ? "gpstr-1" : +h.slice(-4) > 3600 ? "kea-ieo" : "kea-beat-forester")); return; }      // topics of the test series have no chapter test
    if (nd.length || sq.length) {
      cur = null; title.textContent = nd.length ? BK[BANKS.of(nd[0])].name : "ಟೆಸ್ಟ್ ಸರಣಿ"; sub.textContent = "ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ…";
      app.innerHTML = '<div class="skel" style="height:260px"></div>';
      Promise.all(nd.map(BANKS.load).concat(sq.length ? LN.seriesQs(sq).then(function (Q) { sq.forEach(function (id) { SQ[id] = Q[id] || null; }); }) : [])).then(function () { if (my === turn) route(); }, function () {
        if (my !== turn) return;
        sub.textContent = "";
        app.innerHTML = '<div class="player"><div class="empty">ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.<br><small>The questions did not load.</small><br><br><button type="button" class="btn btn-navy" id="again">↻ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ</button></div></div>';
        document.getElementById("again").onclick = route;
      });
      return;
    }
    if (h === "resume") return resume();
    if (h === "bm") return MQP.then(startBm);
    if ((m = h.match(/^mapq(?:-(ka|in)-(\d+))?$/))) { var mm = m; return MQP.then(function () { startMap(mm[1], +mm[2]); }); }
    if (/^srs(-\d+)?$/.test(h)) return MQP.then(function () { startSrs(h); });
    if (h === "daily" && window.DAILY) return startDaily();
    if (MIXB[h]) return start(h);
    if (h === "hist") return list("md");     // the printed Medieval India book links every page to /tests#hist
    if (h === "in" || h === "sc" || h === "pr" || h === "ah" || h === "md" || h === "mo" || h === "kh" || h === "po" || h === "gk" || h === "ma" || h === "gs" || h === "ca" || h === "sg" || h === "ec" || h === "sch" || h === "lr" || h === "up" || (CM && CM.secs.indexOf(h) >= 0)) return list(h);
    if (/^pyq(\?|$)/.test(h)) return startPyq(h.split("?")[1] || "");
    if ((m = h.match(/^t-([\w-]+)$/))) { var x = XT.find(function (t) { return t.id === m[1]; }); if (x) return start("t-" + x.id, x); }
    if ((m = h.match(/^(ch|rev)-(\d+)(?:-(\d+))?$/)) && chap(+m[2])) {
      var t = tOf(+m[2], +m[3]) || chap(+m[2]);
      return !t.set && nset(t) > 1 ? sets(t) : m[1] === "ch" ? start("ch-" + key(t), t) : revise(t);
    }
    list("ka");
  }

  /* ---------- sets of a long chapter (#ch-607) ---------- */
  function sets(t) {
    cur = null;
    title.textContent = lbl(t.ch); sub.textContent = t.title + (t.en && t.en !== t.title ? " · " + t.en : "");
    document.title = title.textContent + " · " + t.title + " – Daksha Civils Prep";
    var N = nset(t), done = 0, seen = false, cells = "";
    for (var k = 1; k <= N; k++) {
      var id = "ch-" + t.ch + "-" + k, l = lastOf(id), b = bestOf(id), v = revOf(t.ch + "-" + k), n = setOf(t, k).qs.length, nx = !l && !seen;
      if (l) done++; if (nx) seen = true;
      cells += '<div class="set' + (l ? " ok" : "") + (nx ? " nx" : "") + '"><div><b>ಸೆಟ್ ' + k + "</b><small>" + n + " ಪ್ರಶ್ನೆ" + (l ? " · ಕೊನೆಯ ಅಂಕ " + l.pct + "% · ಉತ್ತಮ " + b + "%" : "") + "</small></div>" +
        '<div class="row">' + (l ? '<a class="btn btn-line btn-sm" href="#rev-' + t.ch + "-" + k + '">' + (v ? "✓ " : "") + "ಪುನರಾವರ್ತನೆ · " + l.w + " ತಪ್ಪು</a>" : "") +
        '<a class="btn btn-sm ' + (nx ? "btn-gold" : "btn-line") + '" href="#' + id + '">' + (l ? "ಮತ್ತೆ ಟೆಸ್ಟ್" : "ಟೆಸ್ಟ್ →") + "</a></div></div>";
    }
    var c = lastOf("ch-" + t.ch);
    app.innerHTML = '<div class="player"><div class="rev-sum"><div><b>' + cnt(t) + " ಪ್ರಶ್ನೆ · " + N + " ಸೆಟ್</b><span>" +
      (done ? done + " / " + N + " ಸೆಟ್ ಬರೆದಿದ್ದೀರಿ" + (c ? " · ಸರಾಸರಿ " + c.pct + "%" : "") : "ಪ್ರತಿ ಸೆಟ್ ಒಂದು ಟೆಸ್ಟ್. ಯಾವುದರಿಂದಲಾದರೂ ಆರಂಭಿಸಿ.") + '</span></div><div class="row"><a class="btn btn-line" id="rd" href="' + pdf(t.ch) + '" target="_blank" rel="noopener">ಅಧ್ಯಾಯ ಓದಿ</a></div></div>' +
      '<div class="sets">' + cells + '</div><div class="p-nav"><a class="btn btn-line" href="' + home(t.ch) + '">← ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳು</a><a class="btn btn-line" href="/pyq/#bk=' + t.sec + "&ch=" + t.ch + '">ಉತ್ತರ ಸಹಿತ ನೋಡಿ →</a></div></div>';
    document.getElementById("rd").addEventListener("click", function () { opened(t.ch); });
  }

  /* ---------- chapter list ---------- */
  function list(bk) {
    cur = null;
    var B = BK[bk], TT = ofBook(bk);
    title.textContent = "ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ";
    sub.textContent = "ಓದಿ → ಟೆಸ್ಟ್ ಬರೆಯಿರಿ → ತಪ್ಪುಗಳನ್ನು ಪುನರಾವರ್ತಿಸಿ. ಲಾಗಿನ್ ಬೇಡ.";
    document.title = (bk === "ka" ? "ಉಚಿತ ಟೆಸ್ಟ್ ಸರಣಿ" : B.name + " ಟೆಸ್ಟ್ ಸರಣಿ") + " – Daksha Civils Prep";
    var UW = UB(bk), isUp = bk === "up";
    var done = TT.filter(function (t) { return revOf(t.ch); }).length;
    var total = TT.reduce(function (s, t) { return s + cnt(t); }, 0);
    var npyq = TT.reduce(function (s, t) { return s + (t.sec ? t.n : t.np); }, 0);
    var bm = bestOf(B.mix), p = pref();

    var html = resumeCard() + seriesCard() + dailyCard() + '<div class="chips" role="tablist" aria-label="ಪುಸ್ತಕ ಆಯ್ಕೆ" style="margin-bottom:22px">' +
      ["ka", "in", "ca", "sc", "pr", "ah", "md", "mo", "kh", "po", "ec", "sch", "gk", "sg", "ma", "mx", "gs", "kn", "en", "cs", "lr", "up"].filter(function (k) { return ofBook(k).length; }).map(function (k) {
        var n = ofBook(k).length;
        return '<a class="chip' + (k === bk ? " on" : "") + '" role="tab" aria-selected="' + (k === bk) + '" href="' + (k === "ka" ? "#" : "#" + k) + '" style="text-decoration:none">' +
          BK[k].name + " · " + n + " " + UB(k) + "</a>";
      }).join("") + "</div>" +
      '<div class="steps-intro">' +
      (isUp ? '<div class="si"><b>①</b><span><b>ಓದಿ</b>ಆ ವರ್ಷದ ಪ್ರಶ್ನೆಗಳನ್ನು PYQ ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ಉತ್ತರ-ವಿವರಣೆ ಸಹಿತ ನೋಡಿ (ಅಥವಾ ನೇರವಾಗಿ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ)</span></div>' +
        '<div class="si"><b>②</b><span><b>ಟೆಸ್ಟ್</b>ಪೂರ್ಣ 100 ಪ್ರಶ್ನೆಗಳ ಪತ್ರಿಕೆ – 📝 ಪರೀಕ್ಷಾ ಮೋಡ್ ಮತ್ತು −⅓ ಋಣಾತ್ಮಕ ಅಂಕದೊಂದಿಗೆ ಬರೆಯಿರಿ</span></div>'
      : '<div class="si"><b>①</b><span><b>ಓದಿ</b>' + GEN[UW] + ' PDF ತೆರೆದು ಓದಿ</span></div>' +
        '<div class="si"><b>②</b><span><b>ಟೆಸ್ಟ್</b>ಅದೇ ' + GEN[UW] + ' MCQ ಬರೆಯಿರಿ</span></div>') +
      '<div class="si"><b>③</b><span><b>ಪುನರಾವರ್ತನೆ</b>ತಪ್ಪಾದ ಪ್ರಶ್ನೆಗಳನ್ನು ಸರಿ ಉತ್ತರದೊಂದಿಗೆ ಮತ್ತೆ ನೋಡಿ</span></div></div>' +
      '<div class="opts-bar"><b>ಟೆಸ್ಟ್ ಆಯ್ಕೆಗಳು:</b>' +
      '<label class="switch"><input type="checkbox" id="o-timer"' + (p.timer ? " checked" : "") + '> ⏱ ಟೈಮರ್ (ಪ್ರತಿ ಪ್ರಶ್ನೆಗೆ 1 ನಿಮಿಷ)</label>' +
      '<label class="switch"><input type="checkbox" id="o-inst"' + (p.instant ? " checked" : "") + '> ✓ ಅಭ್ಯಾಸ ಮೋಡ್ (ತಕ್ಷಣ ಉತ್ತರ ಮತ್ತು ವಿವರಣೆ)</label>' +
      '<label class="switch"><input type="checkbox" id="o-exam"' + (p.exam ? " checked" : "") + '> 📝 ಪರೀಕ್ಷಾ ಮೋಡ್ (ಟೈಮರ್, ಪರಿಶೀಲನೆಗೆ ಗುರುತು, ಉತ್ತರಗಳು ಕೊನೆಯಲ್ಲಿ)</label>' +
      '<span class="exam-opt" id="o-negw"' + (p.exam ? "" : " hidden") + '>ತಪ್ಪು ಉತ್ತರಕ್ಕೆ ಋಣಾತ್ಮಕ ಅಂಕ:<select class="sel" id="o-neg">' +
      NEG.map(function (o) { return '<option value="' + o[0] + '"' + (Math.abs(o[0] - p.neg) < 0.01 ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") +
      '</select><small class="muted">ನಿಮ್ಮ ಪರೀಕ್ಷೆಯ ಅಧಿಸೂಚನೆಯ ನಿಯಮದಂತೆ ಆಯ್ಕೆ ಮಾಡಿ</small></span></div>' +
      '<div class="prog"><div><b>ನಿಮ್ಮ ಪ್ರಗತಿ · ' + B.name + "</b> · " + done + " / " + TT.length + " " + UW + ' ಪೂರ್ಣ ·<a href="/progress/">ವಿವರ →</a></div><div class="bar"><i style="width:' + (100 * done / Math.max(1, TT.length)) + '%"></i></div></div>' +
      '<div class="chlist">';

    var lastPart = "";
    TT.forEach(function (t) {
      if (t.part && t.part !== lastPart) { lastPart = t.part; html += '<h3 class="ch-part" data-noi18n style="grid-column:1/-1;margin:18px 0 2px;font-size:1rem">' + esc(window.DUI && DUI.en && t.part_en || t.part) + "</h3>"; }
      var n = t.ch, id = "ch-" + n, r = readOf(n), l = lastOf(id), b = bestOf(id), v = revOf(n), bk = BOOK[n] || {};
      var part = l && nset(t) > 1 && l.sets < nset(t);      // some sets still to write
      var next = !r ? 1 : !l || part ? 2 : !v ? 3 : 0;
      var np = t.sec ? 0 : t.np;
      html += '<div class="chc' + (next === 0 ? " done" : "") + '">' +
        '<div class="chc-h"><span class="ch-n">' + (bookOf(n) === "lr" || bookOf(n) === "gs" || n === 2799 ? num(n) : (dn(n) < 10 ? "0" : "") + dn(n)) + "</span><div><h3>" + esc(t.title) + "</h3>" +
        (t.en ? '<span class="en">' + esc(t.en) + "</span>" : "") + "</div>" +
        (b != null ? '<span class="best">ಉತ್ತಮ ' + b + "%</span>" : "") + "</div>" +
        '<div class="stp">' +
        '<a class="st' + (r ? " ok" : "") + (next === 1 ? " nx" : "") + '" href="' + pdf(n) + '" target="_blank" rel="noopener" data-read="' + n + '">' +
        "<i>" + (r ? "✓" : "①") + "</i><span>ಓದಿ<small>" + (bk.pages ? bk.pages + " ಪುಟ · " + bk.mb + " MB" : isUp ? "PYQ ಬ್ಯಾಂಕ್" : "PDF") + "</small></span></a>" +
        '<a class="st' + (l && !part ? " ok" : "") + (next === 2 ? " nx" : "") + '" href="#' + id + '" data-test="' + n + '">' +
        "<i>" + (l && !part ? "✓" : "②") + "</i><span>ಟೆಸ್ಟ್<small>" + (part ? l.sets + "/" + nset(t) + " ಸೆಟ್ · " + l.pct + "%" : l ? (nset(t) > 1 ? "ಸರಾಸರಿ " : "ಕೊನೆಯ ಅಂಕ ") + l.pct + "%" : cnt(t) + " ಪ್ರಶ್ನೆ" + (nset(t) > 1 ? " · " + nset(t) + " ಸೆಟ್" : "") + (np ? " · " + np + " PYQ" : "")) + "</small></span></a>" +
        (l ? '<a class="st' + (v ? " ok" : "") + (next === 3 ? " nx" : "") + '" href="#rev-' + n + '">'
           : '<span class="st off" title="ಮೊದಲು ಟೆಸ್ಟ್ ಬರೆಯಿರಿ">') +
        "<i>" + (v ? "✓" : "③") + "</i><span>ಪುನರಾವರ್ತನೆ<small>" + (l ? wrongCount(t, l) + " ತಪ್ಪು" : "ಟೆಸ್ಟ್ ನಂತರ") + "</small></span>" + (l ? "</a>" : "</span>") +
        "</div></div>";
    });

    html += "</div>";
    if (XT.length) {
      html += '<h2 style="margin-top:40px">ಹೆಚ್ಚುವರಿ ಟೆಸ್ಟ್‌ಗಳು</h2><div class="chlist">' + XT.map(function (x) {
        var b = bestOf("t-" + x.id);
        return '<a class="chc" href="#t-' + esc(x.id) + '" style="text-decoration:none;color:inherit"><div class="chc-h"><span class="ch-n">✎</span><div><h3>' + esc(x.title) + "</h3>" +
          (x.en ? '<span class="en">' + esc(x.en) + "</span>" : "") + '<span class="en"> · ' + x.qs.length + " ಪ್ರಶ್ನೆ</span></div>" + (b != null ? '<span class="best">ಉತ್ತಮ ' + b + "%</span>" : "") + "</div></a>";
      }).join("") + "</div>";
    }
    html += '<button class="t-card mix" style="margin-top:28px;width:100%"><span class="n">FINAL MOCK · ' + B.name + "</span><h3>ಮಿಶ್ರ ಮಾಕ್ ಟೆಸ್ಟ್ – " + MIX + " ಪ್ರಶ್ನೆಗಳು</h3>" +
      '<span class="en">' + (isUp ? "All UPSC papers here · new random set each time" : "All chapters of this book · new random set each time · take it after finishing the book") + "</span>" +
      '<div class="foot"><span>' + total + " ಪ್ರಶ್ನೆಗಳ ಬ್ಯಾಂಕ್ · " + npyq + " PYQ</span>" + (bm != null ? '<span class="best">ಉತ್ತಮ ' + bm + "%</span>" : "") + "</div></button>" +
      '<p class="note">ಪ್ರಶ್ನೆಗಳು ' + B.src + ' <a href="/pyq/">PYQ ಬ್ಯಾಂಕ್ ನೋಡಿ →</a> ನಿಮ್ಮ ಪ್ರಗತಿ ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ.</p>';
    app.innerHTML = html;

    var dp = document.getElementById("drop-inprog");
    if (dp) dp.onclick = function () { if (confirm("ಅಪೂರ್ಣ ಟೆಸ್ಟ್ ಅಳಿಸಬೇಕೇ? · Discard the unfinished test?")) { LN.inprog(null); list(bk); } };
    document.getElementById("o-timer").onchange = function () { var o = get("daksha-pref"); o.timer = this.checked; put("daksha-pref", o); };
    document.getElementById("o-inst").onchange = function () { var o = get("daksha-pref"); o.instant = this.checked; put("daksha-pref", o); };
    document.getElementById("o-exam").onchange = function () { var o = get("daksha-pref"); o.exam = this.checked; put("daksha-pref", o); document.getElementById("o-negw").hidden = !this.checked; };
    document.getElementById("o-neg").onchange = function () { var o = get("daksha-pref"); o.neg = +this.value; put("daksha-pref", o); };
    app.querySelectorAll("[data-read]").forEach(function (a) {
      a.addEventListener("click", function () {
        var t = chap(+a.dataset.read);
        if (LN && t) LN.recent({ k: "pdf", id: a.getAttribute("href"), title: lbl(t.ch) + " · " + t.title, sub: BK[bookOf(t.ch)].name, url: a.getAttribute("href") });
        opened(+a.dataset.read); setTimeout(function () { list(bk); }, 300);
      });
    });
    app.querySelectorAll("[data-test]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var n = a.dataset.test;
        if (!isUp && +n !== 2799 && !readOf(n) && !lastOf("ch-" + n) &&
            !confirm("ಮೊದಲು " + U(+n) + " " + num(+n) + " ಓದುವುದು ಉತ್ತಮ.\nಓದದೇ ಟೆಸ್ಟ್ ಬರೆಯಬೇಕೇ?")) e.preventDefault();
      });
    });
    app.querySelector(".mix").onclick = function () { location.hash = B.mix; };
  }

  /* ---------- resume an interrupted test (LEARN.inprog, saved after every answer) ---------- */
  var LN = window.LEARN;
  function resumeCard() {
    var p = LN && LN.inprog(); if (!p || !p.qs) return "";
    var done = p.ans.filter(function (a) { return a != null; }).length;
    return '<div class="daily-card resume-card"><div class="dc-l"><span class="n">ಅಪೂರ್ಣ ಟೆಸ್ಟ್ · Unfinished test</span><h3>' + esc(p.title) + "</h3>" +
      '<span class="en">' + done + " / " + p.qs.length + " ಉತ್ತರಿಸಲಾಗಿದೆ · ನಿಲ್ಲಿಸಿದಲ್ಲಿಂದ ಮುಂದುವರಿಸಿ</span></div>" +
      '<div class="dc-r"><a class="btn btn-gold btn-sm" href="#resume">ಮುಂದುವರಿಸಿ →</a><button type="button" class="btn btn-line btn-sm" id="drop-inprog">ಬಿಡಿ</button></div></div>';
  }
  function seriesCard() {       // the exam-wise series lives on its own page (/series/, series.js)
    var A = document.documentElement.classList.contains("app");
    return '<a class="series-link" href="/series/"><span><b>' + (A ? "Exam-wise test series" : "ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್ ಸರಣಿ") + "</b><small>" +
      (A ? "KEA Beat Forester and Group-C Communication · 20 full tests each · strength and weakness graphs" : "KEA ಬೀಟ್ ಫಾರೆಸ್ಟರ್ ಮತ್ತು ಗ್ರೂಪ್-ಸಿ ಸಂವಹನ · ತಲಾ 20 ಪೂರ್ಣ ಟೆಸ್ಟ್ · ಬಲ–ದೌರ್ಬಲ್ಯ ಗ್ರಾಫ್") + "</small></span><em>" + (A ? "Open" : "ತೆರೆಯಿರಿ") + " →</em></a>";
  }
  function resume() {
    var p = LN && LN.inprog();
    if (!p || !p.qs) { location.hash = ""; return; }
    title.textContent = p.title; sub.textContent = p.sub || "";
    document.title = p.title + " – Daksha Civils Prep";
    var sm = /^ch-\d+-(\d+)$/.exec(p.id), t = p.ch ? tOf(p.ch, sm && +sm[1]) : null;
    cur = { id: p.id, t: t, qs: p.qs, ans: p.ans, spent: p.spent, i: p.i || 0, t0: Date.now() - (p.elapsed || 0) * 1000, qt: Date.now(),
      timer: p.timer, instant: p.instant, limit: p.limit, exam: !!p.exam, neg: p.neg || 0, mk: p.mk || p.qs.map(function () { return false; }) };
    if (cur.timer) startTick();
    ask(); top();
  }
  function saveProgress() {
    if (!LN || !cur || !cur.qs || !cur.ans.some(function (a) { return a != null; })) return;
    LN.inprog({ id: cur.id, ch: cur.t && cur.t.ch, qs: cur.qs, ans: cur.ans, spent: cur.spent, i: cur.i, elapsed: (Date.now() - cur.t0) / 1000,
      timer: cur.timer, instant: cur.instant, limit: cur.limit, exam: cur.exam, neg: cur.neg, mk: cur.mk, title: title.textContent, sub: sub.textContent, at: Date.now() });
  }

  /* ---------- Smart Revision test: questions due today / overdue (#srs) or one chapter's pending ones (#srs-N) ---------- */
  function byQid() {
    var m = {};
    T.concat(XT).forEach(function (x) { x.qs.forEach(function (q) { var id = LN.qid(q); if (!m[id]) m[id] = Object.assign({ ch: x.ch }, q); }); });
    MQ.forEach(function (q) { var id = LN.qid(q); if (!m[id]) m[id] = q; });
    Object.keys(SQ).forEach(function (id) { if (SQ[id]) m[id] = SQ[id]; });
    return m;
  }
  function startSrs(h) {
    if (!LN) { location.hash = ""; return; }
    var R = LN.revision(), M = byQid(), only = h.indexOf("-") > 0 ? +h.split("-")[1] : 0;
    var list = only ? R.overdue.concat(R.due, R.later).filter(function (s) { return +s.ch === only; }) : R.overdue.concat(R.due);
    var qs = list.map(function (s) { return M[s.id]; }).filter(Boolean).slice(0, 25);
    if (!qs.length) {
      title.textContent = "ಸ್ಮಾರ್ಟ್ ಪುನರಾವರ್ತನೆ"; sub.textContent = "Smart Revision";
      app.innerHTML = '<div class="player"><div class="empty">ಇಂದು ಪುನರಾವರ್ತಿಸಬೇಕಾದ ಪ್ರಶ್ನೆಗಳಿಲ್ಲ ✓<br><small>No revisions due today.</small><br><br><a class="btn btn-navy" href="#">ಟೆಸ್ಟ್ ಸರಣಿಗೆ ಹೋಗಿ</a></div></div>';
      return top();
    }
    start("srs", null, shuffle(qs), "ಸ್ಮಾರ್ಟ್ ಪುನರಾವರ್ತನೆ · Smart Revision",
      qs.length + " ಪ್ರಶ್ನೆಗಳು · ಹಿಂದೆ ತಪ್ಪಾದವು" + (only ? " · " + lbl(only) : " · ಇಂದು ಬಾಕಿ"));
  }

  /* ---------- daily practice (assets/js/daily.js) ---------- */
  function dailyCard() {
    var DY = window.DAILY; if (!DY) return "";
    var d = DY.done(), s = DY.streak();
    return '<a class="daily-card" href="#daily"><div class="dc-l"><span class="n">ಇಂದಿನ ದೈನಂದಿನ ಟೆಸ್ಟ್ · ' + DY.prettyDate(DY.today()) + "</span>" +
      "<h3>" + (d ? "ಇಂದು ಮುಗಿದಿದೆ ✓ · " + d.r + "/" + d.n : DY.N + " ಪ್ರಶ್ನೆಗಳು · ಸುಮಾರು 10 ನಿಮಿಷ") + "</h3>" +
      '<span class="en">5 ಕರ್ನಾಟಕ + 5 ಭಾರತ ಭೂಗೋಳ · ಪ್ರತಿದಿನ ಹೊಸ ಪ್ರಶ್ನೆಗಳು · ಎಲ್ಲರಿಗೂ ಒಂದೇ ಸೆಟ್</span>' + DY.weekHtml() + "</div>" +
      '<div class="dc-r"><b class="streak">🔥 ' + s + '</b><small>ದಿನಗಳ ಸರಣಿ</small><span class="btn btn-gold btn-sm">' + (d ? "ಮತ್ತೆ ನೋಡಿ" : "ಆರಂಭಿಸಿ →") + "</span></div></a>";
  }
  function startDaily() {
    var DY = window.DAILY, qs = DY.set(), d = DY.done();
    if (!qs.length) { location.hash = ""; return; }
    if (window.D && D.track) D.track("daily-start", "ದೈನಂದಿನ ಟೆಸ್ಟ್ ಆರಂಭ");
    start("daily", null, qs, "ದೈನಂದಿನ ಟೆಸ್ಟ್ · " + DY.prettyDate(DY.today()),
      qs.length + " ಪ್ರಶ್ನೆಗಳು · ಕರ್ನಾಟಕ + ಭಾರತ ಭೂಗೋಳ" + (d ? " · ಇಂದಿನ ಮೊದಲ ಅಂಕ " + d.r + "/" + d.n + " (ಮರುಪ್ರಯತ್ನ ಸರಣಿಗೆ ಎಣಿಕೆಯಾಗುವುದಿಲ್ಲ)" : ""));
  }

  function wrongCount(t, l) {
    return l.w != null ? l.w : t.qs.length ? t.qs.filter(function (q, j) { return !ok(q, l.ans[j]); }).length : Math.round(cnt(t) * (100 - l.pct) / 100);      // very old results, questions not loaded
  }

  /* ---------- test player ---------- */
  function startPyq(qs) {
    var p = new URLSearchParams(qs), pool = [], seen = {};
    var sec = CM ? p.get("bk") || CM.secOf(+p.get("ch")) : "";      // one Paper-2 book, or everything else
    T.forEach(function (x) { if ((x.sec || "") !== sec) return; x.qs.forEach(function (q) {
      if (!q.pyq) return;
      var k = q.qid || q.pyq + "|" + String(q.q_en || q.q).toLowerCase().replace(/[^a-z0-9ಀ-೿]+/g, "").slice(0, 160);
      if (p.get("ch") && String(x.ch) !== p.get("ch")) return;
      if (![q.pyq].concat(q.rep || []).some(function (l) { return (!p.get("yr") || l.indexOf(p.get("yr")) >= 0) && (!p.get("ex") || LEARN.examOf(l) === p.get("ex")); })) return;
      if (p.get("sb") && q.sub !== p.get("sb")) return;
      if (seen[k]) return;   // same PYQ in a chapter test and a full-year paper
      seen[k] = 1;
      pool.push(Object.assign({ ch: x.ch }, q));
    }); });
    if (!pool.length) { location.hash = ""; return; }
    var lb = [sec && !p.get("ch") ? BK[sec].name : "", p.get("ex"), p.get("yr"), p.get("ch") ? lbl(+p.get("ch")) : "", p.get("sb") ? pool[0].tag : ""].filter(Boolean).join(" · ") || "ಎಲ್ಲ PYQ";
    start("pyq", null, shuffle(pool).slice(0, 25), "PYQ ಅಭ್ಯಾಸ ಟೆಸ್ಟ್", lb + " · " + Math.min(25, pool.length) + " ಪ್ರಶ್ನೆಗಳು");
  }

  function start(id, t, preset, ttl, sb) {
    var qs;
    if (preset) { qs = preset; title.textContent = ttl; sub.textContent = sb; }
    else if (MIXB[id]) {
      var pool = [];
      ofBook(MIXB[id]).forEach(function (x) { x.qs.forEach(function (q) { pool.push(Object.assign({ ch: x.ch }, q)); }); });
      qs = shuffle(pool).slice(0, MIX);
      title.textContent = "ಮಿಶ್ರ ಮಾಕ್ ಟೆಸ್ಟ್ · " + BK[MIXB[id]].name;
      sub.textContent = "ಎಲ್ಲಾ " + UB(MIXB[id]) + "ಗಳಿಂದ " + qs.length + " ಯಾದೃಚ್ಛಿಕ ಪ್ರಶ್ನೆಗಳು";
    } else if (id.indexOf("t-") === 0) {
      qs = t.qs.slice(); title.textContent = t.title; sub.textContent = (t.en || "") + " · " + qs.length + " ಪ್ರಶ್ನೆಗಳು";
    } else {
      qs = t.qs.slice();
      title.textContent = "② ಟೆಸ್ಟ್ · " + lbl(t.ch) + setLbl(t);
      sub.textContent = t.title + (t.en ? " · " + t.en : "");
    }
    document.title = title.textContent + " – Daksha Civils Prep";
    var p = pref(), ex = p.exam && !/^(srs|daily|bm|mapq)$/.test(id);   // revision, daily, saved-question and map sets stay practice
    cur = { id: id, t: t, qs: qs, ans: qs.map(function () { return null; }), spent: qs.map(function () { return 0; }), i: 0, t0: Date.now(), qt: Date.now(),
      timer: p.timer || ex, instant: p.instant && !ex, limit: qs.length * 60, exam: ex, neg: ex ? p.neg : 0, mk: qs.map(function () { return false; }) };
    if (LN) { LN.inprog(null); if (/^ch-|^t-/.test(id)) LN.recent({ k: "test", id: id, title: title.textContent, url: "/tests#" + id }); }
    if (cur.timer) startTick();
    ask();
    top();
  }
  function startTick() {
    stopTick();
    tick = setInterval(function () {
      if (!cur) return stopTick();
      var left = cur.limit - (Date.now() - cur.t0) / 1000, el = document.getElementById("tmr");
      if (el) { el.textContent = "⏱ " + mmss(left); el.classList.toggle("low", left < 60); }
      if (left <= 0) { stopTick(); alert("ಸಮಯ ಮುಗಿದಿದೆ. ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ."); result(); }
    }, 1000);
  }

  /* invite link = this exact test (hash route kept), text = its title */
  function inviteUrl() { return location.origin + "/tests" + (location.hash || ""); }
  function testName() {
    var s = title.textContent.replace(/^②\s*ಟೆಸ್ಟ್\s*·\s*/, "");
    if (cur && /^ch-/.test(cur.id) && cur.t && cur.t.title)
      return bookOf(cur.t.ch) === "lr" ? "ಭೂ ಸುಧಾರಣೆ · " + cur.t.title : s + " · " + cur.t.title;
    return s;
  }
  function inviteText() {
    return (cur && cur.id === "daily" ? "ದಕ್ಷ ದೈನಂದಿನ ಟೆಸ್ಟ್ · ಇಂದಿನ 10 ಪ್ರಶ್ನೆಗಳು" : "ದಕ್ಷ ಉಚಿತ ಟೆಸ್ಟ್ · " + testName()) +
      "\nನನ್ನ ಜೊತೆ ಈ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ – ಸಂಪೂರ್ಣ ಉಚಿತ, ಲಾಗಿನ್ ಬೇಡ 👇";
  }

  function logTime() { if (!cur) return; var now = Date.now(); cur.spent[cur.i] += (now - cur.qt) / 1000; cur.qt = now; }
  function go(i) { logTime(); cur.i = i; saveProgress(); ask(); }

  function ask() {
    if (window.LOOP) LOOP.hide();
    var q = cur.qs[cur.i], n = cur.qs.length, a = cur.ans[cur.i], locked = cur.instant && a != null;
    var answered = cur.ans.filter(function (x) { return x != null; }).length;
    var html = '<div class="player"><div class="p-top"><span>ಪ್ರಶ್ನೆ <b>' + (cur.i + 1) + "</b> / " + n + (cur.exam ? '<span class="exam-badge">ಪರೀಕ್ಷೆ' + (cur.neg ? " · " + negLbl(cur.neg).split(" ")[0] : "") + "</span>" : "") + "</span>" +
      (cur.timer ? '<span class="timer" id="tmr" role="timer">⏱ ' + mmss(cur.limit - (Date.now() - cur.t0) / 1000) + "</span>" : "") +
      "<span>ಉತ್ತರಿಸಿದ್ದು " + answered + "/" + n + "</span></div>" +
      '<div class="bar"><i style="width:' + (100 * answered / n) + '%"></i></div>' +
      '<div class="qbox">' + (q.tag && !q.pyq ? '<span class="tag">' + esc(q.tag) + "</span>" : "") +
      (q.ch ? ' <span class="tag" style="background:#f0f2f6;color:var(--muted)">' + lbl(q.ch) + "</span>" : "") + pyq(q) +
      qhead(q);
    q.o.forEach(function (o, k) {
      var c = locked ? (ok(q, k) ? " ok" : k === a ? " bad" : "") : (a === k ? " sel" : "");
      html += '<button class="opt' + c + '" data-k="' + k + '"' + (locked ? " disabled" : "") + ' aria-pressed="' + (a === k) + '"><span class="k">' + K[k] + "</span><span>" + rich(q, o) + "</span></button>";
    });
    if (locked) html += '<div class="' + (ok(q, a) ? "expl" : "kn-note") + '" style="margin-top:6px"><b>' + (ok(q, a) ? "ಸರಿ ✓" : "ತಪ್ಪು ✕ · ಸರಿ ಉತ್ತರ: <span>" + K[q.a] + "</span>) " + rich(q, q.o[q.a])) + "</b></div>" + explain(q);
    html += '<div class="qtools"><button type="button" class="qtool mk" id="mk" aria-pressed="' + !!cur.mk[cur.i] + '">' + FLAG + "<span>" + (cur.mk[cur.i] ? "ಪರಿಶೀಲನೆಗೆ ಗುರುತಿಸಲಾಗಿದೆ" : "ಪರಿಶೀಲನೆಗೆ ಗುರುತು") + "</span></button>" +
      (a != null && !locked ? '<button type="button" class="qtool" id="clr">✕ <span>ಉತ್ತರ ತೆರವು</span></button>' : "") + bmBtn(q) + "</div>";
    html += '<div class="p-nav"><button class="btn btn-line" id="prev"' + (cur.i ? "" : " disabled") + ">← ಹಿಂದೆ</button>" +
      (cur.i < n - 1 ? '<button class="btn btn-navy" id="next">ಮುಂದೆ →</button>' : '<button class="btn btn-gold" id="submit">ಸಲ್ಲಿಸಿ ✓</button>') +
      "</div></div>";
    html += '<div class="dots" aria-label="ಪ್ರಶ್ನೆಗಳಿಗೆ ಹೋಗಿ">' + cur.qs.map(function (_, j) {
      return '<button class="' + (cur.ans[j] != null ? "a" : "") + (j === cur.i ? " cur" : "") + (cur.mk[j] ? " m" : "") + '" data-j="' + j + '" aria-label="ಪ್ರಶ್ನೆ ' + (j + 1) + (cur.mk[j] ? " · ಪರಿಶೀಲನೆಗೆ ಗುರುತು" : "") + '">' + (j + 1) + "</button>";
    }).join("") + "</div>" +
      (cur.exam || cur.mk.some(Boolean) ? '<div class="legend"><span><i class="a"></i>ಉತ್ತರಿಸಿದ್ದು ' + answered + "</span><span><i class=\"m\"></i>ಪರಿಶೀಲನೆಗೆ " + cur.mk.filter(Boolean).length + "</span><span><i></i>ಉತ್ತರಿಸದ " + (n - answered) + "</span></div>" : "");
    html += '<div class="p-nav" style="margin-top:24px"><a class="btn btn-line" id="quit" href="' + backOf(cur) + '">✕ ಟೆಸ್ಟ್ ಬಿಡಿ</a>' +
      (cur.i < n - 1 ? '<button class="btn btn-line" id="submit2">ಈಗಲೇ ಸಲ್ಲಿಸಿ</button>' : "") + "</div>" +
      (window.D && D.shareRow ? D.shareRow("ಈ ಟೆಸ್ಟ್‌ಗೆ ಸ್ನೇಹಿತರನ್ನು ಆಹ್ವಾನಿಸಿ:", inviteText(), inviteUrl()) : "") + "</div>";
    app.innerHTML = html;

    app.querySelectorAll(".opt:not([disabled])").forEach(function (b) {
      b.onclick = function () {
        cur.ans[cur.i] = +b.dataset.k;
        saveProgress();
        ask();
        if (!cur.instant && !cur.exam && cur.i < n - 1) { var at = cur.i, me = cur; setTimeout(function () { if (cur === me && cur.i === at && cur.ans[at] != null) go(at + 1); }, 220); }
      };
    });
    app.querySelectorAll(".dots button").forEach(function (b) { b.onclick = function () { go(+b.dataset.j); }; });
    document.getElementById("mk").onclick = function () { cur.mk[cur.i] = !cur.mk[cur.i]; saveProgress(); ask(); };
    var cl = document.getElementById("clr"); if (cl) cl.onclick = function () { cur.ans[cur.i] = null; saveProgress(); ask(); };
    document.getElementById("quit").onclick = function () { if (LN) LN.inprog(null); cur = null; };
    var p = document.getElementById("prev"); if (p && cur.i) p.onclick = function () { go(cur.i - 1); };
    var nx = document.getElementById("next"); if (nx) nx.onclick = function () { go(cur.i + 1); };
    ["submit", "submit2"].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) s.onclick = function () {
        var left = cur.ans.filter(function (a) { return a == null; }).length, mk = cur.mk.filter(Boolean).length;
        if ((left || mk) && !confirm((left ? left + " ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿಲ್ಲ. " : "") + (mk ? mk + " ಪ್ರಶ್ನೆಗಳು ಪರಿಶೀಲನೆಗೆ ಗುರುತಾಗಿವೆ. " : "") + "ಸಲ್ಲಿಸಬೇಕೇ?")) return;
        result();
      };
    });
  }

  function backOf(c) {
    var b = c ? (MIXB[c.id] || (c.t && c.t.ch ? bookOf(c.t.ch) : "ka")) : "ka";
    return c && c.t && c.t.set ? "#ch-" + c.t.ch : b === "ka" ? "#" : "#" + b;
  }

  /* ---------- study loop (loop.js): what to do after a chapter test ---------- */
  function opened(n) {                                            // a chapter PDF opened from this page: read, and offer its test on return
    mark("daksha-read", n, Date.now());
    var t = chap(n), lp = window.LOOP && LOOP.get();
    if (window.LOOP && t && /\.pdf$/.test(pdf(n))) LOOP.read({ ch: n, t: num(n) + ". " + t.title, te: num(n) + ". " + (t.en || t.title), en: ecEn(n) || (lp && lp.en && bookOf(n) === "ah") ? 1 : 0 });
  }
  function nextOf(t) { var x = chap(t.ch + 1); return x && bookOf(x.ch) === bookOf(t.ch) && x.ch !== 2799 ? x : null; }
  function steps(t, miss) {
    var S = window.LOOP; if (!S) return "";
    S.css();
    var L = S.L, N = nextOf(t), a = [], more = t.set && t.set < nset(chap(t.ch));
    if (miss) a.push(['#rev-' + key(t), "revise", L("ತಪ್ಪಾದ ಅಥವಾ ಬಿಟ್ಟ " + miss + " ಪ್ರಶ್ನೆ ನೋಡಿ", miss === 1 ? "Revise the question you missed" : "Revise the " + miss + " questions you missed"), L("ಸರಿ ಉತ್ತರ ಮತ್ತು ವಿವರಣೆಯೊಂದಿಗೆ", "With the correct answers and explanations")]);
    if (more) a.push(["#ch-" + t.ch + "-" + (t.set + 1), "set", L("ಸೆಟ್ " + (t.set + 1) + " ಬರೆಯಿರಿ", "Take set " + (t.set + 1)), L("ಇದೇ ಅಧ್ಯಾಯದ ಮುಂದಿನ ಸೆಟ್", "The next set of this chapter")]);
    else if (N && bookOf(t.ch) === "up") a.push(["#ch-" + N.ch, "set", "UPSC " + num(N.ch), L("ಮುಂದಿನ ಪತ್ರಿಕೆ ಬರೆಯಿರಿ", "Take the next paper")]);
    else if (N && /\.pdf$/.test(pdf(N.ch))) a.push([pdf(N.ch), "next", num(N.ch) + ". " + L(N.title, N.en || N.title), bookOf(t.ch) === "lr" ? L("ಮುಂದಿನ ಭಾಗ ಓದಿ", "Read the next part") : L("ಮುಂದಿನ ಅಧ್ಯಾಯ ಓದಿ", "Read the next chapter")]);
    else if (N) a.push(["#ch-" + N.ch, "set", num(N.ch) + ". " + L(N.title, N.en || N.title), L("ಮುಂದಿನ ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್", "Take the next chapter's test")]);
    else a.push(["#" + BK[bookOf(t.ch)].mix, "set", L("ಮಿಶ್ರ ಮಾಕ್ ಟೆಸ್ಟ್", "Mixed mock test"), L("ಇಡೀ ಪುಸ್ತಕದಿಂದ ಪ್ರಶ್ನೆಗಳು", "Questions from the whole book")]);
    return NEXT.html(a.map(function (x) { return { h: x[0], kind: x[1], t: x[2], s: x[3], tab: x[1] === "next", a: x[1] === "next" ? ' data-nx="' + N.ch + '"' : "" }; }));
  }
  /* every other test (daily, PYQ, mixed, revision, saved, maps, extra): mistakes -> weakest chapter of this test -> next test */
  function steps2(c, miss) {
    var L = NEXT.L, a = [], by = {}, W = null;
    if (miss) a.push({ kind: "mistakes", h: "#", a: ' data-to="nx-rev"', t: L("ತಪ್ಪಾದ ಅಥವಾ ಬಿಟ್ಟ " + miss + " ಪ್ರಶ್ನೆ ನೋಡಿ", miss === 1 ? "See the question you missed" : "See the " + miss + " questions you missed"), s: L("ಸರಿ ಉತ್ತರ ಮತ್ತು ವಿವರಣೆಯೊಂದಿಗೆ, ಇದೇ ಪುಟದಲ್ಲಿ", "With answers and explanations, on this page") });
    c.qs.forEach(function (q, j) { var t = q.ch && chap(q.ch); if (!t || bookOf(q.ch) === "up") return; var b = by[q.ch] || (by[q.ch] = { t: t, n: 0, w: 0 }); b.n++; if (!ok(q, c.ans[j])) b.w++; });
    Object.keys(by).forEach(function (k) { var b = by[k]; if (b.w && (!W || b.w > W.w || (b.w === W.w && b.w / b.n > W.w / W.n))) W = b; });
    if (W) {
      var n = W.t.ch, f = pdf(n), read = /\.pdf$/.test(f), nm = num(n) + ". " + L(W.t.title, W.t.en || W.t.title);
      a.push({ kind: "weak", h: read ? f : "#ch-" + n, tab: read, a: read ? ' data-nx="' + n + '"' : "", t: nm, s: W.n === 1 ? L(read ? "ಈ ಅಧ್ಯಾಯ ಓದಿ: ಇದರ ಪ್ರಶ್ನೆ ತಪ್ಪಾಗಿದೆ ಅಥವಾ ಬಿಟ್ಟಿದೆ" : "ಈ ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ: ಇದರ ಪ್ರಶ್ನೆ ತಪ್ಪಾಗಿದೆ ಅಥವಾ ಬಿಟ್ಟಿದೆ", read ? "Read this chapter: you missed its question" : "Take this chapter's test: you missed its question") : L((read ? "ಈ ಅಧ್ಯಾಯ ಓದಿ" : "ಈ ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ") + ": ಇಲ್ಲಿ " + W.n + "ರಲ್ಲಿ " + W.w + " ತಪ್ಪಾಗಿದೆ ಅಥವಾ ಬಿಟ್ಟಿದೆ", (read ? "Read this chapter" : "Take this chapter's test") + ": you missed " + W.w + " of " + W.n + " here") });
    }
    a.push(NEXT.after(c.id));
    return NEXT.html(a);
  }
  app.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest("[data-step]"); if (!s || !window.D || !D.track) return;
    if (s.dataset.step === "weak" && s.dataset.nx) opened(+s.dataset.nx);
    if (s.dataset.step === "again" && location.hash === s.getAttribute("href")) { e.preventDefault(); route(); top(); }
    if (s.dataset.step === "revise") D.track("loop-5-revise", "Study loop 5: opened the mistakes after a test");
    if (s.dataset.step === "next") { D.track("loop-6-next", "Study loop 6: opened the next chapter after a test"); opened(+s.dataset.nx); }
  });

  /* ---------- result + analytics ---------- */
  function result() {
    stopTick(); logTime();
    var n = cur.qs.length, right = 0, wrong = 0;
    cur.qs.forEach(function (q, j) { if (cur.ans[j] == null) return; if (ok(q, cur.ans[j])) right++; else wrong++; });
    var pct = Math.round(100 * right / n);
    var b = get("daksha-best"); if (b[cur.id] == null || pct > b[cur.id]) mark("daksha-best", cur.id, pct);
    var secs = Math.round((Date.now() - cur.t0) / 1000);
    var isCh = /^ch-/.test(cur.id), ch = isCh ? cur.t.ch : 0;
    if (isCh) {
      var la = { ans: cur.ans, pct: pct, at: Date.now(), w: n - right };
      if (bookOf(ch) === "mx") la.q = cur.qs.map(function (q) { return q.qid; });      // ids, because questions may be added to these chapters later
      mark("daksha-last", cur.id, la);
      var rv = get("daksha-rev"); delete rv[ch]; delete rv[key(cur.t)]; put("daksha-rev", rv); // new attempt → revise again
      if (cur.t.set) rollUp(ch);
    }
    var isDaily = cur.id === "daily", DY = window.DAILY, first = false, streakN = 0;
    if (isDaily && DY) { first = DY.record(right, n); streakN = DY.streak(); }
    if (isDaily && window.D && D.track) D.track("daily-finish", "ದೈನಂದಿನ ಟೆಸ್ಟ್ ಮುಗಿಸಿದರು");
    else if (window.D && D.track) D.track("test-finish", "Test finished");
    if (isCh && window.LOOP) LOOP.finished(ch);
    var net = Math.round((right - cur.neg * wrong) * 100) / 100;
    var hx = { id: cur.id, pct: pct, at: Date.now(), secs: secs, n: n, r: right, w: wrong };
    if (cur.exam) { hx.exam = 1; hx.neg = cur.neg; hx.net = net; }
    var hist = get("daksha-hist"); hist.list = (hist.list || []).concat([hx]).slice(-200); put("daksha-hist", hist);
    if (LN) { LN.recordTest(cur.qs, cur.ans, cur.spent, ch || (cur.t && cur.t.ch)); LN.inprog(null); }

    /* breakdown by source (book vs exam) or, for mixed tests, by chapter */
    var groups = {}, byCh = !isCh;
    cur.qs.forEach(function (q, j) {
      var g = isDaily ? (isIn(q.ch) ? "ಭಾರತ ಭೂಗೋಳ" : "ಕರ್ನಾಟಕ ಭೂಗೋಳ") : byCh && q.ch ? lbl(q.ch) : srcOf(q);
      groups[g] = groups[g] || { n: 0, r: 0 }; groups[g].n++; if (ok(q, cur.ans[j])) groups[g].r++;
    });
    var gk = Object.keys(groups).sort(function (a, b) { return groups[b].n - groups[a].n; }).slice(0, 10);
    var slow = cur.spent.map(function (s, j) { return { s: s, j: j }; }).sort(function (a, b) { return b.s - a.s; })[0];

    var msg = pct >= 80 ? "ಅದ್ಭುತ! ತಪ್ಪಾದವನ್ನು ಒಮ್ಮೆ ನೋಡಿ, ನಂತರ ಮುಂದಿನ ಅಧ್ಯಾಯ." : pct >= 50 ? "ಚೆನ್ನಾಗಿದೆ. ತಪ್ಪಾದ ಪ್ರಶ್ನೆಗಳನ್ನು ಪುನರಾವರ್ತಿಸಿ." : "ಪುನರಾವರ್ತನೆ ಮಾಡಿ, ಅಧ್ಯಾಯ ಮತ್ತೆ ಓದಿ, ನಂತರ ಮರುಪ್ರಯತ್ನಿಸಿ.";
    var html = '<div class="player"><div class="result"><div class="ring" style="--p:' + pct + '"><div>' + pct + "%</div></div>" +
      "<h2>" + right + " / " + n + " ಸರಿ</h2><p>" + msg + "</p>" + (isCh ? steps(cur.t, n - right) : steps2(cur, n - right)) +
      '<div class="kpis"><div><b style="color:var(--forest)">' + right + "</b><span>ಸರಿ</span></div><div><b style=\"color:var(--red)\">" + wrong + "</b><span>ತಪ್ಪು</span></div>" +
      "<div><b>" + (n - right - wrong) + "</b><span>ಬಿಟ್ಟದ್ದು</span></div><div><b>" + mmss(secs) + "</b><span>ಸಮಯ · ಸರಾಸರಿ " + Math.round(secs / n) + " ಸೆ/ಪ್ರಶ್ನೆ</span></div></div>" +
      (cur.exam && cur.neg ? '<div class="netscore">ಋಣಾತ್ಮಕ ಅಂಕದ ನಂತರ (ಪ್ರತಿ ತಪ್ಪಿಗೆ ' + negLbl(cur.neg).split(" ")[0] + '): <b>' + net + " / " + n + "</b><br><small>" + right + " ಸರಿ − " +
        (Math.round(cur.neg * wrong * 100) / 100) + " ಕಡಿತ · ಬಿಟ್ಟ ಪ್ರಶ್ನೆಗಳಿಗೆ ಕಡಿತವಿಲ್ಲ · Net score after negative marking</small></div>" : "") +
      '<div class="breakdown" aria-label="ವಿಭಾಗವಾರು ಫಲಿತಾಂಶ"><b style="font-size:.9rem">' + (isDaily ? "ಪುಸ್ತಕವಾರು" : byCh ? "ಅಧ್ಯಾಯವಾರು" : "ಮೂಲವಾರು (ಪುಸ್ತಕ / PYQ)") + "</b>" +
      gk.map(function (k) { var g = groups[k], pc = Math.round(100 * g.r / g.n);
        return '<div class="r"><span>' + esc(k) + '</span><div class="bar"><i style="width:' + pc + '%"></i></div><b>' + g.r + "/" + g.n + "</b></div>"; }).join("") + "</div>" +
      (slow && slow.s > 5 ? '<p class="muted" style="font-size:.84rem;margin-top:12px">ಹೆಚ್ಚು ಸಮಯ ತೆಗೆದುಕೊಂಡ ಪ್ರಶ್ನೆ: ' + (slow.j + 1) + " (" + Math.round(slow.s) + " ಸೆ)</p>" : "") +
      (isDaily ? '<div class="daily-res"><b class="streak">🔥 ' + streakN + "</b><span>" + (streakN > 1 ? streakN + " ದಿನಗಳ ಸರಣಿ! ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ – ಹೊಸ 10 ಪ್ರಶ್ನೆಗಳು." : "ಸರಣಿ ಆರಂಭವಾಯಿತು! ನಾಳೆ ಮತ್ತೆ ಬಂದು ಮುಂದುವರಿಸಿ.") +
        (first ? "" : " (ಇದು ಮರುಪ್ರಯತ್ನ; ಇಂದಿನ ಮೊದಲ ಅಂಕವೇ ಉಳಿಯುತ್ತದೆ.)") + "</span>" + DY.weekHtml() +
        '<div class="row" style="justify-content:center"><span class="muted" style="font-size:.85rem;align-self:center">ಸ್ನೇಹಿತರಿಗೆ ಸವಾಲು ಹಾಕಿ:</span>' +
        DY.shareLinks(DY.shareText((DY.done() || {}).r != null ? DY.done().r : right, n, streakN)) + "</div></div>" : "") +
      '<div class="row">' +
      (isCh ? (window.LOOP ? "" : '<a class="btn btn-gold" href="#rev-' + key(cur.t) + '">③ ಪುನರಾವರ್ತನೆ ಮಾಡಿ →</a>') : '<button class="btn btn-gold" id="retry">↻ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ</button>') +
      '<a class="btn btn-ghost" href="' + backOf(cur) + '">' + (cur.t && cur.t.set ? "ಎಲ್ಲಾ ಸೆಟ್‌ಗಳು" : "ಎಲ್ಲಾ " + UB(backOf(cur).slice(1) || "ka") + "ಗಳು") + "</a>" +
      "</div>" +
      (isDaily || !(window.D && D.shareRow) ? "" : D.shareRow("ಸ್ನೇಹಿತರಿಗೆ ಸವಾಲು ಹಾಕಿ:",
        "ದಕ್ಷ ಉಚಿತ ಟೆಸ್ಟ್ · " + testName() + "\nನನಗೆ " + right + "/" + n + " (" + pct + "%) ಬಂತು. ನೀವೂ ಉಚಿತವಾಗಿ ಬರೆಯಿರಿ 👇", inviteUrl())) + "</div>";
    if (!isCh) html += '<h2 id="nx-rev" style="font-size:1.4rem;scroll-margin-top:84px">ಉತ್ತರಗಳ ವಿಮರ್ಶೆ</h2><div class="rev">' + cards(cur.qs, cur.ans, false) + "</div>";
    html += "</div>";
    app.innerHTML = html;
    var keep = cur;
    var r = document.getElementById("retry"); if (r) r.onclick = function () { if (MIXB[keep.id]) start(keep.id); else if (keep.id === "pyq" || keep.id === "daily" || keep.id === "srs" || keep.id === "bm" || keep.id === "mapq") route(); else start(keep.id, keep.t); };
    cur = null;
    top();
  }

  /* ---------- ③ revise ---------- */
  function revise(t) {
    cur = null;
    var id = "ch-" + key(t), l = lastOf(id), all = chap(t.ch);
    title.textContent = "③ ಪುನರಾವರ್ತನೆ · " + lbl(t.ch) + setLbl(t);
    sub.textContent = t.title + (t.en ? " · " + t.en : "");
    document.title = title.textContent + " – Daksha Civils Prep";
    if (!l) {
      app.innerHTML = '<div class="player"><div class="empty">ಮೊದಲು ಈ ' + GEN[U(t.ch)] + ' ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.<br><br><a class="btn btn-navy" href="#' + id + '">② ಟೆಸ್ಟ್ ಬರೆಯಿರಿ</a></div></div>';
      return top();
    }
    mark("daksha-rev", key(t), Date.now());
    if (t.set && all.cut.every(function (_, i) { return revOf(t.ch + "-" + (i + 1)); })) mark("daksha-rev", t.ch, Date.now());   // chapter done = every set revised
    var miss = [], missAns = [];
    (l.q ? l.q.map(function (id) { return all.qs.find(function (q) { return q.qid === id; }); }) : t.qs).forEach(function (q, j) { if (q && !ok(q, l.ans[j])) { miss.push(q); missAns.push(l.ans[j]); } });
    var nextCh = nextOf(t);
    var html = '<div class="player"><div class="rev-sum"><div><b>ಕೊನೆಯ ಅಂಕ ' + l.pct + "%</b><span>" +
      (miss.length ? miss.length + " ಪ್ರಶ್ನೆಗಳನ್ನು ಸರಿ ಉತ್ತರದೊಂದಿಗೆ ಮತ್ತೆ ಓದಿ." : "ಎಲ್ಲಾ ಉತ್ತರಗಳೂ ಸರಿ! 🎉") + "</span></div>" +
      '<div class="row"><a class="btn btn-line" href="' + pdf(t.ch) + '" target="_blank" rel="noopener">① ' + U(t.ch) + ' ಮತ್ತೆ ಓದಿ</a>' +
      '<a class="btn btn-line" href="#' + id + '">② ಮತ್ತೆ ಟೆಸ್ಟ್</a></div></div>';
    if (miss.length) html += '<div class="rev">' + cards(miss, missAns, true) + "</div>";
    html += '<div class="p-nav" style="margin-top:8px"><a class="btn btn-line" href="' + (t.set ? "#ch-" + t.ch + '">← ಎಲ್ಲಾ ಸೆಟ್‌ಗಳು</a>' : home(t.ch) + '">← ಎಲ್ಲಾ ' + U(t.ch) + "ಗಳು</a>") +
      (t.set && t.set < nset(all) ? '<a class="btn btn-gold" href="#ch-' + t.ch + "-" + (t.set + 1) + '">ಸೆಟ್ ' + (t.set + 1) + " ಬರೆಯಿರಿ →</a>" : nextCh ? '<a class="btn btn-gold" href="' + pdf(nextCh.ch) + '" target="_blank" rel="noopener" id="nextread">ಮುಂದಿನ ' + U(t.ch) + " " + num(nextCh.ch) + " ಓದಿ →</a>"
              : '<a class="btn btn-gold" href="#' + BK[bookOf(t.ch)].mix + '">ಅಂತಿಮ ಮಾಕ್ ಟೆಸ್ಟ್ →</a>') + "</div></div>";
    app.innerHTML = html;
    var nr = document.getElementById("nextread");
    if (nr) nr.addEventListener("click", function () { opened(nextCh.ch); if (window.D && D.track) D.track("loop-6-next", "Study loop 6: opened the next chapter after a test"); });
    top();
  }

  function cards(qs, ans, onlyMiss) {
    return qs.map(function (q, j) {
      var a = ans[j];
      var h = '<div class="qbox"><span class="bmk">' + bmBtn(q) + '</span><span class="tag">' + (onlyMiss ? "" : (j + 1) + " · ") +
        (a == null ? "ಬಿಟ್ಟದ್ದು" : ok(q, a) ? "ಸರಿ ✓" : "ತಪ್ಪು ✕") + "</span>" + pyq(q) + qhead(q, j && qs[j - 1].pas === q.pas);
      q.o.forEach(function (o, k) {
        var c = ok(q, k) ? " ok" : k === a ? " bad" : "";
        h += '<div class="opt' + c + '" style="cursor:default"><span class="k">' + K[k] + "</span><span>" + rich(q, o) +
          (k === q.a ? " <b>· ಸರಿ ಉತ್ತರ</b>" : ok(q, k) ? " <b>· ಇದೂ ಸರಿ</b>" : k === a ? " · ನಿಮ್ಮ ಉತ್ತರ" : "") + "</span></div>";
      });
      return h + explain(q) + "</div>";
    }).join("");
  }

  /* bookmark buttons (player + answer review) */
  app.addEventListener("click", function (e) {
    var z = e.target.closest && e.target.closest("[data-zoom]");
    if (z && window.D && D.modal) { D.modal("ಅಭ್ಯಾಸ ನಕ್ಷೆ", '<img src="' + esc(z.dataset.zoom) + '" alt="" style="width:100%">'); return; }
    var b = e.target.closest && e.target.closest("[data-bm]"); if (!b || !window.LEARN) return;
    var q = BMQ[b.dataset.bm]; if (!q) return;
    var on = LEARN.bm(q, cur && cur.t && cur.t.ch);
    b.setAttribute("aria-pressed", on); b.querySelector("span").textContent = on ? "ಉಳಿಸಲಾಗಿದೆ" : "ಉಳಿಸಿ";
    if (window.D && D.toast) D.toast(on ? "ಪ್ರಶ್ನೆ ಉಳಿಸಲಾಗಿದೆ · Saved" : "ಉಳಿಸಿದ ಪಟ್ಟಿಯಿಂದ ತೆಗೆಯಲಾಗಿದೆ · Removed");
  });

  /* ---------- map quiz: one practice map (#mapq-ka-4, #mapq-in-6) or 15 random points from all maps (#mapq) ---------- */
  function startMap(bk, n) {
    var pool = bk ? MQ.filter(function (q) { return q.mk === bk + "-" + n; }) : MQ;
    if (!pool.length) {
      title.textContent = "ನಕ್ಷೆ ಕ್ವಿಜ್"; sub.textContent = "Map quiz";
      app.innerHTML = '<div class="player"><div class="empty">ಈ ನಕ್ಷೆಗೆ ಕ್ವಿಜ್ ಇಲ್ಲ.<br><br><a class="btn btn-navy" href="/maps/">' + (window.DUI && DUI.on ? "ಪುಸ್ತಕದ ನಕ್ಷೆಗಳು" : "ನಕ್ಷೆ ಅಕಾಡೆಮಿ") + '</a></div></div>';
      return top();
    }
    var qs = bk ? shuffle(pool) : shuffle(pool).slice(0, 15);
    start("mapq", null, qs, "ನಕ್ಷೆ ಕ್ವಿಜ್ · " + (bk ? (bk === "in" ? "ಭಾರತ" : "ಕರ್ನಾಟಕ") + " ಅಭ್ಯಾಸ ನಕ್ಷೆ " + n : "ಮಿಶ್ರ"),
      qs.length + " ಪ್ರಶ್ನೆಗಳು · ದಕ್ಷ ಪುಸ್ತಕಗಳ ನಕ್ಷೆಗಳು ಮತ್ತು ಅವುಗಳ ಉತ್ತರ ಕೀಲಿ · ನಕ್ಷೆ ಒತ್ತಿ ದೊಡ್ಡದಾಗಿ ನೋಡಿ");
  }

  /* ---------- saved (bookmarked) questions practice ---------- */
  function startBm() {
    if (!LN) { location.hash = ""; return; }
    var M = byQid(), ids = Object.keys(LN.get("daksha-bm")), qs = ids.map(function (id) { return M[id]; }).filter(Boolean);
    if (!qs.length) {
      title.textContent = "ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು"; sub.textContent = "Saved questions";
      app.innerHTML = '<div class="player"><div class="empty">ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಉಳಿಸಿಲ್ಲ. ಟೆಸ್ಟ್‌ನಲ್ಲಿ ☆ ಉಳಿಸಿ ಒತ್ತಿ.<br><small>No saved questions yet. Tap ☆ Save during a test.</small><br><br><a class="btn btn-navy" href="#">ಟೆಸ್ಟ್ ಸರಣಿಗೆ ಹೋಗಿ</a></div></div>';
      return top();
    }
    start("bm", null, shuffle(qs).slice(0, 50), "ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು · Saved questions", Math.min(50, qs.length) + " ಪ್ರಶ್ನೆಗಳು · ನೀವು ಉಳಿಸಿದವು");
  }

  window.addEventListener("hashchange", function () { if (cur && cur.qs) logTime(); route(); top(); });
  window.addEventListener("beforeunload", function (e) { if (cur && cur.ans && cur.ans.some(function (a) { return a != null; })) { e.preventDefault(); e.returnValue = ""; } });
  route();

  /* extra tests from the CMS: validated, then the list re-renders */
  fetch("/data/extra-tests.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : { tests: [] }; }).then(function (d) {
    XT = (d.tests || []).filter(function (t) { return t && t.id && t.title && t.qs && t.qs.length; }).map(function (t) {
      return { id: String(t.id).replace(/[^\w-]/g, ""), title: t.title, en: t.en || "",
        qs: t.qs.map(function (q) {
          if (!q) return null;
          var o = q.o || [q.o1, q.o2, q.o3, q.o4];
          var a = q.answer != null ? +q.answer - 1 : +q.a;   // CMS stores the answer as 1–4
          return { tag: q.tag || "", q: q.q, o: o, a: a, x: q.x || "", pyq: q.pyq || undefined, q_en: q.q_en || undefined, o_en: q.o_en || undefined, m: q.m || undefined };   // m: statements on separate lines (<br>)
        }).filter(function (q) { return q && q.q && q.o.length === 4 && q.o.every(Boolean) && q.a >= 0 && q.a < 4; }).map(function (q) { return window.DQ_EN ? window.DQ_EN(q) : q; }) };   /* English site: q_en */
    }).filter(function (t) { return t.qs.length; });
    if (XT.length && !cur) route();
  }).catch(function () {});
})();
