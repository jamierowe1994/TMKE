// Done For You posts on the client's own calendar (Danielle, 14 Dec 2026).
//
// When a client's post comes out to them (scheduled, and its week's Friday
// has come: the same rule as their Done For You page, src/lib/dfy-portal.js)
// it is also put on Your calendar in their planner, as a post of their own:
// its picture, caption, day and time. Run on the five-minute tick.
//
// What keeps it safe:
//   * The row never carries details.zernio and its reminder is off, so the
//     hub neither posts it nor emails "your post is planned for today". The
//     team has already scheduled it; /schedule/post refuses a row that has
//     details.dfy_post_id, so the client can't send it out a second time.
//   * Each post remembers the row it made (calendar_item_id) and what it last
//     wrote there (calendar_sig), so a tick with nothing new is one read.
//     The row is written again only when the team changes the post. A client
//     who edits or removes their row keeps it that way until then.
//   * Taken off the schedule (or moved to a later week), the row goes, and
//     comes back when the post comes out again.
//   * Only months the client has paid for, as on their page.
//
// Needs supabase/dfy_calendar.sql (and dfy_portal.sql before it). Until both
// have run the first read fails and nothing happens.
import { dfyMonthsShown, isShown, londonYmd, londonTime, monthKey, foldPlatforms, isFacebook, typeOn } from "../../src/lib/dfy-portal.js";

const inList = (ids) => `in.(${ids.map((x) => `"${x}"`).join(",")})`;
const uniq = (list) => [...new Set(list.filter(Boolean))];
const FALLBACK_TITLE = "Done For You post";

// How far back a post is still looked at: long enough to catch a change made after it went out.
const LOOK_BACK_DAYS = 7;

/* What the calendar row should say for this post. */
export function calendarRowFor(post, src, tpl) {
  const s = src || {}, t = tpl || {};
  const pages = (Array.isArray(t.page_images) ? t.page_images : []).map((x) => x && (x.render || x.thumb)).filter(Boolean);
  const slides = pages.length ? pages : [t.render_url || t.thumb_url].filter(Boolean);
  const caption = [String(post.caption || "").trim(), String(post.hashtags || "").trim()].filter(Boolean).join("\n\n");
  const type = typeOn(post, s.post_type || "single", slides.length);
  return {
    scheduled_date: londonYmd(post.scheduled_at),
    scheduled_time: londonTime(post.scheduled_at) || "09:00",
    has_time: true,
    title: s.title || FALLBACK_TITLE,
    caption: caption || null,
    asset_url: slides[0] || t.thumb_url || null,
    thumbnail_url: t.thumb_url || slides[0] || null,
    details: {
      dfy_post_id: String(post.id),
      dfy_type: type,
      ...(slides.length > 1 ? { dfy_slides: slides } : {}),
      ...(post.video_url ? { dfy_video: post.video_url } : {}),
      ...(post.on && post.on.length ? { dfy_on: post.on } : {}),   // where it goes out, from January 2027
    },
  };
}
// Changes whenever anything the client would see changes.
export const sigOf = (row) => JSON.stringify([row.scheduled_date, row.scheduled_time, row.title, row.caption, row.asset_url, row.thumbnail_url, row.details.dfy_slides || [], row.details.dfy_video || "", ...(row.details.dfy_on ? [row.details.dfy_on] : [])]);

/* d: { sbGet, sbPost, sbPatch, sbPatchReturn, sbDelete }. Returns what it did, for the log and the tests. */
export async function syncDfyCalendar(d, today) {
  const t = today || londonYmd();
  const out = { added: 0, changed: 0, removed: 0, skipped: 0 };
  const since = new Date(Date.parse(`${t}T00:00:00Z`) - LOOK_BACK_DAYS * 86400000).toISOString();
  const posts = await d.sbGet("dfy_client_posts",
    `or=(scheduled_at.gte."${since}",and(scheduled_at.is.null,calendar_item_id.not.is.null))`
    + `&select=*&limit=2000`);
  if (!posts || !posts.length) return out;   // null: the SQL hasn't run

  // Whose they are comes first: a test client's posts are out the moment they're scheduled (isShown).
  const clients = (await d.sbGet("dfy_clients", `id=${inList(uniq(posts.map((p) => p.client_id)))}&select=id,name,user_id,months,ended_on`)) || [];
  const C = (p) => clients.find((x) => x.id === p.client_id) || null;
  const out_ = (p) => isShown(p, C(p), t);

  // Posts to take off: not scheduled any more, or not out yet, but with a row.
  // The same post on Instagram and Facebook at the same time is one entry, so a Facebook one folded into it has none of its own.
  const live = foldPlatforms(posts.filter(out_));
  const gone = posts.filter((p) => p.calendar_item_id && !live.some((x) => x.id === p.id));
  for (const p of gone) {
    await d.sbDelete("calendar_items", `id=eq.${p.calendar_item_id}&details->>dfy_post_id=eq.${p.id}`);
    await d.sbPatch("dfy_client_posts", `id=eq.${p.id}`, { calendar_item_id: null, calendar_sig: null });
    out.removed++;
  }

  if (!live.length) return out;
  const [src, cms] = await Promise.all([
    d.sbGet("content_month_posts", `id=${inList(uniq(live.map((p) => p.source_post_id)))}&select=id,title,post_type,template_id`),
    d.sbGet("content_months", `id=${inList(uniq(live.map((p) => p.month_id)))}&select=id,month`),
  ]);
  const S = (id) => (src || []).find((x) => x.id === id) || null;
  const tids = uniq([...live.map((p) => p.template_id), ...(src || []).map((s) => s.template_id)]);
  const tpl = tids.length ? ((await d.sbGet("templates", `id=${inList(tids)}&select=id,thumb_url,render_url,page_images`)) || []) : [];
  const T = (id) => tpl.find((x) => x.id === id) || null;

  for (const p of live) {
    const c = C(p);
    const cm = (cms || []).find((x) => x.id === p.month_id);
    // No login to put it on, a client who has left, or a month they haven't paid for: nothing of theirs is touched.
    if (!c || !c.user_id || c.ended_on || !cm || !dfyMonthsShown(c.months, t).includes(monthKey(String(cm.month)))) { out.skipped++; continue; }
    const s = S(p.source_post_id);
    const row = calendarRowFor(p, s, T(p.template_id) || T(s && s.template_id));
    const sig = sigOf(row);
    if (p.calendar_item_id && p.calendar_sig === sig) continue;   // nothing new

    let id = null;
    if (p.calendar_item_id) {
      // Their row keeps anything else it has gathered (a checklist, notes); only what we wrote is written again.
      const had = ((await d.sbGet("calendar_items", `id=eq.${p.calendar_item_id}&user_id=eq.${c.user_id}&select=id,details`)) || [])[0];
      if (had) {
        const { dfy_slides, dfy_video, dfy_on, ...keep } = had.details || {};
        const done = await d.sbPatchReturn("calendar_items", `id=eq.${had.id}&user_id=eq.${c.user_id}`, { ...row, details: { ...keep, ...row.details } });
        if (done && done.length) { id = had.id; out.changed++; }
      }
    }
    if (!id) {
      const res = await d.sbPost("calendar_items", {
        user_id: c.user_id, ...row, platform_hint: isFacebook(p) ? "facebook" : "instagram", status: "scheduled", reminder: false,
      }, "return=representation");
      const made = res && res.ok ? await res.json().catch(() => null) : null;
      id = made && made[0] && made[0].id;
      if (!id) { out.skipped++; continue; }
      out.added++;
    }
    await d.sbPatch("dfy_client_posts", `id=eq.${p.id}`, { calendar_item_id: id, calendar_sig: sig });
  }
  return out;
}
