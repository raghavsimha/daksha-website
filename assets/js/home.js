(function () {
  var D = window.D, esc = D.esc;
  /* old one-page anchors that were shared before the redesign */
  var OLD = { "#pdfs": "/library/", "#tests": "/tests", "#series": "/videos/", "#about": "/about/" };
  if (OLD[location.hash]) { location.replace(DUI.to(OLD[location.hash])); return; }
  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }
  var T = window.TESTS || [];
  var all = [].concat.apply([], T.map(function (t) { return t.qs; }));
  var X = window.SCI_N || { q: 0, p: 0 };   // Science & Technology bank (tests-sci.js is not loaded on the home page)
  var Y = window.PR_N || { q: 0, p: 0 };    // Panchayat Raj bank (tests-pr.js not loaded here either)
  var W = window.AH_N || { q: 0, p: 0 };    // Ancient India bank (tests-ah.js not loaded here either)
  var M = window.MD_N || { q: 0, p: 0 };    // Medieval India bank (tests-md.js not loaded here either)
  var O = window.MO_N || { q: 0, p: 0 };    // Modern India bank (tests-mo.js not loaded here either)
  var KH = window.KH_N || { q: 0, p: 0 };   // Karnataka History bank (tests-kh.js not loaded here either)
  var PO = window.PO_N || { q: 0, p: 0 };   // Indian Polity bank (tests-po.js not loaded here either)
  var GK = window.GK_N || { q: 0, p: 0 };   // Daksha GK book bank (tests-gk.js not loaded here either)
  var MA = window.MA_N || { q: 0, p: 0 };   // Daksha Mental Ability book bank (tests-ma.js not loaded here either)
  var MX = window.MX_N || { q: 0, p: 0 };   // CDS / CSAT advanced bank (tests-comm-mx.js not loaded here either)
  var SGK = window.SGK_N || { q: 0, p: 0 };   // Static GK book (tests-sg.js not loaded here either)
  var EC = window.EC_N || { q: 0, p: 0 };   // Economy book (tests-ec.js not loaded here either)
  var SCH = window.SCH_N || { q: 0, p: 0 };   // Government Schemes book (tests-sch.js not loaded here either)
  var CAY = window.CAY_N || { q: 0, p: 0 };   // Current Affairs 2026 book (tests-ca.js not loaded here either)
  var GS = window.GS_N || { q: 0, p: 0 };   // General Science PYQ book bank (tests-gs.js not loaded here either)
  var Z = window.COMM_N || { q: 0, p: 0 };  // Paper-2 PYQ books (tests-comm-*.js)
  set("st-q", all.length + X.q + Y.q + Z.q + W.q + M.q + O.q + KH.q + PO.q + GK.q + GS.q + MA.q + MX.q + CAY.q + SGK.q + EC.q + SCH.q);
  set("st-pyq", all.filter(function (q) { return q.pyq; }).length + X.p + Y.p + Z.p + W.p + M.p + O.p + KH.p + PO.p + GK.p + GS.p + MA.p + MX.p);

  /* Question of the Day — one PYQ a day, the same for everyone (assets/js/daily.js) */
  var qb = document.getElementById("qotd"), DY = window.DAILY;
  if (qb && DY) {
    var KK = ["ಅ", "ಆ", "ಇ", "ಈ"], Q = DY.qotd();
    var qlbl = function (n) { return (n > 100 ? "ಭಾರತ · ಅಧ್ಯಾಯ " + (n - 100) : "ಕರ್ನಾಟಕ · ಅಧ್ಯಾಯ " + n); };
    var drawQ = function () {
      var a = DY.qotdAnswer(), s = DY.streak(), dd = DY.done();
      var h = '<div class="qotd-top"><div><span class="kicker" style="margin:0">Question of the Day</span><h2 id="qotd-h">ಇಂದಿನ ಪ್ರಶ್ನೆ · ' + DY.prettyDate(DY.today()) + "</h2></div>" +
        '<div class="qotd-st"><b class="streak">🔥 ' + s + "</b><small>ದಿನಗಳ ಸರಣಿ</small></div></div>" +
        '<div class="qotd-tags"><span class="tag pyq">PYQ · ' + esc(Q.pyq) + '</span><span class="tag" style="background:#f0f2f6;color:var(--muted)">' + qlbl(Q.ch) + "</span></div>" +
        '<p class="qotd-q">' + esc(Q.q) + "</p>";
      Q.o.forEach(function (o, k) {
        var c = a == null ? "" : k === Q.a ? " ok" : k === a ? " bad" : "";
        h += '<button class="opt' + c + '" data-k="' + k + '"' + (a == null ? "" : " disabled") + '><span class="k">' + KK[k] + "</span><span>" + esc(o) + "</span></button>";
      });
      if (a != null) {
        h += '<div class="' + (a === Q.a ? "expl" : "kn-note") + '"><b>' + (a === Q.a ? "ಸರಿ ✓ ಅಭಿನಂದನೆಗಳು!" : "ತಪ್ಪು ✕ · ಸರಿ ಉತ್ತರ: " + KK[Q.a] + ") " + esc(Q.o[Q.a])) + "</b>" +
          (Q.x ? "<br>" + esc(Q.x) : "") + "</div>" + (Q.note ? '<div class="kn-note">ℹ️ ' + esc(Q.note) + "</div>" : "") +
          '<div class="qotd-next"><a class="btn btn-gold" href="/tests#daily">' + (dd ? "ಇಂದಿನ ಟೆಸ್ಟ್ ಮುಗಿದಿದೆ ✓ " + dd.r + "/" + dd.n : "ಇಂದಿನ " + DY.N + " ಪ್ರಶ್ನೆಗಳ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ →") + "</a>" +
          DY.shareLinks("ದಕ್ಷ · ಇಂದಿನ ಪ್ರಶ್ನೆ (" + Q.pyq + ")\n" + Q.q.slice(0, 160) + (Q.q.length > 160 ? "…" : "") + "\nನಿಮ್ಮ ಉತ್ತರ ಏನು? 👇", location.origin + "/") + "</div>";
      } else {
        h += '<p class="qotd-hint">ಒಂದು ಆಯ್ಕೆ ಒತ್ತಿ – ಉತ್ತರ ತಕ್ಷಣ ಕಾಣುತ್ತದೆ. ನಂತರ ಇಂದಿನ ' + DY.N + ' ಪ್ರಶ್ನೆಗಳ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.</p>';
        if (window.D && D.shareRow) h += D.shareRow("ಸ್ನೇಹಿತರನ್ನು ಆಹ್ವಾನಿಸಿ:",
          "ದಕ್ಷ · ಇಂದಿನ ಪ್ರಶ್ನೆ (" + Q.pyq + ")\n" + Q.q.slice(0, 160) + (Q.q.length > 160 ? "…" : "") + "\nನಿಮ್ಮ ಉತ್ತರ ಏನು? ಉಚಿತವಾಗಿ ಉತ್ತರಿಸಿ 👇", location.origin + "/");
      }
      qb.innerHTML = h;
      qb.querySelectorAll(".opt:not([disabled])").forEach(function (b) { b.onclick = function () { DY.answerQotd(+b.dataset.k); if (window.D && D.track) D.track("qotd-answer", "ಇಂದಿನ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಿದರು"); drawQ(); }; });
    };
    if (Q) drawQ(); else qb.parentNode.parentNode.style.display = "none";
    document.dispatchEvent(new Event("daksha-qotd"));      /* 2.0 built its page before the questions came: it now checks today's answer */
  }

  if (document.getElementById("st-map")) D.json("/data/maps.json").then(function (m) { set("st-map", (m.items || []).length); }).catch(function () { set("st-map", "—"); });

  var grid = document.getElementById("home-pdf");
  if (grid || document.getElementById("st-pdf")) LIB.load().then(function (items) {
    var n = items.reduce(function (s, x) { return s + 1 + (x.chapters ? x.chapters.length : 0); }, 0);
    set("st-pdf", n); if (!grid) return;                   /* not on the 2.0 page */
    grid.innerHTML = items.filter(function (x) { return !x.chapters; }).slice(0, 4).map(LIB.card).join("");
    LIB.bind(grid); D.reveal(grid);
  }).catch(function () { if (grid) grid.innerHTML = '<div class="empty err">PDF ಪಟ್ಟಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.</div>'; });

  var ca = document.getElementById("home-ca");
  if (ca) D.json("/data/current-affairs.json").then(function (d) {   /* current affairs = the monthly magazine now */
    var s = (d.issues || [])[0];
    ca.innerHTML = s ? '<a class="it rv" href="/current-affairs/"><span class="badge f">ಹೊಸ ಸಂಚಿಕೆ · ಉಚಿತ</span><h3>ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ ಮಾಸಿಕ · ' + esc(s.issue) + "</h3><p>" + esc(s.news) + ". " + s.pages + " ಪುಟ, " + s.maps + " ನಕ್ಷೆ. ಓದಿ, ನಂತರ " + s.questions + " ಪ್ರಶ್ನೆಗಳ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ →</p></a>" : '<div class="empty">ಶೀಘ್ರದಲ್ಲೇ.</div>';
    D.reveal(ca);
  }).catch(function () { ca.innerHTML = '<div class="empty err">ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ ಲೋಡ್ ಆಗಲಿಲ್ಲ.</div>'; });
})();
