/* The Marketing Experts' name and logo on the emails the system sends
   (Danielle, 15 Dec 2026: every email moves there; the TMKE name is ending).

   One pass over a finished email, in sendEmail, so no email can be missed and
   none of the hundred-odd places that write one needs its own version. It
   changes what a person reads: the logo, the name, the footer's website and
   address. It leaves alone anything that has to keep working: links into the
   member area (tmke.co.uk/account...), invoice numbers (TMKE1234), file addresses.

   Used by the Worker, and by Email > Built-in emails for its preview. */

import { HEADING_SLOT, emailHeading, siteButtons } from "./email-client.js";

const NAME = "The Marketing Experts";
const SITE = "https://www.themarketingexperts.co.uk";
const SITE_TEXT = "themarketingexperts.co.uk";
/* tmke.co.uk's videography, social media and client pages moved to The
   Marketing Experts (Danielle, 17 Dec 2026), so links to them go straight there.
   The old addresses still forward (site-brand.mjs, movedPages). Not api. or
   assets.tmke.co.uk, and not the member area. */
const MOVED = /(?<![\w.@-])(https?:\/\/(?:www\.)?|www\.)?tmke\.co\.uk\/(portal|deliver|edits|manage|leave-a-review|videography|services)(?![\w-])/gi;
const movedLinks = (t) => t.replace(MOVED, (m, web, page) => `${web ? SITE : SITE_TEXT}/${page}`);
const MAILBOX = "info@themarketingexperts.co.uk";
const OLD_MAILBOX = /\bhello@tmke\.co\.uk\b/gi;
const LOGO = (tone) => `https://tmke.co.uk/email/tme-logo-${tone}.png`;
const LOGO_W = 230, LOGO_H = 11;
const APOS = "(?:'|’|&rsquo;|&#39;|&#x27;|&apos;)";
const ARTICLE = "the|a|your|our|my|their|his|her|this|every|each|new|free";

/* Marketing emails (campaigns, one-off sends, marketing automations). They go
   through Resend, so they don't wait on Ian's mailbox the way the built-in ones
   do, and have their own switch. true = they go out as The Marketing Experts
   from info@, and every preview in the admin centre shows them that way. Read by
   the Worker AND the admin pages, so flip it here and deploy both. A test from
   the admin centre always goes the new way, whatever this says. */
export const MARKETING_TME = true;   // switched 16 Dec 2026
export const MARKETING_FROM = "The Marketing Experts <info@themarketingexperts.co.uk>";
export const MARKETING_REPLY_TO = "info@themarketingexperts.co.uk";
// The TMKE logo as uploaded in the email editor: dark wine, on a light ground.
const UPLOADED_LOGOS = /<img\b[^>]*\/email-uploads\/(?:1783806112701-xcq7tu|1792761862420-o3p6sq)\.png[^>]*>/gi;

/* Plain words: a subject line, or one run of text in an email. `before` is the
   text just ahead of it, so "the <strong>TMKE portal</strong>" reads properly. */
export function tmeWords(text, before = "") {
  let t = String(text ?? "");
  t = movedLinks(t);
  if (!/tmke/i.test(t)) return t;
  // Written in capitals ("BOOK YOUR TMKE STUDIO SESSION"): stays in capitals.
  if (!/[a-z]/.test(t.replace(/&#?\w+;/g, "")) && (/[A-Z]{2,}/.test(t.replace(/TMKE/g, "")) || /^\W*(WWW\.)?TMKE\.CO\.UK\W*$/.test(t))) {
    const low = t.toLowerCase().replace(/\btmke\b(?!\.co)/g, "TMKE").replace(/\bTMKE studio\b/g, "TMKE Studio");
    return tmeWords(low, before).replace(/&#?\w+;|[a-z]+/g, (m) => (m[0] === "&" ? m : m.toUpperCase()));
  }
  if (new RegExp(`(?:^|\\s)(?:${ARTICLE})\\s+$`, "i").test(before)) t = t.replace(/^TMKE(?=\s+[A-Za-z])/, "Marketing Experts");
  return t
    .replace(OLD_MAILBOX, MAILBOX)
    .replace(/(^|[^\w.@/-])(?:www\.)?tmke\.co\.uk(?![\w/-]|\.\w)/gi, `$1${SITE_TEXT}`)
    .replace(/\bTMKE\s*(?:—|–|&mdash;|&ndash;|-|:)\s*The Marketing Experts\b/g, NAME)
    .replace(/The Marketing Experts\s*\(TMKE\)/g, NAME)
    // The Studio is just the Studio.
    .replace(/\b(in|to|on|of|with|from) TMKE Studio\b/g, "$1 the Studio")
    .replace(/(^|[.!?]\s+)TMKE Studio\b/g, "$1The Studio")
    .replace(new RegExp(`\\b(${ARTICLE}) TMKE (Design )?Studio\\b`, "gi"), (m, a, d) => `${a} ${d || ""}${/studio$/.test(m) ? "studio" : "Studio"}`)
    // "interest in TMKE videography" reads as ours.
    .replace(/\b(in|about|for|of) TMKE (social media|videography|photography)/g, "$1 our $2")
    .replace(/\bTMKE (?=(?:members?|clients?|shoots?|templates?)\b)/g, "Marketing Experts ")
    .replace(new RegExp(`\\bTMKE${APOS}s\\b`, "g"), (m) => `${NAME}${m.slice(4, -1)}`)
    // Describing something: "your TMKE account", "the TMKE team".
    .replace(new RegExp(`\\b(${ARTICLE})(\\s+)TMKE\\b(?=\\s+[A-Za-z])`, "gi"), "$1$2Marketing Experts")
    // The name itself. Not a code or file name: TMKE1234, TMKE-receipt, TMKE_x.
    .replace(/(^|[^\w/.@-])TMKE(?![\w]|-\w)/g, `$1${NAME}`);
}

const logoImg = (tone, centred) => `<img src="${LOGO(tone)}" alt="${NAME}" width="${LOGO_W}" height="${LOGO_H}" style="display:${centred ? "block" : "inline-block"};border:0;outline:none;width:${LOGO_W}px;max-width:100%;height:auto;">`;
// Is the text here light, so on a dark band? The nearest colour set before it says.
function onDark(html) {
  const c = [...html.slice(-1500).matchAll(/(?:^|[^-\w])color\s*[:=]\s*["']?\s*(#[0-9a-f]{3,6}|rgb\([^)]*\)|white)/gi)].pop();
  if (!c) return false;
  const v = c[1].toLowerCase();
  if (v === "white") return true;
  const n = v.startsWith("rgb") ? v.match(/\d+/g).map(Number)
    : (v.length === 4 ? [...v.slice(1)].map((x) => parseInt(x + x, 16)) : [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)));
  return (n[0] + n[1] + n[2]) / 3 > 170;
}

export function tmeEmail({ subject, html }) {
  const out = { subject: tmeWords(subject), html: String(html ?? "") };
  let h = out.html;
  // The gallery look (the small mark says so): the website's buttons, and the
  // subject line as the heading where the email has none.
  if (/alt="TMKE" width="62"/.test(h)) {
    // A heading with no line under it (the gift emails) needs its own gap.
    h = h.replace(/margin:0 0 3px;(text-align:left;">[^<]*<\/h1>\s*<p style="(?![^"]*font-size:10\.0px))/, "margin:0 0 18px;$1");
    h = siteButtons(h).replace(HEADING_SLOT, () => emailHeading(String(subject || "").replace(/^\[Test\]\s*/, "").replace(/\s+-\s+TMKE$/, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")));
  }

  // The small TMKE mark on the gallery emails.
  // One line of capitals needs more room above the photo than the mark did.
  h = h.replace(/padding:20px 16px 12px;(?="><img\b[^>]*\balt="TMKE")/, /alt="A photo from your shoot"/.test(h) ? "padding:28px 16px 24px;" : "padding:28px 16px 32px;"); // 56 to the heading, with the 24 it brings
  let logos = 0;
  h = h.replace(/<img\b[^>]*\balt="TMKE"[^>]*>/g, () => (logos++ ? "" : logoImg("dark", true)));
  // TMKE standing alone as the heading: the branded band, or one written into
  // the email itself. The first becomes the logo; a second under it goes.
  h = h.replace(/(<(font|div|span|strong|b|h1|h2)\b[^>]*>)\s*TMKE\s*(<\/\2>)/g, (m, open, tag, close, at, all) =>
    (logos++ ? "" : `${open}${logoImg(onDark(all.slice(0, at) + open) ? "light" : "dark")}${close}`));

  // Everything else a person reads, one run of text at a time.
  let skip = null, before = "";
  h = h.split(/(<!--[\s\S]*?-->|<[^>]+>)/).map((part) => {
    if (part.startsWith("<")) {
      const tag = /^<(\/?)(style|script)\b/i.exec(part);
      if (tag) skip = tag[1] ? null : tag[2];
      if (/^<\/?(p|div|td|tr|table|h\d|li|ul|br|hr)\b/i.test(part)) before = "";
      return movedLinks(part)
        .replace(/(href=["']mailto:)hello@tmke\.co\.uk/gi, `$1${MAILBOX}`)
        .replace(/(href=["'])https?:\/\/(?:www\.)?tmke\.co\.uk\/?(["'])/gi, `$1${SITE}$2`)
        .replace(/(\balt=")([^"]*)(")/i, (m, a, v, z) => a + tmeWords(v) + z);
    }
    if (skip || !part) return part;
    const said = tmeWords(part, before);
    before = (before + part).slice(-40);
    return said;
  }).join("");
  out.html = h;
  return out;
}

/* A marketing email, as designed in the admin centre. The same pass, with what a
   campaign needs on top: the uploaded TMKE logo, a name signed off in bold, and
   the ways in to the Studio, which is still at tmke.co.uk, left as they are. */
export function tmeMarketing({ subject, html }) {
  let h = String(html ?? "");
  h = h.replace(UPLOADED_LOGOS, (m, at, all) => {
    const near = [...all.slice(Math.max(0, at - 1500), at).matchAll(/text-align:\s*(left|center|right)/g)].pop();
    return logoImg("dark", false).replace("display:inline-block", near && near[1] === "center" ? "display:block;margin:0 auto" : "display:inline-block");
  });
  // "Thanks, TMKE" in bold is a name, not a logo.
  h = h.replace(/(<(b|strong)\b[^>]*>\s*)TMKE(\s*<\/\2>)/g, `$1${NAME}$3`);
  // "Create your account" goes to tmke.co.uk's front page, where that happens.
  // Only the logo, an icon or the address itself moves to the new website.
  h = h.replace(/<a\b[^>]*href=["']https?:\/\/(?:www\.)?tmke\.co\.uk\/?["'][^>]*>([\s\S]*?)<\/a>/gi, (m, inner) => {
    const said = inner.replace(/<[^>]+>/g, "").trim();
    return !said || /^\W*(www\.)?tmke\.co\.uk\W*$/i.test(said) ? m : m.replace(/(tmke\.co\.uk)\/?(["'])/i, "$1/#keep$2");
  });
  h = h.replace(/\b(visit|go to|head to|log ?in at|sign ?in at)((?:\s|&nbsp;|<[^>]+>)+(?:www\.)?tmke)\.co\.uk/gi,
    (m, verb, rest) => `${verb}${rest.replace(/(tmke\.co\.uk)\/?(?=["'])/gi, "$1/#keep")}.co.uk/#keep`);
  const out = tmeEmail({ subject, html: h });
  out.html = out.html.replace(/(tmke\.co\.uk)\/#keep/gi, "$1");
  return out;
}
// What a marketing email looks like as it will go out today. Before the switch,
// /admin/email?look=tme shows every saved email the new way (pictures only).
const trying = () => typeof document !== "undefined" && new URLSearchParams(location.search).get("look") === "tme";
export const marketingLook = (m) => (MARKETING_TME || trying() ? tmeMarketing(m) : m);
