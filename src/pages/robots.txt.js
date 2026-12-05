/* robots.txt, per site (src/data/site-brand.mjs). It was a static file in
   public/; it's built here so The Marketing Experts build points at its own
   sitemap. TMKE's text is unchanged. */
import { SITE } from "../data/site-brand.mjs";

export function GET() {
  const host = new URL(SITE.site).host;
  const body = `# ${host}
#
# Everything public is open to crawlers. The member hub (/account/), the admin
# centre (/admin/) and the delivery pages (/deliver/) carry a "noindex" tag of
# their own instead of being blocked here - deliberately. A page blocked in this
# file is never fetched, so a crawler never sees its noindex, and any URL it
# already knows about can sit in the results as a bare link. Letting it read the
# page and be told "don't index this" is what actually gets them dropped.

User-agent: *
Allow: /

Sitemap: ${SITE.site}/sitemap-index.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
