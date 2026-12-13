/* Daksha 2.0 switch. Runs first in <head> and decides which interface this page shows.
   - "1" = the current site, untouched. No V2 file is downloaded.
   - "2" = adds <html class="v2"> and loads the V2 styles; DUI.page("<name>") then loads that page's V2 script.
   Since 2026-12-10 the live WEBSITE shows 2.0; the app stays on 1.0 until its own switch changes.
   LIVE_DEFAULT = website, LIVE_APP_DEFAULT = app. Going back = change it to "1" (with a new ?v= tag).
   ?ui=1 / ?ui=2 switches and remembers the choice on this device; ?uix=1 / ?uix=2 is for one page view only (review frames). */
(function () {
  var LIVE_DEFAULT = "2";      /* website visitors on dakshacivilsprep.com */
  var LIVE_APP_DEFAULT = "1";  /* the Android / installed app, which opens the same site: switched on its own */
  var d = document.documentElement, host = location.hostname, live = /(^|\.)dakshacivilsprep\.com$|^daksha-website\.pages\.dev$|^dakshacivilsprep\.netlify\.app$/.test(host);   /* with the two older production addresses */
  var me = (document.currentScript && document.currentScript.src) || "", tag = me.indexOf("?") > 0 ? me.slice(me.indexOf("?")) : "";
  var once = location.search.match(/[?&]uix=([12])/), keep = location.search.match(/[?&]ui=([12])/), v = !live ? "2" : d.classList.contains("app") ? LIVE_APP_DEFAULT : LIVE_DEFAULT;
  try {
    if (keep) localStorage.setItem("daksha-ui", keep[1]);
    v = localStorage.getItem("daksha-ui") || v;
  } catch (e) { if (keep) v = keep[1]; }
  if (once) v = once[1];

  var UI = window.DUI = { on: v === "2", live: live, preview: !live, framed: !!once, tag: tag };

  /* Language. Website: English unless the visitor picked Kannada (localStorage "daksha-lang", the header button).
     App: always English, as before (its own screens are English-only). ?lang=en / ?lang=kn also sets it.
     In English, i18n-en.js + i18n.js swap the interface words as the page is built (they are not loaded in Kannada). */
  var APPM = d.classList.contains("app"), lq = location.search.match(/[?&]lang=(en|kn)/), lg = "en";
  try { if (lq) localStorage.setItem("daksha-lang", lq[1]); lg = localStorage.getItem("daksha-lang") || "en"; } catch (e) { if (lq) lg = lq[1]; }
  UI.lang = APPM ? "en" : lg; UI.en = UI.lang === "en"; UI.site_en = UI.en && !APPM;
  UI.L = function (kn, en) { return UI.en ? en : kn; };
  UI.setLang = function (l) {
    try { localStorage.setItem("daksha-lang", l); localStorage.removeItem("daksha-map-lang"); } catch (e) {}
    location.href = location.pathname + location.hash; if (location.hash) location.reload();
  };
  if (UI.site_en) {
    d.setAttribute("lang", "en"); d.classList.add("lang-en");
    document.write('<script src="/assets/js/i18n-en.js' + tag + '"><\/script><script src="/assets/js/i18n.js' + tag + '"><\/script>');
  }
  try { if (UI.on) { if (!once) localStorage.setItem("daksha-ui-now", "2"); } else if (!once) localStorage.removeItem("daksha-ui-now"); } catch (e) {}     /* the offline page cannot load this file, so it reads this */
  UI.set = function (n) {
    try { localStorage.setItem("daksha-ui", n); } catch (e) {}
    location.href = location.pathname + location.hash; if (location.hash) location.reload();
  };
  UI.js = function (name) { document.write('<script src="/assets/js/v2/' + name + ".js" + tag + '"><\/script>'); };
  UI.css = function (name) { document.write('<link rel="stylesheet" href="/assets/css/v2/' + name + ".css" + tag + '">'); };
  /* shell() before layout.js, page() after the page's own scripts. Both do nothing in V1. */
  UI.shell = function () { if (UI.on) UI.js("shell"); };
  UI.page = function (name) { if (UI.on) UI.js(name); };
  UI.ready = function () { d.classList.remove("v2-wait"); };

  if (UI.on) {
    d.classList.add("v2");
    UI.css("tokens"); UI.css("v2");
    if (d.classList.contains("app") || !/^\/(index\.html|library\/|mind\/|revise\/|maps\/pro\/)?$/.test(location.pathname)) UI.css("pages");
    /* the phone's status bar follows the theme (app: light or dark) */
    var bar = function () { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", d.getAttribute("data-theme") === "dark" ? "#192135" : "#FFFFFF"); };
    bar(); if (window.MutationObserver) new MutationObserver(bar).observe(d, { attributes: true, attributeFilter: ["data-theme"] });
    setTimeout(UI.ready, 3000);                                                 /* never leave a page hidden if a script fails */
  }
  UI.wait = function () { if (UI.on) d.classList.add("v2-wait"); };             /* page is rebuilt by its V2 script: avoid a flash of V1 */

  /* preview only: a way back from V1 to V2 */
  if (!live && !UI.on && !once) document.addEventListener("DOMContentLoaded", function () {
    var b = document.createElement("button"); b.type = "button"; b.textContent = "Daksha 1.0 · Open 2.0 →";
    b.style.cssText = "position:fixed;right:12px;top:80px;z-index:95;border:0;border-radius:99px;padding:9px 15px;background:#4338CA;color:#fff;font:700 13px system-ui;box-shadow:0 8px 24px rgba(23,32,51,.25);cursor:pointer";
    b.onclick = function () { UI.set("2"); }; document.body.appendChild(b);
  });
})();
