/* After `astro build`. First, tmke.co.uk's pages that moved to The Marketing
   Experts; then, for The Marketing Experts build only
   (PUBLIC_SITE_BRAND=tme; see src/data/site-brand.mjs).

   The two sites share one codebase, so The Marketing Experts build makes every page. The
   ones it doesn't keep (the member area, The Edit, memberships and the rest)
   are replaced by a forward to the same address on tmke.co.uk, query and #
   included, so a sign-in link or an old bookmark still lands in the right
   place. */
import { readdir, writeFile, stat, mkdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, TME_SITE, MEMBER_ORIGIN, sitePageKept } from "../src/data/site-brand.mjs";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));

/* tmke.co.uk: the client pages that moved (SITE.movedPages). The link's own
   code goes across with it. A portal already open in this browser stays open:
   its sign-in is kept per address, so it's handed over after the #, which no
   server sees, and the portal there takes it and clears it. "View as client"
   in Creative Studio comes this way too. */
if (!SITE.pages) {
  const home = TME_SITE.replace(/\/+$/, "");
  for (const path of SITE.movedPages || []) {
    const to = home + path;
    const hash = path === "/portal"
      ? `(function(){try{var c=new URLSearchParams(location.search).get("c"),s=c&&localStorage.getItem("tmke.portal."+c);return s&&JSON.parse(s).expires>Date.now()?"#s="+encodeURIComponent(s):""}catch(_){return ""}})()`
      : "location.hash";
    await mkdir(join(DIST, ...path.split("/").filter(Boolean)), { recursive: true });
    await writeFile(join(DIST, ...path.split("/").filter(Boolean), "index.html"),
      `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="strict-origin"><title>Moving you to The Marketing Experts</title><script>location.replace(${JSON.stringify(to)}+location.search+${hash})</script></head><body><p><a href="${to}" onclick="this.href=${JSON.stringify(to).replace(/"/g, "&quot;")}+location.search">Continue to The Marketing Experts</a></p></body></html>\n`);
  }
  console.log(`[site-brand] tmke.co.uk: ${(SITE.movedPages || []).length} client pages forward to ${home}`);
  process.exit(0);
}

async function* htmlFiles(dir) {
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    const s = await stat(p);
    if (s.isDirectory()) {
      if (name === "_astro") continue;
      yield* htmlFiles(p);
    } else if (name.endsWith(".html")) yield p;
  }
}

const stub = (path) => {
  const to = MEMBER_ORIGIN + path;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex,nofollow"><title>Moving you to TMKE</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0;url=${to}"><script>location.replace(${JSON.stringify(MEMBER_ORIGIN)}+location.pathname+location.search+location.hash)</script></head><body><p><a href="${to}">Continue to tmke.co.uk</a></p></body></html>\n`;
};

let kept = 0, moved = 0;
for await (const file of htmlFiles(DIST)) {
  const rel = "/" + relative(DIST, file).split(sep).join("/");
  if (rel === "/404.html") { kept++; continue; }
  const path = rel.replace(/index\.html$/, "").replace(/\.html$/, "");
  if (sitePageKept(path)) { kept++; continue; }
  await writeFile(file, stub(path));
  moved++;
}

/* The old HighLevel site's addresses go to the home page. The host serves
   plain files, so each known one is a small page that forwards at once, which
   search engines read as a permanent move. */
const toHome = (script) => `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${SITE.name}</title><link rel="canonical" href="${SITE.site}/">${script}<noscript><meta http-equiv="refresh" content="0;url=/"></noscript></head><body><p><a href="/">Go to ${SITE.name}</a></p></body></html>\n`;
let old = 0;
for (const path of SITE.oldPages || []) {
  const dir = join(DIST, ...path.split("/").filter(Boolean));
  if (await stat(join(dir, "index.html")).catch(() => null)) { console.warn(`[site-brand] ${path} is a page here now, so it isn't forwarded`); continue; }
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), toHome('<meta http-equiv="refresh" content="0;url=/"><script>location.replace("/")</script>'));
  old++;
}

/* Any other address that doesn't exist shows the site's own "page not found"
   page (src/pages/404.astro, built for this site), with a button home
   (Danielle, 16 Dec). It used to forward home without a word. */

console.log(`[site-brand] ${SITE.name}: kept ${kept} pages, ${moved} forward to ${MEMBER_ORIGIN}, ${old} old addresses forward home${SITE.preview ? " (preview: hidden from search)" : ""}`);
