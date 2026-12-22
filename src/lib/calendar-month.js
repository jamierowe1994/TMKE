/* The Content Calendar's month, as members see it (Danielle, 27 Oct 2026).
 *
 * Reads a published month from content_months / content_month_posts
 * (supabase/content_calendar_months.sql, built in Admin > Design studio >
 * Content calendar). Who may see it is decided on the server, never here:
 * the Worker's /access/me says whether this member gets the calendar and
 * which edition is theirs, and the database only gives the month to those
 * it may (admins only for now). Everyone else finds nothing here, and the
 * hub looks as it always has.
 *
 * Before the SQL has run the tables don't exist; that is nothing too.
 */

const POST_COLS = "id, month_id, post_date, date_tied, occasion, title, post_type, pillar, captions, how_to_edit, reel_prompt, platforms, template_id, sort_order";
/* Route 2's How to edit and caption, for a design that goes two ways
   (Danielle, 9 Dec). Asked for with a fallback: until
   content_calendar_routes.sql has run the column isn't there, and asking for
   it would fail the whole read. */
async function selectPosts(build) {
  const r = await build(POST_COLS + ", route_words");
  return r.error ? build(POST_COLS) : r;
}

// Which edition to show: the member's own, from /access/me. Staff can pick
// another to test with; with no answer, The Property Experts.
/* Dual-brand agents (Danielle, 22 Dec 2026, for January's TPE and Prestige
   calendars): the brand switch above Chapter 01 picks one for this visit
   only. Every new visit opens on the brand they're registered under first,
   so the choice is kept in this tab (sessionStorage), never for good. It
   carries into the Studio opened from the calendar. */
const EDITION_ORDER = ["property", "prestige", "independent", "lettings"];
const EDITION_KEY = "tmke.cc.edition";
try { localStorage.removeItem(EDITION_KEY); } catch (_) {}   // the old for-good choice
// The brand each edition is for, as the brand switch and the Studio name it.
export const EDITION_BRAND = {
  property: "The Property Experts",
  prestige: "Prestige Property Experts",
  lettings: "The Letting Experts",
  independent: "Independent agents",
};
/* The brand of theirs an edition's designs open in: Lettings Scotland agents
   get The Letting Experts' calendar, under their own Scotland brand. */
export function brandForEdition(ed, brands) {
  const b = EDITION_BRAND[ed] || null;
  const have = Array.isArray(brands) ? brands : [];
  if (b && have.includes(b)) return b;
  if (ed === "lettings" && have.includes("The Letting Experts Scotland")) return "The Letting Experts Scotland";
  return b;
}
export const EDITION_LABEL = {
  property: "The Property Experts",
  prestige: "Prestige Property Experts",
  independent: "Independent agents",
  lettings: "The Lettings Experts",
};
let accessEdition = null;
export function preferredEdition() {
  try { const v = sessionStorage.getItem(EDITION_KEY); if (EDITION_ORDER.includes(v)) return v; } catch (_) {}
  return accessEdition || "property";
}

/* Inside a walkthrough's training window (Danielle, 23 Nov: "start on the
   sample month"). Nobody is signed in there, so the month never reached it and
   the Content Calendar course's Show me walkthroughs had nothing to show. The
   lesson page around the window is signed in: it reads the month the same way
   it would for itself and hands it over (tour.js __tmkeContent "cc-access",
   "cc-get"). Only the month, the same for every member of an edition, goes in;
   nothing of the member's own (their planned posts stay out, and the window
   saves nothing). Inside, the posts open in the training account's Brand Kit,
   so they read as Rimberio Homes'. */
function lessonPage() {
  try {
    const w = typeof window !== "undefined" ? window : null;
    if (!w || !w.__TMKE_TRAINING_WINDOW__ || w.parent === w) return null;
    return typeof w.parent.__tmkeContent === "function" ? w.parent : null;
  } catch (_) { return null; }
}

/* The training account (Alex Mercer of Rimberio Homes, /demo?go=1&brand=demo)
   has no member login: its pages see nobody signed in, and its saving goes
   through Danielle's admin-centre login (design-store.js account()). So did
   nothing here, and it had no December (Danielle, 23 Nov). It now reads the
   month with that admin login too, and is shown it the way a member of The
   Property Experts would see it: no staff flag, one edition. Null when this
   isn't the training account or the admin login isn't in this browser. */
const TRAINING_EDITION = "property";
let trainingTokenP = null;
async function trainingToken() {
  if (trainingTokenP) return trainingTokenP;
  trainingTokenP = (async () => {
    try {
      const { isTrainingDemo } = await import("./demo.js");
      if (!isTrainingDemo()) return null;
      const { account } = await import("./design-store.js");
      const a = await account();
      return a && a.training && !a.blocked && a.token ? a.token : null;
    } catch (_) { return null; }
  })();
  return trainingTokenP;
}
// Whose login asks the Worker: the member's, or the training account's.
async function workerToken(supabase) {
  const t = await trainingToken();
  if (t) return { token: t, training: true };
  const { data: { session } } = await supabase.auth.getSession();
  return session ? { token: session.access_token, training: false } : null;
}

/* What this member gets, from the Worker's /access/me (worked out on the
   server: their level, and which edition's month is theirs). Read once a
   page. Anything short of an answer is no access: a month never shows on a
   guess. */
let accessP = null;
export function memberAccess(supabase) {
  if (accessP) return accessP;
  accessP = (async () => {
    const lesson = lessonPage();
    if (lesson) {
      const a = await lesson.__tmkeContent("cc-access");
      if (a && EDITION_ORDER.includes(a.edition)) accessEdition = a.edition;
      return a && a.ok ? a : null;
    }
    const base = (import.meta.env.PUBLIC_R2_WORKER_URL || "").replace(/\/+$/, "");
    const who = await workerToken(supabase);
    if (!base || !who) return null;
    const res = await fetch(`${base}/access/me${who.training ? "" : asParam()}`, { headers: { Authorization: `Bearer ${who.token}` } });
    if (!res.ok) return null;
    let a = await res.json();
    if (!a || !a.ok) return null;
    // Content Calendar, not Plus: the training account never links an account
    // or posts anything (scheduling stays off wherever it is asked).
    if (who.training) a = { ...a, staff: false, test: false, level: "calendar", source: "training", scheduling: false, done_for_you: false, upgrade: null, edition: TRAINING_EDITION, editions: [TRAINING_EDITION] };
    if (EDITION_ORDER.includes(a.edition)) accessEdition = a.edition;
    return a;
  })().catch(() => null);
  return accessP;
}
// Ask again after something changed their plan (Your Account: cancelling,
// paying what was due), since memberAccess keeps its first answer.
export function refreshMemberAccess(supabase) {
  accessP = null;
  return memberAccess(supabase);
}
/* Staff can see the hub as a level (?as=free shows the blurred preview,
   ?as=calendar a subscriber's view). The Worker ignores it for members. */
function asParam() {
  try {
    const v = new URLSearchParams(location.search).get("as");
    return v && /^[a-z_]+$/.test(v) ? `?as=${v}` : "";
  } catch (_) { return ""; }
}

/* Members read the month through the Worker (Danielle, 11 Nov): the month
   tables and calendar designs are admin-only in the database, so a real
   agent's month comes from /calendar/*, where memberAccess decides and the
   service key reads. Null when the Worker can't be reached or says no. */
async function calendarGet(supabase, route, params) {
  const lesson = lessonPage();
  if (lesson) return (await lesson.__tmkeContent("cc-get", { route, params }).catch(() => null)) || null;
  const base = (import.meta.env.PUBLIC_R2_WORKER_URL || "").replace(/\/+$/, "");
  const who = await workerToken(supabase);
  if (!base || !who) return null;
  const q = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => { if (v != null && v !== "") q.set(k, v); });
  if (who.training) q.set("edition", TRAINING_EDITION);
  else {
    try {
      const as = new URLSearchParams(location.search).get("as");
      if (as && /^[a-z_]+$/.test(as)) q.set("as", as);
    } catch (_) {}
  }
  const res = await fetch(`${base}/calendar/${route}?${q}`, { headers: { Authorization: `Bearer ${who.token}` } }).catch(() => null);
  if (!res || !res.ok) return null;
  const out = await res.json().catch(() => null);
  if (out && out.ok && who.training && route === "month" && out.month) out.editions = [out.month.edition];
  return out && out.ok ? out : null;
}

/* For the lesson page around a training window (tour.js): the same read, with
   the lesson page's own login. Only the routes the month needs. */
const WINDOW_ROUTES = new Set(["month", "months", "templates", "template", "post"]);
export async function calendarGetForWindow(supabase, route, params) {
  if (!WINDOW_ROUTES.has(route)) return null;
  return calendarGet(supabase, route, params);
}

export function setPreferredEdition(v) {
  try { sessionStorage.setItem(EDITION_KEY, v); } catch (_) {}
}

// "2026-11-01" for the month a Date falls in.
export function monthKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

// "November's posts".
export function monthPostsName(monthStr) {
  const d = new Date(String(monthStr).slice(0, 10) + "T12:00:00");
  return d.toLocaleDateString("en-GB", { month: "long" }) + "’s posts";
}

// The templates' pictures and names, by id.
async function templatesById(supabase, ids) {
  const want = [...new Set(ids.filter(Boolean))];
  if (!want.length) return new Map();
  const { data } = await supabase.from("templates").select("id, name, thumb_url").in("id", want);
  return new Map((data || []).map((t) => [t.id, t]));
}

/* The published editions of one month, and the posts of the one to show.
   Returns null when there's nothing this person may see. */
export async function loadPublishedMonth(supabase, month, edition) {
  try {
    const access = await memberAccess(supabase);
    if (!access || !(access.calendar || access.preview)) return null;
    // Everyone through the Worker, staff included, so staff see what a member would.
    const w = await calendarGet(supabase, "month", { month: String(month).slice(0, 7), edition: edition || preferredEdition() });
    if (w) {
      if (!w.month) return null;
      return { month: w.month, editions: w.editions || [w.month.edition], posts: w.posts || [], preview: !!w.preview, waiting: w.waiting || null };
    }
    // The Worker unreachable: staff can still read the tables themselves; a
    // member can't, so they see nothing, as before.
    if (!access.staff || !access.calendar) return null;
    const { data: months, error } = await supabase.from("content_months")
      .select("id, month, edition, status, intro").eq("month", month).eq("status", "published");
    if (error || !months || !months.length) return null;
    const want = edition || preferredEdition();
    const m = months.find((x) => x.edition === want)
      || months.slice().sort((a, b) => EDITION_ORDER.indexOf(a.edition) - EDITION_ORDER.indexOf(b.edition))[0];
    const { data: posts, error: pErr } = await selectPosts((cols) => supabase.from("content_month_posts")
      .select(cols).eq("month_id", m.id)
      .order("post_date", { ascending: true }).order("sort_order", { ascending: true }));
    if (pErr) return null;
    const tpls = await templatesById(supabase, (posts || []).map((p) => p.template_id));
    return {
      month: m,
      editions: months.map((x) => x.edition).sort((a, b) => EDITION_ORDER.indexOf(a) - EDITION_ORDER.indexOf(b)),
      posts: (posts || []).map((p) => ({ ...p, template: tpls.get(p.template_id) || null })),
      preview: false,
    };
  } catch (_) { return null; }
}

/* The months to offer as packs in the Studio: this month and any published
   ahead of it, one edition each. With every, each of their brands' editions
   of a month (the Studio, for dual-brand agents, 22 Dec). */
export async function loadPublishedMonths(supabase, fromMonth, opts) {
  try {
    const access = await memberAccess(supabase);
    if (!access || !access.calendar) return [];
    const w = await calendarGet(supabase, "months", { from: String(fromMonth).slice(0, 7), edition: preferredEdition(), every: opts && opts.every ? "1" : null });
    if (w) return w.months || [];
    if (!access.staff) return [];
    const { data, error } = await supabase.from("content_months")
      .select("id, month, edition").eq("status", "published").gte("month", fromMonth)
      .order("month", { ascending: true });
    if (error || !data) return [];
    const want = preferredEdition();
    const byMonth = new Map();
    for (const m of data) {
      const have = byMonth.get(m.month);
      if (!have || (m.edition === want && have.edition !== want)) byMonth.set(m.month, m);
    }
    const out = [...byMonth.values()];
    // Each month's cover: its first post's picture.
    if (out.length) {
      const { data: posts } = await supabase.from("content_month_posts").select("month_id, template_id, post_date, sort_order")
        .in("month_id", out.map((m) => m.id)).not("template_id", "is", null)
        .order("post_date", { ascending: true }).order("sort_order", { ascending: true });
      const first = new Map();
      (posts || []).forEach((p) => { if (!first.has(p.month_id)) first.set(p.month_id, p.template_id); });
      const tpls = await templatesById(supabase, [...first.values()]);
      out.forEach((m) => { const t = tpls.get(first.get(m.id)); m.cover = (t && t.thumb_url) || null; });
    }
    return out;
  } catch (_) { return []; }
}

// One month's posts with their full templates, for the Studio pack.
export async function loadMonthTemplates(supabase, monthId) {
  try {
    const w = await calendarGet(supabase, "templates", { month_id: monthId });
    if (w) return { posts: w.posts || [], templates: w.templates || [] };
    const access = await memberAccess(supabase);
    if (!access || !access.staff) return { posts: [], templates: [] };
    const { data: posts, error } = await selectPosts((cols) => supabase.from("content_month_posts")
      .select(cols).eq("month_id", monthId)
      .order("post_date", { ascending: true }).order("sort_order", { ascending: true }));
    if (error || !posts) return { posts: [], templates: [] };
    const ids = [...new Set(posts.map((p) => p.template_id).filter(Boolean))];
    if (!ids.length) return { posts, templates: [] };
    const q = (cols) => supabase.from("templates").select(cols).in("id", ids);
    let { data: tpls, error: tErr } = await q("id, name, category, thumb_url, canvas, elements, pages, size_variants");
    if (tErr) ({ data: tpls } = await q("id, name, category, thumb_url, canvas, elements"));
    const byId = new Map((tpls || []).map((t) => [t.id, t]));
    // In the month's order, each template once.
    const templates = ids.map((id) => byId.get(id)).filter(Boolean);
    return { posts, templates };
  } catch (_) { return { posts: [], templates: [] }; }
}

/* One calendar design, whole, when it belongs to a month this member may
   open. Members can't read calendar designs from the templates table. */
export async function loadCalendarTemplate(supabase, id) {
  const w = await calendarGet(supabase, "template", { id });
  return (w && w.template) || null;
}

// One post, with its month, for ?ccpost= in the Studio.
export async function loadPost(supabase, id) {
  try {
    const access = await memberAccess(supabase);
    if (!access || !access.calendar) return null;
    const w = await calendarGet(supabase, "post", { id });
    if (w) return w.post || null;
    if (!access.staff) return null;
    const { data: p, error } = await selectPosts((cols) => supabase.from("content_month_posts").select(cols).eq("id", id).maybeSingle());
    if (error || !p) return null;
    const { data: m } = await supabase.from("content_months").select("id, month, edition, status").eq("id", p.month_id).maybeSingle();
    if (!m || m.status !== "published") return null;
    return { ...p, month: m };
  } catch (_) { return null; }
}

/* A post to show in a walkthrough (Course 1, 23 Nov): the editor opens
   ?ccpost=sample-reel (or -carousel, -single) as the first post of that kind
   in the month that's out, this month or, before the first one, next month.
   Any post with a design if there's none of that kind. Null when no month
   can be read. */
export async function samplePostId(supabase, type) {
  const now = new Date();
  for (let i = 0; i < 2; i++) {
    const m = await loadPublishedMonth(supabase, monthKey(new Date(now.getFullYear(), now.getMonth() + i, 1)), null);
    if (!m || m.preview || !m.posts.length) continue;
    const ok = m.posts.filter((p) => p.template_id);
    const p = ok.find((x) => !type || x.post_type === type) || ok[0];
    if (p) return p.id;
  }
  return null;
}

export const POST_TYPE_LABEL ={ single: "Single image", carousel: "Carousel", reel: "Reel" };

// "Monday 3 November".
export function fmtPostDate(ymd) {
  if (!ymd) return "";
  return new Date(ymd + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}
