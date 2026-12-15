/* The client emails in the videography look (Danielle, 15 Dec 2026, agreed on
   docs/email-mockups/client-emails.html): white, the logo in the middle, an
   18px heading, everything to the left, the details in the grey box.

   Takes an email's own content, as every email in the Worker is written, and
   lays it out for the gallery emails' shell (deliveryShell). One place, so the
   emails stay as they are and none needs a second version. Anything it doesn't
   recognise is left as it was written.

   An email can say what its wording alone can't, in a comment at its start:
   emailMeta({ heading, sub, rows, button, plain }). Values are already escaped.
     heading, sub  over the message        rows    extra lines for the first box
     button        a shorter button label  plain   typed by a person: no heading
                                                   or sign-off is added to it */
import { emailStyleStrings, EMAIL_STYLE_DEFAULTS } from "./email-styles.js";

const D = emailStyleStrings(EMAIL_STYLE_DEFAULTS);
const FONT = `font-family:${EMAIL_STYLE_DEFAULTS.font};`, GREY = "#7e6765";
const META = /<!--tme-email ([\s\S]*?)-->/;
export const emailMeta = (o) => `<!--tme-email ${JSON.stringify(o)}-->`;
export const stripEmailMeta = (h) => String(h ?? "").replace(META, "");
// No heading of its own: the subject line is put here as it's sent.
export const HEADING_SLOT = "<!--tme-heading-->";

// "Your property shoot is booked" to "Your Property Shoot Is Booked."
const SMALL_WORDS = /^(a|an|the|and|or|but|of|to|in|on|for|with|at|by|from|as)$/;
export function emailHeadingText(text) {
  let start = true;
  const t = String(text || "").trim().split(/(\s+)/).map((w) => {
    if (!w.trim()) return w;
    const out = /^[a-z]/.test(w) && (start || !SMALL_WORDS.test(w)) ? w[0].toUpperCase() + w.slice(1) : w;
    start = /^(?:[-–—]|&[mn]dash;)$|[.:!?]$/.test(w);
    return out;
  }).join("");
  return !t || /[.!?…]$/.test(t) ? t : t + ".";
}
// 18.0 and 10.0 so the house styles' swaps (24, 12 and 10px) pass these by.
export const emailHeading = (text, sub) => `<h1 style="${FONT}font-size:18.0px;line-height:1.3;font-weight:400;color:#371e28;margin:0 0 ${sub ? 3 : 18}px;text-align:left;">${emailHeadingText(text)}</h1>`
  + (sub ? `<p style="${FONT}font-size:10.0px;line-height:1.6;color:${GREY};margin:0 0 18px;text-align:left;">${sub}</p>` : "");

const cellStyle = (c) => `${FONT}font-size:12px;line-height:1.5;color:${c};`;
const boxOf = (inner) => `<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin:0;"><tr><td style="padding:0 0 20px;"><table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#eae5e1" style="background:#eae5e1;"><tr><td style="padding:12px 16px;${cellStyle("#371e28")}">${inner}</td></tr></table></td></tr></table>`;
const rowsBox = (rows) => boxOf(`<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">${rows.map(([k, v]) => `<tr><td width="30%" valign="top" style="padding:3px 12px 3px 0;${cellStyle(GREY)}">${k}</td><td valign="top" style="padding:3px 0;${cellStyle("#371e28")}">${v}</td></tr>`).join("")}</table>`);
// "<div><strong>Date:</strong> 25 August</div>", over and over, and nothing else.
function asRows(inner) {
  const rows = [], rest = inner.replace(/<div>\s*<(strong|span)\b[^>]*>([^<]{1,40}?):?<\/\1>\s*([\s\S]*?)<\/div>/g, (m, t, k, v) => { if (v.trim()) rows.push([k.replace(/:$/, ""), v.trim()]); return ""; });
  return rows.length && !rest.trim() ? rows : null;
}
// Swap each <tag style="start…">…</tag>, minding tags of its own kind inside.
function eachBlock(html, tag, start, fn) {
  const open = `<${tag} style="${start}`;
  let out = "", at = 0, i;
  while ((i = html.indexOf(open, at)) >= 0) {
    const from = html.indexOf(">", i) + 1, re = new RegExp(`<(/?)${tag}\\b`, "g");
    re.lastIndex = from;
    let depth = 1, m;
    while (depth && (m = re.exec(html))) depth += m[1] ? -1 : 1;
    if (depth) break;
    out += html.slice(at, i) + fn(html.slice(from, m.index), html.slice(i, from));
    at = html.indexOf(">", m.index) + 1;
  }
  return out + html.slice(at);
}
// First name only where it reads as a person's: "Hi Alex," but "Hi Fine & Country,".
function greetName(name) {
  const full = name.trim(), first = full.split(/\s+/)[0];
  if (/[&"\d]|\b(experts?|country|ltd|limited|estates?|team|group)\b/i.test(full)) return full;
  return /^[A-Za-zÀ-ÿ][a-zà-ÿ'’]+(-[A-Za-zÀ-ÿ][a-zà-ÿ'’]+)*$/.test(first) ? first : full;
}
const words = (h) => h.replace(/<[^>]+>/g, " ").replace(/&(nbsp|middot|rarr);/g, " ").replace(/\s+/g, " ").trim();

export function clientEmailBody(content) {
  let h = String(content ?? ""), meta = {};
  const m = META.exec(h);
  if (m) { try { meta = JSON.parse(m[1]); } catch (_) { /* as written */ } h = h.replace(META, ""); }

  // The column and the name at its top are the shell's job now.
  h = h.split(`max-width:${EMAIL_STYLE_DEFAULTS.contentWidth}px;margin:0 auto;padding:0 ${EMAIL_STYLE_DEFAULTS.contentPadX}px;`).join("");
  h = h.replace(/<div style="font-size:24px;font-weight:800;[^"]*">\s*TMKE\s*<\/div>/g, "");
  h = h.replace(/<hr\b[^>]*>/g, "");
  let title = "";
  h = h.replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/, (x, t) => { title = t; return ""; });

  // An email typed as one block (the invoices) is paragraphs all the same.
  h = h.replace(/<p style="([^"]*)">([^<]*(?:<br>[^<]*)*)<\/p>/g, (x, st, t) => (/<br>\s*<br>/.test(t) ? t.split(/(?:<br>\s*){2,}/).filter((v) => v.trim()).map((v) => `<p style="${st}">${v.trim()}</p>`).join("") : x));

  // "Sent by TMKE · tmke.co.uk" is the footer again; a link it carried that isn't stays.
  h = h.replace(/<p style="[^"]*">\s*Sent by TMKE\s*(?:&middot;|·)?\s*([\s\S]*?)<\/p>/g, (x, rest) => (/^(tmke\.co\.uk)?$/.test(words(rest)) ? "" : `<p style="${D.small}">${rest.trim()}</p>`));

  // "Hi Alex Morgan, you're all set": the name on its own line, first name only.
  h = h.replace(/(<p style="[^"]*">)\s*Hi ([^<,]{1,80}),\s*([\s\S]*?)<\/p>/, (x, p, name, rest) =>
    `${p}Hi ${greetName(name)},</p>${rest.trim() ? `${p}${rest.trim().replace(/^[a-z]/, (c) => c.toUpperCase())}</p>` : ""}`);

  // The details, in the grey box.
  let extra = Array.isArray(meta.rows) ? meta.rows : [];
  const rowed = (rows) => { const all = rows.concat(extra); extra = []; return rowsBox(all); };
  const panel = (inner, open) => { const rows = asRows(inner); return rows ? rowed(rows) : boxOf(/pre-wrap/.test(open) ? `<div style="white-space:pre-wrap;">${inner.trim()}</div>` : inner); };
  h = eachBlock(h, "div", D.quote, panel);
  h = eachBlock(h, "p", D.quote, panel);
  h = h.replace(/<p style="[^"]*">([^<]+(?:<br>[^<]+)+)<\/p>/g, (x, t) => {
    const rows = t.split("<br>").map((l) => /^\s*([A-Z][A-Za-z ]{1,24}): (\S.*)$/.exec(l));
    return rows.every(Boolean) ? rowed(rows.map((r) => [r[1], r[2].trim()])) : x;
  });

  // A line of nothing but buttons, to the left with the words (Danielle, 15 Dec).
  let label = meta.button;
  h = h.replace(/<p style="([^"]*)">([\s\S]*?)<\/p>/g, (x, st, inner) => {
    const links = [...inner.matchAll(/<a\s+href="[^"]*"\s+style="([^"]*)"\s*>[\s\S]*?<\/a>/g)];
    if (!links.length || !links.every((a) => a[1].startsWith(D.btn)) || words(inner.replace(/<a\b[\s\S]*?<\/a>/g, ""))) return x;
    if (label) { inner = inner.replace(/(<a\b[^>]*>)[\s\S]*?(<\/a>)/, `$1${label}$2`); label = ""; }
    return `<p style="${D.p}text-align:left;margin-top:4px;margin-bottom:20px;">${inner}</p>`;
  });

  // The small print, wherever it was written, goes in one box at the end
  // (Danielle, 15 Dec: "in a different-colored box", #c9bcb7). Dark on it, as
  // the grey of the footer is too faint there.
  const notes = [];
  h = h.replace(/<p style="[^"]*">(\s*If the button doesn(?:'|&rsquo;|\u2019)t work[\s\S]*?)<\/p>/g, (x, t) => { notes.push(t.trim()); return ""; });
  h = eachBlock(h, "p", D.small, (t) => { if (words(t)) notes.push(t.trim()); return ""; });
  const note = (t, i) => `<p style="${FONT}font-size:11px;line-height:1.6;color:#371e28;margin:${i ? 8 : 0}px 0 0;word-break:break-word;">${t.replace(/color:#(?:777|888)\b/g, "color:#371e28")}</p>`;
  const smallPrint = notes.length ? `<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin:0;"><tr><td style="padding:0 0 20px;"><table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td bgcolor="#c9bcb7" style="background:#c9bcb7;padding:12px 16px;">${notes.map(note).join("")}</td></tr></table></td></tr></table>` : "";

  // Who it's from, where it doesn't say already.
  const cut = h.replace(/(\s*<\/div>)?\s*$/, "").length;
  const said = words(h.slice(0, cut)).slice(-60);
  if (!meta.plain && !/(\bteam|regards,? .{0,30}|thanks,? .{0,30}|\bTMKE|Marketing Experts)\W*$/i.test(said)) h = `${h.slice(0, cut)}<p style="${D.p}">The TMKE Team</p>${h.slice(cut)}`;
  h += smallPrint;

  const heading = meta.heading || title;
  return (heading ? emailHeading(heading, meta.sub) : meta.plain ? "" : HEADING_SLOT) + h;
}

// The website's buttons: slim, square, small spaced capitals, an arrow. On a
// finished gallery-style email, where every button is a table cell. To the left:
// in the middle, over left-hand words, they read as a mistake (Danielle, 15 Dec).
export function siteButtons(html) {
  return html.replace(/<td align="center"( style="padding:[^"]*;"><table role="presentation" border="0"[^>]*><tr><td bgcolor=)/g, '<td align="left"$1')
    // The one across the grey box (new content in your portal), the same size as the rest.
    .replace(/(<table role="presentation") width="100%"( border="0"[^>]*border-collapse:separate;"><tr><td height="12"[\s\S]*?<td )align="center"([\s\S]*?<\/a>)/g, (m, a, b, c) => `${a}${b}align="left"${c.replace(/text-align:center/g, "text-align:left")}`)
    .replace(/text-align:center;(">Three of the templates in your pack\.)/, "text-align:left;$1")
    .replace(/(<td\b[^>]*\bbgcolor="[^"]*"[^>]*\bstyle=")([^"]*border-radius:[^"]*)("[^>]*>\s*<a\s+href="[^"]*"\s+style=")([^"]*)("[^>]*>)([\s\S]*?)(<\/a>)/g, (m, a, td, b, link, c, label, z) =>
    a + td.replace(/border-radius:[^;]*/, "border-radius:0").replace(/padding:[^;]*/, "padding:8px 22px") + b
    + link.replace(/font-size:[^;]*/, "font-size:10px") + (link.endsWith(";") ? "" : ";") + "letter-spacing:1.6px;text-transform:uppercase;" + c
    + label.replace(/\s*(&[rd]arr;|\u2192|\u2193)\s*$/, "").trim() + " &rarr;" + z);
}
