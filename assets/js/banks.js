/* Loads questions only when they are needed. tests-idx.js has every chapter without its questions; this file fills them in:
   one chapter (q/<ch>.js) for a chapter test, or a whole subject file for mixed tests. In English mode the English texts come first.
   BANKS.want([chapter ids and subject keys]) → jobs still to load; BANKS.load(job) → Promise. Load after tests-idx.js, tests-comm.js, tests-mx.js. */
(function () {
  var T = window.TESTS || [], I = window.TESTS_IDX || { files: {}, ex: [], css: [] }, CM = window.COMM, S = {}, N = {}, wait = {};
  var tag = ((document.currentScript && document.currentScript.src) || "").split("?v=")[1] || "";
  T.forEach(function (t) { if (t.bk) { S[t.ch] = t; N[t.bk] = (N[t.bk] || 0) + 1; } });
  I.css.forEach(function (c) { var s = document.createElement("style"); s.textContent = c; document.head.insertBefore(s, document.getElementById("mx-css")); });       /* before the mx styles, as when tests-ma.js came first */

  function js(f) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "/assets/js/" + f + ".js" + (tag ? "?v=" + tag : "");
      s.onload = ok; s.onerror = function () { s.remove(); no(); }; document.head.appendChild(s);
    });
  }
  function fill(ch, qs, gr) {
    var t = S[ch]; if (!t || t.full) return;
    if (window.DQ_EN) { qs.forEach(window.DQ_EN); (gr || []).forEach(window.DQ_EN); }
    qs.forEach(function (q) { t.qs.push(q); }); if (gr) t.gr = gr; t.full = true;
  }
  function chapter(ch) {
    var held = null; got[ch] = function (qs, gr) { held = [qs, gr]; };       /* English and questions arrive in any order */
    return Promise.all([js("q/" + ch), window.DQ_ENP ? js("q/en/" + ch) : 0]).then(function () { if (!held) throw 0; fill(ch, held[0], held[1]); });
  }
  var got = {};
  /* a whole subject: its file adds its chapters to window.TESTS; they are moved into the chapter list, which stays the same array */
  function subject(bk) {
    var f = I.files[bk];
    return (window.DQ_ENP ? window.DQ_ENP(f) : Promise.resolve()).then(function () {
      var M = window.TESTS, B = window.BOOK;
      return js(f).then(function () {
        var A = window.TESTS; if (A !== M) window.TESTS = M;
        A.forEach(function (t) { if (!t.bk && S[t.ch] && S[t.ch].bk === bk) fill(t.ch, t.qs, t.gr); });
        window.BOOK = B;
        if (T.some(function (t) { return t.bk === bk && !t.full; })) throw 0;
      });
    });
  }
  window.BANKS = {
    put: function (ch, qs, gr) { if (got[ch]) got[ch](qs, gr); },
    js: js,
    /* few = true: chapter by chapter even for many chapters (one page of the PYQ bank) */
    want: function (list, few) {
      var J = {}, by = {};
      list.forEach(function (x) {
        var sec = CM && (CM.secs.indexOf(x) >= 0 ? x : typeof x === "number" ? CM.secOf(x) : "");
        if (sec) { if (!CM.done[sec]) J["c:" + sec] = 1; }
        else if (I.files[x]) { if (T.some(function (t) { return t.bk === x && !t.full; })) J["b:" + x] = 1; }
        else if (S[x] && !S[x].full) (by[S[x].bk] = by[S[x].bk] || {})[x] = 1;
      });
      Object.keys(by).forEach(function (bk) {
        if (J["b:" + bk]) return; var c = Object.keys(by[bk]);
        if (c.length > (few ? 15 : 8) || c.length > N[bk] / 2) J["b:" + bk] = 1; else c.forEach(function (n) { J["q:" + n] = 1; });       /* many chapters: the whole file is quicker */
      });
      return Object.keys(J);
    },
    chapter: function (ch) { return S[ch]; },
    /* the subject a job belongs to (heading while it loads) */
    of: function (job) { var x = job.slice(2); return job.charAt(0) === "q" ? S[x].bk : x; },
    load: function (job) {
      var k = job.charAt(0), x = job.slice(2); if (k === "c") return CM.load(x);
      return wait[job] = wait[job] || (k === "b" ? subject(x) : chapter(x)).catch(function (e) { delete wait[job]; throw e; });
    },
    /* chapters with a PYQ of this exam and year (both optional) */
    pyqChs: function (ex, yr) {
      var i = ex ? I.ex.indexOf(ex) : -1;
      return T.filter(function (t) { return t.bk && t.yx && t.yx.split(" ").some(function (p) { var d = p.split("."); return (!ex || +d[0] === i) && (!yr || d[1] === yr); }); }).map(function (t) { return t.ch; });
    }
  };
})();
