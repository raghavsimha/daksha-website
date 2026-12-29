/* Daksha Print Edition store: /store/ (list, #b/<id> book page, #cart checkout) and /order/ (tracking, receipt).
   Cart: localStorage daksha-cart [{id, qty}]. Orders placed on this device: localStorage daksha-orders [{code, k, t, amount}].
   Language: the site's own setting (localStorage daksha-lang = kn | en); Kannada text comes from the *_kn fields of /data/store.json.
   Prices shown here come from /data/store.json; the server charges from the same file, never from the browser. */
(function () {
  "use strict";
  var PAGE = document.body.getAttribute("data-page");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $("#app");
  var CAT = null, PAY = { pay: "off" }, BOOKS = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var rs = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var track = function (name) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {} };

  /* ---------- language ---------- */
  var KN = (function () { try { return localStorage.getItem("daksha-lang") === "kn"; } catch (e) { return false; } })();
  var L = function (kn, en) { return KN ? kn : en; };
  var T = function (o, f) { return (KN && o[f + "_kn"]) || o[f]; };
  var tag = function (t) { return (KN && CAT.tags && CAT.tags[t]) || t; };
  var days = function () { var d = CAT.ship_days || [7, 10]; return L(d[0] + "–" + d[1] + " ದಿನಗಳಲ್ಲಿ", "in " + d[0] + "–" + d[1] + " days"); };
  var shipLine = function () { return L("ಭಾರತದ ಎಲ್ಲೆಡೆ " + days() + " ತಲುಪಿಸುತ್ತೇವೆ.", "Delivered " + days() + " anywhere in India."); };
  function shell() {
    document.documentElement.lang = KN ? "kn" : "en";
    if (KN) document.querySelectorAll("[data-kn]").forEach(function (e) { e.textContent = e.getAttribute("data-kn"); });
    var b = $("#lang");
    if (b) { b.textContent = KN ? "EN" : "ಕನ್ನಡ"; b.setAttribute("aria-label", KN ? "Switch to English" : "ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ"); b.onclick = function () { try { localStorage.setItem("daksha-lang", KN ? "en" : "kn"); } catch (e) {} location.reload(); }; }
    /* WhatsApp ordering on: the footer safety line must name that number instead of "we never take money on WhatsApp" */
    var ow = CAT && CAT.order_whatsapp, sf = document.querySelector(".s-ftr .safe"), pay = sf && sf.nextElementSibling;
    if (ow && sf) {
      var num = "+" + ow.slice(0, 2) + " " + ow.slice(2, 7) + " " + ow.slice(7);
      sf.textContent = L("🛡 ಆರ್ಡರ್ ಮತ್ತು ಪಾವತಿ ವಿವರಗಳು ಈ ಪುಟದಲ್ಲಿರುವ WhatsApp ಸಂಖ್ಯೆಯಿಂದ (" + num + ") ಮಾತ್ರ ಬರುತ್ತವೆ. ಬೇರೆ ಯಾವುದೇ ಸಂಖ್ಯೆಯಿಂದ ಹಣ ಕೇಳಿದರೆ ಪಾವತಿಸಬೇಡಿ.",
        "🛡 Orders and payment details come only from the WhatsApp number on this page, " + num + ". Do not pay anyone who asks from any other number.");
      if (pay) pay.textContent = L("ದಕ್ಷ ಸಿವಿಲ್ಸ್ ಪ್ರೆಪ್ · ಮುದ್ರಿತ ಆವೃತ್ತಿ.", "Daksha Civils Prep · Print Edition.");
    }
    var h = $("#help"), wa = CAT && CAT.support_whatsapp;
    if (h && wa) { h.href = "https://wa.me/" + encodeURIComponent(wa) + "?text=" + encodeURIComponent(L("ನಮಸ್ಕಾರ, ದಕ್ಷ ಮುದ್ರಿತ ಪುಸ್ತಕಗಳ ಬಗ್ಗೆ ಒಂದು ಪ್ರಶ್ನೆ ಇದೆ.", "Hello, I have a question about the Daksha Print Edition.")); }
  }

  /* ---------- storage ---------- */
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var cart = function () { return load("daksha-cart", []).filter(function (l) { return item(l.id) && buyable(item(l.id)); }); };
  function setCart(c) { save("daksha-cart", c); badge(); }
  function addToCart(id, quiet) {
    var c = load("daksha-cart", []), l = c.filter(function (x) { return x.id === id; })[0];
    if (l) l.qty = Math.min(10, l.qty + 1); else c.push({ id: id, qty: 1 });
    setCart(c); if (!quiet) toast(L("ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ", "Added to cart"), "#cart", L("ಕಾರ್ಟ್ ನೋಡಿ", "View cart")); track("store-add-" + id);
  }
  function inCart(id) { return load("daksha-cart", []).some(function (x) { return x.id === id; }); }
  function badge() {
    var n = cart().reduce(function (s, l) { return s + l.qty; }, 0), b = $("#cartn");
    if (b) b.textContent = n ? n : "";
  }

  /* ---------- catalogue ---------- */
  function item(id) { return CAT && (CAT.items || []).filter(function (i) { return i.id === id && i.status !== "hidden"; })[0]; }
  function open() { return CAT && (CAT.open || PAY.pay === "demo"); }
  function priced(i) { return !!(CAT && CAT.show_prices !== false && i && i.price > 0 && i.status !== "soon"); }   /* a coming-soon book never shows a price */
  function buyable(i) { return i && open() && i.status === "available" && priced(i); }
  var SOONP = function () { return L("ಬೆಲೆ ಶೀಘ್ರದಲ್ಲೇ ಪ್ರಕಟ", "Price announced soon"); };
  /* WhatsApp ordering: while online payment is off, a book with order:"whatsapp" is ordered by a pre-filled WhatsApp message */
  function waBook(i) { return !!(i && CAT.order_whatsapp && i.order === "whatsapp" && i.status === "available" && priced(i)); }
  function waLink(i) {
    var t = L("ನಮಸ್ಕಾರ, ನನಗೆ '" + (i.short_kn || i.title_kn || i.title) + "' ಪುಸ್ತಕ (" + rs(i.price) + ") ಬೇಕು.\nಹೆಸರು:\nಪೂರ್ಣ ವಿಳಾಸ:\nಪಿನ್ ಕೋಡ್:\nಫೋನ್ ಸಂಖ್ಯೆ:\nಪ್ರತಿಗಳ ಸಂಖ್ಯೆ: 1",
      "Hello, I want the book '" + (i.short || i.title) + "' (" + rs(i.price) + ").\nName:\nFull address:\nPIN code:\nPhone:\nCopies: 1");
    return "https://wa.me/" + encodeURIComponent(CAT.order_whatsapp) + "?text=" + encodeURIComponent(t);
  }
  var WA_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
  function waBtn(i, cls) {
    return '<a class="wabtn ' + (cls || "") + '" href="' + waLink(i) + '" target="_blank" rel="noopener" data-wa="' + esc(i.id) + '">' + WA_ICON + L("WhatsApp ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿ", "Order on WhatsApp") + " · " + rs(i.price) + "</a>";
  }
  function waSteps() {
    return '<ol class="wasteps"><li>' + L("ಮೇಲಿನ ಬಟನ್ ಒತ್ತಿ. ಸಂದೇಶ ಸಿದ್ಧವಾಗಿರುತ್ತದೆ; ನಿಮ್ಮ ಹೆಸರು, ವಿಳಾಸ ಮತ್ತು ಪಿನ್ ಕೋಡ್ ಬರೆದು ಕಳುಹಿಸಿ.", "Tap the button. The message is ready; add your name, address and PIN code and send it.") + "</li><li>" +
      L("ಅದೇ WhatsApp ಸಂಖ್ಯೆಯಿಂದ ನಿಮಗೆ UPI ಪಾವತಿ ವಿವರ ಬರುತ್ತದೆ.", "You get the UPI payment details from the same WhatsApp number.") + "</li><li>" +
      L("ಪಾವತಿಯಾದ ಮೇಲೆ ಪುಸ್ತಕ " + days() + " ನಿಮ್ಮ ಮನೆಗೆ ತಲುಪುತ್ತದೆ.", "After payment the book reaches your home " + days() + ".") + "</li></ol>";
  }
  function pct(i) { return i.mrp > i.price ? Math.round(100 * (i.mrp - i.price) / i.mrp) : 0; }
  function cover(i, cls) {
    if (i.includes && i.cover2) return '<span class="pc two ' + (cls || "") + '">' + cv(i.cover) + cv(i.cover2) + "</span>";
    return cv(i.cover, cls, i.external);
  }
  function cv(src, cls, plain) { return '<span class="pc ' + (cls || "") + '"><img src="' + esc(src) + '" alt="" loading="lazy">' + (plain ? "" : "<span>Print · 2027</span>") + "</span>"; }
  function statusBadge(i) { return i.status === "soon" ? '<span class="badge soon">' + L("ಶೀಘ್ರದಲ್ಲೇ", "Coming soon") + "</span>" : ""; }

  /* ---------- toast ---------- */
  var tt;
  function toast(text, href, link) {
    var t = $("#toast");
    t.innerHTML = esc(text) + (href ? ' <a href="' + href + '">' + esc(link) + "</a>" : "");
    t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  /* ---------- delivery estimate by PIN code (India Post directory via /api/store/pin) ---------- */
  function etaRange() {
    var d = CAT.ship_days || [7, 10], f = function (n) { var x = new Date(Date.now() + n * 864e5); return x.toLocaleDateString(KN ? "kn-IN" : "en-IN", { day: "numeric", month: "short" }); };
    return f(d[0]) + " – " + f(d[1]);
  }
  function pinLookup(pin) {
    return fetch("/api/store/pin?pin=" + encodeURIComponent(pin)).then(function (r) { return r.json(); }).catch(function () { return { ok: /^[1-9]\d{5}$/.test(pin), state: "" }; });
  }
  function pinText(p) {
    if (!p || p.error || !p.ok) return '<span class="no">' + L("ಈ ಪಿನ್ ಕೋಡ್ ಸಿಗಲಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪರಿಶೀಲಿಸಿ.", "We could not find this PIN code. Please check it.") + "</span>";
    var same = function (a, b) { return a && b && a.slice(0, 5).toLowerCase() === b.slice(0, 5).toLowerCase(); };
    var where = [same(p.place, p.district) ? "" : p.place, p.district, p.state].filter(function (x, n, a) { return x && a.indexOf(x) === n; }).join(", ");
    return '<span class="yes">✓ ' + (where ? esc(where) + " · " : "") + L(etaRange() + " ರೊಳಗೆ ತಲುಪುತ್ತದೆ", "arrives by " + etaRange()) + " · " + (CAT.delivery ? L("ವಿತರಣೆ ", "delivery ") + rs(CAT.delivery) : L("ಉಚಿತ ವಿತರಣೆ", "free delivery")) + "</span>";
  }

  /* ================= /store/ (v3: a real bookstore for 50+ books) =================
     Home: compact offer banner (CAT.feature = id or [ids]), trust strip, search + subject chips + sort,
     "On sale" grid and "Coming soon" grid. Cards carry their own Add to cart / Buy now buttons.
     Book page (#b/<id>): cover gallery | details | sticky buy box, then more books from the same subject. */
  var filter = "All", query = "", sortBy = "pop";
  var delivTxt = function () { return CAT.delivery ? L("ವಿತರಣೆ ", "Delivery ") + rs(CAT.delivery) : L("ಉಚಿತ ವಿತರಣೆ", "Free delivery"); };
  function byLine(i) { return T(i, "by") || ""; }
  function listed() { return CAT.items.filter(function (i) { return i.status !== "hidden"; }); }
  function featured() {
    var f = CAT.feature; f = Array.isArray(f) ? f : f ? [f] : [];
    return f.map(item).filter(function (i) { return i && i.status !== "hidden"; });
  }
  function match(i) {
    if (filter !== "All" && i.tag !== filter) return false;
    if (!query) return true;
    var q = query.toLowerCase();
    return [i.title, i.title_kn, i.short, i.short_kn, i.by, i.by_kn, i.tag, tag(i.tag), i.about].some(function (s) { return s && String(s).toLowerCase().indexOf(q) >= 0; });
  }
  function sorted(a) {
    var r = a.slice();
    if (sortBy === "low") r.sort(function (x, y) { return (priced(x) ? x.price : 1e9) - (priced(y) ? y.price : 1e9); });
    if (sortBy === "high") r.sort(function (x, y) { return (priced(y) ? y.price : -1) - (priced(x) ? x.price : -1); });
    if (sortBy === "off") r.sort(function (x, y) { return pct(y) - pct(x); });
    return r;
  }
  function priceBlock(i, big) {
    if (!priced(i)) return '<span class="psoon">' + (i.status === "soon" ? L("ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ", "Coming soon") : SOONP()) + "</span>";
    var off = pct(i);
    return '<span class="price">' + rs(i.price) + "</span>" + (i.mrp > i.price ? '<span class="mrp">' + rs(i.mrp) + "</span>" : "") +
      (off ? '<span class="offp">' + off + "% " + L("ರಿಯಾಯಿತಿ", "off") + "</span>" : "") +
      (big && i.mrp > i.price ? '<span class="save">' + L(rs(i.mrp - i.price) + " ಉಳಿತಾಯ", "You save " + rs(i.mrp - i.price)) + "</span>" : "");
  }
  function buyBtns(i, small) {
    var c = small ? " sm" : "";
    if (waBook(i)) return waBtn(i, "wide" + c);
    if (buyable(i)) return '<div class="bbtns' + c + '"><button type="button" class="obtn' + (inCart(i.id) ? " in" : "") + '" data-add="' + esc(i.id) + '">' +
      (inCart(i.id) ? L("✓ ಕಾರ್ಟ್‌ನಲ್ಲಿದೆ", "✓ In cart") : L("ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ", "Add to cart")) + '</button><button type="button" class="gbtn" data-buy="' + esc(i.id) + '">' + L("ಈಗಲೇ ಖರೀದಿಸಿ", "Buy now") + "</button></div>";
    var pages = looks(i);
    return '<div class="bbtns' + c + '"><button type="button" class="gbtn" disabled>' + (i.status === "soon" || open() ? L("ಶೀಘ್ರದಲ್ಲೇ", "Coming soon") : L("ಆರ್ಡರ್‌ಗಳು ಶೀಘ್ರದಲ್ಲೇ", "Orders open soon")) + "</button>" +
      (pages.length ? '<button type="button" class="obtn" data-look="0" data-book="' + esc(i.id) + '">' + L("ಒಳಗೆ ನೋಡಿ", "Look inside") + "</button>" : "") + "</div>";
  }
  /* "I'm interested" on a coming-soon book (interest:true in store.json): one anonymous vote per device to /api/vote, poll want-<id>
     (the poll must be listed in functions/api/vote.js). Totals: /admin/votes/. Kept here: daksha-want = { id: random device id, b: { <book id>: 1 } }.
     It disappears by itself when the book goes on sale. */
  function wants(i) { return !!(i && i.interest && i.status === "soon"); }
  function wantBtn(i) {
    var done = (load("daksha-want", {}).b || {})[i.id];
    return '<button type="button" class="gbtn want' + (done ? " done" : "") + '" data-want="' + esc(i.id) + '" aria-pressed="' + !!done + '">' + (done ? L("✓ ನಿಮ್ಮ ಆಸಕ್ತಿ ದಾಖಲಾಗಿದೆ", "✓ Interest noted") : L("ನನಗೆ ಈ ಪುಸ್ತಕ ಬೇಕು", "I'm interested")) + "</button>";
  }
  function wantNote(i) {
    return (load("daksha-want", {}).b || {})[i.id] ? L("ಧನ್ಯವಾದ! ಪುಸ್ತಕ ಬಂದ ತಕ್ಷಣ ಟೆಲಿಗ್ರಾಂನಲ್ಲಿ ತಿಳಿಸುತ್ತೇವೆ.", "Thank you! We will announce the book on Telegram as soon as it is out.") +
      ' <a href="https://t.me/dakshacivilsprep" target="_blank" rel="noopener">' + L("ಟೆಲಿಗ್ರಾಂ ಸೇರಿ", "Join Telegram") + "</a>" :
      L("ಈ ಪುಸ್ತಕ ಬೇಕಿದ್ದರೆ ಬಟನ್ ಒತ್ತಿ. ಹೆಸರು, ಫೋನ್ ಸಂಖ್ಯೆ ಬೇಡ. ಹಣ ಪಾವತಿಸಬೇಕಿಲ್ಲ.", "Tap the button if you want this book. No name, phone number or payment needed.");
  }
  var wantBusy = false;
  function sendWant(id) {
    var v = load("daksha-want", {}), i = item(id); v.b = v.b || {};
    if (wantBusy || !wants(i) || v.b[id]) return;
    if (!v.id) { var a = new Uint8Array(12), s = ""; crypto.getRandomValues(a); for (var k = 0; k < a.length; k++) s += ("0" + a[k].toString(16)).slice(-2); v.id = s; save("daksha-want", v); }   /* kept if sending fails, so a retry is the same device */
    wantBusy = true;
    fetch("/api/vote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ poll: "want-" + id, choice: "yes", voter: v.id }) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        v.b[id] = 1; save("daksha-want", v); track("store-want-" + id);
        document.querySelectorAll('[data-want="' + id + '"]').forEach(function (b) { b.outerHTML = wantBtn(i); });
        var n = $("#want-n"); if (n) n.innerHTML = wantNote(i);
        toast(L("ಧನ್ಯವಾದ! ನಿಮ್ಮ ಆಸಕ್ತಿ ದಾಖಲಾಗಿದೆ.", "Thank you! Your interest is noted."));
      })
      .catch(function () { toast(L("ದಾಖಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಒತ್ತಿ.", "Not saved. Check your internet and tap again.")); })
      .then(function () { wantBusy = false; });
  }
  function card(i) {
    var off = pct(i), soon = i.status === "soon";
    return '<article class="bc"><a class="bc-c" href="#b/' + esc(i.id) + '" aria-label="' + esc(T(i, "title")) + '">' + cover(i) +
      (soon ? '<span class="rib soon">' + L("ಶೀಘ್ರದಲ್ಲೇ", "Coming soon") + "</span>" : off && priced(i) ? '<span class="rib">' + off + "% " + L("ರಿಯಾಯಿತಿ", "OFF") + "</span>" : "") +
      (looks(i).length ? '<span class="lk-tag">📖 ' + L("ಒಳಗೆ ನೋಡಿ", "Look inside") + "</span>" : "") + "</a>" +
      '<div class="bc-b"><div class="tag">' + esc(tag(i.tag)) + '</div><h3><a href="#b/' + esc(i.id) + '">' + esc(T(i, "short") || T(i, "title")) + "</a></h3>" +
      (byLine(i) ? '<p class="by">' + esc(byLine(i)) + "</p>" : "") +
      '<div class="pr">' + priceBlock(i) + "</div>" +
      (priced(i) ? '<p class="dl">🚚 ' + delivTxt() + " · " + days() + "</p>" : '<p class="dl">' + esc(T(i, "edition") || "") + "</p>") +
      buyBtns(i, true) + "</div></article>";
  }
  function grid(list) { return list.length ? '<div class="grid bg">' + list.map(card).join("") + "</div>" : ""; }
  function renderShelves() {
    var box = $("#shelves"); if (!box) return;
    var all = listed().filter(match), on = sorted(all.filter(function (i) { return i.status === "available"; })), soon = sorted(all.filter(function (i) { return i.status === "soon"; }));
    var filtering = filter !== "All" || query;
    /* Daksha's own books get their own line; daksha:true marks one that has no free PDF (external) */
    var own = function (i) { return !!i.daksha || !i.external; }, ours = on.filter(own), others = on.filter(function (i) { return !own(i); });
    var shelf = function (name, list) { return list.length ? '<div class="sh-h"><h2>' + name + "</h2><span>" + list.length + " " + L("ಪುಸ್ತಕ", list.length === 1 ? "book" : "books") + "</span></div>" + grid(list) : ""; };
    box.innerHTML = (all.length ? "" : '<div class="empty"><p>' + L("ಈ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವ ಪುಸ್ತಕವೂ ಸಿಗಲಿಲ್ಲ.", "No book matches this search.") + "</p></div>") +
      (filtering ? shelf(L("ಫಲಿತಾಂಶ", "Results"), on) :
        !ours.length || !others.length ? shelf(L("ಮಾರಾಟದಲ್ಲಿರುವ ಪುಸ್ತಕಗಳು", "Books on sale"), on) :
        shelf(L("ಮಾರಾಟದಲ್ಲಿರುವ ದಕ್ಷ ಪುಸ್ತಕಗಳು", "Daksha books on sale"), ours) + shelf(L("ಮಾರಾಟದಲ್ಲಿರುವ ಇತರ ಪುಸ್ತಕಗಳು", "Other books on sale"), others)) +
      (filtering || !soon.some(own) || soon.every(own) ? shelf(L("ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿವೆ", "Coming soon"), soon) :
        shelf(L("ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿರುವ ದಕ್ಷ ಪುಸ್ತಕಗಳು", "Daksha books coming soon"), soon.filter(own)) +
        shelf(L("ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿರುವ ಇತರ ಪುಸ್ತಕಗಳು", "Other books coming soon"), soon.filter(function (i) { return !own(i); })));
    badge();
  }
  function promo(list) {
    if (!list.length) return "";
    return '<section class="promo" aria-label="' + L("ವಿಶೇಷ ಕೊಡುಗೆ", "Offers") + '"><div class="promo-t" id="promo-t">' + list.map(function (i) {
      return '<div class="promo-s"><div class="promo-x"><div class="eyebrow">' + (i.status === "soon" ? L("ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ", "Coming soon") : L("ಹೊಸ ಪುಸ್ತಕ", "New book")) + " · " + esc(T(i, "edition") || CAT.edition) + "</div>" +
        "<h2>" + esc(T(i, "short") || T(i, "title")) + "</h2>" +
        '<p class="sub">' + esc(T(i, "title").replace(/^[^–]*–\s*/, "")) + "</p>" +
        (T(i, "claim") ? '<p class="claim">' + ((i.claim || "").match(/\d+\+?/) ? "<b>" + esc(i.claim.match(/\d+\+?/)[0]) + "</b>" : "") + "<span>" + esc(T(i, "claim")) + "</span></p>" : "") +
        '<div class="pr">' + priceBlock(i) + "</div>" +
        '<div class="promo-b">' + (buyable(i) ? '<button type="button" class="gbtn" data-buy="' + esc(i.id) + '">' + L("ಈಗಲೇ ಖರೀದಿಸಿ", "Buy now") + " · " + rs(i.price) + "</button>" : waBook(i) ? waBtn(i) : "") +
        '<a class="obtn" href="#b/' + esc(i.id) + '">' + L("ವಿವರ ನೋಡಿ", "View details") + "</a></div></div>" +
        '<a class="promo-i" href="#b/' + esc(i.id) + '"><img src="' + esc(i.hero || i.cover) + '" alt="' + esc(T(i, "title")) + '"></a></div>';
    }).join("") + "</div>" + (list.length > 1 ? '<div class="dots">' + list.map(function (x, k) { return '<button type="button" data-dot="' + k + '" aria-label="' + (k + 1) + '"></button>'; }).join("") + "</div>" : "") + "</section>";
  }
  function viewList() {
    document.title = L("ದಕ್ಷ ಮುದ್ರಿತ ಪುಸ್ತಕಗಳು – ಮನೆಗೇ ತಲುಪಿಸುತ್ತೇವೆ", "Daksha Print Edition – printed books delivered home");
    var items = listed(), n = CAT.note, lib = '<a href="/library/">' + L("ಗ್ರಂಥಾಲಯದಲ್ಲಿ", "Library") + "</a>";
    var tags = ["All"]; items.forEach(function (i) { if (tags.indexOf(i.tag) < 0) tags.push(i.tag); });
    var cnt = function (t) { return items.filter(function (i) { return t === "All" || i.tag === t; }).length; };
    var daksha = items.some(function (i) { return !i.external; });
    app.innerHTML = '<div class="wrap">' + promo(featured()) +
      '<ul class="trust"><li><b>🚚 ' + delivTxt() + "</b><span>" + L("ಭಾರತದ ಎಲ್ಲೆಡೆ", "Anywhere in India") + "</span></li>" +
      "<li><b>📦 " + L((CAT.ship_days || [7, 10]).join("–") + " ದಿನಗಳಲ್ಲಿ", (CAT.ship_days || [7, 10]).join("–") + " days") + "</b><span>" + L("ಮನೆ ಬಾಗಿಲಿಗೆ", "To your door") + "</span></li>" +
      "<li><b>🔒 " + L("ಸುರಕ್ಷಿತ ಪಾವತಿ", "Secure payment") + "</b><span>UPI · " + L("ಕಾರ್ಡ್", "cards") + "</span></li>" +
      "<li><b>📍 " + L("ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್", "Order tracking") + "</b><span>" + L("ಪ್ರತಿ ಹಂತದ ಮಾಹಿತಿ", "Every step on WhatsApp") + "</span></li></ul>" +
      (open() ? "" : '<div class="closed">' + L("<b>ಆರ್ಡರ್‌ಗಳು ಶೀಘ್ರದಲ್ಲೇ ಆರಂಭ.</b>", "<b>Orders open soon.</b>") + "</div>") +
      '<div class="tools"><label class="srch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="q" type="search" placeholder="' + L("ಪುಸ್ತಕ, ಪರೀಕ್ಷೆ ಅಥವಾ ಲೇಖಕರ ಹೆಸರು ಹುಡುಕಿ", "Search books, exams or authors") + '" value="' + esc(query) + '" aria-label="' + L("ಹುಡುಕಿ", "Search") + '"></label>' +
      '<select id="sort" aria-label="' + L("ಕ್ರಮ", "Sort") + '">' + [["pop", L("ಜನಪ್ರಿಯ", "Popular")], ["low", L("ಬೆಲೆ: ಕಡಿಮೆಯಿಂದ", "Price: low to high")], ["high", L("ಬೆಲೆ: ಹೆಚ್ಚಿನಿಂದ", "Price: high to low")], ["off", L("ಹೆಚ್ಚು ರಿಯಾಯಿತಿ", "Biggest discount")]].map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === sortBy ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>" +
      (tags.length > 2 ? '<div class="chips" role="group" aria-label="' + L("ವಿಷಯ", "Subject") + '">' + tags.map(function (t) {
        return '<button type="button" data-tag="' + esc(t) + '" aria-pressed="' + (t === filter) + '">' + esc(t === "All" ? L("ಎಲ್ಲಾ", "All") : tag(t)) + " <small>" + cnt(t) + "</small></button>";
      }).join("") + "</div>" : "") +
      '<div id="shelves"></div>' +
      (n && daksha ? '<figure class="note"><img src="' + esc(n.photo) + '" alt="" loading="lazy" width="64" height="64"><div><div class="eyebrow">' + L("ಮುದ್ರಿತ ಆವೃತ್ತಿ ಏಕೆ?", "Why a print edition?") + "</div>" +
        "<blockquote>" + esc(KN ? n.kn : n.en) + "</blockquote><figcaption>— " + esc(KN ? n.by_kn : n.by_en) + "</figcaption></div></figure>" : "") +
      "</div>";
    renderShelves();
    var qi = $("#q"); qi.oninput = function () { query = qi.value.trim(); renderShelves(); };
    $("#sort").onchange = function () { sortBy = this.value; renderShelves(); };
    promoRun();
  }
  var promoTimer;
  function promoRun() {
    clearInterval(promoTimer);
    var t = $("#promo-t"); if (!t || t.children.length < 2) return;
    var k = 0, dots = document.querySelectorAll("[data-dot]");
    var go = function (n) { k = (n + t.children.length) % t.children.length; t.scrollTo({ left: t.clientWidth * k, behavior: "smooth" }); dots.forEach(function (d, j) { d.classList.toggle("on", j === k); }); };
    dots.forEach(function (d) { d.onclick = function () { go(+d.getAttribute("data-dot")); }; });
    go(0); promoTimer = setInterval(function () { if (document.hidden || !$("#promo-t")) return clearInterval(promoTimer); go(k + 1); }, 6000);
  }

  function looks(i) {
    var n = i.look || 0, a = [];
    for (var k = 1; k <= n; k++) a.push("/assets/store/look/" + i.id + "/" + k + ".webp");
    return a;
  }
  /* free sample PDF of a printed book: item fields sample (path) and sample_pages in store.json */
  function sampleBtn(i) {
    return i.sample ? '<a class="obtn smp" href="' + esc(i.sample) + '" target="_blank" rel="noopener" data-smp="' + esc(i.id) + '">📄 ' + L("ಉಚಿತ ಮಾದರಿ PDF", "Free sample PDF") + (i.sample_pages ? " · " + L(i.sample_pages + " ಪುಟಗಳು", i.sample_pages + " pages") : "") + "</a>" : "";
  }
  function contents(i) {
    if (!BOOKS) return "";
    var ids = i.includes ? i.includes.map(function (x) { return (item(x) || {}).pdf; }) : [i.pdf];
    return ids.map(function (slug) {
      var b = BOOKS.filter(function (x) { return x.slug === slug; })[0];
      if (!b || !b.chapters) return "";
      var ch = b.chapters.filter(function (c) { return c.n; });
      return '<details class="toc"><summary>' + (i.includes ? esc(KN ? b.category || b.title : (b.title_en || b.title).replace(/\s*\(Full Book\)/, "")) + " · " : "") +
        L("ಎಲ್ಲ " + ch.length + " ಅಧ್ಯಾಯಗಳು", "All " + ch.length + " chapters") + "</summary><ol>" +
        ch.map(function (c) { return "<li>" + esc(KN ? c.title : c.title_en || c.title) + "</li>"; }).join("") + "</ol></details>";
    }).join("");
  }
  function buyBox(i) {
    var soon = i.status === "soon";
    return '<aside class="buybox"><div class="pr">' + priceBlock(i, true) + "</div>" +
      (priced(i) ? '<p class="bx-l">🚚 <b>' + delivTxt() + "</b> · " + L("ಭಾರತದ ಎಲ್ಲೆಡೆ " + days() + " ತಲುಪುತ್ತದೆ", "arrives " + days() + " anywhere in India") + "</p>" : "") +
      (soon ? '<p class="bx-l">' + L("ಈ ಪುಸ್ತಕ ಶೀಘ್ರದಲ್ಲೇ ಮಾರಾಟಕ್ಕೆ ಬರಲಿದೆ. ಅಲ್ಲಿಯವರೆಗೆ ಒಳಗಿನ ಮಾದರಿ ಪುಟಗಳನ್ನು ನೋಡಿ.", "This book goes on sale soon. Meanwhile, look at the sample pages inside.") + "</p>" : "") +
      (wants(i) ? '<div class="wantb">' + wantBtn(i) + '<p class="bx-l" id="want-n" aria-live="polite">' + wantNote(i) + "</p></div>" : "") +
      '<form class="pin" id="pinf" novalidate' + (soon ? " hidden" : "") + '><label for="pin-in">' + L("ನಿಮ್ಮ ಊರಿಗೆ ಎಷ್ಟು ದಿನದಲ್ಲಿ ತಲುಪುತ್ತದೆ?", "When will it reach you?") + "</label>" +
      '<div><input id="pin-in" inputmode="numeric" autocomplete="postal-code" maxlength="6" placeholder="' + L("ಪಿನ್ ಕೋಡ್", "PIN code") + '" value="' + esc(load("daksha-pin", "")) + '"><button class="obtn">' + L("ನೋಡಿ", "Check") + '</button></div><p id="pin-out">' + shipLine() + "</p></form>" +
      (wants(i) ? (looks(i).length ? '<div class="bbtns"><button type="button" class="obtn" data-look="0">' + L("ಒಳಗೆ ನೋಡಿ", "Look inside") + "</button></div>" : "") : buyBtns(i)) + (waBook(i) ? waSteps() : "") +
      (priced(i) ? '<ul class="bx-t"><li>🔒 ' + L("Razorpay ಮೂಲಕ ಸುರಕ್ಷಿತ ಪಾವತಿ", "Secure payment by Razorpay") + "</li><li>UPI · " + L("ಕಾರ್ಡ್", "cards") + "</li><li>📍 " + L("ಆರ್ಡರ್ ಸಂಖ್ಯೆಯಿಂದ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ", "Track with your order number") + "</li></ul>" : "") +
      "</aside>";
  }
  function viewBook(id) {
    var i = item(id);
    if (!i) { location.hash = ""; return; }
    document.title = T(i, "title") + " – " + L("ದಕ್ಷ ಮುದ್ರಿತ ಆವೃತ್ತಿ", "Daksha Print Edition");
    var lib = i.pdf ? "/library/#" + i.pdf : "/library/", ext = !!i.external;
    var inc = i.includes ? i.includes.map(item).filter(Boolean) : [];
    var pages = looks(i), ins = (KN && i.inside_kn) || i.inside || [], rv = i.reviews || [], cmp = CAT.compare || [];
    var more = listed().filter(function (x) { return x !== i && x.tag === i.tag; }).concat(listed().filter(function (x) { return x !== i && x.tag !== i.tag; })).slice(0, 10);
    app.innerHTML = '<div class="wrap"><nav class="crumb"><a href="#">' + L("ಮುದ್ರಿತ ಪುಸ್ತಕಗಳು", "Print Edition") + '</a><span>›</span><a href="#" data-tag="' + esc(i.tag) + '">' + esc(tag(i.tag)) + "</a><span>›</span><b>" + esc(T(i, "short") || T(i, "title")) + "</b></nav>" +
      '<div class="pd"><div class="pd-g"><button type="button" class="pd-cv" data-look="0"' + (pages.length ? "" : " disabled") + ">" + cover(i) + (pages.length ? '<span class="lk-tag">📖 ' + L("ಒಳಗೆ ನೋಡಿ", "Look inside") + "</span>" : "") + "</button>" +
      (pages.length ? '<div class="pd-th">' + pages.slice(0, 5).map(function (p, k) { return '<button type="button" data-look="' + k + '" aria-label="' + L("ಪುಟ ", "Page ") + (k + 1) + '"><img src="' + p + '" alt="" loading="lazy"></button>'; }).join("") +
        (pages.length > 5 ? '<button type="button" class="more" data-look="5">+' + (pages.length - 5) + "</button>" : "") + "</div>" : "") + sampleBtn(i) + "</div>" +
      '<div class="pd-i"><div class="eyebrow">' + esc(T(i, "edition") || CAT.edition) + " · " + esc(tag(i.tag)) + "</div>" +
      "<h1>" + esc(T(i, "title")) + "</h1>" + (byLine(i) ? '<p class="by">' + esc(byLine(i)) + "</p>" : "") +
      '<p class="spec">' + esc(T(i, "spec")) + "</p>" +
      (T(i, "claim") ? '<p class="claim">' + ((i.claim || "").match(/\d+\+?/) ? "<b>" + esc(i.claim.match(/\d+\+?/)[0]) + "</b>" : "") + "<span>" + esc(T(i, "claim")) + "</span></p>" : "") +
      '<p class="about">' + esc(T(i, "about")) + "</p>" +
      (inc.length ? '<p class="about">' + L("ಇದರಲ್ಲಿ: ", "Includes: ") + inc.map(function (x) { return '<a href="#b/' + esc(x.id) + '">' + esc(T(x, "title")) + "</a>"; }).join(" + ") + "</p>" : "") +
      '<div class="pd-bx">' + buyBox(i) + "</div>" +
      (ins.length ? '<section class="inside"><h2>' + L("ಪುಸ್ತಕದಲ್ಲಿ ಏನಿದೆ", "What's inside") + "</h2><ul>" + ins.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" + (ext ? "" : contents(i)) + "</section>" : "") +
      (pages.length ? '<section class="look"><h2>' + L("ಪುಸ್ತಕದ ಒಳಗೆ ನೋಡಿ", "Look inside") + "<small>" + L(pages.length + " ಮಾದರಿ ಪುಟಗಳು · ತೆರೆಯಲು ಒತ್ತಿ", pages.length + " sample pages · tap to open") + '</small></h2><div class="lk-strip">' +
        pages.map(function (p, k) { return '<button type="button" data-look="' + k + '" aria-label="' + L("ಪುಟ ", "Page ") + (k + 1) + '"><img src="' + p + '" alt="" loading="lazy"></button>'; }).join("") + "</div></section>" : "") +
      (rv.length ? '<section class="rv"><h2>' + L("ವಿದ್ಯಾರ್ಥಿಗಳ ಮಾತು", "What students say") + "</h2>" + rv.map(function (r) { return "<blockquote>" + esc(r.text) + "<cite>— " + esc(r.name) + (r.town ? ", " + esc(r.town) : "") + "</cite></blockquote>"; }).join("") + "</section>" : "") +
      (ext ? "" : '<div class="cmp" role="table" aria-label="' + L("ಉಚಿತ PDF ಮತ್ತು ಮುದ್ರಿತ ಆವೃತ್ತಿ ಹೋಲಿಕೆ", "Free PDF compared with Print Edition") + '">' +
        '<div role="row"><span></span><span>' + L("ಉಚಿತ PDF", "Free PDF") + '</span><span class="g">' + L("ಮುದ್ರಿತ ಆವೃತ್ತಿ", "Print Edition") + "</span></div>" +
        cmp.map(function (r) {
          if (Array.isArray(r)) r = { row: r[0], pdf: r[1], print: r[2], row_kn: r[3], pdf_kn: r[4], print_kn: r[5] };
          var pr = T(r, "print");
          return '<div role="row"><span>' + esc(T(r, "row")) + "</span><span>" + esc(T(r, "pdf")) + '</span><span class="g">' + esc(pr === "@price" ? (priced(i) ? rs(i.price) : SOONP()) : pr) + "</span></div>";
        }).join("") + "</div>" +
        '<p class="freenote">' + L('ಓದಲು ಮಾತ್ರ ಬೇಕೇ? ಉಚಿತ PDF <a href="' + lib + '">ಗ್ರಂಥಾಲಯದಲ್ಲಿ</a> ಇದೆ.', 'Just want to read? The free PDF is in the <a href="' + lib + '">Library</a>.') + "</p>") +
      "</div></div>" +
      (more.length ? '<div class="sh-h"><h2>' + L("ಇತರ ಪುಸ್ತಕಗಳು", "More books") + '</h2></div><div class="rowshelf">' + more.map(card).join("") + "</div>" : "") +
      "</div>" +
      (buyable(i) ? '<div class="mbar"><div>' + priceBlock(i) + '</div><button type="button" class="gbtn" data-buy="' + esc(i.id) + '">' + L("ಈಗಲೇ ಖರೀದಿಸಿ", "Buy now") + "</button></div>" : wants(i) ? '<div class="mbar"><div>' + priceBlock(i) + "</div>" + wantBtn(i) + "</div>" : "");
    window.scrollTo(0, 0);
    $("#pinf").onsubmit = function (e) {
      e.preventDefault();
      var v = $("#pin-in").value.replace(/\D/g, ""), out = $("#pin-out");
      if (!/^[1-9]\d{5}$/.test(v)) { out.innerHTML = '<span class="no">' + L("6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ಬರೆಯಿರಿ.", "Enter a 6-digit PIN code.") + "</span>"; return; }
      out.textContent = L("ನೋಡುತ್ತಿದ್ದೇವೆ…", "Checking…"); save("daksha-pin", v); track("store-pin");
      pinLookup(v).then(function (p) { out.innerHTML = pinText(p); });
    };
  }

  /* ---------- Look inside viewer ---------- */
  function viewer(i, at) {
    var pages = looks(i), k = at, big = false, d = document.createElement("div");
    d.className = "lk"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", L("ಪುಸ್ತಕದ ಒಳಗೆ ನೋಡಿ", "Look inside"));
    d.innerHTML = '<div class="lk-bar"><b id="lk-n"></b><button type="button" id="lk-z">' + L("ದೊಡ್ಡದು", "Zoom") + '</button><button type="button" id="lk-x" aria-label="' + L("ಮುಚ್ಚಿ", "Close") + '">✕</button></div>' +
      '<div class="lk-pg" id="lk-pg"><img id="lk-img" alt=""></div>' +
      '<button type="button" class="lk-nav prev" id="lk-p" aria-label="' + L("ಹಿಂದಿನ ಪುಟ", "Previous page") + '">‹</button><button type="button" class="lk-nav next" id="lk-f" aria-label="' + L("ಮುಂದಿನ ಪುಟ", "Next page") + '">›</button>' +
      '<p class="lk-cap">' + (i.external ? L("ಪುಸ್ತಕದ ಕೆಲವು ಮಾದರಿ ಪುಟಗಳು.", "A few sample pages from the book.") : L("ಮಾದರಿ ಪುಟಗಳು ಉಚಿತ PDFನಿಂದ. ಮುದ್ರಿತ ಆವೃತ್ತಿಯಲ್ಲಿ 2027ರ ನವೀಕರಣಗಳಿರುತ್ತವೆ.", "Sample pages from the free PDF. The printed edition adds the 2027 updates.")) + "</p>";
    document.body.appendChild(d); document.body.style.overflow = "hidden";
    function show() {
      $("#lk-img").src = pages[k]; $("#lk-n").textContent = L("ಪುಟ ", "Page ") + (k + 1) + " / " + pages.length;
      $("#lk-p").disabled = k === 0; $("#lk-f").disabled = k === pages.length - 1; $("#lk-pg").scrollTop = 0;
    }
    function close() { d.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", key); }
    function go(n) { k = Math.max(0, Math.min(pages.length - 1, k + n)); show(); }
    function key(e) { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }
    document.addEventListener("keydown", key);
    $("#lk-x").onclick = close; $("#lk-p").onclick = function () { go(-1); }; $("#lk-f").onclick = function () { go(1); };
    $("#lk-z").onclick = function () { big = !big; d.classList.toggle("big", big); this.textContent = big ? L("ಚಿಕ್ಕದು", "Fit") : L("ದೊಡ್ಡದು", "Zoom"); };
    var x0 = null;
    $("#lk-pg").addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 && !big ? e.touches[0].clientX : null; }, { passive: true });
    $("#lk-pg").addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; });
    show(); track("store-look-" + i.id);
  }

  /* ---------- cart + checkout ---------- */
  var STATES = ["Karnataka", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Kerala",
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir",
    "Ladakh", "Lakshadweep", "Puducherry"];
  var FIELDS = {
    name: L("ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ಬರೆಯಿರಿ.", "Enter your full name."), phone: L("10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬರೆಯಿರಿ.", "Enter a 10-digit mobile number."),
    email: L("ಇಮೇಲ್ ವಿಳಾಸ ಪರಿಶೀಲಿಸಿ.", "Check the email address."), addr: L("ಮನೆ, ರಸ್ತೆ ಮತ್ತು ಪ್ರದೇಶ ಬರೆಯಿರಿ.", "Enter house, street and area."),
    city: L("ನಿಮ್ಮ ಊರು ಅಥವಾ ನಗರ ಬರೆಯಿರಿ.", "Enter your town or city."), state: L("ರಾಜ್ಯ ಆಯ್ಕೆಮಾಡಿ.", "Choose your state."), pin: L("6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ಬರೆಯಿರಿ.", "Enter a 6-digit PIN code."),
  };
  function field(id, label, html) {
    return '<div class="f" id="f-' + id + '"><label for="c-' + id + '">' + label + "</label>" + html + '<div class="err">' + FIELDS[id] + "</div></div>";
  }
  function viewCart() {
    document.title = L("ಕಾರ್ಟ್", "Cart") + " – " + L("ದಕ್ಷ ಮುದ್ರಿತ ಆವೃತ್ತಿ", "Daksha Print Edition");
    var c = cart();
    if (!c.length) {
      app.innerHTML = '<div class="wrap"><h1 class="h1">' + L("ನಿಮ್ಮ ಕಾರ್ಟ್", "Your cart") + '</h1><div class="empty"><p>' + L("ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಿದೆ.", "Your cart is empty.") + '</p><a class="gbtn" href="#">' + L("ಮುದ್ರಿತ ಪುಸ್ತಕಗಳನ್ನು ನೋಡಿ", "See Print Edition books") + "</a></div></div>";
      return;
    }
    var saved = load("daksha-ship", {});
    if (!saved.pin && load("daksha-pin", "")) saved.pin = load("daksha-pin", "");
    var sub = 0, books = 0;
    c.forEach(function (l) { var i = item(l.id); sub += i.price * l.qty; books += (i.includes ? i.includes.length : 1) * l.qty; });
    var del = Number(CAT.delivery || 0);
    var pol = function (u, kn, en) { return '<a href="/policies/' + u + '/" target="_blank">' + L(kn, en) + "</a>"; };
    app.innerHTML = '<div class="wrap"><h1 class="h1">' + L("ಆರ್ಡರ್ ಮಾಡಿ", "Checkout") + '</h1><div class="co"><div>' +
      '<div class="box"><h2>' + L("ನಿಮ್ಮ ಪುಸ್ತಕಗಳು", "Your books") + "</h2>" + c.map(function (l) {
        var i = item(l.id);
        return '<div class="li">' + cv(i.cover, "", i.external) + '<div class="t">' + esc(T(i, "title")) + "<small>" + rs(i.price) + "</small></div>" +
          '<div class="qty"><button type="button" data-q="' + esc(i.id) + '" data-d="-1" aria-label="' + L("ಒಂದು ಕಡಿಮೆ", "One less") + '">−</button><span>' + l.qty + '</span><button type="button" data-q="' + esc(i.id) + '" data-d="1" aria-label="' + L("ಒಂದು ಹೆಚ್ಚು", "One more") + '">+</button></div></div>';
      }).join("") + "</div>" +
      '<form class="box" id="ship" style="margin-top:16px" novalidate><h2>' + L("ತಲುಪಿಸುವ ವಿಳಾಸ", "Delivery address") + "</h2>" +
      '<div class="two">' + field("name", L("ಪೂರ್ಣ ಹೆಸರು", "Full name"), '<input id="c-name" autocomplete="name" maxlength="60" value="' + esc(saved.name) + '">') +
      field("phone", L("ಮೊಬೈಲ್ (WhatsApp)", "Mobile (WhatsApp)"), '<input id="c-phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" value="' + esc(saved.phone) + '">') + "</div>" +
      field("pin", L("ಪಿನ್ ಕೋಡ್", "PIN code"), '<input id="c-pin" inputmode="numeric" autocomplete="postal-code" maxlength="6" value="' + esc(saved.pin) + '"><p class="pinmsg" id="c-pinmsg"></p>') +
      field("addr", L("ಮನೆ ನಂ., ರಸ್ತೆ, ಪ್ರದೇಶ, ಹತ್ತಿರದ ಗುರುತು", "House, street, area, landmark"), '<textarea id="c-addr" autocomplete="street-address" maxlength="240">' + esc(saved.addr) + "</textarea>") +
      '<div class="two">' + field("city", L("ಊರು / ನಗರ", "Town / city"), '<input id="c-city" autocomplete="address-level2" maxlength="60" value="' + esc(saved.city) + '">') +
      field("state", L("ರಾಜ್ಯ", "State"), '<select id="c-state" autocomplete="address-level1"><option value="">' + L("ಆಯ್ಕೆಮಾಡಿ…", "Choose…") + "</option>" + STATES.map(function (s) {
        return "<option" + ((saved.state || "Karnataka") === s ? " selected" : "") + ">" + esc(s) + "</option>";
      }).join("") + "</select>") + "</div>" +
      field("email", L("ಇಮೇಲ್ (ರಸೀದಿಗಾಗಿ, ಐಚ್ಛಿಕ)", "Email (for the receipt, optional)"), '<input id="c-email" type="email" autocomplete="email" maxlength="80" value="' + esc(saved.email) + '">') +
      "</form></div>" +
      '<div class="box" style="position:sticky;top:76px"><h2>' + L("ಆರ್ಡರ್ ವಿವರ", "Order summary") + "</h2>" +
      '<div class="tot"><span>' + books + " " + (books === 1 ? L("ಪುಸ್ತಕ", "book") : L("ಪುಸ್ತಕಗಳು", "books")) + "</span><span>" + rs(sub) + "</span></div>" +
      '<div class="tot"><span>' + L("ವಿತರಣೆ", "Delivery") + '</span><span style="color:var(--s-ok);font-weight:700">' + (del ? rs(del) : L("ಉಚಿತ", "Free")) + "</span></div>" +
      '<div class="tot b"><span>' + L("ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ", "To pay") + "</span><span>" + rs(sub + del) + "</span></div>" +
      '<div class="msg info">' + shipLine() + "</div>" +
      '<label class="agree"><input type="checkbox" id="agree"> <span>' + L(pol("terms", "ನಿಯಮಗಳು", "") + ", " + pol("refund", "ಮರುಪಾವತಿ", "") + " ಮತ್ತು " + pol("shipping", "ವಿತರಣೆ", "") + " ನೀತಿಗಳಿಗೆ ನನ್ನ ಒಪ್ಪಿಗೆ ಇದೆ.",
        "I agree to the " + pol("terms", "", "Terms") + ", " + pol("refund", "", "Refund") + " and " + pol("shipping", "", "Shipping") + " policies.") + "</span></label>" +
      '<button type="button" class="gbtn wide" id="pay" style="margin-top:12px">' + payLabel(sub + del) + "</button>" +
      '<div class="secure">' + L("UPI · ಕಾರ್ಡ್ · Razorpay ಮೂಲಕ ಸುರಕ್ಷಿತ ಪಾವತಿ", "UPI · cards · secured by Razorpay") + "</div>" +
      '<p class="safe">' + L("🛡 ನಾವು ಹಣ ಪಡೆಯುವುದು ಈ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಮಾತ್ರ. WhatsApp ಅಥವಾ ಫೋನ್ ಕರೆಯಲ್ಲಿ ನಾವು ಎಂದಿಗೂ ಹಣ ಕೇಳುವುದಿಲ್ಲ.", "🛡 We take payment only on this website. We never ask for money on WhatsApp or a phone call.") + "</p>" +
      '<div id="paymsg"></div></div></div></div>';
    if (!open()) { $("#pay").disabled = true; $("#paymsg").innerHTML = '<div class="msg info">' + L("ಆರ್ಡರ್‌ಗಳು ಶೀಘ್ರದಲ್ಲೇ ಆರಂಭ.", "Orders open soon.") + "</div>"; }
    var pinIn = $("#c-pin"), last = "";
    function pinFill() {
      var v = pinIn.value.replace(/\D/g, "");
      if (!/^[1-9]\d{5}$/.test(v) || v === last) return;
      last = v;
      pinLookup(v).then(function (p) {
        $("#c-pinmsg").innerHTML = pinText(p);
        if (!p || !p.ok) return;
        var city = $("#c-city"), st = $("#c-state");
        if (!city.value.trim() && (p.district || p.place)) city.value = p.district || p.place;
        if (p.state && STATES.indexOf(p.state) >= 0) st.value = p.state;
      });
    }
    pinIn.addEventListener("input", pinFill); pinFill();
  }
  function payLabel(n) { return "🔒 " + L(rs(n) + " ಪಾವತಿಸಿ", "Pay " + rs(n)); }
  function form() {
    var v = {};
    ["name", "phone", "email", "addr", "city", "state", "pin"].forEach(function (k) { v[k] = ($("#c-" + k).value || "").trim(); });
    return v;
  }
  function check(v) {
    var bad = [];
    if (v.name.length < 2) bad.push("name");
    if (!/^[6-9]\d{9}$/.test(v.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""))) bad.push("phone");
    if (!/^[1-9]\d{5}$/.test(v.pin)) bad.push("pin");
    if (v.addr.length < 8) bad.push("addr");
    if (v.city.length < 2) bad.push("city");
    if (!v.state) bad.push("state");
    if (v.email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v.email)) bad.push("email");
    return bad;
  }
  function showBad(bad) {
    document.querySelectorAll(".f").forEach(function (f) { f.classList.toggle("bad", bad.indexOf(f.id.slice(2)) >= 0); });
    if (bad.length) { var f = $("#f-" + bad[0] + " input, #f-" + bad[0] + " select, #f-" + bad[0] + " textarea"); if (f) f.focus(); }
  }
  function payMsg(html, cls) { $("#paymsg").innerHTML = html ? '<div class="msg ' + (cls || "bad") + '">' + html + "</div>" : ""; }

  function post(url, body) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || "Something went wrong (" + r.status + ")."); e.d = d; throw e; } return d; }); });
  }
  // Phones: Razorpay by itself shows one app (mostly Google Pay) and hides the rest under "More Options" (2026-12-27).
  // Each app gets its own row, so the buyer picks. Computers keep the normal window with the UPI QR code.
  function payDisplay() {
    var hide = [{ method: "netbanking" }];
    if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return { hide: hide, preferences: { show_default_blocks: true } };
    var app = function (a) { return { method: "upi", flows: ["intent"], apps: [a] }; };
    return {
      blocks: {
        apps: { name: L("ನಿಮ್ಮ UPI ಆ್ಯಪ್ ಆಯ್ಕೆ ಮಾಡಿ", "Choose your UPI app"), instruments: [app("phonepe"), app("google_pay"), app("paytm")] },
        other: { name: L("ಬೇರೆ ಯಾವುದೇ UPI ಆ್ಯಪ್", "Any other UPI app"), instruments: [{ method: "upi" }] },
      },
      sequence: ["block.apps", "block.other", "card"], hide: hide, preferences: { show_default_blocks: false },
    };
  }
  var rzpLoaded = null;
  function loadRzp() {
    if (window.Razorpay) return Promise.resolve();
    if (!rzpLoaded) rzpLoaded = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = ok;
      s.onerror = function () { rzpLoaded = null; no(new Error(L("ಪಾವತಿ ಕಿಟಕಿ ತೆರೆಯಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "Could not load the payment window. Check your internet and try again."))); };
      document.head.appendChild(s);
    });
    return rzpLoaded;
  }
  function done(o) {
    var list = load("daksha-orders", []).filter(function (x) { return x.code !== o.code; });
    list.unshift({ code: o.code, k: o.k, t: Date.now(), amount: o.amount });
    save("daksha-orders", list.slice(0, 30));
    setCart([]);
    track("store-paid");
    location.href = "/order/?id=" + encodeURIComponent(o.code) + "&k=" + encodeURIComponent(o.k) + "&new=1";
  }
  var NOT_DONE = function () { return L("ಪಾವತಿ ಪೂರ್ಣವಾಗಲಿಲ್ಲ. ಯಾವುದೇ ಹಣ ಕಡಿತವಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು.", "Payment was not completed. No money was taken. You can try again."); };
  function pay() {
    var btn = $("#pay"), v = form(), bad = check(v);
    showBad(bad);
    if (bad.length) { payMsg(L("ಕೆಂಪು ಬಣ್ಣದಲ್ಲಿ ತೋರಿಸಿದ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.", "Please check the highlighted details.")); return; }
    if (!$("#agree").checked) { payMsg(L("ನೀತಿಗಳಿಗೆ ಒಪ್ಪಿಗೆ ನೀಡಲು ಚೌಕವನ್ನು ಗುರುತಿಸಿ.", "Please tick the box to agree to the policies.")); return; }
    save("daksha-ship", v);
    payMsg(""); btn.disabled = true; btn.textContent = L("ಪಾವತಿ ಆರಂಭವಾಗುತ್ತಿದೆ…", "Starting payment…");
    var reset = function () { btn.disabled = false; btn.textContent = "🔒 " + L("ಮತ್ತೆ ಪಾವತಿಸಿ", "Pay again"); };
    track("store-checkout");
    post("/api/store/order", { cart: cart(), c: v }).then(function (o) {
      if (o.pay === "demo") return demoPay(o, reset);
      return loadRzp().then(function () {
        var r = new window.Razorpay({
          key: o.key, amount: o.amount * 100, currency: "INR", order_id: o.rzp_order,
          name: "Daksha Civils Prep", description: "Print Edition order " + o.code, image: location.origin + "/assets/img/app/icon-192.png",
          prefill: o.prefill, notes: { order: o.code }, theme: { color: "#272361" },
          // netbanking hidden 2026-12-26: 9 tries, 0 paid (bank / gateway errors); all 38 paid orders used UPI
          config: { display: payDisplay() },
          handler: function (res) {
            btn.textContent = L("ಪಾವತಿ ಖಚಿತಪಡಿಸಲಾಗುತ್ತಿದೆ…", "Confirming payment…");
            post("/api/store/verify", { code: o.code, k: o.k, razorpay_order_id: res.razorpay_order_id, razorpay_payment_id: res.razorpay_payment_id, razorpay_signature: res.razorpay_signature })
              .then(function () { done(o); }, function (e) {
                // the webhook will still mark it paid if money was taken
                var link = '<a href="/order/?id=' + encodeURIComponent(o.code) + "&k=" + encodeURIComponent(o.k) + '">';
                payMsg(L("ನಿಮ್ಮ ಪಾವತಿ ಬಂದಿದೆ, ಆದರೆ ಇಲ್ಲಿ ಖಚಿತಪಡಿಸಲು ಆಗಲಿಲ್ಲ (" + esc(e.message) + "). ನಿಮ್ಮ ಆರ್ಡರ್ ಸಂಖ್ಯೆ <b>" + esc(o.code) + "</b>. ಕೆಲವೇ ನಿಮಿಷಗಳಲ್ಲಿ " + link + "ಆರ್ಡರ್ ಪುಟದಲ್ಲಿ</a> ಪಾವತಿಯಾಗಿದೆ ಎಂದು ತೋರಿಸುತ್ತದೆ.",
                  "We received your payment but could not confirm it here (" + esc(e.message) + "). Your order number is <b>" + esc(o.code) + "</b>. It will show as paid within a few minutes on the " + link + "order page</a>."));
                reset();
              });
          },
          modal: { ondismiss: function () { payMsg(NOT_DONE(), "info"); reset(); } },
        });
        r.on("payment.failed", function (resp) { payMsg(L("ಪಾವತಿ ವಿಫಲವಾಯಿತು: ", "Payment failed: ") + esc((resp.error && resp.error.description) || L("ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", "please try again")) + "."); });
        r.open();
      });
    }).catch(function (e) {
      if (e.d && e.d.fields) showBad(e.d.fields);
      payMsg(esc(e.message)); reset();
    });
  }
  function demoPay(o, reset) {
    var d = document.createElement("div"); d.className = "demo";
    d.innerHTML = "<div><h3>Test payment</h3><p>This is the local test mode: no Razorpay keys are set, so no real money moves. Order <b>" + esc(o.code) + "</b>, " + rs(o.amount) + ".</p>" +
      '<button class="gbtn wide" id="dpay">Pretend to pay ' + rs(o.amount) + '</button><button class="obtn wide" id="dno" style="margin-top:8px;color:#17142A">Cancel</button></div>';
    document.body.appendChild(d);
    $("#dno").onclick = function () { d.remove(); payMsg(NOT_DONE(), "info"); reset(); };
    $("#dpay").onclick = function () { post("/api/store/verify", { code: o.code, k: o.k }).then(function () { done(o); }, function (e) { d.remove(); payMsg(esc(e.message)); reset(); }); };
  }

  /* ---------- router ---------- */
  function route() {
    var h = location.hash.replace(/^#/, "");
    if (h === "cart") viewCart();
    else if (h.indexOf("b/") === 0) viewBook(h.slice(2));
    else viewList();
    badge();
  }
  function storeClicks(e) {
    var bu = e.target.closest("[data-buy]");
    if (bu) { e.preventDefault(); var id = bu.getAttribute("data-buy"); if (!inCart(id)) addToCart(id, true); track("store-buynow-" + id); location.hash = "cart"; return; }
    var a = e.target.closest("[data-add]");
    if (a) { e.preventDefault(); if (!inCart(a.getAttribute("data-add"))) addToCart(a.getAttribute("data-add")); route(); return; }
    var sp = e.target.closest("[data-smp]"); if (sp) track("store-sample-" + sp.getAttribute("data-smp"));
    var lk = e.target.closest("[data-look]");
    if (lk) { e.preventDefault(); var bi = item(lk.getAttribute("data-book") || location.hash.replace(/^#b\//, "")); if (bi) viewer(bi, +lk.getAttribute("data-look")); return; }
    var wt = e.target.closest("[data-want]");
    if (wt) { sendWant(wt.getAttribute("data-want")); return; }
    var w = e.target.closest("[data-wa]");
    if (w) { track("store-wa-" + w.getAttribute("data-wa")); return; }
    var t = e.target.closest("[data-tag]");
    if (t) { filter = t.getAttribute("data-tag"); viewList(); return; }
    var q = e.target.closest("[data-q]");
    if (q) {
      var c = load("daksha-cart", []), qid = q.getAttribute("data-q");
      c.forEach(function (l) { if (l.id === qid) l.qty = Math.min(10, l.qty + Number(q.getAttribute("data-d"))); });
      setCart(c.filter(function (l) { return l.qty > 0; })); viewCart(); return;
    }
    if (e.target.closest("#pay")) pay();
  }

  /* ================= /order/ ================= */
  var STEPS = [["paid", L("ಪಾವತಿ ಬಂದಿದೆ", "Payment received"), "paid_at"], ["sent", L("ಮುದ್ರಣಕ್ಕೆ ಕಳುಹಿಸಲಾಗಿದೆ", "Sent for printing"), "sent_at"], ["shipped", L("ಕೊರಿಯರ್‌ನಲ್ಲಿ ಕಳುಹಿಸಲಾಗಿದೆ", "Shipped"), "shipped_at"], ["delivered", L("ತಲುಪಿದೆ", "Delivered"), "delivered_at"]];
  var when = function (t) { return t ? new Date(t).toLocaleString(KN ? "kn-IN" : "en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : ""; };
  function courierLink(o) {
    if (o.track_url) return o.track_url;
    if (!o.awb) return "";
    var c = String(o.courier || "").toLowerCase();
    if (c.indexOf("india post") >= 0 || c.indexOf("speed post") >= 0) return "https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx";
    if (c.indexOf("delhivery") >= 0) return "https://www.delhivery.com/track/package/" + encodeURIComponent(o.awb);
    if (c.indexOf("dtdc") >= 0) return "https://www.dtdc.in/tracking.asp";
    if (c.indexOf("blue") >= 0) return "https://www.bluedart.com/tracking";
    return "";
  }
  var PAID = { paid: 1, sent: 1, shipped: 1, delivered: 1 };
  function viewOrder(o, fresh) {
    var idx = { paid: 0, sent: 1, shipped: 2, delivered: 3 }[o.status];
    var extra = {
      problem: L("ಈ ಆರ್ಡರ್‌ನಲ್ಲಿ ಸಮಸ್ಯೆ ಇದೆ. ನಾವು WhatsAppನಲ್ಲಿ ಸಂಪರ್ಕಿಸುತ್ತೇವೆ.", "There is a problem with this order. We will contact you on WhatsApp."),
      cancelled: L("ಈ ಆರ್ಡರ್ ರದ್ದಾಗಿದೆ.", "This order was cancelled."),
      refunded: L("ಈ ಆರ್ಡರ್‌ನ ಹಣವನ್ನು ನೀವು ಪಾವತಿಸಿದ ವಿಧಾನಕ್ಕೇ ಹಿಂದಿರುಗಿಸಲಾಗಿದೆ.", "This order was refunded to your original payment method."),
      created: L("ಪಾವತಿ ಇನ್ನೂ ಬಂದಿಲ್ಲ.", "Payment not received yet."), failed: L("ಪಾವತಿ ಆಗಲಿಲ್ಲ.", "Payment did not go through."),
    }[o.status];
    var link = courierLink(o), wa = CAT && CAT.support_whatsapp;
    document.title = L("ಆರ್ಡರ್ ", "Order ") + o.code + " – " + L("ದಕ್ಷ ಮುದ್ರಿತ ಆವೃತ್ತಿ", "Daksha Print Edition");
    app.innerHTML = '<div class="wrap" style="max-width:620px">' +
      (fresh ? '<div class="ok"><div class="tick">✓</div><h1>' + L("ಆರ್ಡರ್ ಆಗಿದೆ!", "Order placed!") + "</h1><p>" + L("ಧನ್ಯವಾದಗಳು, " + esc(o.name) + ". ಈ ಪುಟವನ್ನು ಉಳಿಸಿಕೊಳ್ಳಿ: ನಿಮ್ಮ ಆರ್ಡರ್ ಎಲ್ಲಿದೆ ಎಂದು ಇಲ್ಲಿ ತೋರಿಸುತ್ತದೆ.", "Thank you, " + esc(o.name) + ". Keep this page: it shows your order's progress.") + "</p></div>"
        : '<h1 class="h1">' + L("ಆರ್ಡರ್ ", "Order ") + esc(o.code) + "</h1>") +
      '<div class="box" style="margin-top:16px">' +
      '<div class="kv"><span>' + L("ಆರ್ಡರ್ ಸಂಖ್ಯೆ", "Order number") + "</span><b>" + esc(o.code) + "</b></div>" +
      '<div class="kv"><span>' + L("ಪಾವತಿ", "Paid") + '</span><b style="color:var(--s-ok)">' + rs(o.amount) + (o.method ? " · " + esc(String(o.method).toUpperCase()) : "") + "</b></div>" +
      '<div class="kv"><span>' + L("ಪುಸ್ತಕಗಳು", "Books") + "</span><b>" + o.items.map(function (l) { var i = item(l.id); return esc(i ? T(i, "title") : l.title) + " × " + l.qty; }).join("<br>") + "</b></div>" +
      '<div class="kv"><span>' + L("ತಲುಪಿಸುವ ಸ್ಥಳ", "Deliver to") + "</span><b>" + esc(o.city) + " " + esc(o.pin) + "</b></div></div>" +
      '<div class="box" style="margin-top:14px"><h2>' + L("ಸ್ಥಿತಿ", "Progress") + "</h2>" +
      (extra && idx == null ? '<div class="msg info" style="margin:0 0 12px">' + extra + "</div>" : "") +
      '<ol class="tl">' + STEPS.map(function (s, n) {
        var st = idx == null ? (o[s[2]] ? "done" : "todo") : n < idx ? "done" : n === idx ? (n === 3 ? "done" : "now") : "todo";
        var p = when(o[s[2]]);
        if (s[0] === "sent" && st === "now") p += (p ? ". " : "") + L("ನಿಮ್ಮ ಪ್ರತಿ ಮುದ್ರಣವಾಗುತ್ತಿದೆ.", "Your copy is being printed.");
        if (s[0] === "shipped" && o.awb) p += (p ? " · " : "") + esc(o.courier || L("ಕೊರಿಯರ್", "Courier")) + " · " + esc(o.awb) + (link ? ' <a href="' + esc(link) + '" target="_blank" rel="noopener">' + L("ಕೊರಿಯರ್ ತಾಣದಲ್ಲಿ ನೋಡಿ ›", "Track on courier site ›") + "</a>" : "");
        if (st === "todo" && !p) p = s[0] === "delivered" ? L("ಸಾಮಾನ್ಯವಾಗಿ ಪಾವತಿಯ ನಂತರ " + days() + ".", "Usually " + days() + " after payment.") : "";
        return '<li class="' + st + '"><span class="dot">' + (st === "todo" ? "" : "✓") + "</span><div><h3>" + s[1] + "</h3><p>" + p + "</p></div></li>";
      }).join("") + "</ol></div>" +
      (PAID[o.status] ? '<button type="button" class="obtn wide" id="rcpt" style="margin-top:14px">🧾 ' + L("ರಸೀದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", "Download receipt") + "</button>" : "") +
      (wa ? '<a class="obtn wide" style="margin-top:10px" target="_blank" rel="noopener" href="https://wa.me/' + esc(wa) + "?text=" + encodeURIComponent("Hello, about my Daksha Print Edition order " + o.code) + '">' + L("ಸಹಾಯ ಬೇಕೇ? WhatsAppನಲ್ಲಿ ಮಾತನಾಡಿ", "Need help? Chat on WhatsApp") + "</a>" : "") +
      '<a class="obtn wide" style="margin-top:10px" href="/library/">' + L("ಉಚಿತ PDFಗಳನ್ನು ಓದುತ್ತಿರಿ", "Keep reading the free PDFs") + "</a>" +
      '<p class="freenote"><a href="/order/">' + L("ನನ್ನ ಎಲ್ಲ ಆರ್ಡರ್‌ಗಳು", "All my orders") + "</a></p></div>";
    if ($("#rcpt")) $("#rcpt").onclick = function () { receipt(o); };
  }
  /* printable payment receipt (Save as PDF from the print window) */
  function receipt(o) {
    var s = (CAT && CAT.seller) || {}, blank = "[to be filled]", del = Math.max(0, o.amount - o.items.reduce(function (a, l) { return a + l.price * l.qty; }, 0));
    var d = document.createElement("div"); d.className = "rc";
    d.innerHTML = '<div class="rc-bar"><button type="button" class="gbtn" id="rc-p">' + L("PDF ಆಗಿ ಉಳಿಸಿ / ಪ್ರಿಂಟ್", "Save as PDF / Print") + '</button><button type="button" class="obtn" id="rc-x">' + L("ಹಿಂದೆ", "Back") + "</button></div>" +
      '<article class="rc-doc"><header><div><b>' + esc(s.name || "Daksha Civils Prep") + "</b><small>" + esc(s.address || blank) + "<br>" + esc(s.email || blank) + (s.phone ? " · " + esc(s.phone) : "") + "</small></div>" +
      "<h1>Payment receipt</h1></header>" +
      '<table class="rc-kv"><tr><th>Receipt / order no.</th><td>' + esc(o.code) + "</td><th>Paid on</th><td>" + esc(new Date(o.paid_at || o.created).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })) + "</td></tr>" +
      "<tr><th>Customer</th><td>" + esc(o.name) + "</td><th>Deliver to</th><td>" + esc(o.city) + " " + esc(o.pin) + "</td></tr>" +
      "<tr><th>Payment</th><td>" + esc(o.method ? String(o.method).toUpperCase() : "Online") + " via Razorpay</td><th>Payment ID</th><td>" + esc(o.payment || "—") + "</td></tr></table>" +
      '<table class="rc-it"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>' +
      o.items.map(function (l) { return "<tr><td>" + esc(l.title) + " (printed book)</td><td>" + l.qty + "</td><td>" + rs(l.price) + "</td><td>" + rs(l.price * l.qty) + "</td></tr>"; }).join("") +
      "<tr><td>Delivery</td><td></td><td></td><td>" + (del ? rs(del) : "Free") + '</td></tr></tbody><tfoot><tr><th colspan="3">Total paid</th><th>' + rs(o.amount) + "</th></tr></tfoot></table>" +
      '<p class="rc-n">This is a payment receipt for printed books bought on dakshacivilsprep.com/store. It is not a tax invoice. Keep it for any question about this order.</p></article>';
    document.body.appendChild(d); document.body.classList.add("printing");
    $("#rc-p").onclick = function () { window.print(); };
    $("#rc-x").onclick = function () { d.remove(); document.body.classList.remove("printing"); };
    track("store-receipt");
  }
  function viewOrders(msg) {
    var list = load("daksha-orders", []);
    document.title = L("ನನ್ನ ಆರ್ಡರ್‌ಗಳು", "My orders") + " – " + L("ದಕ್ಷ ಮುದ್ರಿತ ಆವೃತ್ತಿ", "Daksha Print Edition");
    app.innerHTML = '<div class="wrap" style="max-width:620px"><h1 class="h1">' + L("ನನ್ನ ಆರ್ಡರ್‌ಗಳು", "My orders") + "</h1>" +
      (list.length ? '<div class="box olist" style="margin-top:16px">' + list.map(function (x) {
        return '<a href="/order/?id=' + encodeURIComponent(x.code) + "&k=" + encodeURIComponent(x.k) + '"><span><b>' + esc(x.code) + "</b><small>" + new Date(x.t).toLocaleDateString(KN ? "kn-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" }) + "</small></span><span>" + rs(x.amount) + " ›</span></a>";
      }).join("") + "</div>" : "") +
      '<form class="box" id="find" style="margin-top:16px" novalidate><h2>' + L("ಆರ್ಡರ್ ಹುಡುಕಿ", "Find an order") + '</h2><p style="font-size:.78rem;color:var(--s-ink2);margin:0">' +
      L("ಬೇರೆ ಫೋನ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಿದ್ದೀರಾ? ಆರ್ಡರ್ ಸಂಖ್ಯೆ ಮತ್ತು ಆರ್ಡರ್‌ಗೆ ನೀಡಿದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬರೆಯಿರಿ.", "Ordered on another phone? Enter the order number and the mobile number used for the order.") + "</p>" +
      '<div class="two"><div class="f"><label for="o-id">' + L("ಆರ್ಡರ್ ಸಂಖ್ಯೆ", "Order number") + '</label><input id="o-id" placeholder="DK-1042" maxlength="10"></div>' +
      '<div class="f"><label for="o-ph">' + L("ಮೊಬೈಲ್", "Mobile") + '</label><input id="o-ph" type="tel" inputmode="numeric" maxlength="14"></div></div>' +
      '<button class="gbtn wide" style="margin-top:12px">' + L("ಆರ್ಡರ್ ತೋರಿಸಿ", "Show order") + '</button><div id="fmsg">' + (msg ? '<div class="msg bad">' + esc(msg) + "</div>" : "") + "</div></form>" +
      '<p class="freenote" style="margin-top:18px"><a href="/store/">' + L("ದಕ್ಷ ಮುದ್ರಿತ ಪುಸ್ತಕಗಳು", "Daksha Print Edition") + "</a></p></div>";
    $("#find").onsubmit = function (e) {
      e.preventDefault();
      post("/api/store/track", { id: $("#o-id").value, phone: $("#o-ph").value }).then(function (o) {
        var l = load("daksha-orders", []).filter(function (x) { return x.code !== o.code; });
        l.unshift({ code: o.code, k: o.k, t: o.created, amount: o.amount }); save("daksha-orders", l.slice(0, 30));
        history.replaceState(null, "", "/order/?id=" + encodeURIComponent(o.code) + "&k=" + encodeURIComponent(o.k));
        viewOrder(o);
      }, function (er) { $("#fmsg").innerHTML = '<div class="msg bad">' + esc(er.message) + "</div>"; });
    };
  }
  function orderPage() {
    var p = new URLSearchParams(location.search), id = p.get("id"), k = p.get("k");
    if (!id || !k) { viewOrders(); return; }
    app.innerHTML = '<div class="wrap"><p class="freenote" style="padding:40px 0">' + L("ನಿಮ್ಮ ಆರ್ಡರ್ ತೆರೆಯುತ್ತಿದೆ…", "Loading your order…") + "</p></div>";
    fetch("/api/store/track?id=" + encodeURIComponent(id) + "&k=" + encodeURIComponent(k), { cache: "no-store" })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "Order not found."); return d; }); })
      .then(function (o) { viewOrder(o, p.get("new") === "1"); }, function (e) { viewOrders(e.message); });
  }

  /* ---------- start ---------- */
  Promise.all([
    fetch("/data/store.json", { cache: "no-store" }).then(function (r) { return r.json(); }),
    fetch("/api/store/order", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : { pay: "off" }; }).catch(function () { return { pay: "off" }; }),
  ]).then(function (res) {
    CAT = res[0]; PAY = res[1];
    shell();
    if (PAGE === "store") {
      document.addEventListener("click", storeClicks);
      window.addEventListener("hashchange", function () { route(); window.scrollTo(0, 0); });
      route();
      /* chapter lists for the book pages: the Library's own data */
      fetch("/data/pdfs.json").then(function (r) { return r.json(); }).then(function (d) {
        BOOKS = Array.isArray(d) ? d : d.items || [];
        if (location.hash.indexOf("#b/") === 0) { var y = window.scrollY; route(); window.scrollTo(0, y); }
      }, function () {});
    } else { badge(); orderPage(); }
  }, function () {
    shell();
    app.innerHTML = '<div class="wrap"><div class="empty"><p>' + L("ಅಂಗಡಿ ತೆರೆಯಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", "Could not load the store. Check your internet and try again.") + "</p></div></div>";
  });
})();
