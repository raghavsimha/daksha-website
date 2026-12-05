import { json, sameOrigin, clearSession } from "../_lib.js";

export function onRequestPost({ request }) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  return json({ ok: true }, 200, { "Set-Cookie": clearSession });
}
