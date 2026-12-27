// Votes: "which edition do you want?" and "I'm interested" in a coming-soon printed book (poll want-<store id>). Stored per vote: poll id, a random id made on that device, the choice, the time. No name, phone or IP.
// POST { poll, choice, voter } = one vote per device; voting again changes the choice.
// GET (owner only, same key as /admin/orders/: STORE_ADMIN_TOKEN) = totals.
// The page side: wantBtn() in assets/js/store.js. The "gensci-kn" poll ended on 2026-12-27 (its box is gone; the totals stay on /admin/votes/).
import { json, sameOrigin, isAdmin } from "./store/_store.js";

const POLLS = { "gensci-kn": ["kn", "en"], "want-ieo-kannada": ["yes"], "want-ieo-english": ["yes"], "want-current-affairs-2026-kannada": ["yes"], "want-current-affairs-2026-english": ["yes"], "want-static-gk-kannada": ["yes"], "want-static-gk-english": ["yes"] };

let ready = null;
function vdb(env) {
  if (!ready) {
    ready = env.DB.prepare("CREATE TABLE IF NOT EXISTS votes (poll TEXT NOT NULL, voter TEXT NOT NULL, choice TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (poll, voter))").run()
      .catch((e) => { ready = null; throw e; });
  }
  return ready.then(() => env.DB);
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "off" }, 404);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const poll = String((b && b.poll) || ""), choice = String((b && b.choice) || ""), voter = String((b && b.voter) || "");
  if (!Object.hasOwn(POLLS, poll) || !POLLS[poll].includes(choice) || !/^[a-z0-9]{16,40}$/.test(voter)) return json({ error: "bad request" }, 400);
  const D = await vdb(env);
  await D.prepare("INSERT INTO votes (poll, voter, choice, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (poll, voter) DO UPDATE SET choice = ?3").bind(poll, voter, choice, Date.now()).run();
  return json({ ok: true });
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: "off" }, 404);
  if (!isAdmin(request, env)) return json({ error: "unauthorised" }, 401);
  const D = await vdb(env);
  const day = Date.now() - 864e5;
  const { results } = await D.prepare("SELECT poll, choice, COUNT(*) AS n, SUM(at >= ?1) AS day FROM votes GROUP BY poll, choice").bind(day).all();
  const polls = {};
  for (const id of Object.keys(POLLS)) { polls[id] = {}; for (const c of POLLS[id]) polls[id][c] = { n: 0, day: 0 }; }
  for (const r of results) if (polls[r.poll] && polls[r.poll][r.choice]) polls[r.poll][r.choice] = { n: r.n, day: r.day };
  return json({ polls });
}
