/* Daksha 2.0 revision dashboard (/revise/). Reads the same device data as the app's Smart Revision (LEARN.revision, LEARN.stats):
   nothing new is stored and the R1-R6 schedule is unchanged. Tests open on the existing /tests#srs routes. */
(function () {
  var UI = window.DUI, D = window.D, LN = window.LEARN, L = UI.L, ic = UI.icon, esc = D.esc, main = document.getElementById("main");
  var R = LN.revision(), S = LN.stats(), due = R.due.length + R.overdue.length, open = R.overdue.concat(R.due, R.later), name = UI.chapters([]), hist = D.get("daksha-hist").list || [];
  function n(x) { return Number(x).toLocaleString("en-IN"); }
  UI.ready();

  if (!R.all) {
    main.innerHTML = '<div class="v-wrap vr"><header class="v-ph"><div><h1>' + L("ಪುನರಾವರ್ತನೆ", "Revision") + "</h1><p>" + L("ತಪ್ಪಾದ ಪ್ರಶ್ನೆ ಮರೆಯದಂತೆ, ಸರಿಯಾದ ದಿನ ಮತ್ತೆ ಕೇಳುತ್ತೇವೆ.", "Questions you miss come back on the right day.") + '</p></div></header><section class="v-card vr-empty"><div>' +
      "<h2>" + L("ನಿಮ್ಮ ದೋಷ ಪುಸ್ತಕ ಖಾಲಿ ಇದೆ", "Your error notebook is empty") + "</h2><p>" + L("ಒಂದು ಟೆಸ್ಟ್ ಬರೆಯಿರಿ. ತಪ್ಪಾದ ಪ್ರತಿ ಪ್ರಶ್ನೆ ತಾನಾಗಿಯೇ ಇಲ್ಲಿ ಸೇರಿ 1, 3, 7, 15, 30 ಮತ್ತು 60ನೇ ದಿನ ಮತ್ತೆ ಬರುತ್ತದೆ.", "Take a test. Every wrong answer is added here and comes back on day 1, 3, 7, 15, 30 and 60.") + '</p><a class="btn btn-navy" href="/tests#daily">' + L("ಇಂದಿನ 10 ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ", "Take today's 10 questions") + "</a></div>" + ladder([0, 0, 0, 0, 0, 0, 0], 0) + "</section></div>";
    return;
  }
  var st = [0, 0, 0, 0, 0, 0, 0]; open.forEach(function (s) { st[s.st]++; });
  function ladder(a, m) {
    return '<ol class="vr-lad">' + [1, 2, 3, 4, 5, 6].map(function (k) { return '<li class="' + (a[k] ? "has" : "") + '"><b>' + a[k] + "</b><span>" + L("ದಿನ ", "Day ") + LN.DAYS[k] + "</span></li>"; }).join("") + '<li class="end"><b>' + m + "</b><span>" + L("ಕರಗತ", "Mastered") + "</span></li></ol>";
  }
  function week() {
    var d = []; for (var i = 0; i < 7; i++) { var x = LN.addDays(R.today, i); d.push([x, i ? R.later.filter(function (s) { return s.due === x; }).length : due]); }
    var mx = Math.max.apply(0, d.map(function (x) { return x[1]; }).concat(1)), W = L(["ಭಾ", "ಸೋ", "ಮಂ", "ಬು", "ಗು", "ಶು", "ಶ"], ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
    return '<div class="vr-wk">' + d.map(function (x, i) { return '<div title="' + x[0] + " · " + x[1] + '"><b>' + x[1] + '</b><i style="height:' + (x[1] ? 8 + 72 * x[1] / mx : 3) + 'px" class="' + (i ? "" : "now") + '"></i><span>' + (i ? W[new Date(x[0] + "T00:00:00Z").getUTCDay()] : L("ಇಂದು", "Today")) + "</span></div>"; }).join("") + "</div>";
  }
  function trend() {
    var h = hist.slice(-12); if (h.length < 2) return "";
    var w = 320, H = 92, X = function (i) { return 8 + i * (w - 44) / (h.length - 1); }, Y = function (p) { return 8 + (100 - p) * (H - 16) / 100; }, l = h[h.length - 1];
    return '<figure class="vr-tr"><figcaption>' + L("ಕೊನೆಯ " + h.length + " ಟೆಸ್ಟ್‌ಗಳ ಅಂಕ", "Scores in your last " + h.length + " tests") + '</figcaption><svg viewBox="0 0 ' + w + " " + H + '" role="img" aria-label="' + h.map(function (x) { return x.pct + "%"; }).join(", ") + '"><path class="g" d="M8 ' + Y(50) + "H" + (w - 36) + '"/><path class="l" d="M' + h.map(function (x, i) { return X(i) + " " + Y(x.pct); }).join("L") + '"/>' +
      h.map(function (x, i) { return '<circle cx="' + X(i) + '" cy="' + Y(x.pct) + '" r="' + (i === h.length - 1 ? 4.5 : 3) + '"/><circle class="t" cx="' + X(i) + '" cy="' + Y(x.pct) + '" r="12"><title>' + x.pct + "% · " + x.r + "/" + x.n + "</title></circle>"; }).join("") + '<text x="' + (w - 30) + '" y="' + (Y(l.pct) + 4) + '">' + l.pct + "%</text></svg></figure>";
  }
  var by = {}; open.forEach(function (s) { var b = by[s.ch] = by[s.ch] || { n: 0, rep: 0, ids: [] }; b.n++; b.rep += (s.miss || 1) > 1 ? 1 : 0; b.ids.push(s); });
  var chs = Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; }), all = false;
  var weak = Object.keys(S.byCh).map(function (c) { var b = S.byCh[c]; return { c: c, t: b.c + b.w, p: Math.round(100 * b.c / Math.max(1, b.c + b.w)) }; }).filter(function (x) { return x.t >= 5 && x.p < 70; }).sort(function (a, b) { return a.p - b.p; }).slice(0, 5);

  function draw() {
    main.innerHTML = '<div class="v-wrap vr"><header class="v-ph"><div><h1>' + L("ಪುನರಾವರ್ತನೆ", "Revision") + "</h1><p>" + L("ತಪ್ಪಾದ ಪ್ರಶ್ನೆ ಮರೆಯದಂತೆ, ಸರಿಯಾದ ದಿನ ಮತ್ತೆ ಕೇಳುತ್ತೇವೆ.", "Questions you miss come back on the right day.") + "</p></div></header>" +
      '<div class="vr-top"><section class="vr-now' + (due ? "" : " ok") + '"><p>' + L("ಇಂದು ಪುನರಾವರ್ತಿಸಬೇಕಾದವು", "Due today") + "</p><strong>" + n(due) + "</strong><span>" + (due ? (R.overdue.length ? R.overdue.length + L(" ತಡವಾಗಿವೆ · ", " overdue · ") : "") + L("ಸುಮಾರು ", "about ") + Math.max(1, Math.round(Math.min(25, due) * .7)) + L(" ನಿಮಿಷ", " min") : L("ಇಂದಿನ ಪುನರಾವರ್ತನೆ ಮುಗಿದಿದೆ", "All caught up")) + "</span>" +
      (due ? '<a class="btn" href="/tests#srs">' + L("ಪುನರಾವರ್ತನೆ ಆರಂಭಿಸಿ", "Start revision") + ic("next") + "</a>" : '<a class="btn" href="/tests#daily">' + L("ಇಂದಿನ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Take today's test") + ic("next") + "</a>") + "</section>" +
      '<section class="v-card"><h2>' + L("ಮುಂದಿನ 7 ದಿನ", "Next 7 days") + "</h2>" + week() + '</section><section class="v-card vr-acc"><h2>' + L("ನಿಖರತೆ", "Accuracy") + "</h2><div>" + UI.ring(S.acc, (S.acc || 0) + "%") + "<p><b>" + n(S.right) + "</b> " + L("ಸರಿ", "right") + "<br><b>" + n(S.wrong) + "</b> " + L("ತಪ್ಪು", "wrong") + "</p></div>" + trend() + "</section></div>" +
      '<section class="v-card vr-path"><div class="v-ch"><h2>' + L("ತಪ್ಪಿನಿಂದ ಕರಗತದವರೆಗೆ", "From mistake to mastered") + "</h2></div><p>" + L("ಪ್ರತಿ ಬಾರಿ ಸರಿಯಾದಾಗ ಪ್ರಶ್ನೆ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗುತ್ತದೆ. ತಪ್ಪಾದರೆ ಮೊದಲ ಹಂತಕ್ಕೆ ಮರಳುತ್ತದೆ.", "A right answer moves the question one step on. A wrong one sends it back to the start.") + "</p>" + ladder(st, R.mastered.length) + "</section>" +
      '<div class="vr-two"><section class="v-card"><div class="v-ch"><h2>' + L("ದೋಷ ಪುಸ್ತಕ", "Error notebook") + "</h2><span>" + open.length + " " + L("ಪ್ರಶ್ನೆ", "questions") + '</span></div><div class="vr-nb">' + chs.slice(0, all ? 999 : 6).map(function (c) {
        var b = by[c], m = name(+c);
        return '<details data-ch="' + c + '"><summary><span><b>' + esc(m.name) + "</b><small>" + (m.book ? esc(m.book) + " · " : "") + b.n + " " + L("ತಪ್ಪು", "missed") + (b.rep ? " · " + b.rep + " " + L("ಮತ್ತೆ ತಪ್ಪು", "repeated") : "") + "</small></span>" + ic("down") + '</summary><div class="qs"><div class="skel"></div></div><a class="btn btn-line btn-sm" href="/tests#srs-' + c + '">' + L("ಈ ಅಧ್ಯಾಯ ಪುನರಾವರ್ತಿಸಿ", "Revise this chapter") + "</a></details>";
      }).join("") + (chs.length > 6 && !all ? '<button type="button" class="btn btn-line btn-sm" id="vr-all">' + L("ಎಲ್ಲ " + chs.length + " ಅಧ್ಯಾಯ ತೋರಿಸಿ", "Show all " + chs.length + " chapters") + "</button>" : "") + "</div></section>" +
      '<section class="v-card"><div class="v-ch"><h2>' + L("ಗಮನ ಬೇಕಾದ ಅಧ್ಯಾಯಗಳು", "Chapters to strengthen") + "</h2></div>" + (weak.length ? '<div class="vr-weak">' + weak.map(function (x) { var m = name(+x.c); return '<a href="/tests#ch-' + x.c + '"><span><b>' + esc(m.name) + "</b><small>" + x.t + " " + L("ಉತ್ತರಗಳಲ್ಲಿ", "answers") + "</small></span><em>" + x.p + "%</em>" + UI.bar(x.p) + "</a>"; }).join("") + "</div>" : '<p class="v-empty">' + L("70%ಕ್ಕಿಂತ ಕಡಿಮೆ ಇರುವ ಅಧ್ಯಾಯ ಇಲ್ಲ.", "No chapter is below 70%.") + "</p>") + "</section></div></div>";
    var a = document.getElementById("vr-all"); if (a) a.onclick = function () { all = true; draw(); };
    main.querySelectorAll("details[data-ch]").forEach(function (d) { d.addEventListener("toggle", function () { if (d.open && !d._on) { d._on = 1; questions(d); } }); });
  }

  /* the missed questions with their answers: only the question file of that chapter's book is downloaded */
  var files = {};
  function chap(c) {                                             /* General Science: one chapter's file, the book is large */
    return files[c] = files[c] || new Promise(function (ok, no) {
      var B = window.BANKS, t = null, s = document.createElement("script");
      window.BANKS = { put: function (ch, qs) { if (window.DQ_EN) qs.forEach(window.DQ_EN); t = [{ ch: ch, qs: qs }]; } };
      s.src = "/assets/js/q/" + c + ".js" + UI.tag;
      s.onload = function () { window.BANKS = B; if (t) ok(t); else no(); }; s.onerror = function () { window.BANKS = B; no(); }; document.body.appendChild(s);
    }).catch(function (e) { delete files[c]; throw e; });
  }
  function bank(c) {
    if (c > 1800 && c < 1900) return chap(c);
    if (c > 2700 && c < 2800) return file("tests-comm").then(function () { return file("tests-mx"); });      // its index joins the Paper-2 loader
    return file(c > 2200 && c < 2300 ? "tests-sch" : c > 2100 && c < 2200 ? "tests-ec" : c > 2000 && c < 2100 ? "tests-sg" : c > 1900 && c < 2000 ? "tests-ca" : c > 1700 && c < 1800 ? "tests-ma" : c > 1500 && c < 3000 ? "tests-gk" : c > 1400 ? "tests-po" : c > 1300 ? "tests-kh" : c > 1200 ? "tests-mo" : c > 1100 ? "tests-md" : c > 1000 ? "tests-ah" : c > 600 ? "tests-comm" : c > 500 ? "tests-pr" : c > 400 ? "tests-sci" : c > 300 ? "tests-upsc" : c > 200 ? "tests-lr" : c > 100 ? "tests-india" : "tests");
  }
  function file(f) {
    return files[f] = files[f] || (window.DQ_ENP && !/^tests-(comm|mx)$/.test(f) ? DQ_ENP(f) : Promise.resolve()).then(function () { return new Promise(function (ok, no) {
      var old = window.TESTS || [], s = document.createElement("script"); window.TESTS = []; s.src = "/assets/js/" + f + ".js" + UI.tag;
      s.onload = function () { var t = window.TESTS; window.TESTS = old.concat(t); ok(t); }; s.onerror = function () { window.TESTS = old; no(); }; document.body.appendChild(s);
    }); }).catch(function (e) { delete files[f]; throw e; });
  }
  var line = Promise.resolve();                                  /* one file at a time: the files share window.TESTS */
  function questions(d) {
    var c = +d.dataset.ch, box = d.querySelector(".qs");
    line = line.then(function () { return c > 3000 ? LN.seriesQs(by[c].ids.map(function (s) { return s.id; })).then(function (m) { return [{ qs: Object.keys(m).map(function (k) { return m[k]; }) }]; }) : bank(c); }).then(function (T) { return window.COMM && COMM.secOf(c) ? COMM.load(COMM.secOf(c)).then(function () { return COMM.T; }) : T; }).then(function (T) {
      var m = {}; T.forEach(function (t) { t.qs.forEach(function (q) { m[LN.qid(q)] = q; }); });
      box.innerHTML = by[c].ids.slice(0, 8).map(function (s) {
        var q = m[s.id]; return q ? '<article>' + LN.passage(q, true) + LN.para(q, q.q) + "<b>" + ic("check") + LN.rich(q, q.o[q.a]) + "</b>" + (q.x ? "<small>" + LN.rich(q, q.x) + "</small>" : "") + "</article>" : "";
      }).join("") + (by[c].n > 8 ? '<p class="more">+' + (by[c].n - 8) + " " + L("ಇನ್ನಷ್ಟು ಪ್ರಶ್ನೆಗಳು ಟೆಸ್ಟ್‌ನಲ್ಲಿ", "more in the test") + "</p>" : "") || '<p class="v-empty">' + L("ಈ ಪ್ರಶ್ನೆಗಳು ಟೆಸ್ಟ್‌ನಲ್ಲಿ ಮಾತ್ರ ಕಾಣುತ್ತವೆ.", "These questions open in the test.") + "</p>";
    }).catch(function () { d._on = 0; box.innerHTML = '<p class="v-empty">' + L("ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಮುಚ್ಚಿ ಮತ್ತೆ ತೆರೆಯಿರಿ.", "The questions did not load. Close and open again.") + "</p>"; });
  }
  D.json("/data/pdfs.json").then(function (d) { name = UI.chapters(d.items || []); }).catch(function () {}).then(draw);
})();
