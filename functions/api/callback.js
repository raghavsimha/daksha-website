// Step 2 of the admin login: GitHub sends the user back here with ?code=&state=.
// We swap the code for a token and hand it to the Decap window that opened the popup.
const ALLOWED = [
  "https://dakshacivilsprep.com",
  "https://www.dakshacivilsprep.com",
  "https://daksha-website.pages.dev",
];

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const saved = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)oauth_state=([^;]+)/);

  let status = "error";
  let payload = { error: "Login failed. Close this window and try again." };
  if (!code || !state || !saved || saved[1] !== state) {
    payload = { error: "Login expired or invalid. Close this window and try again." };
  } else {
    try {
      const r = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": "daksha-cms-auth" },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          // The Cloudflare secret was saved under the name "Secret"; GITHUB_CLIENT_SECRET wins if added later.
          client_secret: env.GITHUB_CLIENT_SECRET || env.Secret,
          code,
          redirect_uri: `${url.origin}/api/callback`,
        }),
      });
      const d = await r.json();
      if (d.access_token) {
        status = "success";
        payload = { token: d.access_token, provider: "github" };
      } else {
        payload = { error: d.error_description || d.error || "GitHub did not return a token." };
      }
    } catch (e) {
      payload = { error: "Could not reach GitHub." };
    }
  }

  const message = JSON.stringify(`authorization:github:${status}:${JSON.stringify(payload)}`).replace(/</g, "\\u003c");
  const allowed = JSON.stringify(ALLOWED);
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Daksha Admin login</title></head>
<body style="font-family:sans-serif;padding:24px">
<p id="m">${status === "success" ? "Logged in. This window will close…" : "Login failed. Close this window and try again."}</p>
<script>
(function () {
  var allowed = ${allowed};
  function receive(e) {
    if (allowed.indexOf(e.origin) === -1) return;
    window.opener.postMessage(${message}, e.origin);
    window.removeEventListener("message", receive, false);
  }
  if (!window.opener) { document.getElementById("m").textContent = "Open /admin and click Login with GitHub."; return; }
  window.addEventListener("message", receive, false);
  window.opener.postMessage("authorizing:github", "*");
})();
</script></body></html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": "oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    },
  });
}
