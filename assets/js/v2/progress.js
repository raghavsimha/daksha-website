/* Daksha 2.0 My Progress: turns the one long chapter table drawn by progress.js into one foldable block per book. Same rows, same numbers. */
(function () {
  var UI = window.DUI, app = document.getElementById("pr-app");
  if (!app) return;
  function paint() {
    var tb = app.querySelector("table.ptable"); if (!tb || app.querySelector(".vp-book")) return;
    var wrap = tb.parentNode, head = tb.querySelector("thead"), groups = [], g = null, out = document.createDocumentFragment(), opened = false;
    head.querySelectorAll("th").forEach(function (h) { h.textContent = h.textContent.replace(/^[①②③]\s*/, ""); });
    [].slice.call(tb.querySelectorAll("tbody tr")).forEach(function (r) {
      if (r.querySelector("th")) groups.push(g = { name: r.textContent, rows: [] }); else if (g) g.rows.push(r);
    });
    groups.forEach(function (b) {
      var n = b.rows.length, read = 0, done = 0, sum = 0;
      b.rows.forEach(function (r) {
        var c = r.children; if (c[1].textContent === "✓") read++;
        var p = parseInt(c[3].textContent, 10); if (!isNaN(p)) { done++; sum += p; }
      });
      var d = document.createElement("details"), body = document.createElement("div"), t = document.createElement("table"), tbody = document.createElement("tbody");
      d.className = "vp-book"; if (!opened && (read || done)) d.open = opened = true;
      d.innerHTML = "<summary><span><b>" + UI.esc(b.name) + "</b><small>" + UI.L("ಓದಿದ್ದು ", "Read ") + read + "/" + n + " · " + UI.L("ಟೆಸ್ಟ್ ", "Tests ") + done + "/" + n + "</small></span>" + UI.bar(100 * done / n) +
        '<em title="' + UI.L("ಸರಾಸರಿ ಉತ್ತಮ ಅಂಕ", "Average best score") + '">' + (done ? Math.round(sum / done) + "%" : "–") + "</em>" + UI.icon("down") + "</summary>";
      t.className = "ptable"; t.appendChild(head.cloneNode(true)); b.rows.forEach(function (r) { tbody.appendChild(r); });
      t.appendChild(tbody); body.appendChild(t); d.appendChild(body); out.appendChild(d);
    });
    wrap.parentNode.replaceChild(out, wrap);
  }
  new MutationObserver(paint).observe(app, { childList: true });
  paint();

  /* optional Google sign-in + sync (same account.js cards as the app's Profile), so website students never need /app/, which switches the tab to app mode (1.0) */
  var L = window.LEARN, outer = document.createElement("div"), box = document.createElement("div");
  outer.className = "wrap"; box.className = "vp-acct"; outer.appendChild(box); app.parentNode.insertBefore(outer, app);
  if (L && L.acct && navigator.onLine !== false) L.acct().then(function (A) { if (A && A.render) A.render(box, UI.L, UI.L); }, function () {});
})();
