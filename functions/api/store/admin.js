// Owner only (Authorization: Bearer STORE_ADMIN_TOKEN). Used by /admin/orders/.
// GET  ?status=paid|sent|shipped|delivered|problem|unpaid|all&q=text → { orders, counts, stats }
// GET  ?view=sales → { rows, baskets, places, unpaid, target } for the sales graphs: no names, phones, PINs or addresses
// POST { action: "target", target: 25 } → saves the daily order target
// POST { codes: [...], status, courier?, awb?, track_url?, note? } → updates those orders
import { json, sameOrigin, odb, isAdmin, payMode, rzp, markPaid } from "./_store.js";
import { waOn, waShipped, waConfirm } from "./_wa.js";
import { alertPaid, alertProblem } from "./_notify.js";
import { onRequestGet as pinInfo } from "./pin.js";

/* "Check with Razorpay": asks Razorpay about unpaid orders. If a payment was captured but neither the
   browser nor the webhook told us (phone closed at the wrong moment, webhook missed), the order becomes paid.
   POST { action: "check", codes?: [...] }  (no codes = every unpaid order of the last 14 days, newest 40) */
async function checkRazorpay(env, D, codes, waitUntil) {
  const pay = payMode(env);
  if (pay === "off") return json({ error: "Payments are off." }, 503);
  let rows;
  if (codes.length) {
    const ph = codes.map((_, i) => "?" + (i + 1)).join(",");
    rows = (await D.prepare(`SELECT * FROM orders WHERE code IN (${ph}) AND status = 'created'`).bind(...codes).all()).results;
  } else {
    rows = (await D.prepare("SELECT * FROM orders WHERE status = 'created' AND created >= ?1 ORDER BY created DESC LIMIT 40")
      .bind(Date.now() - 14 * 86400e3).all()).results;
  }
  const out = [];
  for (const row of rows) {
    const r = { code: row.code };
    out.push(r);
    if (!row.rzp_order || row.rzp_order.startsWith("demo_") || row.mode !== pay) { r.result = "skipped"; continue; }
    let items;
    try { items = (await rzp(env, "orders/" + encodeURIComponent(row.rzp_order) + "/payments")).items || []; }
    catch (e) { r.result = "error"; r.error = e.message; continue; }
    const cap = items.find((p) => p.status === "captured");
    const auth = items.find((p) => p.status === "authorized");
    const now = Date.now(), stamp = new Date(now + 5.5 * 3600e3).toISOString().slice(0, 16).replace("T", " ");
    if (cap) {
      if (Number(cap.amount) !== row.amount * 100) {
        const why = "Paid amount " + cap.amount / 100 + " does not match order total " + row.amount + " (" + cap.id + ")";
        await D.prepare("UPDATE orders SET status = 'problem', rzp_payment = ?1, note = ?2, updated = ?3 WHERE n = ?4 AND status = 'created'").bind(cap.id, why, now, row.n).run();
        waitUntil(alertProblem(env, row, why));
        r.result = "problem";
      } else if (await markPaid(D, row, cap.id, cap.method)) {
        waitUntil(Promise.all([waConfirm(env, row), alertPaid(env, row, "check", cap.method)]));
        r.result = "paid";
      } else r.result = "already";
    } else if (auth) {
      await D.prepare("UPDATE orders SET note = ?1, updated = ?2 WHERE n = ?3").bind("Checked " + stamp + ": payment " + auth.id + " is AUTHORISED but not captured. Capture it in Razorpay, then press Check again.", now, row.n).run();
      r.result = "authorised";
    } else {
      const failed = items.filter((p) => p.status === "failed").length;
      await D.prepare("UPDATE orders SET note = ?1, updated = ?2 WHERE n = ?3").bind("Checked " + stamp + ": no payment" + (failed ? " (" + failed + " failed attempt" + (failed > 1 ? "s" : "") + ")" : "") + ".", now, row.n).run();
      r.result = "none";
      r.failed = failed;
    }
  }
  return json({ ok: true, checked: out.length, paid: out.filter((x) => x.result === "paid").length, results: out });
}

const MAX_LIST = 5000;   // newest first; /admin/orders/ cuts the list into pages
const STATUSES = ["paid", "sent", "shipped", "delivered", "problem", "cancelled", "refunded"];
const STAMP = { paid: "paid_at", sent: "sent_at", shipped: "shipped_at", delivered: "delivered_at" };

function istDayStart(now) {
  const ist = 5.5 * 3600e3;
  const d = new Date(now + ist); d.setUTCHours(0, 0, 0, 0);
  return d.getTime() - ist;
}
function istMonthStart(now) {
  const ist = 5.5 * 3600e3;
  const d = new Date(now + ist); d.setUTCDate(1); d.setUTCHours(0, 0, 0, 0);
  return d.getTime() - ist;
}

/* Sales graphs. A row is [order no., status, paid_at, books, amount, basket number, shipped_at, place number or -1, buyer number].
   unpaid = the last try of each student who never paid: [time, amount, basket number]. */
const TARGET = 25, MAX_SALES = 20000;
const settings = (D) => D.prepare("CREATE TABLE IF NOT EXISTS store_settings (k TEXT PRIMARY KEY, v TEXT)").run();
/* PIN → district from India Post, kept in D1 so each PIN is asked only once. "" = India Post does not know the PIN. */
async function findPlaces(D, pins) {
  const got = await Promise.all(pins.map(async (pin) => {
    try {
      const d = await (await pinInfo({ request: new Request("https://pin.local/?pin=" + pin) })).json();
      return d.district || !d.ok ? [pin, d.district || "", d.state || ""] : null;   // null = directory down, ask again later
    } catch (e) { return null; }
  }));
  const st = got.filter(Boolean).map((g) => D.prepare("INSERT OR REPLACE INTO pin_district (pin, district, state) VALUES (?1, ?2, ?3)").bind(...g));
  if (st.length) await D.batch(st);
}
async function sales(D, waitUntil) {
  await settings(D);
  await D.prepare("CREATE TABLE IF NOT EXISTS pin_district (pin TEXT PRIMARY KEY, district TEXT, state TEXT)").run();
  const { results } = await D.prepare(`SELECT code, status, paid_at, books, amount, items, shipped_at, pin, phone FROM orders WHERE status IN ('paid','sent','shipped','delivered','problem') AND paid_at IS NOT NULL ORDER BY paid_at DESC LIMIT ${MAX_SALES}`).all();
  const t = await D.prepare("SELECT v FROM store_settings WHERE k = 'daily_target'").first();
  const now = Date.now();
  const seen = new Map(), baskets = [], places = [], placeNo = new Map(), buyers = new Map(), missing = new Set();
  const basket = (items) => {
    const key = items || "[]";
    if (!seen.has(key)) { seen.set(key, baskets.length); baskets.push(JSON.parse(key)); }
    return seen.get(key);
  };
  const known = new Map((await D.prepare("SELECT pin, district, state FROM pin_district").all()).results.map((p) => [p.pin, p]));
  const place = (pin) => {
    const p = known.get(pin);
    if (!p) { if (/^[1-9]\d{5}$/.test(pin || "")) missing.add(pin); return -1; }
    if (!p.district) return -1;
    const key = p.district + "|" + p.state;
    if (!placeNo.has(key)) { placeNo.set(key, places.length); places.push([p.district, p.state]); }
    return placeNo.get(key);
  };
  const rows = results.map((o) => {
    if (!buyers.has(o.phone)) buyers.set(o.phone, buyers.size);
    return [o.code, o.status, o.paid_at, o.books || 0, o.amount || 0, basket(o.items), o.shipped_at || 0, place(o.pin), buyers.get(o.phone)];
  });
  if (missing.size) waitUntil(findPlaces(D, [...missing].slice(0, 20)));   // 20 at a time; the page asks again
  // a refunded or cancelled order was paid once, so that student is not "unpaid"; the last 30 minutes may still be paying
  const paid = new Set((await D.prepare("SELECT DISTINCT phone FROM orders WHERE status NOT IN ('created','failed')").all()).results.map((r) => r.phone));
  const tries = (await D.prepare(`SELECT phone, created, amount, items FROM orders WHERE status IN ('created','failed') ORDER BY created DESC LIMIT ${MAX_SALES}`).all()).results;
  const unpaid = [];
  for (const o of tries) {
    if (paid.has(o.phone)) continue;
    paid.add(o.phone);   // newest try only
    if (o.created < now - 30 * 60e3) unpaid.push([o.created, o.amount || 0, basket(o.items)]);
  }
  return json({ rows, baskets, places, unpaid, pending: missing.size, target: Number(t && t.v) || TARGET, now });
}

export async function onRequestGet({ request, env, waitUntil }) {
  if (!env.DB) return json({ error: "off" }, 404);
  if (!isAdmin(request, env)) return json({ error: "unauthorised" }, 401);
  const u = new URL(request.url);
  const st = u.searchParams.get("status") || "paid";
  const q = String(u.searchParams.get("q") || "").trim().slice(0, 60);
  const D = await odb(env);
  if (u.searchParams.get("view") === "sales") return sales(D, waitUntil);

  let where = [], args = [];
  if (st === "unpaid") where.push("status IN ('created','failed')");
  else if (st !== "all") { where.push("status = ?" + (args.length + 1)); args.push(st); }
  else where.push("status NOT IN ('created','failed')");
  if (q) {
    const i = args.length + 1;
    where.push(`(code LIKE ?${i} OR name LIKE ?${i} OR phone LIKE ?${i} OR pin LIKE ?${i} OR city LIKE ?${i} OR awb LIKE ?${i})`);
    args.push("%" + q + "%");
  }
  const { results } = await D.prepare(`SELECT * FROM orders WHERE ${where.join(" AND ")} ORDER BY COALESCE(paid_at, created) DESC, n DESC LIMIT ${MAX_LIST}`).bind(...args).all();

  const cr = await D.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status").all();
  const counts = {};
  for (const r of cr.results) counts[r.status] = r.n;
  // sales per book: the same basket is stored as the same text, so grouping keeps this small
  const sold = await D.prepare("SELECT items, status, COUNT(*) AS n FROM orders WHERE status IN ('paid','sent','shipped','delivered','problem') GROUP BY items, status").all();
  const now = Date.now(), day = istDayStart(now), month = istMonthStart(now);
  const paidish = "status IN ('paid','sent','shipped','delivered','problem')";
  const t = await D.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amt FROM orders WHERE ${paidish} AND paid_at >= ?1`).bind(day).first();
  const y = await D.prepare(`SELECT COUNT(*) AS n FROM orders WHERE ${paidish} AND paid_at >= ?1 AND paid_at < ?2`).bind(day - 86400e3, day).first();
  const m = await D.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amt, COALESCE(SUM(books),0) AS books FROM orders WHERE ${paidish} AND paid_at >= ?1`).bind(month).first();
  const all = await D.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amt, COALESCE(SUM(books),0) AS books FROM orders WHERE ${paidish}`).first();

  return json({
    orders: results.map((o) => ({ ...o, items: JSON.parse(o.items || "[]") })),   // k is kept: the owner sends students their tracking link
    counts,
    sold: sold.results.map((r) => ({ items: JSON.parse(r.items || "[]"), status: r.status, n: r.n })),
    more: results.length === MAX_LIST,
    stats: { today: t.n, today_amt: t.amt, yesterday: y.n, month: m.n, month_amt: m.amt, month_books: m.books, total: all.n, total_amt: all.amt, total_books: all.books },
  });
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.DB) return json({ error: "off" }, 404);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  if (!isAdmin(request, env)) return json({ error: "unauthorised" }, 401);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const codes = Array.isArray(b.codes) ? b.codes.map(String).slice(0, 300) : [];
  if (b.action === "target") {
    const n = Number(b.target);
    if (!Number.isInteger(n) || n < 1 || n > 9999) return json({ error: "The target must be a whole number from 1 to 9999." }, 400);
    const D = await odb(env);
    await settings(D);
    await D.prepare("INSERT INTO store_settings (k, v) VALUES ('daily_target', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1").bind(String(n)).run();
    return json({ ok: true, target: n });
  }
  if (b.action === "check") return checkRazorpay(env, await odb(env), codes.slice(0, 40), waitUntil);
  if (!codes.length) return json({ error: "no orders chosen" }, 400);
  if (b.status && !STATUSES.includes(b.status)) return json({ error: "bad status" }, 400);

  const D = await odb(env);
  const now = Date.now();
  const sets = ["updated = ?1"], args = [now];
  const add = (sql, v) => { args.push(v); sets.push(sql + " = ?" + args.length); };
  if (b.status) {
    add("status", b.status);
    if (STAMP[b.status]) sets.push(`${STAMP[b.status]} = COALESCE(${STAMP[b.status]}, ?1)`);
  }
  for (const f of ["courier", "awb", "note"]) if (typeof b[f] === "string") add(f, b[f].trim().slice(0, 200) || null);
  if (typeof b.track_url === "string") {
    const t = b.track_url.trim();
    if (t && !/^https:\/\/[^\s"<>]+$/.test(t)) return json({ error: "Tracking link must start with https://" }, 400);
    add("track_url", t || null);
  }
  // orders moving into "shipped" now get the automatic WhatsApp (only once: not if they were shipped already)
  let toShip = [];
  if (b.status === "shipped" && waOn(env)) {
    const ph = codes.map((_, i) => "?" + (i + 1)).join(",");
    const before = await D.prepare(`SELECT code FROM orders WHERE code IN (${ph}) AND status NOT IN ('created','failed','shipped')`).bind(...codes).all();
    toShip = before.results.map((r) => r.code);
  }
  const stmts = codes.map((c) => D.prepare(`UPDATE orders SET ${sets.join(", ")} WHERE code = ?${args.length + 1} AND status NOT IN ('created','failed')`).bind(...args, c));
  const res = await D.batch(stmts);
  let wa = 0;
  if (toShip.length) {
    const ph = toShip.map((_, i) => "?" + (i + 1)).join(",");
    const rows = await D.prepare(`SELECT * FROM orders WHERE code IN (${ph}) AND status = 'shipped'`).bind(...toShip).all();
    wa = rows.results.length;
    waitUntil(Promise.all(rows.results.map((o) => waShipped(env, o))));
  }
  return json({ ok: true, changed: res.reduce((s, r) => s + (r.meta.changes || 0), 0), whatsapp: wa });
}
