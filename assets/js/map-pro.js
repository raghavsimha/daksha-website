/* Daksha Map Pro (/maps/pro/): zoomable Karnataka / India / World maps with layers, search, place cards and distance measuring.
   Data: /data/mappro-<ka|in|w>.json (tools/website/map_pro_geo.py) + map-pro-data.js (layers, places) + mind-pin-levels.js.
   Link to a view: #<map>/<layer,layer>/<place name in English>.  "riv" = rivers, "nm" = district/state/country names, "t-<id>" = topic map (map-pro-topics.js). */
(function () {
  var D = window.D, esc = D.esc, MP = window.MAP_PRO, root = document.getElementById("mp"), UX = window.MAP_PRO_UI || {};      /* UX = optional V2 interface hooks (assets/js/v2/map.js) */
  function L(kn, en) { return D.APP ? en : kn; }
  var MAPS = { ka: ["ಕರ್ನಾಟಕ", "Karnataka"], in: ["ಭಾರತ", "India"], w: ["ವಿಶ್ವ", "World"] };
  var REGN = { ka: ["ಜಿಲ್ಲೆ", "District"], in: ["ರಾಜ್ಯ", "State"], w: ["ದೇಶ / ಪ್ರದೇಶ", "Country / territory"] };
  var ZMAX = { ka: 14, in: 18, w: 40 };
  var geo = {}, cur = "", M = null, on = {}, sel = null, vb = { x: 0, y: 0, w: 1000 }, box = { w: 1, h: 1 }, measure = null, want = 0,
    TP = window.MAP_PRO_TOPICS || {}, zones = {}, hist = null, topic = null, at = null;                  /* topic = the one shown, at = map point last tapped */

  root.innerHTML =
    '<div class="mp-top"><div class="mp-maps" role="group" aria-label="' + esc(L("ನಕ್ಷೆ ಆರಿಸಿ", "Choose a map")) + '">' + Object.keys(MAPS).map(function (k) {
      return '<button type="button" data-map="' + k + '">' + esc(L(MAPS[k][0], MAPS[k][1])) + "</button>";
    }).join("") + '</div><div class="mp-search"><label class="sr" for="mp-q">' + esc(L("ಸ್ಥಳ ಹುಡುಕಿ", "Search a place")) + "</label>" + D.icon("search") +
    '<input id="mp-q" type="search" autocomplete="off" placeholder="' + esc(L("ಸ್ಥಳ, ನದಿ, ಜಿಲ್ಲೆ ಹುಡುಕಿ…", "Search a place, river, district…")) + '"><div class="mp-res" id="mp-res" hidden></div></div><label class="mp-tsel"><span class="sr">' + esc(L("ವಿಷಯ ನಕ್ಷೆ", "Topic map")) + '</span><select id="mp-topic"></select></label></div>' +
    '<div class="mp-body"><aside class="mp-side" id="mp-side" aria-label="' + esc(L("ಪದರಗಳು", "Layers")) + '"></aside>' +
    '<div class="mp-map" id="mp-map"><div class="mp-load">' + esc(L("ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…", "Loading the map…")) + '</div>' +
    '<div class="mp-ctl">' + [["in", "+", "ಜೂಮ್ ಇನ್", "Zoom in"], ["out", "−", "ಜೂಮ್ ಔಟ್", "Zoom out"], ["reset", "⟲", "ಪೂರ್ಣ ನಕ್ಷೆ", "Whole map"], ["ruler", "📏", "ದೂರ ಅಳೆಯಿರಿ", "Measure distance"], ["full", "⛶", "ಪೂರ್ಣ ಪರದೆ", "Full screen"]].map(function (b) {
      return '<button type="button" data-c="' + b[0] + '" title="' + esc(L(b[2], b[3])) + '" aria-label="' + esc(L(b[2], b[3])) + '">' + b[1] + "</button>";
    }).join("") + '</div><div class="mp-scale" id="mp-scale" aria-hidden="true"><i></i><span></span></div><div class="mp-tip" id="mp-tip" role="status" hidden></div></div>' +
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
  function textW(t, px, bold) {
    var k = px + (bold ? "b" : "") + t;
    if (!widths[k]) { ctx.font = (bold ? "700 " : "600 ") + px + 'px "Plus Jakarta Sans","Noto Sans Kannada",sans-serif'; widths[k] = ctx.measureText(t).width; }
    return widths[k];
  }

  /* ---------- view ---------- */
  function maxW() { return Math.max(M.W, M.H * box.w / box.h) * 1.03; }
  function clamp() {
    vb.w = Math.max(M.W / ZMAX[cur], Math.min(maxW(), vb.w)); vb.h = vb.w * box.h / box.w;
    function c(v, size, full) { return size >= full ? (full - size) / 2 : Math.max(-size * 0.2, Math.min(full - size * 0.8, v)); }
    vb.x = c(vb.x, vb.w, M.W); vb.y = c(vb.y, vb.h, M.H);
  }
  var raf = 0;
  function apply() {
    clamp(); svg.setAttribute("viewBox", vb.x + " " + vb.y + " " + vb.w + " " + vb.h);
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); });
  }
  function toMap(cx, cy) { var r = svg.getBoundingClientRect(); return [vb.x + (cx - r.left) / r.width * vb.w, vb.y + (cy - r.top) / r.height * vb.h]; }
  function zoomAt(f, p) { var lo = M.W / ZMAX[cur], nw = Math.max(lo, Math.min(maxW(), vb.w * f)), r = nw / vb.w; vb.x = p[0] - (p[0] - vb.x) * r; vb.y = p[1] - (p[1] - vb.y) * r; vb.w = nw; apply(); }
  function focus(p, w) { vb.w = Math.min(vb.w, w); vb.h = vb.w * box.h / box.w; vb.x = p[0] - vb.w / 2; vb.y = p[1] - vb.h / 2; apply(); }
  function size() {
    var r = mapEl.getBoundingClientRect(); if (!r.width || !r.height) return;
    var cx = vb.x + vb.w / 2, cy = vb.y + (vb.h || 0) / 2; box = { w: r.width, h: r.height };
    if (svg) { vb.h = vb.w * box.h / box.w; vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2; apply(); }
  }

  /* ---------- drawing: markers and labels keep one size on screen; a label is skipped when it would cover another ---------- */
  function site(p) { return topic && topic.pl && topic.pl.indexOf(p.key) >= 0; }
  function shown() { return MP.places(cur).filter(function (p) { return p === sel || site(p) || p.layers.some(function (l) { return on[l]; }); }); }
  function colour(p) { if (site(p)) return "#7B1E1E"; var l = MP.LAYERS[cur].filter(function (x) { return on[x[0]] && p.layers.indexOf(x[0]) >= 0; })[0] || MP.layer(cur, p.layers[0]); return l[4]; }
  function draw() {
    var u = vb.w / box.w, used = [], dots = "", labs = "", zoom = M.W / vb.w;
    function free(x, y, w, h) {                                             /* screen px */
      if (x < 2 || y < 2 || x + w > box.w - 2 || y + h > box.h - 2) return false;
      for (var i = 0; i < used.length; i++) { var r = used[i]; if (x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1]) return false; }
      used.push([x, y, w, h]); return true;
    }
    function scr(p) { return [(p[0] - vb.x) / u, (p[1] - vb.y) / u]; }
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
        '<circle class="mp-dot" cx="' + o.m[0] + '" cy="' + o.m[1] + '" r="' + (s ? 8 : 5.5) * u + '" stroke-width="' + 1.8 * u + '" fill="' + colour(o.p) + '"/>';
    });
    ps.forEach(function (o) {
      var t = nm(o.p), s = o.p === sel, px = s ? 14 : 11.5, w = textW(t, px, s), h = px * 1.35, x = o.s[0], y = o.s[1], g = s ? 12 : 8;
      if (s) { used.push([x - w / 2, y - g - h, w, h]); label(t, Math.max(w / 2 + 4, Math.min(box.w - w / 2 - 4, x)), y - g - 3, px, "mp-t sel", "middle", true); return; }
      if (free(x + g, y - h / 2, w, h)) label(t, x + g, y + px * 0.36, px, "mp-t", "start");
      else if (free(x - g - w, y - h / 2, w, h)) label(t, x - g, y + px * 0.36, px, "mp-t", "end");
      else if (free(x - w / 2, y + g, w, h)) label(t, x, y + g + px, px, "mp-t", "middle");
    });
    if (on.riv) M.rivers.forEach(function (r) {
      if (r.w < 2 && zoom < (cur === "ka" ? 1.2 : 1.9) && sel !== r) return;
      var t = nm(r), w = textW(t, 11), n = r.pts.length, best = null;
      for (var i = 0; i < 9 && !best; i++) { var m = r.pts[Math.floor(n * [5, 4, 6, 3, 7, 2, 8, 1, 9][i] / 10)], s = scr(m); if (free(s[0] - w / 2, s[1] - 15, w, 13)) best = s; }
      if (best) label(t, best[0], best[1] - 5, 11, "mp-t riv", "middle");
    });
    if (on.nm) {
      M.regions.slice().sort(function (a, b) { return b.a - a.a; }).forEach(function (r) {
        var t = nm(r), px = cur === "w" ? 11 : 12, w = textW(t, px), s = scr(r.c);
        if (r.a / u < w * 0.8) return;
        if (free(s[0] - w / 2, s[1] - px * 0.7, w, px * 1.4)) label(t, s[0], s[1] + px * 0.36, px, "mp-t reg", "middle");
      });
      (M.near || []).forEach(function (r) { var t = nm(r), w = textW(t, 11), s = scr(r.c); if (free(s[0] - w / 2, s[1] - 8, w, 15)) label(t, s[0], s[1] + 4, 11, "mp-t near", "middle"); });
    }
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

  function build() {
    if (svg) svg.remove();
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "mp-svg map-" + cur); svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", L(MAPS[cur][0] + " ನಕ್ಷೆ", "Map of " + MAPS[cur][1]));
    svg.innerHTML = '<g class="mp-back">' + M.back.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + '</g><g class="mp-zone"></g><g class="mp-reg">' +
      M.regions.map(function (r, i) { return '<path data-i="' + i + '" d="' + r.d + '"/>'; }).join("") + '</g><g class="mp-riv">' +
      M.rivers.map(function (r, i) { return '<path class="w' + r.w + '" data-v="' + i + '" d="' + r.d + '"/><path class="hit" data-r="' + i + '" d="' + r.d + '"/>'; }).join("") + '</g><g class="mp-marks"></g>';
    mapEl.insertBefore(svg, mapEl.firstChild); gMarks = svg.querySelector(".mp-marks");
    M.rivers.forEach(function (r) { if (!r.pts) r.pts = r.d.split(/[ML]/).filter(Boolean).map(function (s) { return s.split(" ").map(Number); }); });
    pointers();
  }

  /* ---------- topic maps ---------- */
  function clsOf(t, r) {                                                    /* class of a whole region */
    if (t.v) return t.v[r.en] == null ? null : t.cls.filter(function (c) { return t.v[r.en] >= c.min; })[0];
    return t.cls.filter(function (c) { return c.r && c.r.indexOf(r.en) >= 0; })[0] || null;
  }
  function shapes(t) { var s = t && (t.hist ? hist : zones); var z = s && s[cur] && s[cur][t.id]; return z && t.hist ? [["_", s[cur]._]].concat(z) : z; }
  function clsAt(r) {                                                       /* class at the tapped point (zones) or of the region */
    var c = clsOf(topic, r), hit = null, pt, z = shapes(topic);
    if (c || !z) return c;
    pt = svg.createSVGPoint(); pt.x = (at || r.c)[0]; pt.y = (at || r.c)[1];
    svg.querySelectorAll(".mp-zone path").forEach(function (e) { try { if (e.isPointInFill(pt)) hit = e.dataset.k; } catch (x) {} });
    return topic.cls.filter(function (k) { return k.k === hit; })[0] || null;
  }
  function paint() {
    var z = shapes(topic), col = { _: "var(--land)" }, hs = (TP[cur] || []).filter(function (t) { return t.hist; }), hi = hs.indexOf(topic);
    function opt(t) { return '<option value="' + t.id + '"' + (t === topic ? " selected" : "") + ">" + t.ic + " " + esc(nm(t)) + (t.when ? " · " + esc(L(t.when[0], t.when[1])) : "") + "</option>"; }
    function step(t, a, b) { return t ? '<button type="button" data-t="' + t.id + '">' + a + esc(nm(t)) + b + "</button>" : "<span></span>"; }
    svg.classList.toggle("topic", !!topic);
    if (topic) topic.cls.forEach(function (c) { col[c.k] = c.c; });
    svg.querySelector(".mp-zone").innerHTML = z ? z.map(function (x) { return '<path data-k="' + x[0] + '" fill="' + col[x[0]] + '" d="' + x[1] + '"/>'; }).join("") : "";
    svg.querySelectorAll(".mp-reg path").forEach(function (e, i) { var c = topic && !z && clsOf(topic, M.regions[i]); e.style.fill = c ? c.c : ""; });
    svg.classList.toggle("zoned", !!z);
    leg.hidden = !topic;
    leg.innerHTML = topic ? "<details open><summary>" + topic.ic + " " + esc(nm(topic)) + "</summary>" + (topic.when ? "<b>" + esc(L(topic.when[0], topic.when[1])) + "</b>" : "") + "<ul>" + topic.cls.map(function (c) { return '<li><i style="background:' + c.c + '"></i>' + esc(nm(c)) + "</li>"; }).join("") + "</ul>" +
      (topic.note ? "<p>" + esc(L(topic.note[0], topic.note[1])) + "</p>" : "") + (topic.info || []).map(function (r) { return "<p><b>" + esc(L(r[0], r[1])) + ":</b> " + esc(L(r[2], r[3])) + "</p>"; }).join("") +
      (topic.hist ? '<a class="btn btn-gold btn-sm" href="/mind/#lyr-' + cur + "-" + topic.play + '">▶ ' + esc(L("ಆಟ: " + MP.layer(cur, topic.play)[1], "Play: " + MP.layer(cur, topic.play)[2])) + '</a><div class="mp-step">' + step(hs[hi - 1], "◀ ", "") + step(hs[hi + 1], "", " ▶") + "</div>" : "") + "<small>" + esc(L(topic.src[0], topic.src[1])) + "</small></details>" : "";
    tsel.innerHTML = '<option value="">🎨 ' + esc(L("ವಿಷಯ ನಕ್ಷೆ ಆರಿಸಿ", "Choose a topic map")) + "</option>" + '<optgroup label="' + esc(L("ಭೂಗೋಳ", "Geography")) + '">' + (TP[cur] || []).filter(function (t) { return !t.hist; }).map(opt).join("") + '</optgroup><optgroup label="' + esc(L("ಇತಿಹಾಸ", "History")) + '">' + hs.map(opt).join("") + "</optgroup>";
    tsel.parentNode.hidden = !(TP[cur] || []).length;
    if (UX.paint) UX.paint(topic, leg);
  }
  function setTopic(id) {
    var t = (TP[cur] || []).filter(function (x) { return x.id === id; })[0] || null, k = cur;
    topic = t;
    if (!t || t.v || t.cls[0].r || shapes(t)) { paint(); return Promise.resolve(); }
    return fetch("/data/mappro-" + (t.hist ? "history" : "topics") + ".json").then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (d) { if (t.hist) hist = d; else zones = d; if (topic === t && cur === k) paint(); })
      .catch(function () { if (topic === t) { topic = null; paint(); hash(); } D.toast(L("ವಿಷಯ ನಕ್ಷೆ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.", "The topic map did not load. Check your internet.")); });
  }
  function fit() {                                                          /* history maps: zoom to the kingdom and its sites */
    var x = [], y = [];
    svg.querySelectorAll('.mp-zone path:not([data-k="_"])').forEach(function (e) { var b = e.getBBox(); x.push(b.x, b.x + b.width); y.push(b.y, b.y + b.height); });
    MP.places(cur).filter(site).forEach(function (p) { var m = XY(p.lat, p.lon); x.push(m[0]); y.push(m[1]); });
    if (!x.length) return;
    var x0 = Math.min.apply(0, x), x1 = Math.max.apply(0, x), y0 = Math.min.apply(0, y), y1 = Math.max.apply(0, y);
    vb.w = maxW(); focus([(x0 + x1) / 2, (y0 + y1) / 2], Math.max(x1 - x0, (y1 - y0) * box.w / box.h) * 1.15); draw();
  }
  function choose(id) {
    if (!svg) return;
    if (id && !topic && !Object.keys(on).some(function (l) { return on[l]; })) on.nm = true;      /* from a blank map: names help to read the colours */
    var was = topic; at = null;
    setTopic(id).then(function () { panel(); pick(sel && !sel.layers && !(topic && topic.hist) ? sel : null); if (topic && topic.hist) fit(); else if (was && was.hist) { vb.w = maxW(); apply(); } });
    if (id) D.track("map-pro-" + cur + "-" + id, "Daksha Map Pro");
  }
  tsel.addEventListener("change", function () { choose(tsel.value); });
  leg.addEventListener("click", function (e) { var b = e.target.closest("[data-t]"); if (b) { choose(b.dataset.t); leg.scrollTop = 0; } });

  /* ---------- pan, pinch, wheel, tap ---------- */
  function pointers() {
    var ptr = {}, st = null, moved = false, pin = null;
    svg.addEventListener("pointerdown", function (e) {
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      ptr[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(ptr);
      if (ids.length === 1) { st = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; moved = false; }
      else if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; pin = Math.hypot(a.x - b.x, a.y - b.y) || 1; moved = true; }
    });
    svg.addEventListener("pointermove", function (e) {
      if (!ptr[e.pointerId]) return;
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
      var had = !!ptr[e.pointerId]; delete ptr[e.pointerId]; var left = Object.keys(ptr);
      if (had && !left.length && !moved && e.type === "pointerup") tap(e.clientX, e.clientY);
      if (!left.length) { st = null; pin = null; }
      else if (left.length === 1) { var k = ptr[left[0]]; st = { x: k.x, y: k.y, vx: vb.x, vy: vb.y }; pin = null; }
    }
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    svg.addEventListener("wheel", function (e) { e.preventDefault(); zoomAt(e.deltaY < 0 ? 0.82 : 1.22, toMap(e.clientX, e.clientY)); }, { passive: false });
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
    svg.querySelectorAll(".sel").forEach(function (e) { e.classList.remove("sel"); });
    if (o && o.d) { var e = svg.querySelector(o.f ? '[data-v="' + M.rivers.indexOf(o) + '"]' : '[data-i="' + M.regions.indexOf(o) + '"]'); if (e) e.classList.add("sel"); }
    if (o && zoom) {
      if (o.layers) focus(XY(o.lat, o.lon), M.W / (cur === "w" ? 5 : 3));
      else if (o.f) { var b = svg.querySelector('[data-v="' + M.rivers.indexOf(o) + '"]').getBBox(); focus([b.x + b.width / 2, b.y + b.height / 2], Math.max(b.width, b.height * box.w / box.h) * 1.25); }
      else focus(o.c, Math.max(o.a * 2.6, M.W / ZMAX[cur]));
    }
    render(); size();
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
    var t = L(f.kn, f.en), m = t.match(/^(?:ಸುದ್ದಿ|News):\s*([\s\S]*?)\s*(?:ಪರೀಕ್ಷೆ|Exam):\s*([\s\S]*)$/);
    return (m ? [["📰 " + L("ಸುದ್ದಿಯಲ್ಲಿ ಏಕೆ?", "Why in the news?"), m[1]], ["📘 " + L("ಪರೀಕ್ಷೆಗೆ ವಿವರಣೆ", "Exam explanation"), m[2]]] : [["📘 " + L("ವಿವರಣೆ", "Explanation"), t]])
      .map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
  }
  function render() {
    var h = "", o = sel;
    card.classList.toggle("on", !!o); if (UX.card) UX.card(o);
    if (!o) {
      h = (!topic && !Object.keys(on).some(function (l) { return on[l]; }) ? '<p class="mp-hint">⬜ ' + esc(L("ಇದು ಖಾಲಿ ನಕ್ಷೆ. ಹೆಸರು, ನದಿ, ಜಲಮೂಲ ಹೀಗೆ ಒಂದೊಂದೇ ಪದರ ಸೇರಿಸಿ ಕಲಿಯಿರಿ.", "This is a blank map. Add one layer at a time: names, rivers, water bodies and so on.")) + "</p>" : "") + '<p class="mp-hint">👆 ' + esc(L("ನಕ್ಷೆಯಲ್ಲಿ ಯಾವುದೇ ಸ್ಥಳ, ನದಿ ಅಥವಾ " + (cur === "ka" ? "ಜಿಲ್ಲೆ" : cur === "in" ? "ರಾಜ್ಯ" : "ದೇಶ") + " ತಟ್ಟಿ: ವಿವರಣೆ ಇಲ್ಲಿ ಬರುತ್ತದೆ.", "Tap any place, river or " + (cur === "ka" ? "district" : cur === "in" ? "state" : "country") + " on the map to read about it here.")) + "</p>";
    } else {
      var kind = o.layers ? "" : o.f ? "🌊 " + L("ನದಿ", "River") : o.ut ? L("ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶ", "Union Territory") : L(REGN[cur][0], REGN[cur][1]);
      h = '<div class="mp-ch"><div><h2>' + esc(nm(o)) + "</h2>" + (o.kn !== o.en ? "<small>" + esc(L(o.en, o.kn)) + "</small>" : "") + '</div><button type="button" class="icon-btn" data-x aria-label="' + esc(L("ಮುಚ್ಚಿ", "Close")) + '">' + D.icon("x") + "</button></div>";
      if (o.layers) {
        h += '<div class="mp-tags">' + o.layers.map(function (l) { var y = MP.layer(cur, l); return '<span style="--c:' + y[4] + '">' + y[3] + " " + esc(L(y[1], y[2])) + "</span>"; }).join("") + "</div><dl>" + o.facts.map(fact).join("") + "</dl>" +
          '<div class="mp-act"><a class="btn btn-gold btn-sm" href="/mind/#lyr-' + cur + "-" + o.layers[0] + '">▶ ' + esc(L("ಈ ಪದರದ ಆಟ", "Play this layer")) + '</a><button type="button" class="btn btn-line btn-sm" data-share>' + D.icon("share") + esc(L("ಹಂಚಿಕೊಳ್ಳಿ", "Share")) + "</button></div>";
      } else {
        h += '<div class="mp-tags"><span>' + esc(kind) + "</span></div>";
        if (o.f) h += "<dl>" + fact({ kn: o.f[0], en: o.f[1] }) + "</dl>";
        else {
          var cap = o.cap && L(o.cap[0], o.cap[1]), ins = inside(o);
          if (topic) {
            var tc = clsAt(o), val = topic.v && topic.v[o.en];
            h += "<dl><dt>" + topic.ic + " " + esc(nm(topic)) + "</dt><dd>" + (tc ? '<i class="mp-sw" style="background:' + tc.c + '"></i><b>' + (topic.v ? (val < 0.1 ? "&lt;0.1" : val) + "% " + esc(L("ದೇಶದ ಉತ್ಪಾದನೆಯಲ್ಲಿ ಪಾಲು", "of India's output")) : esc(nm(tc))) + "</b>" + (tc.f ? "<br>" + esc(L(tc.f[0], tc.f[1])) : "")
              : esc(topic.v ? L("ಈ ಮೂಲದಲ್ಲಿ ಉತ್ಪಾದನೆ ದಾಖಲಾಗಿಲ್ಲ.", "No output recorded in this source.") : topic.hist ? L("ಈ ಸ್ಥಳ ಅಂದಾಜು ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿದೆ.", "This spot is outside the approximate extent.") : L("ಮಾಹಿತಿ ಇಲ್ಲ.", "No data."))) + "</dd></dl>";
          }
          if (cap) h += "<dl><dt>🏛 " + esc(L("ರಾಜಧಾನಿ", "Capital")) + "</dt><dd>" + esc(cap) + "</dd></dl>";
          h += ins.length ? '<p class="mp-in">' + esc(L("ಇಲ್ಲಿನ ಸ್ಥಳಗಳು", "Places here")) + " (" + ins.length + ')</p><div class="mp-pl">' + ins.map(function (p) { return '<button type="button" data-p="' + MP.places(cur).indexOf(p) + '">' + esc(nm(p)) + "</button>"; }).join("") + "</div>"
            : '<p class="mp-hint">' + esc(L("ಈ ಪ್ರದೇಶದ ಸ್ಥಳಗಳನ್ನು ಮುಂದೆ ಸೇರಿಸಲಾಗುವುದು.", "Places here will be added later.")) + "</p>";
        }
      }
    }
    card.innerHTML = h;
  }
  card.addEventListener("click", function (e) {
    var p = e.target.closest("[data-p]");
    if (p) { at = null; pick(MP.places(cur)[+p.dataset.p], true); }
    else if (e.target.closest("[data-x]")) pick(null);
    else if (e.target.closest("[data-share]")) D.share(nm(sel) + " – " + L("ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ", "Daksha Map Pro"), location.pathname + location.hash);
  });

  /* ---------- layers panel ---------- */
  function panel() {
    function row(id, ic, kn, en, col, n, play) {
      return '<div class="mp-l"><button type="button" data-l="' + id + '" aria-pressed="' + !!on[id] + '" style="--c:' + col + '"><i>' + ic + "</i><span>" + esc(L(kn, en)) + "</span>" + (n ? "<small>" + n + "</small>" : "") + "</button>" +
        (play ? '<a href="/mind/#lyr-' + cur + "-" + id + '" title="' + esc(L("ಈ ಪದರದ ಆಟ", "Play this layer")) + '" aria-label="' + esc(L(kn + " – ಆಟ ಆಡಿ", "Play " + en)) + '">▶</a>' : "") + "</div>";
    }
    var keep = side.scrollLeft, ids = MP.LAYERS[cur].map(function (l) { return l[0]; }).concat(M.rivers.length ? ["riv"] : [], "nm"), n = ids.filter(function (l) { return on[l]; }).length;
    side.innerHTML = '<p class="mp-sh"><b>' + esc(L("ಪದರಗಳು", "Layers")) + "</b><small>▶ = " + esc(L("ಪಿನ್ ಡ್ರಾಪ್ ಆಟ", "Pin Drop quiz")) + "</small></p>" +
      '<div class="mp-l all"><button type="button" data-all="0" aria-pressed="' + (!n && !topic) + '">⬜ ' + esc(L("ಖಾಲಿ ನಕ್ಷೆ", "Blank map")) + '</button><button type="button" data-all="1" aria-pressed="' + (n === ids.length) + '">' + esc(L("ಎಲ್ಲ ತೋರಿಸಿ", "Show all")) + "</button></div>" +
      row("nm", "🔤", { ka: "ಜಿಲ್ಲೆಗಳ ಹೆಸರು", in: "ರಾಜ್ಯಗಳ ಹೆಸರು", w: "ದೇಶಗಳ ಹೆಸರು" }[cur], { ka: "District names", in: "State names", w: "Country names" }[cur], "#5A6675", 0) + row("riv", "🏞", "ನದಿಗಳು", "Rivers", "#2F7FB8", M.rivers.length) +
      MP.LAYERS[cur].map(function (l) { return row(l[0], l[3], l[1], l[2], l[4], MP.deck(cur, l[0]).length, true); }).join("");
    if (UX.panel) UX.panel(side, { map: cur, on: on, topic: topic, topics: TP[cur] || [], choose: choose });
    side.scrollLeft = keep; svg.classList.toggle("noriv", !on.riv);
  }
  side.addEventListener("click", function (e) {
    var b = e.target.closest("[data-l]"), a = e.target.closest("[data-all]"), id;
    if (b) { id = b.dataset.l; on[id] = !on[id]; }
    else if (a) { on = {}; sel = null; if (a.dataset.all === "0") { at = null; setTopic(""); } else MP.LAYERS[cur].forEach(function (l) { on[l[0]] = true; }), on.riv = on.nm = true; }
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
    if (c === "in" || c === "out") zoomAt(c === "in" ? 0.6 : 1.65, [vb.x + vb.w / 2, vb.y + vb.h / 2]);
    else if (c === "reset") { vb.w = maxW(); apply(); }
    else if (c === "ruler") { measure = measure ? null : []; b.setAttribute("aria-pressed", !!measure); say(measure ? L("ದೂರ ಅಳೆಯಲು ಮೊದಲ ಸ್ಥಳ ತಟ್ಟಿ", "Tap the first point to measure") : ""); draw(); }
    else full(!root.classList.contains("full"));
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
  function open(k, layers, target) {
    var id = ++want, ld = mapEl.querySelector(".mp-load"); ld.hidden = false; ld.textContent = L("ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…", "Loading the map…");
    load(k).then(function (d) {
      if (id !== want) return;
      ld.hidden = true; cur = k; M = d; sel = null; if (measure) measure = [];
      var riv = !!(target && target.f); on = {};
      if (layers) layers.forEach(function (l) { if (l === "riv" || l === "nm" || MP.layer(k, l)) on[l] = true; }); /* no layers in the link: open blank */
      if (riv) on.riv = true;
      if (typeof target === "string") target = MP.places(k).concat(d.rivers, d.regions).filter(function (o) { return o.en === target; })[0];
      root.querySelectorAll("[data-map]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.map === k); });
      at = null; topic = null; var tid = (layers || []).filter(function (l) { return /^t-/.test(l); })[0];
      build(); setTopic(tid ? tid.slice(2) : "").then(function () { if (id !== want || !topic) return; if (sel) render(); else if (topic.hist) fit(); });
      size(); vb.w = maxW(); clamp(); if (k === "w" && box.w < box.h * 1.8) focus(XY(18, 60), Math.max(M.W * 0.42, M.H * 0.95 * box.w / box.h)); else apply(); panel(); pick(target || null, !!target);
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
  fromHash();
})();
