/* Daksha Civils Prep service worker: makes the site an installable app and keeps visited pages usable offline.
   - Pages (HTML) and /data/*.json: network first, saved copy when offline.
   - JS / CSS / images / fonts: saved copy first, refreshed in the background (JS/CSS URLs carry ?v=TAG, so a new tag = a new file).
   - Chapter PDFs: network first; the last few opened PDFs stay readable offline.
   - /admin, /api and other sites (GoatCounter, GitHub Releases) are never touched.
   Bump VERSION only when this file's caching rules change. */
var VERSION = "v1";
// The PDF cache keeps this exact name forever (never tie it to VERSION): renaming it would delete students' offline PDFs.
var PAGES = "daksha-pages-" + VERSION, STATIC = "daksha-static-" + VERSION, PDFS = "daksha-pdf-v1";
var KEEP = [PAGES, STATIC, PDFS];
var OFFLINE = "/offline";
var PRECACHE = [OFFLINE, "/", "/app/", "/assets/img/logo.jpg", "/assets/img/app/icon-192.png", "/manifest.webmanifest"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(PAGES).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return fetch(u, { cache: "reload" }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return /^daksha-/.test(k) && KEEP.indexOf(k) < 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function trim(name, max) {
  return caches.open(name).then(function (c) {
    return c.keys().then(function (ks) { if (ks.length > max) return c.delete(ks[0]).then(function () { return trim(name, max); }); });
  });
}
function okToSave(r) { return r && r.ok && r.status === 200 && r.type === "basic"; }

function networkFirst(req, name, max, fallback) {
  return fetch(req).then(function (r) {
    if (okToSave(r)) { var copy = r.clone(); caches.open(name).then(function (c) { return c.put(req, copy); }).then(function () { if (max) trim(name, max); }); }
    return r;
  }).catch(function () {
    return caches.match(req, { cacheName: name }).then(function (hit) {
      return hit || caches.match(req, { cacheName: name, ignoreSearch: true }).then(function (h2) { return h2 || (fallback ? fallback() : Response.error()); });
    });
  });
}

function staleWhileRevalidate(req, name, max) {
  return caches.open(name).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) {
        // same-origin files, or Google Fonts (CORS font files; the CSS arrives opaque from a plain <link>)
        if (okToSave(r) || (r && ((r.type === "cors" && r.ok) || r.type === "opaque"))) { c.put(req, r.clone()).then(function () { trim(name, max); }); }
        return r;
      }).catch(function () { return hit; });
      return hit || net;
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);

  if (u.origin !== location.origin) {        // only Google Fonts from other sites
    if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") e.respondWith(staleWhileRevalidate(req, STATIC, 300));
    return;
  }
  var p = u.pathname;
  if (/^\/(admin|api)(\/|$)/.test(p) || p === "/sw.js") return;

  if (/\.pdf$/i.test(p)) {                   // before "navigate": in the app a PDF opens as a page navigation
    if (req.headers.has("range")) return;     // PDF viewer byte-range requests go straight to the network
    e.respondWith(networkFirst(req, PDFS, 12));
    return;
  }
  if (req.mode === "navigate") {
    e.respondWith(networkFirst(req, PAGES, 60, function () { return caches.match(OFFLINE, { cacheName: PAGES }); }));
    return;
  }
  if (/^\/data\//.test(p)) { e.respondWith(networkFirst(req, PAGES, 60)); return; }
  if (/\.(js|css|webp|png|jpe?g|svg|ico|woff2?|webmanifest|wasm)$/i.test(p)) { e.respondWith(staleWhileRevalidate(req, STATIC, 300)); return; }
});

/* Exam-update alerts: pushes carry no data, so the text is read from /api/push/latest (sent from /admin/push/). */
self.addEventListener("push", function (e) {
  e.waitUntil(fetch("/api/push/latest", { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (m) {
    return self.registration.showNotification(m.title || "Daksha Civils Prep", {
      body: m.body || "ಹೊಸ ಅಪ್‌ಡೇಟ್ ಬಂದಿದೆ · New update", icon: "/assets/img/app/icon-192.png", lang: "kn",
      tag: "daksha-" + (m.id || "new"), data: { url: m.url || "/app/" }
    });
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var u = new URL((e.notification.data && e.notification.data.url) || "/app/", location.origin);
  if (u.origin !== location.origin) u = new URL("/app/", location.origin);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf(location.origin) === 0 && "navigate" in cs[i]) return cs[i].focus().then(function (c) { return c.navigate(u.href); });
    return self.clients.openWindow(u.href);
  }));
});

/* The page sends the files it already loaded before this worker took control, so the first visit works offline too. */
self.addEventListener("message", function (e) {
  var d = e.data || {};
  if (d.type !== "cache-urls" || !Array.isArray(d.urls)) return;
  e.waitUntil(Promise.all(d.urls.slice(0, 80).map(function (s) {
    try { var u = new URL(s, location.origin); } catch (x) { return; }
    var p = u.pathname, name;
    if (u.origin === location.origin) {
      if (/^\/(admin|api)(\/|$)/.test(p) || /\.pdf$/i.test(p)) return;
      name = /\.(js|css|webp|png|jpe?g|svg|ico|woff2?|webmanifest)$/i.test(p) ? STATIC : PAGES;
    } else if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") name = STATIC;
    else return;
    return caches.open(name).then(function (c) {
      return c.match(u.href).then(function (hit) {
        if (hit) return;
        return fetch(u.href, u.origin === location.origin ? {} : { mode: "cors" }).then(function (r) { if (r.ok) return c.put(u.href, r); });
      });
    }).catch(function () {});
  })));
});
