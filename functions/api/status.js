// Which optional features are switched on. The site shows "Sign in with Google" / notifications only when they are.
import { json, accountsOn, pushOn } from "./_lib.js";

export function onRequestGet({ env }) {
  return json({
    accounts: accountsOn(env),
    google_client_id: accountsOn(env) ? env.GOOGLE_CLIENT_ID : null,
    push: pushOn(env),
    vapid_public: pushOn(env) ? env.VAPID_PUBLIC_KEY : null,
  }, 200, { "Cache-Control": "public, max-age=300" });
}
