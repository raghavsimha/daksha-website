// POST { credential } — the ID token from "Sign in with Google". Verifies it with Google's keys and starts a session.
// Saves only the Google account id and first name (no email).
import { json, accountsOn, sameOrigin, db, verifyGoogle, makeSession } from "../_lib.js";

export async function onRequestPost({ request, env }) {
  if (!accountsOn(env)) return json({ error: "off" }, 404);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  let claims = null;
  try { claims = await verifyGoogle(body && body.credential, env.GOOGLE_CLIENT_ID); } catch (e) { return json({ error: "google" }, 502); }
  if (!claims) return json({ error: "invalid" }, 401);
  const name = String(claims.given_name || claims.name || "").slice(0, 60);
  const now = Date.now();
  const D = await db(env);
  await D.prepare("INSERT INTO users (sub, name, created, seen) VALUES (?1, ?2, ?3, ?3) ON CONFLICT(sub) DO UPDATE SET name = ?2, seen = ?3")
    .bind(claims.sub, name, now).run();
  return json({ name }, 200, { "Set-Cookie": await makeSession(env, claims.sub) });
}
