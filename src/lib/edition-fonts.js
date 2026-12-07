/* A design copied into The Lettings Experts' calendar from another of the
 * brands' takes the Lettings fonts on the way in (Danielle, 7 Dec 2026). Both
 * brands' fonts come from their brand kits, so a change there is followed here.
 *
 * The Studio itself does the work, in a hidden frame: it has the fonts, fits
 * the words to the lines they were drawn on and draws the new preview
 * (refontDesign in public/scripts/editor.js). Nothing is saved by it.
 *
 * Fonts only. Colours and wording stay as drawn.
 */
import { EDITION_BRAND } from "./content-months.js";
import { kitBrandOf } from "../data/brands.js";

// Editions whose copies are refonted. Add "prestige" here to do the same there.
const REFONT_EDITIONS = ["lettings"];
const low = (s) => String(s || "").trim().toLowerCase();

let kitsReady = null;
function brandKits(supabase, worker) {
  if (!kitsReady) {
    kitsReady = (async () => {
      const { data } = await supabase.auth.getSession();
      const token = data && data.session && data.session.access_token;
      const r = await fetch(worker + "/studio/brand-kits", { headers: { Authorization: "Bearer " + token } });
      const out = await r.json().catch(() => null);
      if (!out || !out.ok) throw new Error("the brand kits couldn't be read");
      return out.brands || [];
    })();
    kitsReady.catch(() => { kitsReady = null; });   // asked again next time
  }
  return kitsReady;
}

let frameReady = null;
function studioFrame() {
  if (!frameReady) {
    frameReady = new Promise((resolve, reject) => {
      const f = document.createElement("iframe");
      f.setAttribute("aria-hidden", "true");
      f.tabIndex = -1;
      f.style.cssText = "position:fixed;width:1200px;height:900px;left:-3000px;top:0;opacity:0;pointer-events:none;border:0";
      const done = (ok) => {
        window.removeEventListener("message", on); clearTimeout(t);
        if (ok) resolve(f); else { f.remove(); reject(new Error("the Studio didn't load")); }
      };
      const on = (e) => { if (e.origin === location.origin && e.source === f.contentWindow && e.data?.type === "tmke-editor-ready") done(true); };
      const t = setTimeout(() => done(false), 20000);
      window.addEventListener("message", on);
      f.src = "/account/editor?mode=render";
      document.body.appendChild(f);
    });
    frameReady.catch(() => { frameReady = null; });
  }
  return frameReady;
}

let seq = 0;
async function askStudio(msg) {
  const f = await studioFrame();
  return new Promise((resolve, reject) => {
    const id = "f" + (++seq);
    const stop = () => { window.removeEventListener("message", on); clearTimeout(t); };
    const on = (e) => { if (e.origin === location.origin && e.data?.type === "tmke-refonted" && e.data.id === id) { stop(); if (e.data.ok) resolve(e.data); else reject(new Error(e.data.reason || "the Studio couldn't do it")); } };
    const t = setTimeout(() => { stop(); reject(new Error("the Studio took too long")); }, 60000);
    window.addEventListener("message", on);
    f.contentWindow.postMessage({ ...msg, type: "tmke-refont", id }, location.origin);
  });
}

async function upload(supabase, dataUrl) {
  if (!/^data:image\//.test(dataUrl || "")) throw new Error("the new preview wasn't drawn");
  const blob = await (await fetch(dataUrl)).blob();
  const { data } = await supabase.auth.getSession();
  const uid = data.session.user.id;   // the bucket wants the person's own folder first
  const key = `${uid}/templates/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${blob.type === "image/png" ? "png" : "jpg"}`;
  const { error } = await supabase.storage.from("calendar-assets").upload(key, blob, { cacheControl: "31536000", contentType: blob.type });
  if (error) throw error;
  return supabase.storage.from("calendar-assets").getPublicUrl(key).data.publicUrl;
}

/* The columns to change on a copy of `tpl` going into `edition`, or null when
 * its fonts are already right. Throws, with a reason to show, if it can't.
 * `asBrand`: The Letting Experts Scotland, for a post's Scottish version. */
export async function editionFonts(supabase, worker, tpl, edition, asBrand) {
  const brand = asBrand || EDITION_BRAND[edition];
  const made = tpl && tpl.canvas && tpl.canvas.brand;
  // England and Scotland share a kit, so a copy between them keeps its fonts as drawn.
  if (!brand || !REFONT_EDITIONS.includes(edition) || !made || low(kitBrandOf(made)) === low(kitBrandOf(brand))) return null;
  if (!Object.values(EDITION_BRAND).some((b) => low(b) === low(made))) return null;   // a neutral design keeps its own type
  const kits = await brandKits(supabase, worker);
  const fontsOf = (n) => { const k = kits.find((b) => low(b.brand) === low(n)); return k && k.kit && k.kit.fonts; };
  const from = fontsOf(made), to = fontsOf(brand);
  if (!from || !from.body) throw new Error(`${made} has no fonts in its brand kit`);
  if (!to || !to.heading || !to.body) throw new Error(`${brand} has no fonts in its brand kit`);
  const many = Array.isArray(tpl.pages) && tpl.pages.length;
  const out = await askStudio({ pages: many ? tpl.pages : [{ canvas: tpl.canvas, elements: tpl.elements || [] }], from, to, brand });
  const [thumb_url, render_url] = await Promise.all([upload(supabase, out.thumb), upload(supabase, out.render)]);
  return {
    canvas: { ...tpl.canvas, brand }, elements: out.pages[0].elements,
    ...(many ? { pages: out.pages } : {}), thumb_url, render_url,
  };
}
