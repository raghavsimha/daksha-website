// POST   { endpoint } → saves a browser's push address (anonymous: no account, no keys needed because pushes carry no data)
// DELETE { endpoint } → removes it
import { json, pushOn, sameOrigin, db, PUSH_HOSTS } from "../_lib.js";

async function endpointOf(request) {
  try {
    const b = await request.json(), e = String(b && b.endpoint || "");
    const u = new URL(e);
    return e.length < 1024 && u.protocol === "https:" && PUSH_HOSTS.test(u.hostname) ? e : null;
  } catch (x) { return null; }
}

export async function onRequestPost({ request, env }) {
  if (!pushOn(env)) return json({ error: "off" }, 404);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const e = await endpointOf(request);
  if (!e) return json({ error: "bad endpoint" }, 400);
  await (await db(env)).prepare("INSERT OR IGNORE INTO push_subs (endpoint, created) VALUES (?1, ?2)").bind(e, Date.now()).run();
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  if (!pushOn(env)) return json({ error: "off" }, 404);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const e = await endpointOf(request);
  if (e) await (await db(env)).prepare("DELETE FROM push_subs WHERE endpoint = ?1").bind(e).run();
  return json({ ok: true });
}
