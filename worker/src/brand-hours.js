// A brand shoot's hours, sent to Sam (Danielle, 8 Dec 2026).
//
//   POST /videography/hours-submit   admins:
//     { booking_id, shooting_hours, editing_hours, other_hours: [{ what, hours }], seen, travel_cost_pence }
//       (seen: the updated_at of the hours on screen, when they've been sent before;
//       travel_cost_pence: the corrected cost, if that's changed since)
//     { booking_id, amends: hours }    amends made after it was delivered
//
// A brand shoot isn't invoiced, so this is how it ends: once the content has
// gone, Jack submits the hours. They're saved, emailed to Sam with the travel,
// and the shoot moves to Delivered: that's what it costs. It doesn't wait for
// amends, or a December shoot could miss December. Any that come back are sent
// separately and get their own row in the report, dated the day they're sent.
// Hours sent again go as a correction and keep the date they were first sent. Sam's
// email says what each figure was and is, and what's still to charge if the brand
// has already had the first ones.
//
// The email goes before the shoot closes: if Sam can't be told, it stays open.
// Everything it needs from the Worker is handed in as `d`, so it can be tested
// without a database or an email.
import { isBrandShoot, travelCharge, tegBrandLabel } from "../../src/lib/videography-config.js";
import { cleanHours, otherHours, amendsList, shootWhere, hoursChanges, changeText, totalHours, hoursText, shootTravel } from "../../src/lib/brand-shoots.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esc = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const gbp = (p) => `£${((p || 0) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const niceDate = (iso) => (iso ? new Date(`${String(iso).slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "No date");
const ukDate = (t) => niceDate(new Date(t).toLocaleDateString("en-CA", { timeZone: "Europe/London" }));
const shortDate = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" });

// [label, value] for everything Sam needs, in the order the email shows it.
export function hoursLines(bk, h, settings) {
  const miles = bk.distance_miles != null && bk.distance_miles !== "" ? travelCharge(Number(bk.distance_miles), settings).returnMiles : null;
  return [
    ["Brand", tegBrandLabel(bk.teg_brand)],
    ["Who", bk.client_name || ""],
    ["What", bk.service || "Shoot"],
    ["Shoot date", niceDate(bk.shoot_date)],
    ["Where", shootWhere(bk) || "Not on the booking"],
    ["Shooting", hoursText(h.shooting_hours)],
    ["Editing", hoursText(h.editing_hours)],
    ...otherHours(h).map((o) => [o.what, hoursText(o.hours)]),
    ...amendsList(h).map((o) => [`Amends${o.sent_at ? `, ${shortDate(o.sent_at)}` : ""}`, hoursText(o.hours)]),
    ["Total hours", hoursText(totalHours(h))],
    ["Full travel cost", h.travel_cost_pence ? `${gbp(h.travel_cost_pence)}${miles ? ` (${Math.round(miles)} miles there and back)` : ""}` : "None"],
    ["Delivered", ukDate(h.submitted_at || Date.now())],
  ];
}

const rowsHtml = (S, lines) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 20px">${lines.map(([k, v]) => `<tr><td style="${S.P};margin:0;padding:8px 12px 8px 0;border-top:1px solid #eae5e1;width:42%;vertical-align:top">${esc(k)}</td><td style="${S.P};margin:0;padding:8px 0;border-top:1px solid #eae5e1;vertical-align:top">${esc(v)}</td></tr>`).join("")}</table>`;

// A correction: what each figure was and is, then what that means if the brand
// has already been charged.
function changedHtml(S, changes, before, after, brand) {
  const hrs = Math.round((totalHours(after) - totalHours(before)) * 100) / 100, pence = (after.travel_cost_pence || 0) - (before.travel_cost_pence || 0);
  const both = (h, p) => [h && hoursText(h), p && `${gbp(p)} of travel`].filter(Boolean).join(" and ");
  const more = both(Math.max(hrs, 0), Math.max(pence, 0)), less = both(Math.max(-hrs, 0), Math.max(-pence, 0));
  const then = [more && `the extra ${more} will still need to be charged`, less && `${less} will need to come off`].filter(Boolean).join(", and ");
  const rows = changes.map((c) => [c.what, `Changed from ${c.from} to ${c.to}`]);
  if (hrs) rows.push(["Total hours", `Changed from ${hoursText(totalHours(before))} to ${hoursText(totalHours(after))}`]);
  return `<p style="${S.P}"><strong>What's changed</strong></p>${rowsHtml(S, rows)}<p style="${S.P}"><strong>${then ? `If you've already sent this shoot's hours to ${esc(brand)}, ${then}.` : "The totals are the same, so there's nothing more to charge."}</strong> If you haven't sent them yet, use the report as normal. It has the new figures.</p><p style="${S.P}"><strong>The shoot in full</strong></p>`;
}

function hoursMail(d, id, heading, intro, lines, extra = "") {
  const S = d.styles;
  return `<h1 style="${S.H1}">${heading}</h1><p style="${S.P}">Hi Sam,</p><p style="${S.P}">${intro}</p>${extra}${rowsHtml(S, lines)}<p style="${S.P}"><a href="${d.site}/admin/videography?booking=${id}" style="color:#371e28">Open the shoot</a>, or see every brand's hours and travel in <a href="${d.site}/admin/videography?panel=hours" style="color:#371e28">Brand shoot hours</a>.</p>`;
}

// Amends after delivery: on top of the shoot's hours, which don't change.
async function submitAmends(d, me, bk, typed) {
  const n = Math.round(Number(typed) * 100) / 100;
  if (!Number.isFinite(n) || n <= 0 || n > 999) return { code: 400, error: "Add the hours the amends took, such as 1.5." };
  const was = await d.sbGet("videography_hours", `booking_id=eq.${bk.id}&select=*`);
  if (!was) return { code: 502, error: "Couldn't read the hours. Try again." };
  const before = was[0];
  if (!before || !before.submitted_at) return { code: 409, error: "Submit the shoot's own hours first, then the amends." };
  const now = new Date().toISOString(), had = Array.isArray(before.other_hours) ? before.other_hours : [];
  const save = (other_hours) => d.upsert("videography_hours", "booking_id", { booking_id: bk.id, other_hours, updated_at: now, updated_by: me });
  const saved = await save([...had, { what: "Amends", hours: n, amends: true, sent_at: now }]);
  if (!saved) return { code: 502, error: "The amends didn't save, so nothing has been sent. Try again." };
  const brand = tegBrandLabel(bk.teg_brand);
  let out;
  try {
    out = await d.sendEmail({
      to: d.to, subject: `Amends for ${brand}: ${[bk.client_name, bk.service].filter(Boolean).join(", ") || "Shoot"}.`,
      html: await d.wrapTeam(hoursMail(d, bk.id, "Brand Shoot Amends.", `Amends have been made to this brand shoot since it was delivered. These hours are extra to charge to ${esc(brand)}, and they have their own row in the report.`, [
        ["Brand", brand], ["Who", bk.client_name || ""], ["What", bk.service || "Shoot"], ["Shoot date", niceDate(bk.shoot_date)], ["Where", shootWhere(bk) || "Not on the booking"],
        ["Delivered", ukDate(before.submitted_at)], ["Amends", hoursText(n)], ["Amends submitted", ukDate(now)],
      ])),
    });
  } catch (e) { out = { ok: false, error: e && e.message }; }
  if (!out || !out.ok) {
    console.error("amends email", out && out.error);
    // Taken back off, so trying again can't count them twice.
    const back = await save(had);
    return { code: 502, error: back ? "The email to Sam didn't send, so the amends haven't been recorded. Try again." : "The email to Sam didn't send, but the amends are in the report. Let Sam know, and don't submit them again." };
  }
  await d.log({ booking_id: bk.id, account_user_id: bk.account_user_id, client_email: bk.client_email, channel: "system", kind: "audit", is_automated: true, created_by: me, subject: "Amends sent to Sam", body: `Amends: ${hoursText(n)}` });
  return { ok: true, hours: saved, stage: bk.stage };
}

export async function submitHours(d, me, b) {
  const id = String((b && b.booking_id) || "");
  if (!UUID.test(id)) return { code: 400, error: "Which shoot?" };
  const rows = await d.sbGet("videography_bookings", `id=eq.${id}&select=*`);
  if (!rows) return { code: 502, error: "Couldn't read the booking. Try again." };
  const bk = rows[0];
  if (!bk) return { code: 404, error: "That booking isn't there any more." };
  if (!isBrandShoot(bk)) return { code: 409, error: "This isn't a brand shoot any more. Reload the page." };
  if (!bk.teg_brand) return { code: 409, error: "Choose which brand the shoot is for first, in Booking." };
  if (!["sent", "delivered"].includes(bk.stage)) return { code: 409, error: "The content hasn't been sent yet, so the hours can't be submitted." };
  if (b.amends != null) return submitAmends(d, me, bk, b.amends);
  const c = cleanHours(b, true);
  if (c.error) return { code: 400, error: c.error };

  const was = await d.sbGet("videography_hours", `booking_id=eq.${id}&select=*`);
  if (!was) return { code: 502, error: "Couldn't read the hours. Try again." };
  const before = was[0] || {}, again = !!before.submitted_at;
  // A page opened before the last change would put the old hours, or amends, back.
  if (again && b.seen !== before.updated_at) return { code: 409, error: "These hours have changed since you opened the page. Reload it, then try again." };
  const settings = ((await d.sbGet("videography_settings", "id=eq.1&select=*")) || [])[0] || undefined;
  const typed = b.travel_cost_pence, travel = again && Number.isInteger(typed) && typed >= 0 && typed < 1e7 ? typed : shootTravel(bk, before, settings);
  if (travel == null) return { code: 409, error: "Work out the travel first. If there wasn't any, put 0." };

  const changes = again ? hoursChanges(before, { ...before, ...c.row, travel_cost_pence: travel }) : [];
  if (again && !changes.length) return { code: 409, error: "Nothing has changed since these were sent to Sam." };

  // Saved first, so nothing typed is lost if the email doesn't go.
  const now = new Date().toISOString();
  const row = { booking_id: id, ...c.row, travel_cost_pence: travel, updated_at: now, updated_by: me };
  const saved = await d.upsert("videography_hours", "booking_id", row);
  if (!saved) return { code: 502, error: "The hours didn't save, so nothing has been sent. Try again." };

  const lines = hoursLines(bk, saved, settings);
  const title = [bk.client_name, bk.service].filter(Boolean).join(", ") || "Shoot";
  let out;
  try {
    out = await d.sendEmail({
      to: d.to, subject: `${again ? "Changed hours" : "Hours"} for ${tegBrandLabel(bk.teg_brand)}: ${title}.`,
      html: await d.wrapTeam(hoursMail(d, id, again ? "Brand Shoot Hours Changed." : "Brand Shoot Hours.", again
        ? `This shoot was delivered on ${shortDate(before.submitted_at)}, and the figures you were sent have since been corrected.`
        : `This brand shoot has been delivered. Here are the hours and the full travel cost to charge to ${esc(tegBrandLabel(bk.teg_brand))}. If any amends come back, they'll be sent to you separately.`, lines, again ? changedHtml(d.styles, changes, before, saved, tegBrandLabel(bk.teg_brand)) : "")),
    });
  } catch (e) { out = { ok: false, error: e && e.message }; }
  if (!out || !out.ok) {
    console.error("hours email", out && out.error);
    if (!again) return { code: 502, error: "The hours are saved, but the email to Sam didn't send, so the shoot hasn't closed. Try again." };
    // Put back, so the report never has a change Sam wasn't told about, and trying
    // again still knows what it changed from.
    const { shooting_hours, editing_hours, other_hours, travel_cost_pence, updated_at, updated_by } = before;
    const back = await d.upsert("videography_hours", "booking_id", { booking_id: id, shooting_hours, editing_hours, other_hours, travel_cost_pence, updated_at, updated_by });
    return { code: 502, error: back ? "The email to Sam didn't send, so nothing has changed in the report. Try again." : `The report has changed, but the email to Sam didn't send. Tell Sam: ${changes.map(changeText).join(", ")}.` };
  }

  // `changes` is there once brand_shoot_changes.sql has run.
  const stamp = again ? { resent_at: now, ...(Array.isArray(before.changes) ? { changes: [...before.changes, { at: now, by: me, lines: changes }] } : {}) } : { submitted_at: now, submitted_by: me };
  const done = await d.upsert("videography_hours", "booking_id", { booking_id: id, ...stamp });
  if (!done) return { code: 502, error: "Sam has been emailed, but the shoot couldn't be marked as sent. Let Danielle know before trying again." };
  const closed = bk.stage === "delivered" ? [bk] : await d.sbPatchReturn("videography_bookings", `id=eq.${id}&stage=eq.sent`, { stage: "delivered" });
  await d.log({ booking_id: id, account_user_id: bk.account_user_id, client_email: bk.client_email, channel: "system", kind: "audit", is_automated: true, created_by: me,
    subject: again ? "Changed hours sent to Sam" : "Hours sent to Sam", body: again ? changes.map(changeText).join("\n") : lines.slice(5).map(([k, v]) => `${k}: ${v}`).join("\n") });
  return { ok: true, hours: done, stage: closed && closed.length ? "delivered" : bk.stage };
}
