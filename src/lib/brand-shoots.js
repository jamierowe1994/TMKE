// Brand shoots: the hours and travel Jack records instead of an invoice
// (Danielle, 8 Dec 2026). Used by the Videography page and by the Worker, which
// emails them to Sam, so the page, the email and the report add up the same way.
//
// `h` is a videography_hours row: shooting_hours, editing_hours, other_hours
// [{ what, hours }], travel_cost_pence, submitted_at.
//
// Submitting the hours delivers the shoot and settles what it costs. Amends that
// come back after that are extra: their own row in the report, dated the day
// they're submitted, so they can fall in a later month (Danielle, 8 Dec 2026).
// They're kept in other_hours as { what: "Amends", hours, amends: true, sent_at };
// one with no sent_at went with the shoot's own hours. Read them with amendsList.
import { travelCost, tegBrandLabel } from "./videography-config.js";

const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const round2 = (n) => Math.round(n * 100) / 100;

const extraHours = (h) => (h && Array.isArray(h.other_hours) ? h.other_hours : []);
export const otherHours = (h) => extraHours(h).filter((o) => o && !o.amends);
export const amendsList = (h) => extraHours(h).filter((o) => o && o.amends).map((o) => ({ ...o, sent_at: o.sent_at || (h && h.submitted_at) || null }));
export const amendsTotal = (h) => round2(amendsList(h).reduce((t, o) => t + num(o.hours), 0));
// Where it was filmed: the address, or the place typed on the booking.
export const shootWhere = (b) => String((b && (b.property_address || b.location || b.postcode)) || "").trim().replace(/\s*\n\s*/g, ", ");
export const otherTotal = (h) => round2(otherHours(h).reduce((t, o) => t + num(o.hours), 0));
// The shoot itself, without any amends; then everything.
export const shootHours = (h) => round2(num(h && h.shooting_hours) + num(h && h.editing_hours) + otherTotal(h));
export const totalHours = (h) => round2(shootHours(h) + amendsTotal(h));
export const hoursText = (n) => `${round2(num(n))} hour${round2(num(n)) === 1 ? "" : "s"}`;

// What the travel comes to: the amount saved, or worked out from the distance.
// A studio shoot has none. null = still to work out.
export function shootTravel(b, h, settings) {
  if (h && h.travel_cost_pence != null) return h.travel_cost_pence;
  if (b && b.distance_miles != null && b.distance_miles !== "") return travelCost(Number(b.distance_miles), settings).pence;
  return /content|studio/i.test(`${(b && b.service_type) || ""} ${(b && b.service) || ""}`) ? 0 : null;
}

// What changed between two versions of a shoot's hours, for Sam's email and the
// report: [{ what, from, to, amends }], in the order they're shown. `amends` is
// the sent_at of the amends it's about.
const gbp = (p) => `£${(num(p) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export function hoursChanges(was, is) {
  const parts = (h) => {
    const m = new Map([["Shooting", { n: num(h.shooting_hours) }], ["Editing", { n: num(h.editing_hours) }]]);
    otherHours(h).forEach((o) => { const k = "other:" + o.what; m.set(k, { what: o.what, n: round2(((m.get(k) || {}).n || 0) + num(o.hours)) }); });
    amendsList(h).forEach((o) => m.set("amends:" + Date.parse(o.sent_at), { what: `Amends, ${new Date(o.sent_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" })}`, n: num(o.hours), amends: o.sent_at }));
    return m;
  };
  const a = parts(was), b = parts(is), out = [];
  new Set([...a.keys(), ...b.keys()]).forEach((k) => {
    const x = a.get(k), y = b.get(k), from = (x || {}).n || 0, to = (y || {}).n || 0, at = (y || x).amends;
    if (from !== to) out.push({ what: (y || x).what || k, from: hoursText(from), to: hoursText(to), ...(at ? { amends: at } : {}) });
  });
  if (num(was.travel_cost_pence) !== num(is.travel_cost_pence)) out.push({ what: "Full travel cost", from: gbp(was.travel_cost_pence), to: gbp(is.travel_cost_pence) });
  return out;
}
export const changeText = (c) => `${c.what} from ${c.from} to ${c.to}`;

// What's typed, cleaned for saving, with the first thing wrong with it (if any).
// Half a form can be saved; `full` is what it takes to send it to Sam.
export function cleanHours(input, full) {
  const bad = (v) => v !== "" && v != null && (!Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 999);
  const val = (v) => (v === "" || v == null ? null : round2(Number(v)));
  const sentAmends = extraHours(input).filter((o) => o && o.amends);
  const other = otherHours(input).slice(0, 20)
    .map((o) => ({ what: String((o && o.what) || "").trim().slice(0, 120), hours: o && o.hours }))
    .filter((o) => o.what || (o.hours !== "" && o.hours != null && Number(o.hours) !== 0));
  if (bad(input.shooting_hours) || bad(input.editing_hours) || sentAmends.some((o) => bad(o.hours)) || other.some((o) => bad(o.hours))) return { error: "Hours need to be a number, such as 1.5." };
  if (other.some((o) => !o.what)) return { error: "Say what the other hours were for." };
  if (other.some((o) => !Number(o.hours))) return { error: `Add the hours for ${other.find((o) => !Number(o.hours)).what}.` };
  const amends = sentAmends.filter((o) => Number(o.hours)).map((o) => ({ what: "Amends", hours: round2(Number(o.hours)), amends: true, ...(o.sent_at ? { sent_at: String(o.sent_at).slice(0, 40) } : {}) }));
  const row = { shooting_hours: val(input.shooting_hours), editing_hours: val(input.editing_hours), other_hours: [...amends, ...other.map((o) => ({ what: o.what, hours: round2(Number(o.hours)) }))] };
  if (full) {
    if (row.shooting_hours == null) return { error: "Add the hours spent shooting, or 0 if there were none." };
    if (row.editing_hours == null) return { error: "Add the hours spent editing, or 0 if there were none." };
    if (!shootHours(row)) return { error: "There are no hours to send yet." };
  }
  return { row };
}

// Sam's report: every brand shoot delivered in the period, by brand, then any
// amends submitted in it, each on its own row. `from` and `to` are UK dates, both
// included. A shoot still under way isn't in it: it goes in whole, once delivered.
const ukDay = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/London" });
export function hoursReport(rows, from, to) {
  const inIt = (iso) => !!iso && ukDay(iso) >= from && ukDay(iso) <= to;
  const list = rows.filter((r) => r.h && r.h.submitted_at).flatMap(({ b, h }) => {
    const base = { b, h, amend: false, brand: tegBrandLabel(b.teg_brand) || "No brand chosen", what: b.service || "Shoot", where: shootWhere(b), shot: String(b.shoot_date || "").slice(0, 10), updated: "", shooting: 0, editing: 0, amends: 0, other: 0, travel: 0 };
    // Each change sits under the row it's about.
    const ams = amendsList(h).map((o) => o.sent_at), log = Array.isArray(h.changes) ? h.changes : [];
    const changed = (mine) => log.map((c) => ({ at: ukDay(c.at), lines: (c.lines || []).filter(mine) })).filter((c) => c.lines.length);
    return [
      ...(inIt(h.submitted_at) ? [{ ...base, delivered: ukDay(h.submitted_at), updated: h.resent_at ? ukDay(h.resent_at) : "", shooting: num(h.shooting_hours), editing: num(h.editing_hours), other: otherTotal(h), total: shootHours(h), travel: num(h.travel_cost_pence), changed: changed((l) => !l.amends || !ams.includes(l.amends)) }] : []),
      ...amendsList(h).filter((o) => inIt(o.sent_at)).map((o) => ({ ...base, amend: true, what: `Amends: ${base.what}`, delivered: ukDay(o.sent_at), amends: num(o.hours), total: num(o.hours), changed: changed((l) => l.amends === o.sent_at) })),
    ];
  });
  const sum = (xs) => ["shooting", "editing", "amends", "other", "total", "travel"].reduce((o, k) => ({ ...o, [k]: round2(xs.reduce((t, x) => t + x[k], 0)) }), { shoots: xs.filter((x) => !x.amend).length });
  const names = [...new Set(list.map((x) => x.brand))].sort((a, c) => a.localeCompare(c));
  return {
    brands: names.map((name) => { const xs = list.filter((x) => x.brand === name).sort((a, c) => a.shot.localeCompare(c.shot)); return { name, rows: xs, sum: sum(xs) }; }),
    sum: sum(list), any: list.length > 0,
  };
}

const cell = (v) => { let t = String(v ?? ""); if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = "'" + t; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
export function hoursCsv(rep) {
  const money = (p) => (p / 100).toFixed(2);
  const out = [["Brand", "Who", "What", "Shoot date", "Where", "Shooting hours", "Editing hours", "Amends hours", "Other hours", "Other, what for", "Total hours", "Miles there and back", "Travel cost (£)", "Delivered", "Hours updated", "What changed"]];
  const why = (x) => x.changed.map((c) => `${c.at}: ${c.lines.map(changeText).join(", ")}`).join("; ");
  rep.brands.forEach((g) => {
    g.rows.forEach((x) => out.push(x.amend
      ? [g.name, x.b.client_name || "", x.what, x.shot, x.where, "", "", x.amends, "", "", x.total, "", "", x.delivered, x.changed.length ? x.changed[x.changed.length - 1].at : "", why(x)]
      : [g.name, x.b.client_name || "", x.what, x.shot, x.where, x.shooting, x.editing, "", x.other, otherHours(x.h).map((o) => `${o.what} ${o.hours}`).join("; "), x.total, x.b.distance_miles != null && x.b.distance_miles !== "" ? travelCost(Number(x.b.distance_miles)).miles : "", money(x.travel), x.delivered, x.updated, why(x)]));
    out.push([`${g.name} total`, "", "", "", "", g.sum.shooting, g.sum.editing, g.sum.amends, g.sum.other, "", g.sum.total, "", money(g.sum.travel), "", "", ""]);
  });
  out.push(["All brands", "", "", "", "", rep.sum.shooting, rep.sum.editing, rep.sum.amends, rep.sum.other, "", rep.sum.total, "", money(rep.sum.travel), "", "", ""]);
  return "﻿" + out.map((r) => r.map(cell).join(",")).join("\r\n");
}
