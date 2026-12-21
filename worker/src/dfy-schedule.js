// Done For You: the team schedules a client's post to the client's own
// Instagram and Facebook, from Admin › Done For You › Download or Schedule
// (Danielle, 14 Dec 2026: "After each post you have the option to share /
// schedule to Instagram / FB").
//
// It goes out through the accounts the client linked themselves (their
// questionnaire's last step, or Your plan), on their own scheduling profile,
// exactly as a post they scheduled from Your calendar would. Nothing is ever
// sent through an account they haven't linked.
//
//   GET  /dfy/schedule/accounts?client=<id>   their linked Instagram / Facebook
//   POST /dfy/schedule/send    { post_id, day, time, accountIds, now? }
//   POST /dfy/schedule/back  { post_id }    take a waiting one back
// (Named send and back, not post and cancel: index.js matches a member's own
// /schedule/post and /schedule/cancel by how the path ends.)
//
// Staff only. What happened is kept on the post as `zernio` (dfy_schedule.sql):
//   { post_id, status: scheduled|posting|posted|partial|failed|cancelled,
//     scheduled_for, accounts: [{ id, platform, name }], results, by, at,
//     posted_at, checked_at, notified_at }
// and the post's scheduled_at / scheduled_by / scheduled_via ('hub') are set,
// which is what shows it to the client (dfy-portal.js) and puts it on their
// calendar (dfy-calendar.js). The scheduler's own word on how it went comes
// back by webhook (index.js hands it to dfyScheduleResult), with an hourly
// check behind it; a post that doesn't go out tells Danielle and Angel.

import { londonIso, londonYmd } from "../../src/lib/dfy-portal.js";
import { DFY_STORY_TO } from "../../src/lib/team-roles.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PLATFORMS = ["instagram", "facebook"];
const NAMES = { instagram: "Instagram", facebook: "Facebook" };
const MAX_SLIDES = 10;            // Instagram's carousel
const AHEAD_MS = 10 * 60000;      // the same ten minutes a member's own post needs

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const firstOf = (c) => String((c && c.name) || "").replace(/\s*\(test\)\s*$/i, "").trim().split(/\s+/)[0] || "The client";
const listOf = (names) => { const n = [...new Set(names)]; return n.length <= 1 ? (n[0] || "") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`; };
const adminHref = (c) => `/admin/done-for-you?c=${encodeURIComponent(c.id)}`;

export const COPY = {
  errors: {
    admin: "Admins only.",
    notReady: "Scheduling from here needs supabase/dfy_schedule.sql to be run in the Supabase SQL editor first. It's on the SQL to run list.",
    post: "We couldn't find that post.",
    client: "We couldn't find that client.",
    ended: "This client has finished with us, so nothing more is scheduled for them.",
    login: "{first} has no member login linked to this client, so there are no accounts to post through. Mark it as scheduled by hand instead.",
    off: "Scheduling isn't switched on.",
    profile: "Couldn't open {first}'s scheduling profile just now. Try again in a moment.",
    accounts: "Pick at least one of {first}'s linked accounts.",
    unfinished: "Tick Design finished and Caption finished on this post first.",
    day: "Choose the day it goes out first.",
    soon: "Pick a time at least 10 minutes from now.",
    design: "This post has no finished design to send. Open their copy in the Studio and save it first.",
    slides: "This design has {n} pages and Instagram takes up to 10 in one post.",
    video: "Add the reel's video first.",
    gone: "This post has already gone out, so it can't be sent again.",
    alreadyThere: "Those accounts already have this post.",
    send: "The post didn't go through to the scheduler. Try again in a moment.",
    notWaiting: "That post isn't waiting to go out.",
    cancel: "Couldn't take it back just now. Try again in a moment.",
  },
  failed: {
    bell: "{first}'s post “{title}” didn't go out on {failed}",
    subject: "{first}'s post didn't go out on {failed}",
    heading: "A Done For You Post Didn't Go Out.",
    line: "{first}'s post “{title}” was scheduled for {when}, but it didn't go out on {failed}.",
    partial: "It did go out on {posted}. Try again only sends it to {failed}.",
    button: "Open their posts",
  },
};
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));

/* The pictures of a post's design, in page order, and its cover. */
export function mediaOf(post, src, tpl) {
  const t = tpl || {};
  const pages = (Array.isArray(t.page_images) ? t.page_images : []).map((x) => x && (x.render || x.thumb)).filter(Boolean);
  const slides = pages.length ? pages : [t.render_url || t.thumb_url].filter(Boolean);
  const type = (src && src.post_type) || "single";
  return { type, slides, cover: slides[0] || t.thumb_url || null, video: post.video_url || null };
}
export const captionOf = (post) => [String(post.caption || "").trim(), String(post.hashtags || "").trim()].filter(Boolean).join("\n\n");

/* What goes to the scheduler for this post: { error } or { mediaItems }. */
export function mediaItemsFor(m) {
  if (m.type === "reel") {
    if (!m.video) return { error: "video" };
    return { mediaItems: [{ type: "video", url: m.video, ...(m.cover ? { instagramThumbnail: m.cover } : {}) }] };
  }
  if (!m.slides.length) return { error: "design" };
  if (m.slides.length > MAX_SLIDES) return { error: "slides", n: m.slides.length };
  return { mediaItems: m.slides.map((url) => ({ type: "image", url })) };
}

async function profileOf(d, userId, make) {
  const found = await d.zernio(`/profiles?externalId=${encodeURIComponent(userId)}`);
  if (found.ok && Array.isArray(found.data.profiles) && found.data.profiles[0]) return found.data.profiles[0];
  if (!make) return null;
  return d.zernioProfile({ id: userId, email: await d.userEmail(userId).catch(() => null) });
}
async function accountsOf(d, prof) {
  if (!prof) return [];
  const acc = await d.zernio(`/accounts?profileId=${prof._id}`);
  return ((acc.ok && acc.data.accounts) || [])
    .filter((a) => PLATFORMS.includes(a.platform))
    .map((a) => ({ id: String(a._id || a.id), platform: a.platform, name: a.username || a.displayName || a.name || "", picture: a.profilePicture || a.avatar || "" }));
}
// Their linked Instagram / Facebook, for onboarding's "ready for review" (dfy-story.js).
export async function linkedAccounts(d, userId) {
  if (!userId || !d.zernioOn) return [];
  return accountsOf(d, await profileOf(d, userId, false));
}
const whenWords = (iso) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.weekday} ${p.day} ${p.month} at ${Number(p.hour)}:${p.minute}`;
};

/* Put the scheduler's word on the post, and tell the team once if it failed.
   Returns { ok, status } or { ok: true, why } when the post isn't one of ours. */
export async function dfyScheduleResult(d, post) {
  const pid = String((post && (post.id || post._id)) || "");
  if (!/^[0-9a-f]{24}$/.test(pid)) return { ok: false, why: "no post id" };
  const row = ((await d.sbGet("dfy_client_posts", `zernio->>post_id=eq.${pid}&select=id,client_id,source_post_id,zernio&limit=1`)) || [])[0];
  if (!row) return { ok: true, why: "not a Done For You post" };
  const prev = row.zernio || {};
  const read = d.zernioRead(post);
  const fresh = read.results;
  // Try again after a partly posted one is a new post for the failed accounts only: the one that went out keeps its result.
  const kept = (prev.results || []).filter((r) => r.status === "posted" && !fresh.some((n) => String(n.account_id) === String(r.account_id)));
  const results = [...kept, ...fresh];
  let status = read.status;
  if (kept.length && status === "failed") status = "partial";
  if (status === "scheduled" && prev.status === "posting") status = "posting";
  const now = new Date().toISOString();
  const zern = {
    ...prev, status,
    results: results.length ? results : (prev.results || []),
    checked_at: now,
    ...(status === "posted" || status === "partial" ? { posted_at: post.publishedAt || prev.posted_at || now } : {}),
  };
  const tell = (status === "failed" || status === "partial") && !prev.notified_at;
  if (tell) zern.notified_at = now;
  await d.sbPatch("dfy_client_posts", `id=eq.${row.id}`, { zernio: zern });
  if (tell) await tellFailure(d, row, zern).catch((e) => console.error("dfy schedule tell", e && e.message));
  return { ok: true, status };
}
async function tellFailure(d, row, zern) {
  const failed = zern.results.filter((r) => r.status === "failed"), posted = zern.results.filter((r) => r.status === "posted");
  if (!failed.length) return;
  const c = ((await d.sbGet("dfy_clients", `id=eq.${row.client_id}&select=id,name&limit=1`)) || [])[0] || { id: row.client_id, name: "" };
  const s = row.source_post_id ? ((await d.sbGet("content_month_posts", `id=eq.${row.source_post_id}&select=title&limit=1`)) || [])[0] : null;
  const V = { first: firstOf(c), title: (s && s.title) || "Done For You post", failed: listOf(failed.map((r) => NAMES[r.platform] || r.platform)), posted: listOf(posted.map((r) => NAMES[r.platform] || r.platform)), when: whenWords(zern.scheduled_for) };
  const K = COPY.failed, href = adminHref(c), to = DFY_STORY_TO;
  const why = failed.map((r) => r.reason || r.error).filter(Boolean)[0] || "";
  const res = await d.sbPost("admin_notifications", { area: "social", event: "dfy_post_failed", title: fill(K.bell, V), body: why || null, href, recipients: to.map((a) => String(a).toLowerCase()), meta: { key: `dfy-post-failed:${row.id}:${zern.post_id}` } });
  if (!res || !res.ok) return;   // a second telling of the same failure stops here
  const S = d.styles;
  const lines = [fill(K.line, V), posted.length ? fill(K.partial, V) : "", ...failed.map((r) => [r.reason, r.what_to_do].filter(Boolean).join(" "))].filter(Boolean);
  const html = `<div style="${S.WRAP}"><h1 style="${S.H1}">${esc(K.heading)}</h1>${lines.map((t) => `<p style="${S.P}">${esc(t)}</p>`).join("")}<p style="${S.P}"><a href="${esc(d.site + href)}" style="${S.BTN}">${esc(K.button)}</a></p></div>`;
  await d.sendEmail({ to, subject: fill(K.subject, V), html: await d.wrapTeam(html) });
}

/* Hourly: anything still "scheduled" an hour after its time. The scheduler's own answer wins. */
export async function dfyScheduleStuck(d) {
  const cutoff = new Date(Date.now() - 3600 * 1000).toISOString();
  const rows = (await d.sbGet("dfy_client_posts", `zernio->>status=in.(scheduled,posting)&zernio->>scheduled_for=lt.${encodeURIComponent(cutoff)}&select=id,zernio&limit=100`)) || [];
  let checked = 0;
  for (const row of rows) {
    try {
      const r = await d.zernio(`/posts/${row.zernio.post_id}`);
      if (r.status === 404) { await d.sbPatch("dfy_client_posts", `id=eq.${row.id}`, { zernio: { ...row.zernio, status: "cancelled", checked_at: new Date().toISOString() } }); checked++; continue; }
      if (!r.ok) continue;
      await dfyScheduleResult(d, r.data.post || r.data); checked++;
    } catch (e) { console.error("dfy schedule stuck", e && e.message); }
  }
  return { checked };
}

export async function dfyScheduleRoute(d, request, url, path) {
  const E = COPY.errors;
  const fail = (code, status, v) => d.json({ error: fill(E[code] || code, v || {}), code }, status || 400);
  const me = await d.user();
  if (!me) return fail("admin", 403);

  if (path.endsWith("/dfy/schedule/accounts") && request.method === "GET") {
    const id = String(url.searchParams.get("client") || "");
    if (!UUID.test(id)) return fail("client", 404);
    const c = ((await d.sbGet("dfy_clients", `id=eq.${id}&select=id,name,user_id,ended_on&limit=1`)) || [])[0];
    if (!c) return fail("client", 404);
    // Whether the posts can hold a schedule yet (dfy_schedule.sql).
    const ready = (await d.sbGet("dfy_client_posts", "select=zernio&limit=1")) !== null;
    if (!c.user_id) return d.json({ ok: true, ready, login: false, accounts: [] }, 200);
    if (!d.zernioOn) return d.json({ ok: true, ready, login: true, configured: false, accounts: [] }, 200);
    const accounts = await accountsOf(d, await profileOf(d, c.user_id, false));
    return d.json({ ok: true, ready, login: true, configured: true, accounts }, 200);
  }

  if (request.method !== "POST") return d.json({ error: "Not found." }, 404);
  const b = await request.json().catch(() => ({}));
  const pid = String(b.post_id || "");
  if (!UUID.test(pid)) return fail("post", 404);
  const got = await d.sbGet("dfy_client_posts", `id=eq.${pid}&select=*&limit=1`);
  if (got === null) return fail("notReady", 503);
  const post = got[0];
  if (!post) return fail("post", 404);
  if (post.zernio === undefined) return fail("notReady", 503);   // dfy_schedule.sql hasn't run
  const c = ((await d.sbGet("dfy_clients", `id=eq.${post.client_id}&select=id,name,user_id,ended_on&limit=1`)) || [])[0];
  if (!c) return fail("client", 404);
  const V = { first: firstOf(c) };
  const was = post.zernio || null;

  if (path.endsWith("/dfy/schedule/back")) {
    if (!was || !was.post_id || !["scheduled", "posting"].includes(was.status)) return fail("notWaiting", 400);
    const r = await d.zernio(`/posts/${was.post_id}`, { method: "DELETE" });
    if (!r.ok && r.status !== 404) return fail("cancel", 502);
    const patch = { scheduled_at: null, scheduled_by: null, scheduled_via: null, zernio: null, updated_by: me };
    await d.sbPatch("dfy_client_posts", `id=eq.${pid}`, patch);
    return d.json({ ok: true, post: { id: pid, ...patch } }, 200);
  }

  if (!path.endsWith("/dfy/schedule/send")) return d.json({ error: "Not found." }, 404);
  if (c.ended_on) return fail("ended", 400);
  if (!c.user_id) return fail("login", 400, V);
  if (!d.zernioOn) return fail("off", 503);
  if (was && was.status === "posted") return fail("gone", 400);
  if (!post.design_done || !post.caption_done) return fail("unfinished", 400);

  const now = b.now === true;
  const day = String(b.day || ""), time = /^\d{2}:\d{2}$/.test(String(b.time || "")) ? String(b.time) : "09:00";
  if (!now && !/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail("day", 400);
  const when = now ? new Date().toISOString() : londonIso(day, time);
  if (!now && !(new Date(when).getTime() >= Date.now() + AHEAD_MS)) return fail("soon", 400);

  const src = post.source_post_id ? ((await d.sbGet("content_month_posts", `id=eq.${post.source_post_id}&select=id,title,post_type,template_id&limit=1`)) || [])[0] : null;
  const tids = [post.template_id, src && src.template_id].filter(Boolean);
  const tpls = tids.length ? ((await d.sbGet("templates", `id=in.(${tids.map((x) => `"${x}"`).join(",")})&select=id,thumb_url,render_url,page_images`)) || []) : [];
  const tpl = tpls.find((t) => t.id === post.template_id) || tpls.find((t) => src && t.id === src.template_id) || null;
  const media = mediaOf(post, src, tpl);
  const items = mediaItemsFor(media);
  if (items.error) return fail(items.error, 400, { n: items.n });

  const prof = await profileOf(d, c.user_id, false);
  const owned = await accountsOf(d, prof);
  const picked = (Array.isArray(b.accountIds) ? b.accountIds : []).map(String);
  // From January 2027 a post is for Instagram or for Facebook (dfy_platforms.sql), and only ever goes there.
  const only = PLATFORMS.includes(post.platform) ? post.platform : null;
  let targets = owned.filter((a) => picked.includes(a.id) && (!only || a.platform === only));
  if (!prof || !targets.length) return fail("accounts", 400, V);

  // Try again after a partly posted one goes only to the accounts that failed.
  const finished = was && ["failed", "partial", "cancelled"].includes(was.status);
  if (was && was.status === "partial" && Array.isArray(was.results)) {
    const bad = was.results.filter((x) => x && x.status === "failed").map((x) => String(x.account_id));
    if (bad.length) targets = targets.filter((t) => bad.includes(t.id));
    if (!targets.length) return fail("alreadyThere", 400);
  }

  // Will Instagram and Facebook take it? The same rules a member's own post is held to.
  const caption = captionOf(post);
  const platforms = [...new Set(targets.map((t) => t.platform))];
  const pic = media.type === "reel" ? null : await d.picture(items.mediaItems[0].url);
  const problems = d.problems(pic, caption, platforms).problems;
  if (problems.length) return d.json({ error: problems[0].message, code: "problems", problems }, 400);

  const body = { content: caption, profileId: prof._id, platforms: targets.map((t) => ({ platform: t.platform, accountId: t.id })), mediaItems: items.mediaItems };
  if (now) body.publishNow = true; else body.scheduledFor = when;
  let prev = !finished && was && was.post_id;
  if (now && prev) { await d.zernio(`/posts/${prev}`, { method: "DELETE" }); prev = null; }
  const r = prev
    ? await d.zernio(`/posts/${prev}`, { method: "PUT", body: JSON.stringify(body) })
    : await d.zernio("/posts", { method: "POST", body: JSON.stringify(body) });
  if (!r.ok) return d.json({ error: (r.data && (r.data.error || r.data.message)) || E.send, code: "send" }, 502);
  const sent = r.data.post || r.data;
  const at = new Date().toISOString();
  const zern = {
    post_id: sent._id || sent.id || prev, status: now ? "posting" : "scheduled", scheduled_for: when,
    accounts: targets.map((t) => ({ id: t.id, platform: t.platform, name: t.name })), by: me, at,
    ...(now ? { now: true } : {}),
    ...(finished && was.status === "partial" && Array.isArray(was.results) ? { results: was.results.filter((x) => x && x.status === "posted") } : {}),
  };
  const patch = { scheduled_at: when, scheduled_by: me, scheduled_via: "hub", post_date: londonYmd(when), zernio: zern, updated_by: me };
  const saved = await d.sbPatch("dfy_client_posts", `id=eq.${pid}`, patch);
  if (!saved || !saved.ok) {
    // It must never be waiting at the scheduler with nothing here to show for it.
    if (!now && zern.post_id) await d.zernio(`/posts/${zern.post_id}`, { method: "DELETE" });
    return fail("send", 502);
  }
  if (now && ["published", "partial", "failed"].includes(sent.status)) {
    await dfyScheduleResult(d, sent);
    const fresh = ((await d.sbGet("dfy_client_posts", `id=eq.${pid}&select=zernio&limit=1`)) || [])[0];
    if (fresh && fresh.zernio) patch.zernio = fresh.zernio;
  }
  return d.json({ ok: true, post: { id: pid, ...patch } }, 200);
}
