// Done For You: Send for approval (Danielle, 8 Dec 2026).
//
// Angel sends a client's post to Abigail, Sam, Danielle or any mix of them
// (supabase/dfy_approvals.sql); it's approved as soon as one of them approves
// (21 Dec; before, once everyone asked had).
// Each gets an email with every slide, the caption and three buttons, and an
// admin centre notification. Review opens the post in the admin centre. Approve
// and Send feedback open a private page, no sign-in, with just that on it: a
// typed box doesn't work inside an email, and mail scanners open every link, so
// nothing is decided until the button on the page is pressed. Whoever sent it gets the answer by email and in the bell.
//
//   POST /dfy/approval/send    admins: { post_id, reviewers: ["abigail", "sam"] }
//   GET  /dfy/approval/mine    admins: ?post=<id>, the signed-in reviewer's own page
//   POST /dfy/approval/answer  Danielle and Sam: { post_id, action: "approve" | "feedback",
//                              feedback, again }, their answer on the one waiting for
//                              them, from the post's pop-out (19 Dec)
//   GET  /dfy/approval/review  the page in the email (the signed link is the proof)
//   POST /dfy/approval/review  its answer
//
// Everything it needs from the Worker is handed in as `d`, so it can be tested
// without a database or sending an email.
import { DFY_REVIEWERS, dfyQuickApprover } from "../../src/lib/team-roles.js";

const esc = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const br = (x) => esc(x).replace(/\r?\n/g, "<br>");
const fill = (t, v) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? String(v[k]) : m));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SIGN = "dfyapprove";
const MAX_FEEDBACK = 4000;

const COPY = {
  noCaption: "No caption yet.",
  ask: {
    subject: "For approval: {client}, {title}.",
    heading: "A Post for Your Approval.",
    intro: "{sender} has sent you “{title}” for {whose} social media to approve. The post will be scheduled to go out on {date}, and the full design, caption and hashtags are below.",
    introNoDate: "{sender} has sent you “{title}” for {whose} social media to approve. The full design, caption and hashtags are below.",
    again: {
      subject: "Changed and back for approval: {client}, {title}.",
      intro: "{sender} has made the changes you asked for on “{title}” for {whose} social media. The post will be scheduled to go out on {date}, and the full design, caption and hashtags are below.",
      introNoDate: "{sender} has made the changes you asked for on “{title}” for {whose} social media. The full design, caption and hashtags are below.",
    },
    // One approval is enough (Danielle, 21 Dec): whoever answers first.
    both: "{other} has been asked too, and the post is approved as soon as one of you approves it.",
    all: "{other} have been asked too, and the post is approved as soon as one of you approves it.",
    buttons: "Review opens the post in the admin centre, where you'll need to sign in. Approve and Send feedback each open a page where you give your answer, and you won't need to sign in for either.",
    review: "Review",
  },
  page: {
    heading: "Review this post",
    approveLine: "If the post is ready to go out as it is, approve it.",
    approve: "Approve",
    confirm: { heading: "Ready to approve this post?", line: "Press Approve once and the post is approved.", instead: "Send feedback instead" },
    box: "What needs changing?",
    tick: "I'd like to see it again once it's changed",
    hint: "Leave this unticked and your changes will be made without the post coming back to you.",
    send: "Send feedback",
    empty: "Type your feedback in the box before you send it.",
    thanks: { title: "You've approved this post", line: "We've let {sender} know." },
    sentAgain: { title: "Feedback sent", line: "You'll get a new email once the changes have been made, so you can look at it again." },
    sentSmall: { title: "Feedback sent", line: "{sender} will make your changes, and you won't need to look at this post again." },
    used: { title: "You've already answered this one", line: "Your answer has been recorded, so there's nothing more to do here." },
    taken: { title: "This post has already been approved", line: "{other} has approved it, so there's nothing more for you to do here." },
    replaced: { title: "This post has been updated", line: "This link is for an earlier version. Use the link in your most recent email to review the latest one." },
    bad: { title: "This link isn't working", line: "Check you've used the full link from your email, or open the post in the admin centre." },
    failed: { title: "That didn't save", line: "Your answer wasn't recorded. Go back and press the button again." },
  },
  answer: {
    button: "Open the post",
    approved: { subject: "Approved: {client}, {title}.", heading: "Your Post Is Approved.", body: "{reviewer} has approved “{title}” for {client}. There's nothing you need to change." },
    again: { subject: "Feedback from {reviewer}: {client}, {title}.", heading: "Feedback on Your Post.", body: "{reviewer} has sent feedback on “{title}” for {client}:", after: "{reviewer} would like to see it again, so once you've made the changes, press **Send back for approval**." },
    small: { subject: "Feedback from {reviewer}: {client}, {title}.", heading: "Feedback on Your Post.", body: "{reviewer} has sent feedback on “{title}” for {client}:", after: "{reviewer} doesn't need to see it again. Once you've made the changes, press **Mark as done**." },
  },
  bell: {
    asked: "For approval: {client}, {title}",
    again: "Changed and back for approval: {client}, {title}",
    approved: "Approved by {reviewer}: {client}, {title}",
    feedback: "Feedback from {reviewer}: {client}, {title}",
  },
};

// A first name for an address: the reviewers' own, otherwise angel@… is Angel.
export function nameFor(email) {
  const e = String(email || "").trim().toLowerCase();
  const r = DFY_REVIEWERS.find((x) => x.email === e);
  return r ? r.name : e.split("@")[0].split(/[._-]/)[0].replace(/^./, (m) => m.toUpperCase());
}
const whose = (n) => `${n}${/s$/i.test(n) ? "’" : "’s"}`;
const dayLong = (iso) => (iso ? new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) : "");

// The post, its client, its title and every slide, as they are now.
async function loadPost(d, id) {
  const r = (await d.sbGet("dfy_client_posts", `id=eq.${encodeURIComponent(id)}&select=*`))?.[0];
  if (!r) return null;
  const [cl, src] = await Promise.all([
    d.sbGet("dfy_clients", `id=eq.${r.client_id}&select=id,name`),
    r.source_post_id ? d.sbGet("content_month_posts", `id=eq.${r.source_post_id}&select=title,post_type,template_id`) : null,
  ]);
  const s = src?.[0] || {};
  const tid = r.template_id || s.template_id;
  const t = tid ? (await d.sbGet("templates", `id=eq.${encodeURIComponent(tid)}&select=thumb_url,render_url,page_images`))?.[0] || {} : {};
  // The 1080 JPEG first: Outlook shows it, and ten of them still open quickly.
  const pages = (Array.isArray(t.page_images) ? t.page_images : []).map((x) => x && (x.thumb || x.render)).filter(Boolean);
  const slides = (pages.length ? pages : [t.thumb_url || t.render_url]).filter((u) => /^https:\/\//.test(String(u || "")));
  return { row: r, client: cl?.[0]?.name || "the client", clientId: r.client_id, title: `${s.title || "Post"}${r.platform === "facebook" ? " (Facebook)" : ""}`, type: s.post_type || "", slides };
}
const adminHref = (p) => `/admin/done-for-you?c=${encodeURIComponent(p.clientId)}&post=${encodeURIComponent(p.row.id)}`;

// Table cells, not CSS grid: Outlook on Windows lays emails out with Word.
function slidesEmail(p) {
  const n = p.slides.length;
  const img = (u, i, w) => `<img src="${esc(u)}" width="${w}" alt="${esc(n > 1 ? `Slide ${i + 1} of ${n}` : p.title)}" style="display:block;margin:0 auto;width:100%;max-width:${w}px;height:auto;border:0">`;
  if (n === 1) return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 18px"><tr><td align="center">${img(p.slides[0], 0, 380)}</td></tr></table>`;
  let rows = "";
  for (let i = 0; i < n; i += 2) rows += i + 1 < n
    ? `<tr>${[i, i + 1].map((k) => `<td width="50%" align="center" valign="top" style="padding:0 ${k % 2 ? 0 : 6}px 12px ${k % 2 ? 6 : 0}px">${img(p.slides[k], k, 260)}</td>`).join("")}</tr>`
    : `<tr><td colspan="2" align="center" style="padding:0 0 12px">${img(p.slides[i], i, 260)}</td></tr>`;
  return `<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 auto 6px;max-width:540px">${rows}</table>`;
}
const captionHtml = (p, S) => `<div style="${S.P};padding:14px 16px;background:#eae5e1;border-radius:4px">${p.row.caption ? br(p.row.caption) : esc(COPY.noCaption)}${p.row.hashtags ? `<br><br>${br(p.row.hashtags)}` : ""}</div>`;

export function reviewerEmail(p, { name, sender, others, again, url, site }, S) {
  const v = { name, sender, client: p.client, whose: whose(p.client), title: p.title, date: dayLong(p.row.post_date), other: others.join(" and ") };
  const c = again ? COPY.ask.again : COPY.ask;
  const gap = "margin:0 4px 10px", line = `${S.BTN};background:#ffffff;color:#371e28;border:1px solid #371e28;${gap}`;
  return {
    subject: fill(c.subject, v),
    html: `<div style="${S.WRAP}">
      <h1 style="${S.H1}">${esc(fill(COPY.ask.heading, v))}</h1>
      <p style="${S.P}">Hi ${esc(name)},</p>
      <p style="${S.P}">${esc(fill(v.date ? c.intro : c.introNoDate, v))}</p>
      ${slidesEmail(p)}
      ${captionHtml(p, S)}
      ${others.length ? `<p style="${S.P}">${esc(fill(others.length > 1 ? COPY.ask.all : COPY.ask.both, v))}</p>` : ""}
      <p style="${S.P}">${esc(COPY.ask.buttons)}</p>
      <p style="${S.P}"><a href="${esc(site + adminHref(p))}" style="${line}">${esc(COPY.ask.review)}</a> <a href="${esc(url)}&amp;go=approve" style="${S.BTN};border:1px solid #371e28;${gap}">${esc(COPY.page.approve)}</a> <a href="${esc(url)}&amp;go=feedback" style="${line}">${esc(COPY.page.send)}</a></p>
    </div>`,
  };
}

export function answerEmail(p, { kind, sender, reviewer, feedback, site }, S) {
  const c = COPY.answer[kind], v = { sender, reviewer, client: p.client, title: p.title };
  return {
    subject: fill(c.subject, v),
    html: `<div style="${S.WRAP}">
      <h1 style="${S.H1}">${esc(fill(c.heading, v))}</h1>
      <p style="${S.P}">Hi ${esc(sender)},</p>
      <p style="${S.P}">${esc(fill(c.body, v))}</p>
      ${feedback ? `<p style="${S.P};padding:11px 14px;background:#eae5e1;border-left:3px solid #371e28;border-radius:4px">${br(feedback)}</p>` : ""}
      ${c.after ? `<p style="${S.P}">${esc(fill(c.after, v)).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</p>` : ""}
      <p style="${S.P}"><a href="${esc(site + adminHref(p))}" style="${S.BTN}">${esc(COPY.answer.button)}</a></p>
    </div>`,
  };
}

const shell = (title, inner) => `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${esc(title)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#fff;color:#371e28;font:400 14px/1.55 Verdana,Geneva,sans-serif}
main{max-width:960px;margin:0 auto;padding:40px 24px 64px}h1,.sub{text-align:center}h1{font-size:24px;font-weight:400;line-height:1.35;margin:0 0 6px}p{margin:0 0 14px}.sub{color:#7e6765;margin-bottom:24px}
.slides{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 20px}.slides.one{grid-template-columns:minmax(0,420px);justify-content:center}.slides img{width:100%;height:auto;display:block;box-shadow:0 0 0 1px #eae5e1}
.cap{padding:16px 18px;background:#eae5e1;border-radius:4px;margin:0 0 26px;overflow-wrap:anywhere}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}.box{border:1px solid #c9bcb7;border-radius:4px;padding:18px}.only{max-width:560px;margin:0 auto 28px}.mid{text-align:center}.alt{margin:14px 0 0}
textarea{display:block;width:100%;min-height:130px;margin:8px 0 12px;padding:10px 12px;border:1px solid #c9bcb7;border-radius:4px;font:inherit;color:inherit;resize:vertical}
.tick{display:flex;gap:10px;align-items:flex-start;margin:0 0 6px;cursor:pointer}.tick input{width:16px;height:16px;margin:3px 0 0;accent-color:#371e28;flex:none}.hint{color:#7e6765}
button{height:40px;padding:0 20px;border:1px solid #371e28;border-radius:4px;background:#371e28;color:#fff;font:inherit;cursor:pointer}button.line{background:#fff;color:#371e28}button:disabled{opacity:.5}
.err{padding:10px 12px;border:1px solid #371e28;border-radius:4px}a{color:#371e28}
@media(max-width:720px){.two{grid-template-columns:1fr}.slides{grid-template-columns:1fr 1fr}.slides.one{grid-template-columns:1fr}main{padding-top:26px}}
</style></head><body><main>${inner}</main></body></html>`;

// Microsoft refused it, or it never got that far: the email can't have gone.
const neverSent = (e) => /^(Graph 4(?!08)\d\d|Microsoft token|No )/.test(String(e || ""));

const said = (c, v = {}) => shell(fill(c.title, v), `<h1>${esc(fill(c.title, v))}</h1><p>${esc(fill(c.line, v))}</p>`);

/* `go` is the email button they pressed: that answer alone, above the post.
   Without it (from the admin centre), the post and then both. */
export function reviewPage(p, ap, token, { error, text, again, go } = {}) {
  const C = COPY.page, n = p.slides.length, v = { sender: nameFor(ap.sent_by), client: p.client, title: p.title };
  const here = (g) => `?t=${encodeURIComponent(token)}${g ? `&amp;go=${g}` : ""}`;
  const form = (inner) => `<form method="post" action="${here(go)}" onsubmit="var b=this.querySelector('button');setTimeout(function(){b.disabled=true},0)">${inner}</form>`;
  const approve = (line) => form(`<input type="hidden" name="a" value="approve"><p>${esc(line)}</p><button type="submit">${esc(C.approve)}</button>`);
  const feedback = form(`<input type="hidden" name="a" value="feedback">${error ? `<p class="err" role="alert">${esc(error)}</p>` : ""}
        <label>${esc(C.box)}<textarea name="feedback" maxlength="${MAX_FEEDBACK}" required>${esc(text || "")}</textarea></label>
        <label class="tick"><input type="checkbox" name="again" value="1"${again ? " checked" : ""}><span>${esc(C.tick)}</span></label>
        <p class="hint">${esc(fill(C.hint, v))}</p><button type="submit"${go ? "" : ' class="line"'}>${esc(C.send)}</button>`);
  const heading = go === "approve" ? C.confirm.heading : go === "feedback" ? C.send : C.heading;
  const post = `${n ? `<div class="slides${n > 1 ? "" : " one"}">${p.slides.map((u, i) => `<img src="${esc(u)}" alt="${esc(n > 1 ? `Slide ${i + 1} of ${n}` : p.title)}">`).join("")}</div>` : ""}
    <div class="cap">${p.row.caption ? br(p.row.caption) : esc(COPY.noCaption)}${p.row.hashtags ? `<br><br>${br(p.row.hashtags)}` : ""}</div>`;
  return shell(heading, `
    <h1>${esc(heading)}</h1>
    <p class="sub">${esc([p.title, p.client, dayLong(p.row.post_date), n > 1 ? `${n} slides` : ""].filter(Boolean).join(" · "))}</p>
    ${go === "approve" ? `<div class="box only mid">${approve(C.confirm.line)}<p class="alt"><a href="${here("feedback")}">${esc(C.confirm.instead)}</a></p></div>${post}`
      : go === "feedback" ? `<div class="box only">${feedback}</div>${post}`
      : `${post}<div class="two"><div class="box">${approve(C.approveLine)}</div><div class="box">${feedback}</div></div>`}`);
}

const reviewUrl = async (d, id) => `${d.base}/dfy/approval/review?t=${encodeURIComponent(await d.sign(SIGN, id))}`;
// The bell is the record; a failure there never undoes an answer or an email.
async function bell(d, { event, key, title, body, href, to }) {
  try {
    const res = await d.sbPost("admin_notifications", { area: "social", event, title, body: body || null, href, recipients: [String(to).toLowerCase()], meta: { key } });
    if (!res || !res.ok) console.error("dfy approval bell", res && res.status);
  } catch (e) { console.error("dfy approval bell", e && e.message); }
}

export async function sendForApproval(d, me, body) {
  const id = String((body && body.post_id) || "");
  const want = DFY_REVIEWERS.filter((r) => Array.isArray(body && body.reviewers) && body.reviewers.includes(r.key));
  if (!UUID.test(id)) return { code: 400, error: "Which post?" };
  if (!want.length) return { code: 400, error: "Choose who to send it to." };
  const p = await loadPost(d, id);
  if (!p) return { code: 404, error: "That post isn't there any more." };
  if (!p.slides.length) return { code: 400, error: "This post has no picture yet. Open their copy in the Studio and save it first." };
  const before = await d.sbGet("dfy_post_approvals", `post_id=eq.${id}&select=id,round,status,reviewer_email`);
  if (!before) return { code: 503, error: "Approvals need supabase/dfy_approvals.sql to be run first. It's on the SQL to run list." };
  const round = before.reduce((m, x) => Math.max(m, x.round), 0) + 1;
  const sender = nameFor(me);
  const ins = await d.sbPost("dfy_post_approvals", want.map((r) => ({
    post_id: id, round, reviewer_email: r.email, reviewer_name: r.name, caption: p.row.caption, hashtags: p.row.hashtags, sent_by: String(me).toLowerCase(),
  })), "return=representation");
  if (!ins || !ins.ok) return { code: 502, error: "Couldn't record the request, so nothing was sent. Try again." };
  const rows = await ins.json();

  const sent = [], failed = [], unsure = [];
  let why = "";
  for (const row of rows) {
    // "You asked for changes" only if that was the last thing they said.
    const said = before.filter((x) => x.reviewer_email === row.reviewer_email && ["approved", "feedback"].includes(x.status)).sort((a, b) => b.round - a.round)[0];
    const again = !!said && said.status === "feedback";
    const mail = reviewerEmail(p, { name: row.reviewer_name, sender, again, others: want.filter((r) => r.email !== row.reviewer_email).map((r) => r.name), url: await reviewUrl(d, row.id), site: d.site }, d.styles);
    let out;
    try { out = await d.sendEmail({ to: row.reviewer_email, subject: mail.subject, html: await d.wrap(mail.html) }); } catch (e) { out = { ok: false, error: e && e.message }; }
    const ok = !!(out && out.ok);
    if (!ok) { why = String((out && out.error) || "no reply").slice(0, 160); console.error("dfy approval email", why); }
    /* No clear answer from Microsoft isn't a no: the email may still arrive, and
       its link has to work when it does (8 Dec). Only a plain refusal takes the
       request away, so nobody is waited on for an email they never got. */
    if (!ok && !neverSent(why)) unsure.push(row.reviewer_name);
    else if (!ok) {
      await d.sbDelete("dfy_post_approvals", `id=eq.${row.id}`);
      failed.push(row.reviewer_name); continue;
    }
    sent.push(row.reviewer_name);
    await bell(d, { event: "dfy_approval_asked", key: `asked:${row.id}`, to: row.reviewer_email, href: adminHref(p),
      title: fill(again ? COPY.bell.again : COPY.bell.asked, { client: p.client, title: p.title }) });
  }
  if (!sent.length) return { code: 502, error: `The email to ${failed.join(" and ")} didn't send, so it isn't waiting for approval. Try again. (${why})` };
  // Only the newest request can be answered.
  await d.sbPatch("dfy_post_approvals", `post_id=eq.${id}&round=lt.${round}&status=eq.pending`, { status: "superseded" });
  await d.sbPatch("dfy_client_posts", `id=eq.${id}`, { signed_off_at: null, signed_off_by: null });
  return { ok: true, sent, failed, unsure, why };
}

/* One approval is enough (Danielle, 21 Dec 2026): a post sent to several
   people is approved as soon as one of them approves it, and the others'
   requests close. A closed request is "superseded" like one from an earlier
   send, and told apart by its round: the newest round with an approval in it
   was closed by that approval. Returns who approved, [] if nobody has, or
   null when the post has been sent again since. */
async function approvedInRound(d, ap) {
  const rows = (await d.sbGet("dfy_post_approvals", `post_id=eq.${ap.post_id}&select=round,status,reviewer_name`)) || [];
  if (rows.some((x) => x.round > ap.round)) return null;
  return rows.filter((x) => x.round === ap.round && x.status === "approved").map((x) => x.reviewer_name);
}

export async function decide(d, apId, { action, feedback, again }) {
  const ap = (await d.sbGet("dfy_post_approvals", `id=eq.${encodeURIComponent(apId)}&select=*`))?.[0];
  const p = ap && await loadPost(d, ap.post_id);
  if (!ap || !p) return { page: said(COPY.page.bad), status: 404 };
  const who = { sender: nameFor(ap.sent_by), reviewer: ap.reviewer_name };
  if (ap.status === "superseded" || ap.status === "pending") {
    const by = await approvedInRound(d, ap);
    if (by && by.length) {
      // Still open from before this rule: someone else approved it, so it closes now.
      if (ap.status === "pending") await d.sbPatch("dfy_post_approvals", `id=eq.${ap.id}&status=eq.pending`, { status: "superseded" });
      return { page: said(COPY.page.taken, { other: by.join(" and ") }), status: 409, taken: by };
    }
  }
  if (ap.status === "superseded") return { page: said(COPY.page.replaced), status: 410 };
  if (ap.status !== "pending") return { page: said(COPY.page.used, who), status: 409 };
  if (!action) return { ap, p };

  const ok = action === "approve";
  // Still pending at the moment it's written, so a double press counts once.
  const done = await d.sbPatchReturn("dfy_post_approvals", `id=eq.${ap.id}&status=eq.pending`, {
    status: ok ? "approved" : "feedback", feedback: ok ? null : feedback, rereview: !ok && !!again,
    caption: p.row.caption, hashtags: p.row.hashtags, decided_at: new Date().toISOString(),
  });
  if (!done) return { page: said(COPY.page.failed), status: 502 };
  if (!done.length) return { page: said(COPY.page.used, who), status: 409 };

  // Feedback from the second person after it was marked as done reopens it.
  if (!ok) await d.sbPatch("dfy_client_posts", `id=eq.${ap.post_id}`, { signed_off_at: null, signed_off_by: null });
  // Approved: nobody else asked needs to answer now.
  else await d.sbPatch("dfy_post_approvals", `post_id=eq.${ap.post_id}&round=eq.${ap.round}&status=eq.pending`, { status: "superseded" });
  const kind = ok ? "approved" : again ? "again" : "small";
  const mail = answerEmail(p, { kind, ...who, feedback: ok ? "" : feedback, site: d.site }, d.styles);
  try {
    const out = await d.sendEmail({ to: ap.sent_by, subject: mail.subject, html: await d.wrapTeam(mail.html) });
    if (!out || !out.ok) console.error("dfy approval answer email", out && out.error);
  } catch (e) { console.error("dfy approval answer email", e && e.message); }
  await bell(d, { event: ok ? "dfy_approved" : "dfy_feedback", key: `answered:${ap.id}`, to: ap.sent_by, href: adminHref(p),
    title: fill(ok ? COPY.bell.approved : COPY.bell.feedback, { reviewer: who.reviewer, client: p.client, title: p.title }), body: ok ? null : feedback.slice(0, 200) });
  return { page: said(ok ? COPY.page.thanks : again ? COPY.page.sentAgain : COPY.page.sentSmall, who), status: 200 };
}

/* Answer from the admin centre (Danielle, 19 Dec 2026): Danielle and Sam
   approve the post waiting for them, or send feedback on it, from its pop-out,
   so a month's posts don't each need their email opening. The same answer as
   the email's page: the same record, and whoever sent it is told the same
   way. Only their own request, and only while it's still waiting. */
export async function answerMine(d, me, body) {
  const post = String((body && body.post_id) || ""), mine = String(me || "").trim().toLowerCase();
  const action = body && body.action === "feedback" ? "feedback" : "approve";
  const text = String((body && body.feedback) || "").trim().slice(0, MAX_FEEDBACK), again = !!(body && body.again);
  if (!UUID.test(post)) return { code: 400, error: "Which post?" };
  if (!dfyQuickApprover(mine)) return { code: 403, error: "Answering from here is for Danielle and Sam. Press Review this post, or use the buttons in your email." };
  if (action === "feedback" && !text) return { code: 400, error: COPY.page.empty };
  const ap = (await d.sbGet("dfy_post_approvals", `post_id=eq.${post}&reviewer_email=eq.${encodeURIComponent(mine)}&status=eq.pending&select=id,round&order=round.desc&limit=1`))?.[0];
  if (!ap) return { code: 404, error: "This one isn't waiting for you any more." };
  const out = await decide(d, ap.id, { action, feedback: text, again });
  if (out.taken) return { code: 409, error: `${out.taken.join(" and ")} ${out.taken.length > 1 ? "have" : "has"} already approved this one, so there's nothing more to do.` };
  if (out.status !== 200) {
    return { code: out.status || 502, error: out.status === 409 ? "You've already answered this one." : out.status === 410 ? "This post has been sent again since. Close it and open it again." : out.status === 404 ? "That post isn't there any more." : "That didn't save, so your answer wasn't recorded. Try again." };
  }
  return { ok: true, action, again };
}

/* The routes. `d.user()` gives the signed-in admin, or null. */
export async function dfyApprovalRoute(d, request, url, path) {
  const html = (body, status = 200) => new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY" } });

  if (path.endsWith("/dfy/approval/review")) {
    const token = url.searchParams.get("t") || "", go = ["approve", "feedback"].find((x) => x === url.searchParams.get("go"));
    const id = await d.verify(SIGN, token);
    if (!id || !UUID.test(id)) return html(said(COPY.page.bad), 404);
    if (request.method === "POST") {
      const f = await request.formData().catch(() => null);
      const action = f && f.get("a"), text = String((f && f.get("feedback")) || "").trim().slice(0, MAX_FEEDBACK), again = !!(f && f.get("again"));
      if (action !== "approve" && action !== "feedback") return html(said(COPY.page.failed), 400);
      if (action === "feedback" && !text) {
        const o = await decide(d, id, {});
        return o.page ? html(o.page, o.status) : html(reviewPage(o.p, o.ap, token, { error: COPY.page.empty, again, go }), 400);
      }
      const o = await decide(d, id, { action, feedback: text, again });
      return html(o.page, o.status);
    }
    const o = await decide(d, id, {});
    return o.page ? html(o.page, o.status) : html(reviewPage(o.p, o.ap, token, { go }));
  }

  const me = await d.user();
  if (!me) return d.json({ error: "Admins only." }, 403);
  if (path.endsWith("/dfy/approval/send") && request.method === "POST") {
    const out = await sendForApproval(d, me, await request.json().catch(() => ({})));
    return d.json(out.ok ? out : { error: out.error }, out.ok ? 200 : out.code);
  }
  // /approve: the first day's address, which only ever approved.
  if ((path.endsWith("/dfy/approval/answer") || path.endsWith("/dfy/approval/approve")) && request.method === "POST") {
    const sent = await request.json().catch(() => ({}));
    const out = await answerMine(d, me, path.endsWith("/approve") ? { post_id: sent && sent.post_id } : sent);
    return d.json(out.ok ? out : { error: out.error }, out.ok ? 200 : out.code);
  }
  if (path.endsWith("/dfy/approval/mine") && request.method === "GET") {
    const post = url.searchParams.get("post") || "";
    const ap = UUID.test(post) ? (await d.sbGet("dfy_post_approvals", `post_id=eq.${post}&reviewer_email=eq.${encodeURIComponent(String(me).toLowerCase())}&status=eq.pending&select=id&order=round.desc&limit=1`))?.[0] : null;
    return ap ? d.json({ ok: true, url: await reviewUrl(d, ap.id) }) : d.json({ error: "This one isn't waiting for you any more." }, 404);
  }
  return d.json({ error: "Not found" }, 404);
}
