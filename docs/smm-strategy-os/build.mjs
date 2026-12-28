// What Social media in the admin needs, to do Sam's "Social Media Strategy and
// Content Planning OS Requirements" (Dec 2026), against what's built today.
//   node docs/smm-strategy-os/build.mjs
// Checked against src/pages/admin/social.astro and the Done For You builder on 28 Dec 2026.
import { writeFileSync } from "node:fs";

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const TAG = { built: "Built", part: "Partly built", build: "To build" };

// [ref in Sam's document, what Abigail needs to do, what we have today, status, what to build]
const GROUPS = [
  ["The client profile", "Sam's Part C1. Set once, pulled into every strategy and plan.", [
    ["C1", "Keep each client's standing details in one place: business, services, areas covered, social accounts, package and deliverables, approval preferences, things to avoid.",
      "Their file holds the package, platforms, manager and contacts; brand assets in Files; six free-text boxes from onboarding (competitors, audience, groups, pillars, tone, goals).",
      "part", "Add the missing fields (services, areas, approval preferences, restrictions), and make them feed the strategy and plan rather than be typed again."],
  ]],
  ["The quarterly strategy", "Sam's Part A, 15 sections. Written by Abigail each quarter; reviewed and approved.", [
    ["A1", "Start a strategy for a client and a quarter, with its status, and dates filled in automatically.",
      "One strategy, written once at onboarding (the six boxes), or uploaded as a document. No quarters, no status.", "part",
      "A strategy record per client per quarter: Draft, In review, Approved."],
    ["A2", "Review last quarter against its goals, or do a first audit for a new client.",
      "Monthly reports, with a Trends tab (3 months) and a Management Summary.", "part",
      "A review section that pulls the quarter's three reports in, plus an audit version for new clients."],
    ["A3", "Note this quarter's business priorities, key dates and other marketing.", "Nothing.", "build",
      "Priority fields; key dates flow into the monthly plans."],
    ["A4", "Set several objectives, each with its KPI, starting figure, target and when it's measured.",
      "The Goals table on the report: free text per platform, management only.", "part",
      "Objective records with numbers, picked on each plan and post, and progress read from the reports."],
    ["A5", "Choose the audiences this quarter is for, and their stage in the journey.", "One free-text audience box.", "part",
      "A list of audiences per client, picked on each plan and post."],
    ["A6", "Note the market, competitors and trends, with sources.", "One free-text competitor box.", "part",
      "Fields for each, plus links and notes."],
    ["A7", "Set the brand positioning and this quarter's key messages.", "A free-text tone box; brand assets in Files.", "part",
      "Messaging fields; tone and brand pulled in from the profile."],
    ["A8", "Set a purpose, audience, frequency, formats and KPIs for each platform.", "The platforms are listed on the file; nothing per platform.", "build",
      "A record for each platform in their package."],
    ["A9", "Keep the client's content pillars, each with its share of the month and what it's for.", "One free-text pillars box.", "part",
      "Pillars as a list per client, linked to objectives and audiences, picked on each post."],
    ["A10", "Set the format mix, frequency, repurposing, Stories and video approach.", "Nothing.", "build",
      "Indicative numbers per format and platform, as a guide, not a quota."],
    ["A11", "Plan campaigns with dates, audience, messages and success criteria.", "Nothing for Social Media Management clients.", "build",
      "Campaign records with dates, linked to objectives and posts."],
    ["A12", "Agree who handles comments, messages, groups and enquiries, and when to escalate.", "The Groups box from onboarding.", "build",
      "Engagement fields, shown only for what their package includes."],
    ["A13", "Set the focus, audience, campaign and direction for each of the three months.", "Nothing.", "build",
      "A three-month roadmap that creates the three monthly plans."],
    ["A14", "List what's needed: shoots, photos, testimonials, client information, owners and deadlines.",
      "Shoots every 3 months are tracked, and linked to Videography.", "part",
      "Requirements with an owner and deadline, carried into the monthly plans."],
    ["A15", "Set review dates and testing notes; record changes and why.", "Nothing.", "build",
      "Review dates and a change log; earlier approved versions kept."],
  ]],
  ["The monthly content plan", "Sam's Part B, 11 sections. Three a quarter, each tied to the strategy.", [
    ["B1", "Start the month's plan, tied to the client, package and strategy.",
      "The plan is an uploaded file each month; Claude writes the month's focus; the client sees it in their account. Due the 25th of the month before.", "part",
      "A plan record built in the admin, created from the roadmap."],
    ["B2", "Note what last month's results mean for this month.",
      "The report's “Into {month}” section and Management Summary.", "part",
      "Pulled into the plan, with room to add what it means."],
    ["B3", "Pick this month's objectives, audiences, campaigns and targets from the strategy.", "Nothing.", "build",
      "Choices from the strategy, refined for the month without changing the strategy."],
    ["B4", "Keep the month's key dates: awareness days, local events, launches, shoot dates.",
      "Dated content prompts and awareness days for members; shoot dates in Videography.", "part",
      "Those dates shown on the plan, plus the client's own, linked to posts."],
    ["B5", "See the mix by pillar, format, platform and objective, against what's in the package.", "Nothing.", "build",
      "Counts and percentages worked out as posts are added; one post on two platforms counts once, posted twice."],
    ["B6", "Write a brief for every post: the 21 fields in Sam's table, from title and date to client input and status.",
      "Nothing for Social Media Management. Done For You's calendar builder has a row per post (title, date, design, caption).", "part",
      "Post records, built from the Done For You builder, with Sam's fields."],
    ["B6", "Attach the final copy, artwork and video to the post it was planned as.",
      "Done For You posts link to their Studio design. Social Media Management posts are made outside the system.", "part",
      "Final work attached to each post record."],
    ["B7", "See posts in a month and week calendar; filter, move dates, add reactive posts.",
      "Done For You's admin calendar: drag to swap days, an Instagram grid.", "part",
      "The same for Social Media Management, with filters; moving a post changes its record."],
    ["B8", "Plan Stories, engagement and other activity beyond the feed.", "Nothing.", "build",
      "Supporting activity, kept apart from the post count."],
    ["B9", "See everything to be made or gathered, with owners and deadlines.", "Nothing.", "build",
      "A production list collected from the posts."],
    ["B10", "Give the client a list of what we need from them, with deadlines and status.",
      "The “What you need” checklist on members' Content Calendar posts.", "part",
      "A client actions list, built from the posts, shown in their account."],
    ["B11", "Send the plan (and single posts) for review; keep comments, approvals and changes.",
      "Done For You's send for approval (Abigail, Sam or Danielle). For Social Media Management, only an onboarding tick.", "part",
      "Approval and history on plans and posts, using the Done For You approvals."],
  ]],
  ["Getting it to the client and to Danielle", "Sam's Part C3 to C5 and the acceptance checks.", [
    ["C3", "Show the same records three ways: client, management and team, with internal notes hidden from the client.",
      "Reports already split: Goals and the Management Summary are never shown to the client.", "part",
      "Client, management and team views of the strategy and plan."],
    ["C3", "Share or export the approved strategy and plan to the client and Danielle.",
      "The plan file shows in the client's account; nothing for the strategy.", "part",
      "The approved strategy and plan in the client's account, an email when they're ready, and a PDF."],
    ["C4", "Keep drafts apart from approved versions; see who changed what and why; copy last quarter as a start.",
      "Reports only: published versus “Changes not published”, then republish.", "part",
      "Versions and snapshots for strategies and plans; copy a previous one."],
    ["C5", "Give Danielle one view across all clients: strategies and plans due and approved, posts against the package, production, outstanding client actions, results against objectives, accounts that need her.",
      "To do flags the plan (25th), report (10th) and shoots; the Social media board.", "part",
      "An overview page across clients, from the records above."],
    ["D", "Send the monthly report to the client.",
      "Upload the SocialPilot PDF, Claude reads it, Publish; the client gets it in their account, with an email if ticked.", "built", "—"],
    ["C2", "Feed results back: how much content served each objective, and what worked, into next month and next quarter.",
      "The report is read from SocialPilot's PDF, for the whole account, not post by post.", "part",
      "Results matched to post records. This needs a decision on SocialPilot (see below)."],
  ]],
];

const DECIDE = [
  ["SocialPilot or our own scheduling", "Posts are scheduled and reported in SocialPilot, so the system can't see what went out or how each post did. To link results to each post record, we either import from SocialPilot or schedule Social Media Management through our own scheduling (as members do)."],
  ["Who reviews and approves", "Sam leaves approval roles, deadlines and escalation to be confirmed. We need the reviewers for the strategy, the plan and single posts, and whether the client approves online."],
  ["When the plan is due", "The system says the 25th of the month before; your note said the 2nd. A quarterly strategy needs its own due date too."],
  ["Which clients", "Sam calls it service-agnostic. Does every Social Media Management client get the full quarterly strategy, or only some packages?"],
];

const PHASES = [
  ["1", "Profile and strategy", "The client profile fields and the quarterly strategy: objectives, audiences, pillars, platforms, campaigns, roadmap."],
  ["2", "Plan and posts", "The monthly plan and post records, the calendar and the mix counts, from the Done For You builder."],
  ["3", "Approvals and the client", "Review and approval, client actions, and the approved strategy and plan in the client's account."],
  ["4", "Oversight and results", "Versions, Danielle's overview across clients, and results linked back to posts."],
];

const all = GROUPS.flatMap((g) => g[2]);
const n = (s) => all.filter((r) => r[3] === s).length;

const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<title>Social Media Strategy and Planning: what the admin needs</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300&family=Darker+Grotesque:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root { --wine:#371e28; --taupe:#7e6765; --stone:#c9bcb7; --linen:#eae5e1; --paper:#f4f2f1; --ink:#2b2226; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font-family: "Darker Grotesque", system-ui, sans-serif; font-size: 14px; line-height: 1.35; }
  .wrap { max-width: 1440px; margin: 0 auto; padding: 32px 32px 40px; }
  h1 { margin: 0 0 6px; font-family: Fraunces, Georgia, serif; font-weight: 300; font-size: 34px; line-height: 1.1; color: var(--wine); }
  .lede { margin: 0 0 20px; max-width: 75%; color: var(--taupe); font-size: 16px; }
  .sum { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) 2fr; gap: 14px; margin-bottom: 22px; }
  .stat { background: var(--wine); color: var(--paper); padding: 12px 14px; border-radius: 2px; }
  .stat b { display: block; font-weight: 700; font-size: 26px; line-height: 1.1; }
  .stat span { color: rgba(244,242,241,0.8); }
  .stat.plain { background: #fff; color: var(--ink); border: 1px solid var(--linen); }
  .stat.plain span { color: var(--taupe); }
  h2.sec { margin: 26px 0 10px; padding: 0 0 8px; border-bottom: 1px solid var(--stone); font-size: 13px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wine); display: flex; justify-content: space-between; gap: 20px; }
  h2.sec i { font-style: normal; color: var(--taupe); letter-spacing: 0.04em; text-transform: none; font-weight: 400; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid var(--linen); }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--linen); vertical-align: top; }
  th { color: var(--wine); font-weight: 700; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; background: var(--paper); }
  td.ref { font-weight: 700; color: var(--wine); white-space: nowrap; width: 44px; }
  td.need { width: 30%; font-weight: 700; }
  td.now { width: 27%; color: var(--taupe); }
  td.st { width: 108px; }
  tr { break-inside: avoid; }
  .tag { display: inline-block; padding: 1px 7px; border-radius: 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
  .tag.built { background: var(--linen); color: var(--taupe); }
  .tag.part { background: var(--stone); color: var(--wine); }
  .tag.build { background: var(--wine); color: var(--paper); }
  .two { display: grid; grid-template-columns: 1.2fr 1fr; gap: 14px; align-items: start; }
  .box { background: #fff; border: 1px solid var(--linen); border-radius: 2px; padding: 14px 16px; }
  .box h3 { margin: 0 0 10px; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--wine); }
  .box ol { margin: 0; padding-left: 20px; } .box li { margin-bottom: 8px; } .box li b { color: var(--wine); }
  .ph { display: grid; grid-template-columns: 28px 1fr; gap: 4px 10px; margin-bottom: 10px; }
  .ph .k { grid-row: span 2; font-family: Fraunces, Georgia, serif; font-weight: 300; font-size: 26px; line-height: 1; color: var(--wine); }
  .ph b { color: var(--wine); } .ph span { color: var(--taupe); }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="wrap">
  <h1>Social Media Strategy and Planning: What the Admin Needs.</h1>
  <p class="lede">Every step in Sam's requirements document that Abigail will do in Social media in the admin, from putting information in to getting the strategy, plan and results to the client and Danielle. Each one is set against what we've already built. The references (A1, B6, C3) are Sam's section numbers. Checked against the system on 28 December 2026.</p>
  <div class="sum">
    <div class="stat"><b>${n("built")}</b><span>built</span></div>
    <div class="stat"><b>${n("part")}</b><span>partly built: a start we can grow</span></div>
    <div class="stat"><b>${n("build")}</b><span>to build from scratch</span></div>
    <div class="stat plain"><b style="font-size:16px;color:var(--wine)">In short</b><span>We have the client file, monthly reports and the Done For You post builder and approvals. What's missing is the joined-up records: a quarterly strategy with objectives, pillars and campaigns that the monthly plan and every post link back to.</span></div>
  </div>
  ${GROUPS.map(([name, sub, rows]) => `<h2 class="sec">${esc(name)} <i>${esc(sub)}</i></h2>
  <table><thead><tr><th>Ref</th><th>What Abigail needs to do</th><th>What we have today</th><th>Status</th><th>What to build</th></tr></thead><tbody>
  ${rows.map(([ref, need, now, s, todo]) => `<tr><td class="ref">${esc(ref)}</td><td class="need">${esc(need)}</td><td class="now">${esc(now)}</td><td class="st"><span class="tag ${s}">${TAG[s]}</span></td><td>${esc(todo)}</td></tr>`).join("\n  ")}
  </tbody></table>`).join("\n  ")}
  <h2 class="sec">Before we build <i>to agree, ideally at the review meeting on 5 January 2027</i></h2>
  <div class="two">
    <div class="box"><h3>To decide</h3><ol>${DECIDE.map(([a, b]) => `<li><b>${esc(a)}.</b> ${esc(b)}</li>`).join("")}</ol></div>
    <div class="box"><h3>Suggested order</h3>${PHASES.map(([k, a, b]) => `<div class="ph"><span class="k">${k}</span><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div>
  </div>
</div>
</body>
</html>
`;
writeFileSync(new URL("./index.html", import.meta.url), html);
console.log(`Written: ${all.length} rows, ${n("built")} built, ${n("part")} partly, ${n("build")} to build`);
