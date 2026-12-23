/* Study loop: read a chapter -> take its test -> revise the mistakes -> next chapter. Used on /library/, /tests (quiz.js) and the home page.
   Every chapter PDF or full book opened or downloaded in the library is noticed here (both designs and the app view); a full book offers its list of chapter tests.
   LOOP.read() remembers the chapter just opened (localStorage daksha-loop, this device only). When the student comes back to the page,
   a small box at the bottom offers that chapter's test. It goes away when the test is written, when it is closed, or after 3 days.
   Counted (GoatCounter, filter "loop-"; each once per page load): loop-1-read, loop-2-offer, loop-3-test (from the box or the preview),
   loop-4-finish (test of the chapter just read), loop-5-revise, loop-6-next. */
(function () {
  var D = window.D, K = "daksha-loop", WAIT = 20000, KEEP = 3 * 864e5, box = null;
  if (!D) return;
  function L(kn, en) { return window.DUI && DUI.en ? en : kn; }
  function get() { var o = D.get(K); return o.ch || o.bk ? o : null; }
  function done(o) {                                              /* this chapter's test (or one of its sets) written after reading */
    var l = D.get("daksha-last"), re = new RegExp(o.bk ? "^ch-" : "^ch-" + o.ch + "(-\\d+)?$");
    return Object.keys(l).some(function (k) { return re.test(k) && l[k] && l[k].at > o.at; });
  }
  function name(o) { return L(o.t, o.te || o.t); }
  function many(o) { return o.bk && !/#t-|^\/series/.test(o.bk); }          /* a book with many chapter tests; a magazine has one test of its own */
  function url(o) { return o.bk || "/tests#ch-" + o.ch; }
  function busy(o) { if (o.bk && /^\/(tests|series)/.test(window.DUI && DUI.path || location.pathname)) return true;       /* already looking at the tests */
    return !!document.querySelector("#app .player > .dots") || ((window.DUI && DUI.path || location.pathname).indexOf("/tests") === 0 && location.hash.indexOf("#ch-" + o.ch) === 0 && !document.querySelector(".lp-steps")); }   /* a test is on the screen, or this one is loading */
  function hide() { if (box) { box.remove(); box = null; } }
  function css() {
    if (document.getElementById("lp-css")) return;
    var s = document.createElement("style"); s.id = "lp-css";
    s.textContent = ".lp{position:fixed;left:12px;right:12px;bottom:calc(var(--bnav,0px) + 12px);z-index:75;max-width:520px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 8px;align-items:start;padding:14px 14px 14px 16px;background:var(--paper);color:var(--ink);border:1px solid var(--line-2);border-radius:18px;box-shadow:0 14px 40px rgba(23,32,51,.24);line-height:1.45}" +
      "body:has(#vs-pan:not([hidden])) .lp{bottom:12px}.lp small{display:block;font-size:.8rem;color:var(--muted)}.lp b{display:block;font-size:.95rem;color:var(--tx-navy);overflow-wrap:anywhere}" +
      ".lp .x{display:grid;place-items:center;width:44px;height:44px;margin:-8px -8px 0 0;border:0;border-radius:12px;background:none;color:var(--muted);font-size:1.05rem;cursor:pointer}" +
      ".lp .go{grid-column:1/-1;display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:12px;background:#4338CA;color:#fff;font-weight:700;text-decoration:none}.lp .go:hover{background:#3730A3;color:#fff}" +
      ".lp-steps{display:grid;gap:10px;max-width:460px;margin:18px auto 4px}.lp-steps a{display:flex;align-items:center;gap:12px;min-height:56px;padding:10px 16px;border:1px solid var(--line-2);border-radius:14px;background:var(--paper);color:var(--ink);text-align:left;text-decoration:none;line-height:1.4}" +
      ".lp-steps a span{flex:1;min-width:0}.lp-steps b{display:block;overflow-wrap:anywhere}.lp-steps small{display:block;font-size:.82rem;color:var(--muted)}.lp-steps a.on{background:#4338CA;border-color:#4338CA;color:#fff}.lp-steps a.on small{color:#E0E0FF}.lp-steps em{font-style:normal;font-size:1.2rem}";
    document.head.appendChild(s);
  }
  function show(now) {
    var o = get(); hide();
    if (!o || o.x || busy(o) || (!now && (document.hidden || Date.now() - o.at < WAIT)) || Date.now() - o.at > KEEP || done(o)) return;
    css();
    box = document.createElement("div"); box.className = "lp"; box.setAttribute("data-noi18n", ""); box.setAttribute("role", "region"); box.setAttribute("aria-label", L("ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್", "Chapter test"));
    box.innerHTML = "<div><small>" + (many(o) ? L("ಒಂದು ಅಧ್ಯಾಯ ಓದಿ ಮುಗಿಯಿತೇ? ಈಗ ಅದರ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.", "Finished a chapter? Now take its test.") : L("ಓದಿ ಮುಗಿಯಿತೇ? ಈಗ ಇದರ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ.", "Finished reading? Now take its test.")) + "</small><b>" + D.esc(name(o)) + '</b></div><button type="button" class="x" aria-label="' + L("ಮುಚ್ಚಿ", "Close") + '">✕</button>' +
      '<a class="go" href="' + url(o) + '">' + (many(o) ? L("ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್ ಆಯ್ಕೆ ಮಾಡಿ", "Choose the chapter test") : /^\/series/.test(o.bk || "") ? L("ಟೆಸ್ಟ್ ಆಯ್ಕೆ ಮಾಡಿ", "Choose a test") : L("ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Take the test")) + "</a>";
    box.querySelector(".x").onclick = function () { var c = get(); if (c) { c.x = 1; D.put(K, c); } hide(); };
    box.querySelector(".go").onclick = function () { D.track("loop-3-test", "Study loop 3: opened the test after reading"); hide(); };
    document.body.appendChild(box);
    D.track("loop-2-offer", "Study loop 2: test offered after reading");
  }
  window.LOOP = {
    get: get, L: L, css: css, hide: hide, show: show,
    /* o = { ch: test id, t: "3. ಶೀರ್ಷಿಕೆ", te: "3. English title", en: 1 for the English edition } */
    read: function (o) { o.at = Date.now(); D.put(K, o); hide(); setTimeout(show, WAIT + 1000); D.track("loop-1-read", "Study loop 1: opened a chapter that has a test"); },
    /* computers read inside the page: put the test button under the preview too */
    preview: function () {
      var o = get(), f = document.querySelector("#modal.open .mf"); if (!o || !f) return;
      f.insertAdjacentHTML("beforeend", '<a class="btn btn-gold" data-noi18n href="' + url(o) + '">' + (many(o) ? L("ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್‌ಗಳು", "Chapter tests") : L("ಈ ಅಧ್ಯಾಯದ ಟೆಸ್ಟ್ ಬರೆಯಿರಿ", "Take this chapter's test")) + "</a>");
      f.lastChild.onclick = function () { D.track("loop-3-test", "Study loop 3: opened the test after reading"); };
      show(1);                                                    /* waits behind the preview until it is closed */
    },
    finished: function (ch) { var o = get(); if (o && (o.bk || +o.ch === +ch) && Date.now() - o.at < KEEP) D.track("loop-4-finish", "Study loop 4: finished the test of the chapter just read"); }
  };
  /* ---------- the library: which book or chapter was opened ---------- */
  function same(a, h) { try { return !!a && decodeURI(a) === decodeURI(h); } catch (e) { return a === h; } }
  function opened(h, slug) {                                      /* h = PDF address, or slug = library name of a full book */
    var hit = null;
    LIB.items.forEach(function (b) {
      if (hit) return;
      (b.chapters || []).forEach(function (c, i) { if (!hit && h && same(c.file, h)) hit = { b: b, c: c, i: i }; });
      if (!hit && (slug ? LIB.slugOf(b) === slug : same(b.file, h) || same(b.link, h))) hit = { b: b };
    });
    if (!hit) return;
    var b = hit.b, c = hit.c, id = function (x) { return +x.test || (+b.ch_offset || 0) + x.n; };
    if (c) {                                                      /* parts of several chapters (Land Reforms): only after the last one */
      if (b.no_tests || c.no_test || b.chapters.slice(hit.i + 1).some(function (x) { return id(x) === id(c); })) { D.put(K, {}); return hide(); }
      return LOOP.read({ ch: id(c), t: c.n + ". " + c.title, te: c.n + ". " + (c.title_en || c.title), en: /-english$/.test(LIB.slugOf(b)) ? 1 : 0 });
    }
    var u = (LOOP.tests && LOOP.tests(LIB.slugOf(b))) || (!b.no_tests && (b.tests || b.chapters) ? "/tests" + (b.tests || (+b.ch_offset ? "#in" : "")) : "");
    if (u) LOOP.read({ bk: u, t: b.title, te: b.title_en || b.title }); else { D.put(K, {}); hide(); }        /* a book without tests: nothing to offer */
  }
  document.addEventListener("click", function (e) {               /* capture: before the click can leave the page */
    if (!window.LIB || !LIB.items || !LIB.slugOf || !e.target.closest) return;
    try {
      var x = e.target.closest("#main [data-read],#main [data-prev],#main [data-dl]"); if (x) return opened("", x.dataset.read || x.dataset.prev || x.dataset.dl);
      x = e.target.closest("a[href]"); var h = x && x.getAttribute("href");
      if (h && /\.pdf($|[?#])/i.test(h) && !x.closest("#modal")) opened(h);
    } catch (er) {}
  }, true);
  window.addEventListener("focus", function () { show(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) show(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) show(); });       /* Back from the PDF, page kept by the browser */
  document.addEventListener("DOMContentLoaded", function () { show(); });               /* page opened: do not wait for the pictures */
  window.addEventListener("hashchange", function () { setTimeout(show, 60); });
})();
