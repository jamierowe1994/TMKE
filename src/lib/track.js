// TMKE first-party analytics — a tiny, best-effort event tracker.
//
//   import { track, trackPageview } from '../lib/track.js';
//   track('add_to_cart', { pack_id, amount_pence });
//
// Writes one row to public.site_events (see supabase/site_events.sql). It never
// throws and never blocks the UI — analytics must not break the page. Anonymous
// visitors are tracked too (RLS allows anon INSERT), tied together by a
// client-generated session id so we can measure visits + funnels.

import { supabase, isConfigured } from './supabase.js';
import { analyticsAllowed } from './consent.js';
import { pixelEvent, pixelPageview } from './meta-pixel.js';

const SID_KEY = 'tmke-sid';
// Set on a TEAM member's browser (Insights > Website > "Don't count this
// browser"). Nothing from that browser is recorded again, on any page - the
// only way to keep our own working out of the customer figures, since on the
// public site, signed out, we look like anybody else.
const OFF_KEY = 'tmke-notrack';
function trackingOff() {
  try { return localStorage.getItem(OFF_KEY) === '1'; } catch (_) { return false; }
}

// Both sites write to the one log (16 Dec 2026, when The Marketing Experts went
// live). Its rows carry props.site = 'tme'; a row without it is tmke.co.uk's.
// Read back by siteOf() in site-traffic.js.
const onTme = () => typeof document !== 'undefined' && document.documentElement.getAttribute('data-site') === 'tme';
const siteMark = () => (onTme() ? { site: 'tme' } : {});

// "Don't count this browser" is kept per website, and the button for it is in the
// admin centre on tmke.co.uk. So for The Marketing Experts, Insights links here
// with ?count=no (or yes), and this sets it and says so.
if (onTme()) {
  try {
    const u = new URL(location.href), c = u.searchParams.get('count');
    if (c === 'no' || c === 'yes') {
      if (c === 'no') localStorage.setItem(OFF_KEY, '1'); else localStorage.removeItem(OFF_KEY);
      u.searchParams.delete('count');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
      const n = document.createElement('div');
      n.setAttribute('role', 'status');
      n.textContent = c === 'no' ? "This browser isn't counted on The Marketing Experts website." : 'This browser is counted on The Marketing Experts website again.';
      n.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);z-index:2147483000;background:#1c1d22;color:#f4f2f1;padding:14px 20px;border-radius:4px;font-size:15px;line-height:1.4;max-width:calc(100vw - 40px);box-sizing:border-box';
      document.body.appendChild(n);
      setTimeout(() => n.remove(), 8000);
    }
  } catch (_) { /* best-effort */ }
}

// Where this visit came from, when the link said so. Marketing emails carry
// ?utm_source=email&utm_campaign=... (added by the Worker as each one is sent),
// so a visit that starts on one of those links can be credited to it - for the
// whole visit, not just the page they landed on, which is why it is remembered.
const CAMPAIGN_KEY = 'tmke-campaign';
function campaign() {
  try {
    const q = new URLSearchParams(location.search);
    const src = q.get('utm_source');
    if (src) {
      const c = {
        source: src.slice(0, 40),
        medium: (q.get('utm_medium') || '').slice(0, 40) || null,
        campaign: (q.get('utm_campaign') || '').slice(0, 80) || null,
        content: (q.get('utm_content') || '').slice(0, 80) || null,
        term: (q.get('utm_term') || '').slice(0, 40) || null,
      };
      sessionStorage.setItem(CAMPAIGN_KEY, JSON.stringify(c));
      return c;
    }
    const saved = sessionStorage.getItem(CAMPAIGN_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (_) { return null; }
}

/* Our Meta ads (29 Nov 2026). Their links carry the URL parameters set in
   Ads Manager: utm_source=meta&utm_medium=paid&utm_campaign={{campaign.name}}
   &utm_content={{ad.name}}&utm_term={{site_source_name}}. Hand-tagged links
   from Facebook or Instagram with a paid medium count too. An untagged
   fbclid doesn't: Facebook adds that to every link people click there,
   ordinary posts included, so on its own it can't say "ad". */
export function isMetaAd(from) {
  if (!from || typeof from !== 'object') return false;
  const src = String(from.source || '').toLowerCase();
  const med = String(from.medium || '').toLowerCase();
  if (src === 'meta') return true;
  return /^(facebook|fb|instagram|ig|an|msg)$/.test(src) && /^(paid|cpc|ppc|ads?|paid[ _-]?social|paidsocial)$/.test(med);
}
/** Where a Meta ad was shown, from {{site_source_name}}: fb, ig, an (Audience Network), msg (Messenger). */
export function metaPlacement(from) {
  const t = String((from && (from.term || from.source)) || '').toLowerCase();
  return { fb: 'Facebook', facebook: 'Facebook', ig: 'Instagram', instagram: 'Instagram', an: 'Audience Network', msg: 'Messenger' }[t] || null;
}

const WORKER = (import.meta.env.PUBLIC_R2_WORKER_URL || '').replace(/\/+$/, '');

// Tell the marketing-automations engine that a KNOWN contact did something on
// the site (a return visit, a trigger-link click). Anonymous visitors are only
// logged to site_events — there's no contact to enrol. Fire-and-forget.
async function fireAutomation(trigger, payload) {
  if (!WORKER || !isConfigured) return;
  try {
    const { data } = await supabase.auth.getSession();
    const session = data?.session;
    if (!session?.user?.email) return;            // only enrol identified people
    const meta = session.user.user_metadata || {};
    const parts = String(meta.name || '').trim().split(/\s+/);
    await fetch(`${WORKER}/automations/fire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({
        trigger, email: session.user.email,
        first_name: parts.shift() || null, last_name: parts.join(' ') || null,
        company: meta.company || null, source: 'site', payload: payload || {},
      }),
    });
  } catch (_) { /* best-effort */ }
}

// A stable per-browser-session id (persists across pages; survives reloads).
function sessionId() {
  try {
    let s = localStorage.getItem(SID_KEY);
    if (!s) {
      s = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(SID_KEY, s);
    }
    return s;
  } catch (_) {
    return 'anon';
  }
}

/**
 * Record an event. Fire-and-forget — failures are swallowed.
 * @param {string} name  e.g. 'pageview' | 'add_to_cart' | 'checkout_started' | 'studio_opened' | 'order_completed'
 * @param {object} [props] event-specific payload (pack_id, amount_pence, template_id, …)
 */
export async function track(name, props = {}) {
  // No non-essential storage / behavioural logging without consent (PECR).
  if (!name || !isConfigured || !analyticsAllowed() || trackingOff()) return;
  // The admin centre is us at work, never a customer: not worth a row. So is
  // /blog/preview, the page the blog editor's Preview button opens.
  if (typeof location !== 'undefined' && /^\/(admin(\/|$)|blog\/preview\/?$)/.test(location.pathname)) return;
  // The same event to the Meta Pixel, when Meta has a name for it (meta-pixel.js decides).
  if (name === 'pageview') pixelPageview(); else pixelEvent(name, props);
  try {
    let userId = null;
    try {
      const { data } = await supabase.auth.getSession();
      userId = data?.session?.user?.id ?? null;
    } catch (_) { /* not signed in / not configured */ }

    await supabase.from('site_events').insert({
      name,
      path: typeof location !== 'undefined' ? location.pathname : null,
      session_id: sessionId(),
      user_id: userId,
      props: { ...(props && typeof props === 'object' ? props : {}), ...(campaign() ? { from: campaign() } : {}), ...siteMark() },
      referrer: typeof document !== 'undefined' ? (document.referrer || null) : null,
    });
  } catch (_) {
    // Best-effort: analytics must never surface an error to the visitor.
  }
}

/**
 * A save from the admin Studio that didn't reach the database (Danielle,
 * 25 Nov 2026): which design, whose sign-in and why. The Catalogue reads
 * these at Creation, so a design with changes stuck in someone's browser is
 * flagged before the pack is published. The team's own work, so it isn't
 * analytics and doesn't wait on a cookie choice. Never from a test copy.
 * @param {object} props  { template, why }
 */
export async function reportSaveFailed(props = {}) {
  if (!isConfigured || !props || !props.template || onTestCopy()) return;
  try {
    let userId = null;
    try { const { data } = await supabase.auth.getSession(); userId = data?.session?.user?.id ?? null; } catch (_) {}
    await supabase.from('site_events').insert({
      name: 'studio_save_failed',
      path: typeof location !== 'undefined' ? location.pathname : null,
      user_id: userId,
      props: {
        template: String(props.template).slice(0, 80),
        why: String(props.why || '').replace(/(?:https?:|data:|blob:)\S+/gi, '[link]').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]').slice(0, 300) || null,
      },
    });
  } catch (_) { /* best-effort */ }
}

/** This page is a test copy of the site running on this computer, not tmke.co.uk. */
export function onTestCopy() {
  return typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
}
/* Fallbacks a test copy causes by itself, so never worth an alert from one:
   - design_slow: a test copy builds each page on first visit, so it's always slow;
   - brand_cache_full: the test browser's own storage filling up.
   Anything flagged `missing` (a template or design that simply doesn't exist,
   like a made-up "demo") is the test's own doing too. Everything else, such as
   the database refusing or a real design failing to draw, would hit members
   as well, so it is still reported, marked "Found while testing". */
const TEST_COPY_QUIET = new Set(['design_slow', 'brand_cache_full']);

/**
 * Report that the Studio fell back to something lesser (Danielle, 28-29 Oct).
 * A visitor who allowed analytics is recorded as usual, so the team can see
 * whose design it was and help. Anyone else is still reported, but with
 * nothing that points to them (Danielle: "providing we're not reporting
 * anything they haven't given us permission to"): no account, no visit id,
 * no referrer, no design, and links and email addresses taken out of the
 * error text. Nothing is stored in the browser for it.
 * @param {object} props  { kind, detail, template, design, admin }
 */
export async function reportStudioFault(props = {}) {
  if (!isConfigured || !props || !props.kind) return;
  // A test copy of the site (a chat's own preview on this computer) shares the
  // real database, so its alerts land in the real list (Danielle, 12 Nov). It
  // reports only what would be broken for everyone, marked test: true; what
  // the test caused itself stays quiet. See TEST_COPY_QUIET.
  if (onTestCopy()) {
    if (TEST_COPY_QUIET.has(props.kind) || props.missing) return;
    props = { ...props, test: true };
  }
  if (analyticsAllowed() && !trackingOff()) return track('studio_fallback', props);
  try {
    const scrub = (v) => v == null ? null : String(v)
      .replace(/(?:https?:|data:|blob:)\S+/gi, '[link]')
      .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
      .slice(0, 300);
    await supabase.from('site_events').insert({
      name: 'studio_fallback',
      path: typeof location !== 'undefined' ? location.pathname : null,
      props: {
        kind: String(props.kind).slice(0, 60),
        detail: scrub(props.detail),
        template: props.template ? String(props.template).slice(0, 80) : null,
        admin: !!props.admin,
        ...(props.test ? { test: true } : {}),
        ...(props.missing ? { missing: true } : {}),
        anonymous: true,
      },
    });
  } catch (_) { /* best-effort, like track() */ }
}

/**
 * Arrived from a marketing email (Danielle, 10 Nov 2026): counted for everyone,
 * not only people who accept cookies, because many leave before choosing.
 * Without consent it's one anonymous row and nothing else: nothing stored in
 * the browser, no visit id, no account, no referrer, just which email's link
 * brought someone here. With consent the normal page view already carries it.
 * If they accept on this same page, that page view is marked so the visit
 * isn't counted twice.
 */
let emailArrivalCounted = false;
export async function countEmailArrival() {
  if (!isConfigured || typeof location === 'undefined') return;
  if (/^\/(admin|editor|edit)(\/|$)/.test(location.pathname)) return;
  if (analyticsAllowed() && !trackingOff()) return;
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('utm_source') !== 'email' || !q.get('utm_campaign')) return;
    emailArrivalCounted = true;
    await supabase.from('site_events').insert({
      name: 'email_arrival',
      path: location.pathname,
      props: {
        from: {
          source: 'email',
          medium: (q.get('utm_medium') || '').slice(0, 40) || null,
          campaign: (q.get('utm_campaign') || '').slice(0, 80),
          content: (q.get('utm_content') || '').slice(0, 80) || null,
        },
        anonymous: true,
        ...siteMark(),
      },
    });
  } catch (_) { /* best-effort */ }
}

/**
 * The same for someone arriving from one of our Meta ads without having
 * accepted cookies: one anonymous row saying which ad, nothing stored in the
 * browser. Unlike emails this counts on The Edit too, since that is where
 * pack ads land. A team browser ("Don't count this browser") is never counted.
 */
export async function countAdArrival() {
  if (!isConfigured || typeof location === 'undefined') return;
  if (/^\/(admin|account|editor|deliver|portal)(\/|$)/.test(location.pathname)) return;
  if (trackingOff() || analyticsAllowed()) return;
  try {
    const q = new URLSearchParams(location.search);
    const from = {
      source: (q.get('utm_source') || '').slice(0, 40),
      medium: (q.get('utm_medium') || '').slice(0, 40) || null,
      campaign: (q.get('utm_campaign') || '').slice(0, 80) || null,
      content: (q.get('utm_content') || '').slice(0, 80) || null,
      term: (q.get('utm_term') || '').slice(0, 40) || null,
    };
    if (!isMetaAd(from)) return;
    emailArrivalCounted = true; // so a page view after "Accept all" here isn't a second visit
    await supabase.from('site_events').insert({ name: 'ad_arrival', path: location.pathname, props: { from, anonymous: true, ...siteMark() } });
  } catch (_) { /* best-effort */ }
}

/** Convenience: record a page view for the current page. */
export function trackPageview(extra = {}) {
  // Gated on consent — the banner re-calls this after the visitor accepts.
  if (!analyticsAllowed()) return;
  track('pageview', { title: typeof document !== 'undefined' ? document.title : '', ...(emailArrivalCounted ? { already_counted: true } : {}), ...extra });

  if (typeof location === 'undefined') return;
  const path = location.pathname || '';
  // Don't enrol staff from the backstage — re-engagement is for customer pages.
  const isBackstage = /^\/(admin|editor|edit)(\/|$|\?)/.test(path);

  // A trigger link (e.g. in an email) lands as ?tl=KEY — fire link_clicked.
  try {
    const tl = new URLSearchParams(location.search).get('tl');
    if (tl) { track('link_clicked', { key: tl, path }); if (!isBackstage) fireAutomation('link_clicked', { key: tl, path }); }
  } catch (_) {}

  // page_visited fires once per browser session (a "return visit"), not on every
  // page — so re-engage automations enrol on the visit, not each navigation.
  if (isBackstage) return;
  try {
    if (!sessionStorage.getItem('tmke-pv-fired')) {
      sessionStorage.setItem('tmke-pv-fired', '1');
      fireAutomation('page_visited', { path });
    }
  } catch (_) {}
}

/** Record + fire a trigger-link click explicitly (e.g. from a button handler). */
export function trackLinkClick(key, extra = {}) {
  if (!analyticsAllowed()) return;
  track('link_clicked', { key, ...extra });
  fireAutomation('link_clicked', { key, ...extra });
}
