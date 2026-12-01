// TEMPORARY diagnostic: reports only whether the OAuth keys exist and their length (never the values).
export async function onRequestGet({ env }) {
  const s = env.GITHUB_CLIENT_SECRET;
  const body = {
    id_set: !!env.GITHUB_CLIENT_ID,
    id_ok: env.GITHUB_CLIENT_ID === "Ov23li6D9d722QBrJK6D",
    secret_set: !!s,
    secret_len: s ? s.length : 0,
    secret_trimmed_len: s ? s.trim().length : 0,
    secret_hex_only: s ? /^[0-9a-f]+$/.test(s.trim()) : false,
    env_names: Object.keys(env).filter((k) => k !== "ASSETS").sort(),
  };
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
