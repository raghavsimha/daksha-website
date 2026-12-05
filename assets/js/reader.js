/* Daksha in-app PDF reader (/app/read/?f=/assets/book/ch01.pdf). pdf.js (self-hosted, Apache-2.0) renders the pages.
   - Only PDFs stored on this site; the whole file is fetched once (no range requests) so the offline service worker keeps it.
   - Pages render lazily near the screen and are released when far away (phones have little memory).
   - Remembers the last page per PDF (daksha-pdfpos) and page bookmarks (daksha-pdfbm). Both are device-only. */
(function () {
  var D = window.D, L = window.LEARN, esc = D.esc;
  var V = document.getElementById("rview");
  var f = new URLSearchParams(location.search).get("f") || "";
  var VER = (document.currentScript && document.currentScript.src.split("?v=")[1]) || "";
  var LIB = "/assets/vendor/pdfjs/";
  var lang = (L.prefs().lang || "bi");
  function T(kn, en) { return lang === "en" ? esc(en) : lang === "kn" ? esc(kn) : esc(kn) + ' <small class="en2">' + esc(en) + "</small>"; }
  function Tp(kn, en) { return lang === "en" ? en : kn; }
  function svg(p) { return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }
  var IC = { back: '<path d="M15 6l-6 6 6 6"/>', minus: '<path d="M5 12h14"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    bm: '<path d="M6 3h12v18l-6-4-6 4z"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>' };

  if (!/^\/[^?#]*\.pdf$/i.test(f) || f.indexOf("..") >= 0) {
    V.innerHTML = '<div class="awrap"><div class="acard empty-st" style="margin-top:24px"><b>' + T("PDF ಸಿಗಲಿಲ್ಲ", "PDF not found") + "</b><p>" +
      T("ಗ್ರಂಥಾಲಯದಿಂದ ಅಧ್ಯಾಯ ತೆರೆಯಿರಿ.", "Open a chapter from the library.") + '</p><a class="btn btn-gold" href="/app/#study">' + Tp("ಅಧ್ಯಯನ", "Study") + " →</a></div></div>";
    return;
  }

  var pos = L.get("daksha-pdfpos"), bms = L.get("daksha-pdfbm");
  var title = decodeURIComponent(f.split("/").pop()).replace(/\.pdf$/i, ""), sub = "";
  var doc = null, n = 0, ratio = 1.414, zoom = 1, cur = (pos[f] && pos[f].p) || 1, pages = [], io = null;

  V.innerHTML = '<div class="rbar"><button type="button" class="aico" id="rb" aria-label="' + Tp("ಹಿಂದೆ", "Back") + '">' + svg(IC.back) + "</button>" +
    '<div class="rt"><b id="rtt">' + esc(title) + '</b><small id="rts"></small></div>' +
    '<button type="button" class="aico" id="rbm" aria-label="' + Tp("ಈ ಪುಟ ಉಳಿಸಿ", "Bookmark this page") + '" aria-pressed="false">' + svg(IC.bm) + "</button>" +
    '<button type="button" class="aico" id="rls" aria-label="' + Tp("ಉಳಿಸಿದ ಪುಟಗಳು", "Saved pages") + '">' + svg(IC.list) + "</button></div>" +
    '<div class="rtools"><button type="button" class="pgbtn" id="rpg" aria-label="' + Tp("ಪುಟಕ್ಕೆ ಹೋಗಿ", "Go to page") + '">—</button>' +
    '<span class="zm"><button type="button" id="zo" aria-label="' + Tp("ಚಿಕ್ಕದು", "Zoom out") + '">' + svg(IC.minus) + '</button><b id="zl">100%</b><button type="button" id="zi" aria-label="' + Tp("ದೊಡ್ಡದು", "Zoom in") + '">' + svg(IC.plus) + "</button></span>" +
    '<a class="pgbtn" id="rext" data-ext="1" href="' + esc(encodeURI(f)) + '" download>' + svg(IC.ext) + Tp("ಫೈಲ್", "File") + "</a></div>" +
    '<div class="rnote" id="rnote" hidden></div>' +
    '<div class="rscroll" id="rsc"><div class="rload" id="rload"><div class="bar"><i id="rprog" style="width:3%"></i></div><p>' + T("PDF ತೆರೆಯುತ್ತಿದೆ…", "Opening PDF…") + ' <span id="rpct"></span></p></div><div class="rpages" id="rpages"></div></div>' +
    '<div class="rsheet" id="rsheet" hidden><div class="bg" id="rsbg"></div><div class="in" role="dialog" aria-label="' + Tp("ಉಳಿಸಿದ ಪುಟಗಳು", "Saved pages") + '" id="rsin"></div></div>';
  var $ = function (id) { return document.getElementById(id); };
  $("rb").onclick = function () { if (history.length > 1 && document.referrer.indexOf(location.origin) === 0) history.back(); else location.href = "/app/#study"; };

  /* title from the library data (same file paths) */
  D.json("/data/pdfs.json").then(function (d) {
    (d.items || []).forEach(function (b) {
      if (b.file === f) { title = b.title; sub = b.category || ""; }
      (b.chapters || []).forEach(function (c) { if (c.file === f) { title = c.n + ". " + c.title; sub = b.title; } });
    });
    $("rtt").textContent = title; document.title = title + " · Daksha";
    remember();
  }).catch(function () {});
  document.title = title + " · Daksha";

  function remember() { L.recent({ k: "pdf", id: f, title: title, sub: (sub ? sub + " · " : "") + Tp("ಪುಟ ", "page ") + cur + (n ? " / " + n : ""), url: "/app/read/?f=" + encodeURIComponent(f) }); }
  function savePos() { pos = L.get("daksha-pdfpos"); pos[f] = { p: cur, n: n, at: Date.now() }; L.put("daksha-pdfpos", pos); }
  var saveT; function later() { clearTimeout(saveT); saveT = setTimeout(function () { savePos(); remember(); }, 600); }

  function fail(online) {
    $("rload").innerHTML = '<div class="acard empty-st"><b>' + (online ? T("PDF ತೆರೆಯಲಾಗಲಿಲ್ಲ", "Couldn't open this PDF") : T("ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ", "You're offline")) + "</b><p>" +
      (online ? T("ಫೋನ್‌ನ PDF ವೀಕ್ಷಕದಲ್ಲಿ ತೆರೆಯಿರಿ.", "Open it in your phone's PDF viewer instead.") : T("ಈ PDF ಇನ್ನೂ ಈ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿದಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ಒಮ್ಮೆ ತೆರೆಯಿರಿ; ನಂತರ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಓದಬಹುದು.", "This PDF isn't saved on this phone yet. Open it once online and it will work offline after that.")) +
      '</p><button type="button" class="btn btn-gold" id="retry">' + Tp("ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", "Try again") + '</button> <a class="btn btn-line" data-ext="1" href="' + esc(encodeURI(f)) + '" target="_blank" rel="noopener">' + Tp("PDF ವೀಕ್ಷಕ", "PDF viewer") + "</a></div>";
    $("retry").onclick = function () { location.reload(); };
  }

  import(LIB + "pdf.min.js?v=" + VER).then(function (pdfjs) {
    pdfjs.GlobalWorkerOptions.workerSrc = LIB + "pdf.worker.min.js?v=" + VER;
    var task = pdfjs.getDocument({ url: encodeURI(f), disableRange: true, disableStream: true, disableAutoFetch: true, isEvalSupported: false, wasmUrl: LIB + "wasm/" });
    task.onProgress = function (p) {
      if (!p.total) return;
      var pc = Math.min(100, Math.round(100 * p.loaded / p.total));
      $("rprog").style.width = Math.max(3, pc) + "%"; $("rpct").textContent = pc + "% · " + (p.total / 1048576).toFixed(1) + " MB";
    };
    return task.promise;
  }).then(function (d) {
    doc = d; n = d.numPages;
    return d.getPage(1).then(function (p1) { var v = p1.getViewport({ scale: 1 }); ratio = v.height / v.width; });
  }).then(function () {
    $("rload").remove();
    var box = $("rpages"), h = "";
    for (var i = 1; i <= n; i++) h += '<div class="rpg" data-p="' + i + '" style="aspect-ratio:1/' + ratio.toFixed(4) + '"><span class="pn">' + i + "</span></div>";
    box.innerHTML = h;
    pages = [].slice.call(box.children);
    observe();
    if (cur > 1 && cur <= n) {
      show(cur);
      note(Tp("ಪುಟ " + cur + "ರಿಂದ ಮುಂದುವರಿಸಲಾಗಿದೆ", "Resumed at page " + cur), Tp("ಮೊದಲಿನಿಂದ", "From start"), function () { show(1); });
    } else cur = 1;
    indicator(); remember(); savePos();
    /* keep the reader's own files for offline use (the worker script isn't always seen by the service worker on the first visit) */
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: "cache-urls",
      urls: [LIB + "pdf.min.js?v=" + VER, LIB + "pdf.worker.min.js?v=" + VER, "/assets/js/reader.js?v=" + VER, location.pathname + location.search] });
    window.addEventListener("scroll", onScroll, { passive: true });
  }).catch(function (e) {
    if (window.console) console.warn("reader", e);
    fail(navigator.onLine !== false);
  });

  /* jump to a page instantly (no smooth scroll: the page counter must not run through the pages in between), just below the toolbars */
  function show(p) {
    var el = pages[p - 1]; if (!el) return;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - barBottom()), behavior: "instant" });
  }
  function barBottom() { var bar = document.querySelector(".rtools"); return bar ? bar.getBoundingClientRect().bottom + 6 : 0; }

  /* ---------- lazy rendering ---------- */
  function observe() {
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) draw(e.target); else drop(e.target); });
    }, { rootMargin: "1200px 0px" });
    pages.forEach(function (p) { io.observe(p); });
  }
  function draw(el) {
    if (el._r || !doc) return;
    el._r = 1;
    var k = +el.dataset.p;
    doc.getPage(k).then(function (pg) {
      if (!el._r) return;
      var w = el.clientWidth, base = pg.getViewport({ scale: 1 });
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5), scale = w / base.width * dpr;
      if (base.width * scale * base.height * scale > 14e6) scale = Math.sqrt(14e6 / (base.width * base.height));
      var vp = pg.getViewport({ scale: scale }), c = document.createElement("canvas");
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      c.setAttribute("aria-label", Tp("ಪುಟ ", "Page ") + k);
      var task = pg.render({ canvas: c, canvasContext: c.getContext("2d"), viewport: vp });
      el._task = task;
      return task.promise.then(function () { if (el._r) { var old = el.querySelector("canvas"); if (old) old.remove(); el.appendChild(c); el.classList.add("on"); } });
    }).catch(function () { el._r = 0; });
  }
  function drop(el) {
    if (!el._r) return;
    el._r = 0;
    if (el._task) { try { el._task.cancel(); } catch (e) {} el._task = null; }
    var c = el.querySelector("canvas"); if (c) { c.width = c.height = 0; c.remove(); }
    el.classList.remove("on");
  }
  function redraw() { pages.forEach(function (p) { drop(p); }); observe(); }

  /* ---------- current page, bookmarks ---------- */
  var st;
  function onScroll() { if (st) return; st = setTimeout(function () { st = null; track(); }, 120); }
  function track() {
    var y = window.innerHeight * 0.35, best = cur;
    for (var i = 0; i < pages.length; i++) { var r = pages[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y) { best = i + 1; break; } }
    if (best !== cur) { cur = best; indicator(); later(); }
  }
  function marks() { bms = L.get("daksha-pdfbm"); return (bms[f] || []).slice().sort(function (a, b) { return a - b; }); }
  function indicator() {
    $("rpg").textContent = Tp("ಪುಟ ", "Page ") + cur + " / " + n;
    $("rts").textContent = sub;
    var on = marks().indexOf(cur) >= 0, b = $("rbm"); b.setAttribute("aria-pressed", on); b.classList.toggle("on", on);
  }
  $("rbm").onclick = function () {
    if (!n) return;
    var m = marks(), i = m.indexOf(cur);
    if (i >= 0) m.splice(i, 1); else m.push(cur);
    bms[f] = m; if (!m.length) delete bms[f]; L.put("daksha-pdfbm", bms);
    indicator(); D.toast(i >= 0 ? Tp("ಗುರುತು ತೆಗೆಯಲಾಗಿದೆ", "Bookmark removed") : Tp("ಪುಟ " + cur + " ಉಳಿಸಲಾಗಿದೆ", "Page " + cur + " bookmarked"));
  };
  $("rls").onclick = function () {
    var m = marks();
    $("rsin").innerHTML = '<h3>' + T("ಉಳಿಸಿದ ಪುಟಗಳು", "Saved pages") + "</h3>" +
      (m.length ? '<div class="chipset">' + m.map(function (p) { return '<button type="button" class="ochip" data-go="' + p + '">' + Tp("ಪುಟ ", "Page ") + p + "</button>"; }).join("") + "</div>"
        : '<p class="muted small">' + T("ಮೇಲಿನ ☆ ಗುರುತು ಒತ್ತಿ ಪುಟಗಳನ್ನು ಉಳಿಸಿ.", "Tap the bookmark icon at the top to save pages.") + "</p>") +
      '<button type="button" class="btn btn-line wide" id="rsx">' + Tp("ಮುಚ್ಚಿ", "Close") + "</button>";
    $("rsheet").hidden = false;
    $("rsin").querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { go(+b.dataset.go); sheet(false); }; });
    $("rsx").onclick = function () { sheet(false); };
  };
  function sheet(o) { $("rsheet").hidden = !o; }
  $("rsbg").onclick = function () { sheet(false); };
  function go(p) { if (p >= 1 && p <= n) { show(p); cur = p; indicator(); later(); } }
  $("rpg").onclick = function () {
    if (!n) return;
    $("rsin").innerHTML = "<h3>" + T("ಪುಟಕ್ಕೆ ಹೋಗಿ", "Go to page") + '</h3><form id="gf" class="gform"><input class="sel" id="gp" type="number" inputmode="numeric" min="1" max="' + n + '" value="' + cur + '" style="background-image:none">' +
      '<button class="btn btn-gold" type="submit">' + Tp("ಹೋಗಿ", "Go") + "</button></form><p class=\"muted small\">1 – " + n + "</p>";
    $("rsheet").hidden = false;
    var inp = $("gp"); setTimeout(function () { inp.select(); }, 50);
    $("gf").onsubmit = function (e) { e.preventDefault(); go(Math.round(+inp.value)); sheet(false); };
  };

  /* ---------- zoom (re-renders sharp; wide pages scroll sideways) ---------- */
  var Z = [1, 1.25, 1.5, 2, 2.5, 3];
  function setZoom(z) {
    if (!n) return;
    track();                                   // keep the same spot: the page under the reading line and how far into it we are
    var el = pages[cur - 1], off = barBottom(), r = el.getBoundingClientRect(), frac = Math.max(0, (off - r.top) / r.height);
    zoom = z;
    $("rpages").style.width = (zoom * 100) + "%"; $("zl").textContent = Math.round(zoom * 100) + "%";
    $("zo").disabled = zoom <= Z[0]; $("zi").disabled = zoom >= Z[Z.length - 1];
    var r2 = el.getBoundingClientRect();
    window.scrollTo({ top: Math.max(0, r2.top + window.scrollY - off + frac * r2.height), behavior: "instant" });
    redraw();
  }
  $("zi").onclick = function () { var i = Z.indexOf(zoom); if (i < Z.length - 1) setZoom(Z[i + 1]); };
  $("zo").onclick = function () { var i = Z.indexOf(zoom); if (i > 0) setZoom(Z[i - 1]); };
  $("zo").disabled = true;
  var rw = window.innerWidth;
  window.addEventListener("resize", function () { if (Math.abs(window.innerWidth - rw) > 40 && n) { rw = window.innerWidth; var k = cur; redraw(); show(k); } });

  function note(msg, act, fn) {
    var el = $("rnote"); el.hidden = false;
    el.innerHTML = "<span>" + esc(msg) + '</span><button type="button" class="btn btn-line btn-sm">' + esc(act) + '</button><button type="button" class="x" aria-label="' + Tp("ಮುಚ್ಚಿ", "Close") + '">✕</button>';
    el.querySelector(".btn").onclick = function () { fn(); el.hidden = true; };
    el.querySelector(".x").onclick = function () { el.hidden = true; };
    setTimeout(function () { el.hidden = true; }, 8000);
  }
  window.addEventListener("pagehide", function () { if (n) savePos(); });
})();
