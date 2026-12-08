// Brand shoots: the hours and travel Jack records instead of an invoice
// (Danielle, 8 Dec 2026). Used by the Videography page and by the Worker, which
// emails them to Sam, so the page, the email and the report add up the same way.
//
// `h` is a videography_hours row: shooting_hours, editing_hours, other_hours
// [{ what, hours }], travel_cost_pence, submitted_at.
// Amends (changes asked for after the content was sent) have their own box and
// column, and are kept in other_hours as { what: "Amends", hours, amends: true }.
// On the form they're `amends_hours`. Read them with amendsHours, never directly.
import { travelCost, tegBrandLabel } from "./videography-config.js";

const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const round2 = (n) => Math.round(n * 100) / 100;

const extraHours = (h) => (h && Array.isArray(h.other_hours) ? h.other_hours : []);
export const otherHours = (h) => extraHours(h).filter((o) => o && !o.amends);
// null = nothing put in.
export const amendsHours = (h) => (h && h.amends_hours !== undefined ? h.amends_hours : (extraHours(h).find((o) => o && o.amends) || {}).hours ?? null);
// Where it was filmed: the address, or the place typed on the booking.
export const shootWhere = (b) => String((b && (b.property_address || b.location || b.postcode)) || "").trim().replace(/\s*\n\s*/g, ", ");
export const otherTotal = (h) => round2(otherHours(h).reduce((t, o) => t + num(o.hours), 0));
export const totalHours = (h) => round2(num(h && h.shooting_hours) + num(h && h.editing_hours) + num(amendsHours(h)) + otherTotal(h));
export const hoursText = (n) => `${round2(num(n))} hour${round2(num(n)) === 1 ? "" : "s"}`;

// What the travel comes to: the amount saved, or worked out from the distance.
// A studio shoot has none. null = still to work out.
export function shootTravel(b, h, settings) {
  if (h && h.travel_cost_pence != null) return h.travel_cost_pence;
  if (b && b.distance_miles != null && b.distance_miles !== "") return travelCost(Number(b.distance_miles), settings).pence;
  return /content|studio/i.test(`${(b && b.service_type) || ""} ${(b && b.service) || ""}`) ? 0 : null;
}

// What's typed, cleaned for saving, with the first thing wrong with it (if any).
// Half a form can be saved; `full` is what it takes to send it to Sam.
export function cleanHours(input, full) {
  const bad = (v) => v !== "" && v != null && (!Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 999);
  const val = (v) => (v === "" || v == null ? null : round2(Number(v)));
  const amends = amendsHours(input);
  const other = otherHours(input).slice(0, 20)
    .map((o) => ({ what: String((o && o.what) || "").trim().slice(0, 120), hours: o && o.hours }))
    .filter((o) => o.what || (o.hours !== "" && o.hours != null && Number(o.hours) !== 0));
  if (bad(input.shooting_hours) || bad(input.editing_hours) || bad(amends) || other.some((o) => bad(o.hours))) return { error: "Hours need to be a number, such as 1.5." };
  if (other.some((o) => !o.what)) return { error: "Say what the other hours were for." };
  if (other.some((o) => !Number(o.hours))) return { error: `Add the hours for ${other.find((o) => !Number(o.hours)).what}.` };
  const row = { shooting_hours: val(input.shooting_hours), editing_hours: val(input.editing_hours), other_hours: [...(val(amends) ? [{ what: "Amends", hours: val(amends), amends: true }] : []), ...other.map((o) => ({ what: o.what, hours: round2(Number(o.hours)) }))] };
  if (full) {
    if (row.shooting_hours == null) return { error: "Add the hours spent shooting, or 0 if there were none." };
    if (row.editing_hours == null) return { error: "Add the hours spent editing, or 0 if there were none." };
    if (!totalHours(row)) return { error: "There are no hours to send yet." };
  }
  return { row };
}

// Sam's report: every brand shoot whose hours were sent in the period, by brand.
// `from` and `to` are UK dates, both included. Sending the hours is what moves a
// shoot to Delivered, so that day is its delivered date (Danielle, 8 Dec 2026).
const ukDay = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/London" });
export function hoursReport(rows, from, to) {
  const list = rows.filter((r) => r.h && r.h.submitted_at && ukDay(r.h.submitted_at) >= from && ukDay(r.h.submitted_at) <= to)
    .map(({ b, h }) => ({
      b, h, brand: tegBrandLabel(b.teg_brand) || "No brand chosen", where: shootWhere(b), delivered: ukDay(h.submitted_at), updated: h.resent_at ? ukDay(h.resent_at) : "", shot: String(b.shoot_date || "").slice(0, 10),
      shooting: num(h.shooting_hours), editing: num(h.editing_hours), amends: num(amendsHours(h)), other: otherTotal(h), total: totalHours(h), travel: num(h.travel_cost_pence),
    }));
  const sum = (xs) => ["shooting", "editing", "amends", "other", "total", "travel"].reduce((o, k) => ({ ...o, [k]: round2(xs.reduce((t, x) => t + x[k], 0)) }), { shoots: xs.length });
  const names = [...new Set(list.map((x) => x.brand))].sort((a, c) => a.localeCompare(c));
  return {
    brands: names.map((name) => { const xs = list.filter((x) => x.brand === name).sort((a, c) => a.shot.localeCompare(c.shot)); return { name, shoots: xs, sum: sum(xs) }; }),
    sum: sum(list),
  };
}

const cell = (v) => { let t = String(v ?? ""); if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = "'" + t; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
export function hoursCsv(rep) {
  const money = (p) => (p / 100).toFixed(2);
  const out = [["Brand", "Who", "What", "Shoot date", "Where", "Shooting hours", "Editing hours", "Amends hours", "Other hours", "Other, what for", "Total hours", "Miles there and back", "Travel cost (£)", "Delivered", "Hours updated"]];
  rep.brands.forEach((g) => {
    g.shoots.forEach((x) => out.push([g.name, x.b.client_name || "", x.b.service || "", x.shot, x.where, x.shooting, x.editing, x.amends, x.other, otherHours(x.h).map((o) => `${o.what} ${o.hours}`).join("; "), x.total, x.b.distance_miles != null && x.b.distance_miles !== "" ? travelCost(Number(x.b.distance_miles)).miles : "", money(x.travel), x.delivered, x.updated]));
    out.push([`${g.name} total`, "", "", "", "", g.sum.shooting, g.sum.editing, g.sum.amends, g.sum.other, "", g.sum.total, "", money(g.sum.travel), "", ""]);
  });
  out.push(["All brands", "", "", "", "", rep.sum.shooting, rep.sum.editing, rep.sum.amends, rep.sum.other, "", rep.sum.total, "", money(rep.sum.travel), "", ""]);
  return "﻿" + out.map((r) => r.map(cell).join(",")).join("\r\n");
}
