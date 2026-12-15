/* Worksheet answers (Danielle, 15 Dec 2026): what a member types into a
 * strategy course's worksheets, kept on their account (guide_answers,
 * supabase/guide_answers.sql) so it follows them to any device and the
 * Planner can show it. A copy stays in this browser too: it's what the
 * training account and anyone signed out use, and it carries answers typed
 * before the table existed up to the account the first time it's there.
 *
 *   loadAnswers(slug)          the answers: the account's, laid over this
 *                              browser's; this browser's alone when signed out
 *   saveAnswers(slug, a)       keep them, here at once and on the account
 *                              a moment after the last change
 *   answersSummaryHtml(lessons, a)   every worksheet's answers, read-only,
 *                              as the course's last part and the Planner show
 */
import { supabase } from "./supabase.js";
import { isDemo } from "./demo.js";

const KEY = (slug) => `tmke-sheet:${slug}`;
export function localAnswers(slug) {
  try { return JSON.parse(localStorage.getItem(KEY(slug)) || "{}") || {}; } catch (_) { return {}; }
}
function storeLocal(slug, a) { try { localStorage.setItem(KEY(slug), JSON.stringify(a)); } catch (_) {} }
const filled = (v) => Array.isArray(v) ? v.length > 0 : !!String(v || "").trim();
export const hasAnswers = (a) => Object.values(a || {}).some(filled);

// The demo and training accounts keep theirs in the browser only: never on
// the account of whoever happens to be signed in alongside them.
async function userId() {
  if (isDemo()) return null;
  try { const { data } = await supabase.auth.getSession(); return data?.session?.user?.id || null; } catch (_) { return null; }
}
async function push(slug, a) {
  const uid = await userId(); if (!uid) return;
  const { error } = await supabase.from("guide_answers").upsert({ user_id: uid, guide_slug: slug, answers: a }, { onConflict: "user_id,guide_slug" });
  if (error) console.warn("[guide-answers] not saved to the account:", error.message);
}

export async function loadAnswers(slug) {
  const local = localAnswers(slug);
  const uid = await userId(); if (!uid) return local;
  const { data, error } = await supabase.from("guide_answers").select("answers").eq("user_id", uid).eq("guide_slug", slug).maybeSingle();
  if (error) { console.warn("[guide-answers] couldn't read the account's answers:", error.message); return local; }
  if (!data) { if (hasAnswers(local)) push(slug, local); return local; }
  const merged = { ...local, ...(data.answers || {}) };
  storeLocal(slug, merged);
  return merged;
}

const timers = new Map();
export function saveAnswers(slug, a) {
  storeLocal(slug, a);
  clearTimeout(timers.get(slug));
  timers.set(slug, setTimeout(() => { timers.delete(slug); push(slug, a); }, 700));
}
// Anything still waiting goes before the page closes.
if (typeof window !== "undefined") window.addEventListener("pagehide", () => {
  timers.forEach((t, slug) => { clearTimeout(t); push(slug, localAnswers(slug)); });
  timers.clear();
});

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* Every worksheet in the course, in order: each part's name in a taupe card,
   each section under its wine strip, label and answer side by side. Aims past
   the first show only once they have something in them. */
export function answersSummaryHtml(lessons, a, empty = "Your answers will appear here as you fill in the worksheets.") {
  a = a || {};
  const t = document.createElement("template");
  const parts = (lessons || []).map((l) => {
    t.innerHTML = l.body_html || "";
    const secs = [...t.content.querySelectorAll(".ss-sec")].filter((s) => !s.matches("[data-ss-aim]") || s.dataset.ssAim === "1" || [...s.querySelectorAll("[data-ss]")].some((f) => filled(a[f.dataset.ss])));
    if (!secs.length) return "";
    return `<div class="ss-sum-part"><h3 class="ss-sum-t">${esc(l.title)}</h3>${secs.map((s) => `<section class="ss-sum-sec"><p class="ss-head">${esc(s.querySelector(".ss-head")?.textContent)}</p><dl>${[...s.querySelectorAll("[data-ss]")].map((f) => {
      const v = a[f.dataset.ss];
      const shown = Array.isArray(v) ? v.join(", ") : String(v || "").trim();
      return `<div class="ss-sum-row"><dt>${esc(f.dataset.ssLabel)}</dt><dd${shown ? "" : ' class="is-empty"'}>${shown ? esc(shown).replace(/\n/g, "<br>") : "You haven't answered this one yet."}</dd></div>`;
    }).join("")}</dl></section>`).join("")}</div>`;
  }).join("");
  return parts || `<p class="ss-sum-none">${esc(empty)}</p>`;
}
