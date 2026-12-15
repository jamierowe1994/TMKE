/* The Marketing Experts' name and logo on the emails the system sends
   (Danielle, 15 Dec 2026: every email moves there; the TMKE name is ending).

   One pass over a finished email, in sendEmail, so no email can be missed and
   none of the hundred-odd places that write one needs its own version. It
   changes what a person reads: the logo, the name, the footer's website and
   address. It leaves alone anything that has to keep working: links into the
   member area (tmke.co.uk/...), invoice numbers (TMKE1234), file addresses.

   Used by the Worker, and by Email > Built-in emails for its preview. */

import { HEADING_SLOT, emailHeading, siteButtons } from "./email-client.js";

const NAME = "The Marketing Experts";
const SITE = "https://www.themarketingexperts.co.uk";
const SITE_TEXT = "themarketingexperts.co.uk";
const MAILBOX = "info@themarketingexperts.co.uk";
const OLD_MAILBOX = /\bhello@tmke\.co\.uk\b/gi;
const LOGO = (tone) => `https://tmke.co.uk/email/tme-logo-${tone}.png`;
const LOGO_W = 230, LOGO_H = 11;
const APOS = "(?:'|’|&rsquo;|&#39;|&#x27;|&apos;)";
const ARTICLE = "the|a|your|our|my|this|new|free";

/* Plain words: a subject line, or one run of text in an email. `before` is the
   text just ahead of it, so "the <strong>TMKE portal</strong>" reads properly. */
export function tmeWords(text, before = "") {
  let t = String(text ?? "");
  if (!/tmke/i.test(t)) return t;
  if (new RegExp(`(?:^|\\s)(?:${ARTICLE})\\s+$`, "i").test(before)) t = t.replace(/^TMKE(?=\s+[A-Za-z])/, "Marketing Experts");
  return t
    .replace(OLD_MAILBOX, MAILBOX)
    .replace(/(^|[^\w.@/-])(?:www\.)?tmke\.co\.uk(?![\w/-]|\.\w)/gi, `$1${SITE_TEXT}`)
    .replace(/\bTMKE\s*(?:—|–|&mdash;|&ndash;|-|:)\s*The Marketing Experts\b/g, NAME)
    .replace(/The Marketing Experts\s*\(TMKE\)/g, NAME)
    // The Studio is just the Studio.
    .replace(/\b(in|to|on) TMKE Studio\b/g, "$1 the Studio")
    .replace(new RegExp(`\\b(${ARTICLE}) TMKE Studio\\b`, "gi"), "$1 Studio")
    // "interest in TMKE videography" reads as ours.
    .replace(/\b(in|about|for) TMKE (social media|videography|photography)/g, "$1 our $2")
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
  h = h.replace(/padding:20px 16px 12px;(?="><img\b[^>]*\balt="TMKE")/, /alt="A photo from your shoot"/.test(h) ? "padding:28px 16px 24px;" : "padding:28px 16px 8px;"); // no photo: the heading's own gap is already there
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
      return part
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
