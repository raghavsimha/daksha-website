// Shared code for the optional student accounts and push notifications (Cloudflare Pages Functions).
// Needs (Cloudflare Pages → Settings): D1 binding DB; variables GOOGLE_CLIENT_ID, SESSION_SECRET (accounts);
// VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PUSH_ADMIN_TOKEN (push). Without them the features report "off" and the site hides them.
// Stored: Google account id (sub) + first name, the student's progress JSON, push endpoints. No email, no phone, no ads.

export const SITE = "https://dakshacivilsprep.com";
const COOKIE = "dks";
const SESSION_DAYS = 180;
export const MAX_DATA = 900 * 1024;

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}
export const accountsOn = (env) => !!(env.DB && env.GOOGLE_CLIENT_ID && env.SESSION_SECRET);
export const pushOn = (env) => !!(env.DB && env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);

// Same-origin check for state-changing requests (the session cookie is SameSite=Lax; this blocks cross-site fetches too).
export function sameOrigin(request) {
  const o = request.headers.get("Origin");
  return !o || o === new URL(request.url).origin;
}

/* ---------- D1 tables (created on first use, so setup needs no SQL step) ---------- */
let ready = null;
export function db(env) {
  if (!ready) {
    ready = env.DB.batch([
      env.DB.prepare("CREATE TABLE IF NOT EXISTS users (sub TEXT PRIMARY KEY, name TEXT, created INTEGER, seen INTEGER)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS progress (sub TEXT PRIMARY KEY, rev INTEGER NOT NULL, body TEXT NOT NULL, updated INTEGER)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS push_subs (id INTEGER PRIMARY KEY AUTOINCREMENT, endpoint TEXT UNIQUE NOT NULL, created INTEGER)"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS push_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, body TEXT, url TEXT, created INTEGER)"),
    ]).catch((e) => { ready = null; throw e; });
  }
  return ready.then(() => env.DB);
}

/* ---------- base64url ---------- */
export function b64u(buf) {
  const b = buf instanceof ArrayBuffer ? new Uint8Array(buf) : buf;
  let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unb64u(s) {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const enc = new TextEncoder();
const strB64u = (s) => b64u(enc.encode(s));

/* ---------- session cookie: "<sub>.<expiry>.<HMAC-SHA256>" ---------- */
async function hmac(secret, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
}
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export async function makeSession(env, sub) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const v = strB64u(sub) + "." + exp;
  return `${COOKIE}=${v}.${await hmac(env.SESSION_SECRET, v)}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
}
export const clearSession = `${COOKIE}=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
export async function session(request, env) {
  const m = (request.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + COOKIE + "=([^;]+)"));
  if (!m) return null;
  const p = m[1].split(".");
  if (p.length !== 3 || +p[1] < Date.now() / 1000) return null;
  if (!safeEq(await hmac(env.SESSION_SECRET, p[0] + "." + p[1]), p[2])) return null;
  try { return new TextDecoder().decode(unb64u(p[0])); } catch (e) { return null; }
}

/* ---------- Google ID token (from "Sign in with Google") ---------- */
let jwks = null, jwksAt = 0;
async function googleKeys(force) {
  if (!jwks || force || Date.now() - jwksAt > 3600e3) {
    const r = await fetch("https://www.googleapis.com/oauth2/v3/certs");
    if (!r.ok) throw new Error("google keys");
    jwks = (await r.json()).keys || []; jwksAt = Date.now();
  }
  return jwks;
}
export async function verifyGoogle(token, clientId, keysFn = googleKeys) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  let head, claims;
  try { head = JSON.parse(new TextDecoder().decode(unb64u(parts[0]))); claims = JSON.parse(new TextDecoder().decode(unb64u(parts[1]))); } catch (e) { return null; }
  if (head.alg !== "RS256") return null;
  let jwk = (await keysFn(false)).find((k) => k.kid === head.kid);
  if (!jwk) jwk = (await keysFn(true)).find((k) => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, unb64u(parts[2]), enc.encode(parts[0] + "." + parts[1]));
  const now = Date.now() / 1000;
  if (!ok || claims.aud !== clientId || !["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) ||
      !(claims.exp > now) || !(claims.iat < now + 300) || !claims.sub) return null;
  return claims;
}

/* ---------- Web Push (VAPID, RFC 8292). Pushes carry no payload: the service worker fetches /api/push/latest. ---------- */
export const PUSH_HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|web\.push\.apple\.com)$/;
let vkey = null;
async function vapidKey(env) {
  if (!vkey) {
    const pub = unb64u(env.VAPID_PUBLIC_KEY);   // uncompressed P-256 point: 0x04 | x | y
    vkey = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", d: env.VAPID_PRIVATE_KEY, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), ext: true },
      { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  }
  return vkey;
}
export async function vapidAuth(env, endpoint) {
  const aud = new URL(endpoint).origin;
  const data = strB64u(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." +
    strB64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await vapidKey(env), enc.encode(data));
  return `vapid t=${data}.${b64u(sig)}, k=${env.VAPID_PUBLIC_KEY}`;
}
