// The signed-in student's progress (the same localStorage keys as the backup code).
// GET → { rev, data }   (rev 0 and data null when nothing is saved yet)
// PUT { base, data } → { rev }   only if base is still the saved rev; otherwise 409 with the newer copy, so the device merges first.
import { json, accountsOn, sameOrigin, db, session, MAX_DATA } from "../_lib.js";

async function who(request, env) {
  if (!accountsOn(env)) return [null, json({ error: "off" }, 404)];
  const sub = await session(request, env);
  return sub ? [sub, null] : [null, json({ error: "signed out" }, 401)];
}

export async function onRequestGet({ request, env }) {
  const [sub, err] = await who(request, env); if (err) return err;
  const row = await (await db(env)).prepare("SELECT rev, body FROM progress WHERE sub = ?1").bind(sub).first();
  return json(row ? { rev: row.rev, data: JSON.parse(row.body) } : { rev: 0, data: null });
}

export async function onRequestPut({ request, env }) {
  const [sub, err] = await who(request, env); if (err) return err;
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const text = await request.text();
  if (text.length > MAX_DATA) return json({ error: "too large" }, 413);
  let b;
  try { b = JSON.parse(text); } catch (e) { return json({ error: "bad request" }, 400); }
  if (!b || typeof b.data !== "object" || Array.isArray(b.data) || !Number.isInteger(b.base)) return json({ error: "bad request" }, 400);
  const clean = {};
  for (const k of Object.keys(b.data)) if (/^daksha-[a-z]+$/.test(k)) clean[k] = b.data[k];
  const body = JSON.stringify(clean), now = Date.now(), D = await db(env);
  const r = b.base === 0
    ? await D.prepare("INSERT INTO progress (sub, rev, body, updated) VALUES (?1, 1, ?2, ?3) ON CONFLICT(sub) DO NOTHING").bind(sub, body, now).run()
    : await D.prepare("UPDATE progress SET rev = rev + 1, body = ?2, updated = ?3 WHERE sub = ?1 AND rev = ?4").bind(sub, body, now, b.base).run();
  if (!r.meta || !r.meta.changes) {
    const row = await D.prepare("SELECT rev, body FROM progress WHERE sub = ?1").bind(sub).first();
    return json({ error: "conflict", rev: row ? row.rev : 0, data: row ? JSON.parse(row.body) : null }, 409);
  }
  return json({ rev: b.base + 1 });
}
