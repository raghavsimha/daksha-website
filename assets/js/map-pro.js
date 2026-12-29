/* Daksha Map Pro (/maps/pro/): zoomable Karnataka / India / World maps with layers, search, place cards and distance measuring.
   Data: /data/mappro-<ka|in|w>.json (tools/website/map_pro_geo.py) + map-pro-data.js (layers, places) + mind-pin-levels.js.
   Link to a view: #<map>/<layer,layer>/<place name in English>.  "riv" = rivers, "nm" = district/state/country names, "grid" = latitude/longitude lines, "t-<id>" = topic map (map-pro-topics.js, map-pro-notes.js).
   Relief and sea pictures, neighbours, line crossings: tools/website/map_pro_look.py. Notes mode, picture and options menu: map-pro-tools.js. */
(function () {
  var D = window.D, esc = D.esc, MP = window.MAP_PRO, root = document.getElementById("mp"), UX = window.MAP_PRO_UI || {};      /* UX = optional V2 interface hooks (assets/js/v2/map.js) */
  var L = window.MAP_PRO_L;
  var MAPS = { ka: ["ಕರ್ನಾಟಕ", "Karnataka"], in: ["ಭಾರತ", "India"], w: ["ವಿಶ್ವ", "World"] };
  var REGN = { ka: ["ಜಿಲ್ಲೆ", "District"], in: ["ರಾಜ್ಯ", "State"], w: ["ದೇಶ / ಪ್ರದೇಶ", "Country / territory"] };
  var ZMAX = { ka: 14, in: 18, w: 40 };
  var geo = {}, cur = "", M = null, on = {}, sel = null, vb = { x: 0, y: 0, w: 1000 }, box = { w: 1, h: 1 }, measure = null, want = 0,
    TP = window.MAP_PRO_TOPICS || {}, zones = {}, hist = null, topic = null, at = null,
    ext = {}, X = {}, wb = null, iso = "", legTab = "exp", LS = 1, LN = window.MAP_PRO_LINES, SEAS = window.MAP_PRO_SEAS, POL = window.MAP_PRO_POL, hov = null;                  /* topic = the one shown, at = map point last tapped */

  root.innerHTML =
    '<div class="mp-top"><div class="mp-maps" role="group" aria-label="' + esc(L("ನಕ್ಷೆ ಆರಿಸಿ", "Choose a map")) + '">' + Object.keys(MAPS).map(function (k) {
      return '<button type="button" data-map="' + k + '">' + esc(L(MAPS[k][0], MAPS[k][1])) + "</button>";
    }).join("") + '</div><div class="mp-search"><label class="sr" for="mp-q">' + esc(L("ಸ್ಥಳ ಹುಡುಕಿ", "Search a place")) + "</label>" + D.icon("search") +
    '<input id="mp-q" type="search" autocomplete="off" placeholder="' + esc(L("ಸ್ಥಳ, ನದಿ, ಜಿಲ್ಲೆ ಹುಡುಕಿ…", "Search a place, river, district…")) + '"><div class="mp-res" id="mp-res" hidden></div></div><label class="mp-tsel"><span class="sr">' + esc(L("ವಿಷಯ ನಕ್ಷೆ", "Topic map")) + '</span><select id="mp-topic"></select></label></div>' +
    '<div class="mp-body"><aside class="mp-side" id="mp-side" aria-label="' + esc(L("ಪದರಗಳು", "Layers")) + '"></aside>' +
    '<div class="mp-map" id="mp-map"><div class="mp-load">' + esc(L("ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…", "Loading the map…")) + '</div>' +
    '<div class="mp-ctl">' + [["in", "+", "ಜೂಮ್ ಇನ್", "Zoom in"], ["out", "−", "ಜೂಮ್ ಔಟ್", "Zoom out"], ["reset", "⟲", "ಪೂರ್ಣ ನಕ್ಷೆ", "Whole map"], ["ruler", "📏", "ದೂರ ಅಳೆಯಿರಿ", "Measure distance"], ["full", "⛶", "ಪೂರ್ಣ ಪರದೆ", "Full screen"], ["pen", "✏", "ಟಿಪ್ಪಣಿ ಬರೆಯಿರಿ", "Draw notes"], ["cam", "📷", "ನಕ್ಷೆಯ ಚಿತ್ರ ಉಳಿಸಿ", "Save as picture"], ["opt", "☰", "ನಕ್ಷೆಯ ಆಯ್ಕೆಗಳು", "Map options"]].map(function (b) {
      return '<button type="button" data-c="' + b[0] + '" title="' + esc(L(b[2], b[3])) + '" aria-label="' + esc(L(b[2], b[3])) + '">' + b[1] + "</button>";
    }).join("") + '</div><div class="mp-scale" id="mp-scale" aria-hidden="true"><i></i><span></span></div><div class="mp-tip" id="mp-tip" role="status" hidden></div><div class="mp-hov" id="mp-hov" hidden></div></div>' +
    '<div class="mp-info"><div class="mp-leg" id="mp-leg" hidden></div><div class="mp-card" id="mp-card" aria-live="polite"></div></div></div>';
  var mapEl = document.getElementById("mp-map"), side = document.getElementById("mp-side"), card = document.getElementById("mp-card"),
    tip = document.getElementById("mp-tip"), q = document.getElementById("mp-q"), res = document.getElementById("mp-res"), scaleEl = document.getElementById("mp-scale");
  var leg = document.getElementById("mp-leg"), tsel = document.getElementById("mp-topic");
  var svg = null, gMarks = null, ctx = document.createElement("canvas").getContext("2d"), widths = {};

  function nm(o) { return L(o.kn, o.en); }
  function XY(lat, lon) { return [(lon - M.lon0) * M.k * M.c, (M.lat0 - lat) * M.k]; }
  function LL(x, y) { return [M.lat0 - y / M.k, M.lon0 + x / (M.k * M.c)]; }
  function km(a, b) {
    var r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2), y = Math.sin((b[1] - a[1]) * r / 2);
    return 12742 * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(a[0] * r) * Math.cos(b[0] * r) * y * y)));
  }
  function fmt(d) { return d < 10 ? d.toFixed(1) : Math.round(d).toLocaleString("en-IN"); }
  function num(v) { return v >= 100 ? Math.round(v).toLocaleString("en-IN") : String(+v.toPrecision(3)); }
  function people(n) { return L(n >= 1e7 ? num(n / 1e7) + " ಕೋಟಿ" : n >= 1e5 ? num(n / 1e5) + " ಲಕ್ಷ" : n.toLocaleString("en-IN"), n >= 1e9 ? num(n / 1e9) + " billion" : n >= 1e6 ? num(n / 1e6) + " million" : n.toLocaleString("en-US")); }
  function money(m) { return L(m >= 1e6 ? num(m / 1e6) + " ಲಕ್ಷ ಕೋಟಿ ಡಾಲರ್" : num(m / 10) + " ಕೋಟಿ ಡಾಲರ್", "$" + (m >= 1e6 ? num(m / 1e6) + " trillion" : m >= 1e3 ? num(m / 1e3) + " billion" : num(m) + " million")); }
  function perHead(v) { return L(Math.round(v).toLocaleString("en-IN") + " ಡಾಲರ್", "$" + Math.round(v).toLocaleString("en-US")); }
  function facts(r) {                                                       /* World Bank rows of a country: [label, value, year] */
    var b = cur === "w" && wb && wb[r.en], o = [];
    if (b && b[0]) o.push([L("ಜನಸಂಖ್ಯೆ", "Population"), people(b[0]), b[1]]);
    if (b && b[2]) o.push(["GDP", money(b[2]), b[3]]);
    if (b && b[0] && b[2] && b[1] === b[3]) o.push([L("ತಲಾ GDP", "GDP per person"), perHead(b[2] * 1e6 / b[0]), b[3]]);
    return o;
  }
  function wbFill() {                                                       /* World Bank figures -> values of the three world topics */
    (TP.w || []).forEach(function (t) {
      if (!t.wb || !wb) return; t.v = {};
      M.regions.forEach(function (r) { var b = wb[r.en]; if (!b) return; var v = t.wb === "pop" ? b[0] : t.wb === "gdp" ? b[2] && b[2] * 1e6 : b[0] && b[2] && b[1] === b[3] ? b[2] * 1e6 / b[0] : 0; if (v) t.v[r.en] = v; });
    });
  }
  function value(t, v) { return t.wb === "pop" ? people(v) : t.wb === "gdp" ? money(v / 1e6) : t.wb ? perHead(v) : (v < 0.1 ? "<0.1" : v) + "%"; }
  function textW(t, px, bold) {
    var k = px + (bold ? "b" : "") + t;
    if (!widths[k]) { ctx.font = (bold ? "700 " : "600 ") + px + 'px "Plus Jakarta Sans","Noto Sans Kannada",sans-serif'; widths[k] = ctx.measureText(t).width; }
    return widths[k];
  }

  /* ---------- view ---------- */
  /* panels lie on top of the map (2.0), so the map is fitted and centred in the part that stays free: pads = [top, right, bottom, left] in px */
  var B = null;
  function pads() { return UX.pads ? UX.pads() : [0, 0, 0, 0]; }
  function mid() { var p = pads(); return [(p[3] + (box.w - p[1] - p[3]) / 2) / box.w, (p[0] + (box.h - p[0] - p[2]) / 2) / box.h]; }
  function bounds() { if (!B) { var b = cur !== "w" && svg && svg.querySelector(".mp-reg").getBBox(); B = b && b.width ? b : { x: 0, y: 0, width: M.W, height: M.H }; } return B; }
  function maxW() { var p = pads(), b = bounds(); return Math.max(b.width / (box.w - p[1] - p[3]), b.height / (box.h - p[0] - p[2])) * box.w * 1.04; }
  function home() { return !!svg && vb.w >= maxW() * .99; }
  function clamp() {
    vb.w = Math.max(M.W / ZMAX[cur], Math.min(maxW(), vb.w)); vb.h = vb.w * box.h / box.w;
    var p = pads(), m = mid(), b = bounds();
    function c(v, size, at, len, a, z, f) { return size * (1 - a - z) >= len ? at + len / 2 - size * f : Math.max(at - size * (0.2 + a), Math.min(at + len - size * (0.8 - z), v)); }
    vb.x = c(vb.x, vb.w, b.x, b.width, p[3] / box.w, p[1] / box.w, m[0]); vb.y = c(vb.y, vb.h, b.y, b.height, p[0] / box.h, p[2] / box.h, m[1]);
  }
  var raf = 0;
  function apply() {
    clamp(); svg.setAttribute("viewBox", vb.x + " " + vb.y + " " + vb.w + " " + vb.h);
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); });
  }
  function toMap(cx, cy) { var r = svg.getBoundingClientRect(); return [vb.x + (cx - r.left) / r.width * vb.w, vb.y + (cy - r.top) / r.height * vb.h]; }
  function zoomAt(f, p) { var lo = M.W / ZMAX[cur], nw = Math.max(lo, Math.min(maxW(), vb.w * f)), r = nw / vb.w; vb.x = p[0] - (p[0] - vb.x) * r; vb.y = p[1] - (p[1] - vb.y) * r; vb.w = nw; apply(); }
  function focus(p, w) { vb.w = Math.min(vb.w, w); vb.h = vb.w * box.h / box.w; var m = mid(); vb.x = p[0] - vb.w * m[0]; vb.y = p[1] - vb.h * m[1]; apply(); }
  function size() {
    var r = mapEl.getBoundingClientRect(); if (!r.width || !r.height) return;
    var cx = vb.x + vb.w / 2, cy = vb.y + (vb.h || 0) / 2, hm = home(); box = { w: r.width, h: r.height };
    if (svg) { if (hm) vb.w = maxW(); vb.h = vb.w * box.h / box.w; vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2; apply(); }
  }

  /* ---------- drawing: markers and labels keep one size on screen; a label is skipped when it would cover another ---------- */
  /* book history maps (map-pro-hbook-*.js): the topic carries its own places [kind, kn, en, lat, lon, note] */
  var KC = { cap: "#7B1E1E", city: "#6B4A2B", site: "#B0592E", site2: "#6F7F2E", site3: "#C48A2A", port: "#26457A", temple: "#8A2148", cave: "#6B5A43", stupa: "#C48A2A", edict: "#8A2148", insc: "#6F7F2E",
    battle: "#C0392B", uni: "#26457A", jain: "#B0592E", dot: "#6B5A43", meg: "#7B4B2A", prov: "#26457A", mre: "#8A2148", mn: "#C0392B", pil: "#26457A", oth: "#C48A2A" };
  window.MAP_PRO_KC = KC;
  function bsites() {
    if (!topic || !topic.sites || topic.map !== cur) return [];
    return topic._p || (topic._p = topic.sites.map(function (s, i) { return { key: topic.id + ":" + i, kn: s[1], en: s[2] || s[1], lat: s[3], lon: s[4], tk: s[0], note: s[5], note_en: s[6] || s[5], pq: s[7] || [], npq: s[8] || 0, nw: !!s[9], bs: topic, layers: [], facts: [] }; }));
  }
  /* real past questions (from our live chapter tests) that name this book-map place; texts come with the map's shape file */
  function pyqs(o) {
    var all = (hb[o.bs.hf] || {}).pq, L2 = all && all[o.bs.id];
    if (!o.npq || !L2) return "";
    var ch = {};
    return "<dt>📝 " + esc(L("ಈ ಸ್ಥಳದ ಬಗ್ಗೆ PYQ", "PYQs on this place")) + " <small>(" + o.npq + ")</small></dt><dd><ul class=\"mp-pyq\">" +
      o.pq.map(function (i) { var q = L2[i]; if (!q) return ""; ch[q[0]] = 1; return "<li><small>" + esc(q[1]) + "</small>" + esc(L(q[2], q[3] || q[2])) + "</li>"; }).join("") + "</ul>" +
      Object.keys(ch).map(function (c) { return '<a class="mp-pyq-go" href="/tests#ch-' + c + '">📝 ' + esc(L("ಅಧ್ಯಾಯ ಟೆಸ್ಟ್‌ನಲ್ಲಿ ಅಭ್ಯಾಸ ಮಾಡಿ", "Practise in the chapter test")) + (Object.keys(ch).length > 1 ? " " + c : "") + "</a>"; }).join(" ") + "</dd>";
  }
  function site(p) { return p.bs ? true : topic && topic.pl && topic.pl.indexOf(p.key) >= 0; }
  function shown() { return MP.places(cur).filter(function (p) { return p === sel || site(p) || p.layers.some(function (l) { return on[l]; }); }).concat(bsites().filter(function (p) { return p !== sel; }), sel && sel.bs ? [sel] : []); }
  function kcol(t, k) { return t && t.kc && t.kc[k] || KC[k] || "#7B1E1E"; }
  function colour(p) { if (p.bs) return kcol(p.bs, p.tk); if (site(p)) return "#7B1E1E"; var l = MP.LAYERS[cur].filter(function (x) { return on[x[0]] && p.layers.indexOf(x[0]) >= 0; })[0] || MP.layer(cur, p.layers[0]); return l[4]; }
  function draw() {
    var u = vb.w / box.w, used = [], dots = "", labs = "", zoom = M.W / vb.w;
    function free(x, y, w, h) {                                             /* screen px */
      if (x < 2 || y < 2 || x + w > box.w - 2 || y + h > box.h - 2) return false;
      for (var i = 0; i < used.length; i++) { var r = used[i]; if (x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1]) return false; }
      used.push([x, y, w, h]); return true;
    }
    function scr(p) { return [(p[0] - vb.x) / u, (p[1] - vb.y) / u]; }
    function zoneNames() {                                                  /* names printed on the coloured zones */
      var z = topic && !topic.hist && shapes(topic);
      if (!z) return;
      z.forEach(function (o) {
        var c = topic.cls.filter(function (k) { return k.k === o[0]; })[0]; if (!c || c.s === "" && topic.id === "relief" || iso && iso !== c.k) return;
        var t = c.s || nm(c).replace(/^\d+\.\s*/, "").split(" (")[0], px = (c.s ? 13 : 12) * LS, w = textW(t, px, true);
        (o[2] || []).forEach(function (p, i) {
          var s = scr(p), r = p[2] / u; if (r < (i ? w * .42 : Math.min(w * .3, 12 + px))) return;
          if (free(s[0] - w / 2, s[1] - px * .75, w, px * 1.5)) label(t, s[0], s[1] + px * .36, px, "mp-t zone", "middle", true);
        });
      });
    }
    function label(t, sx, sy, px, cls, anchor, bold) {
      labs += '<text class="' + cls + '" x="' + (vb.x + sx * u) + '" y="' + (vb.y + sy * u) + '" font-size="' + px * u + '" stroke-width="' + 3 * u + '" text-anchor="' + anchor + '"' + (bold ? ' font-weight="700"' : "") + ">" + esc(t) + "</text>";
    }
    var ps = shown().map(function (p) { var m = XY(p.lat, p.lon); return { p: p, m: m, s: scr(m) }; })
      .filter(function (o) { return o.s[0] > -10 && o.s[1] > -10 && o.s[0] < box.w + 10 && o.s[1] < box.h + 10; });
    ps.sort(function (a, b) { return (b.p === sel) - (a.p === sel); });
    ps.forEach(function (o) { used.push([o.s[0] - 5, o.s[1] - 5, 10, 10]); });
    ps.slice().reverse().forEach(function (o) {
      var s = o.p === sel;
      dots += (s ? '<circle class="mp-halo" cx="' + o.m[0] + '" cy="' + o.m[1] + '" r="' + 15 * u + '"/>' : "") +
        (o.p.npq ? '<circle class="mp-pqr" cx="' + o.m[0] + '" cy="' + o.m[1] + '" r="' + (s ? 11 : 8.6) * u + '" stroke-width="' + 1.6 * u + '"/>' : "") +   /* gold ring: asked in a PYQ */
        '<circle class="mp-dot" cx="' + o.m[0] + '" cy="' + o.m[1] + '" r="' + (s ? 8 : 5.5) * u + '" stroke-width="' + 1.8 * u + '" fill="' + colour(o.p) + '"/>';
    });
    ps.forEach(function (o) {
      var t = nm(o.p), s = o.p === sel, px = (s ? 14 : 11.5) * LS, w = textW(t, px, s), h = px * 1.35, x = o.s[0], y = o.s[1], g = s ? 12 : 8;
      if (s) { used.push([x - w / 2, y - g - h, w, h]); label(t, Math.max(w / 2 + 4, Math.min(box.w - w / 2 - 4, x)), y - g - 3, px, "mp-t sel", "middle", true); return; }
      if (free(x + g, y - h / 2, w, h)) label(t, x + g, y + px * 0.36, px, "mp-t", "start");
      else if (free(x - g - w, y - h / 2, w, h)) label(t, x - g, y + px * 0.36, px, "mp-t", "end");
      else if (free(x - w / 2, y + g, w, h)) label(t, x, y + g + px, px, "mp-t", "middle");
    });
    zoneNames();
    if (topic && topic.tx && topic.map === cur) topic.tx.forEach(function (r) {           /* the book map's own region and kingdom names */
      var t = L(r[0], r[4] || r[0]), px = (r[3] ? 14 : 12.5) * LS, w = textW(t, px, true), s = scr(XY(r[1], r[2]));
      if (free(s[0] - w / 2, s[1] - px * .8, w, px * 1.5)) label(t, s[0], s[1] + px * .36, px, "mp-t realm" + (r[3] ? "" : " htx"), "middle", true);
    });
    if (topic && topic.hist && X.hl && X.hl[topic.id]) { var hp = X.hl[topic.id], hs = scr(hp), ht = nm(topic), hx = 16 * LS, hw = textW(ht, hx, true); if (free(hs[0] - hw / 2, hs[1] - hx, hw, hx * 1.6)) label(ht, hs[0], hs[1] + 4, hx, "mp-t realm", "middle", true); }
    if (on.riv) M.rivers.forEach(function (r) {
      if (r.w < 2 && zoom < (cur === "ka" ? 1.2 : 1.9) && sel !== r) return;
      var t = nm(r), rx = 11 * LS, w = textW(t, rx), n = r.pts.length, best = null;
      for (var i = 0; i < 9 && !best; i++) { var m = r.pts[Math.floor(n * [5, 4, 6, 3, 7, 2, 8, 1, 9][i] / 10)], s = scr(m); if (free(s[0] - w / 2, s[1] - 15, w, 13)) best = s; }
      if (best) label(t, best[0], best[1] - 5, rx, "mp-t riv", "middle");
    });
    if (on.nm) {
      M.regions.slice().sort(function (a, b) { return b.a - a.a; }).forEach(function (r) {
        var t = nm(r), px = (cur === "w" ? 11 : 12) * LS, w = textW(t, px), s = scr(r.c);
        if (r.a / u < w * 0.8) return;
        if (free(s[0] - w / 2, s[1] - px * 0.7, w, px * 1.4)) label(t, s[0], s[1] + px * 0.36, px, "mp-t reg", "middle");
      });
      (SEAS[cur] || []).forEach(function (r) { if (r[4] > 1 && zoom < 2) return; var t = L(r[0], r[1]), px = (r[4] > 1 ? 11 : 13) * LS, w = textW(t, px) + t.length * px * .08 + 10, s = scr(XY(r[2], r[3])); if (free(s[0] - w / 2, s[1] - px, w, px * 1.6)) label(t, s[0], s[1] + 4, px, "mp-t sea", "middle"); });
      (X.near || M.near || []).forEach(function (r) { var px = 11.5 * LS, t = nm(r), w = textW(t, px), s = scr(r.c); if (r.a && r.a / u < w * .55) return; if (free(s[0] - w / 2, s[1] - 8, w, 15 * LS)) label(t, s[0], s[1] + 4, px, "mp-t near", "middle"); });
    }
    dots = lines(u, free, scr, label) + dots;
    if (measure && measure.length) {
      var a = measure[0], b = measure[1];
      if (b) dots += '<line class="mp-rule" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke-width="' + 2.5 * u + '" stroke-dasharray="' + 7 * u + " " + 5 * u + '"/>';
      measure.forEach(function (p) { dots += '<circle class="mp-rp" cx="' + p[0] + '" cy="' + p[1] + '" r="' + 5 * u + '" stroke-width="' + 2 * u + '"/>'; });
    }
    gMarks.innerHTML = dots + labs;
    var c = LL(vb.x + vb.w / 2, vb.y + vb.h / 2), per = km([c[0], c[1] - 0.05], [c[0], c[1] + 0.05]) / (0.1 * M.k * M.c) * u, d = 1;       /* km per screen px at the centre */
    [2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].forEach(function (v) { if (v / per <= 110) d = v; });
    scaleEl.firstChild.style.width = d / per + "px"; scaleEl.lastChild.textContent = d.toLocaleString("en-IN") + " km";
  }

  function lines(u, free, scr, label) {                                     /* latitude / longitude grid, tropics, meridians */
    var h = "", a = LL(vb.x, vb.y), b = LL(vb.x + vb.w, vb.y + vb.h), st = [30, 15, 10, 5, 2, 1].filter(function (s) { return (b[1] - a[1]) / s >= 3; })[0] || 1, v, sp = sel && sel.line;
    function ln(ax, v, cls, col, w) { var p = ax === "lat" ? XY(v, 0)[1] : XY(0, v)[0]; h += '<line class="' + cls + '"' + (col ? ' stroke="' + col + '"' : "") + (ax === "lat" ? ' x1="' + vb.x + '" x2="' + (vb.x + vb.w) + '" y1="' + p + '" y2="' + p + '"' : ' y1="' + vb.y + '" y2="' + (vb.y + vb.h) + '" x1="' + p + '" x2="' + p + '"') + ' stroke-width="' + w * u + '"' + (cls === "mp-sp" ? ' stroke-dasharray="' + 8 * u + " " + 5 * u + '"' : "") + "/>"; }
    function deg(v, p, n) { return Math.abs(v) + "°" + (v ? (v > 0 ? p : n) : ""); }
    if (on.grid) {
      for (v = Math.ceil(b[0] / st) * st; v <= a[0]; v += st) if (Math.abs(v) <= 90) { ln("lat", v, "mp-gr", "", .8); label(deg(v, L("ಉ", "N"), L("ದ", "S")), 6, scr(XY(v, 0))[1] - 3, 10, "mp-t deg", "start"); }
      for (v = Math.ceil(a[1] / st) * st; v <= b[1]; v += st) if (Math.abs(v) <= 180) { ln("lon", v, "mp-gr", "", .8); label(deg(v, L("ಪೂ", "E"), L("ಪ", "W")), scr(XY(0, v))[0] + 3, box.h - 6, 10, "mp-t deg", "start"); }
    }
    Object.keys(X.ln || {}).forEach(function (k) {
      var d = LN[k]; if (!on.grid && sp !== k) return; ln(d[0], d[1], "mp-sp", d[2], sp === k ? 2.8 : 1.5);
      var t = L(d[3], d[4]) + " " + L(d[5], d[6]), px = 11.5 * LS, w = textW(t, px, true), s = scr(d[0] === "lat" ? XY(d[1], 0) : XY(0, d[1])), x = d[0] === "lat" ? box.w * .36 : s[0] + 6, y = d[0] === "lat" ? s[1] - 5 : box.h * .86;
      if (free(x, y - px, w, px * 1.4)) label(t, x, y, px, "mp-t ln", "start", true);
    });
    return h;
  }

  function build() {
    if (svg) svg.remove(); B = null;
    var im = X.img ? ' x="' + X.img[0] + '" y="' + X.img[1] + '" width="' + X.img[2] + '" height="' + X.img[3] + '" preserveAspectRatio="none"/>' : "", back = X.back || M.back.map(function (d) { return [d]; }); hov = null;
    function pic(n) { return im ? '<image class="mp-' + n + '" href="/assets/maps/pro/' + cur + "-" + n + '.webp?v=1"' + im : ""; }
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "mp-svg map-" + cur); svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", L(MAPS[cur][0] + " ನಕ್ಷೆ", "Map of " + MAPS[cur][1]));
    svg.innerHTML = pic("sea") + '<g class="mp-back">' + back.map(function (b, i) { return '<path data-b="' + i + '" d="' + b[0] + '"/>'; }).join("") + '</g><g class="mp-zone"></g><g class="mp-reg">' +
      M.regions.map(function (r, i) { return '<path data-i="' + i + '" d="' + r.d + '"/>'; }).join("") + "</g>" + pic("relief") + (X.out ? '<path class="mp-out" d="' + X.out + '"/>' : "") + '<g class="mp-riv">' +
      M.rivers.map(function (r, i) { return '<path class="w' + r.w + '" data-v="' + i + '" d="' + r.d + '"/><path class="hit" data-r="' + i + '" d="' + r.d + '"/>'; }).join("") + '</g><g class="mp-marks"></g><g class="mp-ink"></g>';
    mapEl.insertBefore(svg, mapEl.firstChild); gMarks = svg.querySelector(".mp-marks");
    M.rivers.forEach(function (r) { if (!r.pts) r.pts = r.d.split(/[ML]/).filter(Boolean).map(function (s) { return s.split(" ").map(Number); }); });
    pointers();
  }

  /* ---------- topic maps ---------- */
  function clsOf(t, r) {                                                    /* class of a whole region */
    if (t.pol) return null;
    if (t.v) return t.v[r.en] == null ? null : t.cls.filter(function (c) { return t.v[r.en] >= c.min; })[0];
    return t.cls.filter(function (c) { return c.r && c.r.indexOf(r.en) >= 0; })[0] || null;
  }
  var hb = {};                                                              /* book history shapes, by book key */
  function shapes(t) {
    if (!t) return null; if (!t.hist) return zones[cur + "-" + t.id];
    var H = t.hf ? hb[t.hf] : hist, z = H && H[cur] && H[cur][t.id];
    return z && (H[cur]._ ? [["_", H[cur]._]] : []).concat(z);
  }
  function rd(t) { return Array.isArray(t.read) ? L(t.read[0], t.read[1]) : t.read; }      /* book link; the 2026 book has one per language */
  function hgroup(t) { return t && t.grp ? t.grp[0] : ""; }
  function hlist(t) { return (TP[cur] || []).filter(function (x) { return x.hist && hgroup(x) === hgroup(t); }); }
  function clsAt(r, q) {                                                    /* class at the tapped point (zones) or of the region */
    var c = clsOf(topic, r), hit = null, pt, z = shapes(topic);
    if (c || !z) return c;
    pt = svg.createSVGPoint(); q = q || at || r.c; pt.x = q[0]; pt.y = q[1];
    svg.querySelectorAll(".mp-zone path").forEach(function (e) { try { if (e.isPointInFill(pt)) hit = e.dataset.k; } catch (x) {} });
    return topic.cls.filter(function (k) { return k.k === hit; })[0] || null;
  }
  function paint() {
    var z = shapes(topic), col = { _: "var(--land)" }, ln = {}, hs = (TP[cur] || []).filter(function (t) { return t.hist; }), gs = [];
    hs.forEach(function (t) { if (gs.indexOf(hgroup(t)) < 0) gs[t.news ? "unshift" : "push"](hgroup(t)); });
    function opt(t) { return '<option value="' + t.id + '"' + (t === topic ? " selected" : "") + ">" + t.ic + " " + (t.ch ? L("ಅ. ", "Ch ") + t.ch + " · " + esc(nm(t)) : esc(nm(t)) + (t.when && !t.news ? " · " + esc(L(t.when[0], t.when[1])) : "")) + "</option>"; }
    svg.classList.toggle("topic", !!topic);
    if (topic) topic.cls.forEach(function (c) { col[c.k] = c.c; if (c.line) ln[c.k] = 1; });
    svg.querySelector(".mp-zone").innerHTML = z ? z.map(function (x) {
      return ln[x[0]] ? '<path class="ln" data-k="' + x[0] + '" fill="none" stroke="' + col[x[0]] + '" d="' + x[1] + '"/>'
        : '<path data-k="' + x[0] + '" fill="' + col[x[0]] + '" stroke="' + col[x[0]] + '"' + (topic.hf && x[0] !== "_" ? ' class="bk"' : "") + ' d="' + x[1] + '"/>';
    }).join("") : "";
    svg.querySelectorAll(".mp-reg path").forEach(function (e, i) { var c = topic && !z && clsOf(topic, M.regions[i]); e.style.fill = c ? c.c : topic && topic.pol ? POL[(X.pol || {})[M.regions[i].en] || 0] : topic && !z && !topic.news ? "var(--none)" : ""; });
    dim();
    svg.classList.toggle("zoned", !!z);
    legend();
    tsel.innerHTML = '<option value="">🎨 ' + esc(L("ವಿಷಯ ನಕ್ಷೆ ಆರಿಸಿ", "Choose a topic map")) + "</option>" + '<optgroup label="' + esc(L("ಭೂಗೋಳ", "Geography")) + '">' + (TP[cur] || []).filter(function (t) { return !t.hist; }).map(opt).join("") + "</optgroup>" + gs.map(function (g) {
      var a = hs.filter(function (t) { return hgroup(t) === g; }), t0 = a[0];
      return '<optgroup label="' + esc(t0.grp ? L(t0.grp[0], t0.grp[1]) : L("ಇತಿಹಾಸ", "History")) + '">' + a.map(opt).join("") + "</optgroup>";
    }).join("");
    tsel.parentNode.hidden = !(TP[cur] || []).length;
    if (UX.paint) UX.paint(topic, leg);
  }
  function dim() {                                                          /* one zone chosen in the legend: fade the others */
    svg.classList.toggle("iso", !!iso);
    svg.querySelectorAll(".mp-zone path").forEach(function (e) { e.classList.toggle("off", !!iso && e.dataset.k !== iso && e.dataset.k !== "_"); });
    svg.querySelectorAll(".mp-reg path").forEach(function (e, i) { var c = iso && topic && !shapes(topic) && clsOf(topic, M.regions[i]); e.classList.toggle("off", !!iso && !shapes(topic) && !(c && c.k === iso)); });
  }
  function legend() {                                                       /* explanation panel: overview + zone cards, exam points, ranking */
    var t = topic, open = leg.querySelector("details"), hs = hlist(t), hi = hs.indexOf(t); open = !open || open.open;
    function step(x, a, b) { return x ? '<button type="button" data-t="' + x.id + '">' + a + esc(nm(x)) + b + "</button>" : "<span></span>"; }
    leg.hidden = !t; if (!t) { leg.innerHTML = ""; return; }
    var tabs = [["exp", L("ವಿವರಣೆ", "Explanation")]].concat(t.pts ? [["pts", L("ಪರೀಕ್ಷೆಗೆ", "Exam points")]] : [], t.v ? [["rank", L("ಸ್ಥಾನ ಪಟ್ಟಿ", "Ranking")]] : []), h = "";
    if (legTab === "pts") h = '<ol class="mp-pts">' + t.pts.map(function (p) { return "<li>" + esc(L(p[0], p[1])) + "</li>"; }).join("") + "</ol>";
    else if (legTab === "rank") {
      var a = Object.keys(t.v).map(function (k) { return [k, t.v[k]]; }).sort(function (x, y) { return y[1] - x[1]; }), max = a.length ? a[0][1] : 1, ind = a.map(function (x) { return x[0]; }).indexOf("India");
      h = '<ol class="mp-rank">' + a.map(function (x, i) { return [x, i]; }).filter(function (q) { return q[1] < 20 || cur === "w" && q[1] === ind; }).map(function (q) {
        var x = q[0], ri = M.regions.map(function (r) { return r.en; }).indexOf(x[0]), c = clsOf(t, M.regions[ri]);
        return "<li" + (x[0] === "India" || x[0] === "Karnataka" ? ' class="me"' : "") + '><button type="button" data-go="' + ri + '"><em>' + (q[1] + 1) + "</em><span>" + esc(nm(M.regions[ri])) + "<i style=\"width:" + Math.max(1.5, x[1] / max * 100) + "%;background:" + c.c + '"></i></span><b>' + esc(value(t, x[1])) + "</b></button></li>";
      }).join("") + "</ol>" + (t.wb ? '<p class="mp-iso">' + esc(L("ದತ್ತಾಂಶ ಲಭ್ಯವಿರುವ ದೇಶ ಮತ್ತು ಪ್ರದೇಶಗಳಲ್ಲಿ ಮಾತ್ರ ಸ್ಥಾನ; ಅಧಿಕೃತ ಶ್ರೇಯಾಂಕವಲ್ಲ.", "Order among the countries and territories with data here; not an official rank.")) + "</p>" : "");
    } else {
      h = (t.when ? "<b>" + esc(L(t.when[0], t.when[1])) + "</b>" : "") + (t.ov ? '<p class="mp-ov">' + esc(L(t.ov[0], t.ov[1])) + "</p>" : "") + (t.note ? "<p>" + esc(L(t.note[0], t.note[1])) + "</p>" : "") +
        (t.cls.filter(function (c) { return !c.hide; }).length > 1 ? '<p class="mp-iso">' + esc(L("ಒಂದನ್ನು ತಟ್ಟಿ: ನಕ್ಷೆಯಲ್ಲಿ ಅದು ಮಾತ್ರ ಕಾಣುತ್ತದೆ", "Tap one to show only that on the map")) + "</p>" : "") +
        '<ul class="mp-cls">' + t.cls.filter(function (c) { return !c.hide; }).map(function (c) { return '<li><button type="button" data-k="' + c.k + '" aria-pressed="' + (iso === c.k) + '"><i style="background:' + c.c + '"></i><span><b>' + esc(nm(c)) + "</b>" + (c.f ? "<small>" + esc(L(c.f[0], c.f[1])) + "</small>" : "") + "</span></button></li>"; }).join("") + "</ul>" +
        (t.info || []).map(function (r) { return "<p><b>" + esc(L(r[0], r[1])) + ":</b> " + esc(L(r[2], r[3])) + "</p>"; }).join("") +
        (t.kinds ? '<p class="mp-iso">' + esc(L("ನಕ್ಷೆಯ ಸೂಚಿ: ಸ್ಥಳ ತಟ್ಟಿದರೆ ಅದರ ಹೆಸರು ಮತ್ತು ಬಗೆ", "Key: tap a place for its name and type")) + '</p><ul class="mp-kinds">' + Object.keys(t.kinds).map(function (k) {
          var n = t.sites.filter(function (s) { return s[0] === k; }).length; return '<li><i style="background:' + kcol(t, k) + '"></i>' + esc(L(t.kinds[k][0], t.kinds[k][1])) + " <small>" + n + "</small></li>"; }).join("") +
          (function () { var p = t.sites.filter(function (s) { return s[8]; }).length; return p ? '<li class="pq"><i></i>' + esc(L("ಚಿನ್ನದ ಉಂಗುರ: PYQನಲ್ಲಿ ಕೇಳಿದ ಸ್ಥಳ", "Gold ring: asked in a PYQ")) + " <small>" + p + "</small></li>" : ""; })() + "</ul>" : "") +
        (t.hist ? (t.read || t.test || t.quiz ? '<div class="mp-act">' + (t.read ? '<a class="btn btn-gold btn-sm" href="' + esc(rd(t)) + '" target="_blank" rel="noopener">📖 ' + esc(t.readl ? L(t.readl[0], t.readl[1]) : L("ಅಧ್ಯಾಯ " + t.ch + " ಓದಿ", "Read chapter " + t.ch)) + "</a>" : "") +
          (t.quiz ? '<a class="btn btn-line btn-sm" href="' + t.quiz + '">📝 ' + esc(L("ಪ್ರಚಲಿತ ಘಟನೆಗಳ ಟೆಸ್ಟ್", "Current affairs tests")) + "</a>" : "") +
          (t.test ? '<a class="btn btn-line btn-sm" href="/tests#ch-' + t.test + '">📝 ' + esc(L("ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್", "Chapter test")) + "</a>" : "") +
          (t.hf && t.sites.length >= 4 ? '<a class="btn btn-line btn-sm" href="/mind/#bk-' + t.id + '">📍 ' + esc(L("ಪಿನ್ ಡ್ರಾಪ್ ಆಡಿ", "Play Pin Drop")) + "</a>" : "") + "</div>" : "") +
          (t.play ? '<a class="btn btn-gold btn-sm" href="/mind/#lyr-' + cur + "-" + t.play + '">▶ ' + esc(L("ಆಟ: " + MP.layer(cur, t.play)[1], "Play: " + MP.layer(cur, t.play)[2])) + "</a>" : "") + '<div class="mp-step">' + step(hs[hi - 1], "◀ ", "") + step(hs[hi + 1], "", " ▶") + "</div>" : "");
    }
    leg.innerHTML = "<details" + (open ? " open" : "") + "><summary>" + t.ic + " " + esc(nm(t)) + "</summary>" + (tabs.length > 1 ? '<div class="mp-lt" role="group">' + tabs.map(function (b) { return '<button type="button" data-lt="' + b[0] + '" aria-pressed="' + (b[0] === legTab) + '">' + esc(b[1]) + "</button>"; }).join("") + "</div>" : "") + h + '<small class="mp-sr">' + esc(L(t.src[0], t.src[1])) + "</small></details>";
  }
  function setTopic(id) {
    var t = (TP[cur] || []).filter(function (x) { return x.id === id; })[0] || null, k = cur;
    topic = t;
    iso = ""; legTab = "exp";
    if (!t || t.pol || t.v || t.news || t.cls[0] && t.cls[0].r || shapes(t) || t.hf && hb[t.hf]) { paint(); return Promise.resolve(); }
    return fetch(t.hf ? "/data/mappro-hist-" + t.hf + ".json?v=2" : t.hist ? "/data/mappro-history.json?v=2" : "/data/mappro/" + k + "-" + t.id + ".json?v=1").then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (d) { if (t.hf) hb[t.hf] = d; else if (t.hist) hist = d; else zones[k + "-" + t.id] = d; if (topic === t && cur === k) { paint(); draw(); } })
      .catch(function () { if (topic === t) { topic = null; paint(); hash(); } D.toast(L("ವಿಷಯ ನಕ್ಷೆ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.", "The topic map did not load. Check your internet.")); });
  }
  function fit() {                                                          /* history maps: zoom to the kingdom and its sites */
    var x = [], y = [];
    svg.querySelectorAll('.mp-zone path:not([data-k="_"])').forEach(function (e) { var b = e.getBBox(); x.push(b.x, b.x + b.width); y.push(b.y, b.y + b.height); });
    MP.places(cur).filter(site).concat(bsites()).forEach(function (p) { var m = XY(p.lat, p.lon); x.push(m[0]); y.push(m[1]); });
    if (!x.length) return;
    var fp = pads(), x0 = Math.min.apply(0, x), x1 = Math.max.apply(0, x), y0 = Math.min.apply(0, y), y1 = Math.max.apply(0, y);
    vb.w = maxW(); focus([(x0 + x1) / 2, (y0 + y1) / 2], Math.max((x1 - x0) / (box.w - fp[1] - fp[3]), (y1 - y0) / (box.h - fp[0] - fp[2])) * box.w * 1.12); draw();
  }
  function choose(id) {
    if (!svg) return;
    if (id && !topic && !Object.keys(on).some(function (l) { return on[l]; })) on.nm = true;      /* from a blank map: names help to read the colours */
    var was = topic, hm = home(); at = null;
    setTopic(id).then(function () { panel(); pick(sel && !sel.layers && !(topic && topic.hist) ? sel : null); if (topic && topic.hist) fit(); else if (hm || was && was.hist) { vb.w = maxW(); apply(); } });
    if (id) D.track("map-pro-" + cur + "-" + id, "Daksha Map Pro");
  }
  tsel.addEventListener("change", function () { choose(tsel.value); });
  leg.addEventListener("click", function (e) {
    var b = e.target.closest("[data-t]"), k = e.target.closest("[data-k]"), t = e.target.closest("[data-lt]"), r = e.target.closest("[data-go]"), top = leg.scrollTop;
    if (b) { choose(b.dataset.t); leg.scrollTop = 0; }
    else if (k) { iso = iso === k.dataset.k ? "" : k.dataset.k; legend(); leg.scrollTop = top; dim(); draw(); var f = leg.querySelector('[data-k="' + k.dataset.k + '"]'); if (f) f.focus({ preventScroll: true }); }
    else if (t) { legTab = t.dataset.lt; legend(); leg.scrollTop = 0; leg.querySelector('[data-lt="' + legTab + '"]').focus({ preventScroll: true }); }
    else if (r) { at = null; pick(M.regions[+r.dataset.go], cur === "w"); }
  });

  /* ---------- pan, pinch, wheel, tap ---------- */
  function pointers() {
    var ptr = {}, st = null, moved = false, pin = null;
    svg.addEventListener("pointerdown", function (e) {
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      hover(null); ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(ptr);
      if (T.ink && T.ink(e, "down", ids.length)) { st = null; moved = true; if (ids.length < 2) return; }
      if (ids.length === 1) { st = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; moved = false; }
      else if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; pin = Math.hypot(a.x - b.x, a.y - b.y) || 1; moved = true; }
    });
    svg.addEventListener("pointerleave", function () { hover(null); });
    svg.addEventListener("pointermove", function (e) {
      if (T.ink && T.ink(e, "move", Object.keys(ptr).length)) return;
      if (!ptr[e.pointerId]) { if (e.pointerType === "mouse") hover(e); return; }
      ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(ptr);
      if (ids.length >= 2 && pin) {
        var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        zoomAt(pin / d, toMap((a.x + b.x) / 2, (a.y + b.y) / 2)); pin = d;
      } else if (st) {
        var dx = e.clientX - st.x, dy = e.clientY - st.y;
        if (!moved && Math.hypot(dx, dy) > 6) moved = true;
        if (moved) { vb.x = st.vx - dx * vb.w / box.w; vb.y = st.vy - dy * vb.w / box.w; apply(); }
      }
    });
    function end(e) {
      if (T.ink) T.ink(e, "up"); var had = !!ptr[e.pointerId]; delete ptr[e.pointerId]; var left = Object.keys(ptr);
      if (had && !left.length && !moved && e.type === "pointerup") tap(e.clientX, e.clientY);
      if (!left.length) { st = null; pin = null; }
      else if (left.length === 1) { var k = ptr[left[0]]; st = T.drawing ? null : { x: k.x, y: k.y, vx: vb.x, vy: vb.y }; pin = null; }
    }
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    svg.addEventListener("wheel", function (e) { e.preventDefault(); zoomAt(e.deltaY < 0 ? 0.82 : 1.22, toMap(e.clientX, e.clientY)); }, { passive: false });
  }
  /* ---------- mouse: a small box with the name and key facts ---------- */
  var hovEl = document.getElementById("mp-hov"), hovT = 0, hovE = null, T = {};
  function hover(e) {
    hovE = e; if (!e || T.drawing) { hovE = null; hovEl.hidden = true; if (hov) { hov.classList.remove("hov"); hov = null; } return; }
    if (!hovT) hovT = setTimeout(function () { hovT = 0; if (hovE) hoverNow(hovE); }, 40);
  }
  function hoverNow(e) {
    var p = toMap(e.clientX, e.clientY), u = vb.w / box.w, h = "", best = null, bd = 12, el = null, ds = {};
    function head(o, sub) { return "<b>" + esc(nm(o)) + "</b>" + (o.kn !== o.en ? "<em>" + esc(L(o.en, o.kn)) + "</em>" : "") + (sub ? "<small>" + esc(sub) + "</small>" : ""); }
    shown().forEach(function (o) { var m = XY(o.lat, o.lon), d = Math.hypot(m[0] - p[0], m[1] - p[1]) / u; if (d < bd) { bd = d; best = o; } });
    document.elementsFromPoint(e.clientX, e.clientY).some(function (x) { var d = x.dataset || {}; if (d.r != null && on.riv || d.i != null || d.b != null) { el = x; ds = d; return true; } return x === svg; });
    if (best) { var y = best.bs ? [0].concat(best.bs.kinds[best.tk] || ["", ""]) : MP.layer(cur, best.layers[0]); h = head(best, L(y[1], y[2])); el = null; }      /* book-map places have a kind, not a layer */
    else if (ds.r != null) { h = head(M.rivers[+ds.r], L("ನದಿ", "River")); el = null; }
    else if (ds.i != null) {
      var r = M.regions[+ds.i], tc = topic && !topic.pol && clsAt(r, p), cap = r.cap && L(r.cap[0], r.cap[1]);
      h = head(r, cur === "w" ? "" : r.ut ? L("ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ", "Union Territory") : L(REGN[cur][0], REGN[cur][1])) + (tc ? '<p><i class="mp-sw" style="background:' + tc.c + '"></i>' + esc(nm(tc)) + (topic.v && !topic.wb ? " · " + esc(value(topic, topic.v[r.en])) : "") + "</p>" : "") +
        (cap ? "<p><span>" + esc(L("ರಾಜಧಾನಿ", "Capital")) + "</span>" + esc(cap) + "</p>" : "") + facts(r).map(function (f) { return "<p><span>" + esc(f[0]) + "</span>" + esc(f[1]) + " <small>(" + f[2] + ")</small></p>"; }).join("");
    } else if (ds.b != null && X.back) { h = head({ kn: X.back[+ds.b][1], en: X.back[+ds.b][2] }, cur === "ka" && +ds.b < 35 ? L("ನೆರೆ ರಾಜ್ಯ / ಪ್ರದೇಶ", "Outside Karnataka") : L("ಭಾರತದ ಹೊರಗೆ", "Outside India")); }
    if (hov !== el) { if (hov) hov.classList.remove("hov"); hov = el; if (el) el.classList.add("hov"); }
    hovEl.hidden = !h; if (!h) return;
    hovEl.innerHTML = h; var b = mapEl.getBoundingClientRect(), x = e.clientX - b.left + 16, y2 = e.clientY - b.top + 18, w = hovEl.offsetWidth, hh = hovEl.offsetHeight;
    if (x + w > b.width - 8) x = e.clientX - b.left - w - 14; if (y2 + hh > b.height - 8) y2 = e.clientY - b.top - hh - 14;
    hovEl.style.transform = "translate(" + Math.max(6, x) + "px," + Math.max(6, y2) + "px)";
  }
  function tap(cx, cy) {
    var p = toMap(cx, cy), u = vb.w / box.w;
    if (measure) {
      if (measure.length >= 2) measure = []; measure.push(p); draw();
      say(measure.length < 2 ? L("ಎರಡನೇ ಸ್ಥಳ ತಟ್ಟಿ", "Tap the second point") : "📏 " + fmt(km(LL(measure[0][0], measure[0][1]), LL(p[0], p[1]))) + " km · " + L("ನೇರ ದೂರ", "straight line"));
      return;
    }
    var best = null, bd = 18;
    shown().forEach(function (o) { var m = XY(o.lat, o.lon), d = Math.hypot(m[0] - p[0], m[1] - p[1]) / u; if (d < bd) { bd = d; best = o; } });
    if (best) return pick(best);
    var el = document.elementFromPoint(cx, cy), d = el && el.dataset || {};
    if (d.r != null && on.riv) return pick(M.rivers[+d.r]);
    if (d.i == null && d.r != null) {                                       /* a hidden river lies on top: look below it */
      el = document.elementsFromPoint(cx, cy).filter(function (x) { return x.dataset && x.dataset.i != null; })[0]; d = el ? el.dataset : {};
    }
    at = p; if (d.i != null) pick(M.regions[+d.i]); else pick(null);
  }
  function say(t) { tip.textContent = t || ""; tip.hidden = !t; }

  /* ---------- selection + card ---------- */
  function pick(o, zoom) {
    sel = o;
    svg.querySelectorAll(".sel, .cross").forEach(function (e) { e.classList.remove("sel", "cross"); }); svg.classList.toggle("lined", !!(o && o.line));
    if (o && o.line) { var cr = X.ln[o.line]; svg.querySelectorAll(".mp-reg path").forEach(function (e, i) { if (cr.indexOf(M.regions[i].en) >= 0) e.classList.add("cross"); }); zoom = false; }
    side.querySelectorAll("[data-ln]").forEach(function (b) { b.setAttribute("aria-pressed", !!(o && o.line === b.dataset.ln)); });
    if (o && o.d) { var e = svg.querySelector(o.f ? '[data-v="' + M.rivers.indexOf(o) + '"]' : '[data-i="' + M.regions.indexOf(o) + '"]'); if (e) e.classList.add("sel"); }
    if (o && zoom) {
      if (o.layers) focus(XY(o.lat, o.lon), M.W / (cur === "w" ? 5 : 3));
      else if (o.f) { var b = svg.querySelector('[data-v="' + M.rivers.indexOf(o) + '"]').getBBox(); focus([b.x + b.width / 2, b.y + b.height / 2], Math.max(b.width, b.height * box.w / box.h) * 1.25); }
      else focus(o.c, Math.max(o.a * 2.6, M.W / ZMAX[cur]));
    }
    render(); size();
    if (o && zoom && !o.layers && UX.sheet && UX.sheet()) {                 /* phones: centre a searched state, country or river in the part above the card */
      var m0 = mapEl.getBoundingClientRect(), ct = card.getBoundingClientRect().top; if (ct < m0.bottom) { vb.y += (mid()[1] * box.h - (pads()[0] + ct - m0.top) / 2) * vb.w / box.w; apply(); }
    }
    if (o && o.layers) {                                                    /* phones: the card covers the lower part of the map, so lift the place above it */
      var mr = mapEl.getBoundingClientRect(), y = mr.top + (XY(o.lat, o.lon)[1] - vb.y) / vb.w * box.w, top = card.getBoundingClientRect().top;
      if (top < mr.bottom && (UX.sheet ? UX.sheet() : card.getBoundingClientRect().left < mr.left) && y > top - 24) { vb.y += (y - Math.max(mr.top + 50, top - 50)) * vb.w / box.w; apply(); }
    }
    draw(); hash();
  }
  function inside(r) {
    var e = svg.querySelector('[data-i="' + M.regions.indexOf(r) + '"]'), pt = svg.createSVGPoint();
    return MP.places(cur).filter(function (p) { var m = XY(p.lat, p.lon); pt.x = m[0]; pt.y = m[1]; try { return e.isPointInFill(pt); } catch (x) { return false; } });
  }
  function fact(f) {
    var t = L(f.kn, f.en), m = t.match(/^(?:ಸುದ್ದಿ|News):\s*([\s\S]*?)(?:\s*(?:ಪರೀಕ್ಷೆ|Exam):\s*([\s\S]*))?$/);
    return (m ? [["📰 " + L("ಸುದ್ದಿಯಲ್ಲಿ ಏಕೆ?", "Why in the news?"), m[1]]].concat(m[2] ? [["📘 " + L("ಪರೀಕ್ಷೆಗೆ ವಿವರಣೆ", "Exam explanation"), m[2]]] : []) : [["📘 " + L("ವಿವರಣೆ", "Explanation"), t]])
      .map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
  }
  function render() {
    var h = "", o = sel;
    card.classList.toggle("on", !!o); if (UX.card) UX.card(o);
    if (!o) {
      h = (!topic && !Object.keys(on).some(function (l) { return on[l]; }) ? '<p class="mp-hint">⬜ ' + esc(L("ಇದು ಖಾಲಿ ನಕ್ಷೆ. ಹೆಸರು, ನದಿ, ಜಲಮೂಲ ಹೀಗೆ ಒಂದೊಂದೇ ಪದರ ಸೇರಿಸಿ ಕಲಿಯಿರಿ.", "This is a blank map. Add one layer at a time: names, rivers, water bodies and so on.")) + "</p>" : "") + '<p class="mp-hint">👆 ' + esc(L("ನಕ್ಷೆಯಲ್ಲಿ ಯಾವುದೇ ಸ್ಥಳ, ನದಿ ಅಥವಾ " + (cur === "ka" ? "ಜಿಲ್ಲೆ" : cur === "in" ? "ರಾಜ್ಯ" : "ದೇಶ") + " ತಟ್ಟಿ: ವಿವರಣೆ ಇಲ್ಲಿ ಬರುತ್ತದೆ.", "Tap any place, river or " + (cur === "ka" ? "district" : cur === "in" ? "state" : "country") + " on the map to read about it here.")) + "</p>";
    } else if (o.line) {
      var ld = LN[o.line], cs = X.ln[o.line].map(function (n) { for (var i = 0; i < M.regions.length; i++) if (M.regions[i].en === n) return i; return -1; }).filter(function (i) { return i >= 0; });
      h = '<div class="mp-ch"><div><h2>' + esc(nm(o)) + "</h2><small>" + esc(L(ld[5] + " · " + o.en, ld[6] + " · " + o.kn)) + '</small></div><button type="button" class="icon-btn" data-x aria-label="' + esc(L("ಮುಚ್ಚಿ", "Close")) + '">' + D.icon("x") + "</button></div><dl><dt>" + esc(L("ವಿವರಣೆ", "Explanation")) + "</dt><dd>" + esc(L(ld[7][0], ld[7][1])) + '</dd></dl><p class="mp-in">' + esc(cur === "w" ? L("ಹಾದುಹೋಗುವ ದೇಶಗಳು", "Countries it crosses") : L("ಹಾದುಹೋಗುವ ರಾಜ್ಯಗಳು", "States it crosses")) + " (" + cs.length + ')</p><div class="mp-pl">' + cs.map(function (i) { return '<button type="button" data-g="' + i + '">' + esc(nm(M.regions[i])) + "</button>"; }).join("") + "</div>";
    } else {
      var kind = o.layers ? "" : o.f ? "🌊 " + L("ನದಿ", "River") : o.ut ? L("ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ", "Union Territory") : L(REGN[cur][0], REGN[cur][1]);
      h = '<div class="mp-ch"><div><h2>' + esc(nm(o)) + "</h2>" + (o.kn !== o.en ? "<small>" + esc(L(o.en, o.kn)) + "</small>" : "") + '</div><button type="button" class="icon-btn" data-x aria-label="' + esc(L("ಮುಚ್ಚಿ", "Close")) + '">' + D.icon("x") + "</button></div>";
      if (o.bs) {                                                         /* a place from a book history map */
        var bt = o.bs, kd = bt.kinds[o.tk] || ["", ""];
        h += '<div class="mp-tags"><span style="--c:' + kcol(bt, o.tk) + '">' + esc(L(kd[0], kd[1])) + "</span></div><dl>" + (o.note ? "<dt>" + (o.nw ? "📰 " + esc(L("ಸುದ್ದಿಯಲ್ಲಿ ಏಕೆ?", "Why in the news?")) : "📘 " + esc(L("ವಿವರಣೆ", "Explanation"))) + "</dt><dd>" + esc(L(o.note, o.note_en)) + "</dd>" : "") +
          "<dt>" + bt.ic + " " + esc(L("ಪುಸ್ತಕದ ನಕ್ಷೆ", "Book map")) + "</dt><dd>" + esc(nm(bt)) + "<br><small>" + esc(L(bt.when[0], bt.when[1])) + "</small></dd>" + pyqs(o) + "</dl>" +
          '<div class="mp-act">' + (bt.read ? '<a class="btn btn-gold btn-sm" href="' + esc(rd(bt)) + '" target="_blank" rel="noopener">📖 ' + esc(bt.readl ? L(bt.readl[0], bt.readl[1]) : L("ಅಧ್ಯಾಯ ಓದಿ", "Read the chapter")) + "</a>" : "") +
          '<button type="button" class="btn btn-line btn-sm" data-share>' + D.icon("share") + esc(L("ಹಂಚಿಕೊಳ್ಳಿ", "Share")) + "</button></div>";
      } else if (o.layers) {
        h += '<div class="mp-tags">' + o.layers.map(function (l) { var y = MP.layer(cur, l); return '<span style="--c:' + y[4] + '">' + y[3] + " " + esc(L(y[1], y[2])) + "</span>"; }).join("") + "</div><dl>" + o.facts.map(fact).join("") + "</dl>" +
          '<div class="mp-act"><a class="btn btn-gold btn-sm" href="/mind/#lyr-' + cur + "-" + o.layers[0] + '">▶ ' + esc(L("ಈ ಪದರದ ಆಟ", "Play this layer")) + '</a><button type="button" class="btn btn-line btn-sm" data-share>' + D.icon("share") + esc(L("ಹಂಚಿಕೊಳ್ಳಿ", "Share")) + "</button></div>";
      } else {
        h += '<div class="mp-tags"><span>' + esc(kind) + "</span></div>";
        if (o.f) h += "<dl>" + fact({ kn: o.f[0], en: o.f[1] }) + "</dl>";
        else {
          var cap = o.cap && L(o.cap[0], o.cap[1]), ins = inside(o);
          if (topic && !topic.pol) {
            var tc = clsAt(o), val = topic.v && topic.v[o.en];
            h += "<dl><dt>" + topic.ic + " " + esc(nm(topic)) + "</dt><dd>" + (tc ? '<i class="mp-sw" style="background:' + tc.c + '"></i><b>' + (topic.v ? esc(value(topic, val)) + (topic.wb ? "" : " " + esc(topic.vl ? L(topic.vl[0], topic.vl[1]) : L("ದೇಶದ ಉತ್ಪಾದನೆಯಲ್ಲಿ ಪಾಲು", "of India's output"))) : esc(nm(tc))) + "</b>" + (tc.f ? "<br>" + esc(L(tc.f[0], tc.f[1])) : "")
              : esc(topic.vn ? L(topic.vn[0], topic.vn[1]) : topic.v ? L("ಈ ಮೂಲದಲ್ಲಿ ಉತ್ಪಾದನೆ ದಾಖಲಾಗಿಲ್ಲ.", "No output recorded in this source.") : topic.hist ? L("ಈ ಸ್ಥಳ ಅಂದಾಜು ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿದೆ.", "This spot is outside the approximate extent.") : L("ಮಾಹಿತಿ ಇಲ್ಲ.", "No data."))) + "</dd></dl>";
          }
          if (cap) h += "<dl><dt>🏛 " + esc(L("ರಾಜಧಾನಿ", "Capital")) + "</dt><dd>" + esc(cap) + "</dd></dl>";
          var fx = facts(o); if (fx.length) h += '<div class="mp-fx">' + fx.map(function (f) { return "<div><small>" + esc(f[0]) + " · " + f[2] + "</small><b>" + esc(f[1]) + "</b></div>"; }).join("") + '</div><p class="mp-sr">' + esc(L("ಮೂಲ: ವಿಶ್ವ ಬ್ಯಾಂಕ್, ನವೆಂಬರ್ 2026 ಆವೃತ್ತಿ", "Source: World Bank, November 2026 release")) + "</p>";
          h += ins.length ? '<p class="mp-in">' + esc(L("ಇಲ್ಲಿನ ಸ್ಥಳಗಳು", "Places here")) + " (" + ins.length + ')</p><div class="mp-pl">' + ins.map(function (p) { return '<button type="button" data-p="' + MP.places(cur).indexOf(p) + '">' + esc(nm(p)) + "</button>"; }).join("") + "</div>"
            : '<p class="mp-hint">' + esc(L("ಈ ಪ್ರದೇಶದ ಸ್ಥಳಗಳನ್ನು ಮುಂದೆ ಸೇರಿಸಲಾಗುವುದು.", "Places here will be added later.")) + "</p>";
        }
      }
    }
    card.innerHTML = h;
  }
  card.addEventListener("click", function (e) {
    var p = e.target.closest("[data-p]"), g = e.target.closest("[data-g]");
    if (g) { at = null; pick(M.regions[+g.dataset.g], cur === "w"); }
    else if (p) { at = null; pick(MP.places(cur)[+p.dataset.p], true); }
    else if (e.target.closest("[data-x]")) pick(null);
    else if (e.target.closest("[data-share]")) D.share(nm(sel) + " – " + L("ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ", "Daksha Map Pro"), location.pathname + location.hash);
  });

  /* ---------- layers panel ---------- */
  function panel() {
    function row(id, ic, kn, en, col, n, play) {
      return '<div class="mp-l"><button type="button" data-l="' + id + '" aria-pressed="' + !!on[id] + '" style="--c:' + col + '"><i>' + ic + "</i><span>" + esc(L(kn, en)) + "</span>" + (n ? "<small>" + n + "</small>" : "") + "</button>" +
        (play ? '<a href="/mind/#lyr-' + cur + "-" + id + '" title="' + esc(L("ಈ ಪದರದ ಆಟ", "Play this layer")) + '" aria-label="' + esc(L(kn + " – ಆಟ ಆಡಿ", "Play " + en)) + '">▶</a>' : "") + "</div>";
    }
    var keep = side.scrollLeft, ids = MP.LAYERS[cur].map(function (l) { return l[0]; }).concat(M.rivers.length ? ["riv"] : [], "nm", "grid"), n = ids.filter(function (l) { return on[l]; }).length;
    side.innerHTML = '<p class="mp-sh"><b>' + esc(L("ಪದರಗಳು", "Layers")) + "</b><small>▶ = " + esc(L("ಪಿನ್ ಡ್ರಾಪ್ ಆಟ", "Pin Drop quiz")) + "</small></p>" +
      '<div class="mp-l all"><button type="button" data-all="0" aria-pressed="' + (!n && !topic) + '">⬜ ' + esc(L("ಖಾಲಿ ನಕ್ಷೆ", "Blank map")) + '</button><button type="button" data-all="1" aria-pressed="' + (n === ids.length) + '">' + esc(L("ಎಲ್ಲ ತೋರಿಸಿ", "Show all")) + "</button></div>" +
      (X.ln && Object.keys(X.ln).length ? '<div class="mp-lines"><p>' + esc(L("ರೇಖೆಗಳು: ತಟ್ಟಿದರೆ ಹಾದುಹೋಗುವ " + (cur === "w" ? "ದೇಶ" : "ರಾಜ್ಯ") + "ಗಳು", "Lines: tap to see the " + (cur === "w" ? "countries" : "states") + " crossed")) + "</p><div>" + Object.keys(X.ln).map(function (k) { var d = LN[k]; return '<button type="button" data-ln="' + k + '" aria-pressed="' + !!(sel && sel.line === k) + '" style="--c:' + d[2] + '">' + esc(L(d[3], d[4])) + "</button>"; }).join("") + "</div></div>" : "") +
      row("nm", "🔤", { ka: "ಜಿಲ್ಲೆಗಳ ಹೆಸರು", in: "ರಾಜ್ಯಗಳ ಹೆಸರು", w: "ದೇಶಗಳ ಹೆಸರು" }[cur], { ka: "District names", in: "State names", w: "Country names" }[cur], "#5A6675", 0) + row("riv", "🏞", "ನದಿಗಳು", "Rivers", "#2F7FB8", M.rivers.length) + row("grid", "🌐", "ಅಕ್ಷಾಂಶ–ರೇಖಾಂಶ", "Latitude & longitude", "#7048E8", 0) +
      MP.LAYERS[cur].map(function (l) { return row(l[0], l[3], l[1], l[2], l[4], MP.deck(cur, l[0]).length, true); }).join("");
    if (UX.panel) UX.panel(side, { map: cur, on: on, topic: topic, topics: TP[cur] || [], choose: choose });
    side.scrollLeft = keep; svg.classList.toggle("noriv", !on.riv);
  }
  function lineObj(k) { return { line: k, kn: LN[k][3], en: LN[k][4] }; }
  side.addEventListener("click", function (e) {
    var b = e.target.closest("[data-l]"), a = e.target.closest("[data-all]"), id;
    var ln = e.target.closest("[data-ln]"); if (ln) { pick(sel && sel.line === ln.dataset.ln ? null : lineObj(ln.dataset.ln)); return; }
    if (b) { id = b.dataset.l; on[id] = !on[id]; }
    else if (a) { on = {}; sel = null; if (a.dataset.all === "0") { at = null; setTopic(""); } else MP.LAYERS[cur].forEach(function (l) { on[l[0]] = true; }), on.riv = on.nm = on.grid = true; }
    else return;
    panel(); pick(sel);
    if (id) { var f = side.querySelector('[data-l="' + id + '"]'); if (f) f.focus({ preventScroll: true }); }
  });

  /* ---------- search: this map first, then the other two ---------- */
  function fold(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  var hits = [];
  function search() {
    var t = fold(q.value.trim()); hits = [];
    if (!t) { res.hidden = true; return; }
    [cur].concat(Object.keys(MAPS).filter(function (k) { return k !== cur; })).forEach(function (k) {
      var list = MP.places(k).concat(geo[k] ? geo[k].rivers.concat(geo[k].regions) : []);
      list.forEach(function (o) { var a = fold(o.en), i = Math.min.apply(0, [a.indexOf(t), fold(o.kn).indexOf(t)].map(function (v) { return v < 0 ? 99 : v; })); if (i < 99) hits.push({ m: k, o: o, r: (k === cur ? 0 : 200) + i }); });
    });
    hits.sort(function (a, b) { return a.r - b.r; }); hits = hits.slice(0, 12);
    res.innerHTML = hits.length ? hits.map(function (x, i) {
      return '<button type="button" data-h="' + i + '"><b>' + esc(nm(x.o)) + "</b><small>" + esc(L(x.o.en, x.o.kn)) + " · " + esc(L(MAPS[x.m][0], MAPS[x.m][1])) + (x.o.f ? " · " + esc(L("ನದಿ", "River")) : "") + "</small></button>";
    }).join("") : "<p>" + esc(L("ಯಾವುದೂ ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಹೆಸರು ಪ್ರಯತ್ನಿಸಿ.", "Nothing found. Try another name.")) + "</p>";
    res.hidden = false;
  }
  function go(x) { res.hidden = true; q.value = ""; q.blur(); at = null; if (x.o.f) on.riv = true; if (x.m === cur) { panel(); pick(x.o, true); } else open(x.m, null, x.o); }
  q.addEventListener("input", search); q.addEventListener("focus", search);
  q.addEventListener("keydown", function (e) { if (e.key === "Enter" && hits[0]) { e.preventDefault(); go(hits[0]); } else if (e.key === "Escape") res.hidden = true; });
  res.addEventListener("click", function (e) { var b = e.target.closest("[data-h]"); if (b) go(hits[+b.dataset.h]); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".mp-search")) res.hidden = true; });

  /* ---------- buttons ---------- */
  function full(v) { root.classList.toggle("full", v); document.body.style.overflow = v ? "hidden" : ""; size(); }
  root.querySelector(".mp-ctl").addEventListener("click", function (e) {
    var b = e.target.closest("[data-c]"), c = b && b.dataset.c; if (!c || !svg) return;
    if (c === "in" || c === "out") zoomAt(c === "in" ? 0.6 : 1.65, [vb.x + vb.w * mid()[0], vb.y + vb.h * mid()[1]]);
    else if (c === "reset") { vb.w = maxW(); apply(); }
    else if (c === "ruler") { measure = measure ? null : []; b.setAttribute("aria-pressed", !!measure); say(measure ? L("ದೂರ ಅಳೆಯಲು ಮೊದಲ ಸ್ಥಳ ತಟ್ಟಿ", "Tap the first point to measure") : ""); draw(); }
    else if (c === "full") full(!root.classList.contains("full"));
    else if (T[c]) T[c](b);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("full")) full(false); });
  root.querySelector(".mp-maps").addEventListener("click", function (e) { var b = e.target.closest("[data-map]"); if (b && b.dataset.map !== cur) open(b.dataset.map); });

  /* ---------- open a map / links ---------- */
  var last = "";
  function hash() {
    var l = Object.keys(on).filter(function (k) { return on[k]; }).concat(topic ? ["t-" + topic.id] : []).join(",");
    last = "#" + cur + "/" + l + (sel ? "/" + encodeURIComponent(sel.en) : ""); history.replaceState(null, "", last);
  }
  function load(k) { return geo[k] ? Promise.resolve(geo[k]) : fetch("/data/mappro-" + k + ".json").then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (d) { return (geo[k] = d); }); }
  function start() {                                                        /* first view: the whole map; the world on a narrow screen: Africa to East Asia */
    var p = pads(); vb.w = maxW(); clamp();
    if (cur === "w" && box.w - p[1] < box.h * 1.8) focus(XY(18, 60), Math.max(M.W * (p[1] ? 0.49 : 0.42) * box.w / (box.w - p[1] - p[3]), M.H * (p[1] ? 0.7 : 0.95) * box.w / (box.h - p[0] - p[2]))); else apply();
  }
  function open(k, layers, target) {
    var id = ++want, ld = mapEl.querySelector(".mp-load"); ld.hidden = false; ld.textContent = L("ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…", "Loading the map…");
    function side2(u, ok) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).then(ok).catch(function () {}); }   /* extras: the map still opens without them */
    Promise.all([load(k), ext[k] || side2("/data/mappro-x-" + k + ".json?v=1", function (x) { if (x) ext[k] = x; }), k !== "w" || wb || side2("/data/mappro-wb.json?v=1", function (x) { wb = x; })]).then(function (a) {
      var d = a[0]; if (id !== want) return;
      ld.hidden = true; cur = k; M = d; X = ext[k] || {}; if (k === "w") wbFill(); if (X.cap) d.regions.forEach(function (r) { if (r.cap && !r.cap[1]) r.cap[1] = X.cap[r.en] || ""; }); sel = null; if (measure) measure = [];
      var riv = !!(target && target.f); on = {};
      if (layers) layers.forEach(function (l) { if (l === "riv" || l === "nm" || l === "grid" || MP.layer(k, l)) on[l] = true; }); /* no layers in the link: open blank */
      if (riv) on.riv = true;
      if (typeof target === "string") target = MP.places(k).concat(d.rivers, d.regions, Object.keys(X.ln || {}).map(lineObj)).filter(function (o) { return o.en === target; })[0];
      root.querySelectorAll("[data-map]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.map === k); });
      at = null; topic = null; var tid = (layers || []).filter(function (l) { return /^t-/.test(l); })[0];
      build(); setTopic(tid ? tid.slice(2) : "").then(function () { if (id !== want || !topic) return; if (sel) render(); else if (topic.hist) fit(); else start(); });
      size(); start(); panel(); pick(target || null, !!target);
      if (T.map) T.map();
      D.track("map-pro-" + k, "Daksha Map Pro");
    }).catch(function (e) {
      if (id !== want) return;
      if (window.console) console.error("map-pro", e);
      ld.hidden = false; ld.textContent = L("ನಕ್ಷೆ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ, ಪುಟ ಮತ್ತೆ ತೆರೆಯಿರಿ.", "The map did not load. Check your internet and reload the page.");
    });
  }
  function fromHash() {
    var p = location.hash.slice(1).split("/"), k = MAPS[p[0]] ? p[0] : "ka", t = "";
    try { t = decodeURIComponent(p.slice(2).join("/")); } catch (e) {}
    open(k, p.length > 1 ? p[1].split(",") : null, t || null);
  }
  window.addEventListener("hashchange", function () { if (location.hash !== last) fromHash(); });
  if (window.ResizeObserver) new ResizeObserver(size).observe(mapEl); else window.addEventListener("resize", size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { widths = {}; if (svg) draw(); });
  if (window.MAP_PRO_TOOLS) T = window.MAP_PRO_TOOLS({ root: root, mapEl: mapEl, L: L, MAPS: MAPS, toMap: toMap, say: say, hover: hover,
    get svg() { return svg; }, get cur() { return cur; }, get vb() { return vb; }, get box() { return box; }, get topic() { return topic; }, nm: nm, pads: pads, size: function (v) { LS = v; widths = {}; if (svg) draw(); },
    endMeasure: function () { if (measure) root.querySelector('[data-c="ruler"]').click(); } });
  fromHash();
})();
