// Owner only (Authorization: Bearer STORE_ADMIN_TOKEN). Used by /admin/orders/.
// GET  ?status=paid|sent|shipped|delivered|problem|unpaid|all&q=text → { orders, counts, stats }
// POST { codes: [...], status, courier?, awb?, track_url?, note? } → updates those orders
import { json, sameOrigin, odb, isAdmin } from "./_store.js";
import { waOn, waShipped } from "./_wa.js";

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

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: "off" }, 404);
  if (!isAdmin(request, env)) return json({ error: "unauthorised" }, 401);
  const u = new URL(request.url);
  const st = u.searchParams.get("status") || "paid";
  const q = String(u.searchParams.get("q") || "").trim().slice(0, 60);
  const D = await odb(env);

  let where = [], args = [];
  if (st === "unpaid") where.push("status IN ('created','failed')");
  else if (st !== "all") { where.push("status = ?" + (args.length + 1)); args.push(st); }
  else where.push("status NOT IN ('created','failed')");
  if (q) {
    const i = args.length + 1;
    where.push(`(code LIKE ?${i} OR name LIKE ?${i} OR phone LIKE ?${i} OR pin LIKE ?${i} OR city LIKE ?${i} OR awb LIKE ?${i})`);
    args.push("%" + q + "%");
  }
  const order = st === "paid" ? "created ASC" : "created DESC";   // New: oldest first, so it gets sent first
  const { results } = await D.prepare(`SELECT * FROM orders WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT 500`).bind(...args).all();

  const cr = await D.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status").all();
  const counts = {};
  for (const r of cr.results) counts[r.status] = r.n;
  const now = Date.now(), day = istDayStart(now), month = istMonthStart(now);
  const paidish = "status IN ('paid','sent','shipped','delivered','problem')";
  const t = await D.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amt FROM orders WHERE ${paidish} AND paid_at >= ?1`).bind(day).first();
  const y = await D.prepare(`SELECT COUNT(*) AS n FROM orders WHERE ${paidish} AND paid_at >= ?1 AND paid_at < ?2`).bind(day - 86400e3, day).first();
  const m = await D.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS amt, COALESCE(SUM(books),0) AS books FROM orders WHERE ${paidish} AND paid_at >= ?1`).bind(month).first();

  return json({
    orders: results.map((o) => ({ ...o, items: JSON.parse(o.items || "[]") })),   // k is kept: the owner sends students their tracking link
    counts,
    stats: { today: t.n, today_amt: t.amt, yesterday: y.n, month: m.n, month_amt: m.amt, month_books: m.books },
  });
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.DB) return json({ error: "off" }, 404);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  if (!isAdmin(request, env)) return json({ error: "unauthorised" }, 401);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const codes = Array.isArray(b.codes) ? b.codes.map(String).slice(0, 300) : [];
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
