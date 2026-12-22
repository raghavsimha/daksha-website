// Razorpay → our server. In the Razorpay Dashboard: Settings → Webhooks → Add:
//   URL  https://dakshacivilsprep.com/api/store/webhook
//   Secret = RAZORPAY_WEBHOOK_SECRET, events: payment.captured, order.paid
// Marks the matching order paid even if the student closed the page before the browser could tell us.
import { json, odb, hmacHex, safeEq, markPaid } from "./_store.js";
import { waConfirm } from "./_wa.js";
import { alertPaid, alertProblem } from "./_notify.js";

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.RAZORPAY_WEBHOOK_SECRET || !env.DB) return json({ error: "off" }, 404);
  const body = await request.text();
  const want = await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, body);
  if (!safeEq(want, request.headers.get("X-Razorpay-Signature"))) return json({ error: "signature" }, 401);

  let ev;
  try { ev = JSON.parse(body); } catch (e) { return json({ error: "bad body" }, 400); }
  if (ev.event !== "payment.captured" && ev.event !== "order.paid") return json({ ok: true, ignored: ev.event });
  const p = ev.payload && ev.payload.payment && ev.payload.payment.entity;
  if (!p || !p.order_id) return json({ ok: true, ignored: "no order" });

  const D = await odb(env);
  const row = await D.prepare("SELECT * FROM orders WHERE rzp_order = ?1").bind(p.order_id).first();
  if (!row) return json({ ok: true, ignored: "unknown order" });
  if (Number(p.amount) !== row.amount * 100) {
    if (row.status === "problem") return json({ ok: true, mismatch: true });   // payment.captured + order.paid both arrive
    const why = "Paid amount " + p.amount / 100 + " does not match order total " + row.amount;
    await D.prepare("UPDATE orders SET status = 'problem', note = ?1, updated = ?2 WHERE n = ?3").bind(why, Date.now(), row.n).run();
    waitUntil(alertProblem(env, row, why));
    return json({ ok: true, mismatch: true });
  }
  if (await markPaid(D, row, p.id, p.method)) waitUntil(Promise.all([waConfirm(env, row), alertPaid(env, row, "webhook", p.method)]));
  return json({ ok: true });
}
