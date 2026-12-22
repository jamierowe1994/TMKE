// Social Media Management: the process page and the flow chart, from one list.
//   node docs/smm-process/build.mjs
// Writes index.html (the full process, what's built and what's missing) and
// flow.html (start to finish, with when, and every drop-off). Mapped from
// src/pages/admin/social.astro and the Worker on 22 Dec 2026.
import { writeFileSync } from "node:fs";

const UPDATED = "22 December 2026";
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// “quotes” and {placeholders} in copy
const say = (t) => esc(t).replace(/\{(\w[\w ]*)\}/g, '<span class="ph">{$1}</span>');

/* Status of a step:
   built   Built and working
   off     Built, but switched off
   part    Partly built
   build   To build
   decide  To decide */
const TAG = { built: "Built", off: "Switched off", part: "Partly built", build: "To build", decide: "To decide" };

/* m: lines under a step. e = email to the client, t = team alert, x = a note */
const PHASES = [
  { name: "Enquiry", steps: [
    { n: "1", t: "Enquiry received", s: "built",
      d: "Website enquiry, contact form, brochure download, waitlist, a discovery call booked online, or added by hand with New client (referral, phone, event). The source is recorded.",
      m: [["e", "“Thanks - we've got your message” (enquiry); “You're on the list” (waitlist); “Your TMKE social media brochure”"],
          ["t", "Sam by email; Danielle and Sam by bell (enquiry). Waitlist: Sam by email, no bell"]] },
    { n: "1a", t: "Waitlist only, for now", s: "decide",
      d: "Social Media Management isn't open to new clients on the site, so everyone joins the waitlist. Move to Enquiry is by hand; there's no “a space is free” email like Done For You's." },
    { n: "2", t: "We reply", s: "built",
      d: "Reply due within 1 working day; the discovery call booked within 5 days. Shown on their file (not yet in To do). A manager must be chosen before anything is sent." },
    { n: "3", t: "Discovery call booked", s: "built",
      d: "Booked online (in Abigail's calendar, Teams link) or from their file (Outlook invite). Saving it moves them to Discovery call.",
      m: [["e", "Online: “Your call is booked - {date}”. From the file: the Outlook invite, “Thanks for booking a call with us.”"],
          ["t", "Online: Sam and Abigail by email; Danielle and Sam by bell"]] },
    { n: "3a", t: "Questionnaire with the invite", s: "build",
      d: "Agreed 9 Nov: current set-up (platforms, who posts, how often), what they want (platforms, frequency, goal) and budget. Answers onto their file as a note, emailed to the manager.",
      m: [["t", "Not back by the morning of the call: Abigail by email (no auto-cancel)"]] },
    { n: "4", t: "Discovery call held", s: "built",
      d: "Call notes, which Claude can fill in from the transcript. Proposal due 3 working days after the call; To do flags it as due, then overdue." },
  ] },
  { name: "Proposal", steps: [
    { n: "5", t: "Price it", s: "built", d: "The package calculator: TEG cost + 25%, external at a 35% margin." },
    { n: "6", t: "Proposal sent", s: "built",
      d: "Fill in what we proposed (package, price, platforms), upload the deck and send it from their file. Ticking “Mark the proposal sent” starts the chase dates.",
      m: [["e", "“Your proposal from The Marketing Experts.” with the deck attached. Opens aren't tracked."]] },
    { n: "7", t: "Chase on day 3, then day 5", s: "built",
      d: "Pre-written chase email from their file; shown in To do as due, today or overdue. Any reply stops it.",
      m: [["e", "Chase, re-using the proposal's subject (sent by us, not automatically)"]] },
    { n: "8", t: "Proposal follow-up call", s: "part",
      d: "Agreed 9 Nov to rename “Pricing call”; the admin, the invite and the Client status table still say Pricing call. Contract due out 1 working day after the call.",
      m: [["e", "Outlook invite: “Thanks for taking the time to read through our proposal…”"]] },
  ] },
  { name: "Contract", steps: [
    { n: "9", t: "Contract made and sent", s: "build",
      d: "Today it's written and sent outside the system; Mark contract sent only moves the stage. To build: a contract made from what we proposed, sent with the onboarding checklist, signed online (like the Done For You agreement)." },
    { n: "9a", t: "Onboarding checklist to the client", s: "part",
      d: "Agreed 9 Nov: goes with the contract. For now it's sent by hand and uploaded to Paperwork." },
    { n: "10", t: "Chase on day 3, then day 5", s: "built",
      d: "Pre-written chase that mentions the first invoice and the onboarding call. Stops once a signed copy is on file.",
      m: [["e", "Contract chase (sent by us, not automatically)"]] },
    { n: "11", t: "Signed copy back", s: "part",
      d: "Uploaded by hand to Paperwork as the agreement. To build: signed online, filed by itself, the team told, and the stage moving on." },
  ] },
  { name: "Onboarding", steps: [
    { n: "12", t: "Start onboarding", s: "part",
      d: "A button on their file. Nothing checks the signed contract is back first." },
    { n: "13", t: "First invoice", s: "built",
      d: "Onboarding fee + their first month (+ profile optimisation if chosen), paid in advance; from then on each monthly invoice is for the month ahead. Raised by hand from their file.",
      m: [["e", "“Invoice {n}: your first social media invoice.”"]] },
    { n: "14", t: "Onboarding call", s: "built",
      d: "Book it or skip it.",
      m: [["e", "Outlook invite: “Welcome to The Marketing Experts…”"]] },
    { n: "15", t: "Accounts and access", s: "part",
      d: "Hub account, platform access and links, brand assets, Accounts linked (ticked by hand). SocialPilot is worded but isn't on the checklist.",
      m: [["e", "“Create your TMKE member hub account” if they haven't one"]] },
    { n: "16", t: "How we'll work together", s: "built",
      d: "Do they want to approve posts? If so, the approval process agreed. Profile optimisation (5 items) if chosen; first shoot on video packages; strategy topics." },
    { n: "17", t: "Make client active", s: "built",
      d: "Blocked until the onboarding invoice is paid; asks first if checklist items are open. Monthly invoice set up, paying a month ahead.",
      m: [["x", "No welcome or “you're live” email goes to the client"]] },
  ] },
  { name: "Every month", steps: [
    { n: "18", t: "The 25th: next month's plan", s: "decide",
      d: "Uploaded on their file; Claude writes the month's focus. Due the 25th of the month before in the system; your note of 5 Nov said the 2nd. The client sees it under Your plan, with no email." },
    { n: "19", t: "Posts made, approved and scheduled", s: "part",
      d: "In SocialPilot. Approval is agreed at onboarding, but each month's approval isn't tracked here." },
    { n: "20", t: "1st to 4th: Abigail ticks who's invoiced", s: "off",
      d: "Social media › Settings › Monthly invoices, then Confirm {month}. Paused and leaving clients aren't invoiced.",
      m: [["t", "Abigail: “Choose this month's social media invoices.”; on the 4th a reminder, and Danielle told if not confirmed"]] },
    { n: "21", t: "The 5th: monthly invoice", s: "off",
      d: "Raised and sent for every ticked client, named for the month ahead if they pay ahead; Abigail copied in. Automatic invoicing is Off: Invoicing › Approvals › Mode.",
      m: [["e", "“Invoice {n}: Social media management for {month}.” Due date: “Invoice {n} is due today.”"],
          ["t", "Overdue next day: Danielle and Jack. Missing invoices on the 14th and 21st: bell"]] },
    { n: "22", t: "The 10th: last month's report", s: "built",
      d: "Upload the SocialPilot PDF; Claude reads it; Publish. Its “Into {month}” section comes from the plan.",
      m: [["e", "“Your {month} social media report is ready.” (if ticked), and a bell in their hub"]] },
    { n: "23", t: "Every 3 months: the shoot", s: "built",
      d: "Shot and Scheduled packages. To do flags it; the content lands in their portal or the Library.",
      m: [["t", "Manager: “{name}'s content is ready.”"]] },
  ] },
  { name: "Pausing", steps: [
    { n: "24", t: "Paused", s: "built",
      d: "Client status › Paused. No invoice, no chasing, no report flags. A check-in date (call or email) is booked to see if they're ready again.",
      m: [["x", "Nothing emailed to the client"]] },
    { n: "25", t: "Back to active", s: "built", d: "Make client active on their file." },
  ] },
  { name: "Leaving", steps: [
    { n: "26", t: "They give notice", s: "decide",
      d: "Set a leaving date and why (Client status). Notice period and the last invoice aren't defined: they belong in the contract." },
    { n: "27", t: "Off-boarding questionnaire", s: "build", d: "About the service. Questions to come from you." },
    { n: "28", t: "Final report", s: "build", d: "A step to send it; today it's a normal report." },
    { n: "29", t: "Remove our access", s: "build", d: "Out of their accounts, logged out, removed from SocialPilot; confirmed and dated." },
    { n: "30", t: "Leaving date: Left", s: "part",
      d: "Built: on the date the card moves to “Lost, was a client”. To build: Left (offboarded) apart from Lost (never won), and a goodbye email. Done For You ends with them: tell that chat first.",
      m: [["t", "Bell: “{name} is now lost (was a client)”; no email"]] },
  ] },
];

/* What's missing, most important first. */
const MISSING = [
  ["Contract", "Made from what we proposed, sent with the onboarding checklist, signed online, filed by itself; Start onboarding waits for it. The Done For You agreement is the pattern."],
  ["Automatic invoicing is Off", "The 5th's invoices, Abigail's tick emails and due-date reminders are built but don't run. Test, then Live, in Invoicing › Approvals."],
  ["Off-boarding", "A stage with the questionnaire, final report, removing access and SocialPilot, a goodbye email, and Left apart from Lost."],
  ["Discovery questionnaire", "With the call invite; answers to their file and the manager; Abigail emailed the morning of the call if it isn't back."],
  ["Sunday 6pm summary", "To Danielle, Sam and Abigail: leaving, onboarding, lost (and why), overdue invoices with amounts, potential clients outstanding, reports and plans added."],
  ["Welcome email", "Nothing goes to the client when they become active."],
  ["Proposal follow-up", "Still called Pricing call in the admin, the invite and the Client status table."],
  ["Monthly approvals", "Agreed at onboarding, not tracked month to month."],
];
const DECIDE = [
  ["Plan and report dates", "The system has the plan by the 25th of the month before and the report by the 10th. Your note of 5 Nov said the 2nd and the 7th. Which stands?"],
  ["Waitlist", "Stay waitlist-only, or open enquiries? If waitlist, an invite email when a space frees up?"],
  ["Notice and leaving", "Notice period, the last invoice, and whether they can pause: for the contract."],
  ["Onboarding invoice", "Keep raising it by hand, or send it automatically once the contract is signed?"],
];
const TIDY = [
  "SocialPilot on the onboarding checklist (it's worded, not listed).",
  "Old field names in the onboarding wording (Engagement &amp; billing, Direct debit customer?).",
  "“Make client active” and “Make active client”: one name.",
  "The first plan: To do says overdue, the file says never overdue.",
  "Client status table tabs: old labels, and no Pricing call tab.",
  "The 1-day reply and 5-day booking targets only show on the file, not in To do.",
];

const DATES = [
  ["Day 3 and day 5", "Chase a proposal or contract that's had no reply."],
  ["The 25th", "Next month's content plan uploaded."],
  ["The 5th", "Monthly invoices out, for the month ahead (Abigail ticks by the 4th)."],
  ["The 10th", "Last month's report published."],
];

const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300&family=Darker+Grotesque:wght@400;700&display=swap" rel="stylesheet">';
const BASE = `:root { --wine:#371e28; --taupe:#7e6765; --stone:#c9bcb7; --linen:#eae5e1; --paper:#f4f2f1; --ink:#2b2226; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font-family: "Darker Grotesque", system-ui, sans-serif; font-size: 14px; line-height: 1.35; }
  h1 { margin: 0 0 6px; font-family: Fraunces, Georgia, serif; font-weight: 300; font-size: 34px; line-height: 1.1; color: var(--wine); }
  .lede { margin: 0 0 20px; max-width: 75%; color: var(--taupe); font-size: 16px; }
  .pill { display: inline-block; min-width: 46px; margin-right: 5px; padding: 0 6px; border-radius: 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; text-align: center; }
  .em { border: 1px solid var(--wine); color: var(--wine); }
  .tm { background: var(--stone); color: var(--wine); border: 1px solid var(--stone); }
  .nb { border: 1px solid var(--stone); color: var(--taupe); }
  .ph { color: var(--wine); background: var(--linen); padding: 0 3px; border-radius: 2px; }
  .tag { display: inline-block; padding: 1px 7px; border-radius: 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
  .tag.built { background: var(--linen); color: var(--taupe); }
  .tag.off { background: #fff; color: var(--wine); border: 1px solid var(--wine); }
  .tag.part { background: var(--stone); color: var(--wine); }
  .tag.build { background: var(--wine); color: var(--paper); }
  .tag.decide { background: #fff; color: var(--wine); border: 1.5px dashed var(--wine); }
  .key { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; margin: 0 0 20px; color: var(--taupe); }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`;
const keyRow = () => `<div class="key">${Object.entries(TAG).map(([k, l]) => `<span class="tag ${k}">${l}</span>`).join("")}<span><span class="pill em">Email</span>to the client</span><span><span class="pill tm">Team</span>alert to us</span></div>`;
const lines = (m = []) => m.map(([k, v]) => `<span class="m"><span class="pill ${k === "e" ? "em" : k === "t" ? "tm" : "nb"}">${k === "e" ? "Email" : k === "t" ? "Team" : "Note"}</span>${say(v)}</span>`).join("");

/* ---------- index.html: the full process ---------- */
const range = (p) => `${p.steps[0].n.replace(/\D/g, "")} to ${p.steps[p.steps.length - 1].n.replace(/\D/g, "")}`;
const count = (s) => PHASES.flatMap((p) => p.steps).filter((x) => x.s === s).length;
const index = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<title>Social Media Management: the full process</title>
${FONTS}
<style>
  ${BASE}
  .wrap { max-width: 1440px; margin: 0 auto; padding: 32px 32px 40px; }
  .dates { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
  .date { background: var(--wine); color: var(--paper); padding: 12px 14px; border-radius: 2px; }
  .date b { display: block; font-weight: 700; font-size: 22px; line-height: 1.1; margin-bottom: 4px; }
  .date span { color: rgba(244,242,241,0.8); }
  .cols { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; align-items: start; }
  .stack { display: grid; gap: 14px; }
  .col { background: #fff; border: 1px solid var(--linen); border-radius: 2px; padding: 14px; }
  .col-h { margin: 0 0 12px; padding: 0 0 8px; border-bottom: 1px solid var(--linen); font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wine); display: flex; justify-content: space-between; }
  .col-h i { font-style: normal; color: var(--taupe); letter-spacing: 0.08em; }
  .step { position: relative; padding: 9px 10px 9px 38px; margin-bottom: 8px; border-radius: 2px; background: var(--paper); break-inside: avoid; }
  .step:last-child { margin-bottom: 0; }
  .step.todo { background: #fff; border: 1.5px dashed var(--wine); }
  .n { position: absolute; left: 10px; top: 9px; font-weight: 700; color: var(--wine); }
  .t { display: block; font-weight: 700; padding-right: 96px; }
  .d { display: block; color: var(--taupe); }
  .step .tag { position: absolute; right: 8px; top: 8px; }
  .m { display: block; margin-top: 5px; }
  .loop { margin: 8px 0 0; text-align: center; color: var(--taupe); font-weight: 700; }
  h2.sec { margin: 26px 0 10px; padding: 0 0 8px; border-bottom: 1px solid var(--stone); font-size: 13px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wine); display: flex; justify-content: space-between; }
  h2.sec i { font-style: normal; color: var(--taupe); letter-spacing: 0.06em; text-transform: none; }
  .gaps { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 14px; align-items: start; }
  .box { background: #fff; border: 1px solid var(--linen); border-radius: 2px; padding: 14px 16px; }
  .box h3 { margin: 0 0 10px; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wine); }
  .box ol, .box ul { margin: 0; padding-left: 20px; }
  .box li { margin-bottom: 7px; }
  .box li b { color: var(--wine); }
  .tally { display: flex; gap: 8px; flex-wrap: wrap; margin: -6px 0 16px; color: var(--taupe); }
</style>
</head>
<body>
<div class="wrap">
  <h1>Social Media Management: The Full Process.</h1>
  <p class="lede">From the first enquiry to leaving, as it's built in Social media today, with what each step sends and what's still missing. Mapped from the system on ${UPDATED}; for Sam and Abigail to review.</p>
  <div class="dates">${DATES.map(([a, b]) => `<div class="date"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div>
  ${keyRow()}
  <div class="tally">${Object.entries(TAG).map(([k, l]) => `<span>${count(k)} ${l.toLowerCase()}</span>`).join(" · ")}</div>
  <div class="cols">
    ${[[0], [1, 2], [3], [4, 5, 6]].map((ix) => `<div class="stack">${ix.map((i) => { const p = PHASES[i]; return `<div class="col"><div class="col-h">${esc(p.name)} <i>${range(p)}</i></div>
      ${p.steps.map((s) => `<div class="step${s.s === "build" ? " todo" : ""}"><span class="n">${esc(s.n)}</span><span class="t">${esc(s.t)}</span><span class="d">${say(s.d)}</span>${lines(s.m)}<span class="tag ${s.s}">${TAG[s.s]}</span></div>`).join("")}
      ${p.name === "Every month" ? '<div class="loop">&#8635; Back to 18 for the next month</div>' : ""}</div>`; }).join("")}</div>`).join("")}
  </div>
  <h2 class="sec">What's missing <i>to get changed</i></h2>
  <div class="gaps">
    <div class="box"><h3>To build</h3><ol>${MISSING.map(([a, b]) => `<li><b>${esc(a)}.</b> ${say(b)}</li>`).join("")}</ol></div>
    <div class="box"><h3>To decide</h3><ol>${DECIDE.map(([a, b]) => `<li><b>${esc(a)}.</b> ${say(b)}</li>`).join("")}</ol></div>
    <div class="box"><h3>To tidy</h3><ul>${TIDY.map((x) => `<li>${x}</li>`).join("")}</ul></div>
  </div>
</div>
</body>
</html>
`;
writeFileSync(new URL("./index.html", import.meta.url), index);

/* ---------- flow.html: start to finish ---------- */
// [when, path box, drop-offs]. box: {t, d, m, s, q (a question), start}
const B = (t, d, m, s = "built") => ({ t, d, m, s });
const Q = (q, yes = "Yes") => ({ q, yes });
const D = (no, items) => ({ no, items });
const FLOW = [
  ["Enquiry", "first contact to the discovery call", [
    ["Any time", B("Enquiry received", "Enquiry, contact form, brochure, waitlist, online booking, or added by hand.", [["e", "Thanks for getting in touch / You're on the list"], ["t", "Sam; Danielle and Sam by bell"]]), null],
    ["", Q("Are we taking new clients?"), D("No", [B("Waitlist", "Stays on the list; moved to Enquiry by hand when there's room.", [["x", "No “a space is free” email"]], "decide")])],
    ["Within 1 working day", B("We reply and choose their manager", "A manager is needed before anything is sent."), null],
    ["Within 5 days", Q("Do they book a discovery call?"), D("No", [B("Chased, then Gone quiet", "No update for 5 days: To do. 30 days: Gone quiet, Follow up or Mark lost.", null, "built")])],
    ["When booked", B("Discovery call booked", "Outlook invite with a Teams link.", [["e", "“Your call is booked - {date}” or the invite"], ["t", "Sam and Abigail"]]), D("Before", [B("Questionnaire", "Set-up, goals, budget; answers to their file.", [["t", "Not back the morning of the call: Abigail"]], "build")])],
    ["The call", B("Discovery call held", "Call notes, from the transcript if we have it."), D("Later", [B("Follow-up or Lost", "Schedule a follow-up (e.g. back in the spring), or Mark lost with the reason. Everything stays on file.", null)])],
  ]],
  ["Proposal", "priced, sent and followed up", [
    ["3 working days after the call", B("Proposal priced and sent", "Package calculator; deck uploaded and emailed from their file.", [["e", "“Your proposal from The Marketing Experts.”"]]), null],
    ["Day 3 and day 5", Q("Do they reply?"), D("No", [B("Chased twice", "Pre-written chase from their file, then Gone quiet or Lost.", [["e", "Proposal chase"]])])],
    ["When they're ready", B("Proposal follow-up call", "Still called Pricing call in the system.", [["e", "Outlook invite"]], "part"), D("No", [B("Lost, with the reason", "Or a follow-up booked.", null)])],
  ]],
  ["Contract", "signed before anything starts", [
    ["1 working day after the call", B("Contract and onboarding checklist sent", "Today: made and sent outside the system, Mark contract sent.", null, "build"), null],
    ["Day 3 and day 5", Q("Is it signed?"), D("No", [B("Chased twice", "Pre-written chase.", [["e", "Contract chase"]])])],
    ["When signed", B("Signed copy on file", "Uploaded by hand today; to build: filed by itself and the team told.", null, "part"), null],
  ]],
  ["Onboarding", "first invoice, access and how we'll work", [
    ["Straight away", B("First invoice: onboarding fee + first month", "Paid in advance; raised by hand.", [["e", "“Invoice {n}: your first social media invoice.”"]]), null],
    ["", B("Onboarding call, accounts and access", "Hub account, platform access, SocialPilot, brand assets, approval process, profile optimisation, first shoot.", [["e", "Onboarding call invite; hub account invite if needed"]], "part"), null],
    ["", Q("Is the first invoice paid?"), D("No", [B("Can't go active", "Make client active is blocked until it's paid.", null)])],
    ["", B("Active client", "Monthly invoice set up, paying a month ahead.", [["x", "No welcome email"]]), null],
  ]],
  ["Every month", "repeats until they leave", [
    ["The 25th", B("Next month's plan uploaded", "Shown under Your plan; Claude writes the month's focus.", null, "decide"), null],
    ["Through the month", B("Posts made, approved, scheduled", "In SocialPilot. Monthly approvals aren't tracked.", null, "part"), null],
    ["1st to 4th", B("Abigail ticks who's invoiced", "Paused and leaving clients drop out.", [["t", "Abigail asked; reminder on the 4th; Danielle told"]], "off"), null],
    ["The 5th", B("Monthly invoice, for the month ahead", "", [["e", "“Invoice {n}: Social media management for {month}.”"]], "off"), D("Unpaid", [B("Due date and overdue", "", [["e", "“Invoice {n} is due today.”"], ["t", "Next day: Danielle and Jack"]], "off")])],
    ["The 10th", B("Last month's report published", "SocialPilot PDF, read by Claude.", [["e", "“Your {month} social media report is ready.”"]]), null],
    ["Every 3 months", B("Shoot", "Shot and Scheduled packages.", [["t", "Manager: content is ready"]]), null],
    ["Any time", Q("Do they want a break?"), D("Yes", [B("Paused", "No invoice or chasing; a check-in date booked. Back to active by hand.", null)])],
    ["Any time", Q("Are they leaving?", "No"), D("Yes", [B("Leaving date and why", "Notice period to be set in the contract.", null, "decide")])],
  ]],
  ["Leaving", "off-boarding", [
    ["Before the date", B("Off-boarding questionnaire and final report", "", null, "build"), null],
    ["", B("Access removed", "Their accounts, SocialPilot; confirmed.", null, "build"), null],
    ["Leaving date, 8am", B("Left", "Today the card becomes “Lost, was a client”; to build: Left, and a goodbye email.", [["t", "Bell only"]], "part"), null],
  ]],
];
const box = (b) => b.q
  ? `<div class="q">${esc(b.q)}</div><span class="yes">${esc(b.yes)}</span>`
  : `<div class="box ${b.s}"><span class="t">${esc(b.t)}<span class="tag ${b.s}">${TAG[b.s]}</span></span>${b.d ? `<span class="d">${say(b.d)}</span>` : ""}${lines(b.m || [])}</div>`;
const flow = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<title>Social Media Management: the flow, start to finish</title>
${FONTS}
<style>
  ${BASE}
  .wrap { width: 1240px; margin: 0 auto; padding: 32px 32px 40px; }
  .grid { display: grid; grid-template-columns: 200px 440px 1fr; }
  .lane-h { padding: 0 0 8px; margin-bottom: 10px; border-bottom: 1px solid var(--stone); font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wine); }
  .lane-h.c { text-align: center; }
  .phase { grid-column: 1 / -1; margin: 18px 0 12px; padding: 9px 14px; background: var(--wine); color: var(--paper); border-radius: 2px; font-size: 12px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; break-after: avoid; }
  .phase i { font-style: normal; letter-spacing: 0.06em; text-transform: none; color: rgba(244,242,241,0.75); }
  .when { padding: 10px 14px 0 0; color: var(--wine); font-weight: 700; text-align: right; }
  .mid { position: relative; display: flex; flex-direction: column; align-items: center; padding-bottom: 26px; break-inside: avoid; }
  .mid::after { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: var(--stone); z-index: 0; }
  .mid > * { position: relative; z-index: 1; }
  .mid.last::after { display: none; }
  .mid .arrow { position: absolute; bottom: 2px; left: 50%; margin-left: -6px; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid var(--stone); }
  .box { width: 100%; background: #fff; border: 1px solid var(--linen); border-radius: 2px; padding: 10px 14px; }
  .box.build { border: 1.5px dashed var(--wine); }
  .box .t { display: flex; justify-content: space-between; gap: 8px; font-weight: 700; }
  .box .d { display: block; color: var(--taupe); }
  .box .m { display: block; margin-top: 4px; }
  .q { margin: 0; padding: 8px 16px; background: var(--linen); color: var(--wine); font-weight: 700; border-radius: 18px; border: 1px solid var(--stone); text-align: center; max-width: 340px; }
  .yes { margin: 4px 0 6px; padding: 0 6px; background: var(--paper); color: var(--taupe); font-weight: 700; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; }
  .side { position: relative; padding: 0 0 26px 46px; break-inside: avoid; }
  .side::before { content: ""; position: absolute; left: 0; top: 22px; width: 40px; height: 2px; background: var(--stone); }
  .side .no { position: absolute; left: 4px; top: 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--taupe); }
  .side.none::before { display: none; }
  .side .box { border-left: 4px solid var(--wine); }
  .side .box + .box { margin-top: 8px; }
  .end { width: 100%; padding: 10px 14px; background: var(--wine); color: var(--paper); border-radius: 2px; font-weight: 700; text-align: center; }
</style>
</head>
<body>
<div class="wrap">
  <h1>Social Media Management: The Flow, Start to Finish.</h1>
  <p class="lede">Every step from the first enquiry to leaving, with when it happens down the left and every point someone can drop off to the right. Dashed boxes are still to build. Mapped from the system on ${UPDATED}.</p>
  ${keyRow()}
  <div class="grid">
    <div class="lane-h">When</div><div class="lane-h c">The path</div><div class="lane-h">Drop-offs and detours</div>
    ${FLOW.map(([name, sub, rows]) => `<div class="phase">${esc(name)} <i>${esc(sub)}</i></div>
    ${rows.map(([when, b, side], i) => `<div class="when">${esc(when)}</div><div class="mid${name === "Leaving" && i === rows.length - 1 ? " last" : ""}">${box(b)}${name === "Leaving" && i === rows.length - 1 ? "" : '<span class="arrow"></span>'}</div>${side ? `<div class="side"><span class="no">${esc(side.no)}</span>${side.items.map((x) => box({ ...x, s: x.s || "built" })).join("")}</div>` : '<div class="side none"></div>'}`).join("\n    ")}
    ${name === "Every month" ? '<div class="when"></div><div class="mid"><div class="end">&#8635; Next month: back to the 25th</div></div><div class="side none"></div>' : ""}`).join("\n    ")}
  </div>
</div>
</body>
</html>
`;
writeFileSync(new URL("./flow.html", import.meta.url), flow);
console.log("Written: index.html, flow.html");
