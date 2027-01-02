/* "Your next step" after every test: see the mistakes -> read the weakest topic -> take the next test. Three steps at most, the first one highlighted.
   Used by quiz.js (chapter, daily, PYQ, mixed, revision, saved and map tests) and series.js (test series). Test: tools/website/next_step_test.mjs
   EXAM = the student's exam (daksha-prefs.exam, chosen on the home page) -> its test series [id, number of tests], or a PYQ link when it has no series.
   Same ids as EX in v2/home.js: change both (the test compares them). BOOK = free book of a series, for topics without a chapter PDF. */
(function () {
  "use strict";
  var D = window.D, LN = window.LEARN; if (!D || !LN) return;
  var esc = D.esc;
  function L(kn, en) { return window.DUI && DUI.L ? DUI.L(kn, en) : D.APP ? en : kn; }
  var F1 = ["kea-fda-sda-1", 14], G1 = ["gpstr-1", 25];
  var EXAM = {
    "fda-sda": [F1, ["kea-fda-sda-2", 14]], "gpstr-ms": [G1, ["gpstr-2", 25]], "gpstr-kn": [G1, ["gpstr-kannada", 25]], "gpstr-cs": [G1, ["gpstr-cst", 25]],
    "ao-aao": [["kea-aao", 25], F1], "je-civil": [["kea-je-civil", 25], F1], "je-electrical": [F1], "ieo": [["kea-ieo", 20], ["kea-ieo-hard", 25], F1],
    "beat-forester": [["kea-beat-forester", 20]], "group-c": [["kea-gc-comm", 20], F1], "police": "KSP PSI", "kas-upsc": "UPSC CSE Prelims"
  };
  var NAME = {
    "kea-fda-sda-1": ["FDA/SDA ಪತ್ರಿಕೆ 1", "FDA/SDA Paper 1"], "kea-fda-sda-2": ["FDA/SDA ಪತ್ರಿಕೆ 2", "FDA/SDA Paper 2"], "gpstr-1": ["GPSTR ಪತ್ರಿಕೆ 1", "GPSTR Paper 1"], "gpstr-2": ["GPSTR ಗಣಿತ ಮತ್ತು ವಿಜ್ಞಾನ", "GPSTR Maths and Science"],
    "gpstr-kannada": ["GPSTR ಕನ್ನಡ", "GPSTR Kannada"], "gpstr-cst": ["GPSTR Computer Science", "GPSTR Computer Science"], "gpstr-eng": ["GPSTR English", "GPSTR English"], "kea-aao": ["AO/AAO ನಿರ್ದಿಷ್ಟ ಪತ್ರಿಕೆ", "AO/AAO Specific Paper"], "kea-je-civil": ["JE ಸಿವಿಲ್ ನಿರ್ದಿಷ್ಟ ಪತ್ರಿಕೆ", "JE Civil Specific Paper"], "kea-women-supervisor": ["ಮಹಿಳಾ ಮೇಲ್ವಿಚಾರಕಿ ಪತ್ರಿಕೆ 2", "Women Supervisor Paper 2"],
    "kea-ieo": ["IEO ಪತ್ರಿಕೆ 2", "IEO Paper 2"], "kea-ieo-hard": ["IEO ಕಠಿಣ ಟೆಸ್ಟ್", "IEO hard tests"], "kea-beat-forester": ["ಬೀಟ್ ಫಾರೆಸ್ಟರ್", "Beat Forester"], "kea-gc-comm": ["ಗ್ರೂಪ್-ಸಿ ಸಂವಹನ", "Group-C Communication"]
  };
  /* [Kannada site, English site], or by section of the test */
  var KN = ["general-kannada-pyq-book", "general-kannada-pyq-book"], EN = ["general-english-pyq-book", "general-english-pyq-book"], CS = ["computer-knowledge-pyq-book", "computer-knowledge-pyq-book"], GK = ["gk-book", "gk-book-english"];
  var BOOK = {
    "kea-fda-sda-1": GK, "kea-fda-sda-2": { kn: KN, en: EN, cs: CS }, "gpstr-1": ["gpstr-paper-1", "gpstr-paper-1-english"], "gpstr-2": ["gpstr-paper-2-english", "gpstr-paper-2-english"], "gpstr-kannada": ["gpstr-kannada", "gpstr-kannada"], "gpstr-cst": ["gpstr-cst-english", "gpstr-cst-english"], "gpstr-eng": ["gpstr-eng-english", "gpstr-eng-english"],
    "kea-aao": ["agriculture-officer-english", "agriculture-officer-english"], "kea-je-civil": ["je-civil-english", "je-civil-english"], "kea-beat-forester": { ma: ["mental-ability-book", "mental-ability-book-english"], hi: GK, gs: GK, pe: GK, sc: GK }
  };
  function book(id, sec) { var b = BOOK[id]; b = b && (b[sec] || (b.length ? b : null)); return b ? "/library/#" + L(b[0], b[1]) : ""; }
  function done(o, n) { var a = o[n] || {}; return Object.keys(a).some(function (k) { return a[k].m === "all"; }); }
  /* the next full test of the student's exam: the paper with the fewest finished tests, first unwritten test of it */
  function exam() {
    var E = EXAM[LN.prefs().exam], S = LN.get("daksha-series"), best = null; if (!E) return null;
    if (typeof E === "string") return { kind: "exam", h: "/pyq/#ex=" + encodeURIComponent(E), t: L(E + " ಹಿಂದಿನ ಪ್ರಶ್ನೆಗಳು", E + " past questions"), s: L("ನಿಮ್ಮ ಪರೀಕ್ಷೆಯ ನೈಜ ಪ್ರಶ್ನೆಗಳು", "Real questions from your exam") };
    E.forEach(function (s) {
      var o = S[s[0]] || {}, c = 0, nx = 0; for (var i = 1; i <= s[1]; i++) if (done(o, i)) c++; else if (!nx) nx = i;
      if (nx && (!best || c < best.c)) best = { id: s[0], n: nx, c: c };
    });
    return best && { kind: "exam", h: "/series/#" + best.id + "/t" + best.n, t: L(NAME[best.id][0] + ": ಟೆಸ್ಟ್ " + best.n + " ಬರೆಯಿರಿ", "Take " + NAME[best.id][1] + ": Test " + best.n), s: L("ನೀವು ಆರಿಸಿದ ಪರೀಕ್ಷೆಯ ಮುಂದಿನ ಪೂರ್ಣ ಟೆಸ್ಟ್", "The next full test of the exam you chose") };
  }
  /* what comes after a test that is not part of a book or a series */
  function after(id) {
    var DY = window.DAILY, left = LN.revision(), n = left.due.length + left.overdue.length;
    if (id === "srs" && n) return { kind: "again", h: "#srs", t: L("ಉಳಿದ " + n + " ಪ್ರಶ್ನೆ ಪುನರಾವರ್ತಿಸಿ", n === 1 ? "Revise the 1 question left" : "Revise the " + n + " questions left"), s: L("ಇಂದು ಪುನರಾವರ್ತಿಸಬೇಕಾದವು", "Due for revision today") };
    var e = exam(); if (e) return e;
    if (id !== "daily" && DY && !DY.done()) return { kind: "daily", h: "/tests#daily", t: L("ಇಂದಿನ 10 ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ", "Take today's 10 questions"), s: L("ಸುಮಾರು 10 ನಿಮಿಷ", "About 10 minutes") };
    return { kind: "series", h: "/series/", t: L("ನಿಮ್ಮ ಪರೀಕ್ಷೆಯ ಪೂರ್ಣ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Take a full test for your exam"), s: L("FDA/SDA, GPSTR, JE, AO/AAO, IEO ಮತ್ತು ಇತರ ಪರೀಕ್ಷೆಗಳು", "FDA/SDA, GPSTR, JE, AO/AAO, IEO and more") };
  }
  /* list of { kind, h: address, t: title, s: small line, tab: open in a new tab, a: extra attributes }; wide = steps side by side on a computer */
  function html(list, wide, note) {
    css(); list = list.filter(Boolean).slice(0, 3); if (!list.length) return "";
    return '<section class="nx' + (wide ? " wide" : "") + " n" + list.length + '" data-noi18n><h2>' + L("ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆ", "Your next step") + '</h2><div class="lp-steps">' + list.map(function (x, i) {
      return "<a" + (i ? "" : ' class="on"') + ' href="' + esc(x.h) + '" data-step="' + x.kind + '"' + (x.a || "") + (x.tab ? ' target="_blank" rel="noopener"' : "") + '><i aria-hidden="true">' + (i + 1) + "</i><span><b>" + esc(x.t) + "</b><small>" + esc(x.s) + '</small></span><em aria-hidden="true">→</em></a>';
    }).join("") + "</div>" + (note ? '<p class="nx-p">' + note + "</p>" : "") + "</section>";
  }
  function css() {
    if (document.getElementById("nx-css")) return;
    var s = document.createElement("style"); s.id = "nx-css";
    s.textContent = "html main .nx{max-width:560px;margin:20px auto 4px;padding:0;background:none;border:0;text-align:left}html main .nx h2{margin:0 0 10px;font-size:1.1rem;line-height:1.5;color:var(--ink)}" +
      "html main .nx .lp-steps{display:grid;gap:10px;max-width:none;margin:0}html main .nx .lp-steps a{display:flex;align-items:center;gap:12px;min-height:60px;padding:11px 16px;border:1px solid var(--line-2);border-radius:14px;background:var(--paper);color:var(--ink);text-align:left;text-decoration:none;line-height:1.45}" +
      "html main .nx a i{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgba(99,102,241,.16);color:var(--ink);font-style:normal;font-weight:800;font-size:.9rem}html main .nx a span{flex:1;min-width:0}html main .nx a b{display:block;font-size:.95rem;overflow-wrap:anywhere}html main .nx a small{display:block;margin-top:1px;font-size:.82rem;color:var(--muted)}html main .nx a em{font-style:normal;font-size:1.2rem}" +
      "html main .nx .lp-steps a:hover{border-color:#6366F1}html main .nx .lp-steps a.on{background:#4338CA;border-color:#4338CA;color:#fff}html main .nx .lp-steps a.on:hover{background:#3730A3}html main .nx a.on small{color:#E0E0FF}html main .nx a.on i{background:#EDD48A;color:#1B1836}html main .nx .nx-p{margin:10px 0 0;font-size:.84rem;color:var(--muted)}" +
      "html main .nx.wide{max-width:none;margin:0}@media(min-width:860px){html main .nx.wide .lp-steps{grid-template-columns:repeat(3,minmax(0,1fr))}html main .nx.wide.n2 .lp-steps{grid-template-columns:repeat(2,minmax(0,1fr))}html main .nx.wide.n1 .lp-steps{grid-template-columns:minmax(0,560px)}}";
    document.head.appendChild(s);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".nx [data-step]"); if (!a) return;
    var k = a.dataset.step, to = a.dataset.to && document.getElementById(a.dataset.to);
    if (D.track) D.track("next-" + k, "Next step after a test: " + k);
    if (to) { e.preventDefault(); to.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  });
  window.NEXT = { html: html, exam: exam, after: after, book: book, L: L, EXAM: EXAM, BOOK: BOOK };
})();
