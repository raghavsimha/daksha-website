// Owner alert on the owner's phone (Telegram bot) for every paid order and every payment problem.
// Off until Cloudflare has TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (tools\website\store_telegram.ps1 saves both).
// A failed alert never blocks the order: it is only logged.

const SITE = "https://dakshacivilsprep.com";

export const alertOn = (env) => !!(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);

const esc = (s) => String(s == null ? "" : s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

export async function tgSend(env, html) {
  if (!alertOn(env)) return false;
  try {
    const r = await fetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: html, parse_mode: "HTML", disable_web_page_preview: true }),
    });
    if (!r.ok) console.log("telegram", r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) {
    console.log("telegram", String(e));
    return false;
  }
}

function lines(o) {
  let items = [];
  try { items = typeof o.items === "string" ? JSON.parse(o.items || "[]") : o.items || []; } catch (e) { /* keep empty */ }
  return items.map((l) => (l.qty > 1 ? l.qty + " × " : "") + l.title).join(", ") || "-";
}

// how: "verify" | "webhook" | "check" (found by the admin "Check with Razorpay" button)
export function alertPaid(env, o, how, method) {
  const via = how === "check" ? "\n<i>Found by “Check with Razorpay”</i>" : "";
  return tgSend(env,
    "🛒 <b>New paid order " + esc(o.code) + "</b> · ₹" + esc(o.amount) + (method ? " (" + esc(method) + ")" : "") + "\n" +
    esc(o.name) + " · " + esc(o.phone) + "\n" +
    esc(o.city) + ", " + esc(o.state) + " " + esc(o.pin) + "\n" +
    "📚 " + esc(lines(o)) + via + "\n\n" +
    SITE + "/admin/orders/");
}

export function alertProblem(env, o, why) {
  return tgSend(env,
    "⚠️ <b>Order " + esc(o.code) + " needs a look</b>\n" + esc(why) + "\n" + esc(o.name) + " · " + esc(o.phone) + "\n\n" + SITE + "/admin/orders/");
}
