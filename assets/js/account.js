/* Optional student account (Sign in with Google) + progress sync + exam-update notifications.
   Everything works without it; nothing here shows until the server reports the feature as switched on (/api/status).
   Sync: the device keeps working offline from localStorage (LEARN.KEYS). daksha-sync { rev, h } remembers the cloud
   revision and the device-data hash at the last sync:
     - cloud unchanged, device changed       → upload
     - cloud changed,   device unchanged     → take the cloud copy
     - both changed                          → merge (newer item wins, nothing is dropped), then upload            */
(function () {
  var L = window.LEARN, D = window.D;
  var ME = "daksha-acct", ST = "daksha-sync", GIS = "https://accounts.google.com/gsi/client";
  function esc(s) { return D && D.esc ? D.esc(s) : String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function me() { return L.get(ME, null); }
  function api(path, opt) {
    opt = opt || {};
    return fetch("/api/" + path, { method: opt.method || "GET", credentials: "same-origin", cache: "no-store",
      headers: opt.body ? { "Content-Type": "application/json" } : {}, body: opt.body ? JSON.stringify(opt.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { d._s = r.status; return d; }); });
  }
  /* /api/status changes only when the owner switches a feature on/off, so each phone asks at most once a day
     (keeps the free 100k requests/day Workers limit for real sync traffic). */
  var stP = null, STC = "daksha-st", STC_TTL = 864e5;
  function status() {
    if (stP) return stP;
    var c = L.get(STC, null);
    if (c && c.s && Date.now() - c.at < STC_TTL) return (stP = Promise.resolve(c.s));
    stP = api("status").then(function (s) {
      if (s._s !== 200) { stP = null; return {}; }
      delete s._s; L.put(STC, { at: Date.now(), s: s }); return s;
    }, function () { stP = null; return {}; });
    return stP;
  }

  /* ---------- progress sync ---------- */
  function collect() {
    var o = {};
    L.KEYS.forEach(function (k) { var v = localStorage.getItem(k); if (v != null) { try { o[k] = JSON.parse(v); } catch (e) {} } });
    return o;
  }
  function hash(o) { var s = JSON.stringify(o), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + s.length.toString(36); }
  function apply(data) {
    L.KEYS.forEach(function (k) { if (data && k in data) L.put(k, data[k]); else try { localStorage.removeItem(k); } catch (e) {} });
  }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
  function merge(a, b, key) {
    if (a === undefined) return b;
    if (b === undefined) return a;
    if (Array.isArray(a) && Array.isArray(b)) {
      var seen = {}, out = [];
      a.concat(b).forEach(function (x) { var s = JSON.stringify(x); if (!seen[s]) { seen[s] = 1; out.push(x); } });
      if (out.every(function (x) { return isObj(x) && typeof x.at === "number"; })) {
        out.sort(function (x, y) { return y.at - x.at; });
        if (key === "daksha-recent") {        // one entry per item, newest first
          var ids = {}; out = out.filter(function (x) { var i = x.k + "|" + x.id; if (ids[i]) return false; ids[i] = 1; return true; }).slice(0, 20);
        }
      }
      return out;
    }
    if (isObj(a) && isObj(b)) {
      if (typeof a.at === "number" && typeof b.at === "number") return a.at >= b.at ? a : b;          // qlog, bookmarks, last page
      if ("st" in a && "base" in a && "st" in b && "base" in b) {                                      // Smart Revision item
        var na = (a.miss || 0) + (a.ok || 0), nb = (b.miss || 0) + (b.ok || 0);
        return na !== nb ? (na > nb ? a : b) : (String(b.base) > String(a.base) ? b : a);
      }
      var o = {};
      Object.keys(a).concat(Object.keys(b)).forEach(function (k) { if (!(k in o)) o[k] = merge(a[k], b[k], key || k); });
      return o;
    }
    if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
    return a;
  }
  /* Request budget (free plan: 100k Workers requests/day for everyone):
       - nothing changed on this phone and synced < 30 min ago → no request at all
       - this phone changed and the cloud revision is known      → one PUT (a 409 brings the newer copy to merge)
       - otherwise (first sync, or 30 min passed: pick up other phones) → GET, plus a PUT only if needed
     force (Sync now, sign-in) always does the full GET.                                                     */
  var busy = null, PULL = 30 * 60e3;
  function sync(force) {
    if (!me()) return Promise.resolve(null);
    if (busy) return busy;
    var st = L.get(ST), changed = hash(collect()) !== st.h;
    if (!force && !changed && st.at && Date.now() - st.at < PULL) return Promise.resolve(null);
    var go = !force && changed && st.rev ? step({ rev: st.rev }, 0)          // push straight away, no GET
      : api("account/data").then(function (r) {
        if (r._s !== 200) return r;
        return step(r, 0);
      });
    busy = go.then(function (r) {
      if (r && r._s === 401) { signedOut(); return null; }
      return r && r._s ? null : r;
    }).catch(function () { return null; }).then(function (x) { busy = null; return x; });
    return busy;
  }
  function step(cloud, tries) {
    var st = L.get(ST), local = collect(), lh = hash(local), body;
    if (cloud.rev && cloud.rev === st.rev) {
      if (lh === st.h) return done(cloud.rev);
      body = local;
    } else if (!cloud.rev) {
      body = local;
    } else if (st.h && lh === st.h) {
      apply(cloud.data); return done(cloud.rev, true);
    } else {
      body = merge(local, cloud.data || {});
      apply(body); body = Object.assign(body, collect());      // as stored: LEARN.put moves old question ids
    }
    return api("account/data", { method: "PUT", body: { base: cloud.rev || 0, data: body } }).then(function (r) {
      if (r._s === 409 && tries < 2) return step(r, tries + 1);
      if (r._s !== 200) return r._s === 401 ? r : null;      // 401 → sync() signs this phone out
      return done(r.rev, body !== local);
    });
  }
  function done(rev, changed) {
    L.put(ST, { rev: rev, h: hash(collect()), at: Date.now() });
    if (changed) try { window.dispatchEvent(new Event("daksha-synced")); } catch (e) {}
    return { rev: rev, changed: !!changed };
  }
  function signedOut() { try { localStorage.removeItem(ME); localStorage.removeItem(ST); } catch (e) {} }

  /* ---------- Sign in with Google ---------- */
  var gisP = null;
  function loadGis() {
    if (!gisP) gisP = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = GIS; s.async = true; s.onload = ok; s.onerror = function () { gisP = null; no(); };
      document.head.appendChild(s);
    });
    return gisP;
  }
  function signInButton(el, cid, after) {
    return loadGis().then(function () {
      google.accounts.id.initialize({ client_id: cid, ux_mode: "popup", auto_select: false, cancel_on_tap_outside: true,
        callback: function (res) {
          el.innerHTML = '<span class="muted">…</span>';
          api("account/login", { method: "POST", body: { credential: res.credential } }).then(function (r) {
            if (r._s !== 200) { el.textContent = "Sign-in failed. Please try again."; return; }
            L.put(ME, { name: r.name || "", at: Date.now() });
            try { localStorage.removeItem(ST); } catch (e) {}
            if (D && D.track) D.track("signin-done", "Google ಸೈನ್ ಇನ್ ಆಯಿತು");
            return sync(true);
          }).then(after, after);
        } });
      google.accounts.id.renderButton(el, { theme: "outline", size: "large", shape: "pill", text: "signin_with", width: 260 });
    });
  }

  /* ---------- notifications (Web Push; the push itself carries no data) ---------- */
  function pushSupported() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function key(b64) { var s = b64.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var r = atob(s), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function pushState() {
    if (!pushSupported()) return Promise.resolve("unsupported");
    if (Notification.permission === "denied") return Promise.resolve("blocked");
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { return s ? "on" : "off"; });
  }
  function pushOn(vapid) {
    return Notification.requestPermission().then(function (p) {
      if (p !== "granted") throw new Error(p);
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(vapid) }); });
    }).then(function (s) { return api("push/subscribe", { method: "POST", body: { endpoint: s.endpoint } }); });
  }
  function pushOff() {
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) {
      if (!s) return;
      return api("push/subscribe", { method: "DELETE", body: { endpoint: s.endpoint } }).then(function () { return s.unsubscribe(); });
    });
  }

  /* ---------- profile cards (app.js passes its label helpers T = HTML, Tp = plain) ---------- */
  function render(el, T, Tp) {
    status().then(function (s) {
      if (!s.accounts && !s.push) { el.innerHTML = ""; return; }
      var html = "";
      if (s.accounts) {
        var m = me(), st = L.get(ST);
        html += m
          ? '<section class="acard acct"><b>' + T("ಸೈನ್ ಇನ್ ಆಗಿದೆ", "Signed in") + (m.name ? " · " + esc(m.name) : "") + "</b><p>" +
            T("ನಿಮ್ಮ ಪ್ರಗತಿ ನಿಮ್ಮ ಎಲ್ಲ ಫೋನ್‌ಗಳಲ್ಲಿ ಒಂದೇ ಆಗಿರುತ್ತದೆ.", "Your progress stays the same on all your phones.") +
            (st.at ? '<small class="muted"> ' + Tp("ಕೊನೆಯ ಸಿಂಕ್", "Last synced") + ": " + new Date(st.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) + "</small>" : "") +
            '</p><div class="abtns"><button type="button" class="btn btn-line btn-sm" data-a="sync">' + T("ಈಗ ಸಿಂಕ್ ಮಾಡಿ", "Sync now") + "</button>" +
            '<button type="button" class="btn btn-line btn-sm" data-a="out">' + T("ಸೈನ್ ಔಟ್", "Sign out") + "</button>" +
            '<button type="button" class="btn btn-line btn-sm danger" data-a="del">' + T("ಖಾತೆ ಅಳಿಸಿ", "Delete account") + "</button></div></section>"
          : '<section class="acard acct"><b>' + T("ಐಚ್ಛಿಕ: Google ಮೂಲಕ ಸೈನ್ ಇನ್", "Optional: sign in with Google") + "</b><p>" +
            T("ಫೋನ್ ಬದಲಾಯಿಸಿದರೂ ಟೆಸ್ಟ್ ಅಂಕ, ಪುನರಾವರ್ತನೆ ಮತ್ತು ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು ಸುರಕ್ಷಿತ. ಸೈನ್ ಇನ್ ಮಾಡದೆಯೂ ಎಲ್ಲವೂ ಉಚಿತವಾಗಿ ಬಳಸಬಹುದು.",
              "Keep your scores, revision plan and saved questions when you change phones. Everything stays free without signing in.") +
            '</p><div id="gbtn" class="gbtn"><span class="muted">…</span></div><small class="muted">' +
            T("ನಾವು ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಪ್ರಗತಿಯನ್ನು ಮಾತ್ರ ಉಳಿಸುತ್ತೇವೆ; ಇಮೇಲ್ ಅಲ್ಲ.", "We keep only your first name and progress, not your email.") + "</small></section>";
      }
      if (s.push && pushSupported()) {
        html += '<section class="acard acct"><b>' + T("ಹೊಸ ಅಧಿಸೂಚನೆಗಳ ಎಚ್ಚರಿಕೆ", "Exam-update alerts") + "</b><p>" +
          T("ಹೊಸ ಪರೀಕ್ಷಾ ಅಧಿಸೂಚನೆ ಅಥವಾ ಹೊಸ ಪುಸ್ತಕ ಬಂದಾಗ ಫೋನ್‌ಗೆ ಸೂಚನೆ. ಖಾತೆ ಬೇಡ.", "A phone alert when a new exam notice or book is out. No account needed.") +
          '</p><div class="abtns" id="pushb"><span class="muted">…</span></div></section>';
      }
      el.innerHTML = html;
      wire(el, s, T, Tp);
    });
  }
  function wire(el, s, T, Tp) {
    var again = function () { render(el, T, Tp); };
    var g = el.querySelector("#gbtn");
    if (g) signInButton(g, s.google_client_id, again).catch(function () { g.innerHTML = '<span class="muted">' + Tp("ಸಂಪರ್ಕ ಇಲ್ಲ", "Offline") + "</span>"; });
    el.querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.a; b.disabled = true;
        if (a === "sync") sync(true).then(again);
        if (a === "out") api("account/logout", { method: "POST" }).then(function () { signedOut(); again(); }, again);
        if (a === "del") {
          if (!confirm(Tp("ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಕ್ಲೌಡ್‌ನಲ್ಲಿರುವ ಪ್ರಗತಿ ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲಾಗುತ್ತದೆ (ಈ ಫೋನ್‌ನಲ್ಲಿರುವ ಡೇಟಾ ಉಳಿಯುತ್ತದೆ). ಮುಂದುವರಿಸಬೇಕೆ?",
            "Your account and the progress saved online will be deleted for good (data on this phone stays). Continue?"))) { b.disabled = false; return; }
          api("account", { method: "DELETE" }).then(function (r) { if (r._s === 200 || r._s === 401) signedOut(); again(); }, again);
        }
      };
    });
    var pb = el.querySelector("#pushb");
    if (pb) pushState().then(function (st) {
      if (st === "blocked") { pb.innerHTML = '<small class="muted">' + T("ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಈ ಆ್ಯಪ್‌ಗೆ ಅಧಿಸೂಚನೆಗಳನ್ನು ಅನುಮತಿಸಿ.", "Allow notifications for this app in your phone settings.") + "</small>"; return; }
      pb.innerHTML = '<button type="button" class="btn ' + (st === "on" ? "btn-line" : "btn-gold") + ' btn-sm">' + (st === "on" ? T("ಎಚ್ಚರಿಕೆ ನಿಲ್ಲಿಸಿ", "Turn off alerts") : T("ಎಚ್ಚರಿಕೆ ಆನ್ ಮಾಡಿ", "Turn on alerts")) + "</button>" +
        (st === "on" ? '<small class="muted ok">✓ ' + T("ಆನ್ ಆಗಿದೆ", "On") + "</small>" : "");
      pb.querySelector("button").onclick = function () { this.disabled = true; (st === "on" ? pushOff() : pushOn(s.vapid_public)).then(again, again); };
    });
  }

  /* ---------- home-screen sign-in prompt (app.js decides when; "Not now" hides it for 7 days) ---------- */
  var NUDGE = "daksha-sgn";
  function nudgeHidden() { var u = +localStorage.getItem(NUDGE) || 0; return u > Date.now(); }
  function nudge(el, T, Tp, answered) {
    if (me() || nudgeHidden()) { el.innerHTML = ""; return; }
    status().then(function (s) {
      if (!s.accounts || !s.google_client_id || me()) { el.innerHTML = ""; return; }
      el.innerHTML = '<section class="acard acct sgn"><button type="button" class="sgx" aria-label="' + esc(Tp("ಮುಚ್ಚಿ", "Close")) + '">×</button><b>' +
        (answered ? T("ನಿಮ್ಮ " + answered + " ಉತ್ತರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿಡಿ", "Keep your " + answered + " answers safe")
                  : T("ನಿಮ್ಮ ಪ್ರಗತಿಯನ್ನು ಉಳಿಸಿ", "Save your progress")) + "</b><p>" +
        T("Google ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿದರೆ ಟೆಸ್ಟ್ ಅಂಕ, ಪುನರಾವರ್ತನೆ ಮತ್ತು ಉಳಿಸಿದ ಪ್ರಶ್ನೆಗಳು ಫೋನ್ ಬದಲಾಯಿಸಿದರೂ ಅಥವಾ ಆ್ಯಪ್ ಅಳಿಸಿದರೂ ಕಳೆಯುವುದಿಲ್ಲ. ಒಂದೇ ಕ್ಲಿಕ್, ಸಂಪೂರ್ಣ ಉಚಿತ.",
          "Sign in with Google and your scores, revision plan and saved questions survive a new phone or a reinstall. One tap, completely free.") +
        '</p><div class="gbtn"><span class="muted">…</span></div><div class="abtns"><button type="button" class="btn btn-line btn-sm" data-n="later">' + esc(Tp("ಈಗ ಬೇಡ", "Not now")) +
        '</button><small class="muted">' + esc(Tp("ಹೆಸರು ಮತ್ತು ಪ್ರಗತಿ ಮಾತ್ರ ಉಳಿಸುತ್ತೇವೆ; ಇಮೇಲ್ ಅಲ್ಲ.", "We keep only your first name and progress, not your email.")) + "</small></div></section>";
      var later = function () { try { localStorage.setItem(NUDGE, String(Date.now() + 7 * 864e5)); } catch (e) {} el.innerHTML = ""; if (D && D.track) D.track("signin-later", "ಸೈನ್ ಇನ್ · ಈಗ ಬೇಡ"); };
      el.querySelector(".sgx").onclick = later;
      el.querySelector('[data-n="later"]').onclick = later;
      var g = el.querySelector(".gbtn");
      signInButton(g, s.google_client_id, function () {
        var m = me(); if (!m) return;            // failed: signInButton already shows the error in the card
        el.innerHTML = '<section class="acard acct sgn ok"><b>✓ ' + T("ಸೈನ್ ಇನ್ ಆಗಿದೆ", "Signed in") + (m.name ? " · " + esc(m.name) : "") + "</b><p>" +
          T("ನಿಮ್ಮ ಪ್ರಗತಿ ಈಗ ಸುರಕ್ಷಿತ. ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಸಿಂಕ್ ವಿವರಗಳಿವೆ.", "Your progress is now safe. Sync details are in Profile.") + "</p></section>";
      }).catch(function () { el.innerHTML = ""; });
    });
  }

  window.ACCT = { status: status, me: me, sync: sync, render: render, merge: merge, nudge: nudge, nudgeHidden: nudgeHidden };
  if (me()) {
    setTimeout(function () { sync(false); }, 2500);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sync(false); });
  }
})();
