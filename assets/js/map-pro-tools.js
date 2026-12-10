/* Daksha Map Pro tools: options menu (map theme, label size, language, share link), notes mode (pen, highlighter, eraser) and "save as picture".
   map-pro.js calls MAP_PRO_TOOLS(E) once and uses the object it returns. Notes are kept on this device, one set per map. */
window.MAP_PRO_TOOLS = function (E) {
  var D = window.D, esc = D.esc, L = E.L, NS = "http://www.w3.org/2000/svg", T = { drawing: false };
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- options menu ---------- */
  var theme = get("daksha-map-theme", "atlas"), lab = get("daksha-map-label", "1"), btn = null;
  function look() { E.root.setAttribute("data-mt", theme); }
  look(); E.size(+lab || 1);
  var menu = document.createElement("div"); menu.className = "mp-opt"; menu.hidden = true; menu.setAttribute("role", "dialog"); menu.setAttribute("aria-label", L("ನಕ್ಷೆಯ ಆಯ್ಕೆಗಳು", "Map options"));
  E.mapEl.appendChild(menu);
  function row(title, key, cur, list) {
    return "<p>" + esc(title) + '</p><div class="mp-seg">' + list.map(function (o) { return '<button type="button" data-' + key + '="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '">' + esc(o[1]) + (o[2] ? "<small>" + esc(o[2]) + "</small>" : "") + "</button>"; }).join("") + "</div>";
  }
  function fillMenu() {
    menu.innerHTML = row(L("ನಕ್ಷೆಯ ನೋಟ", "Map theme"), "th2", theme, [["light", L("ಸರಳ", "Light")], ["atlas", L("ಅಟ್ಲಾಸ್", "Atlas")], ["dark", L("ಕಪ್ಪು", "Dark")]]) +
      row(L("ಅಕ್ಷರ ಗಾತ್ರ", "Label size"), "ls", lab, [["1", "A", L("ಸಾಮಾನ್ಯ", "Normal")], ["1.25", "A+", L("ದೊಡ್ಡದು", "Large")], ["1.5", "A++", L("ಅತಿ ದೊಡ್ಡದು", "Largest")]]) +
      row(L("ನಕ್ಷೆಯ ಭಾಷೆ", "Map language"), "lg", L("kn", "en"), [["kn", "ಕನ್ನಡ"], ["en", "English"]]) +
      '<button type="button" class="mp-shr" data-sl>' + D.icon("share") + esc(L("ಈ ನಕ್ಷೆಯ ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ", "Share this map's link")) + "</button>";
  }
  function closeMenu(back) { if (menu.hidden) return; menu.hidden = true; if (btn) { btn.setAttribute("aria-expanded", "false"); if (back) btn.focus(); } }
  T.opt = function (b) { btn = b; if (!menu.hidden) return closeMenu(); fillMenu(); menu.hidden = false; b.setAttribute("aria-expanded", "true"); menu.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); };
  menu.addEventListener("click", function (e) {
    var b = e.target.closest("button"), d = b && b.dataset; if (!b) return; var sel = "";
    if (d.th2) { theme = d.th2; put("daksha-map-theme", theme); look(); sel = '[data-th2="' + theme + '"]'; }
    else if (d.ls) { lab = d.ls; put("daksha-map-label", lab); E.size(+lab); sel = '[data-ls="' + lab + '"]'; }
    else if (d.lg) { if (d.lg !== L("kn", "en")) { put("daksha-map-lang", d.lg); location.reload(); } return; }
    else if (d.sl != null) { closeMenu(); D.share(title() + " – " + L("ದಕ್ಷ ಮ್ಯಾಪ್ ಪ್ರೊ", "Daksha Map Pro"), location.pathname + location.hash); return; }
    fillMenu(); if (sel) menu.querySelector(sel).focus({ preventScroll: true });
  });
  document.addEventListener("pointerdown", function (e) { if (!e.target.closest(".mp-opt, [data-c=opt]")) closeMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (!menu.hidden) closeMenu(true); else if (T.drawing) T.pen(); });
  function title() { return L(E.MAPS[E.cur][0], E.MAPS[E.cur][1]) + (E.topic ? " · " + E.nm(E.topic) : ""); }

  /* ---------- notes mode: strokes are stored in map units, so they stay in place when the map is zoomed ---------- */
  var KEY = "daksha-map-notes", all = {}, tool = "pen", col = "#E03131", wid = 4, now = null, undo = [], COLS = ["#E03131", "#172033", "#1C7ED6", "#2F9E44", "#7048E8", "#F76707", "#FFFFFF"];
  try { all = JSON.parse(get(KEY, "{}")) || {}; } catch (e) {}
  function list() { return all[E.cur] || (all[E.cur] = []); }
  function save() { put(KEY, JSON.stringify(all)); }
  function d(p) { return "M" + p.map(function (q) { return q[0] + " " + q[1]; }).join("L") + (p.length < 2 ? "l.01 0" : ""); }
  function inkEl(s) { var e = document.createElementNS(NS, "path"); e.setAttribute("d", d(s.p)); e.setAttribute("stroke", s.c); e.setAttribute("stroke-width", s.h ? s.w * 4 : s.w); if (s.h) e.setAttribute("stroke-opacity", ".38"); return e; }
  function paint() { var g = E.svg && E.svg.querySelector(".mp-ink"); if (!g) return; g.textContent = ""; list().forEach(function (s) { g.appendChild(inkEl(s)); }); if (T.drawing) bar(); }
  T.map = function () { undo = []; now = null; paint(); E.svg.classList.toggle("drawing", T.drawing); };

  var barEl = document.createElement("div"); barEl.className = "mp-bar"; barEl.hidden = true; barEl.setAttribute("role", "toolbar"); barEl.setAttribute("aria-label", L("ಟಿಪ್ಪಣಿ ಉಪಕರಣಗಳು", "Note tools")); E.mapEl.appendChild(barEl);
  function bar() {
    function b(a, v, t, on, dis) { return '<button type="button" data-' + a + '="' + v + '"' + (on == null ? "" : ' aria-pressed="' + on + '"') + (dis ? " disabled" : "") + ">" + esc(t) + "</button>"; }
    barEl.innerHTML = "<div>" + COLS.map(function (c) { return '<button type="button" class="dot" data-col="' + c + '" aria-pressed="' + (c === col) + '" aria-label="' + esc(L("ಬಣ್ಣ ", "Colour ") + c) + '" style="--c:' + c + '"></button>'; }).join("") + '<span class="sep"></span>' +
      [2, 4, 7].map(function (w) { return '<button type="button" class="dot sz" data-wid="' + w + '" aria-pressed="' + (w === wid) + '" aria-label="' + esc(L("ದಪ್ಪ ", "Thickness ") + w) + '"><i style="width:' + (w + 3) + "px;height:" + (w + 3) + 'px"></i></button>'; }).join("") + "</div><div>" +
      b("tool", "pen", L("ಪೆನ್", "Pen"), tool === "pen") + b("tool", "hi", L("ಹೈಲೈಟರ್", "Highlighter"), tool === "hi") + b("tool", "rub", L("ಅಳಿಸು", "Eraser"), tool === "rub") + '<span class="sep"></span>' + b("act", "undo", "↶ " + L("ಹಿಂದಕ್ಕೆ", "Undo"), null, !undo.length) + b("act", "clear", L("ಎಲ್ಲ ಅಳಿಸು", "Clear"), null, !list().length) +
      '<button type="button" class="go" data-act="save">' + esc(L("ಚಿತ್ರ ಉಳಿಸಿ", "Save picture")) + "</button>" + b("act", "done", L("ಮುಗಿಯಿತು", "Done")) + "</div>";
  }
  barEl.addEventListener("click", function (e) {
    var b = e.target.closest("button"), x = b && b.dataset; if (!b) return;
    if (x.col) { col = x.col; if (tool === "rub") tool = "pen"; } else if (x.wid) wid = +x.wid; else if (x.tool) tool = x.tool;
    else if (x.act === "undo") { if (undo.length) { all[E.cur] = undo.pop(); save(); } paint(); return; }
    else if (x.act === "clear") { keep(); all[E.cur] = []; save(); paint(); return; }                /* Undo brings them back */
    else if (x.act === "save") { T.cam(); return; } else if (x.act === "done") { T.pen(); return; }
    bar();
  });
  function keep() { undo.push(list().slice()); if (undo.length > 30) undo.shift(); }
  T.pen = function () {
    T.drawing = !T.drawing; now = null; if (T.drawing) { E.endMeasure(); E.hover(null); D.track("map-pro-notes", "Daksha Map Pro"); }
    E.root.classList.toggle("noting", T.drawing); E.svg.classList.toggle("drawing", T.drawing); E.root.querySelector('[data-c="pen"]').setAttribute("aria-pressed", T.drawing);
    barEl.hidden = !T.drawing; if (T.drawing) bar(); E.say(T.drawing ? L("ಒಂದು ಬೆರಳಿನಿಂದ ಬರೆಯಿರಿ · ಎರಡು ಬೆರಳಿನಿಂದ ಜೂಮ್", "Draw with one finger · zoom with two") : "");
  };
  function rub(p) {
    var r = 12 * E.vb.w / E.box.w, a = list(), n = a.filter(function (s) {
      return !s.p.some(function (q, i) { var o = s.p[i + 1] || q, dx = o[0] - q[0], dy = o[1] - q[1], t = dx || dy ? Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy))) : 0; return Math.hypot(p[0] - q[0] - t * dx, p[1] - q[1] - t * dy) < r; });
    });
    if (n.length !== a.length) { if (!now.kept) { keep(); now.kept = 1; } all[E.cur] = n; paint(); }
  }
  /* returns true while a stroke is being handled, so the map does not move */
  T.ink = function (e, what, fingers) {
    if (!T.drawing) return false;
    if (what === "down") {
      if (fingers > 1) { if (now && now.el) now.el.remove(); now = null; return true; }              /* second finger: zoom instead */
      var p = pt(e); now = { id: e.pointerId, s: { p: [p], c: tool === "hi" && col === "#172033" ? "#FFD43B" : col, w: wid, h: tool === "hi" ? 1 : 0 } };
      if (tool === "rub") rub(p); else { now.el = inkEl(now.s); E.svg.querySelector(".mp-ink").appendChild(now.el); }
      return true;
    }
    if (what === "move") {
      if (!now || now.id !== e.pointerId) return fingers < 2 && !!fingers;
      var q = pt(e), l = now.s.p[now.s.p.length - 1];
      if (tool === "rub") rub(q); else if (Math.hypot(q[0] - l[0], q[1] - l[1]) * E.box.w / E.vb.w > 2.5) { now.s.p.push(q); now.el.setAttribute("d", d(now.s.p)); }
      return true;
    }
    if (now && now.id === e.pointerId) { if (now.el) { keep(); list().push(now.s); bar(); } save(); now = null; }
    return false;
  };
  function pt(e) { var p = E.toMap(e.clientX, e.clientY), k = E.vb.w < 200 ? 100 : 10; return [Math.round(p[0] * k) / k, Math.round(p[1] * k) / k]; }

  /* ---------- save as picture: the visible map, its title and legend ---------- */
  var PROPS = ["fill", "stroke", "stroke-width", "stroke-opacity", "fill-opacity", "opacity", "stroke-linejoin", "stroke-linecap", "stroke-dasharray", "paint-order", "font-family", "font-weight", "font-style", "letter-spacing", "display", "visibility", "vector-effect"];
  function dataUrl(u) { return fetch(u).then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.readAsDataURL(b); }); }); }
  var busy = false;
  T.cam = function () {
    if (busy) return; busy = true; D.toast(L("ಚಿತ್ರ ಸಿದ್ಧವಾಗುತ್ತಿದೆ…", "Making the picture…"));
    var pr = E.root.classList.contains("noting") ? 0 : E.pads()[1], w = Math.round(E.box.w - pr), h = Math.round(E.box.h), k = Math.min(3, Math.max(1.5, 2000 / Math.max(w, h))), src = E.svg, c = src.cloneNode(true), a = src.querySelectorAll("*"), b = c.querySelectorAll("*"), i, drop = [], name = title(), topic = E.topic;
    for (i = 0; i < a.length; i++) {
      var cs = getComputedStyle(a[i]), st = ""; if (cs.display === "none" || a[i].classList.contains("hit")) { drop.push(b[i]); continue; }
      if (a[i].tagName === "g") { b[i].setAttribute("style", "opacity:" + cs.opacity); continue; }
      PROPS.forEach(function (p) { var v = cs.getPropertyValue(p); if (v) st += p + ":" + v.replace(/"/g, "'") + ";"; }); b[i].setAttribute("style", st);
    }
    drop.forEach(function (e) { e.remove(); });
    c.setAttribute("xmlns", NS); c.setAttribute("viewBox", E.vb.x + " " + E.vb.y + " " + E.vb.w * w / E.box.w + " " + E.vb.h);   /* without the part under the panel */
    c.setAttribute("width", w * k); c.setAttribute("height", h * k); c.removeAttribute("class");
    /* lines keep one screen width, so they are scaled up with the picture */
    c.querySelectorAll("path").forEach(function (e) { var s = parseFloat(e.style.strokeWidth); if (s && e.style.vectorEffect !== "none") e.style.strokeWidth = s * k + "px"; });
    Promise.all([].map.call(c.querySelectorAll("image"), function (im) { return dataUrl(im.getAttribute("href")).then(function (u) { im.setAttribute("href", u); }, function () { im.remove(); }); })).then(function () {
      return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { setTimeout(function () { ok(im); }, 60); }; im.onerror = no; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c)); });
    }).then(function (im) {
      var W = w * k, u = Math.max(W / 1100, 1.1), items = topic ? topic.cls.slice() : [], cv = document.createElement("canvas"), x = cv.getContext("2d"), F = '"Plus Jakarta Sans","Noto Sans Kannada",sans-serif', top = 64 * u, rows = [[]], rw = 0;
      x.font = "600 " + 17 * u + "px " + F;
      items.forEach(function (o) { var t = E.nm(o), z = x.measureText(t).width + 48 * u; if (rw + z > W - 40 * u && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push([o.c, t, z]); rw += z; });
      var foot = (items.length ? rows.length * 30 * u + 14 * u : 0) + 44 * u; cv.width = W; cv.height = top + h * k + foot;
      x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = getComputedStyle(E.mapEl).backgroundColor; x.fillRect(0, top, W, h * k); x.drawImage(im, 0, top, W, h * k);
      x.textBaseline = "middle"; x.fillStyle = "#272361"; x.font = "700 " + 27 * u + "px " + F; x.fillText(name, 20 * u, top / 2, W - 40 * u);
      x.font = "600 " + 17 * u + "px " + F;
      if (items.length) rows.forEach(function (r, j) { var px = 20 * u, y = top + h * k + (24 + j * 30) * u; r.forEach(function (o) { x.fillStyle = o[0]; x.fillRect(px, y - 8 * u, 22 * u, 16 * u); x.strokeStyle = "rgba(23,32,51,.35)"; x.lineWidth = u; x.strokeRect(px, y - 8 * u, 22 * u, 16 * u); x.fillStyle = "#172033"; x.fillText(o[1], px + 30 * u, y, W - 60 * u); px += o[2]; }); });
      x.fillStyle = "#4338CA"; x.font = "700 " + 17 * u + "px " + F; x.fillText("Daksha Map Pro · dakshacivilsprep.com", 20 * u, cv.height - 22 * u);
      return new Promise(function (ok) { cv.toBlob(ok, "image/jpeg", .9); });
    }).then(function (blob) {
      busy = false; if (!blob) throw 0; var file = "daksha-map-" + E.cur + (topic ? "-" + topic.id : "") + ".jpg", f = null; T.last = blob;
      try { f = new File([blob], file, { type: "image/jpeg" }); } catch (e) {}
      if (D.APP && f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).catch(function () {}); return; }
      var l = document.createElement("a"); l.href = URL.createObjectURL(blob); l.download = file; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 20000);
      D.toast(L("ಚಿತ್ರ ಉಳಿಸಲಾಗಿದೆ", "Picture saved")); D.track("map-pro-picture", "Daksha Map Pro");
    }).catch(function (e) { busy = false; if (window.console) console.error("map picture", e); D.toast(L("ಚಿತ್ರ ಉಳಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "The picture could not be saved. Try again.")); });
  };
  return T;
};
