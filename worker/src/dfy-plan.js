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
  intro: "Here's your content for {month}. These are the {count} posts from your Content Calendar that we'll be personalising for you, shown as they appear in the calendar.",
  posts: "Posts",
  mix: "The mix",
  // Danielle's own wording, 15 Dec 2026.
  coming: "Over the coming weeks, our creative team will personalise your content using your photography, local knowledge and captions tailored to you and your business. Every Friday, we'll email you to let you know that your posts for the week ahead are ready to view in your Marketing Planner and Done For You area.",
  ask: "We'll take care of scheduling and publishing, so there's nothing you need to do. If you'd like us to make a change, simply open the relevant post and select 'Notice something wrong?' to let our creative team know.",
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
const monthOnly = (ymd) => new Date(String(ymd).slice(0, 7) + "-15T12:00:00Z").toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
const monthYear = (ymd) => new Date(String(ymd).slice(0, 7) + "-15T12:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const andList = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);

// Everything the email needs, read fresh from the database.
async function gather(d, clientId, monthId) {
  const E = COPY.errors;
  const [cl, mo, rows] = await Promise.all([
    d.sbGet("dfy_clients", `id=eq.${clientId}&select=id,name,kit,user_id,kind`),
    d.sbGet("content_months", `id=eq.${monthId}&select=id,month`),
    d.sbGet("dfy_client_posts", `client_id=eq.${clientId}&month_id=eq.${monthId}&select=*&order=post_date.asc`),
  ]);
  const c = cl && cl[0], m = mo && mo[0];
  if (!c) return { error: E.client };
  if (!m) return { error: E.month };
  // From January 2027 there's an Instagram set and a Facebook set: each design is shown once, plus any only on Facebook.
  const dated = (rows || []).filter((r) => r.post_date);
  const posts = dated.filter((r) => r.platform !== "facebook" || !dated.some((x) => x.platform !== "facebook" && x.source_post_id === r.source_post_id));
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

/* The layout (Danielle, 15 Dec, agreed on docs/email-mockups/dfy-month-plan-grid-email.html):
   the pictures only, no days or titles, as the days can still change. Two rows
   of five across the width of the grey box on a computer; on a phone, rows of
   three, three and four. Every picture is cut to the same 4:5 shape, a reel's
   cover from its middle. The phone rows are hidden in the email itself and
   shown by a screen-size rule, so an app that ignores the rule (Outlook on a
   PC) shows two rows of five. Its own page, not the branded base, so the rule
   can sit in the head: white, the logo in the middle, 48px down to the heading. */
const LOGO = "https://tmke.co.uk/email/tme-logo-dark.png";
const F = "font-family:Verdana,Geneva,sans-serif;";
function pic(p, w, right, below) {
  const h = Math.round(w * 1.25), lift = p.type === "reel" ? Math.round((w * 16 / 9 - h) / 2) : 0;
  return `<td width="${w}" valign="top" style="width:${w}px;padding:0 ${right}px ${below}px 0;"><div style="width:${w}px;height:${h}px;overflow:hidden;background:#eae5e1;">${p.pic ? `<img src="${esc(p.pic)}" alt="${esc(p.title)}" width="${w}" style="display:block;border:0;width:${w}px;height:auto;margin-top:-${lift}px;">` : ""}</div></td>`;
}
function rows(list, sizes, gap) {
  let out = "", i = 0;
  for (const [n, w] of sizes) {
    const r = list.slice(i, i + n); i += n;
    if (!r.length) break;
    out += `<table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;"><tr>${r.map((p, k) => pic(p, w, k === r.length - 1 ? 0 : gap, gap)).join("")}</tr></table>`;
  }
  return out;
}
function build(d, g) {
  const mk = String(g.m.month), V = { month: monthOnly(mk), monthYear: monthYear(mk), count: g.list.length };
  const first = nameOf(g.c).split(/\s+/)[0] || "";
  const n = (t) => g.list.filter((p) => (t === "static" ? p.type !== "reel" && p.type !== "carousel" : p.type === t)).length;
  const mix = andList([[n("reel"), "reel", "reels"], [n("carousel"), "carousel", "carousels"], [n("static"), "static post", "static posts"]].filter(([k]) => k).map(([k, a, b]) => plural(k, a, b)));
  const P = (t, more) => `<p style="${F}font-size:12px;line-height:1.6;color:#371e28;margin:${more || "0 0 20px"};text-align:left;">${t}</p>`;
  // The values start in line with the second picture: 115 + 6, less the box's 16.
  const row = (k, v) => `<tr><td width="93" style="width:93px;padding:3px 12px 3px 0;color:#7e6765;${F}font-size:12px;">${esc(k)}</td><td style="padding:3px 0;${F}font-size:12px;color:#371e28;">${esc(v)}</td></tr>`;
  // Computer: 5 a row at 115px with 6px gaps fills the 600px box. Phone: 109px in threes, 79px in fours.
  const big = rows(g.list, [[5, 115], [5, 115], [5, 115]], 6);
  const n10 = g.list.length, phone = n10 === 10 ? [[3, 109], [3, 109], [4, 79]] : [[3, 109], [3, 109], [3, 109], [3, 109], [3, 109]];
  const small = rows(g.list, phone, 8);
  const subject = fill(COPY.subject, V);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title>
<style>@media (max-width:520px){.dfy-d{display:none!important;max-height:0!important;overflow:hidden!important}.dfy-m{display:block!important;max-height:none!important;overflow:visible!important}}</style></head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="background:#ffffff;"><tr><td align="center">
<table role="presentation" width="632" border="0" cellpadding="0" cellspacing="0" style="width:100%;max-width:632px;">
<tr><td align="center" style="padding:28px 16px 40px;"><img src="${LOGO}" alt="The Marketing Experts" width="230" style="display:block;border:0;width:230px;max-width:100%;height:auto;"></td></tr>
<tr><td align="left" style="padding:8px 16px;text-align:left;">
<h1 style="${F}font-size:18px;line-height:1.3;font-weight:400;color:#371e28;margin:0 0 3px;text-align:left;">${esc(fill(COPY.heading, V))}</h1>
<p style="${F}font-size:10px;line-height:1.6;color:#7e6765;margin:0 0 18px;text-align:left;">${esc(fill(COPY.sub, V))}</p>
${P(`Hi${first ? " " + esc(first) : ""},`)}
${P(esc(fill(COPY.intro, V)))}
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin:0 0 22px;"><tr><td bgcolor="#eae5e1" style="background:#eae5e1;padding:12px 16px;">
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">${row(COPY.posts, String(n10))}${mix ? row(COPY.mix, mix) : ""}</table></td></tr></table>
<div class="dfy-d">${big}</div>
<!--[if !mso]><!--><div class="dfy-m" style="display:none;max-height:0;overflow:hidden;">${small}</div><!--<![endif]-->
${P(esc(COPY.coming), "14px 0 20px")}
${P(esc(COPY.ask))}
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:4px 0 20px;"><table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><td bgcolor="#371e28" style="background:#371e28;padding:8px 22px;border:1px solid #371e28;"><a href="${esc(d.site + "/account/done-for-you")}" style="color:#f4f2f1;${F}font-size:10px;line-height:1.6;text-decoration:none;letter-spacing:1.6px;text-transform:uppercase;white-space:nowrap">${esc(COPY.button)} &rarr;</a></td></tr></table></td></tr></table>
${P(esc(COPY.sign))}</td></tr>
<tr><td style="padding:0 16px;"><table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:18px 0 24px;border-top:1px solid #eae5e1;${F}font-size:11px;line-height:1.6;color:#7e6765;">The Marketing Experts<br><a href="https://themarketingexperts.co.uk" style="color:#7e6765;">themarketingexperts.co.uk</a><br>Questions? Reply to this email.</td></tr></table></td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html };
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
    return d.json({ ok: true, to: g.to, subject: mail.subject, html: mail.html }, 200);
  }
  if (path.endsWith("/dfy/plan/send")) {
    if (!g.to) return d.json({ error: E.to }, 400);
    // The record first: if the column isn't there, nothing is sent.
    const has = await d.sbGet("dfy_client_months", `client_id=eq.${clientId}&month_id=eq.${monthId}&select=id,plan_sent_at`);
    if (!has) return d.json({ error: E.sql, code: "sql" }, 400);
    let res;
    try { res = await d.sendEmail({ to: g.to, subject: mail.subject, html: mail.html }); } catch (e) { res = { ok: false, error: e && e.message }; }
    if (!res || !res.ok) return d.json({ error: fill(E.send, { why: (res && res.error) || "unknown" }) }, 502);
    const rec = { plan_sent_at: new Date().toISOString(), plan_sent_by: me, plan_sent_to: g.to };
    if (has.length) await d.sbPatch("dfy_client_months", `client_id=eq.${clientId}&month_id=eq.${monthId}`, rec);
    else await d.sbPost("dfy_client_months", { client_id: clientId, month_id: monthId, ...rec });
    return d.json({ ok: true, ...rec }, 200);
  }
  return d.json({ error: "Not found." }, 404);
}
