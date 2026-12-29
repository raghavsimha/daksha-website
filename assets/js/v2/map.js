/* Daksha 2.0 Map Pro: a new interface around the same map engine (map-pro.js, unchanged logic).
   Runs just before map-pro.js: swaps the emoji for outline icons and gives the engine three hooks (MAP_PRO_UI.panel / paint / card).
   Layers, places, topic maps, search, measuring, links and Pin Drop decks all come from the engine and its data files. */
(function () {
  var UI = window.DUI, MP = window.MAP_PRO, TP = window.MAP_PRO_TOPICS || {}, L = window.MAP_PRO_L, ic = UI.icon, esc = UI.esc, root = document.getElementById("mp"), phone = window.matchMedia("(max-width: 820px)");
  document.body.classList.add("v-mappage");

  var G = {                                                     /* outline icon per layer */
    links: '<path d="M3 9c4 0 5-3 9-3s5 3 9 3M3 15h18M7 8v11M17 8v11M12 6v9"/>', dams: '<path d="M4 5h5l3 14H4z"/><path d="M14 10c1.500 1 3 1 4.500 0M15 14c1.200 1 2.800 1 4.500 0M16 18c1 .8 2.500.8 4 0"/>', falls: '<path d="M4 5h7v14M11 5c5 0 6 2 6 6v8M7 9v7"/><path d="M9 20c2-1.500 8-1.500 11 0"/>',
    lakes: '<ellipse cx="12" cy="13" rx="8.500" ry="5"/><path d="M8 12.500c1.300 1 2.700 1 4 0s2.700-1 4 0"/>', coast: '<path d="M3.500 17c2 1.500 4 1.500 6 0s4-1.500 6 0 4 1.500 5 .5"/><path d="M12 13V6M12 6c-3 0-5 1.500-6 4h12c-1-2.500-3-4-6-4z"/>',
    ports: '<circle cx="12" cy="5.500" r="2"/><path d="M12 7.500V20M5 13c0 4 3 7 7 7s7-3 7-7M8.500 11h7"/>', islands: '<path d="M4 18c3-5 13-5 16 0z"/><path d="M12 14c0-4 1-6 3-8M15 6c-2-1.500-4-1-5 .5M15 6c2-.8 4 0 4.500 2"/>', straits: '<path d="M4 4c4 3 4 13 0 16M20 4c-4 3-4 13 0 16M12 5v3M12 11v3M12 17v2.500"/>',
    hq: '<path d="M5 20V8l7-4 7 4v12M3.500 20h17M9 11h.01M15 11h.01M9 15h.01M15 15h.01"/>', caps: '<path d="M4 9.500 12 4l8 5.500zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16"/>', news: UI.paths.news,
    hills: '<path d="m3.500 18.500 6-10 4 6.500 2-3 5 6.500z"/>', peaks: '<path d="m4 19 8-14 8 14z"/><path d="m9 10.500 3 2 3-2"/>', passes: '<path d="m3.500 18 4.500-9 4 6 4-6 4.500 9"/><path d="M12 15v5"/>',
    wild: '<circle cx="7" cy="10" r="1.700"/><circle cx="12" cy="7.500" r="1.700"/><circle cx="17" cy="10" r="1.700"/><path d="M12 11.500c-3 0-5 3-5 5 0 3 3.500 1.500 5 1.500s5 1.500 5-1.500c0-2-2-5-5-5z"/>', parks: '<path d="M12 4 6.500 12H9l-4 5.500h14L15 12h2.500zM12 17.500V21"/>', nature: '<path d="M5 19C4 10 10 5 20 5c0 10-5 15-13 13"/><path d="M5 20c2-5 5-8 9-10"/>',
    volcano: '<path d="m4 20 5-10h6l5 10z"/><path d="M12 7V3.500M8.500 7 7 4.500M15.500 7 17 4.500"/>', heritage: '<path d="M12 3v3M8 10l4-4 4 4M6 14l2-4h8l2 4M5 20v-6h14v6M10 20v-3h4v3M3.500 20h17"/>', edicts: '<path d="M7 4h10v16H7z"/><path d="M10 8h4M10 11.500h4M10 15h2.500M5 20h14"/>',
    dynasty: '<path d="m4 8 4 4 4-6 4 6 4-4-1.500 10h-13z"/>', indus: '<path d="M9 4h6M10 4v3c-3 1.500-4 4-4 6.500C6 17 8 20 12 20s6-3 6-6.500c0-2.500-1-5-4-6.500V4M6.500 12h11"/>', history: '<path d="m5 4 10 11M19 4 9 15M7 13l4 4M17 13l-4 4M5.500 20 9 16.500M18.500 20 15 16.500"/>',
    industry: '<path d="M4 20V9l5 3.500V9l5 3.500V5h5v15z"/><path d="M8 16h.01M12 16h.01M16 16h.01"/>', minerals: '<path d="m7 5-3.500 5L12 20l8.500-10L17 5zM3.500 10h17M9.500 10 12 20l2.500-10L12 5z"/>', energy: '<path d="M13 3 5.500 13.500H11L10 21l8-11h-5.500z"/>', fuel: '<path d="M12 3.500c4 5 6 7.500 6 10.500a6 6 0 0 1-12 0c0-3 2-5.500 6-10.500z"/><path d="M12 17a3 3 0 0 1-3-3"/>',
    crops: '<path d="M12 21V9M12 13c-4 0-6-2-6-5 4 0 6 2 6 5zM12 10c0-4 2-6 5.500-6 0 4-1.500 6-5.500 6z"/>', science: '<circle cx="12" cy="12" r="1.500"/><ellipse cx="12" cy="12" rx="9" ry="3.800" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.800" transform="rotate(-30 12 12)"/>',
    riv: '<path d="M8 3c5 4-5 6 1 10s0 5 4 8M14 3c5 4-5 6 1 10s0 5 4 8"/>', grid: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', nm: '<path d="M5 18 10 6h1l5 12M7 14h7M18 18V10"/>'
  };
  Object.keys(MP.LAYERS).forEach(function (k) { MP.LAYERS[k].forEach(function (l) { l[3] = UI.svg(G[l[0]] || UI.paths.pin); }); });
  Object.keys(TP).forEach(function (k) { if (Array.isArray(TP[k])) TP[k].forEach(function (t) { t.ic = ""; }); });

  var GROUPS = [["base", "ಮೂಲ", "Base", ["nm", "riv", "grid"]], ["news", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news", ["news"]], ["water", "ನೀರು ಮತ್ತು ಕರಾವಳಿ", "Water & coast", ["dams", "falls", "lakes", "coast", "ports", "islands", "straits"]],
    ["land", "ಭೂರೂಪ ಮತ್ತು ಪ್ರಕೃತಿ", "Landforms & nature", ["hills", "peaks", "passes", "wild", "parks", "nature", "volcano"]], ["town", "ಆಡಳಿತ ಕೇಂದ್ರಗಳು", "Capitals & centres", ["hq", "caps"]],
    ["past", "ಇತಿಹಾಸ ಮತ್ತು ಪರಂಪರೆ", "History & heritage", ["heritage", "edicts", "dynasty", "indus", "history"]], ["eco", "ಆರ್ಥಿಕತೆ", "Economy", ["industry", "minerals", "energy", "fuel", "crops", "science", "links"]]];
  var START = { ka: [["nm,riv", "ಜಿಲ್ಲೆ + ನದಿ", "Districts + rivers"], ["news,nm", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news"], ["dams,riv", "ಅಣೆಕಟ್ಟು", "Dams"], ["wild,nm", "ವನ್ಯಜೀವಿ", "Wildlife"], ["nm,t-relief", "ಎತ್ತರ", "Relief"], ["nm,t-soils", "ಮಣ್ಣು", "Soils"]],
    in: [["nm,riv", "ರಾಜ್ಯ + ನದಿ", "States + rivers"], ["news,nm", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news"], ["nm,t-koppen", "ವಾಯುಗುಣ", "Climate"], ["nm,t-relief", "ಎತ್ತರ", "Relief"], ["nm,t-ashoka", "ಅಶೋಕ", "Ashoka"]],
    w: [["news,nm", "ಸುದ್ದಿಯಲ್ಲಿ", "In the news"], ["straits", "ಜಲಸಂಧಿ", "Straits"], ["volcano", "ಜ್ವಾಲಾಮುಖಿ", "Volcanoes"], ["nm,t-pol", "ದೇಶಗಳು", "Countries"], ["nm,t-gdp", "GDP", "GDP"], ["nm,t-koppen", "ವಾಯುಗುಣ", "Climate"]] };
  var shut = { town: 1, past: 1, eco: 1 }, tab = "lay", S = null, pan, themes;

  function setup(side) {
    pan = document.createElement("section"); pan.className = "vm-panel"; pan.id = "vm-panel"; pan.setAttribute("aria-label", L("ನಕ್ಷೆಯ ಆಯ್ಕೆಗಳು", "Map options"));
    pan.innerHTML = '<div class="vm-grab" aria-hidden="true"></div><div class="vm-tabs" role="tablist">' + [["lay", "ಪದರಗಳು", "Layers"], ["ca", "ಸುದ್ದಿ", "News"], ["geo", "ವಿಷಯ", "Themes"], ["hist", "ಇತಿಹಾಸ", "History"]].map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '">' + L(t[1], t[2]) + "</button>"; }).join("") +
      '</div><button type="button" class="v-ib" data-shut aria-label="' + L("ಫಲಕ ಮುಚ್ಚಿ", "Close panel") + '">' + ic("x") + '</button><div class="vm-themes" hidden></div>' +
      '<div class="vm-foot"><a href="/mind/#pin">' + ic("pin") + L("ಪಿನ್ ಡ್ರಾಪ್", "Pin Drop") + '</a><a href="/maps/">' + ic("layers") + L("ಪುಸ್ತಕದ ನಕ್ಷೆಗಳು", "Book maps") + "</a></div>";
    side.parentNode.insertBefore(pan, side); themes = pan.querySelector(".vm-themes"); pan.insertBefore(side, themes);
    var src = document.querySelector(".mp-src"); if (src) { var d = document.createElement("details"); d.className = "vm-src"; d.innerHTML = "<summary>" + L("ನಕ್ಷೆಯ ಮೂಲ ಮತ್ತು ಪರವಾನಗಿ", "Map sources and licences") + "</summary>"; d.appendChild(src); pan.appendChild(d); }
    root.insertAdjacentHTML("beforeend", '<button type="button" class="vm-open" aria-controls="vm-panel">' + ic("layers") + "<span>" + L("ಪದರಗಳು", "Layers") + "</span><b hidden></b></button>");
    var I = { in: '<path d="M12 6v12M6 12h12"/>', out: '<path d="M6 12h12"/>', reset: '<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/>', ruler: '<path d="m4 15.500 11.500-11.500 4.500 4.500L8.500 20z"/><path d="m8 11.500 2 2M11 8.500l2 2M14 5.500l2 2"/>', full: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
      pen: '<path d="m4 20 1-5L16 4l4 4L9 19z"/><path d="m13.500 6.500 4 4"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>', opt: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>' };
    root.querySelectorAll(".mp-ctl button").forEach(function (b) { b.innerHTML = UI.svg(I[b.dataset.c]); });
    pan.addEventListener("click", function (e) {
      var t = e.target.closest("[data-tab]"), th = e.target.closest("[data-th]"), s = e.target.closest("[data-start]");
      if (t) { tab = t.dataset.tab; show(); }
      else if (e.target.closest("[data-shut]")) { toggle(false); root.querySelector(".vm-open").focus(); }
      else if (th) { S.choose(S.topic && S.topic.id === th.dataset.th ? "" : th.dataset.th); if (phone.matches) toggle(false); }
      else if (s) { location.hash = "#" + S.map + "/" + s.dataset.start; if (phone.matches) toggle(false); }
    });
    root.querySelector(".vm-open").addEventListener("click", function () { toggle(true); pan.querySelector("[data-tab]").focus({ preventScroll: true }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && phone.matches && !root.classList.contains("vm-closed")) toggle(false); });
    /* drag the sheet down to close (phones) */
    var y0 = null, gr = pan.querySelector(".vm-grab");
    gr.addEventListener("pointerdown", function (e) { y0 = e.clientY; try { gr.setPointerCapture(e.pointerId); } catch (x) {} });
    gr.addEventListener("pointermove", function (e) { if (y0 != null) pan.style.transform = "translateY(" + Math.max(0, e.clientY - y0) + "px)"; });
    ["pointerup", "pointercancel"].forEach(function (n) { gr.addEventListener(n, function (e) { if (y0 == null) return; var d = e.clientY - y0; y0 = null; pan.style.transform = ""; if (d > 60 || Math.abs(d) < 4) toggle(false); }); });
    toggle(!phone.matches);
  }
  function toggle(o) { root.classList.toggle("vm-closed", !o); root.querySelector(".vm-open").setAttribute("aria-expanded", o); }

  function groups(side) {
    var rows = {}, all = side.querySelector(".mp-l.all"), head = side.querySelector(".mp-sh");
    side.querySelectorAll(".mp-l:not(.all)").forEach(function (r) {
      var b = r.querySelector("[data-l]"), a = r.querySelector("a"); rows[b.dataset.l] = r; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", b.getAttribute("aria-pressed"));
      if (b.dataset.l === "nm" || b.dataset.l === "riv" || b.dataset.l === "grid") b.querySelector("i").innerHTML = UI.svg(G[b.dataset.l]);
      if (a) a.innerHTML = UI.svg('<path d="M8.500 6v12l9.500-6z"/>');
    });
    if (head) head.remove();
    if (all) { var b0 = all.querySelector('[data-all="0"]'); b0.textContent = b0.textContent.replace(/^\W*?(?=[ಀ-೿A-Z])/, ""); }
    var blank = !S.topic && !Object.keys(S.on).some(function (k) { return S.on[k]; });
    if (blank && all) all.insertAdjacentHTML("afterend", '<div class="vm-start"><p>' + L("ಖಾಲಿ ನಕ್ಷೆ. ಇಲ್ಲಿಂದ ಆರಂಭಿಸಿ:", "Blank map. Start with:") + "</p><div>" + START[S.map].map(function (s) { return '<button type="button" data-start="' + s[0] + '">' + L(s[1], s[2]) + "</button>"; }).join("") + "</div></div>");
    GROUPS.forEach(function (g) {
      var r = g[3].map(function (k) { return rows[k]; }).filter(Boolean); if (!r.length) return;
      var n = g[3].filter(function (k) { return rows[k] && S.on[k]; }).length, d = document.createElement("details"); d.className = "vm-g"; d.open = !shut[g[0]] || n > 0;
      d.innerHTML = "<summary><b>" + L(g[1], g[2]) + "</b><small" + (n ? ' class="on"' : "") + ">" + n + "/" + r.length + "</small>" + ic("down") + "</summary>";
      d.querySelector("summary").addEventListener("click", function () { shut[g[0]] = d.open ? 1 : 0; });
      r.forEach(function (x) { d.appendChild(x); }); side.appendChild(d);
    });
  }
  function show() {
    pan.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === tab); });
    pan.querySelector(".mp-side").hidden = tab !== "lay"; themes.hidden = tab === "lay";
    if (tab === "lay") return;
    var hist = tab !== "geo", list = S.topics.filter(function (t) { return tab === "ca" ? t.news : tab === "hist" ? t.hist && !t.news : !t.hist; });
    function one(t) {
      return '<button type="button" data-th="' + t.id + '" aria-pressed="' + (S.topic === t) + '"><span class="sw">' + (t.pol ? window.MAP_PRO_POL.map(function (c) { return { c: c }; }) : (t.news || !t.cls.length) && t.kinds ? Object.keys(t.kinds).map(function (k) { return { c: (t.kc || {})[k] || (window.MAP_PRO_KC || {})[k] || "#7B1E1E" }; }).slice(0, 8) : t.cls.slice(0, 8)).map(function (c) { return '<i style="background:' + c.c + '"></i>'; }).join("") + "</span><span><b>" + esc(L(t.kn, t.en)) + "</b><small>" + (t.news ? t.sites.length + " " + L("ಸ್ಥಳಗಳು", "places") : t.when ? esc(L(t.when[0], t.when[1])) : t.pol ? L("ಗಡಿಗಳು ಮತ್ತು ಹೆಸರು", "Borders and names") : t.cls.length + " " + L("ವರ್ಗಗಳು", "classes")) + "</small></span></button>";
    }
    var hg = [];                                                            /* history: one block per source (dynasty maps, then each book) */
    if (hist) list.forEach(function (t) { var g = t.grp ? t.grp[0] : ""; if (hg.indexOf(g) < 0) hg.push(g); });
    themes.innerHTML = (tab === "ca" ? '<p class="vm-note">' + L("ಸುದ್ದಿಯಲ್ಲಿರುವ ಸ್ಥಳಗಳು. ಒಂದು ನಕ್ಷೆ ಆರಿಸಿ, ಚುಕ್ಕೆ ತಟ್ಟಿ ಓದಿ.", "Places in the news. Choose a map, then tap a dot to read.") + "</p>" : "") + (list.length ? hist ? hg.map(function (g) {
      var a = list.filter(function (t) { return (t.grp ? t.grp[0] : "") === g; });
      return (hg.length > 1 ? '<h3 class="vm-gh">' + esc(a[0].grp ? L(a[0].grp[0], a[0].grp[1]) : L("ರಾಜವಂಶಗಳು ಮತ್ತು ನಾಗರಿಕತೆ", "Dynasties and civilisation")) + "</h3>" : "") + '<div class="vm-line">' + a.map(one).join("") + "</div>";
    }).join("") :window.MAP_PRO_GROUPS.map(function (g) {
      var a = list.filter(function (t) { return t.g === g[0]; }); return a.length ? '<h3 class="vm-gh">' + L(g[1], g[2]) + '</h3><div class="vm-cards">' + a.map(one).join("") + "</div>" : "";
    }).join("") : '<p class="v-empty">' + L("ವಿಶ್ವ ನಕ್ಷೆಗೆ ಇವು ಇನ್ನೂ ಇಲ್ಲ. ಕರ್ನಾಟಕ ಅಥವಾ ಭಾರತ ಆರಿಸಿ.", "None for the world map yet. Choose Karnataka or India.") + "</p>");
  }

  window.MAP_PRO_UI = {
    sheet: function () { return phone.matches; },
    pads: function () {                                                     /* px of the map covered by the search bar and the explanation panel */
      if (phone.matches) return [112, 0, root.classList.contains("vm-topic") ? 128 : 70, 0];
      var i = root.classList.contains("vm-topic") && root.querySelector(".mp-info"); return [66, i ? i.offsetWidth + 18 : 0, 8, root.classList.contains("vm-closed") ? 0 : 14];
    },
    panel: function (side, s) {
      S = s; if (!pan) setup(side);
      groups(side); show();
      var n = Object.keys(s.on).filter(function (k) { return s.on[k]; }).length + (s.topic ? 1 : 0), b = root.querySelector(".vm-open b"); b.textContent = n; b.hidden = !n;
    },
    paint: function (t, leg) { if (S) { S.topic = t; if (pan) show(); } if (phone.matches) { var d = leg.querySelector("details"); if (d) d.open = false; } root.classList.toggle("vm-topic", !!t); },
    card: function (o) { root.classList.toggle("vm-sel", !!o); if (o && phone.matches && pan) toggle(false); }
  };
})();
