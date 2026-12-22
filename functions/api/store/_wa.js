// Automatic WhatsApp order messages through AiSensy (WhatsApp Business API).
// Off until Cloudflare has AISENSY_API_KEY. Campaign names (AiSensy → Campaigns → API campaign, each tied
// to an approved template) can be changed with WA_CAMPAIGN_CONFIRM / WA_CAMPAIGN_SHIPPED.
//   order_confirmed  {{1}} name  {{2}} order code  {{3}} books  {{4}} amount  {{5}} tracking link
//   order_shipped    {{1}} name  {{2}} order code  {{3}} courier  {{4}} tracking number  {{5}} tracking link
// A failed send never blocks the order: it is only logged.

const SITE = "https://dakshacivilsprep.com";

export const waOn = (env) => !!env.AISENSY_API_KEY;

export function trackLink(o) {
  return SITE + "/order/?id=" + encodeURIComponent(o.code) + "&k=" + encodeURIComponent(o.k);
}

function bookList(o) {
  let items = [];
  try { items = JSON.parse(o.items || "[]"); } catch (e) { /* keep empty */ }
  const s = items.map((l) => (l.qty > 1 ? l.qty + " × " : "") + l.title).join(", ");
  return (s || "Daksha Print Edition").slice(0, 200);
}

export async function waSend(env, campaign, o, params) {
  if (!waOn(env) || !o || !o.phone) return false;
  try {
    const r = await fetch("https://backend.aisensy.com/campaign/t1/api/v2", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apiKey: env.AISENSY_API_KEY,
        campaignName: campaign,
        destination: "91" + o.phone,
        userName: String(o.name || "Student").slice(0, 60),
        source: "daksha-store",
        templateParams: params.map((p) => String(p == null || p === "" ? "-" : p)),
      }),
    });
    if (!r.ok) console.log("whatsapp", campaign, o.code, r.status, (await r.text()).slice(0, 200));
    return r.ok;
  } catch (e) {
    console.log("whatsapp", campaign, o.code, String(e));
    return false;
  }
}

export function waConfirm(env, o) {
  return waSend(env, env.WA_CAMPAIGN_CONFIRM || "order_confirmed", o,
    [o.name, o.code, bookList(o), "₹" + o.amount, trackLink(o)]);
}

export function waShipped(env, o) {
  return waSend(env, env.WA_CAMPAIGN_SHIPPED || "order_shipped", o,
    [o.name, o.code, o.courier || "Courier", o.awb || "-", o.track_url || trackLink(o)]);
}
