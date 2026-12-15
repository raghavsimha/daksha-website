// GET  ?id=DK-1042&k=<key>          → the order's status (from the link the student got after paying)
// POST { id, phone }                → same, for a student who only has the order number and phone; returns k too
import { json, sameOrigin, odb, safeEq, phone10, publicOrder } from "./_store.js";

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const D = await odb(env);
  const row = await D.prepare("SELECT * FROM orders WHERE code = ?1").bind(String(u.searchParams.get("id") || "").toUpperCase()).first();
  if (!row || !safeEq(row.k, u.searchParams.get("k"))) return json({ error: "Order not found." }, 404);
  return json(publicOrder(row));
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const id = String(b.id || "").toUpperCase().replace(/\s/g, "").replace(/^DK-?/, "DK-");
  const ph = phone10(b.phone);
  const D = await odb(env);
  const row = ph ? await D.prepare("SELECT * FROM orders WHERE code = ?1").bind(id).first() : null;
  if (!row || row.phone !== ph || row.status === "created" || row.status === "failed") return json({ error: "No paid order with this number and phone." }, 404);
  return json({ ...publicOrder(row), k: row.k });
}
