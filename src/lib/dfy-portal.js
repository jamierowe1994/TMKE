/* A Done For You subscriber's portal (Danielle, 14 Dec 2026): the rules the
   Worker, the admin page and the member's page all go by, in one place.

   WHEN A POST SHOWS. Angel may make a whole month's posts in its first days.
   A subscriber who saw all ten at once would think nothing was being done
   for them for the rest of the month, so their posts come out a week at a
   time: each week's posts (Monday to Sunday) appear on the Friday before.
   The 1st a Wednesday: its post, and the 3rd's, show from the Friday before
   the 1st; the week of the 6th shows from Friday the 3rd. A post only ever
   shows once it has been scheduled (scheduled_at on the post), whether the
   hub scheduled it or the team marked it as scheduled by hand after doing it
   in SocialPilot or Meta.

   WHEN THEY PAY (docs/content-calendar-build.md, 11 and 12 Nov). The first
   payment is taken when they sign up. After that Done For You is paid in
   advance: on the 21st for the month that follows. Cancelling by the 20th
   means the next payment is never taken; after the 20th the month ahead is
   paid for and delivered, then it ends. */

export const DFY_PAY_DAY = 21;
export const DFY_CANCEL_BY = 20;

const pad = (n) => String(n).padStart(2, "0");
const utc = (ymd) => { const [y, m, d] = String(ymd).slice(0, 10).split("-").map(Number); return new Date(Date.UTC(y, m - 1, d || 1)); };
const ymdOf = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

// The UK date, and the time of day, of a moment.
export function londonYmd(at) {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at ? new Date(at) : new Date());
  const v = (t) => p.find((x) => x.type === t).value;
  return `${v("year")}-${v("month")}-${v("day")}`;
}
export function londonTime(at) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(at));
}

// A UK day and time of day ("2027-01-06", "09:00") as the moment it is, whatever
// the clocks are doing that week.
export function londonIso(ymd, hm) {
  const [y, m, d] = String(ymd).split("-").map(Number), [h, mi] = String(hm || "09:00").split(":").map(Number);
  const want = Date.UTC(y, m - 1, d, h, mi || 0);
  let at = want;
  for (let i = 0; i < 2; i++) {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(at));
    const v = (t) => Number(p.find((x) => x.type === t).value);
    at -= Date.UTC(v("year"), v("month") - 1, v("day"), v("hour") % 24, v("minute")) - want;
  }
  return new Date(at).toISOString();
}

export const monthKey = (ymd) => String(ymd).slice(0, 7);
export function addMonths(key, n) {
  const [y, m] = String(key).split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}
export const monthLabel = (key, withYear) => utc(key + "-01").toLocaleDateString("en-GB", { month: "long", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" });
export const dayLabel = (ymd, long) => utc(ymd).toLocaleDateString("en-GB", { weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", timeZone: "UTC" });

// The day a post goes out, in UK time: when it is scheduled for, else its date in the month.
export const postDay = (p) => (p && p.scheduled_at ? londonYmd(p.scheduled_at) : (p && p.post_date) || null);

/* The Friday a day's posts come out: the Friday before the Monday of its week. */
export function releaseDay(ymd) {
  const d = utc(ymd);
  const sinceMonday = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - sinceMonday - 3);
  return ymdOf(d);
}
// Scheduled, and its Friday has come.
export function isReleased(p, today) {
  const day = postDay(p);
  return !!(p && p.scheduled_at && day && releaseDay(day) <= (today || londonYmd()));
}

/* A test client (the name ends "(test)", as Alex Mercer's does) sees a post the
   moment it's scheduled, with no wait for the Friday, so the team can check
   how it looks to a client (Danielle, 14 Dec). Everyone else: isReleased. */
export const isTestClient = (c) => /\(test\)\s*$/i.test(String((c && c.name) || ""));
export const isShown = (p, c, today) => (isTestClient(c) ? !!(p && p.scheduled_at && postDay(p)) : isReleased(p, today));

/* INSTAGRAM AND FACEBOOK (Danielle, 20 Dec 2026). From January 2027 a month is
   two sets of posts, because carousels don't work as well on Facebook
   (supabase/dfy_platforms.sql). A Facebook post either uses the Instagram one
   as it is (same_as_instagram) or has its own version. Before then each post
   is for both. */
export const DFY_SPLIT_FROM = "2027-01";
export const isFacebook = (p) => !!p && p.platform === "facebook";

/* What the client is shown: the same post going out on both at the same time is
   one post, not two. Each comes back with `on`, where it goes out: ["instagram",
   "facebook"], ["facebook"], ["instagram"], or [] for a month before the split.
   A Facebook post that uses the Instagram one but has its own time or day, or
   that has its own version, stays a post of its own. */
export function foldPlatforms(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const at = (p) => (p.scheduled_at ? new Date(p.scheduled_at).getTime() : null);
  const pairOf = (f) => (isFacebook(f) && f.same_as_instagram && f.source_post_id
    ? list.find((p) => !isFacebook(p) && p.client_id === f.client_id && p.source_post_id === f.source_post_id
        && (f.scheduled_at ? at(p) === at(f) : postDay(p) === postDay(f))) : null);
  const into = new Map();
  for (const f of list) { const p = pairOf(f); if (p) into.set(f, p); }
  return list.filter((p) => !into.has(p)).map((p) => ({ ...p,
    on: isFacebook(p) ? ["facebook"] : p.platform !== "instagram" ? []
      : ["instagram", ...([...into].some(([f, x]) => x === p && f.scheduled_at) ? ["facebook"] : [])] }));
}
// A carousel cut down to one picture for Facebook is a single post there.
export const typeOn = (p, type, slides) => (isFacebook(p) && type === "carousel" && slides === 1 ? "single" : type);

/* The months a subscriber sees, as tabs (Danielle, 14 Dec): only months they
   have paid for. Last month if it was theirs, this month if it is, and next
   month once its payment has gone through. Someone who joins in December for
   January sees January alone, with no December. With nothing in that window,
   the first paid month still to come. */
export function dfyMonthsShown(months, today) {
  const t = today || londonYmd(), now = monthKey(t);
  const paid = [...new Set((Array.isArray(months) ? months : []).filter((k) => /^\d{4}-\d{2}$/.test(k)))].sort();
  const win = [addMonths(now, -1), now, addMonths(now, 1)].filter((k) => paid.includes(k));
  if (win.length) return win;
  const ahead = paid.find((k) => k > now);
  return ahead ? [ahead] : [];
}

/* What they have paid for and what comes next.
     months  the months paid for, "2027-01" (dfy_clients.months)
     sub     their subscription row, if any: { status, cancel_at_period_end }
     today   the UK date
   Returns the paid months worth showing (from last month on; a month that
   has started unpaid is never listed, because they simply don't have it),
   the next payment with the month it's for and the last day to cancel
   before it, or the month it ends after. */
export function dfyBilling({ months, sub, today }) {
  const t = today || londonYmd();
  const paid = [...new Set((Array.isArray(months) ? months : []).filter((k) => /^\d{4}-\d{2}$/.test(k)))].sort();
  const now = monthKey(t), next = addMonths(now, 1);
  const out = {
    paid: paid.filter((k) => k >= addMonths(now, -1)),
    last_paid: paid[paid.length - 1] || null,
    status: !sub ? "none" : sub.status === "past_due" ? "past_due" : (sub.status === "cancelling" || sub.cancel_at_period_end) ? "cancelling" : "active",
    next_payment: null, cancel_by: null, ends_after: null,
  };
  if (out.status === "cancelling") { out.ends_after = out.last_paid; return out; }
  if (out.status === "none") return out;
  // The first month not yet paid for, and the 21st before it.
  const m = out.last_paid && out.last_paid >= now ? addMonths(out.last_paid, 1) : next;
  const before = addMonths(m, -1);
  out.next_payment = { date: `${before}-${pad(DFY_PAY_DAY)}`, for: m, due: `${before}-${pad(DFY_PAY_DAY)}` < t };
  out.cancel_by = { date: `${before}-${pad(DFY_CANCEL_BY)}`, for: m, passed: `${before}-${pad(DFY_CANCEL_BY)}` < t };
  return out;
}
