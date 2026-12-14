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
import { dfyBilling, dfyMonthsShown, isShown, postDay, releaseDay, londonYmd, londonTime, monthKey, monthLabel } from "../../src/lib/dfy-portal.js";
import { storyAnswered, STORY, STORY_ASK } from "../../src/lib/dfy-story.js";
import { DFY_STORY_TO } from "../../src/lib/team-roles.js";
import { PRICES } from "../../src/data/dfy-waitlist.js";
import { storyUrl } from "./dfy-story.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EDITION = { property: "property", prestige: "prestige", lettings: "lettings", independent: "independent" };

export const COPY = {
  concern: {
    subject: "{name} has a question about a Done For You post",
    heading: "{name} noticed something on a post",
    about: "{title}, going out {when}",
    button: "Open the post",
    bell: "{name} noticed something on a post",
  },
  errors: {
    notReady: "This isn't set up yet. Please try again shortly.",
    none: "You don't have a Done For You profile yet. Please message us and we'll put it right.",
    post: "We couldn't find that post.",
    empty: "Tell us what you've noticed first.",
    full: "You've sent a few messages about this post already. Please message us from the menu instead.",
    send: "That didn't send. Please try again.",
  },
};

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const nameOf = (c) => String((c.kit && c.kit.about && c.kit.about.name) || c.name || "").replace(/\s*\(test\)\s*$/i, "").trim();
const inList = (ids) => `in.(${ids.map((x) => `"${x}"`).join(",")})`;

async function clientOf(d, user) {
  const rows = await d.sbGet("dfy_clients", `user_id=eq.${encodeURIComponent(user.id)}&ended_on=is.null&select=id,name,edition,kit,story,photos,cover_url,months,story_sent_at,story_submitted_at&limit=1`);
  return rows === null ? { error: "notReady" } : rows[0] ? { c: rows[0] } : { error: "none" };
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
  const rows = await d.sbGet("dfy_client_posts", `client_id=eq.${c.id}&month_id=eq.${cm.id}&select=id,source_post_id,template_id,post_date,caption,hashtags,scheduled_at,video_url&order=post_date.asc`);
  // Before supabase/dfy_portal.sql has run nothing can be scheduled, so nothing shows: the rest of the page still opens.
  if (rows === null) return out;
  const shown = rows.filter((r) => isShown(r, c, today));
  if (!rows.length) return out;
  const srcIds = [...new Set(rows.map((r) => r.source_post_id).filter(Boolean))];
  const src = srcIds.length ? ((await d.sbGet("content_month_posts", `id=${inList(srcIds)}&select=id,title,post_type,template_id`)) || []) : [];
  out.soon = rows.filter((r) => !shown.includes(r) && postDay(r)).map((r) => {
    const s = src.find((x) => x.id === r.source_post_id) || {};
    return { day: postDay(r), title: s.title || "", type: s.post_type || "single" };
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
      id: r.id, title: s.title || "", type: s.post_type || "single",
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
      if (old && old.video_key && old.video_key !== key && mine(old.video_key)) { try { await d.bucket.delete(old.video_key); } catch (_) {} }
      return d.json({ ok: true, video_url, video_key: key }, 200);
    }
    if (path.endsWith("/video-remove") && request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      const id = String(b.post_id || "");
      if (!UUID.test(id)) return d.json({ error: "Which post?" }, 400);
      const old = ((await d.sbGet("dfy_client_posts", `id=eq.${id}&select=video_key&limit=1`)) || [])[0];
      const res = await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { video_url: null, video_key: null, updated_by: me });
      if (!res || !res.ok) return fail("notReady", 503);
      if (old && old.video_key && mine(old.video_key)) { try { await d.bucket.delete(old.video_key); } catch (_) {} }
      return d.json({ ok: true }, 200);
    }
    return d.json({ error: "Not found" }, 404);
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
    const parts = STORY_ASK.map((k) => { const g = STORY.find((x) => x.key === k), a = (c.story && Array.isArray(c.story[k]) ? c.story[k] : []).slice(0, g.qs.length);
      return { key: k, label: g.you.title, answered: a.filter((x) => x && String(x).trim()).length, of: g.qs.length }; });
    return d.json({
      ok: true, today,
      client: { name: nameOf(c), first: nameOf(c).split(/\s+/)[0] || "", photo: photo || null, focus: photo ? await d.focus(photo) : null },
      questionnaire: { url: await storyUrl(d, c.id), answered: storyAnswered(c.story), parts, sent: !!c.story_submitted_at, sent_at: c.story_submitted_at || null,
        photos: pics.filter((p) => p.from === "questionnaire").length },
      billing, months,
    }, 200);
  }

  if (path.endsWith("/dfy/portal/concern") && request.method === "POST") {
    if (got.error) return fail("none", 404);
    const c = got.c;
    const b = await request.json().catch(() => ({}));
    const id = String(b.post_id || ""), message = String(b.message || "").trim().slice(0, 1500);
    if (!message) return fail("empty");
    if (!UUID.test(id)) return fail("post", 404);
    const row = ((await d.sbGet("dfy_client_posts", `id=eq.${id}&client_id=eq.${c.id}&select=id,source_post_id,post_date,scheduled_at,concerns&limit=1`)) || [])[0];
    // Only a post they can see: nothing about one that hasn't come out yet.
    if (!row || !isShown(row, c, today)) return fail("post", 404);
    const list = Array.isArray(row.concerns) ? row.concerns : [];
    if (list.length >= 10) return fail("full", 429);
    const at = new Date().toISOString();
    const res = await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { concerns: [...list, { at, message, by: user.email || null }] });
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
      ${user.email ? `<p style="${S.P}">Reply to them at ${esc(user.email)}.</p>` : ""}
      <p style="${S.P}"><a href="${esc(d.site + href)}" style="${S.BTN}">${esc(K.button)}</a></p>
    </div>`;
    try { await d.sendEmail({ to: DFY_STORY_TO, subject: fill(K.subject, V), html: await d.wrap(html) }); } catch (e) { console.error("dfy concern email", e && e.message); }
    try {
      await d.sbPost("admin_notifications", { area: "social", event: "dfy_post_concern", title: fill(K.bell, V), body: `${V.title}: ${message}`.slice(0, 300), href, recipients: DFY_STORY_TO.map((a) => String(a).toLowerCase()), meta: { key: `concern:${id}:${at}` } });
    } catch (e) { console.error("dfy concern bell", e && e.message); }
    return d.json({ ok: true }, 200);
  }

  return d.json({ error: "Not found" }, 404);
}

export { releaseDay };
