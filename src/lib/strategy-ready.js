/* "Your 2027 strategy is ready", on whichever Hub page they're on (Danielle,
 * 18 Dec 2026). The strategy guide leaves a note in this browser when one is
 * being written; notifications.js calls this on every Hub page, and nothing
 * happens without that note. The bell and the email come from the Worker. */
export const STRATEGY_FLAG = "tmke-strategy-writing";
const WORDS = {
  ready: ["Your 2027 strategy is ready", "It's saved to your account and ready to read.", "Read my strategy"],
  failed: ["We couldn't finish your strategy", "Your answers are safe and it hasn't used one of your two. Please try again.", "Go back to the guide"],
};
export async function watchForStrategy(supabase, userId) {
  const note = () => { try { return JSON.parse(localStorage.getItem(STRATEGY_FLAG) || "null"); } catch (_) { return null; } };
  const look = async () => {
    const f = note(); if (!f || f.user !== userId) return;
    if (Date.now() - f.at > 60 * 60000) { localStorage.removeItem(STRATEGY_FLAG); return; }
    const { data } = await supabase.from("strategy_documents").select("id,status,opened_at").eq("id", f.id).maybeSingle();
    if (data && data.status !== "writing") { localStorage.removeItem(STRATEGY_FLAG); if (!data.opened_at) show(data); return; }
    setTimeout(look, 8000);
  };
  look();
}
function show(d) {
  const [t, p, go] = WORDS[d.status], el = document.createElement("div");
  el.setAttribute("role", "status");
  el.style.cssText = "position:fixed;right:24px;bottom:24px;z-index:900;width:min(340px,calc(100vw - 32px));box-sizing:border-box;background:#371e28;color:#fff;border-radius:6px;padding:18px 20px;font-family:'Darker Grotesque',sans-serif";
  el.innerHTML = `<b style="display:block;font-size:18px;font-weight:600;line-height:1.25;padding-right:24px">${t}</b><p style="margin:5px 0 14px;font-size:15px;line-height:1.4;color:#fff">${p}</p><a href="/account/strategy${d.status === "ready" ? "?open=" + d.id : "?go=mine"}" style="display:inline-block;background:#fff;color:#371e28;font-size:15px;font-weight:600;text-decoration:none;padding:9px 16px;border-radius:4px">${go}</a><button type="button" aria-label="Close" style="position:absolute;top:10px;right:10px;width:28px;height:28px;border:0;background:none;color:#fff;font-size:20px;line-height:1;cursor:pointer">&times;</button>`;
  el.querySelector("button").addEventListener("click", () => el.remove());
  document.body.appendChild(el);
}
