// Daksha Print Edition store: shared code for the order, payment and admin Functions.
// Needs (Cloudflare Pages → Settings → Variables and Secrets):
//   DB                      D1 binding (already used by accounts)
//   RAZORPAY_KEY_ID         rzp_test_… or rzp_live_…
//   RAZORPAY_KEY_SECRET     secret for that key
//   RAZORPAY_WEBHOOK_SECRET the secret typed when adding the webhook in Razorpay
//   STORE_ADMIN_TOKEN       owner's password for /admin/orders/ (16+ characters)
//   STORE_DEMO = "1"        local testing only: fake payments when there are no Razorpay keys
// Prices are never taken from the browser: they come from /data/store.json on the server.
import { json, sameOrigin, b64u } from "../_lib.js";

export { json, sameOrigin };

export const payMode = (env) =>
  env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET
    ? (String(env.RAZORPAY_KEY_ID).startsWith("rzp_live_") ? "live" : "test")
    : env.STORE_DEMO === "1" ? "demo" : "off";

/* ---------- catalogue (same file the store page reads) ---------- */
export async function catalog(request, env) {
  const url = new URL("/data/store.json", request.url);
  const r = env.ASSETS ? await env.ASSETS.fetch(url) : await fetch(url);
  if (!r.ok) throw new Error("catalog");
  const text = (await r.text()).replace(/^﻿/, "");
  return JSON.parse(text);
}

/* ---------- D1 table (created on first use) ---------- */
let ready = null;
export function odb(env) {
  if (!env.DB) throw new Error("no DB");
  if (!ready) {
    ready = env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS orders (
        n INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE, k TEXT, status TEXT NOT NULL,
        name TEXT, phone TEXT, email TEXT, addr TEXT, city TEXT, state TEXT, pin TEXT,
        items TEXT, books INTEGER, amount INTEGER, mode TEXT,
        rzp_order TEXT, rzp_payment TEXT, method TEXT,
        courier TEXT, awb TEXT, track_url TEXT, note TEXT,
        created INTEGER, updated INTEGER, paid_at INTEGER, sent_at INTEGER, shipped_at INTEGER, delivered_at INTEGER)`),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS orders_status ON orders (status, created)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS orders_rzp ON orders (rzp_order)"),
    ]).catch((e) => { ready = null; throw e; });
  }
  return ready.then(() => env.DB);
}

/* ---------- small helpers ---------- */
const enc = new TextEncoder();
export async function hmacHex(secret, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}
export function safeEq(a, b) {
  a = String(a || ""); b = String(b || "");
  if (!a || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export const randKey = () => b64u(crypto.getRandomValues(new Uint8Array(12)));
export const clean = (s, max) => String(s == null ? "" : s).replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
export function phone10(s) {
  const d = String(s || "").replace(/\D/g, "").replace(/^(91|0)(?=[6-9]\d{9}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : "";
}

export function isAdmin(request, env) {
  const t = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const want = env.STORE_ADMIN_TOKEN || "";
  return want.length >= 16 && safeEq(t, want);
}

/* ---------- Razorpay REST ---------- */
export async function rzp(env, path, body) {
  const r = await fetch("https://api.razorpay.com/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Basic " + btoa(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d.error && d.error.description) || "razorpay " + r.status);
  return d;
}

/* Marks an order paid (idempotent). Used by verify (browser) and the webhook (server to server). */
export async function markPaid(D, row, paymentId, method) {
  if (row.status !== "created") return false;
  const now = Date.now();
  const r = await D.prepare("UPDATE orders SET status = 'paid', rzp_payment = ?1, method = ?2, paid_at = ?3, updated = ?3 WHERE n = ?4 AND status = 'created'")
    .bind(paymentId || null, method || null, now, row.n).run();
  return (r.meta && r.meta.changes) > 0;   // true only for the call that really marked it (verify and webhook can race)
}

/* What the student may see about an order: no full address, no payment ids. */
export function publicOrder(o) {
  return {
    code: o.code, status: o.status, name: (o.name || "").split(" ")[0], city: o.city, pin: o.pin,
    items: JSON.parse(o.items || "[]"), books: o.books, amount: o.amount, method: o.method, payment: o.rzp_payment || "",
    courier: o.courier, awb: o.awb, track_url: o.track_url,
    created: o.created, paid_at: o.paid_at, sent_at: o.sent_at, shipped_at: o.shipped_at, delivered_at: o.delivered_at,
  };
}
