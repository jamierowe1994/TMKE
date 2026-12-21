// Fills the Done For You process page's emails and team alerts straight from
// the live wording in worker/src, so the page always says what's sent.
//   node docs/done-for-you-process/build-comms.mjs
// Writes between <!--GEN--> and <!--/GEN--> in index.html.
import { readFileSync, writeFileSync } from "node:fs";
import { EMAILS, TEAM, DEADLINE_TEAM, ONBOARD_TEAM, ONBOARD_READY, ONBOARD_REPLIED, PAY_TEAM } from "../../worker/src/dfy-waitlist-mail.js";
import { COPY as STORY } from "../../worker/src/dfy-story.js";
import { COPY as PLAN } from "../../worker/src/dfy-plan.js";
import { COPY as PORTAL } from "../../worker/src/dfy-portal.js";

const PAGE = new URL("./index.html", import.meta.url);
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Sent emails swap the sign-off to The Marketing Experts (EMAIL_BRAND tme).
const said = (t) => esc(String(t).replace(/The TMKE Team/g, "The Marketing Experts Team"))
  .replace(/\{(\w+)\}/g, '<span class="ph">{$1}</span>');
const para = (t) => { const b = /^\[(.+)\]$/.exec(t); return b ? `<p class="btnl">[ ${said(b[1])} ]</p>` : `<p>${said(t)}</p>`; };

const W = STORY.welcome;
const client = [
  { step: "1", id: "dfy_waitlist_joined" },
  { step: "3", id: "dfy_waitlist_capacity" },
  { step: "4", id: "dfy_waitlist_invited" },
  { step: "5a", id: "dfy_invite_chase_1" }, { step: "5a", id: "dfy_invite_chase_2" },
  { step: "5a", id: "dfy_unpaid_chase_1" }, { step: "5a", id: "dfy_unpaid_chase_2" },
  { step: "6", when: "Their first payment goes through (or Send it again on their profile)", subject: W.subject, heading: W.heading,
    body: ["Hi {first},", ...W.paras, `**${W.nextHeading}`, ...W.next, `[${W.button}]`, W.small, W.close, W.sign] },
  { step: "8a", id: "dfy_onboard_chase_1" }, { step: "8a", id: "dfy_onboard_chase_2" },
  { step: "9", id: "dfy_onboard_request" },
  { step: "10", id: "dfy_onboard_complete" },
  { step: "11", when: "Sent by hand from The posts once their month is chosen; shows the posts as a grid", subject: PLAN.subject, heading: PLAN.heading,
    body: ["Hi {first},", PLAN.intro, "(The posts, and the mix of post types)", PLAN.coming, PLAN.ask, `[${PLAN.button}]`, PLAN.sign] },
  { step: "15", when: "Fridays at 9am UK, when their next posts come out", subject: PORTAL.weekly.subject, heading: PORTAL.weekly.heading,
    body: ["Hi {first},", PORTAL.weekly.intro, PORTAL.weekly.coming, "{day} · {time} · {title} (one line a post)", PORTAL.weekly.ask, `[${PORTAL.weekly.button}]`] },
  { step: "16", id: "dfy_pay_reminder" },
  { step: "19", id: "dfy_pay_failed" },
  { step: "20", id: "dfy_pay_outstanding" },
  { step: "21", id: "dfy_pay_ended" },
  { step: "23", id: "dfy_cancel_confirmed" },
].map((e) => (e.id ? { ...e, ...EMAILS[e.id] } : e))
  // The cancellation's after-the-20th sentence, shown in place.
  .map((e) => (e.late ? { ...e, body: e.body.map((t) => (t === "{lateLine}" ? `After the 20th only: ${e.late}` : t)) } : e));

const card = (e, i) => `<div class="mail"><div class="mail-top"><span class="mail-n">${String(i + 1).padStart(2, "0")}</span><span class="mail-step">Step ${esc(e.step)}</span></div>
  <p class="mail-when">${esc(e.when)}</p>
  <p class="mail-sub">Subject: <b>${said(e.subject)}</b></p>
  <div class="mail-body"><p class="mail-h">${said(e.heading)}</p>${e.body.map((t) => (t.startsWith("**") ? `<p><b>${said(t.slice(2))}</b></p>` : para(t))).join("")}</div></div>`;

const fill = (t) => said(t);
const team = [
  ["2", "Someone joins the waitlist", "Danielle, Sam", TEAM.subject, "Built"],
  ["5a", "An invite's deadline day, not signed and paid", "Danielle, Sam", DEADLINE_TEAM.subject, "Built"],
  ["6", "Someone pays and joins", "Danielle, Sam, Angel", STORY.signup.subject, "Built"],
  ["7", "Questionnaire sent back, or updated", "Danielle, Angel", STORY.returned.subject, "Built"],
  ["7", "Questionnaire changed after sending (once a day at most)", "Danielle, Angel", STORY.changed.subject, "Built"],
  ["8", "Questionnaire back and accounts linked", "Danielle, Sam, Angel", ONBOARD_READY.subject, "Built"],
  ["8a", "Day 6, questionnaire still not back", "Danielle, Sam", ONBOARD_TEAM.subject, "Built"],
  ["9", "They reply to a request for more information", "Danielle, Sam, Angel", ONBOARD_REPLIED.subject, "Built"],
  ["13", "A post is sent for approval", "Whoever is asked: Danielle, Sam, Abigail", "For approval: {client}, {title}.", "Built"],
  ["13", "Approved, or feedback given", "Whoever sent it", "Approved: {client}, {title}.", "Built"],
  ["14", "A scheduled post didn't go out", "Danielle, Angel", "{first}'s post didn't go out on {failed}", "Built"],
  ["15", "A client uses Notice something wrong? on a post", "Danielle, Angel", PORTAL.concern.subject, "Built"],
  ["19", "A payment fails", "Danielle, Sam", PAY_TEAM.failed.subject, "Built"],
  ["21", "Cancelled for non-payment, 6pm on the last working day", "Danielle, Sam", PAY_TEAM.ended.subject, "Built"],
  ["22", "They cancel, or we cancel it for them", "Danielle, Sam", PAY_TEAM.cancelled.subject, "Built"],
  ["24", "Off-boarding questionnaire in", "Danielle, Sam", "", "To build"],
];

const html = `
  <h2 class="sec">Every email to the client <i>${client.length} built · wording as sent</i></h2>
  <p class="note" style="margin:0 0 12px">Words in <span class="ph">{braces}</span> are filled in when it goes. [ Button ] is the button. Still to write: £12 offer (25), goodbye (26).</p>
  <div class="mails">${client.map(card).join("")}</div>
  <h2 class="sec">Every alert to the team <i>by email and admin bell, plain team emails</i></h2>
  <table class="alerts"><tr><th>Step</th><th>When</th><th>Who</th><th>Subject</th><th></th></tr>
  ${team.map(([s, w, who, sub, st]) => `<tr><td>${esc(s)}</td><td>${esc(w)}</td><td>${esc(who)}</td><td>${sub ? fill(sub.replace(/^\{test\}/, "")) : '<span class="tx">To write</span>'}</td><td><span class="tag ${st === "Built" ? "built" : "build"}">${esc(st)}</span></td></tr>`).join("")}
  </table>
  <p class="note">Test logins' alerts start "Test:". Every alert's button opens the right page in the admin centre.</p>
`;
const page = readFileSync(PAGE, "utf8");
writeFileSync(PAGE, page.replace(/<!--GEN-->[\s\S]*<!--\/GEN-->/, `<!--GEN-->${html}<!--/GEN-->`));
console.log("emails", client.length, "alerts", team.length);
