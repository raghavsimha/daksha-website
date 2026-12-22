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

  /* Current-affairs PYQs (schemes, budgets, "recently…", dated reports/news) go stale, so they are kept out of the
     Question of the Day and the daily test. They stay in chapter tests and the PYQ bank. Matched on the start of q_en. */
  var CA = ["which of the following statements are correct with reference to the blue flag", "consider the following statements about blue flag",
    "which of the following scheme/programme of the karnataka", "which flagship scheme", "the government of karnataka has recently banned",
    "name the new species of fish", "the number of tigers in karnataka as per the 2018", "india have added few wetlands",
    "which of the following waterbodies of karnataka are included in the ramsar", "recently (august, 2024)", "the government of karnataka has launched jalamrutha",
    "recently, which of the following crop", "which of the following statements are correct? (a) the government of karnataka has been a leader in promotion of millets",
    "as per the karnataka budget", "consider the following statements about turmeric", "'anugraha koduge'", "a company has modernised and restored",
    "the ministry of new and renewable energy", "the karnataka renewable energy policy", "in india's electric vehicle", "byalalu in ramanagaram",
    "as a part of 'make in india'", "the chief minister of karnataka presented the budget", "focusing on rural road development", "karnataka government decided to roll out the 'pragati",
    "during budget speech", "which of the following statements are correct? (a) european investment bank", "how many cities of karnataka are covered by atal mission",
    "the constitution (scheduled tribes) order", "which of the below mentioned town is selected under hriday", "india's nomination of the sacred ensembles",
    "consider the following properties included in the world heritage list", "karez water system", "which of the following statements are correct with reference to 10th karnataka bird",
    "which of the statement/statements is/are correct about namma smaraka", "recently 'tiger wings'", "the \"natural capital accounting", "recently, linking of which",
    "recently, which of the following states has explored", "consider the following airports", "as per tiger estimation 2014", "a new species of gecko",
    "at which of the following places, the karnataka state wildlife board has approved", "which of the following statements are correct about lion-tailed macaque",
    "consider the following statements about the india's largest helicopter", "consider the following places which are having operational registered vehicle scrapping",
    "for highways upgradation project", "on the lines of the mumbai-chennai economic corridor", "which of the following ports are being developed under the public-private",
    "consider the following statements: a. moidams", "consider the following statements about kari ishad"];
  function isCA(q) {
    var s = (q.q_en || "").replace(/\s+/g, " ").trim().toLowerCase();
    for (var i = 0; i < CA.length; i++) if (s.indexOf(CA[i]) === 0) return true;
    return false;
  }

  function pool(filter) {
    var out = [], seen = {};                    // a few questions sit in two chapters; keep the first copy only
    (window.TESTS || []).forEach(function (t) { t.qs.forEach(function (q) {
      if (!filter(t, q) || seen[q.q] || isCA(q) || q.img) return;      // figure questions need their picture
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
    var ka = pool(function (t) { return t.ch < 100; }), ind = pool(function (t) { return t.ch > 100 && t.ch < 200; });   // geography only (Land Reforms = 201+)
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
  /* the stored answer remembers which question it was for ({k, id}); an answer saved for a different question
     (e.g. the day's question was swapped) is ignored, but still counts for the streak */
  function qid(Q) { return Q ? (Q.q_en || Q.q).slice(0, 40) : ""; }
  function answerQotd(k) {
    var q = get("daksha-qotd"), t = today(), id = qid(qotd());
    if (qotdAnswer() == null) { q[t] = { k: k, id: id }; put("daksha-qotd", q); }
    return qotdAnswer();
  }
  function qotdAnswer() {
    var v = get("daksha-qotd")[today()];
    if (v == null || typeof v !== "object" || v.id !== qid(qotd())) return null;
    return v.k;
  }

  /* en = true for the English-only app interface; the website stays Kannada */
  var KN_DAYS = ["ಭಾ", "ಸೋ", "ಮಂ", "ಬು", "ಗು", "ಶು", "ಶ"], EN_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  function weekday(date, en) { var p = date.split("-"); return (en ? EN_DAYS : KN_DAYS)[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]; }
  function prettyDate(date, en) {
    var M = en ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      : ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"], p = date.split("-");
    return +p[2] + " " + M[+p[1] - 1] + " " + p[0];
  }
  /* a small 7-day strip: ✓ test done, • only QOTD, blank = missed */
  function weekHtml(en) {
    return '<div class="dweek" aria-label="' + (en ? "Last 7 days" : "ಕಳೆದ 7 ದಿನಗಳು") + '">' + week().map(function (w) {
      var c = w.test ? "t" : w.q ? "q" : "";
      return '<span class="' + c + (w.date === today() ? " now" : "") + '" title="' + w.date + (w.test ? " · " + w.test.r + "/" + w.test.n : "") + '"><i>' +
        (w.test ? "✓" : w.q ? "•" : "") + "</i><small>" + weekday(w.date, en) + "</small></span>";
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
