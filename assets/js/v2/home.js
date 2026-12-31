/* Daksha 2.0 home dashboard. Rearranges the V1 home page: the question of the day (home.js + daily.js), library and
   current-affairs data are the same; this file only builds the new layout around them. It runs before the question files (index.html), so the page shows early. */
(function () {
  var UI = window.DUI, D = window.D, LN = window.LEARN, DY = window.DAILY, ic = UI.icon, esc = D.esc, L = UI.L, main = document.getElementById("main");
  if (D.APP) { UI.ready(); return; }
  var qotd = document.getElementById("qotd"), S = LN.stats(), R = LN.revision(), due = R.due.length + R.overdue.length, MG = D.get("daksha-mind");
  function tx(id) { var e = document.getElementById(id); return e ? e.textContent : "—"; }
  var counts = { q: tx("st-q"), p: tx("st-pyq"), b: tx("st-pdf"), m: tx("st-map") };      /* home.js fills these later, by id */
  var hr = +new Date().toLocaleString("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kolkata" });
  var hi = hr < 12 ? "ಶುಭೋದಯ" : hr < 17 ? "ಶುಭ ಮಧ್ಯಾಹ್ನ" : "ಶುಭ ಸಂಜೆ";

  var ready = false;                                            /* before the questions are here, any answer saved today counts as answered */
  function plan() {
    var a = ready ? DY.qotdAnswer() : (D.get("daksha-qotd")[DY.today()] || null), d = DY.done(), rows = [
      ["#qotd-sec", "ಇಂದಿನ ಪ್ರಶ್ನೆ", a != null ? "ಉತ್ತರಿಸಿದ್ದೀರಿ" : "ಒಂದು PYQ · 1 ನಿಮಿಷ", a != null],
      ["/tests#daily", "ದೈನಂದಿನ ಟೆಸ್ಟ್", d ? "ಅಂಕ " + d.r + "/" + d.n : DY.N + " ಪ್ರಶ್ನೆ · 10 ನಿಮಿಷ", !!d],
      due ? ["/revise/", "ಪುನರಾವರ್ತನೆ", due + " ಪ್ರಶ್ನೆ ಇಂದು ಬಾಕಿ", false] : R.all ? ["/revise/", "ಪುನರಾವರ್ತನೆ", "ಇಂದು ಬಾಕಿ ಇಲ್ಲ", true] : ["/library/", "ಒಂದು ಅಧ್ಯಾಯ ಓದಿ", "ಪುಸ್ತಕ ಆರಿಸಿ", false]];
    var nx = rows.filter(function (r) { return !r[3]; })[0];
    return '<ol class="vh-plan">' + rows.map(function (r, i) {
      return '<li><a href="' + r[0] + '" class="' + (r[3] ? "done" : r === nx ? "now" : "") + '"><i>' + (r[3] ? ic("check") : i + 1) + "</i><span><b>" + r[1] + "</b><small>" + r[2] + "</small></span>" + ic("next") + "</a></li>";
    }).join("") + "</ol>" + (nx ? "" : '<p class="vh-all">ಇಂದಿನ ಗುರಿ ಪೂರ್ಣ. ನಾಳೆ ಹೊಸ ಪ್ರಶ್ನೆಗಳು ಸಿದ್ಧವಾಗಿರುತ್ತವೆ.</p>');
  }
  /* link to the student's own daily planner (/plan/), with today's count once something is planned */
  function dayPlan() {
    var o = ((D.get("daksha-plan").d || {})[DY.today()] || {}).i || {}, its = Object.keys(o).map(function (k) { return o[k]; }).filter(function (x) { return x && !x.x; }), n = its.filter(function (x) { return x.d; }).length;
    return '<a class="vh-dp" href="/plan/"><i class="v-tile peach">' + ic("plan") + "</i><span><b>" + L("ನನ್ನ ದಿನದ ಯೋಜನೆ", "My Day Plan") + "</b><small>" +
      (its.length ? L("ಇಂದು " + its.length + " ರಲ್ಲಿ " + n + " ಕೆಲಸ ಮುಗಿದಿದೆ", n + " of " + its.length + " tasks done today") : L("ನಿಮ್ಮ ಓದಿನ ವೇಳಾಪಟ್ಟಿ ಮಾಡಿ, ಪ್ರತಿದಿನದ ಪ್ರಗತಿ ದಾಖಲಿಸಿ", "Make your own timetable and track your study daily")) + "</small></span>" + ic("next") + "</a>";
  }
  var QK = [["/library/", "book", "lav", "ಉಚಿತ ಪುಸ್ತಕಗಳು"], ["/tests", "test", "sky", "ಅಧ್ಯಾಯ ಟೆಸ್ಟ್"], ["/pyq/", "pyq", "peach", "PYQ ಬ್ಯಾಂಕ್"], ["/mind/", "mind", "rose", "ಮೈಂಡ್ ಜಿಮ್"], ["/current-affairs/", "news", "teal", "ಪ್ರಚಲಿತ"], ["/videos/", "video", "mint", "ವಿಡಿಯೋ"]];

  function progress() {
    var st = DY.streak();
    if (!S.answered && !st) return '<section class="v-card vh-prog new"><h2>ನಿಮ್ಮ ಪ್ರಗತಿ</h2><p>ಮೊದಲ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಿದ ನಂತರ ನಿಖರತೆ, ಸರಣಿ ಮತ್ತು ಪುನರಾವರ್ತನೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.</p>' +
      '<dl class="v-nums"><div><dt>PDF</dt><dd id="st-pdf">' + counts.b + '</dd></div><div><dt>ಪ್ರಶ್ನೆ</dt><dd id="st-q">' + counts.q + "</dd></div><div><dt>PYQ</dt><dd id=\"st-pyq\">" + counts.p + '</dd></div><div><dt>ನಕ್ಷೆ</dt><dd id="st-map">' + counts.m + '</dd></div></dl><p class="v-free">' + ic("check") + "ಸಂಪೂರ್ಣ ಉಚಿತ · ಜಾಹೀರಾತು ಇಲ್ಲ · ಲಾಗಿನ್ ಬೇಡ</p></section>";
    return '<section class="v-card vh-prog"><div class="v-ch"><h2>ನಿಮ್ಮ ಪ್ರಗತಿ</h2><a href="/progress/">ವಿವರ</a></div><div class="vh-pr">' + UI.ring(S.acc, "ನಿಖರತೆ " + (S.acc || 0) + "%") +
      "<dl><div><dt>ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆ</dt><dd>" + S.answered.toLocaleString("en-IN") + "</dd></div><div><dt>ಮುಗಿಸಿದ ಟೆಸ್ಟ್</dt><dd>" + S.tests + "</dd></div><div><dt>ಕರಗತವಾದವು</dt><dd>" + R.mastered.length + "</dd></div></dl></div>" +
      '<div class="vh-wk"><span class="v-streak">' + ic("flame") + "<b>" + st + "</b> ದಿನಗಳ ಸರಣಿ</span>" + DY.weekHtml() + "</div></section>";
  }
  function cont() {
    var ip = LN.inprog(), h = "";
    if (ip && ip.qs) { var a = ip.ans.filter(function (x) { return x != null; }).length; h += item("/tests#resume", "test", "peach", ip.title, "ಅಪೂರ್ಣ · " + a + "/" + ip.qs.length, UI.bar(100 * a / ip.qs.length)); }
    LN.recent().slice(0, 3).forEach(function (r) { h += item(D.safe(r.url), r.k === "pdf" ? "book" : "test", r.k === "pdf" ? "lav" : "sky", r.title, r.k === "pdf" ? r.sub || "ಕೊನೆಯ ಬಾರಿ ಓದಿದ್ದು" : "ಕೊನೆಯ ಟೆಸ್ಟ್", "", r.k === "pdf"); });
    return h ? '<section class="v-card vh-cont"><div class="v-ch"><h2>ಮುಂದುವರಿಸಿ</h2></div><div class="v-list">' + h + "</div></section>" : '<section class="v-card"><div class="v-ch"><h2>ಹೊಸಬರೇ? ಇಲ್ಲಿಂದ ಆರಂಭಿಸಿ</h2></div><div class="v-list">' + item("/library/", "book", "lav", "ಒಂದು ಪುಸ್ತಕ ಆರಿಸಿ", "ಅಧ್ಯಾಯವಾರು PDF") +
      item("/tests#ch-1", "test", "sky", "ಮೊದಲ ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್", "ಕರ್ನಾಟಕ ಭೂಗೋಳ · ಅಧ್ಯಾಯ 1") + item("/maps/pro/#ka/nm,riv", "map", "teal", "ಕರ್ನಾಟಕ ನಕ್ಷೆ ತೆರೆಯಿರಿ", "ಜಿಲ್ಲೆಗಳು ಮತ್ತು ನದಿಗಳು") + "</div></section>";
  }
  function item(u, icn, c, t, s, x, ext) { return '<a class="v-row" href="' + u + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + '><i class="v-tile ' + c + '">' + ic(icn) + "</i><span><b>" + esc(t) + "</b><small>" + esc(s) + "</small>" + (x || "") + "</span>" + ic("next") + "</a>"; }

  var done = Object.keys(MG.L || {}).filter(function (k) { return MG.L[k] > 0; }).length, pins = Object.keys(MG.P || {}).filter(function (k) { return MG.P[k] > 0; }).length;
  function game(u, icn, c, t, s, p) { return '<a class="vh-game ' + c + '" href="' + u + '">' + ic(icn) + "<b>" + t + "</b><small>" + s + "</small>" + (p == null ? "" : UI.bar(p)) + "</a>"; }

  /* Bookstore banner: Daksha's own printed books that are on sale in data/store.json (never write a book name here).
     For 30 days after a book's "since" date it shows that book; otherwise it names all of them. Both editions of a book count as one. */
  function shop(C) {
    var by = {}, all = [], today = DY.today();
    ((C && C.items) || []).forEach(function (i) {
      if (i.status !== "available" || (i.external && !i.daksha)) return;
      var k = i.id.replace(/-(kannada|english)$/, ""), o = by[k]; if (!o) all.push(o = by[k] = { eds: [], since: "" });
      o.eds.push(i); if (i.since && i.since <= today && i.since > o.since) o.since = i.since;
    });
    all.forEach(function (o) {
      o.i = o.eds.filter(function (i) { return /-english$/.test(i.id) === (UI.lang !== "kn"); })[0] || o.eds[0];                 /* the visitor's language first */
      o.name = L(o.i.short_kn || o.i.title_kn, o.i.short || o.i.title).replace(/^(ಕನ್ನಡ|ಇಂಗ್ಲಿಷ್|Kannada|English): /, "");
    });
    var nw = all.filter(function (o) { return o.since && Date.parse(today) - Date.parse(o.since) < 30 * 864e5; }).sort(function (x, y) { return y.since.localeCompare(x.since); })[0];
    return { all: all, nw: nw, price: !!(C && C.open && C.show_prices), free: !!C && !C.delivery };
  }
  function banner(C) {
    var s = shop(C), n = s.nw, t, d = [];
    if (n) {
      t = esc(n.name);
      if (s.price && n.i.price) { var off = n.i.mrp > n.i.price ? Math.round(100 * (n.i.mrp - n.i.price) / n.i.mrp) : 0; d.push("₹" + n.i.price + (off ? " · " + L(off + "% ರಿಯಾಯಿತಿ", off + "% off") : "")); }
      if (n.eds.length > 1) d.push(L("ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಆವೃತ್ತಿ", "Kannada and English editions"));
    } else {
      t = L("ದಕ್ಷ ಮುದ್ರಿತ ಪುಸ್ತಕಗಳು", "Daksha printed books");
      if (s.all.length) d.push(esc(s.all.slice(0, 4).map(function (o) { return o.name; }).join(" · ")));
    }
    d.push(s.free ? L("ಉಚಿತವಾಗಿ ಮನೆಗೇ ತಲುಪಿಸುತ್ತೇವೆ", "free home delivery") : L("ಮನೆಗೇ ತಲುಪಿಸುತ್ತೇವೆ", "delivered home"));
    return { url: "/store/" + (n ? "#b/" + n.i.id : ""), html: '<span class="pe-mk">' + (n ? L("ಹೊಸ<br>ಪುಸ್ತಕ", "NEW<br>BOOK") : L("ದಕ್ಷ<br>ಪುಸ್ತಕ", "DAKSHA<br>BOOKS")) + "</span><span><b>" + t + "</b><small>" + d.join(" · ") + "</small></span><em>" + L("ನೋಡಿ →", "See →") + "</em>" };
  }

  /* FDA and SDA countdown (KEA: FDA 9 and 10 January 2027, SDA 16 and 17 January; the first day is Kalyana Karnataka, the second RPC).
     Day 1-9 of the series = 1-9 January, day 10-14 = 11-15 January. Nothing is shown after 17 January. */
  function examBanner() {
    var t = DY.today(), F = "2027-01-09", X = "2027-01-16", day = +t.slice(8), sv = LN.get("daksha-series");
    if (t > "2027-01-17") return "";
    function left(d) { return Math.round((Date.parse(d) - Date.parse(t)) / 864e5); }
    var f = left(F), s = left(X), early = t < "2027-01-01", now = f <= 0 && f > -2 ? "FDA" : s <= 0 ? "SDA" : "", n = early ? 1 : s <= 0 ? 0 : day < 10 ? day : day === 10 ? 10 : day - 1;
    function tile(nm, d, when) {
      return '<div class="ve-n' + (d <= 0 ? " on" : "") + '"><small>' + nm + "</small>" + (d <= 0 ? "<b class=\"w\">" + L("ಇಂದು", "Today") + "</b>" : "<b>" + d + "</b><i>" + (d === 1 ? L("ದಿನ ಬಾಕಿ", "day left") : L("ದಿನ ಬಾಕಿ", "days left")) + "</i>") + "<em>" + when + "</em></div>";
    }
    function test(p, nm) {
      var id = "kea-fda-sda-" + p, o = (sv[id] || {})[n] || {}, a = Object.keys(o).map(function (k) { return o[k]; }).filter(function (x) { return x.m === "all"; }).sort(function (x, y) { return x.at - y.at; })[0], mk = 0;
      if (a) a.r.split("").forEach(function (c) { mk += c === "R" ? 1 : c === "W" || c === "B" ? -.25 : 0; });
      return '<a class="ve-t' + (a ? " done" : "") + '" href="/series/#' + id + "/t" + n + '"><i>' + (a ? ic("check") : p) + "</i><span><b>" + L("ಪತ್ರಿಕೆ " + p + " · ಟೆಸ್ಟ್ " + n, "Paper " + p + " · Test " + n) + "</b><small>" + nm + "</small></span><em>" + (a ? String(mk).replace("-", "−") + "/100" : L("ಬರೆಯಿರಿ", "Start")) + "</em></a>";
    }
    return '<section class="ve" id="vh-exam" data-noi18n aria-label="' + L("FDA ಮತ್ತು SDA ಪರೀಕ್ಷೆ", "FDA and SDA exam") + '"><div class="ve-h"><p>' + L("KEA FDA ಮತ್ತು SDA 2027", "KEA FDA and SDA 2027") + "</p><h2>" +
      (now ? L("ಇಂದು " + now + " ಪರೀಕ್ಷೆ. ಶುಭವಾಗಲಿ!", now + " exam today. All the best!") : f > 0 ? L("ಪರೀಕ್ಷೆಯವರೆಗೆ ಪ್ರತಿದಿನ ಎರಡು ಪೂರ್ಣ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Write two full tests every day till the exam") : L("SDA ಪರೀಕ್ಷೆಯವರೆಗೆ ಪ್ರತಿದಿನ ಎರಡು ಪೂರ್ಣ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Write two full tests every day till the SDA exam")) + "</h2><span>" +
      (now ? L("ಪತ್ರಿಕೆ 1 ಬೆಳಿಗ್ಗೆ 10:30ಕ್ಕೆ, ಪತ್ರಿಕೆ 2 ಮಧ್ಯಾಹ್ನ 2:30ಕ್ಕೆ.", "Paper 1 at 10:30 am, Paper 2 at 2:30 pm.") : L("100 ಪ್ರಶ್ನೆ, 2 ಗಂಟೆ, KEA ಪತ್ರಿಕೆಯ ಮಾದರಿ. ಸಂಪೂರ್ಣ ಉಚಿತ.", "100 questions, 2 hours, like the KEA paper. Completely free.")) + "</span></div>" +
      '<div class="ve-c">' + (f > -2 ? tile("FDA", f, L("ಜನವರಿ 9, 10", "9 and 10 January")) : "") + tile("SDA", s, L("ಜನವರಿ 16, 17", "16 and 17 January")) + "</div>" +
      '<div class="ve-d">' + (n ? "<p>" + (early ? L("ಇಂದೇ ಆರಂಭಿಸಿ", "Start today") : day === 10 ? L("SDA ತಯಾರಿ: ಮುಂದಿನ ಟೆಸ್ಟ್‌ಗಳು", "For SDA: the next tests") : L("ಇಂದಿನ ಟೆಸ್ಟ್‌ಗಳು", "Today's tests")) + "</p>" + test(1, L("ಸಾಮಾನ್ಯ ಜ್ಞಾನ", "General Knowledge")) + test(2, L("ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್, ಕಂಪ್ಯೂಟರ್", "Kannada, English, Computer")) : "") +
      '<a class="ve-a" href="/series/#fdasda">' + L("ಎಲ್ಲ 28 ಟೆಸ್ಟ್‌ಗಳನ್ನು ನೋಡಿ", "See all 28 tests") + " " + ic("next") + "</a></div></section>";
  }

  /* phones only: the banner is below the news card there, so the welcome panel gets a small link to it */
  function examPill() {
    var t = DY.today(), x = t < "2027-01-11" ? ["FDA", "2027-01-09"] : ["SDA", "2027-01-16"], d = Math.round((Date.parse(x[1]) - Date.parse(t)) / 864e5);
    return t > "2027-01-17" ? "" : '<a class="vh-xl" data-noi18n href="#vh-exam">' + x[0] + ": " + (d > 0 ? L(d + " ದಿನ ಬಾಕಿ", d + (d === 1 ? " day left" : " days left")) : L("ಇಂದು", "today")) + ic("next") + "</a>";
  }

  main.innerHTML = '<div class="v-wrap vh">' +
    '<section class="vh-hero" aria-label="ಇಂದಿನ ಯೋಜನೆ"><a class="vh-map" id="vh-map" href="/maps/pro/" tabindex="-1" aria-hidden="true"></a>' +
    '<div class="vh-glass">' + examPill() + '<p class="vh-date">' + DY.prettyDate(DY.today()) + "</p><h1>" + hi + ". ಇಂದು ಏನು ಓದೋಣ?</h1><div id=\"vh-plan\">" + plan() + "</div>" + dayPlan() + "</div>" +
    '<a class="vh-place" id="vh-place" href="/maps/pro/" hidden></a></section>' + examBanner() +
    '<nav class="vh-quick" aria-label="ತ್ವರಿತ ಪ್ರವೇಶ">' + QK.map(function (q) { return '<a href="' + q[0] + '"><i class="v-tile ' + q[2] + '">' + ic(q[1]) + "</i><b>" + q[3] + "</b></a>"; }).join("") + "</nav>" +
    '<a class="series-link" href="/series/"><span><b>ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್ ಸರಣಿ</b><small>ಹೊಸದು: FDA ಮತ್ತು SDA 2027, ಪ್ರತಿದಿನ 2 ಪೂರ್ಣ ಟೆಸ್ಟ್ (ಒಟ್ಟು 28) · GPSTR 100 ಟೆಸ್ಟ್ · ಕೈಗಾರಿಕಾ ವಿಸ್ತರಣಾಧಿಕಾರಿ (IEO) 45 · KEA ಜೂನಿಯರ್ ಎಂಜಿನಿಯರ್ (ಸಿವಿಲ್) 25 · KEA ಕೃಷಿ ಅಧಿಕಾರಿ (AO/AAO) 25 · ಬೀಟ್ ಫಾರೆಸ್ಟರ್ ಮತ್ತು ಗ್ರೂಪ್-ಸಿ</small></span><em>ತೆರೆಯಿರಿ →</em></a>' +
    '<a class="print-link" id="vh-new" data-noi18n href="/store/">' + banner().html + "</a>" +
    '<div class="vh-two"><section id="qotd-sec" class="vh-q" aria-labelledby="qotd-h"></section><div class="vh-side">' + progress() + cont() + "</div></div>" +
    '<section class="vh-sec"><div class="v-ch"><h2>ಉಚಿತ ಪುಸ್ತಕಗಳು</h2><a href="/library/">ಎಲ್ಲವನ್ನೂ ನೋಡಿ</a></div><div class="v-shelf" id="vh-books"><span class="skel"></span><span class="skel"></span><span class="skel"></span><span class="skel"></span><span class="skel"></span></div></section>' +
    '<div class="vh-two b"><section class="v-card"><div class="v-ch"><h2>ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ</h2><a href="/maps/pro/">ನಕ್ಷೆ ತೆರೆಯಿರಿ</a></div><div class="v-list">' +
    item("/maps/pro/#in/nm,riv", "map", "sky", "ಭಾರತದ ನದಿಗಳು", "ರಾಜ್ಯಗಳ ಹೆಸರು + ನದಿಗಳು") + item("/maps/pro/#in/nm,t-ashoka", "star", "peach", "ಅಶೋಕನ ಸಾಮ್ರಾಜ್ಯ", "ಇತಿಹಾಸ ನಕ್ಷೆ · ಶಾಸನ ತಾಣಗಳು") +
    item("/maps/pro/#ka/dams,riv,nm", "layers", "teal", "ಕರ್ನಾಟಕದ ಅಣೆಕಟ್ಟುಗಳು", "ನದಿ ಮತ್ತು ಜಿಲ್ಲೆಗಳೊಂದಿಗೆ") + item("/maps/pro/#w/news,nm", "news", "rose", "ಸುದ್ದಿಯಲ್ಲಿರುವ ಸ್ಥಳಗಳು", "ವಿಶ್ವ ನಕ್ಷೆ · ಏಕೆ ಸುದ್ದಿಯಲ್ಲಿದೆ?") + "</div></section>" +
    '<section class="v-card"><div class="v-ch"><h2>ಮೈಂಡ್ ಜಿಮ್</h2><a href="/mind/">ಎಲ್ಲ ಆಟಗಳು</a></div><div class="vh-games">' + game("/mind/#levels", "steps", "lav", "700 ಹಂತಗಳ ಪಯಣ", done + "/700 ಪೂರ್ಣ", done / 7) + game("/mind/#pin", "pin", "rose", "ಪಿನ್ ಡ್ರಾಪ್", pins + "/46 ಪೂರ್ಣ", 100 * pins / 46) +
    game("/mind/#match", "cards", "mint", "ಮೆಮೊರಿ ಮ್ಯಾಚ್", "6 ಜೋಡಿ · 2 ನಿಮಿಷ") + game("/mind/#order", "time", "peach", "ಕಾಲಾನುಕ್ರಮ", "5 ಘಟನೆ · 1 ನಿಮಿಷ") + "</div></section></div>" +
    '<section class="vh-sec"><div class="v-ch"><h2>ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ ಮಾಸಿಕ</h2><a href="/current-affairs/">ಮ್ಯಾಗಜಿನ್ ಪುಟ</a></div><div id="vh-ca"><span class="skel" style="display:block;min-height:170px"></span></div></section></div>';
  document.getElementById("qotd-sec").appendChild(qotd);
  qotd.addEventListener("click", function () { setTimeout(function () { document.getElementById("vh-plan").innerHTML = plan(); }, 0); });
  main.querySelector(".vh-dp").addEventListener("click", function () { if (D.track) D.track("home-plan", "Home page: My Day Plan opened"); });
  var xb = document.getElementById("vh-exam"); if (xb) xb.addEventListener("click", function (e) { if (e.target.closest("a") && D.track) D.track("home-exam", "Home page: FDA and SDA banner opened"); });
  UI.ready();
  document.addEventListener("daksha-qotd", function () { ready = true; document.getElementById("vh-plan").innerHTML = plan(); });

  D.json("/data/store.json").then(function (C) { var b = banner(C), a = document.getElementById("vh-new"); a.href = b.url; a.innerHTML = b.html; }).catch(function () {});      /* the plain text stays */

  LIB.load().then(function (items) {
    document.getElementById("vh-books").innerHTML = items.slice(0, 8).map(function (b) {
      var fresh = b.date && Date.now() - new Date(b.date) < 21 * 864e5;
      return '<a class="v-book" href="/library/#' + esc(LIB.slugOf(b)) + '"><span class="cv"><img src="' + D.safe(b.cover) + '" alt="" loading="lazy" width="300" height="425">' + (fresh ? "<em>ಹೊಸದು</em>" : "") + "</span><b>" + esc(b.title) + "</b><small>" + (b.chapters ? b.chapters.length + " ಅಧ್ಯಾಯ" : esc(b.category)) + " · ಉಚಿತ</small></a>";
    }).join("");
  }).catch(function () { document.getElementById("vh-books").innerHTML = '<p class="v-empty">ಪುಸ್ತಕಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಪುಟ ಮತ್ತೆ ತೆರೆಯಿರಿ.</p>'; });

  /* current affairs = the latest monthly magazine and its test (data/current-affairs.json "issues" + its library entry) */
  Promise.all([D.json("/data/current-affairs.json"), LIB.load()]).then(function (r) {
    var s = (r[0].issues || [])[0], b = s && r[1].find(function (x) { return LIB.slugOf(x) === s.slug; }), box = document.getElementById("vh-ca");
    if (!s || !b) { box.closest(".vh-sec").hidden = true; return; }
    box.innerHTML = '<a class="v-card vh-mag" href="/current-affairs/"><img src="' + D.safe(b.cover) + '" alt="" loading="lazy" width="300" height="425">' +
      '<span class="vm-t"><span class="v-tag mint">ಹೊಸ ಸಂಚಿಕೆ · ಉಚಿತ</span><b>' + esc(s.issue) + " ಸಂಚಿಕೆ</b><small>" + esc(s.news) + " · " + s.pages + " ಪುಟ · " + s.maps + " ನಕ್ಷೆ</small>" +
      "<span class=\"vm-steps\"><i>① ಓದಿ</i><i>② " + s.questions + " ಪ್ರಶ್ನೆ ಟೆಸ್ಟ್</i><i>③ ಅಂಕ ನೋಡಿ</i></span><em>ಮ್ಯಾಗಜಿನ್ ತೆರೆಯಿರಿ →</em></span></a>";
  }).catch(function () { document.getElementById("vh-ca").innerHTML = '<p class="v-empty">ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ ಲೋಡ್ ಆಗಲಿಲ್ಲ.</p>'; });

  /* place of the day: a real map behind the welcome panel; a tap on it opens Map Pro, like the link in the card (box.href). Loaded after everything else.
     A date listed in data/place-day.json shows that day's news places; any other day shows a Karnataka place, picked by date. */
  function js(f) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "/assets/js/" + f + ".js" + UI.tag; s.onload = ok; s.onerror = no; document.body.appendChild(s); }); }
  function get(u) {      /* no answer in 4 seconds: ask once more, the first answer wins */
    return new Promise(function (ok, no) {
      var n = 0, t = setTimeout(go, 4000);
      function go() { n++; D.json(u).then(function (d) { clearTimeout(t); ok(d); }, function (e) { if (!--n) { clearTimeout(t); no(e); } }); }
      go();
    });
  }
  function mapWindow() {
    var box = document.getElementById("vh-map"), M, p, was = 0, geo = {};
    get("/data/place-day.json").then(function (d) { return (d.days || {})[DY.today()]; }).catch(function () {}).then(function (l) { return l && l.length ? news(l) : auto(); }).catch(function () {});   /* decoration: the dashboard works without it */
    function show() { was = 0; draw(); if (window.ResizeObserver && !show.on) { show.on = new ResizeObserver(draw); show.on.observe(box); } box.classList.add("on"); }
    function news(list) {
      var a = document.getElementById("vh-place"), c = document.createElement("div"); c.className = "vh-place news"; c.id = "vh-place"; a.replaceWith(c);
      function pick(i) {
        var q = list[i];
        return (geo[q.map] = geo[q.map] || get("/data/mappro-" + q.map + ".json")).then(function (m) {
          M = m; p = q;
          c.innerHTML = '<small>' + L("ಇಂದಿನ ಸ್ಥಳ · ಸುದ್ದಿಯಲ್ಲಿ", "Place of the day · In the news") + "</small><b>" + esc(L(q.kn, q.en)) + '</b><div class="tb" role="group">' + [["n", L("ಸುದ್ದಿ", "News")], ["x", L("ಪರೀಕ್ಷೆಗೆ", "For the exam")]].map(function (t) { return '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (t[0] === "n") + '">' + t[1] + "</button>"; }).join("") + '</div><div class="tx"><p class="n">' + esc(L(q.news_kn, q.news_en)) + '</p><p class="x"><strong>' + L("ಪರೀಕ್ಷೆಗೆ:", "For the exam:") + "</strong> " + esc(L(q.exam_kn, q.exam_en)) + '</p></div><a href="/maps/pro/' + esc(q.open) + '">' + L("ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ", "See on the map") + " " + ic("next") + "</a>" +
            (list.length > 1 ? '<small class="s2">' + L("ಇಂದು ಸುದ್ದಿಯಲ್ಲಿರುವ ಸ್ಥಳಗಳು", "Places in the news today") + '</small><div class="pl">' + list.map(function (o, n) { return '<button type="button" data-i="' + n + '" aria-pressed="' + (n === i) + '">' + esc(L(o.kn, o.en)) + "</button>"; }).join("") + "</div>" : "");
          c.classList.remove("ex"); box.href = "/maps/pro/" + q.open; show();
        });
      }
      c.addEventListener("click", function (e) {
        var t = e.target.closest("[data-t]"), b = e.target.closest("[data-i]");
        if (t) { c.classList.toggle("ex", t.dataset.t === "x"); c.querySelectorAll("[data-t]").forEach(function (o) { o.setAttribute("aria-pressed", o === t); }); }      /* computer screen only: one text at a time, so the map stays free */
        if (!b) return;
        pick(+b.dataset.i).then(function () { c.querySelector('[data-i="' + b.dataset.i + '"]').focus({ preventScroll: true }); }).catch(function () {});
      });
      return pick(0);
    }
    function auto() { return Promise.all([D.json("/data/mappro-ka.json"), js("mind-pin-levels").then(function () { return js("map-pro-data"); })]).then(function (r) {
      M = r[0];
      var ps = MAP_PRO.places("ka").filter(function (x) { return x.lat > 12.4 && x.lat < 17.4 && x.layers[0] !== "news" && x.layers[0] !== "hq" && x.facts.some(function (f) { return !f.lv; }); });
      p = ps[Math.floor(Date.parse(DY.today()) / 864e5) * 7 % ps.length];
      var ly = MAP_PRO.layer("ka", p.layers[0]), f0 = p.facts.filter(function (x) { return !x.lv; })[0], f = L(f0.kn, f0.en || f0.kn), a = document.getElementById("vh-place");
      a.href = box.href = "/maps/pro/#ka/" + ly[0] + ",nm,riv/" + encodeURIComponent(p.en);
      a.innerHTML = "<small>ಇಂದಿನ ಸ್ಥಳ · " + esc(L(ly[1], ly[2])) + "</small><b>" + esc(L(p.kn, p.en)) + "</b><p>" + esc(f) + "</p><span>ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ " + ic("next") + "</span>";
      a.hidden = false; show();
    }); }
    function draw() {
      var w = box.clientWidth, h = box.clientHeight; if (!w || w === was) return; was = w;
      var wide = window.matchMedia("(min-width: 961px)").matches, deg = p.map === "w" ? [42, 21] : p.map === "in" ? [15, 9] : 0, vw = deg ? deg[wide ? 0 : 1] * M.k : wide ? 900 : 520, u = vw / w, x = (p.lon - M.lon0) * M.k * M.c, y = (M.lat0 - p.lat) * M.k, vh = h * u;
      var mx = p.mid ? (p.mid - M.lon0) * M.k * M.c : x, b = box.getBoundingClientRect(), g = box.parentNode.querySelector(".vh-glass").getBoundingClientRect(), c = document.getElementById("vh-place").getBoundingClientRect();
      var vx = mx - (wide ? ((g.right + b.right) / 2 - b.left) * u : vw * .5), vy = y - (wide ? (c.top - b.top) * .46 * u : 96 * u);      /* wide: the middle of the part that no panel covers */
      box.innerHTML = '<svg viewBox="' + [vx, vy, vw, vh].join(" ") + '"><g class="b">' + M.back.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + '</g><g class="r">' + M.regions.map(function (r) { return "<path" + (p.region === r.en ? ' class="on"' : "") + ' d="' + r.d + '"/>'; }).join("") + '</g><g class="v">' +
        M.rivers.map(function (r) { return '<path class="w' + r.w + '" d="' + r.d + '"/>'; }).join("") + "</g>" + M.regions.filter(function (r) { return (p.map !== "w" || r.a > 1) && Math.hypot(r.c[0] - x, r.c[1] - y) > 46 * u; }).map(function (r) { return '<text x="' + r.c[0] + '" y="' + r.c[1] + '" font-size="' + 12 * u + '" stroke-width="' + 3 * u + '">' + esc(L(r.kn, r.en || r.kn)) + "</text>"; }).join("") +
        '<circle class="h" cx="' + x + '" cy="' + y + '" r="' + 20 * u + '"/><circle class="p" cx="' + x + '" cy="' + y + '" r="' + 7 * u + '" stroke-width="' + 3 * u + '"/><text class="pn" x="' + x + '" y="' + (y - 16 * u) + '" font-size="' + 15 * u + '" stroke-width="' + 4 * u + '">' + esc(L(p.pin_kn || p.kn, p.pin_en || p.en)) + "</text></svg>";
    }
  }
  var net = navigator.connection || {}; if (net.saveData || /2g/.test(net.effectiveType || "")) return;      /* about 370 KB (before gzip): not on data saver or 2G */
  function later() { if (later.on) return; later.on = 1; if (window.requestIdleCallback) requestIdleCallback(mapWindow, { timeout: 1000 }); else setTimeout(mapWindow, 300); }
  if (document.readyState === "complete") later(); else { window.addEventListener("load", later); setTimeout(later, 1500); }      /* one slow image or counter must not hold the card back */
})();
