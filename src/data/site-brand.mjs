/* Which website this build is for (two-sites plan, docs/two-sites-plan.md).

   One codebase, built twice:
   - "tmke" (the default): tmke.co.uk, the external site and the member area.
   - "tme": themarketingexperts.co.uk, TEG's own site.

   The build picks one with the PUBLIC_SITE_BRAND variable. Nothing set means
   TMKE, so tmke.co.uk builds exactly as it always has.

   The Marketing Experts site stays hidden from search (noindex on every page, no analytics)
   until PUBLIC_SITE_LIVE=1 is set on its service, which is the go-live step
   with Ian. Until then it's a private preview on a Railway address.

   The member area (sign in, the Studio, the hub, admin) only lives at
   tmke.co.uk: a sign-in belongs to the address it was made on. So its Log in
   and Create account go there, and any TMKE-only page on its build is
   replaced by a forward to the same address on tmke.co.uk
   (scripts/site-brand-postbuild.mjs). */

const env = (typeof import.meta !== "undefined" && import.meta.env) || {};
const proc = typeof process !== "undefined" ? process.env : {};
const read = (k) => env[k] || proc[k] || "";

const KEY = read("PUBLIC_SITE_BRAND").trim().toLowerCase() === "tme" ? "tme" : "tmke";
const LIVE = read("PUBLIC_SITE_LIVE") === "1";

/* The member area's home. Absolute on The Marketing Experts site so its links leave the site. */
export const MEMBER_ORIGIN = "https://tmke.co.uk";

const BRANDS = {
  tmke: {
    key: "tmke",
    name: "TMKE",
    fullName: "TMKE — The Marketing Experts",
    site: "https://tmke.co.uk",
    mark: "TMKE",
    title: "TMKE — The Marketing Experts",
    description:
      "A specialist social media and marketing agency for the UK property sector. Premium templates, fully managed channels, structured content.",
    /* Same-site paths: the member area is here. */
    member: "",
    nav: [
      { label: "About", href: "/about" },
      /* Social media and videography are on The Marketing Experts' site and in
         the member area only (Danielle, 17 Dec); /services, /videography and
         /book here forward there (src/pages/[toTme].astro). */
      { label: "The Edit", href: "/edit" },
      { label: "Insights", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
    footerServices: [
      { label: "The Edit", href: "/edit" },
      { label: "Memberships", href: "/memberships" },
      { label: "Brand Looks", href: "/#brand-looks" },
      { label: "Estate Agency Websites", href: "/estate-agency" },
    ],
    freeAssets: true,
    email: "hello@tmke.co.uk",
    facebookDomainVerification: "h3ducpa8ulw1ijd7hj4xxnto9kve7w",
    /* Every page is built and kept, but for these: videography and social
       media are The Marketing Experts' (Danielle, 17 Dec), so the pages our
       clients open from a link forward to the same address there, whole
       (scripts/site-brand-postbuild.mjs). The rest of the old addresses are in
       src/pages/[toTme].astro. */
    pages: null,
    movedPages: ["/portal", "/deliver", "/edits", "/manage", "/leave-a-review", "/videography/new-starter"],
  },

  tme: {
    key: "tme",
    name: "The Marketing Experts",
    fullName: "The Marketing Experts",
    /* With www (15 Dec 2026): the DNS stays at GoDaddy, which can't point the
       address without www at Railway, so that one forwards to this. */
    site: "https://www.themarketingexperts.co.uk",
    /* Always the name in full, never "TME" (Danielle, 5 Dec). The name set in
       type until the home pages are agreed on the side-by-side mock-up. */
    mark: "The Marketing Experts",
    /* Set in Darker Grotesque for now (Danielle, 5 Dec), not the TMKE wordmark face. */
    markClass: "site-mark-text",
    title: "The Marketing Experts",
    description:
      "Property videography, photography and social media management for The Experts Group.",
    member: MEMBER_ORIGIN,
    nav: [
      { label: "About", href: "/about" },
      { label: "Videography & Photography", href: "/videography" },
      { label: "Social Media", href: "/services" },
      { label: "The Studio", href: "/studio" },
      { label: "Insights", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
    footerServices: [
      { label: "Property Videography", href: "/videography" },
      { label: "Property Photography", href: "/videography" },
      { label: "Social Media Management", href: "/services" },
    ],
    freeAssets: false,
    /* Contact address agreed by Danielle 14 Dec. Social accounts are still TMKE's. */
    email: "info@themarketingexperts.co.uk",
    facebookDomainVerification: "",
    /* The pages this site keeps (first path segment; "" is the home page).
       Every other page becomes a forward to tmke.co.uk. Step 2 adds the
       booking, portal and delivery pages as they move across. */
    pages: ["", "about", "services", "videography", "studio", "blog", "contact", "privacy", "cookies",
      /* The pages a videography or social media client opens from a link we
         sent (Danielle, 17 Dec). Their tmke.co.uk addresses forward here. */
      "portal", "deliver", "edits", "manage", "leave-a-review"],
    /* The old HighLevel site's addresses (docs/old-site-pages.md). Each one,
       and any other address this site doesn't have, goes to the home page
       (Danielle, 15 Dec). */
    oldPages: [
      "/tpe-home", "/tpe-resources", "/tpe-training", "/insights",
      "/tpe-template-library", "/tpe-template-library-services", "/tpe-template-library-education",
      "/tpe-template-library-lifestyle", "/tpe-template-library-community", "/tpe-template-library-personal",
      "/tpe-template-library-business-assets",
      "/tpe-content-calendar-june", "/tpe-content-calendar-july", "/tpe-content-calendar-august",
      "/tpe-content-calendar-september", "/tpe-content-calendar-october", "/tpe-content-calendar-november",
      "/content-calendar",
      "/kerbappealwithtpe", "/kerbappealwithtpe/category/socialstrategy", "/kerbappealwithtpe/category/thehub",
      "/kerbappealwithtpe/author/6a2859945333ca14b62908b2",
      "/post/instagram-changed", "/post/theplanbehindthepost", "/post/welcometotheneighbourhood", "/post/soldonsocial",
    ],
  },
};

/* The Marketing Experts' menu and home, for tmke.co.uk's pages to lead back to
   when a visitor came over from that site (src/components/BackToTme.astro). */
export const TME_NAV = BRANDS.tme.nav;
export const TME_SITE = BRANDS.tme.site;

export const SITE = {
  ...BRANDS[KEY],
  /* Hidden from search, with analytics off: The Marketing Experts until it goes live. */
  preview: KEY === "tme" && !LIVE,
};

/* A member-area link (/login, /join, /account, /admin) for this site. */
export const memberHref = (path) => SITE.member + path;

/* Is this path one of the pages this site keeps? */
export const sitePageKept = (pathname) => {
  if (!SITE.pages) return true;
  const first = String(pathname || "/").replace(/^\/+/, "").split("/")[0];
  return SITE.pages.includes(first);
};
