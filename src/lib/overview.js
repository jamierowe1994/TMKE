// The Overview (Danielle, 21 Dec 2026): one page for Danielle and Sam that
// says where every part of the business is up to, and who is behind.
//
// Every piece of work is an item: what it is, when it's due, whether it's
// done. This file holds the rules that turn each area's rows into items, with
// no database calls, so they can be tested on made-up rows
// (src/pages/admin/overview.astro loads the rows and draws the result).
//
// The owners and dates are Danielle's (21 Dec 2026):
//   Content calendars (Danni)   next month's content finished by the 18th
//   Agent support (Danni)       two blogs a month, by the 5th and the 21st;
//                               one training guide by the 21st
//   Social media (Abbie)        next month's content plan uploaded by the 25th;
//                               last month's report published by the 10th;
//                               the month's invoice sent
//   Done For You (Angel)        profiles finished; posts chosen; each post
//                               ready a week before it goes out
//   Videography (Jack)          how full his time is, and with what
//   The Edit (Danni)            EDIT_PLAN below
//   Revenue and invoicing (Danni)

export const OWNERS = { calendars: "Danni", support: "Danni", social: "Abbie", dfy: "Angel", video: "Jack", edit: "Danni", revenue: "Danni" };

export const RULES = { calendarDay: 18, blogDays: [5, 21], guideDay: 21, planDay: 25, reportDay: 10, postLeadDays: 7, soonDays: 7, promptGapDays: 21, promptLeadDays: 7 };

/* The Edit's packs for the year (Danielle, 21 Dec 2026): finished by one date,
   out by another. `match` finds the pack in The Edit by its title. */
export const EDIT_PLAN = [
  { key: "2027-valentines", name: "Valentine's mini pack", match: /valentine/i, complete: "2027-02-01", release: "2027-02-01" },
  { key: "2027-spring", name: "Spring", match: /spring/i, complete: "2027-03-10", release: "2027-03-14" },
  { key: "2027-self-employed", name: "Self-Employed Agent", match: /self.?employed/i, complete: "2027-04-20", release: "2027-04-30" },
  { key: "2027-summer", name: "Summer", match: /summer/i, complete: "2027-06-10", release: "2027-06-14" },
  { key: "2027-second-property", name: "Second Property Pack", match: /second.?propert/i, complete: "2027-07-20", release: "2027-07-31" },
  { key: "2027-autumn", name: "Autumn", match: /autumn/i, complete: "2027-08-10", release: "2027-08-14" },
  { key: "2027-christmas", name: "Christmas", match: /christmas/i, complete: "2027-11-14", release: "2027-11-20" },
];

/* ---------- Dates, all as 'YYYY-MM-DD' in UK time ---------- */
export const ukToday = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d);
const noon = (ymd) => new Date(String(ymd).slice(0, 10) + "T12:00:00Z");
export const addDays = (ymd, n) => new Date(noon(ymd).getTime() + n * 864e5).toISOString().slice(0, 10);
export const daysFrom = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
export const ymOf = (ymd) => String(ymd).slice(0, 7);
export const ymAdd = (ym, n) => { const [y, m] = ym.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return d.toISOString().slice(0, 7); };
const pad = (n) => String(n).padStart(2, "0");
export const dayIn = (ym, day) => `${ym}-${pad(day)}`;
export const lastDay = (ym) => { const [y, m] = ym.split("-").map(Number); return `${ym}-${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}`; };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthName = (ym) => MONTHS[Number(String(ym).slice(5, 7)) - 1];
export const dayShort = (ymd) => (ymd ? noon(ymd).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "");
const ukDay = (iso) => (iso ? ukToday(new Date(iso)) : "");

/* ---------- Items, lines and cards ----------
   item  { label, due, done, doneOn, note, info }   info: counted, never late
   line  { label, items, href }                     one row of a card
   An item is done, late (due before today), soon (due within a week), or ok. */
export function stateOf(it, today) {
  if (it.done) return "done";
  if (it.info || !it.due) return "open";
  if (it.due < today) return "late";
  return daysFrom(today, it.due) <= RULES.soonDays ? "soon" : "ok";
}
export function tally(items, today) {
  const t = { total: items.length, done: 0, late: 0, soon: 0, ok: 0, open: 0 };
  items.forEach((it) => { t[stateOf(it, today)]++; });
  return t;
}
/* What a line's chip says, and its colour: bad, wait, good or plain. */
export function lineChip(line, today) {
  const items = line.items || [], t = tally(items, today);
  if (line.chip) return line.chip;
  if (!items.length) return { tone: "plain", text: line.empty || "Nothing due" };
  if (items.length === 1) {
    const it = items[0], s = stateOf(it, today);
    if (s === "done") return { tone: "good", text: it.doneOn ? `Done ${dayShort(it.doneOn)}` : "Done" };
    if (s === "late") { const n = daysFrom(it.due, today); return { tone: "bad", text: `${n} day${n === 1 ? "" : "s"} late` }; }
    if (s === "open") return { tone: "plain", text: it.note || "To do" };
    return { tone: s === "soon" ? "wait" : "plain", text: it.due === today ? "Due today" : `Due ${dayShort(it.due)}` };
  }
  const left = t.total - t.done;
  if (!left) return { tone: "good", text: `${t.done} of ${t.total}` };
  if (t.late) return { tone: "bad", text: `${t.done} of ${t.total}, ${t.late} late` };
  const next = items.filter((it) => !it.done && it.due).map((it) => it.due).sort()[0];
  return { tone: t.soon ? "wait" : "plain", text: `${t.done} of ${t.total}${next ? `, due ${next === today ? "today" : dayShort(next)}` : ""}` };
}
/* A card's own chip: the worst of its lines. */
export function cardChip(lines, today) {
  const t = tally(lines.flatMap((l) => l.items || []), today);
  if (t.late) return { tone: "bad", text: `${t.late} late` };
  if (t.soon) return { tone: "wait", text: `${t.soon} due this week` };
  return { tone: "good", text: "On track" };
}
/* The row of people at the top: what's late and what's due this week, each. */
export function people(cards, today) {
  const by = new Map();
  cards.forEach((c) => {
    if (!c.owner) return;
    const p = by.get(c.owner) || { name: c.owner, late: 0, soon: 0, areas: [] };
    // The same piece of work on two of their cards (an invoice) counts once.
    p.seen = p.seen || new Set();
    const items = (c.lines || []).flatMap((l) => l.items || []).filter((it) => !it.id || (!p.seen.has(it.id) && p.seen.add(it.id)));
    const t = tally(items, today);
    p.late += t.late; p.soon += t.soon; p.areas.push(c.title);
    by.set(c.owner, p);
  });
  return [...by.values()];
}

/* ---------- Content calendars ----------
   Next month's content is finished by the 18th: finished means published
   (a month can be published ahead with a later go-live date). A month that
   was started, should already be out and isn't stays on the list, late; an
   edition whose first month is next month has no this month to be late.
   Only editions that are in use are expected: one with a row this month or
   next, or one published in the last three months. */
const STAGES = ["Not started", "Initial planning", "Creation", "Captioning and guidance", "Final checks"];
export function calendarLines({ months = [], editions = {}, today }) {
  const ym = ymOf(today), next = ymAdd(ym, 1), since = ymAdd(ym, -3);
  const rows = months.map((m) => ({ ...m, ym: ymOf(m.month) }));
  const inUse = [...new Set(rows.filter((m) => m.ym === ym || m.ym === next || (m.status === "published" && m.ym >= since)).map((m) => m.edition))];
  const order = Object.keys(editions);
  inUse.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const item = (ed, forYm, due) => {
    const m = rows.find((x) => x.edition === ed && x.ym === forYm);
    const done = !!m && m.status === "published";
    return { label: `${monthName(forYm)}: ${editions[ed] || ed}`, due, done, doneOn: done ? ukDay(m.published_at) : "", note: m ? `At ${STAGES[m.stage >= 1 && m.stage <= 4 ? m.stage : 1]}` : STAGES[0], started: !!m };
  };
  const lines = [];
  inUse.forEach((ed) => {
    const now = item(ed, ym, dayIn(ymAdd(ym, -1), RULES.calendarDay));
    if (!now.done && now.started) lines.push({ label: now.label, items: [now], sub: now.note, href: "/admin/content-calendar" });
    const nx = item(ed, next, dayIn(ym, RULES.calendarDay));
    lines.push({ label: nx.label, items: [nx], sub: nx.done ? "" : nx.note, href: "/admin/content-calendar" });
  });
  return lines;
}

/* ---------- Agent support ----------
   Two blogs a month, by the 5th and the 21st, and one training guide by the
   21st. A blog counts on the day it's dated; a guide on the day it was
   published. Last month's shortfall is carried as a line of its own. */
/* The Community's fortnight topics are written ahead (Danielle, 21 Dec 2026).
   The next one is needed by the day the last one in the diary ends; after
   that the Community has no topic, and it's late. */
export function communityLine({ topics, today }) {
  const href = "/admin/community", label = "Community: next topic needed";
  if (!topics) return { label, href, items: [], chip: { tone: "plain", text: "Couldn't load" } };
  const last = topics.filter((t) => !t.pinned && !t.hidden && t.starts_on && t.ends_on).map((t) => String(t.ends_on).slice(0, 10)).sort().pop() || "";
  return { label, href, sub: !last ? "No topic has been set" : last >= today ? `Topics are in until ${dayShort(last)}` : `The last topic ended ${dayShort(last)}`,
    items: [{ id: "community:next", label: "The next Community topic", due: last || addDays(today, -1), done: false }] };
}
/* Dated prompts (Danielle, 21 Dec 2026): there are prompts in the diary or
   there aren't. They repeat every year, so there is always something twelve
   months out; what runs out is the stretch that has been written. The diary
   runs to the last prompt before the first three weeks with nothing in them,
   and more are wanted a week before it gets there. `days` are the dates of
   the prompts ahead, as members see them. */
export function promptsLine({ days, today }) {
  const href = "/admin/prompts", label = "Prompts: more needed";
  if (!days) return { label, href, items: [], chip: { tone: "plain", text: "Couldn't load" } };
  let until = "", from = today;
  for (const d of [...new Set(days.map((x) => String(x).slice(0, 10)))].filter((x) => x >= today).sort()) {
    if (daysFrom(from, d) >= RULES.promptGapDays) break;
    until = from = d;
  }
  return { label, href, sub: until ? `Prompts are in the diary until ${dayShort(until)}` : "Nothing in the diary for the next three weeks",
    items: [{ id: "prompts:next", label: "More dated prompts", due: until ? addDays(until, -RULES.promptLeadDays) : addDays(today, -1), done: false }] };
}
export function supportLines({ blogs = [], guides = [], topics, promptDays, today }) {
  const ym = ymOf(today), prev = ymAdd(ym, -1);
  const blogDay = (b) => String(b.publish_date || ukDay(b.published_at) || "").slice(0, 10);
  const live = (rows, day) => rows.filter((r) => r.status === "published").map((r) => ({ ...r, on: day(r) })).filter((r) => r.on).sort((a, b) => a.on.localeCompare(b.on));
  const B = live(blogs, blogDay), G = live(guides, (g) => ukDay(g.published_at));
  const inYm = (rows, k) => rows.filter((r) => ymOf(r.on) === k);
  const b = inYm(B, ym), g = inYm(G, ym);
  const lines = RULES.blogDays.map((day, i) => ({
    label: `Blog ${i === 0 ? "one" : "two"}, by the ${day}${i === 0 ? "th" : "st"}`, href: "/admin/blog",
    items: [{ label: `Blog ${i + 1}`, due: dayIn(ym, day), done: b.length > i, doneOn: b[i] ? b[i].on : "" }], sub: b[i] ? b[i].title || "" : "",
  }));
  lines.push({ label: `Training guide, by the ${RULES.guideDay}st`, href: "/admin/guides", items: [{ label: "Training guide", due: dayIn(ym, RULES.guideDay), done: g.length > 0, doneOn: g[0] ? g[0].on : "" }], sub: g[0] ? g[0].title || "" : "" });
  if (topics !== undefined) lines.push(communityLine({ topics, today }));
  if (promptDays !== undefined) lines.push(promptsLine({ days: promptDays, today }));
  const pb = inYm(B, prev).length, pg = inYm(G, prev).length;
  if (pb < 2 || pg < 1) {
    lines.push({ label: `${monthName(prev)} fell short`, href: "/admin/blog", items: [], chip: { tone: "bad", text: [pb < 2 ? `${pb} of 2 blogs` : "", pg < 1 ? "no training guide" : ""].filter(Boolean).join(", ") } });
  }
  return lines;
}

/* ---------- The Edit ----------
   Each pack on EDIT_PLAN has two dates. Released is read from The Edit: a
   live pack with a matching title, made in the eight months before its date.
   Finished has nothing to read, so it's a tick on the Overview
   (overview_ticks, key `edit:<pack>:complete`); a released pack is finished.
   Shown: anything not yet out that's due in the next hundred days or already
   late, and anything released in the last fortnight. */
export function editLines({ packs = [], ticks = {}, today, plan = EDIT_PLAN }) {
  const lines = [];
  plan.forEach((p) => {
    const from = addDays(p.release, -240);
    const mine = packs.filter((k) => p.match.test(k.title || "") && ukDay(k.created_at) >= from && k.status !== "archived");
    const out = mine.find((k) => k.status === "active"), draft = mine.find((k) => k.status === "draft");
    const tick = ticks[`edit:${p.key}:complete`];
    const released = !!out, complete = released || !!tick;
    const outOn = out ? ukDay(out.updated_at || out.created_at) : "";
    if (released && daysFrom(outOn || p.release, today) > 14) return;
    if (!released && daysFrom(today, p.complete) > 100) return;
    lines.push({ label: `${p.name}: finished by ${dayShort(p.complete)}`, href: "/admin/packs", tick: released ? null : { key: `edit:${p.key}:complete`, on: !!tick },
      items: [{ label: `${p.name} finished`, due: p.complete, done: complete, doneOn: tick ? ukDay(tick.done_at) : "" }], sub: !complete ? (draft ? "In The Edit as a draft" : "Not in The Edit yet") : "" });
    lines.push({ label: `${p.name}: released by ${dayShort(p.release)}`, href: "/admin/packs", items: [{ label: `${p.name} released`, due: p.release, done: released, doneOn: outOn }] });
  });
  return lines;
}

/* ---------- Done For You ----------
   The same rules as "What's left this month" on the Done For You page, for
   this month and next: a client's profile is finished and their posts are
   chosen before the 1st, and each post's design and caption are ready a week
   before it goes out. A Facebook post that follows its Instagram one is made
   once, so it isn't counted. */
const kitOf = (c) => c.kit || {};
export function dfyProfile(c) {
  const k = kitOf(c), logos = Array.isArray(k.logos) ? k.logos : [];
  const logo = logos.find((x) => x && x.primary) || logos[0];
  const colours = (Array.isArray(k.colors) ? k.colors : []).map((x) => (x && typeof x === "object" ? x.hex : x)).filter(Boolean);
  const answers = Object.values(c.story || {}).flatMap((a) => (Array.isArray(a) ? a : [])).filter((a) => a && String(a).trim()).length;
  return [
    ["Brand kit", !!(logo && (logo.src || logo.url) && colours.length)],
    ["Questionnaire or discovery call", !!(c.story_submitted_at || c.discovery_call_at)],
    ["15 questions answered", answers >= 15],
    ["Headshot", !!k.headshot],
    ["Four photos", (Array.isArray(c.photos) ? c.photos : []).length >= 4],
  ];
}
export function dfyLines({ clients = [], posts = [], doneMonths = [], approvals = [], today }) {
  const ym = ymOf(today), next = ymAdd(ym, 1), href = "/admin/done-for-you";
  const open = clients.filter((c) => !c.ended_on && !c.is_test);   // test accounts have their own tab (30 Dec)
  const inMonth = (c, k) => c.kind === "teg_social" || (c.months || []).includes(k);
  const finished = new Set(doneMonths.map((d) => `${d.client_id}|${ymOf(d.month)}`));
  const made = posts.filter((r) => !(r.platform === "facebook" && r.same_as_instagram));
  const profile = [], chosen = [], ready = [];
  open.forEach((c) => {
    const first = [ym, next].find((k) => inMonth(c, k) && (k === ym || c.kind === "subscription"));
    if (!first) return;
    const left = dfyProfile(c).filter(([, ok]) => !ok).map(([t]) => t);
    profile.push({ label: c.name, due: dayIn(first, 1), done: !left.length, note: left.join(", ") });
    [ym, next].forEach((k) => {
      if (!inMonth(c, k) || finished.has(`${c.id}|${k}`)) return;
      // Next month for a TEG social media client only counts once it's been started.
      const rows = made.filter((r) => r.client_id === c.id && ymOf(r.month) === k);
      if (k === next && c.kind !== "subscription" && !rows.length) return;
      chosen.push({ label: `${c.name}, ${monthName(k)}`, due: dayIn(k, 1), done: rows.length > 0 });
      rows.forEach((r) => {
        const miss = [!r.design_done && "design", !r.caption_done && "caption"].filter(Boolean);
        ready.push({ label: `${c.name}: ${r.title || "Post"}`, due: r.post_date ? addDays(r.post_date, -RULES.postLeadDays) : dayIn(k, 1), done: !miss.length, note: miss.join(" and ") });
      });
    });
  });
  // Only what's still to do, or was due in the last month: not every post ever made.
  const live = (items) => items.filter((it) => !it.done || (it.due && it.due >= addDays(today, -31)));
  const lines = [
    { label: "Onboarding: profiles finished", href, items: profile, empty: "Nobody yet" },
    { label: "Posts chosen for the month", href, items: live(chosen), empty: "Nothing due" },
    { label: "Posts ready a week before they go out", href, items: live(ready), empty: "No posts yet" },
  ];
  // Newest round only; one approval is enough (21 Dec), feedback still counts.
  const byPost = new Map();
  approvals.forEach((a) => { const l = byPost.get(a.post_id); if (!l || a.round > l[0].round) byPost.set(a.post_id, [a]); else if (a.round === l[0].round) l.push(a); });
  const waiting = new Map(); let feedback = 0;
  byPost.forEach((rows, id) => {
    const p = posts.find((r) => r.id === id);
    if (!p || p.signed_off_at) return;
    if (rows.some((a) => a.status === "feedback")) { feedback++; return; }
    if (rows.some((a) => a.status === "approved")) return;
    rows.filter((a) => a.status === "pending").forEach((a) => waiting.set(a.reviewer_name, (waiting.get(a.reviewer_name) || 0) + 1));
  });
  const names = [...waiting].map(([n, c]) => `${c} for ${n}`).join(", ");
  lines.push({ label: "Waiting for approval", href, items: [], chip: { tone: names ? "wait" : "plain", text: names || "None" } });
  if (feedback) lines.push({ label: "Feedback to action", href, items: [], chip: { tone: "wait", text: `${feedback} post${feedback === 1 ? "" : "s"}` } });
  return lines;
}

/* ---------- Videography and photography ----------
   Not a to-do list: how full Jack's time is, and with what (Danielle, 21 Dec).
   His time is the days open in Diary and availability, and "full" is the
   share of those days with a shoot on them: most bookings have no length
   recorded (found on the real ones, 21 Dec), so hours can't be the measure.
   Where a length is known (the slot it was booked for, else its package's
   filming time) the hours are added up beside it. Three kinds: brand shoots, filming for a social
   media client's package ("shot and scheduled"), and agent shoots, which is
   everything else. Discovery calls and cancelled bookings aren't shoots. */
export const SHOOT_KINDS = [["agent", "Agent shoots"], ["brand", "Brand shoots"], ["smm", "Shot and scheduled"]];
export const shootKind = (b) => (b.payment_route === "brand_shoot" ? "brand" : b.payment_route === "smm_package" ? "smm" : "agent");
export function videoMonth({ bookings = [], availability = [], ym, today, hoursOf = () => 0 }) {
  const open = new Map(availability.filter((a) => a.is_available !== false).map((a) => [a.weekday, Array.isArray(a.hours) ? a.hours.length : 0]));
  let capHours = 0, capDays = 0;
  for (let d = dayIn(ym, 1), end = lastDay(ym); d <= end; d = addDays(d, 1)) {
    const h = open.get(noon(d).getUTCDay()) || 0;
    if (h) { capHours += h; capDays++; }
  }
  const shoots = bookings.filter((b) => b.shoot_date && ymOf(ukDay(b.shoot_date)) === ym && b.stage !== "cancelled" && b.service_type !== "discovery")
    .map((b) => ({ ...b, on: ukDay(b.shoot_date), kind: shootKind(b), hours: b.duration_min ? b.duration_min / 60 : hoursOf(b) || 0 }));
  const hours = shoots.reduce((s, b) => s + b.hours, 0), days = new Set(shoots.map((b) => b.on)).size, timed = shoots.filter((b) => b.hours > 0).length;
  const kinds = SHOOT_KINDS.map(([key, label]) => { const mine = shoots.filter((b) => b.kind === key); return { key, label, count: mine.length, hours: mine.reduce((s, b) => s + b.hours, 0) }; });
  const types = new Map();
  shoots.forEach((b) => { const t = String(b.service || b.service_type || "Shoot").trim(); types.set(t, (types.get(t) || 0) + 1); });
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  return {
    ym, shoots, hours, timed, days, capHours, capDays, pctHours: pct(hours, capHours), pctDays: pct(days, capDays),
    kinds: kinds.map((k) => ({ ...k, share: pct(k.count, shoots.length) })),
    types: [...types].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    upcoming: shoots.filter((b) => b.on >= today).sort((a, b) => String(a.shoot_date).localeCompare(String(b.shoot_date))),
  };
}

/* ---------- Revenue and invoicing ----------
   The month's invoices are the Invoicing page's own checklist (the Worker's
   /invoicing/monthly: a row per social media client and per regular invoice,
   a cell per month), read the same way that page reads it. An invoice is done
   once it's sent or paid, and due on its day of the month (the 5th if it has
   none). Last month's stay on the list while they're still not sent.
   `pick` chooses rows: "social", "recurring", or a test on the row. */
const MC_FIRST = "2026-08";   // invoicing wasn't done here before then
export function invoiceCell(r, ym, nowYm) {
  const c = (r.cells || {})[ym];
  const live = ((c && c.invs) || []).filter((v) => v.status !== "void");
  if (!c || ym < MC_FIRST) return { k: "na" };
  if (c.skip) return { k: "skip" };
  if (!c.due || ym > nowYm) return { k: "na" };
  if (c.paid) return { k: "paid" };
  if (c.sent) return { k: "sent" };
  if (c.draft) return { k: "draft", inv: live.find((v) => v.status === "draft") || null };
  return { k: "miss" };
}
export function invoiceItems({ monthly, today, pick = () => true, months }) {
  const d = monthly || {}, rows = d.rows || [], ym = ymOf(today);
  const social = new Set(rows.filter((r) => r.kind === "social").map((r) => r.id));
  // A social client's own monthly-invoice row shows once, as the social one.
  const mine = rows.filter((r) => !(r.kind === "recurring" && r.sub === "social" && r.lead_id && social.has(r.lead_id))).filter(pick);
  const out = [];
  (months || [ymAdd(ym, -1), ym]).forEach((m) => mine.forEach((r) => {
    const c = invoiceCell(r, m, ym);
    if (c.k === "na" || c.k === "skip") return;
    const done = c.k === "paid" || c.k === "sent";
    if (m !== ym && done) return;
    const day = (r.auto && r.auto.day_of_month) || 5;
    out.push({ id: `inv:${r.id}:${m}`, label: `${r.client || r.payer || "Invoice"}, ${monthName(m)}`, due: dayIn(m, day), done, note: c.k === "draft" ? "Draft, not sent" : c.k === "paid" ? "Paid" : "", row: r.id, ym: m });
  }));
  return out;
}
const pounds = (p) => "£" + Math.round((p || 0) / 100).toLocaleString("en-GB");
/* What a brand pays each month for its agents (their calendar and hub): the
   regular invoices to the three brands, as they're named in Invoicing. */
export const isBrandInvoice = (r) => r.kind === "recurring" && r.sub !== "social" && /agent assets|marketing hub|calendar/i.test([r.client, r.auto && r.auto.line].join(" "));
export function revenueLines({ monthly, book, today }) {
  const ym = ymOf(today), href = "/admin/invoicing";
  const lines = [
    { label: `Social media invoices sent, ${monthName(ym)}`, href, items: invoiceItems({ monthly, today, pick: (r) => r.kind === "social" }), empty: "None due" },
    { label: `Regular invoices sent, ${monthName(ym)}`, href, items: invoiceItems({ monthly, today, pick: (r) => r.kind === "recurring" }), empty: "None due" },
  ];
  const shoots = (monthly && monthly.shoots) || [], late = shoots.filter((s) => s.status === "late").length, jack = shoots.filter((s) => s.status === "with_jack").length;
  lines.push({ label: "Shoot invoices", href, items: [], chip: late ? { tone: "bad", text: `${late} late` } : jack ? { tone: "wait", text: `${jack} with Jack to approve` } : { tone: "good", text: "Up to date" } });
  const inv = (book && book.invoices) || [], over = inv.filter((v) => v.status === "sent" && v.due && v.due < today);
  const owed = inv.filter((v) => v.status === "sent");
  lines.push({ label: "Invoices overdue", href, items: [], chip: over.length ? { tone: "bad", text: `${over.length}, ${pounds(over.reduce((s, v) => s + (v.net_pence || 0), 0))} before VAT` } : { tone: "good", text: "None" } });
  lines.push({ label: "Sent, waiting to be paid", href, items: [], chip: { tone: "plain", text: owed.length ? `${owed.length}, ${pounds(owed.reduce((s, v) => s + (v.net_pence || 0), 0))} before VAT` : "None" } });
  const pending = ((book && book.pending) || []).length;
  if (pending) lines.push({ label: "Waiting for approval", href, items: [], chip: { tone: "wait", text: `${pending} invoice${pending === 1 ? "" : "s"}` } });
  return lines;
}

/* ---------- Social media ----------
   The same facts the Social Media page's own to-do list goes by (its tdFor),
   for every client at once: the client rows, and the Worker's /smm/todo-data
   (each client's plans, reports and last update). Danielle's dates (21 Dec):
   next month's content plan is uploaded by the 25th, and last month's report
   is published by the 10th. Paused and lost clients have nothing due. */
const STAGE_ALIAS = { contract_sent: "proposal_sent", brochure_downloaded: "inquiry", general_enquiry: "inquiry", discovery_call_booked: "inquiry", waitlist_joined: "waitlist" };
const SMM_STAGES = ["waitlist", "inquiry", "meeting_set", "proposal_sent", "pricing_call", "contract_signed", "onboarding", "active_client"];
const SMM_STAGE_NAME = { inquiry: "enquiry", meeting_set: "discovery call", proposal_sent: "proposal sent", pricing_call: "pricing call", contract_signed: "contract sent" };
export function smmStage(r) {
  if (r.pipeline_stage === "lost") return "lost";
  let s = r.pipeline_stage;
  if (s && STAGE_ALIAS[s]) s = STAGE_ALIAS[s];
  s = SMM_STAGES.includes(s) ? s : "inquiry";
  return s === "active_client" && r.client_status === "paused" ? "paused" : s;
}
// A plan's month is in its title ("Content plan - January 2027"), else the month it was uploaded.
export function planMonths(T) {
  return ((T && T.plans) || []).map((p) => {
    const m = String(p.title || "").match(new RegExp(`(${MONTHS.join("|")})\\s+(\\d{4})`, "i"));
    return m ? `${m[2]}-${pad(MONTHS.findIndex((x) => x.toLowerCase() === m[1].toLowerCase()) + 1)}` : String(p.at || "").slice(0, 7);
  });
}
export function socialLines({ leads = [], todo = {}, monthly, today }) {
  const ym = ymOf(today), next = ymAdd(ym, 1), prev = ymAdd(ym, -1), href = "/admin/social";
  const rows = leads.filter((r) => r.status !== "spam").map((r) => ({ r, st: smmStage(r), T: todo[r.id] || {}, name: r.business || r.name || r.contact_name || "Client" }));
  const lines = [];

  // New clients: anyone between an enquiry and a contract, and who has gone five days without an update.
  const sales = rows.filter((x) => ["inquiry", "meeting_set", "proposal_sent", "pricing_call", "contract_signed"].includes(x.st));
  const counts = Object.entries(SMM_STAGE_NAME).map(([k, n]) => [sales.filter((x) => x.st === k).length, n]).filter(([n]) => n);
  lines.push({ label: "New clients in the pipeline", href, items: [], sub: counts.map(([n, t]) => `${n} ${t}`).join(", "), chip: { tone: "plain", text: String(sales.length) } });
  const quiet = sales.map((x) => {
    const last = ukDay(x.T.last || x.r.updated_at || x.r.created_at), ahead = x.r.meeting_at && ukDay(x.r.meeting_at) >= today;
    return { label: x.name, due: last ? addDays(last, 5) : "", done: ahead || !last || daysFrom(last, today) < 5, note: `${SMM_STAGE_NAME[x.st]}, last update ${dayShort(last)}` };
  }).filter((it) => !it.done);
  lines.push({ label: "New clients with no update for five days", href, items: quiet, chip: quiet.length ? { tone: "bad", text: String(quiet.length) } : { tone: "good", text: "None" } });

  // Onboarding: their first plan is for the month they start (or next month, if that's gone).
  const onb = rows.filter((x) => x.st === "onboarding");
  if (onb.length) {
    lines.push({ label: "Onboarding: first content plan uploaded", href, sub: onb.map((x) => x.name).join(", "), items: onb.map((x) => {
      const sd = x.r.start_date ? String(x.r.start_date).slice(0, 7) : "", fp = sd && sd >= ym ? sd : next;
      return { label: `${x.name}, for ${monthName(fp)}`, due: dayIn(ymAdd(fp, -1), RULES.planDay), done: planMonths(x.T).includes(fp) };
    }) });
  } else lines.push({ label: "Onboarding", href, items: [], chip: { tone: "plain", text: "Nobody" } });

  // Existing clients: plan, report, invoice.
  const live = rows.filter((x) => x.st === "active_client");
  const startedBy = (x, k) => !x.r.start_date || String(x.r.start_date).slice(0, 7) <= k;
  const plans = [];
  live.forEach((x) => {
    const have = planMonths(x.T);
    if (startedBy(x, ym) && !have.includes(ym)) plans.push({ label: `${x.name}, ${monthName(ym)}`, due: dayIn(prev, RULES.planDay), done: false });
    plans.push({ label: `${x.name}, ${monthName(next)}`, due: dayIn(ym, RULES.planDay), done: have.includes(next) });
  });
  lines.push({ label: `Existing: ${monthName(next)} content plans uploaded by the ${RULES.planDay}th`, href, items: plans, empty: "No clients" });
  const reports = live.filter((x) => startedBy(x, prev)).map((x) => {
    const reps = x.T.reports || {};
    return { label: x.name, due: dayIn(ym, RULES.reportDay), done: !!reps[prev], note: prev in reps ? "Built, not published" : "Not uploaded" };
  });
  lines.push({ label: `Existing: ${monthName(prev)} reports published by the ${RULES.reportDay}th`, href, items: reports, empty: "None due" });
  lines.push({ label: `Existing: ${monthName(ym)} invoices sent`, href: "/admin/invoicing", items: invoiceItems({ monthly, today, pick: (r) => r.kind === "social" }), empty: monthly ? "None due" : "Couldn't load" });

  // Off-boarding: a leaving date is all there is to go by.
  const leaving = rows.filter((x) => x.r.leaving_on && x.st !== "lost").sort((a, b) => String(a.r.leaving_on).localeCompare(String(b.r.leaving_on)));
  lines.push({ label: "Off-boarding", href, items: [], sub: leaving.map((x) => `${x.name}, ${dayShort(x.r.leaving_on)}`).join("; "), chip: { tone: leaving.length ? "wait" : "plain", text: leaving.length ? `${leaving.length} leaving` : "Nobody leaving" } });
  const paused = rows.filter((x) => x.st === "paused").length;
  if (paused) lines.push({ label: "Paused", href, items: [], chip: { tone: "plain", text: String(paused) } });
  return lines;
}
