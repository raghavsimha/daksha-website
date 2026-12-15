/* Daksha Print Edition store: /store/ (list, #b/<id> book page, #cart checkout) and /order/ (tracking).
   Cart: localStorage daksha-cart [{id, qty}]. Orders placed on this device: localStorage daksha-orders [{code, k, t, amount}].
   Prices shown here come from /data/store.json; the server charges from the same file, never from the browser. */
(function () {
  "use strict";
  var PAGE = document.body.getAttribute("data-page");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $("#app");
  var CAT = null, PAY = { pay: "off" };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var rs = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var track = function (name) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {} };

  /* ---------- storage ---------- */
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var cart = function () { return load("daksha-cart", []).filter(function (l) { return item(l.id) && buyable(item(l.id)); }); };
  function setCart(c) { save("daksha-cart", c); badge(); }
  function addToCart(id) {
    var c = load("daksha-cart", []), l = c.filter(function (x) { return x.id === id; })[0];
    if (l) l.qty = Math.min(10, l.qty + 1); else c.push({ id: id, qty: 1 });
    setCart(c); toast("Added to cart", "#cart", "View cart"); track("store-add-" + id);
  }
  function inCart(id) { return load("daksha-cart", []).some(function (x) { return x.id === id; }); }
  function badge() {
    var n = cart().reduce(function (s, l) { return s + l.qty; }, 0), b = $("#cartn");
    if (b) b.textContent = n ? n : "";
  }

  /* ---------- catalogue ---------- */
  function item(id) { return CAT && (CAT.items || []).filter(function (i) { return i.id === id && i.status !== "hidden"; })[0]; }
  function open() { return CAT && (CAT.open || PAY.pay === "demo"); }
  function buyable(i) { return i && open() && (i.status === "available" || i.status === "preorder"); }
  function cover(i, cls) {
    if (i.includes && i.cover2) return '<span class="pc two ' + (cls || "") + '">' + cv(i.cover) + cv(i.cover2) + "</span>";
    return cv(i.cover, cls);
  }
  function cv(src, cls) { return '<span class="pc ' + (cls || "") + '"><img src="' + esc(src) + '" alt="" loading="lazy"><span>Print · 2027</span></span>'; }
  function statusBadge(i) {
    if (i.status === "preorder") return '<span class="badge pre">Pre-order</span>';
    if (i.status === "soon") return '<span class="badge soon">Coming soon</span>';
    return "";
  }

  /* ---------- toast ---------- */
  var tt;
  function toast(text, href, link) {
    var t = $("#toast");
    t.innerHTML = esc(text) + (href ? ' <a href="' + href + '">' + esc(link) + "</a>" : "");
    t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  /* ================= /store/ ================= */
  var filter = "All";
  function viewList() {
    document.title = "Daksha Print Edition – printed books delivered home";
    var items = CAT.items.filter(function (i) { return i.status !== "hidden"; });
    var tags = ["All"]; items.forEach(function (i) { if (tags.indexOf(i.tag) < 0) tags.push(i.tag); });
    var shown = items.filter(function (i) { return filter === "All" || i.tag === filter; });
    var fan = items.filter(function (i) { return !i.includes; }).slice(0, 3);
    app.innerHTML =
      '<div class="wrap">' +
      '<section class="s-hero"><div class="eyebrow">The 2027 Print Edition</div>' +
      '<h1>Books made for your desk.</h1>' +
      "<p>Updated, redesigned and printed on premium paper, then delivered to your home. The free PDFs stay free in the <a href=\"/library/\">Library</a>.</p>" +
      '<div class="s-fan" aria-hidden="true">' +
      fan.map(function (i, n) {
        var pos = ["left:0;top:22%;transform:rotate(-9deg)", "left:31%;top:2%;z-index:2", "right:0;top:22%;transform:rotate(9deg)"][n];
        return '<span class="pc" style="' + pos + '"><img src="' + esc(i.cover) + '" alt=""><span>Print · 2027</span></span>';
      }).join("") + "</div></section>" +
      '<ul class="perks"><li>✦ Updated 2027</li><li>✦ Premium print</li><li>✦ No ad pages</li><li>✦ ' + (CAT.delivery ? "Delivery " + rs(CAT.delivery) : "Free delivery") + "</li><li>✦ UPI · cards · netbanking</li></ul>" +
      (open() ? "" : '<div class="closed"><b>Orders open soon.</b> We are finishing the Print Edition. Meanwhile every book is free to read in the <a href="/library/">Library</a>.</div>') +
      '<div class="chips" role="group" aria-label="Subject">' + tags.map(function (t) {
        return '<button type="button" data-tag="' + esc(t) + '" aria-pressed="' + (t === filter) + '">' + esc(t) + "</button>";
      }).join("") + "</div>" +
      '<div class="grid">' + shown.map(card).join("") + "</div></div>";
  }
  function card(i) {
    var b = buyable(i);
    return '<a class="card" href="#b/' + esc(i.id) + '"><div class="pcw">' + cover(i) + "</div>" +
      '<div class="tag">' + esc(i.tag) + "</div><h3>" + esc(i.title) + "</h3>" +
      '<div class="row"><span><span class="price">' + rs(i.price) + "</span>" + (i.mrp > i.price ? '<span class="mrp">' + rs(i.mrp) + "</span>" : "") + "</span>" +
      (b ? '<button type="button" class="mini' + (inCart(i.id) ? " in" : "") + '" data-add="' + esc(i.id) + '">' + (inCart(i.id) ? "✓ In cart" : "Add") + "</button>" : statusBadge(i)) +
      "</div></a>";
  }

  function viewBook(id) {
    var i = item(id);
    if (!i) { location.hash = ""; return; }
    document.title = i.title + " – Daksha Print Edition";
    var b = buyable(i), lib = i.pdf ? "/library/#" + i.pdf : "/library/";
    var inc = i.includes ? i.includes.map(item).filter(Boolean) : [];
    app.innerHTML = '<div class="wrap"><a class="s-back" href="#" style="margin-top:14px;display:inline-flex">← All Print Edition books</a>' +
      '<div class="bk"><div class="pcw">' + cover(i) + "</div><div>" +
      '<div class="eyebrow">' + esc(CAT.edition) + " · " + esc(i.tag) + "</div>" +
      "<h1>" + esc(i.title) + "</h1>" +
      '<p class="spec">' + esc(i.spec) + "</p>" +
      '<div class="pr"><span class="price">' + rs(i.price) + "</span>" + (i.mrp > i.price ? '<span class="mrp">' + rs(i.mrp) + '</span><span class="save">You save ' + rs(i.mrp - i.price) + "</span>" : "") + statusBadge(i) + "</div>" +
      '<p class="about">' + esc(i.about) + "</p>" +
      (inc.length ? '<p class="about">Includes: ' + inc.map(function (x) { return '<a href="#b/' + esc(x.id) + '">' + esc(x.title) + "</a>"; }).join(" + ") + "</p>" : "") +
      (b ? '<button type="button" class="gbtn wide" data-add="' + esc(i.id) + '" data-go="1">' + (i.status === "preorder" ? "Pre-order" : "Add to cart") + " · " + rs(i.price) + "</button>"
         : '<button type="button" class="gbtn wide" disabled>' + (open() ? "Coming soon" : "Orders open soon") + "</button>") +
      '<p class="ship">' + (i.status === "preorder" ? "Pre-order: " + esc(CAT.preorder_ships) : "Delivered in " + esc(CAT.ships) + " anywhere in India.") + "</p>" +
      '<div class="cmp" role="table" aria-label="Free PDF compared with Print Edition">' +
      '<div role="row"><span></span><span>Free PDF</span><span class="g">Print Edition</span></div>' +
      (CAT.compare || []).map(function (r) {
        return '<div role="row"><span>' + esc(r[0]) + "</span><span>" + esc(r[1]) + '</span><span class="g">' + esc(r[2] === "@price" ? rs(i.price) : r[2]) + "</span></div>";
      }).join("") + "</div>" +
      '<p class="freenote">Just want to read? The free PDF is in the <a href="' + lib + '">Library</a>.</p>' +
      "</div></div></div>";
    window.scrollTo(0, 0);
  }

  /* ---------- cart + checkout ---------- */
  var STATES = ["Karnataka", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Kerala",
    "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir",
    "Ladakh", "Lakshadweep", "Puducherry"];
  var FIELDS = { name: "Enter your full name.", phone: "Enter a 10-digit mobile number.", email: "Check the email address.", addr: "Enter house, street and area.", city: "Enter your town or city.", state: "Choose your state.", pin: "Enter a 6-digit PIN code." };
  function field(id, label, html) {
    return '<div class="f" id="f-' + id + '"><label for="c-' + id + '">' + label + "</label>" + html + '<div class="err">' + FIELDS[id] + "</div></div>";
  }
  function viewCart() {
    document.title = "Cart – Daksha Print Edition";
    var c = cart();
    if (!c.length) {
      app.innerHTML = '<div class="wrap"><h1 class="h1">Your cart</h1><div class="empty"><p>Your cart is empty.</p><a class="gbtn" href="#">See Print Edition books</a></div></div>';
      return;
    }
    var saved = load("daksha-ship", {});
    var sub = 0, books = 0;
    c.forEach(function (l) { var i = item(l.id); sub += i.price * l.qty; books += (i.includes ? i.includes.length : 1) * l.qty; });
    var del = Number(CAT.delivery || 0), pre = c.some(function (l) { return item(l.id).status === "preorder"; });
    app.innerHTML = '<div class="wrap"><h1 class="h1">Checkout</h1><div class="co"><div>' +
      '<div class="box"><h2>Your books</h2>' + c.map(function (l) {
        var i = item(l.id);
        return '<div class="li">' + cv(i.cover) + '<div class="t">' + esc(i.title) + "<small>" + rs(i.price) + (i.status === "preorder" ? " · pre-order" : "") + "</small></div>" +
          '<div class="qty"><button type="button" data-q="' + esc(i.id) + '" data-d="-1" aria-label="One less">−</button><span>' + l.qty + '</span><button type="button" data-q="' + esc(i.id) + '" data-d="1" aria-label="One more">+</button></div></div>';
      }).join("") + "</div>" +
      '<form class="box" id="ship" style="margin-top:16px" novalidate><h2>Delivery address</h2>' +
      '<div class="two">' + field("name", "Full name", '<input id="c-name" autocomplete="name" maxlength="60" value="' + esc(saved.name) + '">') +
      field("phone", "Mobile (WhatsApp)", '<input id="c-phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" value="' + esc(saved.phone) + '">') + "</div>" +
      field("email", "Email (for the receipt, optional)", '<input id="c-email" type="email" autocomplete="email" maxlength="80" value="' + esc(saved.email) + '">') +
      field("addr", "House, street, area, landmark", '<textarea id="c-addr" autocomplete="street-address" maxlength="240">' + esc(saved.addr) + "</textarea>") +
      '<div class="two">' + field("city", "Town / city", '<input id="c-city" autocomplete="address-level2" maxlength="60" value="' + esc(saved.city) + '">') +
      field("pin", "PIN code", '<input id="c-pin" inputmode="numeric" autocomplete="postal-code" maxlength="6" value="' + esc(saved.pin) + '">') + "</div>" +
      field("state", "State", '<select id="c-state" autocomplete="address-level1"><option value="">Choose…</option>' + STATES.map(function (s) {
        return "<option" + ((saved.state || "Karnataka") === s ? " selected" : "") + ">" + esc(s) + "</option>";
      }).join("") + "</select>") +
      "</form></div>" +
      '<div class="box" style="position:sticky;top:76px"><h2>Order summary</h2>' +
      '<div class="tot"><span>' + books + (books === 1 ? " book" : " books") + "</span><span>" + rs(sub) + "</span></div>" +
      '<div class="tot"><span>Delivery</span><span style="color:var(--s-ok);font-weight:700">' + (del ? rs(del) : "Free") + "</span></div>" +
      '<div class="tot b"><span>To pay</span><span>' + rs(sub + del) + "</span></div>" +
      (pre ? '<div class="msg info">Pre-order: ' + esc(CAT.preorder_ships) + "</div>" : "") +
      '<label class="agree"><input type="checkbox" id="agree"> <span>I agree to the <a href="/policies/terms/" target="_blank">Terms</a>, <a href="/policies/refund/" target="_blank">Refund</a> and <a href="/policies/shipping/" target="_blank">Shipping</a> policies.</span></label>' +
      '<button type="button" class="gbtn wide" id="pay" style="margin-top:12px">🔒 Pay ' + rs(sub + del) + "</button>" +
      '<div class="secure">UPI · cards · netbanking · secured by Razorpay</div>' +
      '<div id="paymsg"></div></div></div></div>';
    if (!open()) { $("#pay").disabled = true; $("#paymsg").innerHTML = '<div class="msg info">Orders open soon.</div>'; }
  }
  function form() {
    var v = {};
    ["name", "phone", "email", "addr", "city", "state", "pin"].forEach(function (k) { v[k] = ($("#c-" + k).value || "").trim(); });
    return v;
  }
  function check(v) {
    var bad = [];
    if (v.name.length < 2) bad.push("name");
    if (!/^[6-9]\d{9}$/.test(v.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""))) bad.push("phone");
    if (v.email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v.email)) bad.push("email");
    if (v.addr.length < 8) bad.push("addr");
    if (v.city.length < 2) bad.push("city");
    if (!v.state) bad.push("state");
    if (!/^[1-9]\d{5}$/.test(v.pin)) bad.push("pin");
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
  var rzpLoaded = null;
  function loadRzp() {
    if (window.Razorpay) return Promise.resolve();
    if (!rzpLoaded) rzpLoaded = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = ok;
      s.onerror = function () { rzpLoaded = null; no(new Error("Could not load the payment window. Check your internet and try again.")); };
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
  function pay() {
    var btn = $("#pay"), v = form(), bad = check(v);
    showBad(bad);
    if (bad.length) { payMsg("Please check the highlighted details."); return; }
    if (!$("#agree").checked) { payMsg("Please tick the box to agree to the policies."); return; }
    save("daksha-ship", v);
    payMsg(""); btn.disabled = true; btn.textContent = "Starting payment…";
    var reset = function () { btn.disabled = false; btn.textContent = "🔒 Pay again"; };
    track("store-checkout");
    post("/api/store/order", { cart: cart(), c: v }).then(function (o) {
      if (o.pay === "demo") return demoPay(o, reset);
      return loadRzp().then(function () {
        var r = new window.Razorpay({
          key: o.key, amount: o.amount * 100, currency: "INR", order_id: o.rzp_order,
          name: "Daksha Civils Prep", description: "Print Edition order " + o.code, image: location.origin + "/assets/img/app/icon-192.png",
          prefill: o.prefill, notes: { order: o.code }, theme: { color: "#272361" },
          handler: function (res) {
            btn.textContent = "Confirming payment…";
            post("/api/store/verify", { code: o.code, k: o.k, razorpay_order_id: res.razorpay_order_id, razorpay_payment_id: res.razorpay_payment_id, razorpay_signature: res.razorpay_signature })
              .then(function () { done(o); }, function (e) {
                // the webhook will still mark it paid if money was taken
                payMsg("We received your payment but could not confirm it here (" + esc(e.message) + "). Your order number is <b>" + esc(o.code) + "</b>. It will show as paid within a few minutes on the <a href=\"/order/?id=" + encodeURIComponent(o.code) + "&k=" + encodeURIComponent(o.k) + "\">order page</a>.");
                reset();
              });
          },
          modal: { ondismiss: function () { payMsg("Payment was not completed. No money was taken. You can try again.", "info"); reset(); } },
        });
        r.on("payment.failed", function (resp) { payMsg("Payment failed: " + esc((resp.error && resp.error.description) || "please try again") + ". No money was taken."); });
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
    $("#dno").onclick = function () { d.remove(); payMsg("Payment was not completed. No money was taken. You can try again.", "info"); reset(); };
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
    var a = e.target.closest("[data-add]");
    if (a) { e.preventDefault(); if (!inCart(a.getAttribute("data-add")) || a.hasAttribute("data-go")) addToCart(a.getAttribute("data-add")); if (a.hasAttribute("data-go")) location.hash = "cart"; else route(); return; }
    var t = e.target.closest("[data-tag]");
    if (t) { filter = t.getAttribute("data-tag"); viewList(); return; }
    var q = e.target.closest("[data-q]");
    if (q) {
      var c = load("daksha-cart", []), id = q.getAttribute("data-q");
      c.forEach(function (l) { if (l.id === id) l.qty = Math.min(10, l.qty + Number(q.getAttribute("data-d"))); });
      setCart(c.filter(function (l) { return l.qty > 0; })); viewCart(); return;
    }
    if (e.target.closest("#pay")) pay();
  }

  /* ================= /order/ ================= */
  var STEPS = [["paid", "Payment received", "paid_at"], ["sent", "Sent for printing", "sent_at"], ["shipped", "Shipped", "shipped_at"], ["delivered", "Delivered", "delivered_at"]];
  var when = function (t) { return t ? new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : ""; };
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
  function viewOrder(o, fresh) {
    var idx = { paid: 0, sent: 1, shipped: 2, delivered: 3 }[o.status];
    var extra = { problem: "There is a problem with this order. We will contact you on WhatsApp.", cancelled: "This order was cancelled.", refunded: "This order was refunded to your original payment method.", created: "Payment not received yet.", failed: "Payment did not go through." }[o.status];
    var link = courierLink(o), wa = CAT && CAT.support_whatsapp;
    document.title = "Order " + o.code + " – Daksha Print Edition";
    app.innerHTML = '<div class="wrap" style="max-width:620px">' +
      (fresh ? '<div class="ok"><div class="tick">✓</div><h1>Order placed!</h1><p>Thank you, ' + esc(o.name) + ". Keep this page: it shows your order's progress.</p></div>" : '<h1 class="h1">Order ' + esc(o.code) + "</h1>") +
      '<div class="box" style="margin-top:16px">' +
      '<div class="kv"><span>Order number</span><b>' + esc(o.code) + "</b></div>" +
      '<div class="kv"><span>Paid</span><b style="color:var(--s-ok)">' + rs(o.amount) + (o.method ? " · " + esc(String(o.method).toUpperCase()) : "") + "</b></div>" +
      '<div class="kv"><span>Books</span><b>' + o.items.map(function (l) { return esc(l.title) + " × " + l.qty; }).join("<br>") + "</b></div>" +
      '<div class="kv"><span>Deliver to</span><b>' + esc(o.city) + " " + esc(o.pin) + "</b></div></div>" +
      '<div class="box" style="margin-top:14px"><h2>Progress</h2>' +
      (extra && idx == null ? '<div class="msg info" style="margin:0 0 12px">' + extra + "</div>" : "") +
      '<ol class="tl">' + STEPS.map(function (s, n) {
        var st = idx == null ? (o[s[2]] ? "done" : "todo") : n < idx ? "done" : n === idx ? (n === 3 ? "done" : "now") : "todo";
        var p = when(o[s[2]]);
        if (s[0] === "sent" && st === "now") p += (p ? ". " : "") + "Your copy is being printed.";
        if (s[0] === "shipped" && o.awb) p += (p ? " · " : "") + esc(o.courier || "Courier") + " · " + esc(o.awb) + (link ? ' <a href="' + esc(link) + '" target="_blank" rel="noopener">Track on courier site ›</a>' : "");
        if (st === "todo" && !p) p = s[0] === "delivered" ? "Usually " + esc((CAT && CAT.ships) || "7–10 days") + " after payment." : "";
        return '<li class="' + st + '"><span class="dot">' + (st === "todo" ? "" : "✓") + "</span><div><h3>" + s[1] + "</h3><p>" + p + "</p></div></li>";
      }).join("") + "</ol></div>" +
      (wa ? '<a class="obtn wide" style="margin-top:14px" target="_blank" rel="noopener" href="https://wa.me/' + esc(wa) + "?text=" + encodeURIComponent("Hello, about my Daksha Print Edition order " + o.code) + '">Need help? Chat on WhatsApp</a>' : "") +
      '<a class="obtn wide" style="margin-top:10px" href="/library/">Keep reading the free PDFs</a>' +
      '<p class="freenote"><a href="/order/">All my orders</a></p></div>';
  }
  function viewOrders(msg) {
    var list = load("daksha-orders", []);
    document.title = "My orders – Daksha Print Edition";
    app.innerHTML = '<div class="wrap" style="max-width:620px"><h1 class="h1">My orders</h1>' +
      (list.length ? '<div class="box olist" style="margin-top:16px">' + list.map(function (x) {
        return '<a href="/order/?id=' + encodeURIComponent(x.code) + "&k=" + encodeURIComponent(x.k) + '"><span><b>' + esc(x.code) + "</b><small>" + new Date(x.t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + "</small></span><span>" + rs(x.amount) + " ›</span></a>";
      }).join("") + "</div>" : "") +
      '<form class="box" id="find" style="margin-top:16px" novalidate><h2>Find an order</h2><p style="font-size:.78rem;color:var(--s-ink2);margin:0">Ordered on another phone? Enter the order number and the mobile number used for the order.</p>' +
      '<div class="two"><div class="f"><label for="o-id">Order number</label><input id="o-id" placeholder="DK-1042" maxlength="10"></div>' +
      '<div class="f"><label for="o-ph">Mobile</label><input id="o-ph" type="tel" inputmode="numeric" maxlength="14"></div></div>' +
      '<button class="gbtn wide" style="margin-top:12px">Show order</button><div id="fmsg">' + (msg ? '<div class="msg bad">' + esc(msg) + "</div>" : "") + "</div></form>" +
      '<p class="freenote" style="margin-top:18px"><a href="/store/">Daksha Print Edition</a></p></div>';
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
    app.innerHTML = '<div class="wrap"><p class="freenote" style="padding:40px 0">Loading your order…</p></div>';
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
    if (PAGE === "store") {
      document.addEventListener("click", storeClicks);
      window.addEventListener("hashchange", function () { route(); window.scrollTo(0, 0); });
      route();
    } else { badge(); orderPage(); }
  }, function () {
    app.innerHTML = '<div class="wrap"><div class="empty"><p>Could not load the store. Check your internet and try again.</p></div></div>';
  });
})();
