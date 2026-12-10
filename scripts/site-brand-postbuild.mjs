/* After `astro build`, for The Marketing Experts build only
   (PUBLIC_SITE_BRAND=tme; see src/data/site-brand.mjs).

   The two sites share one codebase, so The Marketing Experts build makes every page. The
   ones it doesn't keep (the member area, The Edit, memberships and the rest)
   are replaced by a forward to the same address on tmke.co.uk, query and #
   included, so a sign-in link or an old bookmark still lands in the right
   place. On the TMKE build this does nothing. */
import { readdir, writeFile, stat, rename, rm } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, MEMBER_ORIGIN, sitePageKept } from "../src/data/site-brand.mjs";

if (!SITE.pages) process.exit(0);

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));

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

/* The Marketing Experts' own /videography (Danielle, 10 Dec 2026) is built at
   /videography-tme by src/pages/[vgTme].astro, so TMKE's page file stays
   untouched; here it takes the /videography address. */
const VG_TME = join(DIST, "videography-tme", "index.html");
if (await stat(VG_TME).catch(() => null)) {
  await rename(VG_TME, join(DIST, "videography", "index.html"));
  await rm(join(DIST, "videography-tme"), { recursive: true, force: true });
}

/* Likewise its own /services, the Social Media page (Danielle, 10 Dec 2026),
   built at /services-tme by src/pages/[smTme].astro. */
const SM_TME = join(DIST, "services-tme", "index.html");
if (await stat(SM_TME).catch(() => null)) {
  await rename(SM_TME, join(DIST, "services", "index.html"));
  await rm(join(DIST, "services-tme"), { recursive: true, force: true });
}

let kept = 0, moved = 0;
for await (const file of htmlFiles(DIST)) {
  const rel = "/" + relative(DIST, file).split(sep).join("/");
  if (rel === "/404.html") { kept++; continue; }
  const path = rel.replace(/index\.html$/, "").replace(/\.html$/, "");
  if (sitePageKept(path)) { kept++; continue; }
  await writeFile(file, stub(path));
  moved++;
}
console.log(`[site-brand] ${SITE.name}: kept ${kept} pages, ${moved} forward to ${MEMBER_ORIGIN}${SITE.preview ? " (preview: hidden from search)" : ""}`);
