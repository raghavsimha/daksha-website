/* PDF library: covers, filters, search, preview, download, share. Used by / and /library/. */
(function () {
  var D = window.D, esc = D.esc, safe = D.safe, ic = D.icon;
  var NEWDAYS = 21;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function slugOf(x) { return x.slug || String(x.title_en || x.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "pdf"; }
  function urlOf(x) { return x.file ? encodeURI(x.file) : x.link; }
  function isNew(x) { return x.date && (Date.now() - new Date(x.date).getTime()) < NEWDAYS * 864e5; }

  function coverHTML(x) {
    return (x.cover ? '<img src="' + safe(x.cover) + '" alt="" loading="lazy" width="480" height="640">'
      : '<span class="gen"><span>Daksha Civils Prep</span><b>' + esc(x.title) + "</b><span>" + esc(x.category || "PDF") + "</span></span>") +
      (isNew(x) ? '<span class="rib badge new">ಹೊಸದು</span>' : "");
  }

  /* optional edition metadata from the CMS: edition, updated (date), changes (list) – shown only when filled in */
  function edition(x) {
    var ch = Array.isArray(x.changes) ? x.changes.filter(Boolean) : [];
    return (x.edition || x.updated ? '<p class="chg">' + (x.edition ? '<span class="edn">' + esc(x.edition) + "</span> " : "") + (x.updated ? "<small class=\"muted\">ನವೀಕರಿಸಿದ್ದು " + D.date(x.updated) + "</small>" : "") + "</p>" : "") +
      (ch.length ? '<details class="chg"><summary>ಈ ಆವೃತ್ತಿಯಲ್ಲಿ ಏನು ಬದಲಾಗಿದೆ</summary><ul>' + ch.map(function (c) { return "<li>" + esc(typeof c === "string" ? c : c.line || "") + "</li>"; }).join("") + "</ul></details>" : "");
  }
  function card(x) {
    var u = urlOf(x), ext = !x.file, s = slugOf(x);
    return '<article class="bk rv" id="' + esc(s) + '">' +
      '<button class="cv" type="button" data-prev="' + esc(s) + '" aria-label="' + esc(x.title) + ' – ಮುನ್ನೋಟ">' + coverHTML(x) + "</button>" +
      "<h3>" + esc(x.title) + "</h3>" + (x.title_en ? '<span class="en">' + esc(x.title_en) + "</span>" : "") +
      "<p>" + esc(x.description || "") + "</p>" + edition(x) +
      '<div class="meta">' + (x.category ? '<span class="badge">' + esc(x.category) + "</span>" : "") +
      (x.size ? '<span class="badge g">' + esc(x.size) + "</span>" : "") + (x.date ? '<span class="badge g">' + D.date(x.date) + "</span>" : "") + "</div>" +
      '<div class="act"><button class="btn btn-line" type="button" data-prev="' + esc(s) + '">' + ic("eye") + "ಓದಿ</button>" +
      '<a class="btn btn-navy" href="' + safe(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : " download") + ">" + ic("dl") + "ಡೌನ್‌ಲೋಡ್</a>" +
      (x.tests ? '<a class="btn btn-gold" href="/tests' + esc(x.tests) + '">ಟೆಸ್ಟ್ ಬರೆಯಿರಿ</a>' : "") +   // a magazine or single book with its own test
      '<button class="icon-btn" type="button" data-share="' + esc(s) + '" aria-label="ಹಂಚಿಕೊಳ್ಳಿ">' + ic("share") + "</button></div></article>";
  }

  function folder(x) {
    var u = urlOf(x), s = slugOf(x), off = +x.ch_offset || 0, T = !x.no_tests;   // test ids: Karnataka 1–29, India 101–118, Land Reforms parts 201–204; no_tests = book without online tests
    var rows = x.chapters.map(function (c) {
      var k = +c.test || off + c.n;                              // a chapter may point at its part's test (c.test)
      return '<div class="chap"><img src="' + safe(c.cover || "") + '" alt="" loading="lazy" width="46" height="62"><div><b>' + pad(c.n) + " · " + esc(c.title) + "</b>" +
        '<span class="m">' + (c.title_en ? esc(c.title_en) + " · " : "") + (c.pages ? c.pages + " ಪುಟ" : "") + (c.size ? " · " + esc(c.size) : "") + "</span>" +
        '<div class="l"><a href="' + safe(encodeURI(c.file || "")) + '" data-chprev="' + k + '" data-chn="' + c.n + '">' + (T && !c.no_test ? '① ಓದಿ</a><a class="t" href="/tests#ch-' + k + '">② ಟೆಸ್ಟ್</a>' : "ಓದಿ</a>") + "</div></div></div>";
    }).join("");
    return '<article class="feature-book rv" id="' + esc(s) + '">' +
      '<div class="cv"><img src="' + safe(x.cover || "/assets/covers/book.webp") + '" alt="' + esc(x.title) + ' ಪುಸ್ತಕದ ಮುಖಪುಟ" width="600" height="850" loading="lazy"></div><div>' +
      '<div class="kicker">Flagship Book · ' + x.chapters.length + ' Chapters</div><h2>' + esc(x.title) + "</h2>" +
      (x.title_en ? '<p class="en muted" style="margin-top:-6px">' + esc(x.title_en) + "</p>" : "") +
      "<p>" + esc(x.description || "") + "</p>" + edition(x) +
      '<div class="flow"><span>① ಅಧ್ಯಾಯ ಓದಿ</span><i>→</i><span>② ' + (T ? "ಟೆಸ್ಟ್ ಬರೆಯಿರಿ" : "ಪ್ರಶ್ನೆ ಬಿಡಿಸಿ") + '</span><i>→</i><span>③ ತಪ್ಪುಗಳನ್ನು ಪುನರಾವರ್ತಿಸಿ</span></div>' +
      '<div class="acts"><a class="btn btn-gold" href="' + safe(u) + '" target="_blank" rel="noopener">' + ic("dl") + "ಸಂಪೂರ್ಣ ಪುಸ್ತಕ" + (x.size ? " · " + esc(x.size) : "") + "</a>" +
      (T ? '<a class="btn btn-navy" href="/tests' + (x.tests || (off ? "#in" : "")) + '">ಟೆಸ್ಟ್ ಸರಣಿ</a>' : "") + '<button class="btn btn-line" type="button" data-share="' + esc(s) + '">' + ic("share") + "ಹಂಚಿಕೊಳ್ಳಿ</button></div>" +
      '<details class="more"><summary>📂 ಅಧ್ಯಾಯವಾರು PDF (' + x.chapters.length + ")</summary><div class=\"chap-grid\">" + rows + "</div></details></div></article>";
  }

  var LIB = window.LIB = { items: [], card: card, folder: folder, slugOf: slugOf, edition: edition };
  LIB.load = function () {
    return D.json("/data/pdfs.json").then(function (d) {
      LIB.items = (d.items || []).filter(function (x) { return x && x.title && (x.file || x.link); });
      LIB.items.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
      return LIB.items;
    });
  };
  function find(s) { return LIB.items.find(function (x) { return slugOf(x) === s; }); }
  function remember(title, url, sub) { if (window.LEARN) LEARN.recent({ k: "pdf", id: url, title: title, sub: sub || "", url: url }); }
  LIB.bind = function (root) {
    root.addEventListener("click", function (e) {
      var p = e.target.closest("[data-prev]"), sh = e.target.closest("[data-share]"), cp = e.target.closest("[data-chprev]");
      if (cp) {
        var bk = cp.closest(".feature-book"), bt = bk && bk.querySelector("h2");
        var row = cp.closest(".chap"), rt = row && row.querySelector("b");
        remember(rt ? rt.textContent : "ಅಧ್ಯಾಯ " + cp.dataset.chn, cp.getAttribute("href"), bt ? bt.textContent : "");
      }
      if (p) { var x = find(p.dataset.prev); if (x) { remember(x.title, urlOf(x), x.category); D.preview(x.title, urlOf(x), !!x.file); } }
      else if (sh) { var y = find(sh.dataset.share); if (y) D.share(y.title, "/library/#" + slugOf(y)); }
      else if (cp && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
        e.preventDefault(); D.preview("ಅಧ್ಯಾಯ " + (cp.dataset.chn || cp.dataset.chprev), cp.getAttribute("href"), true);
        try { var r = D.get("daksha-read"); r[cp.dataset.chprev] = Date.now(); D.put("daksha-read", r); } catch (er) {}
      } else if (cp) { var r2 = D.get("daksha-read"); r2[cp.dataset.chprev] = Date.now(); D.put("daksha-read", r2); }
    });
  };
})();
