/* Daksha 2.0 library: a bookshelf over the same data (data/pdfs.json through LIB). A book opens in a side panel that
   shows V1's own chapter list (LIB.folder), so reading, downloads, sharing and progress marks work exactly as before. */
(function () {
  var UI = window.DUI, D = window.D, LN = window.LEARN, L = UI.L, ic = UI.icon, esc = D.esc, main = document.getElementById("main");
  var read = D.get("daksha-read"), books = [], other = [], cat = "", TONE = { "ಭೂಗೋಳ": "sky", "ವಿಜ್ಞಾನ-ತಂತ್ರಜ್ಞಾನ": "rose", "ಪಂಚಾಯತ್ ರಾಜ್": "peach", "ಭೂ ಸುಧಾರಣೆ": "mint" };
  function t(b) { return L(b.title, b.title_en || b.title); }
  function doneOf(b) { return (b.chapters || []).filter(function (c) { return read[+c.test || (+b.ch_offset || 0) + c.n]; }).length; }
  function fresh(b) { return b.date && Date.now() - new Date(b.date) < 21 * 864e5; }

  main.innerHTML = '<div class="v-wrap vl"><header class="v-ph"><div><h1>' + L("ಗ್ರಂಥಾಲಯ", "Library") + "</h1><p>" + L("ಎಲ್ಲ ಪುಸ್ತಕಗಳು ಉಚಿತ. ಲಾಗಿನ್ ಇಲ್ಲದೆ ಓದಿ, ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.", "Every book is free. Read or download without a login.") + "</p></div>" +
    '<label class="v-search">' + ic("search") + '<span class="sr">' + L("ಹುಡುಕಿ", "Search") + '</span><input id="vl-q" type="search" autocomplete="off" placeholder="' + L("ಪುಸ್ತಕ ಅಥವಾ ಅಧ್ಯಾಯ ಹುಡುಕಿ", "Search books or chapters") + '"></label></header>' +
    '<div id="vl-recent"></div><div class="v-chips" id="vl-cats" role="group" aria-label="' + L("ವಿಷಯ", "Subject") + '"></div><div class="vl-grid" id="vl-grid" aria-live="polite"><span class="skel"></span><span class="skel"></span><span class="skel"></span><span class="skel"></span><span class="skel"></span></div></div>' +
    '<div class="vl-pan" id="vl-pan" role="dialog" aria-modal="true" aria-label="' + L("ಪುಸ್ತಕ", "Book") + '" hidden><div class="bg" data-close></div><div class="box"><button type="button" class="v-ib" data-close aria-label="' + L("ಮುಚ್ಚಿ", "Close") + '">' + ic("x") + '</button><div id="vl-body"></div></div></div>';
  var grid = document.getElementById("vl-grid"), q = document.getElementById("vl-q"), cats = document.getElementById("vl-cats"), pan = document.getElementById("vl-pan"), body = document.getElementById("vl-body"), from = "";
  UI.ready();

  var rec = LN.recent().filter(function (r) { return r.k === "pdf"; }).slice(0, 3);
  if (rec.length) document.getElementById("vl-recent").innerHTML = '<section class="vl-rec"><h2>' + L("ಇತ್ತೀಚೆಗೆ ಓದಿದ್ದು", "Recently opened") + "</h2><div>" + rec.map(function (r) {
    return '<a class="v-row v-card" href="' + D.safe(r.url) + '" target="_blank" rel="noopener"><i class="v-tile lav">' + ic("book") + "</i><span><b>" + esc(r.title) + "</b><small>" + esc(r.sub || "") + "</small></span>" + ic("next") + "</a>";
  }).join("") + "</div></section>";

  function card(b) {
    var n = (b.chapters || []).length, d = doneOf(b), tone = TONE[b.category] || "lav";
    return '<button type="button" class="vl-book ' + tone + '" data-b="' + esc(LIB.slugOf(b)) + '"><span class="st"><img src="' + D.safe(b.cover) + '" alt="" loading="lazy" width="300" height="425"></span><span class="tx"><span class="tg"><em class="v-tag ' + tone + '">' + esc(b.category || "") + "</em>" + (fresh(b) ? '<em class="v-tag new">' + L("ಹೊಸದು", "New") + "</em>" : "") +
      "</span><b>" + esc(t(b)) + "</b><small>" + (n ? n + " " + L("ಅಧ್ಯಾಯ", "chapters") + " · " : "") + esc(b.size || "PDF") + '</small><span class="pr">' + (d ? UI.bar(100 * d / n) + "<small>" + d + "/" + n + " " + L("ಓದಿದ್ದೀರಿ", "read") + "</small>" : '<small class="fr">' + ic("check") + L("ಉಚಿತ", "Free") + "</small>") + "</span></span></button>";
  }
  function render() {
    var s = q.value.trim().toLowerCase(), hits = "";
    function has(x) { return String(x || "").toLowerCase().indexOf(s) >= 0; }
    var list = books.concat(other).filter(function (b) { return (!cat || b.category === cat) && (!s || has(b.title) || has(b.title_en) || has(b.category)); });
    if (s) books.forEach(function (b) {
      if (cat && b.category !== cat) return;
      b.chapters.forEach(function (c) { if (has(c.title) || has(c.title_en)) hits += '<button type="button" class="v-row" data-b="' + esc(LIB.slugOf(b)) + '" data-c="' + c.n + '"><img src="' + D.safe(c.cover || b.cover) + '" alt="" loading="lazy" width="38" height="52"><span><b>' + c.n + ". " + esc(L(c.title, c.title_en || c.title)) + "</b><small>" + esc(t(b)) + "</small></span>" + ic("next") + "</button>"; });
    });
    grid.innerHTML = list.map(card).join("") + (hits ? '<section class="v-card vl-hits"><h2>' + L("ಅಧ್ಯಾಯಗಳು", "Chapters") + '</h2><div class="v-list">' + hits + "</div></section>" : "") ||
      '<p class="v-empty">' + L("“" + esc(q.value) + "” ಸಿಗಲಿಲ್ಲ. ಚಿಕ್ಕ ಪದ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಹೆಸರಿನಿಂದ ಹುಡುಕಿ.", "No match for “" + esc(q.value) + "”. Try a shorter word.") + "</p>";
  }
  function open(slug, ch, old) {                                 /* old: the address already names this book (page load, Forward) */
    var b = books.concat(other).filter(function (x) { return LIB.slugOf(x) === slug; })[0]; if (!b) return;
    from = slug; body.innerHTML = (b.chapters ? LIB.folder(b) : LIB.card(b)) + printStrip(slug);
    body.querySelectorAll(".rv").forEach(function (e) { e.classList.add("in"); });
    var det = body.querySelector("details.more"); if (det) det.open = true;
    body.querySelectorAll("[data-chprev]").forEach(function (a) { if (read[a.dataset.chprev]) a.closest(".chap").classList.add("read"); });
    pan.hidden = false; document.body.style.overflow = "hidden"; pan.querySelector(".box").scrollTop = 0; pan.querySelector(".v-ib").focus();
    if (!old) history.pushState({ book: 1 }, "", "#" + slug);     /* so the phone's Back closes the book, not the library */
    var a = ch && body.querySelector('[data-chn="' + ch + '"]');
    if (a) { a = a.closest(".chap"); a.classList.add("hit"); a.scrollIntoView({ block: "center" }); }
  }
  /* Daksha Print Edition: one quiet link at the end of a book, only when the store is open and sells this book. No price here: the Library stays free. */
  var STORE = null;
  fetch("/data/store.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) { STORE = s; }, function () {});
  function printStrip(slug) {
    var it = STORE && STORE.open && (STORE.items || []).filter(function (i) { return i.pdf === slug && (i.status === "available" || i.status === "preorder"); })[0];
    if (!it) return "";
    return '<a data-noi18n href="/store/#b/' + esc(it.id) + '" style="display:flex;align-items:center;gap:12px;margin:18px 0 4px;background:#17142A;color:#E9DDB0;border-radius:14px;padding:12px 14px;text-decoration:none;font-size:.8rem;line-height:1.4">' +
      '<span style="font-size:.56rem;font-weight:800;letter-spacing:.08em;border:1px solid #C9A84C;color:#E3C66E;border-radius:7px;padding:5px 6px;text-align:center;line-height:1.2">PRINT<br>EDITION</span>' +
      '<span style="flex:1"><b style="color:#fff;font-size:.86rem">' + L("ಕಾಗದದಲ್ಲಿ ಬೇಕೇ?", "Want it on paper?") + "</b><br>" + L("ಪ್ರತ್ಯೇಕ, ನವೀಕರಿಸಿದ ಪ್ರೀಮಿಯಂ ಮುದ್ರಿತ ಆವೃತ್ತಿ", "A separate, updated, premium printed edition") + '</span><span style="font-weight:800">›</span></a>';
  }
  function close() {
    if (pan.hidden) return;
    if (history.state && history.state.book) history.back(); else { history.replaceState(null, "", location.pathname); shut(); }
  }
  function shut() {
    if (pan.hidden) return; pan.hidden = true; body.innerHTML = ""; document.body.style.overflow = "";
    read = D.get("daksha-read"); render(); var f = grid.querySelector('[data-b="' + from + '"]'); if (f) f.focus();
  }
  window.addEventListener("popstate", function () { var h = decodeURIComponent(location.hash.slice(1)); if (h) open(h, 0, 1); else shut(); });
  LIB.bind(body);
  grid.addEventListener("click", function (e) { var b = e.target.closest("[data-b]"); if (b) open(b.dataset.b, b.dataset.c); });
  pan.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); });
  document.addEventListener("keydown", function (e) {
    var m = document.getElementById("modal"); if (pan.hidden || (m && m.classList.contains("open"))) return;
    if (e.key === "Escape") close();
    else if (e.key === "Tab") {                                  /* keep the keyboard inside the open panel */
      var f = [].filter.call(pan.querySelectorAll("a[href],button,summary"), function (x) { return x.offsetParent; }), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  q.addEventListener("input", render);
  cats.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; cat = b.dataset.c; chips(); render(); });
  function chips() {
    var c = [""]; books.concat(other).forEach(function (b) { if (b.category && c.indexOf(b.category) < 0) c.push(b.category); });
    cats.innerHTML = c.map(function (x) { return '<button type="button" data-c="' + esc(x) + '" aria-pressed="' + (x === cat) + '">' + (x ? esc(x) : L("ಎಲ್ಲಾ", "All")) + "</button>"; }).join("");
  }
  LIB.load().then(function (all) {
    books = all.filter(function (b) { return b.chapters && b.chapters.length; }); other = all.filter(function (b) { return !(b.chapters && b.chapters.length); });
    chips(); render(); var h = decodeURIComponent(location.hash.slice(1)); if (h) open(h, 0, 1);
  }).catch(function () { grid.innerHTML = '<p class="v-empty">' + L("ಪುಸ್ತಕಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಪುಟ ಮತ್ತೆ ತೆರೆಯಿರಿ.", "The books did not load. Check your internet and reload.") + "</p>"; });
})();
