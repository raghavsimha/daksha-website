/* Map Academy: thematic maps with zoomable view, practice (blank) maps, linked PYQs and links to chapter + test.
   Karnataka maps come from the Karnataka book (chapter = 1–29); India maps (book "in") from Indian Geography Part 1,
   whose tests live at ch 100+N in /assets/js/tests-india.js (loaded only when a map's PYQs are opened). */
(function () {
  var D = window.D, esc = D.esc;
  var g = document.getElementById("m-grid"), tabs = document.getElementById("m-tabs"), q = document.getElementById("m-q");
  var REG = { karnataka: "ಕರ್ನಾಟಕ", india: "ಭಾರತ", world: "ಜಗತ್ತು" };
  var reg = "karnataka", items = [], CH = {}, KEYS = {};
  var h = location.hash.slice(1); if (REG[h]) reg = h;
  // answer keys printed in the books for the numbered practice maps → "ನಕ್ಷೆ ಕ್ವಿಜ್" (quiz lives in /tests#mapq-…)
  var keysP = D.json("/data/map-keys.json").then(function (d) { KEYS = (d && d.keys) || {}; }, function () {});
  function quizUrl(m) {
    var k = m.practice && KEYS[m.practice], n = k && m.practice.match(/c(\d+)_practice/);
    return n && k.length >= 4 ? "/tests#mapq-" + (isIn(m) ? "in" : "ka") + "-" + n[1] : "";
  }
  Promise.all([D.json("/data/maps.json"), keysP]).then(function (r) { return r[0]; }).then(function (d) {
    items = (d.items || []).filter(function (m) { return m && m.image; });
    CH = d.in_chapters || {};
    var hit = items.find(function (m) { return m.id === h; }); if (hit) reg = hit.region;
    tabsR(); render();
    if (hit) { var b = g.querySelector('[data-id="' + hit.id + '"]'); if (b) b.click(); }
  })
    .catch(function () { g.innerHTML = '<div class="empty err">ನಕ್ಷೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ.</div>'; });
  function tabsR() {
    // a region tab appears only once it has maps (World is hidden until world maps exist)
    var has = function (k) { return items.some(function (m) { return m.region === k; }); };
    if (!has(reg)) reg = "karnataka";
    tabs.innerHTML = Object.keys(REG).filter(has).map(function (k) {
      var n = items.filter(function (m) { return m.region === k; }).length;
      return '<button class="chip" type="button" aria-pressed="' + (k === reg) + '" data-r="' + k + '">' + REG[k] + " (" + n + ")</button>";
    }).join("");
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; reg = b.dataset.r; history.replaceState(null, "", "#" + reg); tabsR(); render(); });
  q.addEventListener("input", render);

  function isIn(m) { return m.book === "in"; }
  function testCh(m) { return isIn(m) ? 100 + m.chapter : m.chapter; }
  function card(m) {
    var np = (m.pyq || []).length;
    return '<article class="mcard2 rv' + (isIn(m) ? " in" : "") + (m.wide ? " wide" : "") + '" id="' + esc(m.id) + '"><button class="mi" type="button" data-id="' + esc(m.id) + '" aria-label="' + esc(m.title) + ' – ದೊಡ್ಡದಾಗಿ ನೋಡಿ"><img src="' + D.safe(m.thumb || m.image) + '" alt="' + esc(m.title) + ' ನಕ್ಷೆ" loading="lazy" width="520" height="790"></button>' +
      '<div class="mb2"><div class="mtags">' + (m.chapter ? '<span class="badge g">ಅಧ್ಯಾಯ ' + m.chapter + "</span>" : "") +
      (np ? '<span class="badge pyqb">PYQ ' + np + "</span>" : "") + "</div><h3>" + esc(m.title) + "</h3>" + (m.title_en ? '<span class="en">' + esc(m.title_en) + "</span>" : "") +
      '<div class="l"><button class="btn btn-line btn-sm" type="button" data-id="' + esc(m.id) + '">' + D.icon("eye") + "ನೋಡಿ</button>" +
      (np ? '<button class="btn btn-line btn-sm" type="button" data-id="' + esc(m.id) + '" data-go="pyq">PYQ</button>' : "") +
      (m.practice ? '<button class="btn btn-line btn-sm" type="button" data-prac="' + esc(m.id) + '">ಅಭ್ಯಾಸ ನಕ್ಷೆ</button>' : "") +
      (quizUrl(m) ? '<a class="btn btn-gold btn-sm" href="' + quizUrl(m) + '">ನಕ್ಷೆ ಕ್ವಿಜ್</a>' : "") +
      (m.chapter ? '<a class="btn btn-navy btn-sm" href="/tests#ch-' + testCh(m) + '">ಟೆಸ್ಟ್</a>' : "") + "</div></div></article>";
  }
  function render() {
    var t = q.value.trim().toLowerCase();
    var L = items.filter(function (m) { return m.region === reg && (!t || (m.title + " " + (m.title_en || "") + " " + (m.caption || "")).toLowerCase().indexOf(t) >= 0); });
    if (!L.length && !t) {
      g.innerHTML = '<div class="soon" style="grid-column:1/-1"><h3>' + REG[reg] + ' ನಕ್ಷೆಗಳು ಸಿದ್ಧವಾಗುತ್ತಿವೆ</h3><p>ಅಧಿಕೃತ ಗಡಿಗಳೊಂದಿಗೆ, ನಿಖರವಾಗಿ ರಚಿಸಿದ ನಂತರವೇ ಇಲ್ಲಿ ಪ್ರಕಟಿಸಲಾಗುವುದು. ಹೊಸ ನಕ್ಷೆ ಬಂದಾಗ ತಿಳಿಯಲು Telegram ಸೇರಿ.</p>' +
        (reg !== "karnataka" ? '<p><a class="btn btn-line btn-sm" href="/library/#medieval-battles-atlas">ಮಧ್ಯಕಾಲೀನ ಯುದ್ಧಗಳ ಅಟ್ಲಾಸ್ (ಭಾರತ ಇತಿಹಾಸ ನಕ್ಷೆಗಳು) →</a></p>' : "") +
        '<a class="btn btn-navy btn-sm" href="' + D.SOC.telegram + '" target="_blank" rel="noopener">Telegram ಸೇರಿ</a></div>';
      return;
    }
    if (!L.length) { g.innerHTML = '<div class="empty">ಯಾವುದೇ ನಕ್ಷೆ ಸಿಗಲಿಲ್ಲ.</div>'; return; }
    if (reg !== "india") { g.innerHTML = L.map(card).join(""); D.reveal(g); return; }
    // India: India-book maps grouped by chapter, with a chapter PYQ-practice link; other maps after them
    var html = "", last = null;
    L.filter(isIn).forEach(function (m) {
      if (m.chapter !== last) {
        last = m.chapter;
        var nP = L.filter(function (x) { return isIn(x) && x.chapter === m.chapter; }).reduce(function (s, x) { return s + (x.pyq || []).length; }, 0);
        html += '<div class="mch"><h2><span>ಅಧ್ಯಾಯ ' + m.chapter + "</span> " + esc(CH[m.chapter] || "") + "</h2>" +
          '<div class="mch-l"><a class="btn btn-line btn-sm" href="/library/#indian-geography-book">ಓದಿ</a>' +
          (nP ? '<a class="btn btn-line btn-sm" href="/tests#pyq?ch=' + (100 + m.chapter) + '">PYQ ಅಭ್ಯಾಸ</a>' : "") +
          '<a class="btn btn-navy btn-sm" href="/tests#ch-' + (100 + m.chapter) + '">ಅಧ್ಯಾಯ ಟೆಸ್ಟ್</a></div></div>';
      }
      html += card(m);
    });
    var rest = L.filter(function (m) { return !isIn(m); });
    if (rest.length) html += '<div class="mch"><h2><span>ಕರ್ನಾಟಕ ಪುಸ್ತಕದಿಂದ</span></h2></div>' + rest.map(card).join("");
    g.innerHTML = html;
    D.reveal(g);
  }

  /* PYQs: tests-india.js is ~90 KB, so it is fetched only when a map with PYQs is opened */
  var testsP = null;
  function loadTests() {
    if (window.TESTS && window.TESTS.some(function (t) { return t.book === "in"; })) return Promise.resolve();
    if (!testsP) testsP = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "/assets/js/tests-india.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
    return testsP;
  }
  function pyqHtml(m) {
    var t = (window.TESTS || []).find(function (x) { return x.ch === 100 + m.chapter; });
    var qs = t ? m.pyq.map(function (p) { return t.qs.find(function (x) { return x.pyq && x.q.slice(0, 60) === p; }); }).filter(Boolean) : [];
    if (!qs.length) return "";
    return qs.map(function (x, i) {
      return '<div class="mpq"><div class="mpq-h"><span class="tag pyq">PYQ · ' + esc(x.pyq) + '</span></div><p class="mpq-q">' + (i + 1) + ". " + esc(x.q) + "</p><ol class=\"mpq-o\">" +
        x.o.map(function (o, j) { return '<li data-ok="' + (j === x.a ? 1 : 0) + '">' + esc(o) + "</li>"; }).join("") +
        '</ol><button class="btn btn-line btn-sm" type="button" data-ans>ಉತ್ತರ ತೋರಿಸಿ</button></div>';
    }).join("");
  }

  g.addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]"), p = e.target.closest("[data-prac]");
    var m = items.find(function (x) { return x.id === (b ? b.dataset.id : p ? p.dataset.prac : ""); }); if (!m) return;
    var goPyq = b && b.dataset.go === "pyq";
    var img = p ? m.practice : m.image, title = (p ? "ಅಭ್ಯಾಸ ನಕ್ಷೆ · " : "") + m.title;
    var hasP = !p && (m.pyq || []).length;
    var body = '<img src="' + D.safe(img) + '" alt="' + esc(title) + '" style="width:100%;max-width:1000px">' +
      (!p && m.caption ? '<p class="mcap">' + esc(m.caption) + "</p>" : "") +
      (hasP ? '<section class="mpyq" id="mpyq"><h4>ಈ ನಕ್ಷೆಗೆ ಸಂಬಂಧಿಸಿದ ಹಿಂದಿನ ವರ್ಷದ ಪ್ರಶ್ನೆಗಳು (' + m.pyq.length + ')</h4><div id="mpyq-l"><div class="skel"></div></div>' +
        '<p class="mpyq-f"><a class="btn btn-navy btn-sm" href="/tests#pyq?ch=' + (100 + m.chapter) + '">ಈ ಅಧ್ಯಾಯದ ಎಲ್ಲ PYQ ಟೆಸ್ಟ್ →</a></p></section>' : "");
    var read = isIn(m) ? "/library/#indian-geography-book" : "/library/#karnataka-geography-book";
    D.modal(title, body,
      (m.source ? '<span class="muted" style="font-size:.8rem;margin-right:auto">ಮೂಲ: ' + esc(m.source) + "</span>" : "") +
      '<a class="btn btn-line" href="' + D.safe(img) + '" download>' + D.icon("dl") + "ಡೌನ್‌ಲೋಡ್</a>" +
      '<button class="btn btn-line" type="button" onclick="D.share(\'' + esc(m.title).replace(/'/g, "") + '\',\'/maps/#' + esc(m.id) + '\')">' + D.icon("share") + "ಹಂಚಿಕೊಳ್ಳಿ</button>" +
      (p && quizUrl(m) ? '<a class="btn btn-gold" href="' + quizUrl(m) + '">ಈ ನಕ್ಷೆಯ ಕ್ವಿಜ್</a>' : "") +
      (m.chapter ? '<a class="btn btn-navy" href="' + read + '">ಅಧ್ಯಾಯ ' + m.chapter + " ಓದಿ</a>" : ""));
    if (hasP) loadTests().then(function () {
      var l = document.getElementById("mpyq-l"); if (!l) return;
      l.innerHTML = pyqHtml(m) || '<p class="muted">ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ.</p>';
      if (goPyq) document.getElementById("mpyq").scrollIntoView({ block: "start" });
    }, function () { var l = document.getElementById("mpyq-l"); if (l) l.innerHTML = '<p class="muted">ಪ್ರಶ್ನೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ.</p>'; });
  });

  // "show answer" inside the modal
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ans]"); if (!b) return;
    var box = b.closest(".mpq"); box.classList.add("shown"); b.remove();
  });
})();
