// A Done For You client's questionnaire (Danielle, 14 Dec 2026).
//
// Instead of a discovery call, a new subscriber is emailed a link to
// /done-for-you/questionnaire: the fifteen questions of Admin › Done For You ›
// Their story, put to them directly, in three parts, each ending with photos
// and videos. Their answers go straight into their profile (dfy_clients.story),
// their photos into its photos (marked from: "questionnaire") and their videos
// into dfy_clients.videos. When they send it, Danielle and Angel get an email
// and a line in their bell. A new sign-up goes to Danielle, Sam and Angel.
//
// The link is the proof: it carries the profile's id, signed (as an approval
// link is), so they need no login and can fill it in on their phone, where
// their photos are. It never runs out, and stops working when the profile is
// ended. Sending the email by hand, and reading someone's link, are admins only.
//
// Needs supabase/dfy_story_questionnaire.sql. Everything said is in COPY.
import { STORY, cleanStory, storyAnswered } from "../../src/lib/dfy-story.js";
import { DFY_SIGNUP_TO, DFY_STORY_TO, DFY_WAITLIST_TO } from "../../src/lib/team-roles.js";
import { dfyMail, dfyOnboardDates, onboardingLateAlert, onboardTeamNote, ONBOARD_READY, ONBOARD_REPLIED } from "./dfy-waitlist-mail.js";
import { linkedAccounts } from "./dfy-schedule.js";

const SIGN = "dfystory";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLS = "id,kind,name,kit,story,photos,videos,user_id,contact_id,ended_on,story_sent_at,story_submitted_at";
const MAX_PHOTOS = 45, MAX_VIDEOS = 12, MAX_PHOTO_BYTES = 12_000_000;
const PHOTO_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export const COPY = {
  // Danielle's own wording, 21 Dec 2026.
  welcome: {
    subject: "Welcome to Done For You: your first step",
    heading: "Welcome to Done For You.",
    paras: [
      "Thank you for subscribing to our Done For You Content Calendar subscription service. We're looking forward to making your social media a little easier to manage.",
      "Each month, our creative team will personalise ten posts from your brand's Content Calendar, tailoring the artwork and captions to you, your business and your local area. We'll also take care of scheduling and publishing across Facebook and Instagram.",
    ],
    nextHeading: "Let's get to know you.",
    next: [
      "Before we get started, we'd love to learn a little more about you and your business. We've put together a questionnaire to help us create content that feels genuinely yours.",
      "Your answers will automatically save as you go, so you don't need to complete everything in one sitting. Once you've submitted your questionnaire, our creative team can get to work.",
    ],
    button: "Get Started →",
    small: "Your questionnaire link is personal to you, so please don't forward it.",
    close: "We're looking forward to working with you!",
    sign: "The Marketing Experts Team",
  },
  signup: {
    subject: "{test}New Done For You sign-up: {name}",
    heading: "{name} has signed up for Done For You",
    line: "They've been emailed a welcome and the link to their questionnaire. You'll hear again when they send it back.",
    made: "Their profile was made from their own brand kit. Press Pull again on it to bring in their contact and brand details.",
    unsent: "Their welcome email couldn't be sent, so please send their questionnaire from their profile.",
    button: "Open their profile",
    bell: "{test}New Done For You sign-up: {name}",
  },
  returned: {
    subject: "{name} has sent their Done For You questionnaire",
    subjectAgain: "{name} has updated their Done For You questionnaire",
    heading: "{name}'s questionnaire is in",
    headingAgain: "{name} has updated their questionnaire",
    line: "Their answers, photos and videos are in their Done For You profile now.",
    button: "Open their profile",
    bell: "{name} has sent their Done For You questionnaire",
    bellAgain: "{name} has updated their Done For You questionnaire",
  },
  // After it's been sent, a change tells the team, once a day at most.
  changed: {
    subject: "{name} has changed their Done For You questionnaire",
    heading: "{name} has changed something in their questionnaire",
    line: "Since sending it, they've changed an answer or added or removed a photo or video. Their Done For You profile has the latest. You'll hear about changes once a day at most.",
    button: "Open their profile",
    bell: "{name} has changed their Done For You questionnaire",
  },
  errors: {
    bad: "This link isn't right. Open the link in your welcome email again.",
    notReady: "The questionnaire isn't switched on yet.",
    full: "That's as many as we can take here. Email us the rest and we'll add them.",
    photoType: "Use a JPG, PNG or WebP photo.",
    photoBig: "That photo is too large. Try a smaller copy.",
    videoType: "Use an MP4 or MOV video.",
    videoBig: "That video is over 300 MB. Send us a shorter one, or email us a link to it.",
    store: "That didn't upload. Please try again.",
  },
};

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
const nameOf = (c) => String((c.kit && c.kit.about && c.kit.about.name) || c.name || "").replace(/\s*\(test\)\s*$/i, "").trim();
const firstOf = (c) => nameOf(c).split(/\s+/)[0] || "there";
const partOf = (key) => STORY.find((g) => g.key === key);
const adminHref = (c) => `/admin/done-for-you?c=${encodeURIComponent(c.id)}`;

export const storyUrl = async (d, id) => `${d.site}/done-for-you/questionnaire?t=${encodeURIComponent(await d.sign(SIGN, id))}`;

/* Their photos and videos, as the questionnaire shows them: only what came
   through it, by the part it was added under. */
function mediaOf(c) {
  const out = {};
  for (const g of STORY) out[g.key] = { photos: [], videos: [] };
  for (const p of Array.isArray(c.photos) ? c.photos : []) {
    if (p && p.src && p.from === "questionnaire" && out[p.part]) out[p.part].photos.push({ src: p.src, name: p.name || "" });
  }
  for (const v of Array.isArray(c.videos) ? c.videos : []) {
    if (v && v.key && out[v.part]) out[v.part].videos.push({ key: v.key, url: v.url, name: v.name || "" });
  }
  return out;
}
const counts = (c) => {
  const m = mediaOf(c);
  return { answered: storyAnswered(c.story), photos: STORY.reduce((n, g) => n + m[g.key].photos.length, 0), videos: STORY.reduce((n, g) => n + m[g.key].videos.length, 0) };
};

async function clientFor(d, token) {
  const id = await d.verify(SIGN, token);
  if (!id || !UUID.test(id)) return { error: "bad" };
  const rows = await d.sbGet("dfy_clients", `id=eq.${id}&select=${COLS}&limit=1`);
  if (rows === null) return { error: "notReady" };       // dfy_story_questionnaire.sql hasn't run
  const c = rows[0];
  return c && !c.ended_on ? { c } : { error: "bad" };
}

/* Where their emails go: the address they sign in with, else their contact's,
   else the one in their brand kit. */
async function emailOf(d, c) {
  if (c.user_id) { const e = await d.userEmail(c.user_id).catch(() => null); if (e) return e; }
  if (c.contact_id) {
    const k = ((await d.sbGet("contacts", `id=eq.${c.contact_id}&select=email&limit=1`)) || [])[0];
    if (k && k.email) return k.email;
  }
  return (c.kit && c.kit.about && c.kit.about.email) || null;
}

async function bell(d, { event, key, title, body, href, to }) {
  try {
    const res = await d.sbPost("admin_notifications", { area: "social", event, title, body: body || null, href, recipients: to.map((a) => String(a).toLowerCase()), meta: { key } });
    if (!res || !(res.ok || res.status === 409)) console.error("dfy story bell", res && res.status);
  } catch (e) { console.error("dfy story bell", e && e.message); }
}
async function tellTeam(d, to, { subject, heading, lines, button, href }) {
  const S = d.styles;
  const html = `<div style="${S.WRAP}">
    <h1 style="${S.H1}">${esc(heading)}</h1>
    ${lines.filter(Boolean).map((t) => `<p style="${S.P}">${esc(t)}</p>`).join("")}
    <p style="${S.P}"><a href="${esc(d.site + href)}" style="${S.BTN}">${esc(button)}</a></p>
  </div>`;
  try { return await d.sendEmail({ to, subject, html: await d.wrapTeam(html) }); } catch (e) { return { ok: false, error: e && e.message }; }
}

/* They can come back to their questionnaire for as long as they're with us
   (Danielle, 14 Dec: "they've always got a point where they can add or edit
   information over to us... we should also receive notifications that
   something has changed"). Once it has been sent, a later change tells
   Danielle and Angel: once a day at most, because the bell's key is the day
   and a second line for the same day is refused, so an afternoon of edits is
   one email and not fifty. Before it's first sent nothing is said. */
async function toldOfChange(d, c) {
  if (!c.story_submitted_at) return;
  const R = COPY.changed, V = { name: nameOf(c) }, day = new Date().toISOString().slice(0, 10);
  try {
    const res = await d.sbPost("admin_notifications", { area: "social", event: "dfy_story_changed", title: fill(R.bell, V), body: null, href: adminHref(c), recipients: DFY_STORY_TO.map((a) => String(a).toLowerCase()), meta: { key: `story-change:${c.id}:${day}` } });
    if (res && res.ok) await tellTeam(d, DFY_STORY_TO, { subject: fill(R.subject, V), heading: fill(R.heading, V), lines: [R.line], button: R.button, href: adminHref(c) });
  } catch (e) { console.error("dfy story change", e && e.message); }
}

/* The welcome email: what they've signed up for, what happens next, and the
   link to their questionnaire. Returns who it went to. */
/* The welcome email's HTML, also for Built-in emails' preview. */
export function dfyWelcomeHtml(S, first, url) {
  const W = COPY.welcome;
  return `<div style="${S.WRAP}">
    <h1 style="${S.H1}">${esc(W.heading)}</h1>
    <p style="${S.P}">Hi ${esc(first)},</p>
    ${W.paras.map((t) => `<p style="${S.P}">${esc(t)}</p>`).join("")}
    <p style="${S.P}"><b>${esc(W.nextHeading)}</b></p>
    ${W.next.map((t) => `<p style="${S.P}">${esc(t)}</p>`).join("")}
    <p style="${S.P}"><a href="${esc(url)}" style="${S.BTN}">${esc(W.button)}</a></p>
    <p style="${S.P}">${esc(W.small)}</p>
    <p style="${S.P}">${esc(W.close)}</p>
    <p style="${S.P}">${esc(W.sign)}</p>
  </div>`;
}

export async function dfyWelcome(d, c) {
  const to = await emailOf(d, c);
  if (!to) return { ok: false, error: "They have no email address." };
  const url = await storyUrl(d, c.id);
  const html = dfyWelcomeHtml(d.styles, firstOf(c), url), W = COPY.welcome;
  let out;
  try { out = await d.sendEmail({ to, subject: W.subject, html: await (d.wrapClient || d.wrap)(html) }); } catch (e) { out = { ok: false, error: e && e.message }; }
  if (!out || !out.ok) return { ok: false, error: (out && out.error) || "The email couldn't be sent." };
  try { await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { story_sent_at: new Date().toISOString() }); } catch (_) {}
  return { ok: true, to };
}

/* Someone has just paid for Done For You (the billing webhook calls this).
   Their profile is found, or made from their own brand kit so the link has
   somewhere to save to; they get the welcome; Danielle, Sam and Angel are told.
   Nothing here can undo the payment: every step is tried on its own. */
export async function dfySubscribed(d, row, mode) {
  if (!row || !row.user_id) return;
  const base = "id,name,kit,user_id,contact_id";
  const open = async (q) => ((await d.sbGet("dfy_clients", `${q}&ended_on=is.null&select=${base}&limit=1`)) || [])[0];
  const contact = ((await d.sbGet("contacts", `user_id=eq.${row.user_id}&select=id,first_name,last_name,email&limit=1`)) || [])[0];
  let c = await open(`user_id=eq.${row.user_id}`), made = false;
  if (!c && contact) c = await open(`contact_id=eq.${contact.id}`);
  if (c && !c.user_id) { try { await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { user_id: row.user_id }); c.user_id = row.user_id; } catch (_) {} }
  if (!c) {
    const kit = (((await d.sbGet("member_brand_kits", `user_id=eq.${row.user_id}&select=kit&limit=1`)) || [])[0] || {}).kit || {};
    const name = [contact && contact.first_name, contact && contact.last_name].filter(Boolean).join(" ").trim() || (kit.about && kit.about.name) || String(row.email || "").split("@")[0] || "New subscriber";
    const now = new Date();
    const res = await d.sbPost("dfy_clients", {
      kind: "subscription", contact_id: contact ? contact.id : null, user_id: row.user_id, name, kit,
      ...(row.edition ? { edition: row.edition } : {}),   // the brand they chose when signing (21 Dec)
      photos: kit.headshot ? [{ src: kit.headshot, tag: "agent", from: "kit", name: "Headshot", at: now.toISOString() }] : [],
      kit_source: "member_kit", kit_pulled_at: now.toISOString(), months: [row.start_month || now.toISOString().slice(0, 7)], updated_by: "sign-up",
    }, "return=representation");
    const rows = res && res.ok ? await res.json().catch(() => null) : null;
    c = rows && rows[0];
    made = !!c;
  }
  const test = mode === "test" ? "Test: " : "";
  const name = c ? nameOf(c) : String(row.email || "A new subscriber");
  const sent = c ? await dfyWelcome(d, c).catch((e) => ({ ok: false, error: e && e.message })) : { ok: false };
  const G = COPY.signup, V = { name, test };
  const href = c ? adminHref(c) : "/admin/done-for-you";
  await tellTeam(d, DFY_SIGNUP_TO, { subject: fill(G.subject, V), heading: fill(G.heading, V), href, button: G.button,
    lines: [row.email, sent.ok ? G.line : G.unsent, made ? G.made : ""] });
  await bell(d, { event: "dfy_signup", key: `signup:${row.id || row.user_id}`, to: DFY_SIGNUP_TO, href, title: fill(G.bell, V), body: [row.email, sent.ok ? "" : G.unsent].filter(Boolean).join(" · ") });
}

/* Next month opens by itself (Danielle, 30 Dec 2026): when a monthly payment is
   taken, the month it pays for joins dfy_clients.months, so it shows on their
   profile, in that month's list and in their hub. Done For You's payment on the
   22nd is for the month after it. Returns the month if it was added, null if
   there was nothing to add; throws if it couldn't be saved. Their first payment
   isn't one of these: sign-up sets that month. */
export function dfyPaidMonth(inv) {
  if (!inv || !(Number(inv.amount_paid) > 0)) return null;   // the £0 invoice Stripe makes at sign-up or a hold
  const line = inv.lines && inv.lines.data && inv.lines.data[0];
  const start = Number((line && line.period && line.period.start) || inv.created);
  return start ? new Date((start + 12 * 86400) * 1000).toISOString().slice(0, 7) : null;
}
export async function dfyOpenPaidMonth(d, row, inv) {
  const month = dfyPaidMonth(inv);
  if (!month || !row || !row.user_id) return null;
  const c = ((await d.sbGet("dfy_clients", `user_id=eq.${row.user_id}&kind=eq.subscription&ended_on=is.null&select=id,months&limit=1`)) || [])[0];
  if (!c) throw new Error(`no open Done For You client to open ${month} for`);
  const months = Array.isArray(c.months) ? c.months : [];
  if (months.includes(month)) return null;
  const res = await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { months: [...months, month].sort(), updated_by: "payment" });
  if (!res || !res.ok) throw new Error(`couldn't open ${month}`);
  return month;
}

/* Onboarding reminders (Danielle, 21 Dec 2026). Once a day at 8.30am UK, for
   each subscriber whose questionnaire was sent and isn't back: reminder 1 on
   day 2, reminder 2 on day 4 (both worded in dfy-waitlist-mail.js), and on
   day 6 Danielle and Sam get an email and a bell to chase them personally.
   Day 0 is the day it was sent, so "Send it again" starts the count again.
   What's gone is kept in dfy_clients.onboarding_chased (dfy_onboarding.sql);
   before that runs, nothing sends. Only questionnaires sent from 21 Dec. */
const ukDay = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/London" });
const longDay = (day) => new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const monthWord = (month) => new Date(month + "-01T12:00:00Z").toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
export async function dfyOnboardingChase(d, nowIso) {
  const today = ukDay(nowIso || Date.now()), out = { sent: 0, alerts: 0, failed: 0 };
  const rows = await d.sbGet("dfy_clients", "kind=eq.subscription&ended_on=is.null&story_submitted_at=is.null&discovery_call_at=is.null&story_sent_at=gte.2026-12-21&select=id,name,kit,user_id,contact_id,story,photos,videos,months,story_sent_at,onboarding_chased&limit=500");
  if (rows === null) { console.warn("dfy onboarding: run dfy_onboarding.sql"); return out; }
  for (const c of rows || []) {
    try {
      const sentDay = ukDay(c.story_sent_at);
      const months = (Array.isArray(c.months) ? c.months : []).slice().sort();
      const start = months.find((m) => m >= sentDay.slice(0, 7)) || months[months.length - 1] || sentDay.slice(0, 7);
      const D = dfyOnboardDates(sentDay, start);
      let ch = c.onboarding_chased && c.onboarding_chased.from === sentDay ? { ...c.onboarding_chased } : { from: sentDay };
      const save = async () => d.sbPatch("dfy_clients", `id=eq.${c.id}`, { onboarding_chased: ch });
      const test = /\(test\)\s*$/i.test(c.name || "");
      // The client: the latest reminder that's due and not yet sent (a missed day never sends both).
      const due = today >= D.chase[1] ? 2 : today >= D.chase[0] ? 1 : 0;
      if (due && today < D.alert && !ch["r" + due]) {
        const to = await emailOf(d, c);
        if (to) {
          const m = dfyMail(d.styles, `dfy_onboard_chase_${due}`, to, { first: firstOf(c), deadline: longDay(D.deadline), startMonth: monthWord(start), link: await storyUrl(d, c.id) });
          const r = await d.sendEmail({ ...m, html: await (d.wrapClient || d.wrap)(m.html) }).catch((e) => ({ ok: false, error: e && e.message }));
          if (r && r.ok !== false) { ch["r" + due] = new Date().toISOString(); if (due === 2) ch.r1 = ch.r1 || "skipped"; await save(); out.sent += 1; } else out.failed += 1;
        }
      }
      // The team, on day 6.
      if (today >= D.alert && !ch.alert) {
        const n = counts(c);
        const a = onboardingLateAlert(d.styles, d.site, { test, name: nameOf(c), email: (await emailOf(d, c)) || "no email", sent: longDay(sentDay), answered: n.answered, photos: n.photos, deadline: longDay(D.deadline), startMonth: monthWord(start), href: adminHref(c) });
        try { await d.sendEmail({ to: DFY_WAITLIST_TO, subject: a.subject, html: await d.wrapTeam(a.html) }); } catch (e) { console.error("dfy onboarding alert", e && e.message); }
        await bell(d, { event: "dfy_onboarding_late", key: `onboarding_late:${c.id}:${sentDay}`, to: DFY_WAITLIST_TO, href: a.bell.href, title: a.bell.title, body: a.bell.body });
        ch.alert = new Date().toISOString(); await save(); out.alerts += 1;
      }
    } catch (e) { out.failed += 1; console.error("dfy onboarding", c.id, e && e.message); }
  }
  return out;
}

/* ---- Onboarding review (Danielle, 21 Dec 2026) ----
   Once their questionnaire is back the team review it on their profile:
   Confirm onboarding complete (they get "You're All Set."), or Request further
   information (what's typed is emailed to them and shows under Your messages
   on their Done For You page, where they reply). A reply puts it back in For
   review and tells Danielle, Sam and Angel. When the questionnaire is back and
   Instagram or Facebook linked, the same three hear it's ready for review
   (checked hourly). Kept in dfy_clients.onboarding (dfy_onboarding_review.sql):
   { state: "requested" | "review" | "complete", messages: [{ from, at,
   message, by, seen_at }], ready_told_at, complete_at, complete_by }. */
const startWord = (c) => {
  const months = (Array.isArray(c.months) ? c.months : []).slice().sort();
  const now = new Date().toISOString().slice(0, 7);
  const m = months.find((x) => x >= now) || months[months.length - 1] || now;
  return monthWord(m);
};
async function onbOf(d, id) {
  const r = await d.sbGet("dfy_clients", `id=eq.${id}&select=onboarding&limit=1`);
  return r === null ? null : ((r[0] && r[0].onboarding) || {});
}
const onbSave = async (d, id, o) => { const res = await d.sbPatch("dfy_clients", `id=eq.${id}`, { onboarding: o }); return !!(res && res.ok); };
const linkedWords = (acc) => { const p = [...new Set(acc.map((a) => a.platform))]; return p.length ? p.map((x) => (x === "instagram" ? "Instagram" : "Facebook")).join(" and ") : ""; };
const isTest = (c) => /\(test\)\s*$/i.test(c.name || "");

// Their side: the conversation, as one of Your messages ("onboarding" in place of a post).
export async function onboardingThread(d, c, teamName) {
  const o = await onbOf(d, c.id);
  const list = (o && Array.isArray(o.messages) ? o.messages : []).filter((x) => x && x.message);
  if (!list.length) return null;
  const items = list.map((x) => ({ from: x.from === "team" ? "team" : "you", name: x.from === "team" ? teamName(x.by) : "", at: x.at, message: String(x.message) }));
  return { post_id: "onboarding", title: "Your onboarding", day: null, items, unread: list.filter((x) => x.from === "team" && !x.seen_at).length, last_at: items[items.length - 1].at, onboarding: true };
}
export async function onboardingSeen(d, c) {
  const o = await onbOf(d, c.id);
  if (!o || !Array.isArray(o.messages)) return;
  const at = new Date().toISOString();
  if (o.messages.some((x) => x.from === "team" && !x.seen_at)) await onbSave(d, c.id, { ...o, messages: o.messages.map((x) => (x.from === "team" && !x.seen_at ? { ...x, seen_at: at } : x)) });
}
// They reply: back to For review, and the team hear.
export async function onboardingReply(d, c, message, by) {
  const o = await onbOf(d, c.id);
  if (o === null) return { ok: false, error: "notReady" };
  const at = new Date().toISOString();
  const next = { ...o, state: o.state === "complete" ? "complete" : "review", messages: [...(o.messages || []), { from: "client", at, message, by: by || null }] };
  if (!(await onbSave(d, c.id, next))) return { ok: false };
  const a = onboardTeamNote(d.styles, d.site, ONBOARD_REPLIED, { test: isTest(c), name: nameOf(c), reply: message, href: adminHref(c) });
  try { await d.sendEmail({ to: DFY_SIGNUP_TO, subject: a.subject, html: await d.wrapTeam(a.html) }); } catch (e) { console.error("dfy onboarding reply", e && e.message); }
  await bell(d, { event: "dfy_onboarding_reply", key: `onboarding_reply:${c.id}:${at}`, to: DFY_SIGNUP_TO, href: a.bell.href, title: a.bell.title, body: a.bell.body });
  return { ok: true };
}
// Hourly: questionnaire back and accounts linked, not yet told.
export async function dfyReadyCheck(d) {
  const out = { told: 0 };
  if (!d.zernioOn) return out;
  const rows = await d.sbGet("dfy_clients", "kind=eq.subscription&ended_on=is.null&story_submitted_at=not.is.null&user_id=not.is.null&select=id,name,kit,user_id,contact_id,story,photos,videos,onboarding&limit=500");
  if (rows === null) return out;
  for (const c of rows) {
    const o = c.onboarding || {};
    if (o.ready_told_at || o.state === "complete") continue;
    try {
      const acc = await linkedAccounts(d, c.user_id);
      if (!acc.length) continue;
      const n = counts(c);
      const a = onboardTeamNote(d.styles, d.site, ONBOARD_READY, { test: isTest(c), name: nameOf(c), answered: n.answered, photos: n.photos, linked: linkedWords(acc), href: adminHref(c) });
      try { await d.sendEmail({ to: DFY_SIGNUP_TO, subject: a.subject, html: await d.wrapTeam(a.html) }); } catch (e) { console.error("dfy ready", e && e.message); }
      await bell(d, { event: "dfy_onboarding_ready", key: `onboarding_ready:${c.id}`, to: DFY_SIGNUP_TO, href: a.bell.href, title: a.bell.title, body: a.bell.body });
      await onbSave(d, c.id, { ...o, state: o.state || "review", ready_told_at: new Date().toISOString() });
      out.told += 1;
    } catch (e) { console.error("dfy ready", c.id, e && e.message); }
  }
  return out;
}
// The team, from their profile.
async function onboardingAdmin(d, request, path) {
  const me = await d.user();
  if (!me) return d.json({ error: "Admins only." }, 403);
  const b = await request.json().catch(() => ({}));
  const id = String(b.client_id || "");
  if (!UUID.test(id)) return d.json({ error: "Which client?" }, 400);
  const c = ((await d.sbGet("dfy_clients", `id=eq.${id}&select=${COLS},months&limit=1`)) || [])[0];
  if (!c || c.ended_on) return d.json({ error: "That profile isn't open." }, 404);
  const o = await onbOf(d, c.id);
  if (o === null) return d.json({ error: "This needs supabase/dfy_onboarding_review.sql run first. It's on the SQL to run list." }, 503);
  const to = await emailOf(d, c);
  if (!to) return d.json({ error: "They have no email address." }, 400);
  const at = new Date().toISOString();
  if (path.endsWith("/onboarding-request")) {
    const message = String(b.message || "").trim().slice(0, 2000);
    if (!message) return d.json({ error: "Type what you need from them first." }, 400);
    const m = dfyMail(d.styles, "dfy_onboard_request", to, { first: firstOf(c), message, link: `${d.site}/account/done-for-you?thread=onboarding` });
    const r = await d.sendEmail({ ...m, html: await (d.wrapClient || d.wrap)(m.html) }).catch((e) => ({ ok: false, error: e && e.message }));
    if (!r || r.ok === false) return d.json({ error: "The email couldn't be sent, so nothing was saved. Please try again." }, 502);
    const next = { ...o, state: "requested", messages: [...(o.messages || []), { from: "team", at, message, by: me }] };
    await onbSave(d, c.id, next);
    if (c.user_id && d.notifyMember) { try { await d.notifyMember(c.user_id, { kind: "dfy_onboarding_request", title: "We need a little more information", body: message.slice(0, 200), href: "/account/done-for-you?thread=onboarding" }); } catch (_) {} }
    return d.json({ ok: true, onboarding: next, to }, 200);
  }
  if (path.endsWith("/onboarding-complete")) {
    const m = dfyMail(d.styles, "dfy_onboard_complete", to, { first: firstOf(c), startMonth: startWord(c) });
    const r = await d.sendEmail({ ...m, html: await (d.wrapClient || d.wrap)(m.html) }).catch((e) => ({ ok: false, error: e && e.message }));
    if (!r || r.ok === false) return d.json({ error: "Their email couldn't be sent, so it isn't marked complete. Please try again." }, 502);
    const next = { ...o, state: "complete", complete_at: at, complete_by: me };
    await onbSave(d, c.id, next);
    return d.json({ ok: true, onboarding: next, to }, 200);
  }
  return d.json({ error: "Not found" }, 404);
}

export async function dfyStoryRoute(d, request, url, path) {
  const E = COPY.errors;
  const fail = (code, status) => d.json({ error: E[code] || code, code }, status || 400);

  if (path.endsWith("/dfy/story/onboarding-request") || path.endsWith("/dfy/story/onboarding-complete")) return onboardingAdmin(d, request, path);

  // ---- Admins: send someone their welcome and questionnaire, or read their link ----
  if (path.endsWith("/dfy/story/send") || path.endsWith("/dfy/story/link")) {
    const me = await d.user();
    if (!me) return d.json({ error: "Admins only." }, 403);
    const b = request.method === "POST" ? await request.json().catch(() => ({})) : {};
    const id = String(b.client_id || url.searchParams.get("c") || "");
    if (!UUID.test(id)) return d.json({ error: "Which client?" }, 400);
    const rows = await d.sbGet("dfy_clients", `id=eq.${id}&select=${COLS}&limit=1`);
    if (rows === null) return fail("notReady", 503);
    const c = rows[0];
    if (!c || c.ended_on) return d.json({ error: "That profile isn't open." }, 404);
    if (path.endsWith("/link")) return d.json({ ok: true, url: await storyUrl(d, c.id), to: await emailOf(d, c) }, 200);
    if (request.method !== "POST") return d.json({ error: "Not found" }, 404);
    const out = await dfyWelcome(d, c);
    return out.ok ? d.json({ ok: true, to: out.to, sent_at: new Date().toISOString() }, 200) : d.json({ error: out.error }, 502);
  }

  // ---- Everything else is theirs, by the link ----
  const got = await clientFor(d, url.searchParams.get("t") || "");
  if (got.error) return fail(got.error, got.error === "notReady" ? 503 : 404);
  const c = got.c;
  const photos = () => (Array.isArray(c.photos) ? c.photos : []);
  const videos = () => (Array.isArray(c.videos) ? c.videos : []);
  const mine = (key) => key.startsWith(`dfy-story/${c.id}/`);

  if (path.endsWith("/dfy/story") && request.method === "GET") {
    return d.json({ ok: true, first: firstOf(c), name: nameOf(c), story: cleanStory(c.story), media: mediaOf(c), sent: !!c.story_submitted_at }, 200);
  }

  if (path.endsWith("/dfy/story/save") && request.method === "POST") {
    const b = await request.json().catch(() => null);
    if (!b || !b.story) return d.json({ error: "Nothing to save." }, 400);
    const story = cleanStory(b.story);
    const res = await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { story, updated_by: "questionnaire" });
    if (res && res.ok && JSON.stringify(story) !== JSON.stringify(cleanStory(c.story))) await toldOfChange(d, c);
    return res && res.ok ? d.json({ ok: true, answered: storyAnswered(story) }, 200) : d.json({ error: "That didn't save. Please try again." }, 502);
  }

  if (path.endsWith("/dfy/story/photo") && request.method === "POST") {
    const g = partOf(url.searchParams.get("part") || "");
    const type = String(request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!g) return d.json({ error: "Which part?" }, 400);
    if (!PHOTO_TYPES[type]) return fail("photoType");
    if (photos().filter((p) => p && p.from === "questionnaire").length >= MAX_PHOTOS) return fail("full");
    const buf = await request.arrayBuffer();
    if (!buf.byteLength) return fail("store");
    if (buf.byteLength > MAX_PHOTO_BYTES) return fail("photoBig", 413);
    const src = await d.putPhoto(`dfy/${c.id}/q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${PHOTO_TYPES[type]}`, buf, type);
    if (!src) return fail("store", 502);
    const name = String(url.searchParams.get("name") || "").slice(0, 120);
    // Read again just before writing, so two photos arriving together both stay.
    const now = ((await d.sbGet("dfy_clients", `id=eq.${c.id}&select=photos&limit=1`)) || [])[0];
    const list = now && Array.isArray(now.photos) ? now.photos : photos();
    const res = await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { photos: [...list, { src, tag: g.you.media.tag, from: "questionnaire", part: g.key, name, at: new Date().toISOString() }], updated_by: "questionnaire" });
    if (res && res.ok) await toldOfChange(d, c);
    return res && res.ok ? d.json({ ok: true, photo: { src, name } }, 200) : fail("store", 502);
  }

  if (path.endsWith("/dfy/story/video-start") && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    const g = partOf(String(b.part || ""));
    const type = String(b.type || "").toLowerCase(), name = String(b.name || "video.mp4");
    if (!g) return d.json({ error: "Which part?" }, 400);
    if (!["video/mp4", "video/quicktime"].includes(type) && !/\.(mp4|mov)$/i.test(name)) return fail("videoType");
    if (Number(b.bytes) > d.maxVideo) return fail("videoBig", 413);
    if (videos().length >= MAX_VIDEOS) return fail("full");
    const ext = /\.mov$/i.test(name) || type === "video/quicktime" ? "mov" : "mp4";
    const stem = name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "video";
    const key = `dfy-story/${c.id}/${Date.now()}-${stem}.${ext}`;
    const mp = await d.bucket.createMultipartUpload(key, { httpMetadata: { contentType: ext === "mov" ? "video/quicktime" : "video/mp4" } });
    return d.json({ ok: true, key, uploadId: mp.uploadId }, 200);
  }
  if (path.endsWith("/dfy/story/video-chunk") && request.method === "PUT") {
    const key = url.searchParams.get("key") || "", uploadId = url.searchParams.get("uploadId") || "";
    const n = parseInt(url.searchParams.get("partNumber") || "0", 10);
    if (!mine(key) || !uploadId || !(n >= 1 && n <= 100)) return d.json({ error: "That upload isn't yours." }, 403);
    const part = await d.bucket.resumeMultipartUpload(key, uploadId).uploadPart(n, await request.arrayBuffer());
    return d.json({ ok: true, partNumber: n, etag: part.etag }, 200);
  }
  if (path.endsWith("/dfy/story/video-finish") && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    const key = String(b.key || ""), g = partOf(String(b.part || ""));
    if (!mine(key) || !b.uploadId || !Array.isArray(b.parts) || !g) return d.json({ error: "That upload isn't yours." }, 403);
    const obj = await d.bucket.resumeMultipartUpload(key, String(b.uploadId)).complete(b.parts.map((p) => ({ partNumber: Number(p.partNumber), etag: String(p.etag) })));
    if (obj.size > d.maxVideo) { await d.bucket.delete(key); return fail("videoBig", 413); }
    const entry = { key, url: d.fileUrl(key), part: g.key, name: String(b.name || "").slice(0, 120), bytes: obj.size, at: new Date().toISOString() };
    const now = ((await d.sbGet("dfy_clients", `id=eq.${c.id}&select=videos&limit=1`)) || [])[0];
    const list = now && Array.isArray(now.videos) ? now.videos : videos();
    const res = await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { videos: [...list, entry], updated_by: "questionnaire" });
    if (res && res.ok) await toldOfChange(d, c);
    return res && res.ok ? d.json({ ok: true, video: { key, url: entry.url, name: entry.name } }, 200) : fail("store", 502);
  }
  if (path.endsWith("/dfy/story/video-cancel") && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    const key = String(b.key || "");
    if (!mine(key) || !b.uploadId) return d.json({ error: "That upload isn't yours." }, 403);
    try { await d.bucket.resumeMultipartUpload(key, String(b.uploadId)).abort(); } catch (_) {}
    return d.json({ ok: true }, 200);
  }

  // Take back something they added here. Never anything the team added.
  if (path.endsWith("/dfy/story/remove") && request.method === "POST") {
    const b = await request.json().catch(() => ({}));
    if (b.src) {
      const src = String(b.src);
      const hit = photos().find((p) => p && p.src === src && p.from === "questionnaire");
      if (!hit) return d.json({ error: "That photo isn't one you added here." }, 404);
      const res = await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { photos: photos().filter((p) => p !== hit), updated_by: "questionnaire" });
      if (!res || !res.ok) return fail("store", 502);
      const at = src.indexOf(`/pack-images/dfy/${c.id}/`);
      if (at > -1) { try { await d.dropPhoto(src.slice(at + "/pack-images/".length).split("?")[0]); } catch (_) {} }
      await toldOfChange(d, c);
      return d.json({ ok: true }, 200);
    }
    const key = String(b.key || "");
    if (!mine(key) || !videos().some((v) => v && v.key === key)) return d.json({ error: "That video isn't one you added here." }, 404);
    const res = await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { videos: videos().filter((v) => !(v && v.key === key)), updated_by: "questionnaire" });
    if (!res || !res.ok) return fail("store", 502);
    try { await d.bucket.delete(key); } catch (_) {}
    await toldOfChange(d, c);
    return d.json({ ok: true }, 200);
  }

  // Sent: Danielle and Angel hear, each time (a second send says "updated").
  if (path.endsWith("/dfy/story/submit") && request.method === "POST") {
    const again = !!c.story_submitted_at, at = new Date().toISOString();
    const res = await d.sbPatch("dfy_clients", `id=eq.${c.id}`, { story_submitted_at: at, updated_by: "questionnaire" });
    if (!res || !res.ok) return d.json({ error: "That didn't send. Please try again." }, 502);
    const n = counts(c), R = COPY.returned, V = { name: nameOf(c) };
    const sum = [`${n.answered} of 15 questions answered`, plural(n.photos, "photo"), plural(n.videos, "video")].join(" · ");
    await tellTeam(d, DFY_STORY_TO, { subject: fill(again ? R.subjectAgain : R.subject, V), heading: fill(again ? R.headingAgain : R.heading, V), lines: [sum, R.line], button: R.button, href: adminHref(c) });
    await bell(d, { event: "dfy_story_in", key: `story:${c.id}:${at}`, to: DFY_STORY_TO, href: adminHref(c), title: fill(again ? R.bellAgain : R.bell, V), body: sum });
    return d.json({ ok: true, sent_at: at }, 200);
  }

  return d.json({ error: "Not found" }, 404);
}

