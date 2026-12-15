// A Done For You subscriber's monthly plan email (Danielle, 15 Dec 2026).
//
// Before the team starts on a month, Admin › Done For You › The 10 asks
// "Are you happy with the 10?" and then "Are you happy to send these to the
// client?". Saying yes sends this email: the month's ten as they look in the
// Content Calendar (the original designs, before they're personalised), with
// the day each goes out. Agreed from docs/email-mockups/dfy-month-plan.html.
//
//   POST /dfy/plan/preview  { client_id, month_id }  the email, not sent
//   POST /dfy/plan/send     { client_id, month_id }  sends it and keeps when,
//                                                    by whom and to whom on
//                                                    dfy_client_months
// Admins only. Needs supabase/dfy_plan_email.sql. Wording is all in COPY.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const COPY = {
  subject: "Your {month} content plan.",
  heading: "Your {month} Content Plan.",
  sub: "Done For You · {monthYear}",
  intro: "Here's your content for {month}. These are the {count} posts from your Content Calendar that we'll be personalising for you, shown as they appear in the calendar, with the day each one will go out.",
  posts: "Posts",
  postsLine: "{count}, from {first} to {last}",
  mix: "The mix",
  coming: "Over the coming weeks, our creative team will make each one your own, with your photography, your local area and captions written around you. Every Friday we'll email you the following week's finished posts, ready to view in your Marketing Planner and Done For You area.",
  ask: "There's nothing you need to do. If something doesn't look right once your posts are ready, simply open the post and select 'Notice something wrong?' to let our creative team know.",
  button: "View your Done For You area",
  sign: "The TMKE Team",
  errors: {
    admins: "Admins only.",
    which: "Which client and month?",
    client: "We couldn't find that client.",
    month: "We couldn't find that month.",
    none: "There are no posts chosen for this month yet.",
    to: "There's no email address for this client. Add one in their brand kit's About you first.",
    sql: "Sending the plan needs supabase/dfy_plan_email.sql to be run in the Supabase SQL editor first. It's on the SQL to run list.",
    send: "The email didn't send: {why}",
  },
};

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const nameOf = (c) => String((c.kit && c.kit.about && c.kit.about.name) || c.name || "").replace(/\s*\(test\)\s*$/i, "").trim();
const inList = (ids) => `in.(${ids.map((x) => `"${x}"`).join(",")})`;
const dayLong = (ymd) => new Date(ymd + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const dayNum = (ymd) => String(+String(ymd).slice(8, 10));
const monthOnly = (ymd) => new Date(String(ymd).slice(0, 7) + "-15T12:00:00Z").toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
const monthYear = (ymd) => new Date(String(ymd).slice(0, 7) + "-15T12:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const typeOf = (t) => (t === "reel" ? "Reel" : t === "carousel" ? "Carousel" : "Static post");
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const andList = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);

// Everything the email needs, read fresh from the database.
async function gather(d, clientId, monthId) {
  const E = COPY.errors;
  const [cl, mo, rows] = await Promise.all([
    d.sbGet("dfy_clients", `id=eq.${clientId}&select=id,name,kit,user_id,kind`),
    d.sbGet("content_months", `id=eq.${monthId}&select=id,month`),
    d.sbGet("dfy_client_posts", `client_id=eq.${clientId}&month_id=eq.${monthId}&select=id,source_post_id,post_date&order=post_date.asc`),
  ]);
  const c = cl && cl[0], m = mo && mo[0];
  if (!c) return { error: E.client };
  if (!m) return { error: E.month };
  const posts = (rows || []).filter((r) => r.post_date);
  if (!posts.length) return { error: E.none };
  const src = (await d.sbGet("content_month_posts", `id=${inList(posts.map((r) => r.source_post_id).filter(Boolean))}&select=id,title,post_type,template_id`)) || [];
  const tids = [...new Set(src.map((s) => s.template_id).filter(Boolean))];
  const tpl = tids.length ? (await d.sbGet("templates", `id=${inList(tids)}&select=id,thumb_url,render_url`)) || [] : [];
  const list = posts.map((r) => {
    const s = src.find((x) => x.id === r.source_post_id) || {}, t = tpl.find((x) => x.id === s.template_id) || {};
    return { day: r.post_date, title: s.title || "A post", type: s.post_type, pic: t.thumb_url || t.render_url || "" };
  });
  let to = c.user_id ? await d.userEmail(c.user_id).catch(() => null) : null;
  if (!to) to = String((c.kit && c.kit.about && c.kit.about.email) || "").trim() || null;
  return { c, m, list, to };
}

function build(d, g) {
  const S = d.styles, mk = String(g.m.month), V = { month: monthOnly(mk), monthYear: monthYear(mk), count: g.list.length };
  const first = nameOf(g.c).split(/\s+/)[0] || "";
  const n = (t) => g.list.filter((p) => (t === "static" ? p.type !== "reel" && p.type !== "carousel" : p.type === t)).length;
  const mix = andList([[n("reel"), "reel", "reels"], [n("carousel"), "carousel", "carousels"], [n("static"), "static post", "static posts"]].filter(([k]) => k).map(([k, a, b]) => plural(k, a, b)));
  const days = g.list.map((p) => p.day).sort();
  const F = "font-family:Verdana,Geneva,sans-serif;";
  const row = (k, v) => `<tr><td width="30%" style="padding:3px 12px 3px 0;color:#7e6765;${F}font-size:12px;">${esc(k)}</td><td style="padding:3px 0;${F}font-size:12px;color:#371e28;">${esc(v)}</td></tr>`;
  const cell = (p, i) => p ? `<td width="50%" valign="top" style="padding:0 ${i % 2 ? 0 : 6}px 22px ${i % 2 ? 6 : 0}px;">
      ${p.pic ? `<img src="${esc(p.pic)}" alt="${esc(p.title)}" width="288" style="display:block;border:0;width:100%;max-width:288px;height:auto;background:#eae5e1;">` : `<div style="width:100%;height:200px;background:#eae5e1;"></div>`}
      <p style="${F}font-size:10px;line-height:1.6;color:#7e6765;margin:10px 0 2px;letter-spacing:1.2px;text-transform:uppercase;">${esc(dayLong(p.day))}</p>
      <p style="${F}font-size:12px;line-height:1.45;color:#371e28;margin:0 0 2px;">${esc(p.title)}</p>
      <p style="${F}font-size:11px;line-height:1.5;color:#7e6765;margin:0;">${esc(typeOf(p.type))}</p></td>` : `<td width="50%"></td>`;
  let grid = "";
  for (let i = 0; i < g.list.length; i += 2) grid += `<tr>${cell(g.list[i], 0)}${cell(g.list[i + 1], 1)}</tr>`;
  const html = `<div style="${S.WRAP}">
    <h1 style="${S.H1}">${esc(fill(COPY.heading, V))}</h1>
    <p style="${F}font-size:10px;line-height:1.6;color:#7e6765;margin:0 0 18px;">${esc(fill(COPY.sub, V))}</p>
    <p style="${S.P}">Hi${first ? " " + esc(first) : ""},</p>
    <p style="${S.P}">${esc(fill(COPY.intro, V))}</p>
    <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin:0 0 22px;"><tr><td bgcolor="#eae5e1" style="background:#eae5e1;padding:12px 16px;">
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
        ${row(COPY.posts, fill(COPY.postsLine, { count: g.list.length, first: dayNum(days[0]), last: `${dayNum(days[days.length - 1])} ${V.month}` }))}
        ${mix ? row(COPY.mix, mix) : ""}
      </table></td></tr></table>
    <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">${grid}</table>
    <p style="${S.P}">${esc(COPY.coming)}</p>
    <p style="${S.P}">${esc(COPY.ask)}</p>
    <p style="${S.P}"><a href="${esc(d.site + "/account/done-for-you")}" style="${S.BTN}">${esc(COPY.button)}</a></p>
    <p style="${S.P}">${esc(COPY.sign)}</p>
  </div>`;
  return { subject: fill(COPY.subject, V), html };
}

export async function dfyPlanRoute(d, request, url, path) {
  const E = COPY.errors;
  if (request.method !== "POST") return d.json({ error: "Not found." }, 404);
  const me = await d.user();
  if (!me) return d.json({ error: E.admins }, 403);
  const b = await request.json().catch(() => ({}));
  const clientId = String(b.client_id || ""), monthId = String(b.month_id || "");
  if (!UUID.test(clientId) || !UUID.test(monthId)) return d.json({ error: E.which }, 400);
  const g = await gather(d, clientId, monthId);
  if (g.error) return d.json({ error: g.error }, 400);
  const mail = build(d, g);

  if (path.endsWith("/dfy/plan/preview")) {
    return d.json({ ok: true, to: g.to, subject: mail.subject, html: await d.wrap(mail.html) }, 200);
  }
  if (path.endsWith("/dfy/plan/send")) {
    if (!g.to) return d.json({ error: E.to }, 400);
    // The record first: if the column isn't there, nothing is sent.
    const has = await d.sbGet("dfy_client_months", `client_id=eq.${clientId}&month_id=eq.${monthId}&select=id,plan_sent_at`);
    if (!has) return d.json({ error: E.sql, code: "sql" }, 400);
    let res;
    try { res = await d.sendEmail({ to: g.to, subject: mail.subject, html: await d.wrap(mail.html) }); } catch (e) { res = { ok: false, error: e && e.message }; }
    if (!res || !res.ok) return d.json({ error: fill(E.send, { why: (res && res.error) || "unknown" }) }, 502);
    const rec = { plan_sent_at: new Date().toISOString(), plan_sent_by: me, plan_sent_to: g.to };
    if (has.length) await d.sbPatch("dfy_client_months", `client_id=eq.${clientId}&month_id=eq.${monthId}`, rec);
    else await d.sbPost("dfy_client_months", { client_id: clientId, month_id: monthId, ...rec });
    return d.json({ ok: true, ...rec }, 200);
  }
  return d.json({ error: "Not found." }, 404);
}
