/* Daksha learner data (device-only, localStorage). Shared by the website and the app.
   - Stable question id: qid(q) = hash of the question text (survives reordering / new questions; an edited wording = new id).
   - daksha-qlog  { qid: { ch, c: right, w: wrong, s: skipped, t: seconds, at } }           every answered question
   - daksha-srs   { qid: { ch, st: 1..6, base: "YYYY-MM-DD", due: "YYYY-MM-DD", first, miss, ok, done } }
       Smart Revision: a wrong answer schedules the question R1..R6 = 1, 3, 7, 15, 30, 60 days after the mistake (base).
       Correct at a due revision → next stage; correct at R6 → mastered (done). Wrong again → back to R1, miss++.
   - daksha-recent [ { k: "pdf"|"test", id, title, url, at } ]  continue learning (newest first, 20 max)
   - daksha-inprog { id, ... }  a test in progress (resume after an interruption)
   - daksha-prefs { exams: [], lang: "kn"|"en"|"bi", onboarded: bool }   onboarding choices
   - daksha-bm { qid: { ch, at } } bookmarked questions · daksha-pdfpos { file: { p, n, at } } last page read
   - daksha-pdfbm { file: [pages] } bookmarked PDF pages                                                          */
(function () {
  var DAYS = [0, 1, 3, 7, 15, 30, 60];
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? (d === undefined ? {} : d) : v; } catch (e) { return d === undefined ? {} : d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function today() {
    try { return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); }
    catch (e) { return new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); }
  }
  function addDays(date, k) { var p = date.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) + k * 864e5).toISOString().slice(0, 10); }
  function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function qid(q) {
    if (q && q.qid) return q.qid;                      // Paper-2 PYQs carry their own id (many share one stem: "Choose the synonym")
    var s = norm(q && (q.q_kn || q.q || q.q_en)), h = 5381;   // q_kn: the Kannada text when English mode shows q_en
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return "q" + (h >>> 0).toString(36) + s.length.toString(36);
  }

  function ok(q, a) { return a != null && (a === q.a || !!(q.also && q.also.indexOf(a) >= 0)); }   // also = other options that are right too
  /* escaped text; only questions marked m keep their underline / line breaks */
  function rich(q, s) {
    s = String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
    return q && q.m ? s.replace(/&lt;(\/?)u&gt;/g, "<$1u>").replace(/&lt;br&gt;/g, "<br>") : s;
  }
  /* the other-language question in a fold-out: the English original in Kannada mode, the Kannada in English mode */
  function other(q) {
    var t = q.q_kn != null ? q.q_kn : q.q_en, o = q.q_kn != null ? q.o_kn : q.o_en;
    if (!t || t === q.q) return "";
    return '<details class="en-q" data-noi18n><summary>' + (q.q_kn != null ? "ಕನ್ನಡದಲ್ಲಿ · In Kannada" : "English · ಮೂಲ ಪ್ರಶ್ನೆ") + "</summary><p>" + rich(null, t) + "</p>" +
      (o ? '<ol type="a">' + o.map(function (x) { return "<li>" + rich(null, x) + "</li>"; }).join("") + "</ol>" : "") + "</details>";
  }
  function passage(q, shut) {
    return q.pas ? '<details class="pas"' + (shut ? "" : " open") + "><summary>" + (/[ಀ-೿]/.test(q.pas) ? "ಗದ್ಯಭಾಗ · Passage" : "Passage") + "</summary><p>" + rich(null, q.pas) + "</p></details>" : "";
  }

  /* "KAS Prelims 2023 (Paper I)" → "KAS Prelims" (same rule as the PYQ bank filters) */
  function examOf(p) { return String(p).replace(/\s*\(.*\)$/, "").replace(/\s*\d{4}(\s*\(.*)?$/, "").replace(/\s+\d{4}.*/, "").trim(); }

  /* bookmarked questions: daksha-bm { qid: { ch, at } } */
  function bm(q, ch) {
    var b = get("daksha-bm"), id = qid(q);
    if (b[id]) delete b[id]; else b[id] = { ch: q.ch || ch || 0, at: Date.now() };
    put("daksha-bm", b); return !!b[id];
  }
  function isBm(q) { return !!get("daksha-bm")[qid(q)]; }

  /* record one test's answers: qs[i] question, ans[i] chosen index or null, ch fallback chapter, spent[i] seconds */
  function recordTest(qs, ans, spent, ch) {
    var log = get("daksha-qlog"), srs = get("daksha-srs"), t = today(), now = Date.now();
    qs.forEach(function (q, i) {
      var id = qid(q), a = ans[i], c = q.ch || ch || 0, L = log[id] || (log[id] = { ch: c, c: 0, w: 0, s: 0, t: 0 });
      L.ch = c; L.at = now; L.t = Math.round((L.t || 0) + (spent && spent[i] || 0));
      L.p = q.pyq ? examOf(q.pyq) : "";          // source: exam name for PYQs, "" = Daksha book question (absent on pre-2026-12 entries)
      if (a == null) { L.s++; return; }
      var S = srs[id];
      if (ok(q, a)) {
        L.c++;
        if (S && !S.done && S.due <= t) {           // a revision that was due (or overdue) and is now right → next stage
          S.ok = (S.ok || 0) + 1;
          if (S.st >= 6) { S.done = now; } else { S.st++; S.due = addDays(S.base, DAYS[S.st]); }
        }
      } else {
        L.w++;
        if (!S) srs[id] = { ch: c, st: 1, base: t, due: addDays(t, DAYS[1]), first: now, miss: 1, ok: 0 };
        else { S.st = 1; S.base = t; S.due = addDays(t, DAYS[1]); S.miss = (S.miss || 0) + 1; delete S.done; }
      }
    });
    put("daksha-qlog", log); put("daksha-srs", srs);
  }

  function stats() {
    var log = get("daksha-qlog"), n = 0, c = 0, w = 0, s = 0, secs = 0, byCh = {};
    Object.keys(log).forEach(function (k) {
      var L = log[k]; c += L.c; w += L.w; s += L.s; secs += L.t || 0;
      var b = byCh[L.ch] || (byCh[L.ch] = { c: 0, w: 0, q: 0 }); b.c += L.c; b.w += L.w; b.q++;
    });
    n = c + w;
    var hist = get("daksha-hist").list || [];
    return { answered: n, right: c, wrong: w, skipped: s, acc: n ? Math.round(100 * c / n) : null, unique: Object.keys(log).length,
      avgSecs: n ? Math.round(secs / (n + s)) : null, tests: hist.length, byCh: byCh };
  }
  function revision() {
    var srs = get("daksha-srs"), t = today(), due = [], overdue = [], later = [], done = [];
    Object.keys(srs).forEach(function (id) {
      var S = srs[id]; S.id = id;
      if (S.done) done.push(S); else if (S.due < t) overdue.push(S); else if (S.due === t) due.push(S); else later.push(S);
    });
    later.sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    done.sort(function (a, b) { return b.done - a.done; });
    return { today: t, due: due, overdue: overdue, later: later, mastered: done, all: Object.keys(srs).length };
  }
  function recent(item) {
    var r = get("daksha-recent", []);
    if (!Array.isArray(r)) r = [];
    if (item) {
      r = r.filter(function (x) { return !(x.k === item.k && x.id === item.id); });
      item.at = Date.now(); r.unshift(item); put("daksha-recent", r.slice(0, 20));
    }
    return r;
  }
  var KEYS = ["daksha-read", "daksha-last", "daksha-best", "daksha-rev", "daksha-hist", "daksha-daily", "daksha-qotd",
    "daksha-qlog", "daksha-srs", "daksha-recent", "daksha-prefs", "daksha-pref", "daksha-bm", "daksha-pdfpos", "daksha-pdfbm", "daksha-mind", "daksha-series", "daksha-plan"];

  /* optional account / sync / alerts code (assets/js/account.js): loaded on every page only for signed-in students, else on demand */
  var VER = ((document.currentScript && document.currentScript.src) || "").split("?v=")[1] || "", acctP = null;
  function acct() {
    if (window.ACCT) return Promise.resolve(window.ACCT);
    if (!acctP) acctP = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "/assets/js/account.js" + (VER ? "?v=" + VER : ""); s.async = true;
      s.onload = function () { ok(window.ACCT); }; s.onerror = function () { acctP = null; no(); }; document.head.appendChild(s);
    });
    return acctP;
  }
  try { if (localStorage.getItem("daksha-acct")) acct().catch(function () {}); } catch (e) {}

  window.LEARN = { acct: acct, qid: qid, ok: ok, rich: rich, other: other, passage: passage, recordTest: recordTest, examOf: examOf, bm: bm, isBm: isBm, stats: stats, revision: revision, recent: recent, today: today, addDays: addDays,
    get: get, put: put, DAYS: DAYS, KEYS: KEYS,
    prefs: function (p) { var o = get("daksha-prefs"); if (p) { Object.keys(p).forEach(function (k) { o[k] = p[k]; }); put("daksha-prefs", o); } return o; },
    inprog: function (v) { if (v === null) { try { localStorage.removeItem("daksha-inprog"); } catch (e) {} return null; } if (v) put("daksha-inprog", v); return get("daksha-inprog", null); } };
})();
