// GET  → { pay: "live" | "test" | "demo" | "off", key } so the page knows if it can take payments.
// POST { cart: [{ id, qty }], c: { name, phone, email, addr, city, state, pin } }
//   → checks the cart against /data/store.json, saves the order (status "created" = not paid yet),
//     creates the Razorpay order and returns what Razorpay Checkout needs.
import { json, sameOrigin, payMode, catalog, odb, clean, phone10, randKey, rzp } from "./_store.js";

const STATES = ["Karnataka", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh",
  "Lakshadweep", "Puducherry"];

export async function onRequestGet({ env }) {
  const pay = payMode(env);
  return json({ pay, key: pay === "live" || pay === "test" ? env.RAZORPAY_KEY_ID : null });
}

export async function onRequestPost({ request, env }) {
  const pay = payMode(env);
  if (pay === "off" || !env.DB) return json({ error: "Payments are not switched on yet." }, 503);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }

  const cat = await catalog(request, env);
  if (!cat.open && pay !== "demo") return json({ error: "The store is not open for orders yet." }, 403);
  const byId = Object.fromEntries((cat.items || []).map((i) => [i.id, i]));

  // cart: server prices only
  const lines = [];
  let total = 0, books = 0;
  const seen = new Set();
  for (const l of Array.isArray(b.cart) ? b.cart.slice(0, 20) : []) {
    const it = byId[l && l.id];
    const qty = Math.floor(Number(l && l.qty));
    if (!it || seen.has(it.id) || !(qty >= 1 && qty <= 10)) return json({ error: "Your cart has an item that is no longer available. Please check it again." }, 400);
    if (it.status !== "available" && it.status !== "preorder") return json({ error: it.title + " cannot be ordered right now." }, 400);
    seen.add(it.id);
    const per = it.includes ? it.includes.length : 1;
    lines.push({ id: it.id, title: it.title, qty, price: it.price, includes: it.includes ? it.includes.map((x) => (byId[x] || {}).title || x) : undefined, preorder: it.status === "preorder" || undefined });
    total += it.price * qty; books += per * qty;
  }
  if (!lines.length) return json({ error: "Your cart is empty." }, 400);
  const delivery = Number(cat.delivery || 0);
  total += delivery;

  // customer
  const c = b.c || {};
  const o = {
    name: clean(c.name, 60), phone: phone10(c.phone), email: clean(c.email, 80).toLowerCase(),
    addr: clean(c.addr, 240), city: clean(c.city, 60), state: clean(c.state, 60), pin: String(c.pin || "").replace(/\D/g, ""),
  };
  const bad = [];
  if (o.name.length < 2) bad.push("name");
  if (!o.phone) bad.push("phone");
  if (o.email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(o.email)) bad.push("email");
  if (o.addr.length < 8) bad.push("addr");
  if (o.city.length < 2) bad.push("city");
  if (!STATES.includes(o.state)) bad.push("state");
  if (!/^[1-9]\d{5}$/.test(o.pin)) bad.push("pin");
  if (bad.length) return json({ error: "Please check the highlighted details.", fields: bad }, 400);

  const D = await odb(env);
  const now = Date.now(), k = randKey();
  const ins = await D.prepare(`INSERT INTO orders (k, status, name, phone, email, addr, city, state, pin, items, books, amount, mode, created, updated)
    VALUES (?1, 'created', ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?13)`)
    .bind(k, o.name, o.phone, o.email || null, o.addr, o.city, o.state, o.pin, JSON.stringify(lines), books, total, pay, now).run();
  const n = ins.meta.last_row_id, code = "DK-" + (1000 + n);

  let rzpOrder = "demo_" + code;
  if (pay === "live" || pay === "test") {
    try {
      const r = await rzp(env, "orders", { amount: total * 100, currency: "INR", receipt: code, notes: { order: code, books: String(books) } });
      rzpOrder = r.id;
    } catch (e) {
      await D.prepare("UPDATE orders SET status = 'failed', note = ?1, updated = ?2 WHERE n = ?3").bind("Razorpay: " + e.message, Date.now(), n).run();
      return json({ error: "Could not start the payment. Please try again in a minute." }, 502);
    }
  }
  await D.prepare("UPDATE orders SET code = ?1, rzp_order = ?2 WHERE n = ?3").bind(code, rzpOrder, n).run();

  return json({
    code, k, pay, amount: total, delivery, books, lines,
    key: pay === "demo" ? null : env.RAZORPAY_KEY_ID, rzp_order: rzpOrder,
    prefill: { name: o.name, contact: "+91" + o.phone, email: o.email || undefined },
  });
}
