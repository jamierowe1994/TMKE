/* The 2027 strategy guide on the site (Danielle, 18 Dec 2026), for
 * src/pages/account/strategy.astro. The guide itself is made in
 * docs/strategy-guide-2027 (publish.mjs puts it in public/strategy-2027); this
 * is what connects it to the member's account, as window.GUIDE_HUB:
 *
 *   docs, left, team       the strategies written for them, newest first, how
 *                          many more they can have, and whether it's a team login
 *   saveAnswers(A)         keep their worksheets: in this browser at once
 *                          (the guide does that), on the account a moment later
 *   start({answers, ...})  have a strategy written (worker/src/strategy.js).
 *                          It carries on if the page is closed
 *   opened(id)             they've read it, so no email is needed
 *   have                   {keys, brands, print}: their services, their brands and
 *                          whether they have print packs (the support pop-out)
 *   onSettled(doc)         set by the guide: one that was being written is
 *                          ready, or couldn't be finished
 */
import { supabase } from "./supabase.js";
import { STRATEGY_FLAG } from "./strategy-ready.js";

const WORKER = (import.meta.env.PUBLIC_R2_WORKER_URL || "").replace(/\/+$/, "");
const SLUG = "marketing-strategy-2027";   // their worksheets, in guide_answers
const PAGE = "/account/strategy";

async function token() { const { data } = await supabase.auth.getSession(); return data?.session?.access_token || ""; }
async function api(path, body) {
  const r = await fetch(WORKER + path, { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + (await token()), ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "HTTP " + r.status), { say: j.error || "", full: !!j.full });
  return j;
}

export async function startGuide({ js }) {
  const { data: { session } } = await supabase.auth.getSession();
  const { data: { user } } = session ? await supabase.auth.getUser() : { data: { user: null } };
  if (!user) { location.replace("/login?next=" + encodeURIComponent(PAGE + location.search)); return; }

  // Their worksheets: this browser's copy or the account's, whichever was changed last.
  const KEY = "tmke-strategy-2027:" + user.id;
  let local = {}; try { local = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (_) {}
  const [saved, mine] = await Promise.all([
    supabase.from("guide_answers").select("answers").eq("user_id", user.id).eq("guide_slug", SLUG).maybeSingle(),
    api("/ai/strategy").catch((e) => { console.error("[strategy]", e.message); return null; }),
  ]);
  if (saved.error && !Object.keys(local).length) throw new Error("answers: " + saved.error.message);   // never open it looking empty when it isn't
  const theirs = saved.data?.answers || {};
  const useLocal = (local._at || 0) > (theirs._at || 0);
  if (!useLocal && Object.keys(theirs).length) try { localStorage.setItem(KEY, JSON.stringify(theirs)); } catch (_) {}

  let waiting = null, timer = null;
  async function push() {
    if (!waiting) return; const a = waiting; waiting = null; clearTimeout(timer);
    const { error } = await supabase.from("guide_answers").upsert({ user_id: user.id, guide_slug: SLUG, answers: a }, { onConflict: "user_id,guide_slug" });
    if (error) { console.warn("[strategy] worksheets not saved to the account yet:", error.message); if (!waiting) { waiting = a; timer = setTimeout(push, 15000); } }   // still in this browser; tries again
  }
  const keep = (a) => { waiting = JSON.parse(JSON.stringify(a)); clearTimeout(timer); timer = setTimeout(push, 900); };
  if (useLocal) keep(local);
  addEventListener("pagehide", push);
  document.addEventListener("visibilitychange", () => { if (document.hidden) push(); });

  const HUB = window.GUIDE_HUB = {
    docs: mine?.docs || [], left: mine ? mine.left : 2, team: !!mine?.team, onSettled() {},
    saveAnswers: keep,
    async start(b) {
      await push();
      const r = await api("/ai/strategy", b);
      HUB.docs = [r.doc, ...HUB.docs.filter((d) => d.id !== r.doc.id)]; HUB.left = r.left;
      watch(); return r.doc;
    },
    opened(id) {
      const d = HUB.docs.find((x) => x.id === id); if (!d || d.opened_at) return;
      d.opened_at = new Date().toISOString(); clearFlag(id);
      api("/ai/strategy/opened", { id }).catch((e) => { d.opened_at = null; console.warn("[strategy]", e.message); });
    },
  };
  const clearFlag = (id) => { try { const f = JSON.parse(localStorage.getItem(STRATEGY_FLAG) || "null"); if (!id || (f && f.id === id)) localStorage.removeItem(STRATEGY_FLAG); } catch (_) {} };

  // Look every few seconds while one is being written.
  let looking = null;
  function watch() {
    const w = HUB.docs.find((d) => d.status === "writing"); clearTimeout(looking); if (!w) return;
    try { localStorage.setItem(STRATEGY_FLAG, JSON.stringify({ id: w.id, user: user.id, at: Date.parse(w.created_at) })); } catch (_) {}
    looking = setTimeout(async () => {
      try {
        const r = await api("/ai/strategy"), d = r.docs.find((x) => x.id === w.id);
        if (d) { HUB.docs = r.docs; HUB.left = r.left; }
        if (d && d.status !== "writing") { HUB.onSettled(d); return; }
      } catch (e) { console.warn("[strategy]", e.message); }
      watch();
    }, 4000);
  }

  // What they already have, for Find the Right Marketing Support. The guide doesn't wait for it.
  api("/ai/strategy?have=1").then((r) => { HUB.have = r; }).catch((e) => console.warn("[strategy] couldn't read what they have:", e.message));

  window.GUIDE_KEY = KEY;
  await new Promise((ok, no) => { const s = document.createElement("script"); s.src = js; s.onload = ok; s.onerror = () => no(new Error("The guide didn't load")); document.body.appendChild(s); });
  watch();
  return { opening: new URLSearchParams(location.search) };
}
