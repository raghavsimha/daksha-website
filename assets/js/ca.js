/* Current affairs: dated topic summaries (daily) + monthly PDF compilations. */
(function () {
  var D = window.D, esc = D.esc;
  var list = document.getElementById("ca-list"), mon = document.getElementById("ca-monthly"), filt = document.getElementById("ca-filter"),
    msel = document.getElementById("ca-month"), q = document.getElementById("ca-q"), cnt = document.getElementById("ca-count");
  var items = [], cat = "", month = "";
  D.json("/data/current-affairs.json").then(function (d) {
    items = (d.items || []).filter(function (x) { return x && x.title; }).sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });   // undated topics last
    mon.innerHTML = (d.monthly || []).map(function (m) {
      return '<div class="mon">' + (m.cover ? '<img src="' + D.safe(m.cover) + '" alt="" loading="lazy" width="64" height="90">' : "<span></span>") +
        "<div><b>" + esc(m.title) + '</b><span class="muted" style="font-size:.78rem">' + esc(m.summary || "") + "</span>" +
        '<div class="l"><a href="#" data-pdf="' + D.safe(m.pdf) + '" data-t="' + esc(m.title) + '">ಓದಿ</a><a href="' + D.safe(m.pdf) + '" download>ಡೌನ್‌ಲೋಡ್' + (m.size ? " · " + esc(m.size) : "") + "</a></div></div></div>";
    }).join("");
    if (!mon.innerHTML) mon.closest(".card").hidden = true;     // no monthly PDFs right now: hide the box
    var cats = []; items.forEach(function (x) { if (x.category && cats.indexOf(x.category) < 0) cats.push(x.category); });
    filt.innerHTML = ['<button class="chip" type="button" aria-pressed="true" data-c="">ಎಲ್ಲಾ</button>'].concat(cats.map(function (c) { return '<button class="chip" type="button" aria-pressed="false" data-c="' + esc(c) + '">' + esc(c) + "</button>"; })).join("");
    var months = []; items.forEach(function (x) { var m = String(x.date || "").slice(0, 7); if (m && months.indexOf(m) < 0) months.push(m); });
    msel.innerHTML = '<option value="">ಎಲ್ಲ ತಿಂಗಳುಗಳು</option>' + months.map(function (m) { return '<option value="' + m + '">' + D.MON[+m.slice(5) - 1] + " " + m.slice(0, 4) + "</option>"; }).join("");
    render();
  }).catch(function () { list.innerHTML = '<div class="empty err">ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.</div>'; mon.innerHTML = ""; });

  filt.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; cat = b.dataset.c; filt.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); render(); });
  msel.addEventListener("change", function () { month = this.value; render(); });
  q.addEventListener("input", render);
  mon.addEventListener("click", function (e) { var a = e.target.closest("[data-pdf]"); if (a) { e.preventDefault(); D.preview(a.dataset.t, a.dataset.pdf, true); } });
  list.addEventListener("click", function (e) {
    var a = e.target.closest("[data-pdf]"); if (a) { e.preventDefault(); D.preview(a.dataset.t, a.dataset.pdf, false); }
    var s = e.target.closest("[data-share]"); if (s) D.share(s.dataset.share, "/current-affairs/#" + s.dataset.id);
  });

  function render() {
    var t = q.value.trim().toLowerCase();
    var L = items.filter(function (x) {
      return (!cat || x.category === cat) && (!month || String(x.date).slice(0, 7) === month) &&
        (!t || [x.title, x.summary, (x.tags || []).join(" ")].join(" ").toLowerCase().indexOf(t) >= 0);
    });
    cnt.textContent = L.length + " ವಿಷಯಗಳು";
    list.innerHTML = L.length ? L.map(function (x, i) {
      var d = x.date ? new Date(x.date) : new Date(NaN), id = x.date + "-" + i;   // no date → blank, not "Jan 1970"
      return '<article class="ca-item rv" id="' + esc(x.date) + '"><div class="ca-date"><b>' + (isNaN(d) ? "" : d.getDate()) + "</b><span>" + (isNaN(d) ? "" : D.MON[d.getMonth()] + " " + d.getFullYear()) + "</span></div>" +
        "<div><h3>" + esc(x.title) + "</h3><p>" + esc(x.summary) + "</p>" +
        '<div class="tags">' + (x.category ? '<span class="badge f">' + esc(x.category) + "</span>" : "") + (x.tags || []).map(function (g) { return '<span class="badge g">' + esc(g) + "</span>"; }).join("") +
        (x.pdf ? '<a href="' + D.safe(x.pdf) + '" data-pdf="' + D.safe(x.pdf) + '" data-t="' + esc(x.title) + '">ಪೂರ್ಣ ಟಿಪ್ಪಣಿ →</a>' : "") +
        '<button class="icon-btn" type="button" style="width:34px;height:34px" data-share="' + esc(x.title) + '" data-id="' + esc(x.date) + '" aria-label="ಹಂಚಿಕೊಳ್ಳಿ">' + D.icon("share") + "</button></div>" +
        (x.source ? '<p class="muted" style="font-size:.76rem;margin:8px 0 0">ಮೂಲ: ' + esc(x.source) + "</p>" : "") + "</div></article>";
    }).join("") : '<div class="empty">ಈ ಆಯ್ಕೆಗೆ ಯಾವುದೇ ವಿಷಯ ಇಲ್ಲ.</div>';
    D.reveal(list);
    if (location.hash && !render.done) { render.done = 1; var el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) { el.classList.add("in"); el.scrollIntoView({ block: "center" }); el.style.borderColor = "var(--gold)"; } }
  }
})();
