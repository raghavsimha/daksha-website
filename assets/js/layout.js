/* Shared chrome + helpers for every page. Pages set <body data-page="…">. */
(function () {
  var I = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    lib: '<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/><path d="M9 7h6"/>',
    test: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    pyq: '<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/>',
    ca: '<path d="M4 4h12v16H6a2 2 0 0 1-2-2z"/><path d="M16 8h4v10a2 2 0 0 1-2 2"/><path d="M8 8h4M8 12h4M8 16h3"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    dl: '<path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    gift: '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 16-9 17z"/><path d="M4 21c4-6 8-9 12-11"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3 3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3 3 3 0 0 1-3-3"/>',
    lang: '<path d="M4 5h9M8 3v2c0 5-2 9-5 11M6 9c1 3 4 6 7 7M13 21l4-10 4 10M14.5 18h5"/>'
  };
  function icon(n, cls) { return '<svg class="ico' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || "") + "</svg>"; }

  var NAV = [
    ["home", "/", "ಮುಖಪುಟ"], ["library", "/library/", "ಗ್ರಂಥಾಲಯ"], ["tests", "/tests", "ಟೆಸ್ಟ್ ಸರಣಿ"],
    ["pyq", "/pyq/", "PYQ ಬ್ಯಾಂಕ್"], ["ca", "/current-affairs/", "ಪ್ರಚಲಿತ"], ["videos", "/videos/", "ವಿಡಿಯೋ"],
    ["maps", "/maps/", "ನಕ್ಷೆಗಳು"], ["about", "/about/", "ಸಂಸ್ಥಾಪಕರು"]
  ];
  var SOC = { telegram: "https://t.me/dakshacivilsprep", youtube: "https://www.youtube.com/@dakshacivilsprep", instagram: "https://www.instagram.com/daksha_civilsprep" };
  var page = document.body.getAttribute("data-page") || "";
  function cur(k) { return k === page ? ' aria-current="page"' : ""; }

  var hdr = '<a class="skip" href="#main">ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ</a><header class="hdr"><div class="wrap">' +
    '<a class="brand" href="/" aria-label="Daksha Civils Prep ಮುಖಪುಟ"><img src="/assets/img/logo.jpg" alt="" width="42" height="42"><span><b>ದಕ್ಷ ಸಿವಿಲ್ಸ್ ಪ್ರೆಪ್</b><small>Daksha Civils Prep</small></span></a>' +
    '<nav aria-label="ಮುಖ್ಯ ಮೆನು"><ul class="dnav">' + NAV.map(function (n) { return '<li><a href="' + n[1] + '"' + cur(n[0]) + ">" + n[2] + "</a></li>"; }).join("") + "</ul></nav>" +
    '<a class="btn btn-navy btn-sm hdr-cta" href="/progress/"' + cur("progress") + ">" + icon("chart") + "ನನ್ನ ಪ್ರಗತಿ</a></div></header>";

  var more = [["plan", "/plan/", "ನನ್ನ ದಿನದ ಯೋಜನೆ", "clock"], ["series", "/series/", "ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್", "test"], ["ca", "/current-affairs/", "ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ", "ca"], ["videos", "/videos/", "ವಿಡಿಯೋ ಅಕಾಡೆಮಿ", "video"], ["maps", "/maps/", "ನಕ್ಷೆ ಅಕಾಡೆಮಿ", "map"], ["mappro", "/maps/pro/", "ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ", "map"], ["mind", "/mind/", "ಮೈಂಡ್ ಜಿಮ್", "brain"],
    ["about", "/about/", "ಸಂಸ್ಥಾಪಕರು", "user"], ["progress", "/progress/", "ನನ್ನ ಪ್ರಗತಿ", "chart"], ["tg", SOC.telegram, "Telegram ಸೇರಿ", "ext"],
    ["app", "#install-app", "ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ", "dl"]];
  var inMore = more.some(function (m) { return m[0] === page; });
  var bnav = '<nav class="bnav" aria-label="ಕೆಳಗಿನ ಮೆನು">' +
    '<a href="/"' + cur("home") + ">" + icon("home") + "ಮುಖಪುಟ</a>" +
    '<a href="/library/"' + cur("library") + ">" + icon("lib") + "ಗ್ರಂಥಾಲಯ</a>" +
    '<a href="/tests"' + cur("tests") + ">" + icon("test") + "ಟೆಸ್ಟ್</a>" +
    '<a href="/pyq/"' + cur("pyq") + ">" + icon("pyq") + "PYQ</a>" +
    '<button type="button" aria-expanded="false" aria-controls="more-sheet"' + (inMore ? ' style="color:var(--gold)"' : "") + ">" + icon("more") + "ಇನ್ನಷ್ಟು</button></nav>" +
    '<div class="sheet" id="more-sheet" role="dialog" aria-modal="true" aria-label="ಇನ್ನಷ್ಟು ವಿಭಾಗಗಳು"><div class="bg"></div><div class="pan"><div class="grab"></div><div class="grid2">' +
    more.map(function (m) { return '<a href="' + m[1] + '"' + (m[0] === "tg" ? ' target="_blank" rel="noopener"' : m[0] === "app" ? ' class="app-inst" hidden' : "") + ">" + icon(m[3]) + m[2] + "</a>"; }).join("") + "</div></div></div>";

  var ftr = '<footer class="ftr"><div class="wrap"><div class="cols">' +
    '<div><a class="brand" href="/" style="color:#fff"><img src="/assets/img/logo.jpg" alt="" width="42" height="42" loading="lazy"><span><b style="color:#fff">ದಕ್ಷ ಸಿವಿಲ್ಸ್ ಪ್ರೆಪ್</b><small>Daksha Civils Prep</small></span></a>' +
    '<p class="mission-line">Quality Education for Everyone, Completely Free</p><p>ಕನ್ನಡ ಮಾಧ್ಯಮದ UPSC, KPSC, KAS ಮತ್ತು KEA ಆಕಾಂಕ್ಷಿಗಳಿಗಾಗಿ ಉಚಿತ ಡಿಜಿಟಲ್ ಗ್ರಂಥಾಲಯ. ಜಾಹೀರಾತು ಇಲ್ಲ, ಶುಲ್ಕ ಇಲ್ಲ, ಲಾಗಿನ್ ಬೇಕಿಲ್ಲ.</p></div>' +
    '<div><h4>ಕಲಿಯಿರಿ</h4><ul><li><a href="/library/">PDF ಗ್ರಂಥಾಲಯ</a></li><li><a href="/series/">ಪರೀಕ್ಷಾವಾರು ಟೆಸ್ಟ್ ಸರಣಿ</a></li><li><a href="/tests">ಅಧ್ಯಾಯವಾರು ಟೆಸ್ಟ್</a></li><li><a href="/pyq/">PYQ ಬ್ಯಾಂಕ್</a></li><li><a href="/maps/">ನಕ್ಷೆ ಅಕಾಡೆಮಿ</a></li><li><a href="/mind/">ಮೈಂಡ್ ಜಿಮ್</a></li></ul></div>' +
    '<div><h4>ನವೀಕರಣಗಳು</h4><ul><li><a href="/current-affairs/">ಪ್ರಚಲಿತ ವಿದ್ಯಮಾನ</a></li><li><a href="/videos/">ವಿಡಿಯೋ ಅಕಾಡೆಮಿ</a></li><li><a href="/plan/">ನನ್ನ ದಿನದ ಯೋಜನೆ</a></li><li><a href="/progress/">ನನ್ನ ಪ್ರಗತಿ</a></li><li><a href="/about/">ಸಂಸ್ಥಾಪಕರು</a></li></ul></div>' +
    '<div><h4>ಸಮುದಾಯ</h4><ul><li><a href="' + SOC.telegram + '" target="_blank" rel="noopener">Telegram</a></li><li><a href="' + SOC.youtube + '" target="_blank" rel="noopener">YouTube</a></li><li><a href="' + SOC.instagram + '" target="_blank" rel="noopener">Instagram</a></li></ul></div>' +
    '</div><div class="base"><span>© ' + new Date().getFullYear() + ' Daksha Civils Prep · ಸಂಪೂರ್ಣ ಉಚಿತ ಉಪಕ್ರಮ · <a href="/privacy/" style="color:inherit">ಗೌಪ್ಯತಾ ನೀತಿ</a> · <a href="/disclaimer/" style="color:inherit">ಹಕ್ಕು ನಿರಾಕರಣೆ</a></span><span>ಸ್ಥಾಪಕರು: ರಾಘವ್</span></div>' +
    '<p class="small" style="margin:12px 0 0;opacity:.75;font-size:.78rem;line-height:1.6">ಸ್ವತಂತ್ರ ಖಾಸಗಿ ಶೈಕ್ಷಣಿಕ ಉಪಕ್ರಮ; ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ಅಲ್ಲ. UPSC, KPSC, KEA ಅಥವಾ ಯಾವುದೇ ಸರ್ಕಾರಿ ಸಂಸ್ಥೆಯೊಂದಿಗೆ ಸಂಬಂಧವಿಲ್ಲ. Independent private initiative, not a government website; not affiliated with UPSC, KPSC, KEA or any government body. Official sites: <a href="https://kpsc.karnataka.gov.in" target="_blank" rel="noopener" style="color:inherit">kpsc.karnataka.gov.in</a> · <a href="https://cetonline.karnataka.gov.in/kea" target="_blank" rel="noopener" style="color:inherit">KEA</a></p></div></footer><div class="toast" role="status" aria-live="polite"></div>';

  /* ---------- app mode (Android app / installed PWA / /app/): app bar + 5 permanent tabs, no website footer ---------- */
  var APP = document.documentElement.classList.contains("app");
  var TAB = { home: "home", "app-home": "home", library: "study", maps: "study", ca: "study", videos: "study", reader: "study", mind: "study", tests: "tests", series: "tests", pyq: "tests",
    revise: "revise", plan: "profile", progress: "profile", about: "profile", privacy: "profile", disclaimer: "profile", profile: "profile" };
  if (APP) {
    var AI = {
      study: '<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>',
      revise: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M12 8v4l2.5 2"/>',
      profile: I.user
    };
    var tabs = [["home", "/app/", "Home", I.home], ["study", "/app/#study", "Study", AI.study], ["tests", "/tests", "Tests", I.test],     // app interface is English-only
      ["revise", "/app/#revise", "Revise", AI.revise], ["profile", "/app/#profile", "Profile", AI.profile]];
    var HT = { study: "study", revise: "revise", saved: "revise", profile: "profile", stats: "profile", downloads: "profile" };
    var tabOf = function () { return page === "app-home" ? (HT[(location.hash.match(/^#(\w+)/) || [])[1]] || "home") : (TAB[page] || ""); };
    hdr = '<a class="skip" href="#main">Skip to content</a><header class="abar"><a class="abrand" href="/app/" aria-label="Daksha Civils Prep home">' +
      '<img src="/assets/img/app/icon-192.png" alt="" width="34" height="34"><span><b>ದಕ್ಷ</b><small>CIVILS PREP</small></span></a>' +
      '<a class="aico" href="/app/#search" aria-label="Search">' + icon("search") + "</a>" +
      '<a class="aico" href="/app/#profile" aria-label="Profile">' + icon("user") + "</a></header>";
    bnav = '<nav class="tabs" aria-label="App menu">' + tabs.map(function (t) {
      return '<a href="' + t[1] + '" data-tab="' + t[0] + '"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        t[3] + "</svg><span>" + t[2] + '</span><i class="tdot" hidden></i></a>';
    }).join("") + "</nav>";
    ftr = '<div class="toast" role="status" aria-live="polite"></div>';
  }
  /* Daksha 2.0: same chrome slots, new HTML (assets/js/v2/shell.js). Not loaded in V1. */
  var DUI = window.DUI || {};
  if (DUI.on && DUI.chrome) { var v2 = DUI.chrome({ hdr: hdr, bnav: bnav, ftr: ftr }); hdr = v2.hdr; bnav = v2.bnav; ftr = v2.ftr; }
  document.body.insertAdjacentHTML("afterbegin", hdr);
  document.body.insertAdjacentHTML("beforeend", ftr + bnav);
  /* language switch (website only; the app is English): Kannada <-> English, remembered on this device. See boot.js + i18n.js */
  if (!APP && DUI.setLang) (function () {
    var en = DUI.en, b = '<button type="button" class="lang-sw" data-noi18n data-lang-to="' + (en ? "kn" : "en") + '" lang="' + (en ? "kn" : "en") + '" aria-label="' + (en ? "ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ · Switch to Kannada" : "Switch to English · ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಿಸಿ") + '" title="' + (en ? "ಕನ್ನಡ" : "English") + '">' +
      icon("lang") + '<span class="ls-l">' + (en ? "ಕನ್ನಡ" : "English") + '</span><span class="ls-s">' + (en ? "ಕ" : "EN") + "</span></button>";
    var spot = document.querySelector(".v-hact") || document.querySelector(".hdr .wrap");
    if (spot) { if (spot.classList.contains("v-hact")) spot.insertAdjacentHTML("afterbegin", b); else { var cta = spot.querySelector(".hdr-cta"); if (cta) cta.insertAdjacentHTML("beforebegin", b); else spot.insertAdjacentHTML("beforeend", b); } }
    document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-lang-to]"); if (t) DUI.setLang(t.getAttribute("data-lang-to")); });
  })();
  function markTab() {
    if (!APP) return;
    var cur = tabOf();
    document.querySelectorAll(".tabs a").forEach(function (a) { if (a.dataset.tab === cur) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var R = window.LEARN && LEARN.revision(), dot = document.querySelector('.tabs a[data-tab="revise"] .tdot');
    if (dot && R) dot.hidden = !(R.due.length + R.overdue.length);
  }
  markTab();
  window.addEventListener("hashchange", markTab);

  /* ---------- back button in the top bar, on every page except home ----------
     daksha-trail (this tab only) = the screens that led here. Back goes to the one before; with none (page opened from a link) it goes to the
     screen above. Running tests and games are never a place to go back to: opening one again would start it afresh. */
  var TRAIL = "daksha-trail", HOME = APP ? "/app/" : "/", LISTS = /^(ka|in|sc|pr|lr|up|kn|en|cs)?$/;
  function here() { return location.pathname + location.search + location.hash; }
  function spot(u) {                                                   // [path, screen]: filters and tabs of one screen count as the same screen
    var i = u.indexOf("#"), p = (i < 0 ? u : u.slice(0, i)).split("?")[0].replace(/index\.html$/, "").replace(/\.html$/, "").replace(/(.)\/$/, "$1"), h = i < 0 ? "" : u.slice(i + 1);
    p = p.replace(/^\/kn(?=\/|$)/, "") || "/";                            // the Kannada address of a page is the same screen
    if (p === "/tests") h = LISTS.test(h) ? "" : h;
    else if (p === "/mind") h = /^(L\d+|P\d+|match|order|pinmix|pinnews|lyr-.+)$/.test(h) ? h : "";
    else if (p === "/app") { h = h.split("?")[0]; if (h === "home") h = ""; }
    else if (p !== "/series") h = "";
    return [p, h];
  }
  function same(a, b) { a = spot(a); b = spot(b); return a[0] === b[0] && a[1] === b[1]; }
  function once(u) { var s = spot(u); return !!s[1] && (s[0] === "/tests" || s[0] === "/mind" || /\/write$/.test(s[1]) || s[1] === "welcome"); }
  function holds(a, b) { var x = /^ch-(\d+)$/.exec(spot(a)[1]), y = /^(?:ch|rev)-(\d+)-\d+$/.exec(spot(b)[1]); return !!x && !!y && x[1] === y[1]; }   // list of sets > one set
  function above(u) {
    var s = spot(u), p = s[0], h = s[1], m;
    if (p === "/tests" && h) {
      if ((m = /^(?:ch|rev)-(\d+)-\d+$/.exec(h))) return "/tests#ch-" + m[1];
      if ((m = /^(?:ch|rev)-(\d+)$/.exec(h))) return "/tests#" + (["", "in", "lr", "up", "sc", "pr", "kn", "en", "cs", "", "ah", "md", "mo", "kh", "po", "gk", "gk", "ma", "gs", "ca", "sg", "ec", "sch"][Math.floor(m[1] / 100)] || (m[1] > 2700 && m[1] < 2800 ? "mx" : ""));
      return "/tests#";
    }
    if (p === "/mind" && h) return /^(P|pin|lyr)/.test(h) ? "/mind/#pin" : "/mind/#levels";
    if (p === "/series") { m = h.split("/"); return !h ? "/tests" : m.length > 1 ? "/series/#" + m[0] : "/series/#"; }
    return HOME;
  }
  function trail() { try { return JSON.parse(sessionStorage.getItem(TRAIL)) || []; } catch (e) { return []; } }
  function keepTrail(t) { try { sessionStorage.setItem(TRAIL, JSON.stringify(t.slice(-30))); } catch (e) {} }
  function atHome(u) { var s = spot(u); return s[0] === "/" || (s[0] === "/app" && (!s[1] || s[1] === "welcome")); }
  var bar = document.querySelector(".v-hdr, .abar, .hdr .wrap"), bk = document.createElement("button");
  bk.type = "button"; bk.className = "nav-back"; bk.setAttribute("aria-label", APP ? "Back" : "ಹಿಂದೆ ಹೋಗಿ"); bk.title = APP ? "Back" : "ಹಿಂದೆ ಹೋಗಿ";
  bk.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 5.500 4.500 12l6.500 6.500"/></svg>';
  if (bar) bar.insertBefore(bk, bar.firstChild);
  function seen() {
    var u = here(), t = trail(), i;
    if (atHome(u)) t = [];
    for (i = 0; i < t.length; i++) if (same(t[i], u)) { t = t.slice(0, i); break; }
    while (t.length && once(t[t.length - 1]) && !holds(t[t.length - 1], u)) t.pop();
    t.push(u); keepTrail(t); bk.hidden = atHome(u) || page === "reader";   // the PDF reader has its own back button
  }
  bk.addEventListener("click", function () {
    var t = trail(), to = t.length > 1 ? t[t.length - 2] : DUI.to ? DUI.to(above(here())) : above(here()), N = window.navigation, e = N && N.currentEntry && N.entries()[N.currentEntry.index - 1];
    keepTrail(t.slice(0, -1));                                         // this screen is left behind, so the next Back cannot return to it
    if (e && e.url && same(e.url.replace(location.origin, ""), to)) { history.back(); return; }   // really the page before: the browser also restores the scroll position
    if (location.hash && to.indexOf("#") < 0 && to.split("?")[0] === location.pathname) to += "#";
    location.replace(to);
  });
  seen();
  window.addEventListener("hashchange", seen);
  window.addEventListener("pageshow", function (e) { if (e.persisted) seen(); });
  window.addEventListener("pagehide", function () { var t = trail(); if (t.length && same(t[t.length - 1], here())) { t[t.length - 1] = here(); keepTrail(t); } });   // filters chosen on this page

  var sheet = document.getElementById("more-sheet") || document.createElement("div"), mb = document.querySelector(".bnav button") || document.createElement("button");
  if (!sheet.querySelector(".bg")) sheet.innerHTML = '<div class="bg"></div>';
  function setSheet(o) { sheet.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); }
  mb.addEventListener("click", function () { setSheet(!sheet.classList.contains("open")); });
  sheet.querySelector(".bg").addEventListener("click", function () { setSheet(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setSheet(false); D.closeModal(); } });

  /* ---------- helpers ---------- */
  var MON = ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"];
  var D = window.D = {
    icon: icon, MON: MON, SOC: SOC, APP: APP, markTab: markTab,
    esc: function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); },
    safe: function (u) { u = String(u || ""); return /^(https:\/\/|\/(?!\/))/.test(u) ? D.esc(u) : "#"; },
    json: function (url) {
      return fetch(url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    },
    date: function (d) { var t = new Date(d); return isNaN(t) ? D.esc(d) : t.getDate() + " " + MON[t.getMonth()] + " " + t.getFullYear(); },
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } },
    put: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    toast: function (m) { var t = document.querySelector(".toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 2400); },
    share: function (title, url) {
      url = new URL(url, location.origin).href; if (DUI.to) url = DUI.to(url);
      if (navigator.share) return navigator.share({ title: title, url: url }).catch(function () {});
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { D.toast("ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ · Link copied"); }, function () { prompt("Copy link:", url); });
      else prompt("Copy link:", url);
    },
    modal: function (title, body, foot) {
      var m = document.getElementById("modal");
      if (!m) {
        document.body.insertAdjacentHTML("beforeend", '<div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="modal-t"><div class="bg"></div><div class="box"><div class="mh"><h3 id="modal-t"></h3><button class="icon-btn" type="button" aria-label="ಮುಚ್ಚಿ">' + icon("x") + '</button></div><div class="mb"></div><div class="mf"></div></div></div>');
        m = document.getElementById("modal");
        m.querySelector(".bg").onclick = D.closeModal; m.querySelector(".mh button").onclick = D.closeModal;
      }
      m._ret = document.activeElement;
      m.querySelector("#modal-t").textContent = title;
      m.querySelector(".mb").innerHTML = body;
      m.querySelector(".mf").innerHTML = foot || "";
      m.querySelector(".mf").style.display = foot ? "" : "none";
      m.classList.add("open"); document.body.style.overflow = "hidden";
      m.querySelector(".mh button").focus();
    },
    closeModal: function () {
      var m = document.getElementById("modal"); if (!m || !m.classList.contains("open")) return;
      m.classList.remove("open"); m.querySelector(".mb").innerHTML = ""; document.body.style.overflow = "";
      if (m._ret && m._ret.focus) m._ret.focus();
    },
    /* PDF preview: inline viewer on desktop; phones open the browser's own viewer */
    /* app mode: a PDF stored on this site opens in the in-app reader (/app/read/); other PDFs (GitHub Releases) open as before */
    readerUrl: function (url) {
      if (!APP) return "";
      try { var u = new URL(url, location.origin); } catch (e) { return ""; }
      return u.origin === location.origin && /\.pdf$/i.test(u.pathname) ? "/app/read/?f=" + encodeURIComponent(decodeURIComponent(u.pathname)) : "";
    },
    preview: function (title, url, dl) {
      var rd = D.readerUrl(url); if (rd) { location.href = rd; return; }
      var mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
      if (mobile || /^https:\/\/(drive|docs)\.google/.test(url)) { window.open(url, "_blank", "noopener"); return; }
      D.modal(title, '<iframe src="' + D.safe(url) + '#view=FitH" title="' + D.esc(title) + '" loading="lazy"></iframe>',
        '<a class="btn btn-line" href="' + D.safe(url) + '" target="_blank" rel="noopener">' + icon("ext") + "ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ</a>" +
        (dl ? '<a class="btn btn-navy" href="' + D.safe(url) + '" download>' + icon("dl") + "ಡೌನ್‌ಲೋಡ್</a>" : ""));
    },
    reveal: function (root) {
      var els = (root || document).querySelectorAll(".rv:not(.in)");
      if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -40px" });
      els.forEach(function (e) { io.observe(e); });
    }
  };
  D.reveal();
  if (APP) document.addEventListener("click", function (e) {      // runs after the page's own handlers (mark read, recent)
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || a.hasAttribute("download") || a.dataset.ext) return;
    var rd = D.readerUrl(a.getAttribute("href")); if (rd) { e.preventDefault(); location.href = rd; }
  });

  /* privacy-friendly analytics (GoatCounter: no cookies). Enabled when data/site.json has a code. */
  /* D.track("daily-finish", "title") records a GoatCounter event (shows under Pages with that name).
     Events fired before count.js has loaded wait in a queue; each name counts once per page load. */
  var gq = [], gsent = {};
  function gsend(e) { try { window.goatcounter.count({ path: e[0], title: e[1] || e[0], event: true }); } catch (x) {} }
  D.track = function (name, title) {
    if (gsent[name]) return; gsent[name] = 1;
    if (window.goatcounter && window.goatcounter.count) gsend([name, title]); else gq.push([name, title]);
    var cr = D.creator(); if (cr && CRX[name]) D.track("creator/" + cr + "/" + CRX[name], "Creator " + cr + ": " + CRX[name]);
  };

  /* ---------- creator links: /c/<name> lands with ?utm_source=<name>&utm_medium=creator ----------
     Events (GoatCounter Pages, filter "creator/"): creator/<name> = visit from the link, creator/<name>/return = came back on a later day,
     creator/<name>/book | test | install = what those students did afterwards. The name is kept on this device for 60 days (first link wins). */
  var CRK = "daksha-creator", CRX = { "book-open": "book", "daily-finish": "test", "series-finish": "test", "test-finish": "test", "app-installed": "install", "app-install-yes": "install", "signin-done": "signin" };
  D.creator = function () {
    try { var o = JSON.parse(localStorage.getItem(CRK) || "null"); return o && Date.now() - o.t < 60 * 864e5 ? o.n : ""; } catch (e) { return ""; }
  };
  (function () {
    try {
      var p = new URLSearchParams(location.search), n = String(p.get("utm_source") || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40);
      var today = new Date().toDateString(), o = JSON.parse(localStorage.getItem(CRK) || "null");
      if (p.get("utm_medium") === "creator" && n) {
        if (!o || Date.now() - o.t >= 60 * 864e5) { o = { n: n, t: Date.now(), d: today }; localStorage.setItem(CRK, JSON.stringify(o)); }
        D.track("creator/" + n, "Creator link: " + n);
        if (o.n !== n) return;                                   /* came again through another creator's link: the first one keeps the student */
      } else if (o && Date.now() - o.t < 60 * 864e5 && o.d !== today) {
        o.d = today; localStorage.setItem(CRK, JSON.stringify(o));
        D.track("creator/" + o.n + "/return", "Creator " + o.n + ": came back");
      }
    } catch (e) {}
  })();

  /* ---------- return visits: do students come back? (counts only; nothing about the student is sent) ----------
     The device remembers its first day (localStorage daksha-seen). Events, <w> = Monday of the week of the first visit:
     visitor/<w>/new = first visit, /day1 = came back the very next day, /week1 = came back within 7 days, /week2 = came back on day 8-14 (each once).
     visitor-back = any return on a later day (once a day). visitor-earlier = already studying here before this counter began: never counted as new.
     Days are Indian days. Read with tools\website\gc_report.py. */
  (function () {
    try {
      var K = "daksha-seen", day = Math.floor((Date.now() + 198e5) / 864e5), o = JSON.parse(localStorage.getItem(K) || "null");
      var save = function () { localStorage.setItem(K, JSON.stringify(o)); };
      var ev = function (n) { D.track("visitor/" + new Date((o.f - (o.f + 3) % 7) * 864e5).toISOString().slice(0, 10) + "/" + n, "Students, first visit in that week: " + n); };
      if (!o || !o.l) {
        var old = ["read", "last", "best", "rev", "hist", "daily", "qotd", "qlog", "srs", "recent", "bm", "mind", "series", "plan", "pdfpos", "acct", "appbar"].some(function (k) {
          var v = localStorage.getItem("daksha-" + k); return v && v !== "{}" && v !== "[]" && v !== "null";
        });
        o = old ? { f: 0, l: day } : { f: day, l: day }; save();
        if (old) D.track("visitor-earlier", "Students from before the return counter"); else ev("new");
        return;
      }
      if (day <= o.l) return;
      var n = day - o.f, w1 = o.f && n <= 7 && !o.w1, w2 = o.f && n >= 8 && n <= 14 && !o.w2;
      o.l = day; if (w1) o.w1 = 1; if (w2) o.w2 = 1; save();
      D.track("visitor-back", "Students who came back on a later day");
      if (o.f && n === 1) ev("day1");
      if (w1) ev("week1");
      if (w2) ev("week2");
    } catch (e) {}
  })();

  /* ---------- book analytics: which book, which edition (Kannada / English), read or download, which chapter ----------
     Events (filter "book/"): book/<slug>/read | download | ch-<n>. English editions have slugs ending in -english.
     Also one roll-up per page: books-english / books-kannada. Runs in the capture phase, before a click can leave the page. */
  function bookIndex() {
    var ix = {}, items = (window.LIB && LIB.items) || [];
    items.forEach(function (b) {
      var s = (window.LIB && LIB.slugOf) ? LIB.slugOf(b) : b.slug; if (!s) return;
      [b.file, b.link].forEach(function (u) { if (u) ix[pathOf(u)] = { s: s, b: b }; });
      (b.chapters || []).forEach(function (c) { if (c.file) ix[pathOf(c.file)] = { s: s, b: b, n: c.n }; });
      ix["slug:" + s] = { s: s, b: b };
    });
    return ix;
  }
  function pathOf(u) { try { var x = new URL(u, location.origin); return decodeURIComponent(x.origin === location.origin ? x.pathname : x.href.split("#")[0]); } catch (e) { return String(u); } }
  function isPdf(u) { return /\.pdf($|[?#])/i.test(u) || /github\.com\/[^/]+\/[^/]+\/releases\/download\//.test(u); }
  D.trackBook = function (key, act) {                             /* key: a book slug or a PDF address */
    var ix = bookIndex(), hit = ix["slug:" + key] || ix[pathOf(key)], s, nm, en;
    if (hit) { s = hit.s; nm = (hit.b.title_en || hit.b.title || s); if (hit.n) act = "ch-" + hit.n; }
    else { s = "pdf" + pathOf(key).replace(/^https?:\/\/[^/]+/, "").replace(/\.pdf$/i, ""); nm = s; }
    en = /-english$/.test(s) || /-en\//.test(s) || /-english\b/.test(s);
    D.track("book/" + s + "/" + act, nm + " · " + (en ? "English" : "Kannada") + " · " + act);
    D.track(en ? "books-english" : "books-kannada", en ? "Books: English edition opened" : "Books: Kannada edition opened");
    D.track("book-open", "Book or chapter opened");
  };
  document.addEventListener("click", function (e) {
    var t = e.target, x;
    if (!t || !t.closest) return;
    try {
      if ((x = t.closest("[data-read]"))) return D.trackBook(x.dataset.read, "read");
      if ((x = t.closest("[data-prev]"))) return D.trackBook(x.dataset.prev, "read");
      if ((x = t.closest("[data-dl]"))) return D.trackBook(x.dataset.dl, "download");
      x = t.closest("a[href]"); if (!x) return;
      var h = x.getAttribute("href");
      if (isPdf(h)) D.trackBook(h, x.hasAttribute("download") ? "download" : "read");
    } catch (er) {}
  }, true);
  /* D.shareRow(label, text, url): an invite row with WhatsApp, Telegram and (on phones) the system share sheet */
  D.shareRow = function (label, text, url) {
    if (DUI.to) url = DUI.to(url);                                      // a Kannada student shares the Kannada address
    var e = function (s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); };
    return '<div class="invite">' + (label ? "<span>" + label + "</span>" : "") +
      '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text + "\n" + url) + '">WhatsApp</a>' +
      '<a class="btn btn-tg btn-sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(url) + "&text=" + encodeURIComponent(text) + '">Telegram</a>' +
      (navigator.share ? '<button type="button" class="btn btn-line btn-sm btn-share" data-text="' + e(text) + '" data-url="' + e(url) + '">🔗 ಇತರೆ</button>' : "") + "</div>";
  };
  document.addEventListener("click", function (e) {      // share buttons: count them, and open the phone's share sheet
    var a = e.target.closest && e.target.closest("a.btn-wa, a.btn-tg, .btn-share");
    if (!a) return;
    if (a.classList.contains("btn-share")) {
      D.track("share-other", "ಇತರೆ ಹಂಚಿಕೆ");
      try { navigator.share({ title: "Daksha Civils Prep", text: a.dataset.text, url: a.dataset.url }).catch(function () {}); } catch (x) {}
      return;
    }
    D.track(a.classList.contains("btn-wa") ? "share-whatsapp" : "share-telegram", a.classList.contains("btn-wa") ? "WhatsApp ಹಂಚಿಕೆ" : "Telegram ಹಂಚಿಕೆ");
  });
  /* ---------- app (PWA): offline service worker + "install app" ---------- */
  var isApp = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (isApp) document.documentElement.classList.add("is-app");
  if (!DUI.preview && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
        // files this page loaded before the worker took over: save them so this page also opens offline
        var urls = [location.href.split("#")[0]].concat((performance.getEntriesByType ? performance.getEntriesByType("resource") : []).map(function (e) { return e.name; }));
        if (reg.active) reg.active.postMessage({ type: "cache-urls", urls: urls });
      }).catch(function () {});
    });
  }
  var instEvt = null, IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) && !/CriOS|FxiOS|Instagram|FBAN|FBAV/i.test(navigator.userAgent);
  var BAR_KEY = "daksha-appbar";
  function canInstall() { return !isApp && (instEvt || IOS); }
  function showInstall() {
    var ok = !!canInstall();
    document.querySelectorAll(".app-inst").forEach(function (a) { a.hidden = !ok; });
    var bar = document.querySelector(".appbar"), dismissed = +(localStorage.getItem(BAR_KEY) || 0);
    if (ok && !bar && Date.now() - dismissed > 14 * 864e5) {
      document.body.insertAdjacentHTML("beforeend", '<div class="appbar" role="region" aria-label="ಆ್ಯಪ್"><img src="/assets/img/app/icon-192.png" alt="" width="40" height="40">' +
        "<span><b>ದಕ್ಷ ಆ್ಯಪ್ ಪಡೆಯಿರಿ</b><small>ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಓದಿ</small></span>" +
        '<button type="button" class="btn btn-gold btn-sm app-go">ಇನ್‌ಸ್ಟಾಲ್</button><button type="button" class="icon-btn app-x" aria-label="ಮುಚ್ಚಿ">' + icon("x") + "</button></div>");
      bar = document.querySelector(".appbar");
      bar.querySelector(".app-go").onclick = installApp;
      bar.querySelector(".app-x").onclick = function () { try { localStorage.setItem(BAR_KEY, Date.now()); } catch (e) {} bar.remove(); };
    } else if (!ok && bar) bar.remove();
  }
  function installApp(e) {
    if (e && e.preventDefault) e.preventDefault();
    setSheet(false);
    D.track("app-install-click", "ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಕ್ಲಿಕ್");
    if (instEvt) {
      instEvt.prompt();
      instEvt.userChoice.then(function (c) { if (c && c.outcome === "accepted") D.track("app-install-yes", "ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಆಯಿತು"); instEvt = null; showInstall(); }, function () {});
      return;
    }
    if (IOS) D.modal("iPhone ನಲ್ಲಿ ದಕ್ಷ ಆ್ಯಪ್",
      '<ol class="ios-steps"><li>Safari ಕೆಳಗಿನ <b>Share</b> ಬಟನ್ (⬆️ ಇರುವ ಚೌಕ) ಒತ್ತಿ.</li><li><b>Add to Home Screen</b> ಆಯ್ಕೆ ಮಾಡಿ.</li><li>ಮೇಲಿನ <b>Add</b> ಒತ್ತಿ. ದಕ್ಷ ಐಕಾನ್ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ ಬರುತ್ತದೆ.</li></ol>' +
      '<p class="muted">Safari: Share → Add to Home Screen → Add.</p>');
  }
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href="#install-app"]'); if (a) installApp(e); });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); instEvt = e; showInstall(); });
  window.addEventListener("appinstalled", function () { instEvt = null; D.track("app-installed", "ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಆಯಿತು"); showInstall(); D.toast("ದಕ್ಷ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಆಯಿತು ✓"); });
  if (isApp) D.track("app-open", "ಆ್ಯಪ್‌ನಿಂದ ತೆರೆಯಲಾಗಿದೆ");
  showInstall();
  D.installApp = installApp;

  D.json("/data/site.json").then(function (s) {
    var c = s && s.analytics && s.analytics.goatcounter;
    if (c && /^[a-z0-9-]+$/.test(c) && location.hostname !== "localhost" && !DUI.preview) {
      try { var rf = sessionStorage.getItem("daksha-ref"); if (rf) { sessionStorage.removeItem("daksha-ref"); window.goatcounter = Object.assign(window.goatcounter || {}, { referrer: rf }); } } catch (e) {}   // where the student came from, before / sent them to /kn/
      var sc = document.createElement("script"); sc.async = true; sc.src = "https://gc.zgo.at/count.js";
      sc.onload = function () { gq.splice(0).forEach(gsend); };
      sc.setAttribute("data-goatcounter", "https://" + c + ".goatcounter.com/count"); document.body.appendChild(sc);
    }
  }).catch(function () {});
})();
