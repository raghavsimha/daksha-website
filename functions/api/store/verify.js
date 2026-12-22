// POST { code, k, razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Called by the store page right after Razorpay Checkout succeeds. Checks Razorpay's signature
// (HMAC-SHA256 of "order_id|payment_id" with the key secret) before marking the order paid.
// The webhook does the same from Razorpay's side, so a closed browser still ends as a paid order.
import { json, sameOrigin, payMode, odb, hmacHex, safeEq, markPaid, rzp } from "./_store.js";
import { waConfirm } from "./_wa.js";
import { alertPaid } from "./_notify.js";

export async function onRequestPost({ request, env, waitUntil }) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const D = await odb(env);
  const row = await D.prepare("SELECT * FROM orders WHERE code = ?1").bind(String(b.code || "")).first();
  if (!row || !safeEq(row.k, b.k)) return json({ error: "Order not found." }, 404);
  if (row.status !== "created") return json({ ok: true, status: row.status });

  const pay = payMode(env);
  if (pay === "demo" && row.mode === "demo") {
    if (await markPaid(D, row, "demo_pay_" + row.code, "demo")) waitUntil(alertPaid(env, row, "verify", "demo"));
    return json({ ok: true, status: "paid" });
  }
  if (pay !== "live" && pay !== "test") return json({ error: "Payments are not switched on." }, 503);

  const oid = String(b.razorpay_order_id || ""), pid = String(b.razorpay_payment_id || "");
  if (oid !== row.rzp_order) return json({ error: "Payment does not match this order." }, 400);
  const want = await hmacHex(env.RAZORPAY_KEY_SECRET, oid + "|" + pid);
  if (!safeEq(want, String(b.razorpay_signature || ""))) return json({ error: "Payment could not be verified." }, 400);

  let method = null;
  try { const p = await rzp(env, "payments/" + encodeURIComponent(pid)); method = p.method || null; } catch (e) { /* method is only for display */ }
  if (await markPaid(D, row, pid, method)) waitUntil(Promise.all([waConfirm(env, row), alertPaid(env, row, "verify", method)]));
  return json({ ok: true, status: "paid" });
}
