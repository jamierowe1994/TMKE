// Meta Pixel, for Facebook and Instagram ads (29 Nov 2026).
//
// It loads only for a visitor who has pressed "Accept all" on the cookie
// banner since it started naming advertising (consent version 2, see
// consent.js), only on the public site, and never on a browser that a team
// member has set to "Don't count this browser". No pixel ID, no pixel: until
// PIXEL_ID is filled in, nothing here does anything.
//
// It doesn't need calls of its own: track.js hands it every event it records,
// and the ones Meta's ads can use are passed on under Meta's names (EVENTS).
// Nothing personal goes to Meta from here: no names, emails or phone numbers,
// only what the visitor did and, for the shop, the pack and the price.

import { adsAllowed } from './consent.js';

// From Meta Events Manager › Data sources › the pixel › Settings. It isn't a
// secret: every site that has a pixel shows its ID in the page.
export const PIXEL_ID = '2284881902087233';

// Our event name → Meta's standard event.
const EVENTS = {
  add_to_cart: 'AddToCart',
  checkout_started: 'InitiateCheckout',
  pack_purchased: 'Purchase',
  member_joined: 'CompleteRegistration',
  enquiry_sent: 'Lead',
  brochure_requested: 'Lead',
  dfy_waitlist_joined: 'Lead',
  shoot_booked: 'Schedule',
};

// Back-office and private pages: the admin centre, the member hub and Studio,
// client galleries and portals, and the blog editor's preview.
const PRIVATE = /^\/(admin|account|deliver|portal|editor)(\/|$)|^\/blog\/preview\/?$/;

function teamBrowser() {
  try { return localStorage.getItem('tmke-notrack') === '1'; } catch (_) { return true; }
}

export function pixelAllowed() {
  if (!PIXEL_ID || typeof window === 'undefined') return false;
  if (PRIVATE.test(location.pathname)) return false;
  return adsAllowed() && !teamBrowser();
}

let started = false;
function start() {
  if (started) return true;
  if (!pixelAllowed()) return false;
  // Meta's own loader, as Events Manager gives it.
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', PIXEL_ID);
  started = true;
  return true;
}

/** A page view. Called with our own pageview, and again when someone accepts the banner. */
export function pixelPageview() {
  if (!start()) return;
  try { window.fbq('track', 'PageView'); } catch (_) {}
}

/** One of our events, passed on if Meta has a name for it. Never throws. */
export function pixelEvent(name, props = {}) {
  const meta = EVENTS[name];
  if (!meta) return;
  const p = props && typeof props === 'object' ? props : {};
  // A test-mode order or a £0 one isn't a sale to optimise ads for.
  if (meta === 'Purchase' && (p.is_test || !(Number(p.amount_pence) > 0))) return;
  if (!start()) return;
  const data = {};
  if (Number(p.amount_pence) > 0) { data.value = Math.round(Number(p.amount_pence)) / 100; data.currency = 'GBP'; }
  if (p.pack_id) { data.content_ids = [String(p.pack_id)]; data.content_type = 'product'; }
  if (p.pack) data.content_name = String(p.pack).slice(0, 100);
  if (Number(p.packs) > 0) data.num_items = Number(p.packs);
  if (meta === 'Lead' && p.form) data.content_category = String(p.form).slice(0, 40);
  if (meta === 'Lead' && name !== 'enquiry_sent') data.content_category = name === 'brochure_requested' ? 'videography brochure' : 'done-for-you waitlist';
  // The order id lets Meta match this to the same sale if we later send it from the server too.
  const opts = name === 'pack_purchased' && p.order_id ? { eventID: `order-${p.order_id}` } : undefined;
  try { window.fbq('track', meta, data, opts); } catch (_) {}
}
