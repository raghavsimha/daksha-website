/* Daksha 2.0 shell: header, bottom bar, menu sheet and footer for layout.js, plus small UI helpers shared by the V2 pages.
   No learning logic lives here. layout.js calls DUI.chrome() and inserts the HTML it returns. */
(function () {
  var UI = window.DUI, page = document.body.getAttribute("data-page") || "", APP = document.documentElement.classList.contains("app");
  /* UI.L comes from boot.js: the visitor's language (website default Kannada, app English) */
  var L = UI.L;

  var P = UI.paths = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
    book: '<path d="M12 6.5C9.5 4.8 6.5 4.6 3.5 5.3v13c3-.7 6-.5 8.500 1.200 2.500-1.700 5.500-1.900 8.500-1.200v-13c-3-.7-6-.5-8.500 1.200z"/><path d="M12 6.500v13"/>',
    map: '<path d="M9 4.500 3.500 6.500v13L9 17.500l6 2 5.500-2v-13L15 6.500z"/><path d="M9 4.500v13M15 6.500v13"/>',
    test: '<rect x="5" y="4" width="14" height="17" rx="2.500"/><path d="M9 4V3h6v1M8.500 12.500l2.200 2.200 4.800-4.900"/>',
    revise: '<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20 3.500v4h-4M12 8v4.300l2.800 1.700"/>',
    mind: '<path d="M9.500 4.500A2.800 2.800 0 0 0 6.700 7.300 3.200 3.200 0 0 0 4.500 12a3.200 3.200 0 0 0 2 4.500 3 3 0 0 0 5.500 1.300V6.800a2.500 2.500 0 0 0-2.500-2.300z"/><path d="M14.500 4.500a2.800 2.800 0 0 1 2.800 2.800 3.200 3.200 0 0 1 2.200 4.700 3.200 3.200 0 0 1-2 4.500 3 3 0 0 1-5.500 1.300"/>',
    pyq: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    news: '<path d="M4 5h12.500v14H6a2 2 0 0 1-2-2z"/><path d="M16.500 9H20v8a2 2 0 0 1-2 2M7.500 9H13M7.500 12.500H13M7.500 16H11"/>',
    video: '<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><path d="m10.500 9.500 4 2.500-4 2.500z"/>',
    chart: '<path d="M4 20h16M7 16.500v-5M12 16.500v-10M17 16.500v-7"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', next: '<path d="m9.500 6 6 6-6 6"/>', down: '<path d="m6 9.500 6 6 6-6"/>',
    user: '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>', send: '<path d="M20.500 4 3.500 11l6 2.500L12 20l3-5z"/><path d="m9.500 13.500 5-4"/>',
    dl: '<path d="M12 4v11m0 0-4.500-4.500M12 15l4.500-4.500M5 20h14"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.300-4.300"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', flame: '<path d="M12 3.500c.8 3 4.800 4.800 4.800 9.500a4.800 4.800 0 0 1-9.600 0c0-2 .9-3.300 2-4.300 0 1.900.8 2.800 1.800 2.800 0-2.800-.8-4.800 1-8z"/>',
    pin: '<path d="M12 21c-.6-3.500-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-5.900 7.500-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
    cards: '<rect x="4" y="6" width="10" height="13" rx="2"/><path d="M8.500 3.500H18a2 2 0 0 1 2 2V16"/>', time: '<path d="M4 12h16M7 9v6M12 7v10M17 9v6"/>',
    steps: '<path d="M4 19h4v-4h4v-4h4V7h4"/>', star: '<path d="m12 4 2.400 5 5.600.8-4 3.900.9 5.500L12 16.600l-4.900 2.600.9-5.500-4-3.900 5.600-.8z"/>', dice: '<rect x="4.500" y="4.500" width="15" height="15" rx="3.500"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01" stroke-width="2.600"/>',
    layers: '<path d="m12 4 8.500 4.500L12 13 3.500 8.500z"/><path d="m3.500 12.500 8.500 4.500 8.500-4.500"/>', note: '<path d="M6 3.500h9l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.500a1 1 0 0 1 1-1z"/><path d="M9 12h6M9 16h4M14.500 3.500V8H19"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M8 3.500v3M16 3.500v3M4 10h16M9 14.500l2 2 4-4"/>', target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".6"/>',
    bag: '<path d="M5.500 8h13l-1 12.500h-11z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>'
  };
  UI.svg = function (p) { return '<svg class="vi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
  UI.icon = function (n) { return UI.svg(P[n] || ""); };
  var ic = UI.icon;
  UI.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  UI.ring = function (pct, label) { return '<span class="v-ring" style="--p:' + (pct || 0) + '" role="img" aria-label="' + UI.esc(label) + '"><b>' + (pct == null ? "–" : pct + "<small>%</small>") + "</b></span>"; };
  UI.bar = function (pct) { return '<span class="v-bar"><i style="width:' + Math.max(0, Math.min(100, pct || 0)) + '%"></i></span>'; };

  /* chapter id -> name and book, from data/pdfs.json (same ids as the tests) */
  UI.chapters = function (items) {
    var m = {};
    items.forEach(function (b) {
      if (/-english$/.test(b.slug || "")) return;          /* same chapter ids as the Kannada edition, which has both names */
      (b.chapters || []).forEach(function (c) {
        var id = +c.test || (+b.ch_offset || 0) + c.n;
        if (c.test && m[id]) return;
        m[id] = c.test ? { kn: "ಭಾಗ " + ["", "ಎ", "ಬಿ", "ಸಿ", "ಡಿ"][id - 200], en: "Part " + "ABCD"[id - 201], book: b } : { kn: c.title, en: c.title_en || c.title, book: b, n: c.n };
      });
    });
    return function (id) {
      if (id > 2700 && id < 2800) { var x = m[id - 1000]; return { name: id === 2799 || !x ? L("ಮಿಶ್ರ ಅಭ್ಯಾಸ", "Mixed practice") : L(x.kn, x.en), book: L("ಮಾನಸಿಕ ಸಾಮರ್ಥ್ಯ · CDS / CSAT ಉನ್ನತ ಹಂತ", "Mental Ability · CDS / CSAT Advanced"), cover: x ? x.book.cover : "" }; }
      var c = m[id]; if (c) return { name: L(c.kn, c.en), book: L(c.book.category || c.book.title, c.book.title_en || ""), cover: c.book.cover };
      var f = (window.LEARN && LEARN.seriesNames || {})[id]; if (f) return { name: L(f[0], f[1]), book: id > 4800 ? L("ಮಹಿಳಾ ಮೇಲ್ವಿಚಾರಕಿ ಟೆಸ್ಟ್ ಸರಣಿ", "Women Supervisor test series") : id > 4300 ? L("FDA ಮತ್ತು SDA ಟೆಸ್ಟ್ ಸರಣಿ", "FDA and SDA test series") : id > 4100 ? L("GPSTR ಟೆಸ್ಟ್ ಸರಣಿ", "GPSTR test series") : id > 4000 ? L("ಜೂನಿಯರ್ ಎಂಜಿನಿಯರ್ (ಸಿವಿಲ್) ಸರಣಿ", "Junior Engineer (Civil) series") : id > 3900 ? L("ಕೃಷಿ ಅಧಿಕಾರಿ (AO/AAO) ಸರಣಿ", "Agriculture Officer (AO/AAO) series") : id > 3700 ? L("GPSTR ಟೆಸ್ಟ್ ಸರಣಿ", "GPSTR test series") : id > 3600 ? L("IEO ಪತ್ರಿಕೆ-2 ಸರಣಿ", "IEO Paper-2 series") : L("ಬೀಟ್ ಫಾರೆಸ್ಟರ್ ಸರಣಿ", "Beat Forester series"), cover: "" };
      if (id > 1800 && id < 1900) return { name: L("ಸಾಮಾನ್ಯ ವಿಜ್ಞಾನ · ಅಧ್ಯಾಯ ", "General Science · Chapter ") + "PCB".charAt(Math.floor((id - 1800) / 30)) + (id - 1800) % 30, book: "", cover: "" };
      return { name: id > 300 && id < 400 ? "UPSC Prelims " + (2000 + id % 100) : L("ಅಧ್ಯಾಯ ", "Chapter ") + id, book: "", cover: "" };
    };
  };

  var NAV = [["home", "/", "ಮುಖಪುಟ", "Home", "home"], ["maps", "/maps/pro/", "ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ", "Daksha Map Pro", "map"], ["library", "/library/", "ಗ್ರಂಥಾಲಯ", "Library", "book"],
    ["tests", "/tests", "ಟೆಸ್ಟ್", "Tests", "test"], ["revise", "/revise/", "ಪುನರಾವರ್ತನೆ", "Revise", "revise"], ["mind", "/mind/", "ಮೈಂಡ್ ಜಿಮ್", "Mind Gym", "mind"]];
  var MORE = [["plan", "/plan/", "ನನ್ನ ದಿನದ ಯೋಜನೆ", "plan", "peach"], ["series", "/series/", "ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್", "target", "sky"], ["exams", "/exams/", L("ಪರೀಕ್ಷೆಗಳ ಮಾಹಿತಿ", "Exam details"), "book", "mint"], ["mind", "/mind/", "ಮೈಂಡ್ ಜಿಮ್", "mind", "lav"], ["pyq", "/pyq/", "PYQ ಬ್ಯಾಂಕ್", "pyq", "sky"], ["ca", "/current-affairs/", "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ", "news", "peach"], ["videos", "/videos/", "ವಿಡಿಯೋ ಅಕಾಡೆಮಿ", "video", "rose"],
    ["plates", "/maps/", "ಪುಸ್ತಕದ ನಕ್ಷೆಗಳು", "layers", "teal"], ["progress", "/progress/", "ನನ್ನ ಪ್ರಗತಿ", "chart", "mint"], ["about", "/about/", "ಸಂಸ್ಥಾಪಕರು", "user", "lav"], ["store", "/store/", L("ಮುದ್ರಿತ ಪುಸ್ತಕಗಳು", "Print Edition"), "bag", "peach"], ["tg", "https://t.me/dakshacivilsprep", "Telegram ಸೇರಿ", "send", "sky"]];
  function cur(k) { return k === page || (k === "tests" && page === "series") ? ' aria-current="page"' : ""; }
  function demoOn() { try { return localStorage.getItem("daksha-demo") === "1"; } catch (e) { return false; } }
  UI.demoOn = demoOn;

  UI.chrome = function (v1) {
    if (page === "pyq") document.body.classList.add("v-pyq");
    var bi = document.querySelector(".mp-ban .mp-bi"); if (bi) bi.innerHTML = ic("map");
    /* names in 2.0: the interactive map = Daksha Map Pro, the gallery at /maps/ = Book maps */
    var cr = document.querySelector('.crumbs a[href$="/maps/"]'); if (cr) cr.textContent = "ಪುಸ್ತಕದ ನಕ್ಷೆಗಳು";
    if (/^\/maps\/(index\.html)?$/.test(UI.path)) {
      var h = document.getElementById("q-title"), was = "ನಕ್ಷೆ ಅಕಾಡೆಮಿ", now = L("ಪುಸ್ತಕದ ನಕ್ಷೆಗಳು", "Book maps");
      if (h) h.textContent = h.textContent.replace(was, now); document.title = document.title.replace(was, now);
    }
    if (APP) return { hdr: v1.hdr.replace(/<img [^>]*>/, '<img src="/assets/img/v2/daksha-logo.svg" alt="" width="55" height="34">'), bnav: v1.bnav, ftr: v1.ftr };   /* the app keeps its own bars, restyled */
    var hdr = '<a class="skip" href="#main">ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ</a><header class="v-hdr"><a class="v-brand" href="/" aria-label="Daksha Civils Prep ಮುಖಪುಟ"><img src="/assets/img/v2/daksha-logo.svg" alt="" width="68" height="42"><span><b>ದಕ್ಷ</b><small>Civils Prep</small></span></a>' +
      '<nav class="v-nav" aria-label="ಮುಖ್ಯ ಮೆನು">' + NAV.map(function (n) { return '<a href="' + n[1] + '"' + cur(n[0]) + ">" + ic(n[4]) + "<span>" + n[2] + "</span></a>"; }).join("") + "</nav>" +
      /* Daksha Print Edition: its own gold button, apart from the study menu (website only) */
      '<a class="v-shop" href="/store/"' + cur("store") + ' data-noi18n title="' + L("ಪುಸ್ತಕ ಮಳಿಗೆ", "Bookstore") + '">' + ic("bag") + "<span>" + L("ಪುಸ್ತಕ ಮಳಿಗೆ", "Bookstore") + "</span></a>" +
      '<div class="v-hact"><a class="v-ib" href="/progress/" aria-label="ನನ್ನ ಪ್ರಗತಿ" title="ನನ್ನ ಪ್ರಗತಿ"' + cur("progress") + ">" + ic("chart") + '</a><button class="v-ib" type="button" id="v-menu" aria-label="ಇನ್ನಷ್ಟು ವಿಭಾಗಗಳು" aria-expanded="false" aria-controls="more-sheet">' + ic("menu") + "</button></div></header>";
    var bnav = '<nav class="v-tabs" aria-label="ಕೆಳಗಿನ ಮೆನು">' + [NAV[0], NAV[2], NAV[1], NAV[3], NAV[4]].map(function (n) {
      return '<a href="' + n[1] + '"' + cur(n[0]) + "><i>" + ic(n[4]) + "</i><span>" + (n[0] === "maps" ? "ನಕ್ಷೆ" : n[2]) + "</span></a>";
    }).join("") + '</nav><div class="sheet" id="more-sheet" role="dialog" aria-modal="true" aria-label="ಇನ್ನಷ್ಟು ವಿಭಾಗಗಳು"><div class="bg"></div><div class="pan"><div class="grab"></div><div class="grid2">' +
      MORE.map(function (m) { return '<a href="' + m[1] + '"' + cur(m[0]) + (m[0] === "tg" ? ' target="_blank" rel="noopener"' : "") + '><i class="v-tile ' + m[4] + '">' + ic(m[3]) + "</i>" + m[2] + "</a>"; }).join("") +
      '<a href="#install-app" class="app-inst" hidden>' + ic("dl") + "ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ</a></div>" +
      (UI.preview ? '<div class="v-lab"><b>Daksha 2.0 preview</b><span>Only on this test site.</span><div><button type="button" data-v2="demo">' + (demoOn() ? "Remove sample progress" : "Show sample progress") + '</button><button type="button" data-v2="v1">Open Daksha 1.0</button></div></div>' : "") + "</div></div>";
    return { hdr: hdr, bnav: bnav, ftr: v1.ftr.replace('<a href="/maps/">ನಕ್ಷೆ ಅಕಾಡೆಮಿ</a>', '<a href="/maps/pro/">ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ</a>').replace('footer class="ftr"', 'footer class="ftr v-ftr"')
      /* Daksha Print Edition: store + the policy pages Razorpay asks for (website only; the app keeps its own footer) */
      .replace('<a href="/disclaimer/" style="color:inherit">ಹಕ್ಕು ನಿರಾಕರಣೆ</a>', '<a href="/disclaimer/" style="color:inherit">ಹಕ್ಕು ನಿರಾಕರಣೆ</a></span><span data-noi18n style="display:block;margin-top:6px"><a href="/store/" style="color:#E3C66E;font-weight:700">' + L("ಮುದ್ರಿತ ಪುಸ್ತಕಗಳು (Print Edition)", "Print Edition (printed books)") + '</a> · <a href="/policies/terms/" style="color:inherit">Terms</a> · <a href="/policies/refund/" style="color:inherit">Refund</a> · <a href="/policies/shipping/" style="color:inherit">Shipping</a> · <a href="/policies/contact/" style="color:inherit">Contact us</a>').replace('<img src="/assets/img/logo.jpg" alt="" width="42" height="42"', '<img src="/assets/img/v2/daksha-logo.svg" alt="" width="84" height="52"') };
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var m = t.closest("#v-menu"), b = t.closest("[data-v2]"), sh = document.getElementById("more-sheet");
    if (m && sh) { var o = !sh.classList.contains("open"); sh.classList.toggle("open", o); m.setAttribute("aria-expanded", o); }
    if (!b) return;
    if (b.dataset.v2 === "v1") UI.set("1");
    else if (b.dataset.v2 === "demo") {
      b.disabled = true; b.textContent = "…";
      var s = document.createElement("script"); s.src = "/assets/js/v2/demo.js" + UI.tag; s.onload = function () { UI.demo(!demoOn()); }; document.body.appendChild(s);
    }
  });
  document.addEventListener("DOMContentLoaded", function () {
    var sh = document.getElementById("more-sheet"), mb = document.getElementById("v-menu");
    if (sh && mb && window.MutationObserver) new MutationObserver(function () { mb.setAttribute("aria-expanded", sh.classList.contains("open")); }).observe(sh, { attributes: true, attributeFilter: ["class"] });
    if (UI.preview && demoOn() && !APP) document.body.insertAdjacentHTML("beforeend", '<div class="v-demo" role="note">ಮಾದರಿ ಡೇಟಾ · Sample progress, not real <button type="button" data-v2="demo">Remove</button></div>');
  });
})();
