/* Sample progress for the Daksha 2.0 preview, so reviewers can see the dashboards filled in.
   Preview sites only: refuses to run on dakshacivilsprep.com. Uses real questions with made-up answers.
   Any progress already on the device is set aside first and put back when the sample is removed. */
(function () {
  var UI = window.DUI, LN = window.LEARN, SAVE = "daksha-demo-kept";
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function script(f) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "/assets/js/" + f + ".js" + UI.tag; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function have(n) { return (window.TESTS || []).some(function (t) { return t.ch === n; }); }
  function banks() { function en(f) { return (window.DQ_ENP ? DQ_ENP(f) : Promise.resolve()).then(function () { return script(f); }); } return (have(1) ? Promise.resolve() : en("tests")).then(function () { return have(101) ? 0 : en("tests-india"); }); }

  UI.demo = function (on) {
    if (UI.live) return;
    var K = LN.KEYS.concat("daksha-inprog");
    if (!on) {
      var old = LN.get(SAVE, {});
      K.forEach(function (k) { localStorage.removeItem(k); if (old[k] != null) localStorage.setItem(k, old[k]); });
      localStorage.removeItem(SAVE); localStorage.removeItem("daksha-demo"); location.reload(); return;
    }
    banks().then(function () {
      var kept = {}; K.forEach(function (k) { var v = localStorage.getItem(k); if (v != null) kept[k] = v; });
      LN.put(SAVE, kept); K.forEach(function (k) { localStorage.removeItem(k); });

      var R = rng(20261210), now = Date.now(), day = 864e5, t = LN.today(), log = {}, srs = {}, read = {}, last = {}, best = {}, rev = {}, hist = [];
      var skill = { 1: .88, 2: .8, 3: .74, 4: .62, 5: .44, 6: .7, 7: .5, 8: .78, 101: .82, 102: .68, 103: .4, 104: .72 }, i = 0;
      Object.keys(skill).forEach(function (ch) {
        var T = window.TESTS.filter(function (x) { return x.ch === +ch; })[0]; if (!T) return;
        var ago = 24 - i * 2, right = 0, ans = []; i++;
        T.qs.forEach(function (q) {
          var id = LN.qid(q), ok = R() < skill[ch], base = LN.addDays(t, -ago); right += ok ? 1 : 0; ans.push(ok ? q.a : (q.a + 1) % q.o.length);
          log[id] = { ch: +ch, c: ok ? 1 : 0, w: ok ? 0 : 1, s: 0, t: 25 + Math.round(R() * 40), at: now - ago * day, p: q.pyq ? LN.examOf(q.pyq) : "" };
          if (ok) return;
          if (ago > 12 && R() < .3) { srs[id] = { ch: +ch, st: 6, base: base, due: base, first: now - ago * day, miss: 1, ok: 6, done: now - day }; return; }
          var st = 1; while (st < 6 && LN.addDays(base, LN.DAYS[st]) < LN.addDays(t, R() < .75 ? 0 : -1)) st++;
          srs[id] = { ch: +ch, st: st, base: base, due: LN.addDays(base, LN.DAYS[st]), first: now - ago * day, miss: R() < .25 ? 2 : 1, ok: st - 1 };
        });
        var pct = Math.round(100 * right / T.qs.length); read[ch] = now - ago * day; best["ch-" + ch] = pct; last["ch-" + ch] = { ans: ans, pct: pct, at: now - ago * day }; if (R() < .6) rev[ch] = now - ago * day;
        hist.push({ id: "ch-" + ch, pct: pct, at: now - ago * day, secs: T.qs.length * 42, n: T.qs.length, r: right, w: T.qs.length - right });
      });
      var daily = {}, qotd = {}; [1, 2, 3, 4, 5, 7, 8].forEach(function (k, j) { var r = [7, 8, 6, 9, 7, 5, 6][j]; daily[LN.addDays(t, -k)] = { r: r, n: 10, pct: r * 10 }; qotd[LN.addDays(t, -k)] = { k: 0, id: "sample" }; });
      var Lv = {}, Pn = {}; for (var n = 1; n <= 23; n++) Lv[n] = 1 + Math.floor(R() * 3); for (n = 1; n <= 9; n++) Pn[n] = 1 + Math.floor(R() * 3);
      LN.put("daksha-qlog", log); LN.put("daksha-srs", srs); LN.put("daksha-read", read); LN.put("daksha-last", last); LN.put("daksha-best", best); LN.put("daksha-rev", rev);
      LN.put("daksha-hist", { list: hist }); LN.put("daksha-daily", daily); LN.put("daksha-qotd", qotd); LN.put("daksha-mind", { L: Lv, P: Pn, w: 12 });
      LN.put("daksha-recent", [
        { k: "pdf", id: "/assets/book-india/ch04.pdf", title: "04 · " + (window.TESTS.filter(function (x) { return x.ch === 104; })[0] || {}).title, sub: "ಭಾರತದ ಭೂಗೋಳ", url: "/assets/book-india/ch04.pdf", at: now - 36e5 },
        { k: "test", id: "ch-7", title: "② ಟೆಸ್ಟ್ · ಅಧ್ಯಾಯ 7", url: "/tests#ch-7", at: now - day }]);
      localStorage.setItem("daksha-demo", "1"); location.reload();
    }).catch(function () { alert("The sample could not be loaded. Check the connection and try again."); });
  };
})();
