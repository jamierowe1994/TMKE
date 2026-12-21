// A Done For You subscriber's portal (Danielle, 14 Dec 2026).
//
// /account/done-for-you reads everything from here, as the signed-in member:
//   GET  /dfy/portal            who they are, their questionnaire, what they
//                               have paid for, and this month's and next
//                               month's posts THAT HAVE COME OUT
//   POST /dfy/portal/concern    "Notice something wrong?" on a post: kept on
//                               the post, emailed and belled to the team
// and the team, on a client's reel post (admins only):
//   POST /dfy/post/video-start, PUT /video-chunk, POST /video-finish,
//   POST /dfy/post/video-remove
//
// What shows and when is decided here, never in the browser: a post is sent
// only once it is scheduled and its week's Friday has come (src/lib/dfy-portal.js).
// Needs supabase/dfy_portal.sql. Everything said to the team is in COPY.
import { dfyBilling, dfyMonthsShown, isShown, postDay, releaseDay, londonYmd, londonTime, monthKey, monthLabel, foldPlatforms, isFacebook, typeOn } from "../../src/lib/dfy-portal.js";
import { storyAnswered, STORY, STORY_ASK } from "../../src/lib/dfy-story.js";
import { DFY_STORY_TO, DFY_REVIEWERS } from "../../src/lib/team-roles.js";
import { PRICES } from "../../src/data/dfy-waitlist.js";
import { storyUrl, onboardingThread, onboardingSeen, onboardingReply } from "./dfy-story.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EDITION = { property: "property", prestige: "prestige", lettings: "lettings", independent: "independent" };

export const COPY = {
  concern: {
    subject: "{name} has a question about a Done For You post",
    heading: "{name} noticed something on a post",
    about: "{title}, going out {when}",
    button: "Open the post",
    bell: "{name} noticed something on a post",
    reply: "Reply on the post in the admin centre and it shows under Your messages on their Done For You page.",
  },
  // Once a week, when their next posts come out (Danielle, 15 Dec: "a cursory
  // email every week when a new post is added, for them to go and check").
  weekly: {   // Danielle's own wording, 15 Dec 2026.
    subject: "Your Content for the Week Ahead",
    heading: "Your Content for the Week Ahead",
    intro: "Your personalised posts for the week commencing {week} are ready to view in your Calendar and Done For You.",
    introMany: "Your personalised posts for the weeks ahead are ready to view in your Calendar and Done For You.",
    coming: "Here's what's coming up:",
    line: "{day} · {time} · {title}",
    ask: "Your posts are already scheduled, so there's nothing you need to do. However, if you'd like to request a change, simply open the relevant post and select 'Notice something wrong?' to let our creative team know.",
    button: "View Your Posts",
    bell: "Your posts for the week commencing {week} are ready to view",
    bellMany: "Your next Done For You posts are ready to view",
  },
  // The team's reply, in the client's bell.
  reply: {
    bell: "We've replied about “{title}”",
    team: "The TMKE team",
    empty: "Write your reply first.",
    none: "There's nothing from them on this post to reply to.",
  },
  errors: {
    notReady: "This isn't set up yet. Please try again shortly.",
    none: "You don't have a Done For You profile yet. Please message us and we'll put it right.",
    post: "We couldn't find that post.",
    empty: "Tell us what you've noticed first.",
    replyEmpty: "Write your reply first.",
    replyNone: "There's nothing from them on this post to reply to.",
    full: "You've sent a few messages about this post already. Please message us from the menu instead.",
    send: "That didn't send. Please try again.",
  },
};

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const nameOf = (c) => String((c.kit && c.kit.about && c.kit.about.name) || c.name || "").replace(/\s*\(test\)\s*$/i, "").trim();
const inList = (ids) => `in.(${ids.map((x) => `"${x}"`).join(",")})`;

async function clientOf(d, user) {
  const rows = await d.sbGet("dfy_clients", `user_id=eq.${encodeURIComponent(user.id)}&ended_on=is.null&select=id,name,edition,kit,story,photos,videos,cover_url,months,story_sent_at,story_submitted_at&limit=1`);
  return rows === null ? { error: "notReady" } : rows[0] ? { c: rows[0] } : { error: "none" };
}

/* ---- Messages about a post (Danielle, 15 Dec) ----
   "Notice something wrong?" starts one; the team replies from the post in the
   admin centre; both sit on the post as `concerns`, oldest first:
     { from: "client" | "team", at, message, by (email, never sent to the
       client), seen_at (a team reply the client has opened) }
   An entry from before replies existed has no `from` and is the client's. */
const isTeam = (x) => x && x.from === "team";
const teamName = (email) => { const k = DFY_REVIEWERS.find((r) => String(r.email).toLowerCase() === String(email || "").toLowerCase()); return k ? k.name : COPY.reply.team; };
async function threadsFor(d, c) {
  const rows = (await d.sbGet("dfy_client_posts", `client_id=eq.${c.id}&concerns=not.is.null&select=id,source_post_id,post_date,scheduled_at,concerns&limit=200`)) || [];
  const mine = rows.filter((r) => Array.isArray(r.concerns) && r.concerns.length);
  if (!mine.length) return [];
  const ids = [...new Set(mine.map((r) => r.source_post_id).filter(Boolean))];
  const src = ids.length ? ((await d.sbGet("content_month_posts", `id=${inList(ids)}&select=id,title`)) || []) : [];
  return mine.map((r) => {
    const items = r.concerns.filter((x) => x && x.message).map((x) => ({ from: isTeam(x) ? "team" : "you", name: isTeam(x) ? teamName(x.by) : "", at: x.at, message: String(x.message) }));
    return {
      post_id: r.id, title: (src.find((x) => x.id === r.source_post_id) || {}).title || "A post", day: postDay(r),
      items, unread: r.concerns.filter((x) => isTeam(x) && !x.seen_at).length, last_at: (items[items.length - 1] || {}).at || null,
    };
  }).sort((a, b) => String(b.last_at).localeCompare(String(a.last_at)));
}

/* One month for the member: the posts that have come out, each with its
   pictures, its video if it's a reel, its caption and when it goes out; and,
   as `soon`, the ones still to come, by day, title and kind only, so their
   calendar can show a "coming soon" on the day (Danielle, 14 Dec). Nothing of
   an unreleased post's design or caption ever leaves here. */
async function monthFor(d, c, key, today) {
  const out = { key, label: monthLabel(key, true), posts: [], soon: [] };
  const cm = ((await d.sbGet("content_months", `edition=eq.${encodeURIComponent(EDITION[c.edition] || c.edition)}&month=eq.${key}-01&select=id&limit=1`)) || [])[0];
  if (!cm) return out;
  const rows = await d.sbGet("dfy_client_posts", `client_id=eq.${c.id}&month_id=eq.${cm.id}&select=*&order=post_date.asc`);
  // Before supabase/dfy_portal.sql has run nothing can be scheduled, so nothing shows: the rest of the page still opens.
  if (rows === null) return out;
  // One post on Instagram and Facebook at the same time shows once, saying both.
  const outNow = rows.filter((r) => isShown(r, c, today));
  const shown = foldPlatforms(outNow);
  if (!rows.length) return out;
  const srcIds = [...new Set(rows.map((r) => r.source_post_id).filter(Boolean))];
  const src = srcIds.length ? ((await d.sbGet("content_month_posts", `id=${inList(srcIds)}&select=id,title,post_type,template_id`)) || []) : [];
  const twin = (r) => isFacebook(r) && r.same_as_instagram && rows.some((x) => !isFacebook(x) && x.source_post_id === r.source_post_id && postDay(x) === postDay(r));
  out.soon = rows.filter((r) => !outNow.includes(r) && postDay(r) && !twin(r)).map((r) => {
    const s = src.find((x) => x.id === r.source_post_id) || {};
    return { day: postDay(r), title: s.title || "", type: s.post_type || "single", on: r.platform === "instagram" || r.platform === "facebook" ? [r.platform] : [] };
  }).sort((a, b) => String(a.day).localeCompare(String(b.day)));
  if (!shown.length) return out;
  const tids = [...new Set([...shown.map((r) => r.template_id), ...shown.map((r) => (src.find((x) => x.id === r.source_post_id) || {}).template_id)].filter(Boolean))];
  const tpl = tids.length ? ((await d.sbGet("templates", `id=${inList(tids)}&select=id,thumb_url,render_url,page_images`)) || []) : [];
  const T = (id) => tpl.find((t) => t.id === id) || null;
  out.posts = shown.map((r) => {
    const s = src.find((x) => x.id === r.source_post_id) || {};
    const t = T(r.template_id) || T(s.template_id) || {};
    const pages = (Array.isArray(t.page_images) ? t.page_images : []).map((x) => x && (x.render || x.thumb)).filter(Boolean);
    const slides = pages.length ? pages : [t.render_url || t.thumb_url].filter(Boolean);
    return {
      id: r.id, title: s.title || "", type: typeOn(r, s.post_type || "single", slides.length), on: r.on,
      day: postDay(r), time: londonTime(r.scheduled_at), scheduled_at: r.scheduled_at,
      cover: t.thumb_url || slides[0] || null, slides, video: r.video_url || null,
      caption: r.caption || "", hashtags: r.hashtags || "",
    };
  }).sort((a, b) => String(a.scheduled_at).localeCompare(String(b.scheduled_at)));
  return out;
}

async function subscriptionOf(d, userId) {
  const rows = await d.sbGet("member_subscriptions", `user_id=eq.${encodeURIComponent(userId)}&level=eq.done_for_you&status=in.(active,past_due,cancelling)&select=status,cancel_at_period_end,price_pence,mode&order=created_at.desc&limit=1`);
  return (rows || [])[0] || null;
}

export async function dfyPortalRoute(d, request, url, path) {
  const E = COPY.errors;
  const fail = (code, status) => d.json({ error: E[code] || code, code }, status || 400);

  // ---- The team: a client's reel, on its post ----
  if (path.includes("/dfy/post/video-")) {
    const me = await d.user();
    if (!me) return d.json({ error: "Admins only." }, 403);
    // A Facebook post can play the Instagram post's video: it's deleted only when no post has it any more.
    const inUse = async (key) => { const r = await d.sbGet("dfy_client_posts", `video_key=eq.${encodeURIComponent(key)}&select=id&limit=1`); return r === null || r.length > 0; };
    const mine = (key) => /^dfy-posts\/[0-9a-f-]{36}\/[^/]+\.(mp4|mov)$/.test(key);
    if (path.endsWith("/video-start") && request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      const id = String(b.post_id || ""), type = String(b.type || "").toLowerCase(), name = String(b.name || "video.mp4");
      if (!UUID.test(id)) return d.json({ error: "Which post?" }, 400);
      if (!["video/mp4", "video/quicktime"].includes(type) && !/\.(mp4|mov)$/i.test(name)) return d.json({ error: "Use an MP4 or MOV video." }, 400);
      if (Number(b.bytes) > d.maxVideo) return d.json({ error: "That video is over 300 MB. Export it smaller and try again." }, 413);
      const ext = /\.mov$/i.test(name) || type === "video/quicktime" ? "mov" : "mp4";
      const key = `dfy-posts/${id}/${Date.now()}-reel.${ext}`;
      const mp = await d.bucket.createMultipartUpload(key, { httpMetadata: { contentType: ext === "mov" ? "video/quicktime" : "video/mp4" } });
      return d.json({ ok: true, key, uploadId: mp.uploadId }, 200);
    }
    if (path.endsWith("/video-chunk") && request.method === "PUT") {
      const key = url.searchParams.get("key") || "", uploadId = url.searchParams.get("uploadId") || "";
      const n = parseInt(url.searchParams.get("partNumber") || "0", 10);
      if (!mine(key) || !uploadId || !(n >= 1 && n <= 100)) return d.json({ error: "That upload isn't right." }, 400);
      const part = await d.bucket.resumeMultipartUpload(key, uploadId).uploadPart(n, await request.arrayBuffer());
      return d.json({ ok: true, partNumber: n, etag: part.etag }, 200);
    }
    if (path.endsWith("/video-finish") && request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      const key = String(b.key || ""), id = key.split("/")[1] || "";
      if (!mine(key) || !b.uploadId || !Array.isArray(b.parts)) return d.json({ error: "That upload isn't right." }, 400);
      const obj = await d.bucket.resumeMultipartUpload(key, String(b.uploadId)).complete(b.parts.map((p) => ({ partNumber: Number(p.partNumber), etag: String(p.etag) })));
      if (obj.size > d.maxVideo) { await d.bucket.delete(key); return d.json({ error: "That video is over 300 MB." }, 413); }
      const old = ((await d.sbGet("dfy_client_posts", `id=eq.${id}&select=video_key&limit=1`)) || [])[0];
      const video_url = d.fileUrl(key);
      const res = await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { video_url, video_key: key, updated_by: me });
      if (!res || !res.ok) { await d.bucket.delete(key); return fail("notReady", 503); }
      if (old && old.video_key && old.video_key !== key && mine(old.video_key) && !(await inUse(old.video_key))) { try { await d.bucket.delete(old.video_key); } catch (_) {} }
      return d.json({ ok: true, video_url, video_key: key }, 200);
    }
    if (path.endsWith("/video-remove") && request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      const id = String(b.post_id || "");
      if (!UUID.test(id)) return d.json({ error: "Which post?" }, 400);
      const old = ((await d.sbGet("dfy_client_posts", `id=eq.${id}&select=video_key&limit=1`)) || [])[0];
      const res = await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { video_url: null, video_key: null, updated_by: me });
      if (!res || !res.ok) return fail("notReady", 503);
      if (old && old.video_key && mine(old.video_key) && !(await inUse(old.video_key))) { try { await d.bucket.delete(old.video_key); } catch (_) {} }
      return d.json({ ok: true }, 200);
    }
    return d.json({ error: "Not found" }, 404);
  }

  // ---- The team: a reply to what a client noticed, shown on their Done For You page ----
  if (path.endsWith("/dfy/portal/reply") && request.method === "POST") {
    const me = await d.user();
    if (!me) return d.json({ error: "Admins only." }, 403);
    const b = await request.json().catch(() => ({}));
    const id = String(b.post_id || ""), message = String(b.message || "").trim().slice(0, 1500);
    if (!message) return fail("replyEmpty");
    if (!UUID.test(id)) return fail("post", 404);
    const row = ((await d.sbGet("dfy_client_posts", `id=eq.${id}&select=id,client_id,source_post_id,concerns&limit=1`)) || [])[0];
    if (!row) return fail("post", 404);
    const list = Array.isArray(row.concerns) ? row.concerns : [];
    if (!list.some((x) => !isTeam(x))) return fail("replyNone");
    const at = new Date().toISOString();
    const next = [...list, { from: "team", at, message, by: me }];
    const res = await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { concerns: next });
    if (!res || !res.ok) return fail("send", 502);
    // Their bell says so; the message itself is on their Done For You page.
    try {
      const c = ((await d.sbGet("dfy_clients", `id=eq.${row.client_id}&select=id,user_id&limit=1`)) || [])[0];
      const s = row.source_post_id ? ((await d.sbGet("content_month_posts", `id=eq.${row.source_post_id}&select=title&limit=1`)) || [])[0] : null;
      if (c && c.user_id && d.notifyMember) await d.notifyMember(c.user_id, { kind: "dfy_reply", title: fill(COPY.reply.bell, { title: (s && s.title) || "your post" }), body: message.slice(0, 200), href: `/account/done-for-you?thread=${encodeURIComponent(id)}`, meta: { post_id: id } });
    } catch (e) { console.error("dfy reply bell", e && e.message); }
    return d.json({ ok: true, concerns: next }, 200);
  }

  // ---- Everything else is the member's own ----
  const user = await d.member();
  if (!user) return d.json({ error: "Not signed in." }, 401);
  const got = await clientOf(d, user);
  if (got.error === "notReady") return fail("notReady", 503);
  const today = londonYmd();

  if (path.endsWith("/dfy/portal") && request.method === "GET") {
    if (got.error) return d.json({ ok: true, client: null }, 200);
    const c = got.c, kit = c.kit || {};
    const pics = Array.isArray(c.photos) ? c.photos.filter((p) => p && p.src) : [];
    const photo = c.cover_url || (pics.find((p) => p.tag === "lifestyle") || pics[0] || {}).src || kit.headshot || kit.brandPhoto || "";
    const sub = await subscriptionOf(d, user.id);
    const billing = dfyBilling({ months: c.months, sub, today });
    const price = PRICES.subscription;
    billing.price = sub && sub.price_pence > 0 ? `£${(sub.price_pence / 100).toFixed(2).replace(/\.00$/, "")} + VAT` : `${price.price} ${price.per.replace(/\s*\/\s*month/i, "")}`.trim();
    billing.test = !!(sub && sub.mode === "test");
    // Only months they've paid for: last month, this month, and next month once it's paid.
    const now = monthKey(today), months = [];
    for (const key of dfyMonthsShown(c.months, today)) months.push({ ...(await monthFor(d, c, key, today)), current: key === now, past: key < now });
    // The questionnaire a part at a time, in the order they're asked, for the "what's left" bar.
    // Each part is its questions and, as one more step, its photos or videos, as the questionnaire itself counts (Danielle, 15 Dec).
    const vids = Array.isArray(c.videos) ? c.videos : [];
    const parts = STORY_ASK.map((k) => { const g = STORY.find((x) => x.key === k), a = (c.story && Array.isArray(c.story[k]) ? c.story[k] : []).slice(0, g.qs.length);
      const answered = a.filter((x) => x && String(x).trim()).length, media = pics.some((p) => p.from === "questionnaire" && p.part === k) || vids.some((v) => v && v.part === k);
      return { key: k, label: g.you.title, answered, of: g.qs.length, media, done: answered + (media ? 1 : 0), steps: g.qs.length + 1 }; });
    return d.json({
      ok: true, today,
      client: { name: nameOf(c), first: nameOf(c).split(/\s+/)[0] || "", photo: photo || null, focus: photo ? await d.focus(photo) : null },
      questionnaire: { url: await storyUrl(d, c.id), answered: storyAnswered(c.story), parts, sent: !!c.story_submitted_at, sent_at: c.story_submitted_at || null,
        photos: pics.filter((p) => p.from === "questionnaire").length },
      // Onboarding's own conversation sits with the posts' (Danielle, 21 Dec).
      billing, months, messages: await threadsFor(d, c).then(async (t) => { const o = await onboardingThread(d, c, teamName).catch(() => null); return o ? [o, ...t].sort((a, b) => String(b.last_at).localeCompare(String(a.last_at))) : t; }),
    }, 200);
  }

  // They've opened a thread: the team's replies in it are seen.
  if (path.endsWith("/dfy/portal/seen") && request.method === "POST") {
    if (got.error) return fail("none", 404);
    const b = await request.json().catch(() => ({}));
    const id = String(b.post_id || "");
    if (id === "onboarding") { await onboardingSeen(d, got.c).catch(() => {}); return d.json({ ok: true }, 200); }
    if (!UUID.test(id)) return fail("post", 404);
    const row = ((await d.sbGet("dfy_client_posts", `id=eq.${id}&client_id=eq.${got.c.id}&select=id,concerns&limit=1`)) || [])[0];
    if (!row) return fail("post", 404);
    const list = Array.isArray(row.concerns) ? row.concerns : [];
    if (list.some((x) => isTeam(x) && !x.seen_at)) {
      const at = new Date().toISOString();
      await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { concerns: list.map((x) => (isTeam(x) && !x.seen_at ? { ...x, seen_at: at } : x)) });
    }
    return d.json({ ok: true }, 200);
  }

  if (path.endsWith("/dfy/portal/concern") && request.method === "POST") {
    if (got.error) return fail("none", 404);
    const c = got.c;
    const b = await request.json().catch(() => ({}));
    const id = String(b.post_id || ""), message = String(b.message || "").trim().slice(0, 1500);
    if (!message) return fail("empty");
    // A reply about their onboarding (dfy-story.js).
    if (id === "onboarding") { const r = await onboardingReply(d, c, message, user.email); return r.ok ? d.json({ ok: true }, 200) : fail("send", 502); }
    if (!UUID.test(id)) return fail("post", 404);
    const row = ((await d.sbGet("dfy_client_posts", `id=eq.${id}&client_id=eq.${c.id}&select=id,source_post_id,post_date,scheduled_at,concerns&limit=1`)) || [])[0];
    // Only a post they can see: nothing about one that hasn't come out yet.
    if (!row || !isShown(row, c, today)) return fail("post", 404);
    const list = Array.isArray(row.concerns) ? row.concerns : [];
    if (list.filter((x) => !isTeam(x)).length >= 10) return fail("full", 429);
    const at = new Date().toISOString();
    const res = await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { concerns: [...list, { from: "client", at, message, by: user.email || null }] });
    if (!res || !res.ok) return fail("send", 502);
    const s = row.source_post_id ? ((await d.sbGet("content_month_posts", `id=eq.${row.source_post_id}&select=title&limit=1`)) || [])[0] : null;
    const day = postDay(row);
    const when = new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    const K = COPY.concern, V = { name: nameOf(c), title: (s && s.title) || "A post", when };
    const href = `/admin/done-for-you?c=${encodeURIComponent(c.id)}&post=${encodeURIComponent(id)}`;
    const S = d.styles;
    const html = `<div style="${S.WRAP}">
      <h1 style="${S.H1}">${esc(fill(K.heading, V))}</h1>
      <p style="${S.P}">${esc(fill(K.about, V))}</p>
      <p style="${S.P}">${esc(message).replace(/\n/g, "<br>")}</p>
      <p style="${S.P}">${esc(K.reply)}</p>
      <p style="${S.P}"><a href="${esc(d.site + href)}" style="${S.BTN}">${esc(K.button)}</a></p>
    </div>`;
    try { await d.sendEmail({ to: DFY_STORY_TO, subject: fill(K.subject, V), html: await d.wrapTeam(html) }); } catch (e) { console.error("dfy concern email", e && e.message); }
    try {
      await d.sbPost("admin_notifications", { area: "social", event: "dfy_post_concern", title: fill(K.bell, V), body: `${V.title}: ${message}`.slice(0, 300), href, recipients: DFY_STORY_TO.map((a) => String(a).toLowerCase()), meta: { key: `concern:${id}:${at}` } });
    } catch (e) { console.error("dfy concern bell", e && e.message); }
    return d.json({ ok: true }, 200);
  }

  return d.json({ error: "Not found" }, 404);
}

export { releaseDay };


/* ---- The weekly "your posts are ready" email (Danielle, 15 Dec) ----
   Run once a day at 9am UK. A client is emailed once for each week of posts:
   the first morning that week's posts are out for them (the Friday before, by
   the release rule; a test client's as soon as they're scheduled) and still to
   go out. What they've been told is kept as their bell notification
   (member_notifications, kind dfy_week_ready, meta.weeks), so nothing new is
   needed in the database and a week is never emailed twice. The bell is
   written first: if the email then fails they still have the bell, and they
   are never emailed every morning. */
const weekOf = (ymd) => { const d = new Date(releaseDay(ymd) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 3); return d.toISOString().slice(0, 10); };
const longDay = (ymd, weekday) => new Date(ymd + "T12:00:00Z").toLocaleDateString("en-GB", { ...(weekday ? { weekday: "long" } : {}), day: "numeric", month: "long", timeZone: "UTC" });
const clockOf = (hm) => { const [h, m] = String(hm || "").split(":").map(Number); if (isNaN(h)) return ""; return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };
export async function dfyWeekly(d, today) {
  const t = today || londonYmd();
  const out = { sent: 0, failed: 0 };
  const from = new Date(Date.parse(`${t}T00:00:00Z`) - 86400000).toISOString();
  const posts = (await d.sbGet("dfy_client_posts", `scheduled_at=gte."${from}"&select=*&limit=2000`)) || [];
  if (!posts.length) return out;
  const uniq = (a) => [...new Set(a.filter(Boolean))];
  const [clients, cms, src] = await Promise.all([
    d.sbGet("dfy_clients", `id=${inList(uniq(posts.map((p) => p.client_id)))}&select=id,name,kit,user_id,months,ended_on`),
    d.sbGet("content_months", `id=${inList(uniq(posts.map((p) => p.month_id)))}&select=id,month`),
    d.sbGet("content_month_posts", `id=${inList(uniq(posts.map((p) => p.source_post_id)))}&select=id,title`),
  ]);
  const W = COPY.weekly, S = d.styles;
  for (const c of clients || []) {
    // The same people the calendar job writes for: a login, still with us, a month they've paid for.
    if (!c.user_id || c.ended_on) continue;
    const paid = dfyMonthsShown(c.months, t);
    const mine = foldPlatforms(posts.filter((p) => {
      const cm = (cms || []).find((x) => x.id === p.month_id), day = postDay(p);
      return p.client_id === c.id && day && day >= t && isShown(p, c, t) && cm && paid.includes(monthKey(String(cm.month)));
    }));
    if (!mine.length) continue;
    const told = new Set(((await d.sbGet("member_notifications", `user_id=eq.${c.user_id}&kind=eq.dfy_week_ready&select=meta&order=created_at.desc&limit=60`)) || []).flatMap((n) => (n.meta && n.meta.weeks) || []));
    const fresh = mine.filter((p) => !told.has(weekOf(postDay(p)))).sort((a, b) => String(a.scheduled_at).localeCompare(String(b.scheduled_at)));
    if (!fresh.length) continue;
    const weeks = uniq(fresh.map((p) => weekOf(postDay(p)))).sort(), one = weeks.length === 1, V = { week: longDay(weeks[0]) };
    const rung = await d.notifyMember(c.user_id, { kind: "dfy_week_ready", title: fill(one ? W.bell : W.bellMany, V), href: "/account/done-for-you", meta: { weeks } });
    if (!rung) { out.failed++; continue; }
    const to = await d.userEmail(c.user_id).catch(() => null);
    if (!to) { out.failed++; continue; }
    const first = nameOf(c).split(/\s+/)[0] || "";
    const lines = fresh.map((p) => fill(W.line, { day: longDay(postDay(p), true), time: clockOf(londonTime(p.scheduled_at)), title: `${((src || []).find((x) => x.id === p.source_post_id) || {}).title || "A post"}${isFacebook(p) ? " (Facebook)" : ""}` }));
    const html = `<div style="${S.WRAP}">
      <h1 style="${S.H1}">${esc(W.heading)}</h1>
      <p style="${S.P}">Hi${first ? " " + esc(first) : ""},</p>
      <p style="${S.P}">${esc(fill(one ? W.intro : W.introMany, V))}</p>
      <p style="${S.P}"><b>${esc(W.coming)}</b></p>
      <p style="${S.P}">${lines.map(esc).join("<br>")}</p>
      <p style="${S.P}">${esc(W.ask)}</p>
      <p style="${S.P}"><a href="${esc(d.site + "/account/done-for-you")}" style="${S.BTN}">${esc(W.button)}</a></p>
      <p style="${S.P}">The TMKE Team</p>
    </div>`;
    let res;
    try { res = await d.sendEmail({ to, subject: W.subject, html: await d.wrap(html) }); } catch (e) { res = { ok: false, error: e && e.message }; }
    if (res && res.ok) out.sent++; else { out.failed++; console.error("dfy weekly email", c.id, res && res.error); }
  }
  return out;
}
