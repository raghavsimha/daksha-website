// Admin only (Authorization: Bearer PUSH_ADMIN_TOKEN). Used by /admin/push/.
// POST { title, body, url } → saves the message and returns { msg }.
// POST { msg, after } → pushes to the next batch of subscribers after id `after` → { sent, gone, next } (next null = done).
// Batches keep each call inside Cloudflare's per-request sub-request limit.
import { json, pushOn, db, vapidAuth } from "../_lib.js";

const BATCH = 40;

function admin(request, env) {
  const t = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const want = env.PUSH_ADMIN_TOKEN || "";
  if (want.length < 16 || t.length !== want.length) return false;
  let r = 0; for (let i = 0; i < t.length; i++) r |= t.charCodeAt(i) ^ want.charCodeAt(i);
  return r === 0;
}

export async function onRequestPost({ request, env }) {
  if (!pushOn(env)) return json({ error: "off" }, 404);
  if (!admin(request, env)) return json({ error: "unauthorised" }, 401);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const D = await db(env);

  if (!b.msg) {
    const title = String(b.title || "").trim().slice(0, 80), body = String(b.body || "").trim().slice(0, 200);
    let url = String(b.url || "/app/").trim();
    if (!/^\/[^/\\]/.test(url) && url !== "/") return json({ error: "url must be a page on this site, e.g. /app/#notices" }, 400);
    if (!title) return json({ error: "title needed" }, 400);
    const r = await D.prepare("INSERT INTO push_msgs (title, body, url, created) VALUES (?1, ?2, ?3, ?4)").bind(title, body, url, Date.now()).run();
    const total = await D.prepare("SELECT COUNT(*) AS n FROM push_subs").first();
    return json({ msg: r.meta.last_row_id, total: total ? total.n : 0 });
  }

  const after = Number.isInteger(b.after) ? b.after : 0;
  const { results } = await D.prepare("SELECT id, endpoint FROM push_subs WHERE id > ?1 ORDER BY id LIMIT ?2").bind(after, BATCH).all();
  let sent = 0;
  const gone = [];
  await Promise.all(results.map(async (s) => {
    try {
      const r = await fetch(s.endpoint, { method: "POST", headers: { TTL: "86400", Urgency: "normal", Authorization: await vapidAuth(env, s.endpoint), "Content-Length": "0" } });
      if (r.status === 404 || r.status === 410) gone.push(s.id); else if (r.ok) sent++;
    } catch (e) { /* network error: try again next time */ }
  }));
  if (gone.length) await D.batch(gone.map((id) => D.prepare("DELETE FROM push_subs WHERE id = ?1").bind(id)));
  return json({ sent, gone: gone.length, next: results.length === BATCH ? results[results.length - 1].id : null });
}
