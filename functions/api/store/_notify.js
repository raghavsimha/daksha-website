// Owner alert on the owner's phone (Telegram bot) for every paid order and every payment problem.
// Off until Cloudflare has TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (tools\website\store_telegram.ps1 saves both).
// TELEGRAM_CHAT_ID_2 (optional) is a second person who gets the same alerts (tools\website\store_telegram_add.ps1).
// A failed alert never blocks the order: it is only logged.

const SITE = "https://dakshacivilsprep.com";

export const alertOn = (env) => !!(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);

const esc = (s) => String(s == null ? "" : s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

async function sendOne(env, chat, html) {
  try {
    const r = await fetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: html, parse_mode: "HTML", disable_web_page_preview: true }),
    });
    if (!r.ok) console.log("telegram", r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) {
    console.log("telegram", String(e));
    return false;
  }
}

// Every receiver gets the message on its own: one failing (bot blocked) does not stop the other.
export async function tgSend(env, html) {
  if (!alertOn(env)) return false;
  const chats = [...new Set([env.TELEGRAM_CHAT_ID, env.TELEGRAM_CHAT_ID_2].map((c) => String(c || "").trim()).filter(Boolean))];
  const sent = await Promise.all(chats.map((c) => sendOne(env, c, html)));
  return sent.some(Boolean);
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
