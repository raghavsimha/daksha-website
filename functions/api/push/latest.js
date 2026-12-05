// The newest notification text; the service worker reads it when a (data-less) push arrives.
import { json, pushOn, db } from "../_lib.js";

export async function onRequestGet({ env }) {
  if (!pushOn(env)) return json({ error: "off" }, 404);
  const m = await (await db(env)).prepare("SELECT id, title, body, url FROM push_msgs ORDER BY id DESC LIMIT 1").first();
  return json(m || {});
}
