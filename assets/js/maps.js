/* Map Academy: thematic maps with zoomable view, practice (blank) maps and links to chapter + test. */
(function () {
  var D = window.D, esc = D.esc;
  var g = document.getElementById("m-grid"), tabs = document.getElementById("m-tabs"), q = document.getElementById("m-q");
  var REG = { karnataka: "ಕರ್ನಾಟಕ", india: "ಭಾರತ", world: "ಜಗತ್ತು" };
  var reg = "karnataka", items = [];
  var h = location.hash.slice(1); if (REG[h]) reg = h;
  D.json("/data/maps.json").then(function (d) {
    items = (d.items || []).filter(function (m) { return m && m.image; });
    var hit = items.find(function (m) { return m.id === h; }); if (hit) reg = hit.region;
    tabsR(); render();
    if (hit) { var b = g.querySelector('[data-id="' + hit.id + '"]'); if (b) b.click(); }
  })
    .catch(function () { g.innerHTML = '<div class="empty err">ನಕ್ಷೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ.</div>'; });
  function tabsR() {
    tabs.innerHTML = Object.keys(REG).map(function (k) {
      var n = items.filter(function (m) { return m.region === k; }).length;
      return '<button class="chip" type="button" aria-pressed="' + (k === reg) + '" data-r="' + k + '">' + REG[k] + " (" + n + ")</button>";
    }).join("");
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; reg = b.dataset.r; history.replaceState(null, "", "#" + reg); tabsR(); render(); });
  q.addEventListener("input", render);
  function render() {
    var t = q.value.trim().toLowerCase();
    var L = items.filter(function (m) { return m.region === reg && (!t || (m.title + " " + (m.title_en || "")).toLowerCase().indexOf(t) >= 0); });
    if (!L.length && !t) {
      g.innerHTML = '<div class="soon" style="grid-column:1/-1"><h3>' + REG[reg] + ' ನಕ್ಷೆಗಳು ಸಿದ್ಧವಾಗುತ್ತಿವೆ</h3><p>ಅಧಿಕೃತ ಗಡಿಗಳೊಂದಿಗೆ, ನಿಖರವಾಗಿ ರಚಿಸಿದ ನಂತರವೇ ಇಲ್ಲಿ ಪ್ರಕಟಿಸಲಾಗುವುದು. ಹೊಸ ನಕ್ಷೆ ಬಂದಾಗ ತಿಳಿಯಲು Telegram ಸೇರಿ.</p>' +
        (reg !== "karnataka" ? '<p><a class="btn btn-line btn-sm" href="/library/#medieval-battles-atlas">ಮಧ್ಯಕಾಲೀನ ಯುದ್ಧಗಳ ಅಟ್ಲಾಸ್ (ಭಾರತ ಇತಿಹಾಸ ನಕ್ಷೆಗಳು) →</a></p>' : "") +
        '<a class="btn btn-navy btn-sm" href="' + D.SOC.telegram + '" target="_blank" rel="noopener">Telegram ಸೇರಿ</a></div>';
      return;
    }
    g.innerHTML = L.length ? L.map(function (m) {
      return '<article class="mcard2 rv" id="' + esc(m.id) + '"><button class="mi" type="button" data-id="' + esc(m.id) + '" aria-label="' + esc(m.title) + ' – ದೊಡ್ಡದಾಗಿ ನೋಡಿ"><img src="' + D.safe(m.thumb || m.image) + '" alt="' + esc(m.title) + ' ನಕ್ಷೆ" loading="lazy" width="520" height="790"></button>' +
        '<div class="mb2">' + (m.chapter ? '<span class="badge g" style="align-self:flex-start">ಅಧ್ಯಾಯ ' + m.chapter + "</span>" : "") + "<h3>" + esc(m.title) + "</h3>" + (m.title_en ? '<span class="en">' + esc(m.title_en) + "</span>" : "") +
        '<div class="l"><button class="btn btn-line btn-sm" type="button" data-id="' + esc(m.id) + '">' + D.icon("eye") + "ನೋಡಿ</button>" +
        (m.practice ? '<button class="btn btn-line btn-sm" type="button" data-prac="' + esc(m.id) + '">ಅಭ್ಯಾಸ ನಕ್ಷೆ</button>' : "") +
        (m.chapter ? '<a class="btn btn-navy btn-sm" href="/tests.html#ch-' + m.chapter + '">ಟೆಸ್ಟ್</a>' : "") + "</div></div></article>";
    }).join("") : '<div class="empty">ಯಾವುದೇ ನಕ್ಷೆ ಸಿಗಲಿಲ್ಲ.</div>';
    D.reveal(g);
  }
  g.addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]"), p = e.target.closest("[data-prac]");
    var m = items.find(function (x) { return x.id === (b ? b.dataset.id : p ? p.dataset.prac : ""); }); if (!m) return;
    var img = p ? m.practice : m.image, title = (p ? "ಅಭ್ಯಾಸ ನಕ್ಷೆ · " : "") + m.title;
    D.modal(title, '<img src="' + D.safe(img) + '" alt="' + esc(title) + '" style="width:100%;max-width:1000px">' ,
      (m.source ? '<span class="muted" style="font-size:.8rem;margin-right:auto">ಮೂಲ: ' + esc(m.source) + "</span>" : "") +
      '<a class="btn btn-line" href="' + D.safe(img) + '" download>' + D.icon("dl") + "ಡೌನ್‌ಲೋಡ್</a>" +
      '<button class="btn btn-line" type="button" onclick="D.share(\'' + esc(m.title).replace(/'/g, "") + '\',\'/maps/#' + esc(m.id) + '\')">' + D.icon("share") + "ಹಂಚಿಕೊಳ್ಳಿ</button>" +
      (m.chapter ? '<a class="btn btn-navy" href="/library/#karnataka-geography-book">ಅಧ್ಯಾಯ ' + m.chapter + " ಓದಿ</a>" : ""));
  });
})();
