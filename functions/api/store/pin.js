/* GET /api/store/pin?pin=577005 -> { pin, ok, place, district, state }
   Looks the PIN code up in India Post's directory (api.postalpincode.in), cached for 30 days.
   If that service is down, it still answers from the PIN's first digits (state only). Only the PIN is sent, nothing about the student. */
const ZONE = [
  [11, 11, "Delhi"], [12, 13, "Haryana"], [14, 16, "Punjab"], [17, 17, "Himachal Pradesh"], [18, 19, "Jammu and Kashmir"],
  [20, 28, "Uttar Pradesh"], [30, 34, "Rajasthan"], [36, 39, "Gujarat"], [40, 44, "Maharashtra"], [45, 48, "Madhya Pradesh"],
  [49, 49, "Chhattisgarh"], [50, 50, "Telangana"], [51, 53, "Andhra Pradesh"], [56, 59, "Karnataka"], [60, 64, "Tamil Nadu"],
  [67, 69, "Kerala"], [70, 74, "West Bengal"], [75, 77, "Odisha"], [78, 78, "Assam"], [79, 79, "North East India"],
  [80, 85, "Bihar"], [82, 83, "Jharkhand"],
];
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } });

export async function onRequestGet({ request }) {
  const pin = new URL(request.url).searchParams.get("pin") || "";
  if (!/^[1-9]\d{5}$/.test(pin)) return json({ error: "Enter a 6-digit PIN code." }, 400);
  const two = +pin.slice(0, 2), z = ZONE.find((r) => two >= r[0] && two <= r[1]);
  let out = { pin, ok: !!z, place: "", district: "", state: z ? z[2] : "" };
  try {
    const r = await fetch("https://api.postalpincode.in/pincode/" + pin, { cf: { cacheTtl: 2592000, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
    const d = (await r.json())[0];
    if (d && d.Status === "Success" && d.PostOffice && d.PostOffice.length) {
      const p = d.PostOffice.find((x) => x.DeliveryStatus === "Delivery") || d.PostOffice[0];
      out = { pin, ok: true, place: p.Block && p.Block !== "NA" ? p.Block : p.Name, district: p.District, state: p.State };
    } else if (d && d.Status === "Error") out.ok = false;
  } catch (e) { /* directory down: keep the state from the PIN's first digits */ }
  return json(out);
}
