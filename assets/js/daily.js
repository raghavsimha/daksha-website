/* Daily practice: one Question of the Day (a PYQ) and a 10-question daily test, the same for every student on a
   given Indian date. Questions come from window.TESTS (tests.js + tests-india.js). Each pool is walked in a fixed
   seeded order, so nothing repeats until the pool is used up. Results stay on this device (localStorage):
   daksha-daily = { "YYYY-MM-DD": { r: right, n: total, pct } }   (first attempt of the day)
   daksha-qotd  = { "YYYY-MM-DD": chosenOption }                     */
(function () {
  var EPOCH = Date.UTC(2026, 11, 1);           // day 0 = 1 Dec 2026
  var PER_BOOK = 5;                             // 5 Karnataka + 5 India = 10 questions a day

  function today() {
    try { return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); }
    catch (e) { var d = new Date(Date.now() + 5.5 * 3600e3); return d.toISOString().slice(0, 10); }
  }
  function dayNo(date) { var p = date.split("-"); return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - EPOCH) / 864e5); }
  function addDays(date, k) { var p = date.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) + k * 864e5); return d.toISOString().slice(0, 10); }

  /* seeded shuffle (mulberry32) — identical on every device */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function order(n, seed) { var a = [], r = rng(seed), i; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function pool(filter) {
    var out = [], seen = {};                    // a few questions sit in two chapters; keep the first copy only
    (window.TESTS || []).forEach(function (t) { t.qs.forEach(function (q) {
      if (!filter(t, q) || seen[q.q]) return;
      seen[q.q] = 1; out.push(Object.assign({ ch: t.ch }, q));
    }); });
    return out;
  }
  function take(list, seed, start, k) {
    if (!list.length) return [];
    var o = order(list.length, seed), res = [];
    for (var i = 0; i < Math.min(k, list.length); i++) res.push(list[o[(start + i) % list.length]]);
    return res;
  }

  function set(date) {
    var d = dayNo(date || today());
    var ka = pool(function (t) { return t.ch < 100; }), ind = pool(function (t) { return t.ch > 100; });
    var a = take(ka, 1729, d * PER_BOOK, PER_BOOK), b = take(ind, 2718, d * PER_BOOK, PER_BOOK), out = [];
    for (var i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); }
    return out;
  }
  function qotd(date) {
    var p = pool(function (t, q) { return !!q.pyq; });
    return take(p, 4242, dayNo(date || today()), 1)[0] || null;
  }

  function get(k) { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(right, n) {
    var d = get("daksha-daily"), t = today();
    if (!d[t]) { d[t] = { r: right, n: n, pct: Math.round(100 * right / n) }; put("daksha-daily", d); return true; }
    return false;                               // only the first attempt of the day counts
  }
  function done(date) { return get("daksha-daily")[date || today()] || null; }
  /* streak = consecutive days with a daily test (or QOTD) ending today, or yesterday if today isn't done yet */
  function streak() {
    var d = get("daksha-daily"), q = get("daksha-qotd"), t = today(), n = 0;
    function any(x) { return d[x] || q[x] != null; }
    var cur = any(t) ? t : addDays(t, -1);
    while (any(cur)) { n++; cur = addDays(cur, -1); }
    return n;
  }
  function week() {
    var d = get("daksha-daily"), q = get("daksha-qotd"), t = today(), out = [];
    for (var i = 6; i >= 0; i--) { var x = addDays(t, -i); out.push({ date: x, test: d[x] || null, q: q[x] != null }); }
    return out;
  }
  function answerQotd(k) { var q = get("daksha-qotd"), t = today(); if (q[t] == null) { q[t] = k; put("daksha-qotd", q); } return q[t]; }
  function qotdAnswer() { var v = get("daksha-qotd")[today()]; return v == null ? null : v; }

  var KN_DAYS = ["ಭಾ", "ಸೋ", "ಮಂ", "ಬು", "ಗು", "ಶು", "ಶ"];
  function weekday(date) { var p = date.split("-"); return KN_DAYS[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]; }
  function prettyDate(date) {
    var M = ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"], p = date.split("-");
    return +p[2] + " " + M[+p[1] - 1] + " " + p[0];
  }
  /* a small 7-day strip: ✓ test done, • only QOTD, blank = missed */
  function weekHtml() {
    return '<div class="dweek" aria-label="ಕಳೆದ 7 ದಿನಗಳು">' + week().map(function (w) {
      var c = w.test ? "t" : w.q ? "q" : "";
      return '<span class="' + c + (w.date === today() ? " now" : "") + '" title="' + w.date + (w.test ? " · " + w.test.r + "/" + w.test.n : "") + '"><i>' +
        (w.test ? "✓" : w.q ? "•" : "") + "</i><small>" + weekday(w.date) + "</small></span>";
    }).join("") + "</div>";
  }
  function shareText(r, n, s) {
    return "ದಕ್ಷ ದೈನಂದಿನ ಟೆಸ್ಟ್ · " + prettyDate(today()) + "\nನನ್ನ ಅಂಕ: " + r + "/" + n + (s > 1 ? " · 🔥 " + s + " ದಿನಗಳ ಸರಣಿ" : "") +
      "\nನೀವೂ ಇಂದಿನ 10 ಪ್ರಶ್ನೆಗಳನ್ನು ಉಚಿತವಾಗಿ ಬರೆಯಿರಿ 👇";
  }
  function shareLinks(text, url) {
    url = url || location.origin + "/tests#daily";
    return '<a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text + "\n" + url) + '">WhatsApp</a>' +
      '<a class="btn btn-tg" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(url) + "&text=" + encodeURIComponent(text) + '">Telegram</a>';
  }

  window.DAILY = { today: today, set: set, qotd: qotd, record: record, done: done, streak: streak, week: week, weekHtml: weekHtml,
    answerQotd: answerQotd, qotdAnswer: qotdAnswer, prettyDate: prettyDate, shareText: shareText, shareLinks: shareLinks, N: PER_BOOK * 2 };
})();
