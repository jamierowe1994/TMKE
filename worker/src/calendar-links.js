/* Linked Outlook calendars (Danielle, 16 Dec 2026).
   Someone on the team links their own calendar in Settings > Your profile by
   signing in with Microsoft. Two things use a linked calendar:
   - videography (CAL_VIDEOGRAPHY, Jack): checked as well as JACK_UPN before a
     time is offered. Bookings still go in JACK_UPN.
   - social (CAL_SOCIAL, Abigail): checked as well as hello@, and social media
     calls are booked straight into it, with the Teams link.
   Anyone else's is linked but nothing reads it yet.

   The sign-in uses the app My Marketing Hub links calendars with (CAL_MS_CLIENT_ID,
   secret CAL_MS_CLIENT_SECRET): it's the one Ian approved for The Marketing
   Experts' Microsoft account. Microsoft sends people back to
   SITE_URL/admin/calendar-link, which hands over to Settings.

   Only busy times are ever asked for, never what an appointment is. The sign-in
   is kept encrypted in admin_calendars (supabase/admin_calendars.sql), which only
   the Worker can read. A linked calendar that can't be read never stops a
   booking: the TMKE calendars are still checked, and the person is told to link
   it again. */

const GRAPH = "https://graph.microsoft.com/v1.0";
const LOGIN = "https://login.microsoftonline.com/organizations/oauth2/v2.0";
const SCOPES = "offline_access Calendars.ReadWrite User.Read";
const USES = { videography: "CAL_VIDEOGRAPHY", social: "CAL_SOCIAL" };
const ROWS_FOR = 60000;

let rowsCache = null;            // { at, rows }
const tokens = new Map();        // user_id -> { token, exp }
let problemTold = async () => {};
export const onCalendarProblem = (fn) => { problemTold = fn; };
export const forgetCalendars = () => { rowsCache = null; tokens.clear(); };

export const calendarConfigured = (env) => !!(env.CAL_MS_CLIENT_ID && env.CAL_MS_CLIENT_SECRET && env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE);
const redirectUri = (env) => `${(env.SITE_URL || "https://tmke.co.uk").replace(/\/+$/, "")}/admin/calendar-link`;
const low = (v) => String(v || "").trim().toLowerCase();

// ---- The table --------------------------------------------------------------
async function db(env, method, qs, body, prefer = "return=minimal") {
  return fetch(`${env.SUPABASE_URL}/rest/v1/admin_calendars${qs}`, {
    method,
    headers: { apikey: env.SUPABASE_SERVICE_ROLE, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE}`, "Content-Type": "application/json", Prefer: prefer },
    body: body ? JSON.stringify(body) : undefined,
  });
}
export async function calendarRows(env) {
  if (!calendarConfigured(env)) return [];
  if (rowsCache && Date.now() - rowsCache.at < ROWS_FOR) return rowsCache.rows;
  let rows = [];
  try { const r = await db(env, "GET", "?select=*"); if (r.ok) rows = await r.json(); } catch (_) {}
  rowsCache = { at: Date.now(), rows: Array.isArray(rows) ? rows : [] };
  return rowsCache.rows;
}

// ---- Keeping the sign-in safe ----------------------------------------------
async function aesKey(env) {
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`calendar-links:${env.SUPABASE_SERVICE_ROLE}`));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function seal(env, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const out = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(env), new TextEncoder().encode(text));
  return `${b64(iv)}.${b64(out)}`;
}
export async function unseal(env, sealed) {
  const [iv, data] = String(sealed || "").split(".");
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await aesKey(env), unb64(data)));
}

// The state Microsoft hands back: good for 15 minutes, for the person who started.
async function stateMac(env, uid, exp) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.SUPABASE_SERVICE_ROLE), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`calendar-link-state:${uid}:${exp}`));
  return b64(mac).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function stateOk(env, uid, state) {
  const [exp, mac] = String(state || "").split(".");
  return !!mac && Number(exp) > Date.now() && mac === (await stateMac(env, uid, exp));
}

// ---- Linking ----------------------------------------------------------------
export async function linkStart(env, user) {
  const exp = Date.now() + 15 * 60000;
  const q = new URLSearchParams({
    client_id: env.CAL_MS_CLIENT_ID, response_type: "code", redirect_uri: redirectUri(env), response_mode: "query",
    // Which account, not "consent": that asks for approval again even where IT has already given it.
    scope: SCOPES, prompt: "select_account", state: `${exp}.${await stateMac(env, user.id, exp)}`,
  });
  return `${LOGIN}/authorize?${q}`;
}
async function tokenCall(env, params) {
  const res = await fetch(`${LOGIN}/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.CAL_MS_CLIENT_ID, client_secret: env.CAL_MS_CLIENT_SECRET, scope: SCOPES, ...params }),
    signal: AbortSignal.timeout(8000),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.access_token) {
    const e = new Error(`Microsoft sign-in failed (${res.status}) ${(/AADSTS\d+/.exec(String(j.error_description || "")) || [""])[0]}`.trim());
    e.relink = j.error === "invalid_grant" || j.error === "interaction_required";
    throw e;
  }
  return j;
}
export async function linkFinish(env, user, code, state) {
  if (!(await stateOk(env, user.id, state))) return { error: "That link ran out, or was started by someone else. Please try again." };
  let t, me;
  try {
    t = await tokenCall(env, { grant_type: "authorization_code", code: String(code || ""), redirect_uri: redirectUri(env) });
    if (!t.refresh_token) return { error: "Microsoft didn't let us stay signed in. Please try again." };
    const r = await fetch(`${GRAPH}/me?$select=mail,userPrincipalName,displayName`, { headers: { Authorization: `Bearer ${t.access_token}` } });
    me = await r.json();
    const c = await fetch(`${GRAPH}/me/calendar?$select=id`, { headers: { Authorization: `Bearer ${t.access_token}` } });
    if (!r.ok || !c.ok) return { error: "Signed in, but that account doesn't have an Outlook calendar we can open." };
  } catch (e) {
    console.error("calendar link:", String((e && e.message) || e));
    return { error: `Microsoft wouldn't finish the link. ${String((e && e.message) || "")}`.trim() };
  }
  const row = {
    user_id: user.id, login_email: low(user.email), mailbox: low(me.mail || me.userPrincipalName), mailbox_name: me.displayName || null,
    refresh_token: await seal(env, t.refresh_token), problem: null, connected_at: new Date().toISOString(), last_ok: new Date().toISOString(),
  };
  const saved = await db(env, "POST", "?on_conflict=user_id", row, "resolution=merge-duplicates,return=minimal");
  if (!saved.ok) { console.error("calendar link save failed", saved.status); return { error: "The calendar was approved, but we couldn't save it. Has admin_calendars.sql been run?" }; }
  forgetCalendars();
  return { ok: true };
}
export async function linkRemove(env, user) {
  const r = await db(env, "DELETE", `?user_id=eq.${encodeURIComponent(user.id)}`);
  forgetCalendars();
  return r.ok;
}

// ---- Who a calendar is used for ---------------------------------------------
export function usesOf(env, row) {
  return Object.keys(USES).filter((u) => {
    const who = String(env[USES[u]] || "").split(",").map(low).filter(Boolean);
    return who.includes(low(row.login_email)) || who.includes(low(row.mailbox));
  });
}
async function linkedRows(env, use) {
  return (await calendarRows(env)).filter((r) => !r.problem && usesOf(env, r).includes(use)
    && !(use === "videography" && low(r.mailbox) === low(env.JACK_UPN)));   // that one is already read
}

// ---- Microsoft, as the person ------------------------------------------------
async function tokenOf(env, row) {
  const hit = tokens.get(row.user_id);
  if (hit && hit.exp > Date.now() + 60000) return hit.token;
  let t;
  try { t = await tokenCall(env, { grant_type: "refresh_token", refresh_token: await unseal(env, row.refresh_token) }); }
  catch (e) {
    if (e.relink) {
      row.problem = "Microsoft needs you to sign in again.";
      try { await db(env, "PATCH", `?user_id=eq.${encodeURIComponent(row.user_id)}`, { problem: row.problem }); } catch (_) {}
      try { await problemTold(env, row); } catch (_) {}
    }
    throw e;
  }
  tokens.set(row.user_id, { token: t.access_token, exp: Date.now() + (t.expires_in || 3600) * 1000 });
  // Microsoft's sign-in lasts 90 days from each new one, so keep the latest, once a day.
  if (t.refresh_token && !(Date.parse(row.last_ok) > Date.now() - 864e5)) {
    row.last_ok = new Date().toISOString();
    row.refresh_token = await seal(env, t.refresh_token);
    try { await db(env, "PATCH", `?user_id=eq.${encodeURIComponent(row.user_id)}`, { refresh_token: row.refresh_token, last_ok: row.last_ok }); } catch (_) {}
  }
  return t.access_token;
}
export async function linkedGraph(env, row, method, path, body) {
  const res = await fetch(path.startsWith("https://") ? path : `${GRAPH}${path}`, {
    method,
    headers: { Authorization: `Bearer ${await tokenOf(env, row)}`, "Content-Type": "application/json", Prefer: 'outlook.timezone="UTC"' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch (_) {}
  if (!res.ok) throw new Error(`Linked calendar ${res.status}: ${(data && data.error && data.error.message) || ""}`);
  return data;
}

// The calendar a kind of booking goes into, signed in and ready, or null.
export async function linkedFor(env, use) {
  for (const row of await linkedRows(env, use)) {
    try { await tokenOf(env, row); return row; } catch (e) { console.error("linked calendar:", String((e && e.message) || e)); }
  }
  return null;
}

/* A meeting made in a linked calendar is remembered as "link:<person>:<event>",
   so moving or cancelling it goes back to the calendar it's in. */
export const linkedRef = (row, eventId) => `link:${row.user_id}:${eventId}`;
export function readRef(ref) {
  const m = /^link:([^:]+):(.+)$/.exec(String(ref || ""));
  return m ? { user_id: m[1], id: m[2] } : null;
}
export async function refGraph(env, ref, method, sub = "", body) {
  const r = readRef(ref);
  const row = r && (await calendarRows(env)).find((x) => x.user_id === r.user_id);
  if (!row) throw new Error("The calendar this meeting is in isn't linked any more.");
  return linkedGraph(env, row, method, `/me/events/${encodeURIComponent(r.id)}${sub}`, body);
}

// ---- Busy times ----------------------------------------------------------------
const LONDON = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
function londonOffset(ms) {
  const p = Object.fromEntries(LONDON.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(ms / 60000) * 60000;
}
// "2026-12-18T09:00:00" on a London or UTC clock, as a moment.
export function clockMs(dateTime, zone) {
  const ms = Date.parse(`${String(dateTime).replace(/\.\d+$/, "").replace(/Z$/, "")}Z`);
  return zone === "UTC" ? ms : ms - londonOffset(ms - londonOffset(ms));
}
// [[from, to], …] in milliseconds. Never throws.
export async function linkedBusy(env, use, fromMs, toMs) {
  const out = [];
  await Promise.all((await linkedRows(env, use)).map(async (row) => {
    try {
      const iso = (ms) => new Date(ms).toISOString().slice(0, 19) + "Z";
      let next = `/me/calendarView?startDateTime=${iso(fromMs)}&endDateTime=${iso(toMs)}&$select=start,end,showAs,isAllDay,isCancelled&$top=250`;
      for (let page = 0; next && page < 6; page++) {
        const r = await linkedGraph(env, row, "GET", next);
        for (const ev of (r && r.value) || []) {
          if (ev.isCancelled || ev.showAs === "free" || !ev.start || !ev.end) continue;
          // All-day events come back as that day's midnights.
          const zone = ev.isAllDay ? "Europe/London" : "UTC";
          const a = clockMs(ev.start.dateTime, zone), b = clockMs(ev.end.dateTime, zone);
          if (b > a) out.push([a, b]);
        }
        next = (r && r["@odata.nextLink"]) || null;
      }
    } catch (e) { console.error("linked busy:", String((e && e.message) || e)); }
  }));
  return out;
}
// Microsoft's free/busy string ("0" free, anything else busy) with more busy times marked on it.
export function markBusy(view, t0, t1, stepMin, busy) {
  if (!busy.length) return view;
  const step = stepMin * 60000, n = Math.max(view.length, Math.ceil((t1 - t0) / step));
  return [...view.padEnd(n, "0")].map((c, i) => {
    const a = t0 + i * step, b = a + step;
    return c === "0" && busy.some(([x, y]) => x < b && y > a) ? "2" : c;
  }).join("");
}
/* getSchedule for a TMKE mailbox with the linked calendars on top, in the same
   shape, so whatever asks doesn't need to know. `graph` is the Worker's own. */
export async function scheduleWith(env, graph, use, upn, body) {
  const t0 = clockMs(body.startTime.dateTime, body.startTime.timeZone), t1 = clockMs(body.endTime.dateTime, body.endTime.timeZone);
  const [sched, busy] = await Promise.all([
    graph(env, "POST", `/users/${encodeURIComponent(upn)}/calendar/getSchedule`, body),
    linkedBusy(env, use, t0, t1),
  ]);
  const view = (sched && sched.value && sched.value[0] && sched.value[0].availabilityView) || "";
  return { value: [{ availabilityView: markBusy(view, t0, t1, body.availabilityViewInterval, busy) }] };
}
