/* Content Calendar subscription: the months and their posts (Danielle, 27 Oct 2026).
 *
 * Tables: content_months and content_month_posts (supabase/content_calendar_months.sql).
 * Built in Admin › Design studio › Content calendar; read by the member Content
 * Calendar once a month is published. The build is split between the chats in
 * docs/content-calendar-build.md.
 */

// Lettings write their own month. Property, Prestige and independent agents
// share the copy but each has its own designs, so each is its own month.
export const EDITIONS = [
  { key: "property", label: "The Property Experts" },
  { key: "prestige", label: "Prestige Property Experts" },
  { key: "independent", label: "Independent agents" },
  { key: "lettings", label: "The Lettings Experts" },
];
// The brand kit a design opens in, from the month it belongs to (Dani, 9 Nov).
// Independent agents have no brand of their own, so nothing is set for them.
export const EDITION_BRAND = { property: "The Property Experts", prestige: "Prestige Property Experts", lettings: "The Letting Experts" };

export const editionLabel = (k) => (EDITIONS.find((e) => e.key === k) || {}).label || k;

export const POST_TYPES = [
  { key: "single", label: "Single image" },
  { key: "carousel", label: "Carousel" },
  { key: "reel", label: "Reel" },
];

export const PLATFORMS = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "tiktok", label: "TikTok" },
];

export const PILLARS = ["Seasonal", "Lifestyle", "Property", "Educational", "Community", "Service", "Personal"];

export const MAX_CAPTIONS = 3;

// Curly tags fill in from the brand kit: the editor's own menu (TAG_MENU in
// public/scripts/editor.js), so a caption and a design use the same words.
// Square brackets are for the agent to type, and they're warned if any are left.
export const CAPTION_TAGS = ["company name", "area", "website", "agent name", "agent first name", "agent surname", "telephone", "email"];
export const CAPTION_FILL_INS = ["[price]", "[street]", "[school name]"];

// Ids of the templates drawn for the Content Calendar, so the Templates tab and
// the pack picker can leave them out. Empty until the SQL has run.
export async function calendarTemplateIds(supabase) {
  try {
    // Any collection: calendar designs and Done For You clients' copies (30 Nov) both stay off the Templates tab and packs.
    const { data, error } = await supabase.from("templates").select("id").not("collection", "is", null);
    if (error) return new Set();
    return new Set((data || []).map((t) => t.id));
  } catch (_) { return new Set(); }
}

// "2026-11-01" for any day in that month.
export function monthStart(d) {
  const x = d instanceof Date ? d : new Date(d + (String(d).length <= 10 ? "T12:00:00" : ""));
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-01`;
}

// The days of the week a month's posts go out on (Danielle, 1 Dec 2026: some
// calendars are three a week, Monday, Wednesday and Friday). Kept on the month
// as content_months.post_days, 0 = Sunday to 6 = Saturday; a month without
// it is Monday to Friday, as every month was before.
export const WEEK = [
  { n: 1, short: "Mon", long: "Monday" }, { n: 2, short: "Tue", long: "Tuesday" },
  { n: 3, short: "Wed", long: "Wednesday" }, { n: 4, short: "Thu", long: "Thursday" },
  { n: 5, short: "Fri", long: "Friday" }, { n: 6, short: "Sat", long: "Saturday" },
  { n: 0, short: "Sun", long: "Sunday" },
];
export const WEEKDAYS = [1, 2, 3, 4, 5];
export function postDaysOf(month) {
  const d = month && Array.isArray(month.post_days) ? month.post_days.filter((n) => Number.isInteger(n) && n >= 0 && n <= 6) : [];
  return d.length ? d : WEEKDAYS;
}

// Every date in the month of `start` ("YYYY-MM-01") that falls on one of
// `days` (0 = Sunday to 6 = Saturday), Monday to Friday if none are given.
export function postingDatesOf(start, days) {
  const want = new Set(Array.isArray(days) && days.length ? days : WEEKDAYS);
  const [y, m] = start.split("-").map(Number);
  const out = [];
  for (let d = 1; d <= 31; d++) {
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCMonth() !== m - 1) break;
    if (want.has(dt.getUTCDay())) out.push(dt.toISOString().slice(0, 10));
  }
  return out;
}

// Every Monday to Friday in the month of `start` ("YYYY-MM-01").
export function weekdaysOf(start) {
  return postingDatesOf(start, WEEKDAYS);
}

export const MONTHS_MISSING = /content_months|content_month_posts|relation .* does not exist|schema cache/i;

/* How many of a month's posts are picked for Done For You at Final checks:
   10 to 15, and 8 to 10 for Lettings (Danielle, 8 Dec 2026). */
export const dfyRange = (edition) => edition === "lettings" ? { min: 8, max: 10 } : { min: 10, max: 15 };
