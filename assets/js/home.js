(function () {
  var D = window.D, esc = D.esc;
  /* old one-page anchors that were shared before the redesign */
  var OLD = { "#pdfs": "/library/", "#tests": "/tests.html", "#series": "/videos/", "#about": "/about/" };
  if (OLD[location.hash]) { location.replace(OLD[location.hash]); return; }
  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }
  var T = window.TESTS || [];
  var all = [].concat.apply([], T.map(function (t) { return t.qs; }));
  set("st-q", all.length);
  set("st-pyq", all.filter(function (q) { return q.pyq; }).length);

  D.json("/data/maps.json").then(function (m) { set("st-map", (m.items || []).length); }).catch(function () { set("st-map", "—"); });

  var grid = document.getElementById("home-pdf");
  LIB.load().then(function (items) {
    var n = items.reduce(function (s, x) { return s + 1 + (x.chapters ? x.chapters.length : 0); }, 0);
    set("st-pdf", n);
    grid.innerHTML = items.filter(function (x) { return !x.chapters; }).slice(0, 4).map(LIB.card).join("");
    LIB.bind(grid); D.reveal(grid);
  }).catch(function () { grid.innerHTML = '<div class="empty err">PDF ಪಟ್ಟಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.</div>'; });

  var ca = document.getElementById("home-ca");
  D.json("/data/current-affairs.json").then(function (d) {
    var it = (d.items || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 3);
    ca.innerHTML = it.map(function (x) {
      return '<a class="it rv" href="/current-affairs/#' + encodeURIComponent(x.date) + '"><span class="badge f">' + esc(x.category || "") + '</span> <span class="badge g">' + D.date(x.date) + "</span><h3>" + esc(x.title) + "</h3><p>" + esc(x.summary) + "</p></a>";
    }).join("") || '<div class="empty">ಶೀಘ್ರದಲ್ಲೇ.</div>';
    D.reveal(ca);
  }).catch(function () { ca.innerHTML = '<div class="empty err">ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ ಲೋಡ್ ಆಗಲಿಲ್ಲ.</div>'; });
})();
