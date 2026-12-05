// GET  /api/account → { name } of the signed-in student (401 when signed out)
// DELETE /api/account → deletes the account and its saved progress for good, and signs out
import { json, accountsOn, sameOrigin, db, session, clearSession } from "../_lib.js";

export async function onRequestGet({ request, env }) {
  if (!accountsOn(env)) return json({ error: "off" }, 404);
  const sub = await session(request, env);
  if (!sub) return json({ error: "signed out" }, 401);
  const u = await (await db(env)).prepare("SELECT name FROM users WHERE sub = ?1").bind(sub).first();
  if (!u) return json({ error: "signed out" }, 401, { "Set-Cookie": clearSession });
  return json({ name: u.name || "" });
}

export async function onRequestDelete({ request, env }) {
  if (!accountsOn(env)) return json({ error: "off" }, 404);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const sub = await session(request, env);
  if (!sub) return json({ error: "signed out" }, 401);
  const D = await db(env);
  await D.batch([D.prepare("DELETE FROM progress WHERE sub = ?1").bind(sub), D.prepare("DELETE FROM users WHERE sub = ?1").bind(sub)]);
  return json({ deleted: true }, 200, { "Set-Cookie": clearSession });
}
