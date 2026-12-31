/* The game layer of the Test Series (/series/): XP and levels, stars, day streak, daily missions, badges and the mountain trail.
   Loaded before series.js, which passes its own helpers in: var G = SGAME({...}).
   Everything is worked out from the saved attempts (daksha-series), so tests written before this existed count too.
   The only new data: daksha-game { d: { "YYYY-MM-DD": questions answered that day } }   (synced, in LEARN.KEYS)
   During a test nothing here says whether an answer is right: the test stays like the real exam.
     XP      10 for each question right at the first try · full test 100, one section 30 (written again: 40 / 10) · mission 30, all three 60 more
     stars   full test finished = 1, 50 marks = 2, 75 marks = 3 (best attempt)
     streak  a day counts with 10 answered questions; one missed day a week does not break it */
window.SGAME = function (c) {
  var L = c.L, LN = c.LN, D = c.D, S = c.S, LOG = "daksha-game", DAY = 864e5, PER_DAY = 10, STAR = [0, 50, 75];
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NAMES = [["ಹೊಸ ಹೆಜ್ಜೆ", "First Step"], ["ಅಭ್ಯಾಸ", "Practice"], ["ಏಕಾಗ್ರತೆ", "Focus"], ["ಸವಾಲು", "Challenge"], ["ಛಲ", "Grit"], ["ಸಾಧನೆ", "Achievement"], ["ಪರಿಣತಿ", "Expertise"], ["ಪ್ರಭುತ್ವ", "Mastery"], ["ವಿಜಯ", "Victory"], ["ಶಿಖರ", "Summit"]];
  var IC = {
    star: '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/>',
    flame: '<path d="M12.6 2c.5 3.6 5.9 5.900 5.900 11.300A6.500 6.500 0 0 1 12 20.500a6.500 6.500 0 0 1-6.500-6.700c0-2.700 1.500-4.500 2.800-6 .2 1.500.9 2.500 1.900 3C10 7.600 10.700 4.400 12.600 2z"/>',
    flag: '<path d="M6 2.500a1 1 0 0 1 1 1V4h11.200a.8.8 0 0 1 .6 1.300L16.200 8.500l2.600 3.200a.8.8 0 0 1-.6 1.300H7v8a1 1 0 1 1-2 0v-17.500a1 1 0 0 1 1-1z"/>',
    check: '<path d="M9.600 18.200 3.900 12.500l2-2 3.700 3.700 8.500-8.500 2 2z"/>',
    bolt: '<path d="M13.500 2 5 13.500h5.500L9.500 22 19 9.800h-6z"/>',
    cup: '<path d="M7 3h10v2h3.500v2.500A4.500 4.500 0 0 1 16.400 12 5 5 0 0 1 13 14.300V17h3.500v3h-9v-3H11v-2.700A5 5 0 0 1 7.600 12a4.500 4.500 0 0 1-4.100-4.500V5H7zm0 4H5.500v.5A2.500 2.500 0 0 0 7 9.800zm10 0v2.800a2.500 2.500 0 0 0 1.500-2.300V7z"/>',
    up: '<path d="M12 3l7.500 8h-4.500v9H9v-9H4.500z"/>',
    target: '<path fill-rule="evenodd" d="M12 2.500a9.500 9.500 0 1 1 0 19 9.500 9.500 0 0 1 0-19zm0 3a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zm0 3a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7z"/>',
    peak: '<path d="M9 5l4.200 6.800L15.500 9 22 20H2z"/>'
  };
  function ic(n) { return '<svg class="sg-i" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + "</svg>"; }
  function dayOf(ts) { return new Date(+ts + 198e5).toISOString().slice(0, 10); }                 // India time
  function dayNo(d) { return Math.round(Date.parse(d + "T00:00:00Z") / DAY); }
  function need(l) { return 150 * l * (l - 1); }                                                  // XP at which level l begins: 0, 300, 900, 1800, 3000 …
  function level(xp) { var l = 1; while (xp >= need(l + 1)) l++; return l; }
  function lname(l) { var n = NAMES[Math.min(l, NAMES.length) - 1]; return L(n[0], n[1]); }
  function int(n) { return Math.round(n).toLocaleString("en-IN"); }
  function per(E) { return E.per || 100; }                                                        // questions in one test; short tests (E.per = 20) take the same share of marks for a star
  function star(E, i) { return STAR[i] * per(E) / 100; }
  function starsOf(E, r) { var m = c.net(E, c.tally(r)); return m >= star(E, 2) ? 3 : m >= star(E, 1) ? 2 : 1; }

  /* ---------- the three missions of a day (the same for every student) ---------- */
  function missions(date, d) {
    d = d || { ans: 0, list: [] };
    var n = dayNo(date), list = d.list, right = list.reduce(function (a, x) { return a + x.k.R; }, 0);
    var B = [
      [L("30 ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ", "Answer 30 questions"), d.ans, 30],
      [L("ಒಂದು ವಿಭಾಗ ಅಥವಾ ಟೆಸ್ಟ್ ಮುಗಿಸಿ", "Finish one section or test"), list.length, 1],
      [L("50 ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ", "Answer 50 questions"), d.ans, 50]
    ], C = [
      [L("ಒಂದು ವಿಭಾಗ ಅಥವಾ ಟೆಸ್ಟ್‌ನಲ್ಲಿ 60% ಸರಿ ಉತ್ತರ ನೀಡಿ", "Get 60% right in a section or test"), list.some(function (x) { return x.k.R / x.k.n >= .6; }) ? 1 : 0, 1],
      [L("ಒಂದು ಪೂರ್ಣ ಟೆಸ್ಟ್ ಮುಗಿಸಿ", "Finish one full test"), list.some(function (x) { return x.m === "all"; }) ? 1 : 0, 1],
      [L("ಮುಗಿಸಿದ ಟೆಸ್ಟ್‌ಗಳಲ್ಲಿ 25 ಸರಿ ಉತ್ತರ ಪಡೆಯಿರಿ", "Get 25 right answers in finished tests"), right, 25],
      [L("ಯಾವ ಪ್ರಶ್ನೆಯನ್ನೂ ಖಾಲಿ ಬಿಡದೆ ಒಂದು ವಿಭಾಗ ಮುಗಿಸಿ", "Finish a section with no question left blank"), list.some(function (x) { return !x.k.B; }) ? 1 : 0, 1]
    ];
    return [[L("10 ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ", "Answer 10 questions"), d.ans, PER_DAY], B[n % 3], C[n % 4]].map(function (m) { return { t: m[0], v: Math.min(m[1], m[2]), n: m[2], ok: m[1] >= m[2] }; });
  }

  /* ---------- day streak ---------- */
  function streak(days, today) {
    var A = Object.keys(days).filter(function (d) { return days[d].ans >= PER_DAY; }).map(dayNo).sort(function (a, b) { return a - b; }), t = dayNo(today);
    var run = 0, best = 0, rest = -99, last = null;                                                // rest = the day number of the last rest day used
    A.forEach(function (d) {
      var gap = last == null ? 0 : d - last;
      if (gap === 1) run++; else if (gap === 2 && d - 1 - rest >= 7) { rest = d - 1; run++; } else run = 1;
      last = d; best = Math.max(best, run);
    });
    var off = last == null ? 99 : t - last, alive = off <= 1 || (off === 2 && t - 1 - rest >= 7);
    return { now: alive ? run : 0, best: best, today: off === 0, rest: off === 2 && alive };
  }

  /* everything about the student; skip = leave this attempt (its time) out, to compare before and after a test */
  function state(skip) {
    var s = { xp: 0, right: 0, tests: 0, full: 0, max3: 0, sec90: 0, back: 0, whole: 0, any: 0, days: {}, gain: {}, ex: {} }, today = LN.today();
    function day(d) { return s.days[d] || (s.days[d] = { ans: 0, list: [] }); }
    S.exams.forEach(function (E) {
      var e = s.ex[E.id] = { t: {}, done: 0, stars: 0, last: 0 }, prev = null, order = [];
      E.tests.forEach(function (_, i) {
        var n = i + 1, A = c.attempts(E, n).filter(function (x) { return x.at !== skip && c.part(E, x.m); }), had = {}, seen = {}; if (!A.length) return;
        var T = e.t[n] = { stars: 0, best: null, secs: {} };
        A.forEach(function (x) {
          var p = c.part(E, x.m), k = c.tally(x.r), R = 0, m = c.net(E, k);
          for (var j = 0; j < p.n; j++) if (!had[p.from + j]) { had[p.from + j] = 1; if (x.r[j] === "R") R++; }
          var g = R * 10 + (x.m === "all" && !E.per ? (seen.all ? 40 : 100) : (seen[x.m] ? 10 : 30)); seen[x.m] = 1;
          s.xp += g; s.gain[x.at] = g; s.right += R; s.any++; e.last = Math.max(e.last, x.at);
          var d = day(dayOf(x.at)); d.ans += k.R + k.W; d.list.push({ m: E.per ? "short" : x.m, k: k });
          if (x.m === "all") { if (!E.per) s.full++; T.best = T.best == null ? m : Math.max(T.best, m); T.stars = Math.max(T.stars, starsOf(E, x.r)); if (!E.per) order.push({ at: x.at, m: m }); E.secs.forEach(function (z) { T.secs[z.k] = 1; if (z.n >= 10 && c.tally(x.r.slice(z.from, z.from + z.n)).R / z.n >= .9) s.sec90 = 1; }); }
          else { T.secs[x.m] = 1; if (p.n >= 10 && k.R / k.n >= .9) s.sec90 = 1; }
        });
        T.part = Object.keys(T.secs).length / E.secs.length; T.done = T.part >= 1;
        if (T.done) { e.done++; s.tests++; } e.stars += T.stars; if (T.stars === 3 && !E.per) s.max3 = 1;
      });
      order.sort(function (a, b) { return a.at - b.at; }).forEach(function (o) { if (prev && o.m - prev.m >= 10) s.back = 1; prev = o; });
      if (e.done === E.tests.length) s.whole = 1;
      for (var n = 1; n <= E.tests.length; n++) if (!(e.t[n] && e.t[n].done)) { e.next = n; break; }
    });
    var log = LN.get(LOG).d || {}; Object.keys(log).forEach(function (d) { if (/^\d{4}-\d\d-\d\d$/.test(d)) { var x = day(d); x.ans = Math.max(x.ans, +log[d] || 0); } });
    Object.keys(s.days).forEach(function (d) { var ok = missions(d, s.days[d]).filter(function (m) { return m.ok; }).length; s.xp += ok * 30 + (ok === 3 ? 60 : 0); });
    s.today = today; s.lv = level(s.xp); s.st = streak(s.days, today); s.ms = missions(today, s.days[today]);
    return s;
  }

  /* ---------- badges ---------- */
  function badges(s) {
    function b(k, i, kn, en, dkn, den, v, n) { return { k: k, i: i, t: L(kn, en), d: L(dkn, den), v: Math.min(v, n), n: n, ok: v >= n }; }
    return [
      b("first", "flag", "ಮೊದಲ ಹೆಜ್ಜೆ", "First step", "ಯಾವುದೇ ವಿಭಾಗ ಅಥವಾ ಟೆಸ್ಟ್ ಮುಗಿಸಿ", "Finish any section or test", s.any, 1),
      b("full", "target", "ಪೂರ್ಣ ಪರೀಕ್ಷೆ", "Full distance", "100 ಪ್ರಶ್ನೆಗಳ ಒಂದು ಪೂರ್ಣ ಟೆಸ್ಟ್ ಮುಗಿಸಿ", "Finish one full test of 100 questions", s.full, 1),
      b("s3", "flame", "3 ದಿನ ಸತತ", "3 days in a row", "3 ದಿನ ಸತತವಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿ", "Practise 3 days in a row", s.st.best, 3),
      b("s7", "flame", "7 ದಿನ ಸತತ", "7 days in a row", "ಒಂದು ವಾರ ಸತತವಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿ", "Practise for a week in a row", s.st.best, 7),
      b("s30", "flame", "30 ದಿನ ಸತತ", "30 days in a row", "ಒಂದು ತಿಂಗಳು ಸತತವಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿ", "Practise for a month in a row", s.st.best, 30),
      b("up", "up", "ದೊಡ್ಡ ಜಿಗಿತ", "Big jump", "ಹಿಂದಿನ ಪೂರ್ಣ ಟೆಸ್ಟ್‌ಗಿಂತ 10 ಅಂಕ ಹೆಚ್ಚು ಪಡೆಯಿರಿ", "Score 10 marks more than your previous full test", s.back, 1),
      b("sec", "bolt", "ವಿಭಾಗ ವಿಜಯ", "Section win", "ಒಂದು ವಿಭಾಗದಲ್ಲಿ 90% ಸರಿ ಉತ್ತರ ನೀಡಿ", "Get 90% right in one section", s.sec90, 1),
      b("s", "star", "ಮೂರು ನಕ್ಷತ್ರ", "Three stars", "ಪೂರ್ಣ ಟೆಸ್ಟ್‌ನಲ್ಲಿ 75 ಅಂಕ ಪಡೆಯಿರಿ", "Score 75 marks in a full test", s.max3, 1),
      b("t5", "peak", "5 ಟೆಸ್ಟ್", "5 tests", "5 ಟೆಸ್ಟ್‌ಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ", "Complete 5 tests", s.tests, 5),
      b("t10", "peak", "10 ಟೆಸ್ಟ್", "10 tests", "10 ಟೆಸ್ಟ್‌ಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ", "Complete 10 tests", s.tests, 10),
      b("r1000", "check", "1,000 ಸರಿ ಉತ್ತರ", "1,000 right", "ಮೊದಲ ಪ್ರಯತ್ನದಲ್ಲೇ 1,000 ಸರಿ ಉತ್ತರ ನೀಡಿ", "Get 1,000 questions right at the first try", s.right, 1000),
      b("all", "cup", "ಶಿಖರ ವಿಜಯ", "Summit", "ಒಂದು ಸರಣಿಯ ಎಲ್ಲಾ ಟೆಸ್ಟ್‌ಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ", "Complete every test of one series", s.whole, 1)
    ];
  }
  function badgeCard(s) {
    var B = badges(s), got = B.filter(function (b) { return b.ok; }).length;
    return '<div class="sg-card sg-badges"><div class="sg-h"><h2>' + L("ನಿಮ್ಮ ಪದಕಗಳು", "Your badges") + "</h2><span>" + got + " / " + B.length + '</span></div><ul>' + B.map(function (b) {
      return '<li class="' + (b.ok ? "ok" : "") + '"><i class="md">' + ic(b.i) + "</i><div><b>" + b.t + "</b><small>" + b.d + (!b.ok && b.n > 1 && b.v ? " · " + int(b.v) + "/" + int(b.n) : "") + "</small></div>" + (b.ok ? '<span class="sr">' + L("ಪಡೆದಿದ್ದೀರಿ", "Earned") + "</span>" : "") + "</li>";
    }).join("") + "</ul></div>";
  }

  /* ---------- level, streak, missions ---------- */
  function shield(l) { return '<span class="sg-lv" aria-hidden="true"><svg viewBox="0 0 48 54"><path d="M24 1.500 45.500 9v18.500C45.500 40 36.500 48.500 24 52.500 11.500 48.500 2.500 40 2.500 27.500V9z"/></svg><b>' + l + "</b></span>"; }
  function xpBar(xp) {
    var l = level(xp), a = need(l), b = need(l + 1);
    return '<div class="sg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + (b - a) + '" aria-valuenow="' + (xp - a) + '" aria-label="' + L("ಮುಂದಿನ ಹಂತಕ್ಕೆ XP", "XP to the next level") + '"><i style="width:' + Math.max(2, 100 * (xp - a) / (b - a)) + '%"></i></div><small>' + L("ಹಂತ " + (l + 1) + " ತಲುಪಲು ಇನ್ನೂ " + int(b - xp) + " XP ಬೇಕು", int(b - xp) + " XP to Level " + (l + 1)) + "</small>";
  }
  function week(s) {
    var t = dayNo(s.today), W = L("ಭಾ ಸೋ ಮಂ ಬು ಗು ಶು ಶ", "S M T W T F S").split(" "), h = "";
    for (var i = 6; i >= 0; i--) {
      var iso = new Date((t - i) * DAY).toISOString().slice(0, 10), on = s.days[iso] && s.days[iso].ans >= PER_DAY;
      h += '<span class="' + (on ? "on" : "") + (i ? "" : " now") + '"><i>' + (on ? ic("check") : "") + "</i>" + W[new Date((t - i) * DAY).getUTCDay()] + "</span>";
    }
    return '<div class="sg-week" aria-hidden="true">' + h + "</div>";
  }
  function hud(s) {
    var n = s.st.now, msg = s.st.today ? L("ಇಂದಿನ ಅಭ್ಯಾಸ ಆಯಿತು. ನಾಳೆ ಮತ್ತೆ ಬನ್ನಿ.", "Today is done. Come back tomorrow.") : s.st.rest ? L("ನಿನ್ನೆಯ ದಿನವನ್ನು ವಿಶ್ರಾಂತಿ ದಿನವಾಗಿ ಎಣಿಸಲಾಗಿದೆ. ಇಂದು 10 ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.", "Yesterday counted as your rest day. Answer 10 questions today.") : n ? L("ಸತತ ದಿನಗಳನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು ಇಂದು 10 ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.", "Answer 10 questions today to keep it going.") : L("ಸತತ ಅಭ್ಯಾಸ ಆರಂಭಿಸಲು ಇಂದು 10 ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.", "Answer 10 questions today to start a streak.");
    return '<div class="sg-hud" role="group" aria-label="' + L("ನಿಮ್ಮ ಪ್ರಗತಿ", "Your progress") + '"><div class="l">' + shield(s.lv) + "<div><b>" + L("ಹಂತ ", "Level ") + s.lv + " · " + lname(s.lv) + '</b><span class="tot">' + int(s.xp) + " XP</span>" + xpBar(s.xp) + '</div></div><div class="r"><div class="fl' + (s.st.today ? " on" : "") + '">' + ic("flame") + "<b>" + n + "</b><span>" + L("ದಿನ ಸತತ", "day streak") + "</span></div>" + week(s) + "<small>" + msg + "</small></div></div>";
  }
  function missionCard(s) {
    var ok = s.ms.filter(function (m) { return m.ok; }).length;
    return '<div class="sg-card sg-ms"><div class="sg-h"><h2>' + L("ಇಂದಿನ ಗುರಿಗಳು", "Today's missions") + "</h2><span>" + ok + " / 3</span></div><ul>" + s.ms.map(function (m) {
      return '<li class="' + (m.ok ? "ok" : "") + '"><i>' + (m.ok ? ic("check") : "") + "</i><div><b>" + m.t + "</b>" + (m.n > 1 ? '<div class="sg-bar"><i style="width:' + 100 * m.v / m.n + '%"></i></div>' : "") + "</div><em>" + (m.ok || m.n === 1 ? "+30 XP" : m.v + "/" + m.n) + "</em></li>";
    }).join("") + '</ul><p>' + (ok === 3 ? L("ಮೂರೂ ಗುರಿ ಪೂರ್ಣ! 60 XP ಬೋನಸ್ ಸಿಕ್ಕಿದೆ. ನಾಳೆ ಹೊಸ ಗುರಿಗಳು ಬರುತ್ತವೆ.", "All three done! You earned 60 bonus XP. New missions come tomorrow.") : L("ಮೂರನ್ನೂ ಪೂರ್ಣಗೊಳಿಸಿದರೆ 60 XP ಬೋನಸ್.", "Finish all three for 60 bonus XP.")) + "</p></div>";
  }

  /* ---------- exam cards on the first page ---------- */
  var HUE = { "kea-fda-sda-1": 160, "kea-fda-sda-2": 212, "kea-je-civil": 205, "kea-aao": 142, "gpstr-1": 250, "gpstr-2": 275, "gpstr-kannada": 330, "gpstr-cst": 220, "kea-gc-comm": 185, "kea-beat-forester": 158, "kea-ieo": 22, "kea-ieo-hard": 352 };
  function starRow(n) { return '<span class="sg-st" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? "on" : "") + '">' + ic("star") + "</i>"; }).join("") + "</span>"; }
  function examCard(E, s) {
    var e = s.ex[E.id], N = E.tests.length, p = e.done / N, x = 8 + 42 * p, y = (80 - 1.28 * x) / .84;       // the flag climbs the left slope
    return '<a class="sg-ex" href="#' + E.id + '" style="--h:' + (HUE[E.id] == null ? 235 : HUE[E.id]) + '"><div class="pic"><svg viewBox="0 0 100 84" preserveAspectRatio="none" aria-hidden="true"><path class="b" d="M0 84V50L16 34l12 12L42 28l14 14 18-22 14 18 12-10v56z"/><path class="f" d="M0 84V80L50 16l50 64v4z"/><path class="s" d="M50 16 60.500 29.500 55.500 33 51 28l-5 6-5.500-5.500z"/></svg>' +
      '<span class="fg" style="left:' + x + "%;top:" + y + '%">' + ic("flag") + '</span><span class="bd">' + E.body + "</span></div><div class=\"tx\"><h2>" + c.nm(E) + "</h2><p>" + (E.about ? c.nm(E.about) : E.secs.map(c.nm).join(" · ")) + '</p><div class="sg-bar"><i style="width:' + 100 * p + '%"></i></div><div class="ft"><span>' + (e.last ? L(e.done + "/" + N + " ಟೆಸ್ಟ್ ಪೂರ್ಣ", e.done + "/" + N + " tests done") + (e.stars ? " · " + e.stars + " ★" : "") : N + L(" ಟೆಸ್ಟ್ · ", " tests · ") + int(N * per(E)) + (E.mixed ? L(" ಪ್ರಶ್ನೆ · ಉಚಿತ", " questions · free") : L(" ನೈಜ PYQ · ಉಚಿತ", " real PYQs · free"))) + "</span><b>" + (e.last ? L("ಮುಂದುವರಿಸಿ", "Continue") : L("ಆರಂಭಿಸಿ", "Start")) + " →</b></div></div></a>";
  }
  function hub(X, s) {
    X = X.map(function (E, i) { return { E: E, i: i, l: s.ex[E.id].last }; }).sort(function (a, b) { return b.l - a.l || a.i - b.i; }).map(function (o) { return o.E; });      // the exam written last comes first
    return '<div class="sg-hub' + (s.any ? "" : " fresh") + '">' + hud(s) + '<div class="sg-exs">' + X.map(function (E) { return examCard(E, s); }).join("") + '</div><div class="sg-side">' + missionCard(s) + badgeCard(s) + "</div></div>";
  }

  /* ---------- the mountain of one exam: test 1 at the foot, the last test below the summit ---------- */
  function trail(E, s) {
    var e = s.ex[E.id], N = E.tests.length, rows = Math.ceil(N / 5), H = 178 + rows * 100, P = [];
    for (var i = 0; i < N; i++) { var r = Math.floor(i / 5), k = i % 5, half = 41 - r * 1.2; P.push({ x: 50 + (r % 2 ? 1 : -1) * (half - k * half / 2), y: H - 58 - r * 100 - k * 5, r: r }); }
    function path(n) {                                                                              // through the first n tests
      return P.slice(0, n).map(function (p, i) {
        var q = P[i - 1]; if (!i) return "M" + p.x + " " + p.y; if (q.r === p.r) return "L" + p.x + " " + p.y;
        var o = q.x > 50 ? 6 : -6; return "C" + (q.x + o) + " " + (q.y - 20) + " " + (p.x + o) + " " + (p.y + 20) + " " + p.x + " " + p.y;
      }).join("") + (n >= N ? "Q" + (P[N - 1].x > 50 ? 62 : 38) + " 150 50 62" : "");
    }
    var upto = e.next || N, share = e.done / N, all = !e.next;
    return '<div class="sg-mt ' + (share >= .7 ? "day" : share >= .3 ? "dawn" : "night") + '" style="height:' + H + 'px"><svg viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path class="r1" d="M0 ' + H + "V170L14 118 26 146 40 96 54 140 70 92 84 134 100 104V" + H + 'z"/><path class="r2" d="M0 ' + H + "V196L10 164 26 138 38 98 50 58 61 96 74 134 90 160 100 190V" + H + 'z"/><path class="sn" d="M50 58 61 96 56 110 52.500 98 48 114 43.500 100 38 98z"/>' +
      '<path class="tr" d="' + path(N) + '"/><path class="go" d="' + path(all ? N : upto) + '"/></svg><span class="sg-top' + (all ? " on" : "") + '">' + ic("flag") + "</span>" +
      P.map(function (p, i) {
        var n = i + 1, T = e.t[n], next = n === e.next, camp = n % 5 === 0;
        var say = L("ಟೆಸ್ಟ್ ", "Test ") + n + ", " + (E.names ? L(E.names[i][0], E.names[i][1]) + ", " : "") + (T && T.best != null ? L("ಅತ್ಯುತ್ತಮ ಅಂಕ ", "best score ") + c.num(T.best) + ", " + T.stars + L(" ನಕ್ಷತ್ರ", T.stars === 1 ? " star" : " stars") : T ? Object.keys(T.secs).length + "/" + E.secs.length + L(" ವಿಭಾಗ ಪೂರ್ಣ", " sections done") : L("ಇನ್ನೂ ಆರಂಭಿಸಿಲ್ಲ", "not started"));
        return '<a class="sg-n' + (T && T.done ? " done" : T ? " part" : "") + (next ? " next" : "") + (camp ? " camp" : "") + (p.x > 80 ? " er" : p.x < 20 ? " el" : "") + '" href="#' + E.id + "/t" + n + '" style="left:' + p.x.toFixed(2) + "%;top:" + p.y + "px;--p:" + (T ? Math.round(100 * T.part) : 0) + '%" aria-label="' + c.esc(say) + '">' + (next ? '<em>' + (T ? L("ಮುಂದುವರಿಸಿ", "Continue") : n === 1 ? L("ಆರಂಭ", "Start") : L("ಮುಂದಿನದು", "Next")) + "</em>" : camp ? "<em>" + L("ಶಿಬಿರ ", "Camp ") + n / 5 + "</em>" : "") + "<b>" + n + "</b>" + (T && T.stars ? starRow(T.stars) : "") + "</a>";
      }).join("") + "</div>";
  }
  function goalText(E, n, s) {                                                                       // what to aim at in the next test
    var A = []; E.tests.forEach(function (_, i) { c.attempts(E, i + 1).forEach(function (x) { if (x.m === "all") A.push(x); }); });
    A.sort(function (a, b) { return b.at - a.at; });
    var T = s.ex[E.id].t[n];
    if (T && !T.done) { var l = E.secs.length - Object.keys(T.secs).length; return L("ಈ ಟೆಸ್ಟ್ ಪೂರ್ಣಗೊಳಿಸಲು ಇನ್ನೂ " + l + " ವಿಭಾಗ ಬಾಕಿ.", l + (l === 1 ? " section" : " sections") + " left to complete this test."); }
    if (!A.length && E.per) return L(E.per + " ಪ್ರಶ್ನೆ, " + E.mins + " ನಿಮಿಷ. ಮಧ್ಯದಲ್ಲಿ ನಿಲ್ಲಿಸಿ ನಂತರ ಮುಂದುವರಿಸಬಹುದು.", E.per + " questions, " + E.mins + " minutes. You can stop midway and continue later.");
    if (!A.length && E.full) return L("100 ಪ್ರಶ್ನೆ, 2 ಗಂಟೆ. ಒಂದೇ ಬಾರಿಗೆ ಕುಳಿತು ಪೂರ್ಣ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.", "100 questions, 2 hours. Sit once and write the whole paper.");
    if (!A.length) return L("ಪೂರ್ಣ ಟೆಸ್ಟ್ ಅಥವಾ ಒಂದು ಚಿಕ್ಕ ವಿಭಾಗದಿಂದ ಆರಂಭಿಸಿ. ಮಧ್ಯದಲ್ಲಿ ನಿಲ್ಲಿಸಿ ನಂತರ ಮುಂದುವರಿಸಬಹುದು.", "Start with the full test or one short section. You can stop midway and continue later.");
    var m = c.net(E, c.tally(A[0].r)), up = E.per ? 2 : 5; if (E.per) return L("ಕಳೆದ ಟೆಸ್ಟ್: " + c.num(m) + "/" + E.per + " ಅಂಕ. ಈ ಬಾರಿಯ ಗುರಿ: " + Math.min(E.per, Math.max(1, Math.floor(m) + up)) + ".", "Your last test: " + c.num(m) + "/" + E.per + " marks. This time, aim for " + Math.min(E.per, Math.max(1, Math.floor(m) + up)) + ".");
    return m >= 100 ? L("ಕಳೆದ ಬಾರಿ 100 ಅಂಕ! ಅದನ್ನೇ ಉಳಿಸಿಕೊಳ್ಳಿ.", "You scored 100 last time. Hold it there.") : L("ಕಳೆದ ಪೂರ್ಣ ಟೆಸ್ಟ್: " + c.num(m) + " ಅಂಕ. ಈ ಬಾರಿಯ ಗುರಿ: " + Math.min(100, Math.floor(m) + 5) + ".", "Your last full test: " + c.num(m) + " marks. This time, aim for " + Math.min(100, Math.floor(m) + 5) + ".");
  }
  function tests(E, s, list, resume) {
    var e = s.ex[E.id], N = E.tests.length, n = e.next;
    var cta = n ? '<div class="sg-next"><div><small>' + L("ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆ", "Your next step") + "</small><h2>" + L("ಟೆಸ್ಟ್ ", "Test ") + n + (E.names ? ": " + L(E.names[n - 1][0], E.names[n - 1][1]) : "") + "</h2><p>" + goalText(E, n, s) + '</p></div><a class="btn btn-gold" href="#' + E.id + "/t" + n + '">' + (e.t[n] ? L("ಮುಂದುವರಿಸಿ", "Continue") : L("ಆರಂಭಿಸಿ", "Start")) + " →</a></div>"
      : '<div class="sg-next"><div><small>' + L("ಶಿಖರ ತಲುಪಿದ್ದೀರಿ", "You reached the summit") + "</small><h2>" + L("ಎಲ್ಲಾ " + N + " ಟೆಸ್ಟ್ ಪೂರ್ಣ", "All " + N + " tests done") + "</h2><p>" + L("ಕಡಿಮೆ ನಕ್ಷತ್ರ ಇರುವ ಟೆಸ್ಟ್‌ಗಳನ್ನು ಮತ್ತೆ ಬರೆದು ಮೂರು ನಕ್ಷತ್ರ ಪಡೆಯಿರಿ.", "Write the tests with fewer stars again and take them to three.") + "</p></div></div>";
    return '<div class="sg-exam"><div class="a">' + (resume || cta) + '<div class="sg-sum"><span><b>' + e.done + "/" + N + "</b> " + L("ಟೆಸ್ಟ್ ಪೂರ್ಣ", "tests done") + "</span><span><b>" + e.stars + "/" + N * 3 + "</b> " + L("ನಕ್ಷತ್ರ", "stars") + "</span><span>" + L("★ ಮುಗಿಸಿದರೆ · ★★ " + star(E, 1) + " ಅಂಕ · ★★★ " + star(E, 2) + " ಅಂಕ", "★ finished · ★★ " + star(E, 1) + " marks · ★★★ " + star(E, 2) + " marks") + "</span></div>" + trail(E, s) + '</div><div class="z">' + hud(s) + missionCard(s) + list + "</div></div>";
  }

  /* before a test: what the stars need, and the best score so far */
  function goal(E, n) {
    var s = state(), T = s.ex[E.id].t[n], best = T && T.best;
    return '<div class="sg-card sg-goal"><ol>' + [E.per ? L("ಟೆಸ್ಟ್ ಮುಗಿಸಿ", "Finish the test") : L("ಪೂರ್ಣ ಟೆಸ್ಟ್ ಮುಗಿಸಿ", "Finish the full test"), L(star(E, 1) + " ಅಂಕ", star(E, 1) + " marks"), L(star(E, 2) + " ಅಂಕ", star(E, 2) + " marks")].map(function (t, i) { return '<li class="' + (T && T.stars > i ? "on" : "") + '"><span>' + new Array(i + 2).join(ic("star")) + "</span>" + t + "</li>"; }).join("") + "</ol><p>" + (best != null ? L("ನಿಮ್ಮ ಅತ್ಯುತ್ತಮ ಅಂಕ: ", "Your best score: ") + "<b>" + c.num(best) + "</b>" : goalText(E, n, s)) + "</p></div>";
  }

  /* ---------- while writing: stages of 10 questions, and the day's count ---------- */
  function stages(cur) {
    var n = cur.qs.length, h = "", k = Math.floor(cur.i / 10), done = 0, N = Math.ceil(n / 10), left = 0;
    for (var g = 0; g < N; g++) {
      var A = cur.a.slice(g * 10, g * 10 + 10), m = A.filter(function (x) { return x !== "-"; }).length; if (m === A.length) done++; if (g === k) left = A.length - m;
      h += '<i class="' + (m === A.length ? "ok" : "") + (g === k ? " now" : "") + '"><b style="width:' + 100 * m / A.length + '%"></b></i>';
    }
    return '<div class="sg-lap"><span>' + L("ಘಟ್ಟ ", "Stage ") + (k + 1) + "/" + N + '</span><div aria-hidden="true">' + h + "</div><span>" + (done === N ? L("ಎಲ್ಲಾ ಘಟ್ಟ ಪೂರ್ಣ", "All stages done") : left ? L("ಇನ್ನೂ " + left, left + " to go") : L("ಈ ಘಟ್ಟ ಪೂರ್ಣ", "Stage done")) + "</span></div>";
  }
  function mark(cur, was, now) {                                                                    // one question was marked for the first time
    if (was !== "-" || now === "-") return;
    var msg = "", g = Math.floor(cur.i / 10), A = cur.a.slice(g * 10, g * 10 + 10), n = Math.ceil(cur.qs.length / 10);
    if (A.indexOf("-") < 0) msg = n - g - 1 ? L("ಘಟ್ಟ " + (g + 1) + " ಪೂರ್ಣ. ಮುಂದುವರಿಯಿರಿ!", "Stage " + (g + 1) + " done. Keep climbing!") : L("ಕೊನೆಯ ಘಟ್ಟ ಪೂರ್ಣ!", "Last stage done!");
    if (now !== "5") {
      cur.cnt = cur.cnt || {};
      if (!cur.cnt[cur.i]) {
        cur.cnt[cur.i] = 1; var o = LN.get(LOG), d = o.d || (o.d = {}), t = LN.today(); d[t] = (d[t] || 0) + 1; LN.put(LOG, o);
        if (d[t] === PER_DAY) { var s = state().st.now; msg = L("ಇಂದಿನ 10 ಪ್ರಶ್ನೆ ಪೂರ್ಣ. ಸತತ " + s + " ದಿನ. +30 XP", "10 questions today. Streak: " + s + (s === 1 ? " day" : " days") + ". +30 XP"); }
      }
    }
    if (msg) D.toast(msg);
  }

  /* ---------- after a test ---------- */
  function result(E, n, x) {
    var fresh = Date.now() - x.at < 6e4 && !result[x.at], s = state(), k = c.tally(x.r), m = c.net(E, k), full = x.m === "all", st = full ? starsOf(E, x.r) : 0; result[x.at] = 1;
    var b4 = fresh ? state(x.at) : null, gain = b4 ? s.xp - b4.xp : s.gain[x.at] || 0, up = b4 && s.lv > b4.lv, T = s.ex[E.id].t[n], nx = s.ex[E.id].next, left = E.secs.filter(function (z) { return !T.secs[z.k]; });
    var had = b4 ? badges(b4) : [], won = b4 ? badges(s).filter(function (b, i) { return b.ok && !had[i].ok; }) : [], goalN = st === 1 ? star(E, 1) : st === 2 ? star(E, 2) : 0;
    var line = full ? (goalN ? L((st + 1) + " ನಕ್ಷತ್ರಕ್ಕೆ ಇನ್ನೂ " + c.num(goalN - m) + " ಅಂಕ ಬೇಕು.", c.num(goalN - m) + " more marks for " + (st + 1) + " stars.") : L("ಅತ್ಯುತ್ತಮ! ಮೂರೂ ನಕ್ಷತ್ರ ನಿಮ್ಮದು.", "Excellent. All three stars are yours.")) : left.length ? L("ಟೆಸ್ಟ್ " + n + " ಪೂರ್ಣಗೊಳಿಸಲು ಇನ್ನೂ " + left.length + " ವಿಭಾಗ ಬಾಕಿ.", left.length + (left.length === 1 ? " section" : " sections") + " left to complete Test " + n + ".") : L("ಟೆಸ್ಟ್ " + n + "ರ ಎಲ್ಲಾ ವಿಭಾಗಗಳೂ ಪೂರ್ಣ.", "Every section of Test " + n + " is done.");
    var go = !full && left.length ? [n, L("ಮುಂದಿನ ವಿಭಾಗ", "Next section")] : nx ? [nx, L("ಟೆಸ್ಟ್ " + nx + " ಕ್ಕೆ ಹೋಗಿ", "Go to Test " + nx)] : null, rev = D.APP ? "/app/#revise" : "/revise/";
    return '<div class="sg-win' + (fresh ? " fresh" : "") + '"><div class="t">' + (full ? '<div class="sg-big" role="img" aria-label="' + st + L(" ನಕ್ಷತ್ರ", " of 3 stars") + '">' + starRow(st) + "</div>" : '<div class="sg-big one" aria-hidden="true">' + ic("flag") + "</div>") + "<h2>" + (up ? L("ಹಂತ " + s.lv + " ತಲುಪಿದ್ದೀರಿ!", "You reached Level " + s.lv + "!") : full ? L("ಟೆಸ್ಟ್ " + n + " ಪೂರ್ಣ", "Test " + n + " complete") : L("ವಿಭಾಗ ಪೂರ್ಣ", "Section complete")) + "</h2><p>" + line + "</p></div>" +
      '<div class="x"><div class="g"><b>+' + int(gain) + ' XP</b><span>' + L("ಹಂತ ", "Level ") + s.lv + " · " + lname(s.lv) + "</span></div>" + xpBar(s.xp) + '<ul class="ch">' + (s.st.now ? "<li>" + ic("flame") + L("ಸತತ " + s.st.now + " ದಿನ", s.st.now + " day streak") + "</li>" : "") + (fresh ? "<li>" + ic("target") + L("ಇಂದಿನ ಗುರಿ ", "Missions ") + s.ms.filter(function (z) { return z.ok; }).length + "/3</li>" : "") + won.map(function (b) { return '<li class="nw">' + ic(b.i) + L("ಹೊಸ ಪದಕ: ", "New badge: ") + b.t + "</li>"; }).join("") + "</ul></div>" +
      '<div class="b">' + (go ? '<a class="btn btn-gold" href="#' + E.id + "/t" + go[0] + '">' + go[1] + " →</a>" : '<a class="btn btn-gold" href="#' + E.id + '">' + L("ಶಿಖರ ನೋಡಿ", "See your summit") + " →</a>") + (k.W ? '<button type="button" class="btn btn-line" id="sg-rv">' + L(k.W + " ತಪ್ಪುಗಳನ್ನು ನೋಡಿ", "See " + k.W + (k.W === 1 ? " mistake" : " mistakes")) + "</button>" : "") + (fresh && k.W ? '<p>' + L("ಈ ತಪ್ಪುಗಳು ನಾಳೆಯಿಂದ ", "These mistakes come back from tomorrow in ") + '<a href="' + rev + '">' + L("ಪುನರಾವರ್ತನೆಯಲ್ಲಿ", "Revision") + "</a>" + L(" ಮತ್ತೆ ಬರುತ್ತವೆ.", ".") + "</p>" : "") + "</div></div>";
  }
  function afterResult() {
    var b = document.getElementById("sg-rv"), w = document.querySelector(".sg-win.fresh"); if (b) b.onclick = function () { document.getElementById("rvw").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); };
    if (!w || calm) return;
    var box = document.createElement("div"), C = ["#F59E0B", "#4F46E5", "#10B981", "#F43F5E", "#38BDF8"], h = ""; box.className = "sg-conf"; box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 44; i++) h += '<i style="left:' + (i * 37 % 100) + "%;background:" + C[i % 5] + ";animation-delay:" + (i % 11) * .07 + "s;animation-duration:" + (1.9 + (i % 7) * .22) + 's"></i>';
    box.innerHTML = h; document.body.appendChild(box); setTimeout(function () { box.remove(); }, 4500);
  }

  return { state: state, hub: hub, tests: tests, goal: goal, stages: stages, mark: mark, result: result, afterResult: afterResult, level: level, need: need, streak: streak, missions: missions, badges: badges };
};
