/* Builds service-catalogue.js from the places the site itself reads, so no price or name is ever typed into the guide.
   Run from the project root: node docs/strategy-guide-2027/make-catalogue.mjs
   When the guide goes live the same list should be made at request time, with the member's own brand and entitlements.
   NOT used: src/components/account/ServicesPanel.astro (/account/services), whose packages and prices are out of date. */
import { readFileSync, writeFileSync } from "node:fs";
import { SOCIAL_OFFER } from "../../src/lib/smm-config.js";
const read = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const must = (v, what) => { if (v == null || v === "" || Number.isNaN(v)) throw new Error("Could not read " + what + " from the site"); return v; };
const studio = read("src/components/tme/StudioPage.astro");
const block = (name) => must(studio.match(new RegExp("const " + name + " = \\{[\\s\\S]*?\\n\\};")), name)[0];
const pounds = (b, n) => must(Math.round(parseFloat((b.match(/price: "£([\d.]+)"/) || [])[1]) * 100), n + " price");
const items = (b) => [...b.match(/items: \[([\s\S]*?)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const ccp = block("CCP"), dfy = block("DFY");
const social = (key) => must(SOCIAL_OFFER.find((s) => s.key === key), key);
const from = (s) => Math.min(...s.packages.map((p) => p[1]));
const video = read("src/data/videography.js").match(/label: "Property package"[^}]*direct: (\d+)/);
// The live shop: The Property Pack, while it is on sale.
const { chromium, webkit } = await import("playwright").catch(() => ({}));
let packs = [];
{ const b = await webkit.launch(), p = await b.newPage();
  p.on("response", async (r) => { if (/rest\/v1\/packs/.test(r.url())) try { const j = await r.json(); if (Array.isArray(j)) packs.push(...j); } catch {} });
  await p.goto("https://tmke.co.uk/edit"); for (let i = 0; i < 20 && !packs.length; i++) await p.waitForTimeout(500); await b.close(); }
const pack = must(packs.find((p) => p.slug === "the-property-pack" && p.status === "active" && p.access === "buy"), "The Property Pack");
const U = "https://tmke.co.uk";
const s1 = social("shot-and-scheduled"), s2 = social("social-property-campaigns"), s3 = social("social-media-marketing");
// spend: "business" comes out of the agent's marketing budget; "property" is per listing and may be funded separately.
// covers: what this already includes, so two overlapping services are never recommended together.
const C = {
  planner: { name: "Marketing Planner", member: true, spend: "business", url: U + "/account/schedule", cta: "Open the Marketing Planner", img: "planner" },
  training: { name: "Training resources", member: true, spend: "business", url: U + "/account/guides", cta: "Explore the training", img: "training" },
  // the packs in their Studio: bought, gifted or their brand's. Only ever "Already working for you".
  your_packs: { name: "Your template packs", pence: null, spend: "business", url: U + "/account/studio", ownUrl: U + "/account/studio", cta: "Open my packs", ownCta: "Open my packs", img: "pack" },
  // their brand's print packs (Danielle, 23 Dec: leaflet drops and canvassing cards should start from what they already have). Only ever "Already working for you".
  print_studio: { name: "Your print packs", pence: null, spend: "business", url: U + "/account/studio", ownUrl: U + "/account/studio", cta: "Open my print packs", ownCta: "Open my print packs", img: "pack", includes: ["print designs made for their brand, such as canvassing cards, leaflets and brochures", "personalised in the Studio and downloaded as a print-ready PDF", "sent to the printer of their choice, so the printing itself is paid for separately"] },
  content_calendar: { name: "Content Calendar", pence: null, spend: "business", url: U + "/account/studio", cta: "Open the Content Calendar", img: "calendar", note: "Included for members whose brand has it. Check their access." },
  content_calendar_plus: { name: "Content Calendar Plus", pence: pounds(ccp, "Content Calendar Plus"), unit: "month", spend: "business", url: U + "/account/settings?tab=plan", cta: "Explore Content Calendar Plus", img: "plus", covers: ["content_calendar"], includes: items(ccp), note: (ccp.match(/offer: "([^"]*)"/) || [])[1] || "" },
  done_for_you: { name: "Done For You", pence: pounds(dfy, "Done For You"), unit: "month", spend: "business", url: U + "/waitlist/done-for-you", ownUrl: U + "/account/done-for-you", ownCta: "Open Done For You", cta: "Join the waitlist", img: "dfy", covers: ["content_calendar", "content_calendar_plus"], includes: items(dfy), waitlist: /Waitlist/.test(dfy) },
  property_pack: { name: pack.title, pence: pack.sale_price_pence || pack.price_pence, unit: "one-off", spend: "business", url: U + "/edit/" + pack.slug, ownUrl: U + "/account/studio", ownCta: "Open my packs", cta: "See " + pack.title, img: "pack" },
  property_campaign: { name: s2.name, pence: from(s2), from: true, unit: "listing", spend: "property", url: U + "/account/social", cta: "Explore property campaigns", img: "campaign", includes: s2.features },
  property_videography: { name: "Property Videography & Photography", pence: must(video && +video[1], "property package price"), from: true, unit: "property", spend: "property", url: U + "/videography", cta: "Explore property shoots", img: "video" },
  shot_and_scheduled: { name: s1.name, pence: from(s1), from: true, unit: "month", spend: "business", url: U + "/account/social", ownUrl: U + "/account/social", ownCta: "Open my social media", cta: "Explore Shot and Scheduled", img: "shot", includes: s1.features },
  social_media_management: { name: s3.name, pence: from(s3), from: true, unit: "month", spend: "business", url: U + "/account/social", ownUrl: U + "/account/social", ownCta: "Open my social media", cta: "Explore Social Media Marketing", img: "smm", covers: ["content_calendar", "content_calendar_plus", "done_for_you", "shot_and_scheduled"], includes: s3.features, waitlist: !s3.openToNewClients },
};
writeFileSync(new URL("service-catalogue.js", import.meta.url), "/* Made by make-catalogue.mjs on " + new Date().toISOString().slice(0, 10) + " from the site's own prices. Don't edit by hand. */\nwindow.SERVICE_CATALOGUE = " + JSON.stringify(C, null, 1) + ";\n");
// The Worker keeps its own copy, so nobody can send it different services or prices.
writeFileSync(new URL("../../worker/src/strategy-catalogue.js", import.meta.url), "// Made by docs/strategy-guide-2027/make-catalogue.mjs on " + new Date().toISOString().slice(0, 10) + " from the site's own prices. Don't edit by hand.\nexport const CATALOGUE = " + JSON.stringify(Object.fromEntries(Object.entries(C).map(([k, { url, cta, ownUrl, ownCta, img, note, ...s }]) => [k, s])), null, 2) + ";\n");
for (const k in C) console.log(k.padEnd(24), C[k].name.padEnd(36), C[k].pence == null ? "-" : "£" + C[k].pence / 100, C[k].unit || "", C[k].waitlist ? "WAITLIST" : "");
