// Cancel or move a shoot from the admin centre (Danielle, 8 Dec 2026).
//
// Clients could always do both from their own booking link. The team couldn't
// cancel at all, and Reschedule only changed the date on the board: Jack's
// calendar kept the old one and nobody was told.
//
//   POST /videography/shoot-change   admins:
//     { booking_id, action: "cancel" | "move", preview: true, date, start }
//         what it would do: the email, the calendar entry, anything in the way
//     { booking_id, action, date, start, event_id, reason, email, reuse_code }
//         does it, and says what happened to each part
//
// Bookings added by hand aren't linked to a calendar entry, so the entry is
// chosen from that day's: suggested when its title has the client's name in it,
// never picked without being shown. Moving one links it for next time.
//
// Invoices are never touched. Everything it needs from the Worker is handed in
// as `d`, so it can be tested without a calendar, a database or an email.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esc = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const toMin = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
const toHm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const addDays = (ymd, n) => new Date(Date.parse(`${ymd}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const niceDate = (ymd) => new Date(`${ymd}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const words = (x) => String(x || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 1);
// shoot_date holds the UK clock time as it was chosen, the way the diary reads it.
const clockOf = (bk) => (bk.shoot_date ? { date: String(bk.shoot_date).slice(0, 10), start: String(bk.shoot_date).slice(11, 16) } : null);
const whenText = (c) => (c ? `${niceDate(c.date)} at ${c.start}` : "");
const gone = (e) => /Graph (404|410)/.test(String((e && e.message) || e));

function cancelEmail(bk, reuse, S) {
  const c = clockOf(bk), svc = bk.service ? ` (${esc(bk.service)})` : "";
  const site = `<a href="https://www.themarketingexperts.co.uk/videography" style="color:#371e28">themarketingexperts.co.uk</a>`;
  return {
    subject: c ? `Your shoot on ${niceDate(c.date)} has been cancelled.` : "Your shoot has been cancelled.",
    heading: "Your Shoot Is Cancelled.",
    lines: [
      `This is to confirm that your shoot${c ? ` on ${esc(whenText(c))}` : ""}${svc} has been cancelled.`,
      reuse ? "If you'd like to book another date, your booking code will work again, so you can use it the same way as before, or reply to this email."
        : `If you'd like to book another date, you can choose one at ${site}, or reply to this email.`,
    ], S,
  };
}
function moveEmail(bk, to, invite, S) {
  const old = clockOf(bk), svc = bk.service ? ` (${esc(bk.service)})` : "";
  return {
    subject: `Your shoot has moved to ${niceDate(to.date)}.`,
    heading: "Your Shoot Has Moved.",
    lines: [
      `Your shoot${svc} has moved ${old ? `from ${esc(whenText(old))} ` : ""}to <strong>${esc(whenText(to))}</strong>.`,
      invite ? "We've attached a calendar invite so you can add the new date and time to your diary." : "",
      "If the new date doesn't work for you, reply to this email and let us know.",
    ], S,
  };
}
const firstName = (bk) => String(bk.client_name || "").trim().split(/\s+/)[0] || "there";
const emailHtml = (m, bk) => `<h1 style="${m.S.H1}">${esc(m.heading)}</h1><p style="${m.S.P}">Hi ${esc(firstName(bk))},</p>${m.lines.filter(Boolean).map((l) => `<p style="${m.S.P}">${l}</p>`).join("")}`;
const emailText = (m) => m.lines.filter(Boolean).join("\n\n").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/* ---- Jack's calendar ---- */
const FIELDS = "$select=id,subject,start,end,isAllDay,showAs,attendees";
function readEvent(d, ev, bk) {
  const at = (x) => (ev.isAllDay ? { ymd: String(x.dateTime).slice(0, 10), min: 0 } : d.parts(`${String(x.dateTime).slice(0, 19)}Z`));
  const s = at(ev.start), e = at(ev.end);
  const mail = String(bk.client_email || "").toLowerCase();
  return {
    id: ev.id, title: ev.subject || "Busy", allDay: !!ev.isAllDay, free: ev.showAs === "free",
    from: s, minutes: Math.round((Date.parse(ev.end.dateTime) - Date.parse(ev.start.dateTime)) / 60000),
    when: ev.isAllDay ? "All day" : `${toHm(s.min)} to ${toHm(e.min)}`,
    // Outlook tells everyone on an invite when it's moved or taken out.
    invited: !!mail && (ev.attendees || []).some((a) => String(a && a.emailAddress && a.emailAddress.address || "").toLowerCase() === mail),
  };
}
async function eventsBetween(d, bk, date, start, date2, start2) {
  const r = await d.graph("GET", `/calendarView?startDateTime=${encodeURIComponent(d.toUtc(date, start))}&endDateTime=${encodeURIComponent(d.toUtc(date2, start2))}&${FIELDS}&$orderby=start/dateTime&$top=100`);
  return ((r && r.value) || []).map((ev) => readEvent(d, ev, bk));
}
// The entry this booking is linked to, or the day's entries to choose from.
async function findEntry(d, bk) {
  const out = { linked: null, choices: [], suggest: null, error: null };
  try {
    if (bk.ms_event_id) {
      try { out.linked = readEvent(d, await d.graph("GET", `/events/${encodeURIComponent(bk.ms_event_id)}?${FIELDS}`), bk); return out; }
      catch (e) { if (!gone(e)) throw e; }
    }
    const c = clockOf(bk);
    if (!c) return out;
    // Not the Studio Day block: that holds the day for everyone booked on it.
    out.choices = (await eventsBetween(d, bk, c.date, "00:00", addDays(c.date, 1), "00:00")).filter((ev) => ev.title !== d.studioBlock);
    const name = words(bk.client_name);
    const hits = name.length ? out.choices.filter((ev) => { const t = words(ev.title); return name.every((w) => t.includes(w)); }) : [];
    if (hits.length === 1) out.suggest = hits[0].id;
  } catch (e) { console.error("shoot change calendar", e && e.message); out.error = true; }
  return out;
}
// What else is on at the new time. A warning only: the team can still go ahead.
async function inTheWay(d, bk, to, minutes, ownId) {
  const out = [];
  const end = toMin(to.start) + (minutes || 60);
  const [evs, rows] = await Promise.all([
    eventsBetween(d, bk, to.date, to.start, end >= 1440 ? addDays(to.date, 1) : to.date, toHm(end)).catch(() => null),
    d.sbGet("videography_bookings", `shoot_date=gte.${to.date}T00:00:00&shoot_date=lt.${addDays(to.date, 1)}T00:00:00&stage=neq.cancelled&id=neq.${bk.id}&select=client_name,service,shoot_date,ms_event_id`),
  ]);
  const starter = /new-starter/i.test(String(bk.service || ""));
  for (const ev of evs || []) {
    if (ev.id === ownId || (ev.free && !ev.allDay) || (starter && ev.title === d.studioBlock)) continue;
    out.push(`${ev.title} (${ev.when.toLowerCase()})`);
  }
  // The board's other shoots that day, unless the calendar has just said so.
  for (const r of rows || []) {
    if ((evs || []).some((ev) => ev.id === r.ms_event_id)) continue;
    out.push(`${[r.client_name, r.service].filter(Boolean).join(", ")} (${String(r.shoot_date).slice(11, 16)})`);
  }
  return { list: out, unread: !evs };
}
async function spentCode(d, bk) {
  if (!bk.promo_code) return null;
  const r = (await d.sbGet("videography_promo_codes", `code=ilike.${encodeURIComponent(bk.promo_code)}&select=id,code,active,redemptions,max_redemptions`))?.[0];
  return r && r.active && r.max_redemptions != null && (r.redemptions || 0) > 0 ? r : null;
}

export async function shootChange(d, me, b) {
  const id = String((b && b.booking_id) || ""), action = b && b.action;
  if (!UUID.test(id) || !["cancel", "move"].includes(action)) return { code: 400, error: "Which shoot?" };
  const moving = action === "move";
  const rows = await d.sbGet("videography_bookings", `id=eq.${id}&select=*`);
  if (!rows) return { code: 502, error: "Couldn't read the booking. Try again." };
  const bk = rows[0];
  if (!bk) return { code: 404, error: "That booking isn't there any more." };
  if (bk.stage === "cancelled") return { code: 409, error: "This shoot is already cancelled." };
  let to = null;
  if (moving && (b.date || b.start)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || "") || !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.start || "") || Number.isNaN(Date.parse(`${b.date}T12:00:00Z`))) return { code: 400, error: "Choose the new date and time." };
    to = { date: b.date, start: b.start };
  }
  const cal = await findEntry(d, bk);
  const code = moving ? null : await spentCode(d, bk);
  const picked = cal.linked || cal.choices.find((ev) => ev.id === b.event_id) || null;
  const minutes = picked && !picked.allDay ? picked.minutes : bk.duration_min || null;
  // Someone already on the invite gets Outlook's own update, so not a second one.
  const invite = moving && !!minutes && !(picked && picked.invited);
  const mail = moving ? (to ? moveEmail(bk, to, invite, d.styles) : null) : cancelEmail(bk, !!(code && b.reuse_code), d.styles);

  if (b.preview) {
    const way = to ? await inTheWay(d, bk, to, minutes, picked && picked.id) : { list: [], unread: false };
    return {
      ok: true, was: clockOf(bk), to: bk.client_email || null, calendar: cal, code: code ? code.code : null, clash: way.list, unread: way.unread,
      email: mail ? d.seen({ subject: mail.subject, html: await d.wrap(emailHtml(mail, bk)) }) : null,
    };
  }

  if (moving && !to) return { code: 400, error: "Choose the new date and time." };
  if (b.event_id && !picked) return { code: 409, error: cal.error ? "Jack's calendar couldn't be read just then, so nothing has changed. Try again." : "That calendar entry isn't there any more, so nothing has changed. Close this and open it again." };

  // The booking first. Nothing else happens unless this has saved.
  const saved = await d.sbPatchReturn("videography_bookings", `id=eq.${id}&stage=neq.cancelled`, moving ? { shoot_date: `${to.date}T${to.start}:00` } : { stage: "cancelled" });
  if (!saved) return { code: 502, error: "That didn't save, so nothing has changed. Try again." };
  if (!saved.length) return { code: 409, error: "This shoot is already cancelled." };
  const done = [moving ? `The shoot has moved to ${whenText(to)}.` : "The shoot is cancelled."], todo = [];

  // Jack's calendar.
  let link;
  if (picked) {
    const path = `/events/${encodeURIComponent(picked.id)}`;
    try {
      if (!moving) {
        try { await d.graph("DELETE", path); } catch (e) { if (!gone(e)) throw e; }
        link = null;
      } else {
        const tz = "Europe/London";
        const end = picked.allDay ? null : toMin(to.start) + picked.minutes;
        await d.graph("PATCH", path, picked.allDay
          ? { start: { dateTime: `${to.date}T00:00:00`, timeZone: tz }, end: { dateTime: `${addDays(to.date, Math.max(1, Math.round(picked.minutes / 1440)))}T00:00:00`, timeZone: tz } }
          : { start: { dateTime: `${to.date}T${to.start}:00`, timeZone: tz }, end: { dateTime: `${addDays(to.date, Math.floor(end / 1440))}T${toHm(end)}:00`, timeZone: tz } });
        link = picked.id;
      }
      done.push(moving ? "It's been moved in Jack's calendar." : "It's been taken out of Jack's calendar.");
    } catch (e) {
      console.error("shoot change calendar write", e && e.message);
      todo.push(`We couldn't update Jack's calendar, so the entry needs ${moving ? "moving" : "taking out"} by hand.`);
    }
    if (link !== undefined && link !== bk.ms_event_id) await d.sbPatch("videography_bookings", `id=eq.${id}`, { ms_event_id: link });
  } else if (cal.error) todo.push(`We couldn't read Jack's calendar. If the shoot is in there, it needs ${moving ? "moving" : "taking out"} by hand.`);
  else todo.push(`Nothing was changed in Jack's calendar. If the shoot is in there, it needs ${moving ? "moving" : "taking out"} by hand.`);

  // Their booking code, so they can book again with it. Before the email, which says so.
  let reused = false;
  if (code && b.reuse_code) {
    const r = await d.sbPatchReturn("videography_promo_codes", `id=eq.${encodeURIComponent(code.id)}&redemptions=eq.${code.redemptions}`, { redemptions: code.redemptions - 1 });
    reused = !!(r && r.length);
    if (reused) done.push(`Booking code ${code.code} can be used again.`);
    else todo.push(`Booking code ${code.code} couldn't be made usable again. Change it in Promo codes.`);
  }

  // The client.
  let emailed = false;
  if (b.email && bk.client_email) {
    const m = moving ? mail : cancelEmail(bk, reused, d.styles);
    let out;
    try {
      out = await d.sendEmail({ to: bk.client_email, subject: m.subject, html: await d.wrap(emailHtml(m, bk)), attachments: invite ? [d.invite(bk, to, toHm(toMin(to.start) + minutes))] : undefined });
    } catch (e) { out = { ok: false, error: e && e.message }; }
    emailed = !!(out && out.ok);
    if (emailed) {
      done.push(`We've emailed ${bk.client_email}.`);
      await d.log({ booking_id: id, account_user_id: bk.account_user_id, client_email: bk.client_email, kind: moving ? "reschedule" : "cancellation", subject: m.subject, body: emailText(m), created_by: me });
    } else { console.error("shoot change email", out && out.error); todo.push(`The email to ${bk.client_email} didn't send, so you'll need to let the client know yourself.`); }
  }

  // TEG's new starter sheet, which shows the date they're booked for.
  if (/new-starter/i.test(String(bk.service || "")) && bk.client_email) {
    try { const w = await d.sheet(bk.client_email, moving ? `${niceDate(to.date)}, ${to.start}` : false); if (w) done.push(moving ? "The new date is on TEG's new starter sheet." : "The date's been taken off TEG's new starter sheet."); }
    catch (e) { console.error("shoot change sheet", e && e.message); todo.push("TEG's new starter sheet couldn't be updated, so it still shows the old date."); }
  }

  // The team: the note on the booking (never shown to the client), Jack, and the bell.
  const was = clockOf(bk), reason = String((b && b.reason) || "").trim().slice(0, 1000);
  const what = moving ? `Moved${was ? ` from ${whenText(was)}` : ""} to ${whenText(to)}.` : `Cancelled.${was ? ` It was ${whenText(was)}.` : ""}`;
  await d.log({ booking_id: id, account_user_id: bk.account_user_id, client_email: bk.client_email, channel: "system", kind: "audit", is_automated: true, created_by: me, subject: moving ? "Shoot moved" : "Shoot cancelled",
    body: [what, reason && `Reason: ${reason}`, emailed ? "The client was emailed." : "The client wasn't emailed from here.", ...todo].filter(Boolean).join("\n") });
  const title = [bk.client_name, bk.service].filter(Boolean).join(", ") || "Shoot";
  if (d.jack && String(d.jack).toLowerCase() !== String(me).toLowerCase()) {
    try {
      const out = await d.sendEmail({ to: d.jack, subject: `${moving ? "Shoot moved" : "Shoot cancelled"}: ${title}.`,
        html: await d.wrapTeam(`<h1 style="${d.styles.H1}">${moving ? "A Shoot Has Moved." : "A Shoot Is Cancelled."}</h1><p style="${d.styles.P}"><strong>${esc(title)}</strong></p><p style="${d.styles.P}">${esc(what)}</p>${reason ? `<p style="${d.styles.P}">Reason: ${esc(reason).replace(/\n/g, "<br>")}</p>` : ""}${todo.length ? `<p style="${d.styles.P}">${todo.map(esc).join("<br>")}</p>` : ""}<p style="${d.styles.P}"><a href="${esc(d.site)}/admin/videography?booking=${id}" style="${d.styles.BTN}">Open the booking</a></p>`) });
      if (out && out.ok) done.push("Jack's been told by email."); else todo.push("The email to Jack didn't send, so let Jack know.");
    } catch (e) { todo.push("The email to Jack didn't send, so let Jack know."); }
  }
  await d.notify({ event: moving ? "booking_rescheduled" : "booking_cancelled", title: `${moving ? "Moved" : "Cancelled"}: ${title}`, body: what, href: `/admin/videography?booking=${id}`, lead: bk.smm_lead_id, key: moving ? `move:${id}:${to.date}T${to.start}:${Date.now()}` : `cancel:${id}` });
  return { ok: true, done, todo, booking: { stage: saved[0].stage, shoot_date: saved[0].shoot_date, ms_event_id: link === undefined ? bk.ms_event_id : link } };
}
