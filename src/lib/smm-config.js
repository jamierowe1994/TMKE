// ============================================================================
// TMKE Social Media (SMM) — page + form config (single source of truth)
// Mirrors the client brief supplied 2026-06-15. Front-end (page, forms) and the
// Worker (validation, emails, CRM) both read from here so copy/rules never drift.
// ============================================================================

// ---- Service tiers (Slide 3 scroll box) ------------------------------------
// The services section shows a "From £x" line when a tier has a price. The flag
// is on (Dani, 7 Oct). Shot and Scheduled and Planned and Posted carry the
// Experts Group "from" prices since 16 Dec 2026, copied from SOCIAL_SERVICES
// below; Managed and Moving has no price yet, so it shows none.
export const SHOW_TIER_PRICES = true;

export const SERVICE_TIERS = [
  {
    key: "shot-and-scheduled",
    name: "Shot and Scheduled",
    subtitle: "Video Content Management",
    blurb:
      "Regular filming sessions with our in-house videographer, with your content professionally edited, captioned and scheduled across your social media. Your non-property video content, handled from shoot to post.",
    price_pence: 52500,   // Shot and Scheduled Social Starter, TEG, 16 Dec 2026
  },
  {
    key: "planned-and-posted",
    name: "Planned and Posted",
    subtitle: "Social Media Management",
    blurb:
      "Full social media management built around your agency and its objectives. We plan, create and post your content, from branded statics and carousels to platform-specific content designed to keep your agency consistently visible.",
    price_pence: 65500,   // Social Media Management Social Starter, TEG, 16 Dec 2026
  },
  {
    key: "managed-and-moving",
    name: "Managed and Moving",
    subtitle: "Social Media + Video Management",
    blurb:
      "Complete social media management combined with regular filming sessions and professionally produced video content. We plan, create, film, edit and post your agency content across your chosen platforms, covering everything except your property listings.",
    price_pence: null,
  },
];

/* ============================================================================
   WHAT WE ACTUALLY SELL  (Dani, 5 Sep 2026)
   ----------------------------------------------------------------------------
   Two services. Prices in PENCE, excluding VAT, matching videography-config.js.

   1. SOCIAL MEDIA MANAGEMENT — from £649. Not packaged or priced in detail
      yet, and deliberately so: there is no capacity, so nobody is being
      onboarded onto it right now. SERVICE_TIERS below already carries the
      three shapes it will eventually split into — Planned and Posted, Present
      and Performing, Managed and Moving — but until they are priced they all
      sit under this one service at one "from" figure.

   2. SOCIAL MEDIA MARKETING — from £455. The brochure's name for the tier the
      public site calls "Shot and Scheduled": videography plus socials. This
      one IS packaged, into the three below, whose names are still being
      decided.

   HOW THIS RELATES TO SERVICE_TIERS ABOVE. The public services page renders
   SERVICE_TIERS as four peers, which is not the shape of the offering — three
   of those four are unlaunched sub-packages of the first service. That page is
   unchanged for now and shows no prices, so it misleads on structure rather
   than on money. Deciding what it should show is Dani's call, not a
   refactor's.

   THE THREE PRICE COLUMNS are who is buying, not what they get; the spec is
   identical across them. Nothing member-facing picks a column — the hub cannot
   tell who someone is, and plenty of early users are tagged as members before
   anyone has decided what they are. So member-facing surfaces show "from" the
   lowest, and the full grid is an internal reference on the admin rate card.
   ========================================================================== */

export const SOCIAL_VAT_NOTE = "+VAT";

/** Who is buying. Columns on the internal rate card; never shown to a member. */
export const PRICE_COLUMNS = [
  { key: "teg",        label: "TEG brand / agent", note: "No studio hire" },
  { key: "standard",   label: "External — standard agency" },
  { key: "scaleable",  label: "External — scaleable agency" },
];

export const SOCIAL_SERVICES = [
  {
    key: "social-media-management",
    name: "Social Media Management",
    strap: "The marketing agency that doesn't want you to go viral.",
    summary: "Fully managed social media, including strategy, content creation, scheduling and reporting.",
    blurb:
      "From strategy and content creation to scheduling and reporting, we manage the entire process for you. Every client works with the same marketing manager from start to finish, giving you consistent communication, a clear strategy, and content that genuinely reflects your business.",
    includes: [
      "Strategy built for your agency, your audience and your local market",
      "Content creation — video and static, designed not templated",
      "Community management and engagement",
      "Scheduling and publishing handled for you",
      "One marketing manager from start to finish",
      "Monthly reporting you can actually read",
    ],
    // TEG brand/agent prices from Danielle's packages, 16 Dec 2026: the lowest
    // is the "from". External columns are the 5 Nov costing sheet's, unchanged.
    from_pence: 65500,
    unit: "month",
    /* No spaces at the moment, so this is not being sold. Kept visible because
       people ask what we do, not only what they can buy today. */
    openToNewClients: false,
    /* Priced and separated out later; listed so the intent is on the record. */
    futurePackages: ["Planned and Posted", "Present and Performing", "Managed and Moving"],
    /* The three packages, from Danielle's costing sheet (5 Nov 2026). Named
       Social Starter, Social Authority and Social Leadership, with the TEG
       prices £655 / £915 / £1,295 a month, on 16 Dec 2026 (Social Starter:
       they film their own content, we edit and share it).
       Hours are per MONTH. Cost = content hours × £30 + management hours × £20
       + software. Selling prices: TEG is cost + 25%; standard and scaleable are
       cost ÷ (1 − 35%) and cost ÷ (1 − 45%), so 35% and 45% of the price is
       margin. Prices below are the sheet's, rounded to the nearest £5. */
    packageIncludes: [   // written to sit mid-sentence
      "Instagram and Facebook",
      "a quarterly strategy meeting",
      "an audience-targeted strategy",
      "monthly content planning",
      "scheduling and publishing",
      "a monthly insights report",
    ],
    rates_pence: { content: 3000, management: 2000 },   // per hour
    margins: { teg: "25% on cost", standard: "35% margin", scaleable: "45% margin" },
    packages: [
      {
        key: "mgmt-1", name: "Social Starter", label: "Service one",
        postsPerWeek: "2 videos", contentCreation: false, amends: "1 request",
        hours: { content: 0, management: 8 }, software_pence: 8500, cost_pence: 24500,
        maxClientsPerSmm: null,
        price_pence: { teg: 65500, standard: 37500, scaleable: 45000 },
      },
      {
        key: "mgmt-2", name: "Social Authority", label: "Service two",
        postsPerWeek: "2 videos and 1 carousel", contentCreation: true, amends: "2 requests",
        hours: { content: 4, management: 12 }, software_pence: 9000, cost_pence: 45000,
        maxClientsPerSmm: null,
        price_pence: { teg: 91500, standard: 69500, scaleable: 82500 },
      },
      {
        key: "mgmt-3", name: "Social Leadership", label: "Service three",
        postsPerWeek: "2 videos, 2 carousels and 1 static", contentCreation: true, amends: "Unlimited",
        hours: { content: 10, management: 18 }, software_pence: 9500, cost_pence: 75500,
        maxClientsPerSmm: null,
        price_pence: { teg: 129500, standard: 116500, scaleable: 137500 },
      },
    ],
    /* Optional on any of the three: sharing to Stories and up to 5 groups, at
       the management rate. The sheet gives cost only; whether it's marked up
       like the packages is still to be decided. */
    addOns: [
      {
        key: "stories-groups", name: "Sharing to Stories and Groups (5)",
        hours: { "mgmt-1": 4, "mgmt-2": 6, "mgmt-3": 10 },
        cost_pence: { "mgmt-1": 8000, "mgmt-2": 12000, "mgmt-3": 20000 },
      },
    ],
    onboarding_pence: 11000,
  },
  {
    key: "social-media-marketing",
    alias: "Shot and Scheduled",
    name: "Social Media Marketing",
    strap: "Shot and scheduled.",
    summary: "Professionally filmed video content, edited, captioned and scheduled for you.",
    blurb:
      "A shoot day every quarter with a TMKE videographer builds a library of content that actually looks like you. From there we edit every video, write the captions, schedule the posts and manage the publishing across the three months — so you show up consistently without the time or the commitment of doing it yourself.",
    includes: [
      "A studio shoot day every quarter with a TMKE videographer",
      "Every video edited, captioned and scheduled across the three months",
      "Instagram, Facebook and TikTok",
      "A quarterly strategy meeting and an audience-targeted plan",
      "Monthly content planning and a videography brief",
      "A monthly insights report",
    ],
    from_pence: 52500,   // TEG brand/agent Social Starter, 16 Dec 2026
    unit: "month",
    openToNewClients: true,
    note: "Built for agents who are happy managing their own listings but want a consistent video presence.",
    /* The three it splits into, named by Danielle on 20 Oct 2026; TEG prices
       £525 / £775 / £1,085 a month from 16 Dec 2026 (external unchanged). Hours:
       videography, editing and brief are per QUARTER (one shoot a quarter);
       management is per MONTH. */
    packages: [
      {
        key: "smm-1", name: "Social Starter", spec: "3 hrs quarterly",
        videos: 24, postsPerWeek: 2, amends: "1 request",
        hours: { videography: 3, editing: 3, brief: 3, management: 12 },
        maxClientsPerSmm: 12,
        price_pence: { teg: 52500, standard: 67000, scaleable: 79500 },
      },
      {
        key: "smm-2", name: "Social Authority", spec: "5 hrs quarterly",
        videos: 36, postsPerWeek: 3, amends: "2 requests",
        hours: { videography: 5, editing: 5, brief: 4, management: 18 },
        maxClientsPerSmm: 9,
        price_pence: { teg: 77500, standard: 95000, scaleable: 112500 },
      },
      {
        key: "smm-3", name: "Social Leadership", spec: "8 hrs quarterly",
        videos: 60, postsPerWeek: 5, amends: "Unlimited",
        hours: { videography: 8, editing: 8, brief: 5, management: 25 },
        maxClientsPerSmm: 6,
        price_pence: { teg: 108500, standard: 134000, scaleable: 158000 },
      },
    ],
    onboarding_pence: 11000,   // one-off, same on every package
    platforms: ["Instagram", "Facebook", "TikTok"],
  },
];

/* The three services as clients see them, in Danielle's wording (16 Dec 2026):
   The Marketing Experts' Social Media page and the member hub's Your SMM. The
   TMKE website keeps its own wording until its social media page comes down.

   The names moved. "Social Media Marketing" is now the fuller service, the one
   called Social Media Management above; SOCIAL_SERVICES' "social-media-marketing"
   is Shot and Scheduled. The admin centre and clients' files still use the names
   above. Prices come from there, so they can't drift. */
const pkgsOf = (key, notes) => SOCIAL_SERVICES.find((s) => s.key === key).packages.map((p, i) => [p.name, p.price_pence.teg, notes[i]]);
export const SOCIAL_OFFER = [
  {
    key: "shot-and-scheduled", name: "Shot and Scheduled", subtitle: "Video Content Management", unit: "month", openToNewClients: true,
    blurb: "Quarterly filming sessions with our in-house videographer, providing a consistent stream of video content for your social media. From filming and editing to writing captions and scheduling, our team takes care of everything, with content published weekly between your filming sessions.",
    features: ["Quarterly strategy meeting, content planning and videography brief", "Quarterly filming session in our purpose-built Content Studio", "Professional video editing and personalised caption writing", "Weekly scheduling and publishing across Instagram, Facebook and TikTok", "Monthly social media insights and performance report"],
    packages: pkgsOf("social-media-marketing", ["3-hour quarterly shoot · 24 videos per quarter · 2 posts per week", "5-hour quarterly shoot · 36 videos per quarter · 3 posts per week", "8-hour quarterly shoot · 60 videos per quarter · 5 posts per week"]),
  },
  {
    key: "social-property-campaigns", name: "Property Marketing Campaigns", subtitle: "Listings, Handled", unit: "listing", openToNewClients: true,
    blurb: "A dedicated social media campaign for your property, from coming soon through to the client testimonial. Our team creates, captions and schedules five or nine posts across up to three platforms, with a publishing schedule tailored to your property's marketing journey.",
    features: ["A dedicated social media campaign for your individual listing", "Content planning aligned with your property's marketing timeline", "Professional artwork, video editing and tailored captions", "Content created using your existing property photography and videography", "Managed scheduling and publishing across up to three social media platforms"],
    packages: [["Gold", 17500, "Five posts covering coming soon, new listing, video tour, successfully sold and client testimonial."], ["Platinum", 28500, "Nine posts, including everything in Gold, plus two additional videos, an open house invitation and reminder."]],
    // A set price per listing, no "From" and no "/ listing" (Danielle, 16 Dec).
    fixedPrice: true,
    closing: "Already booked your property photography and videography with us? We'll use the content from your shoot to create and deliver your campaign.",
  },
  {
    key: "social-media-marketing", name: "Social Media Marketing", subtitle: "Social Media Management", unit: "month",
    // Full, as the service has been since before the new name: waitlist only.
    openToNewClients: SOCIAL_SERVICES.find((s) => s.key === "social-media-management").openToNewClients,
    blurb: "A more comprehensive approach to your social media, combining your own video footage with professionally designed carousels and static posts. Our creative team takes care of content planning, video editing, design, captions, scheduling and publishing, building a consistent presence across your social media.",
    features: ["Quarterly strategy meetings and audience-focused content planning", "Monthly content calendars tailored to you and your business", "Professional video editing, bespoke artwork and caption writing", "Managed scheduling and publishing across Instagram and Facebook", "Monthly social media insights and performance report"],
    packages: pkgsOf("social-media-management", ["2 posts per week · 2 videos", "3 posts per week · 2 videos and 1 carousel", "5 posts per week · 2 videos, 2 carousels and 1 static post"]),
  },
];

/** Also social. Smaller, so shown smaller. Brochure p12. */
export const SOCIAL_EXTRAS = [
  {
    key: "property-marketing-campaign",
    name: "Property Marketing Campaign",
    summary: "A professionally planned social media campaign designed to maximise listing exposure.",
    /* Per listing, TEG brand/agent, from 16 Dec 2026 (was from £125 a month):
       the whole campaign for one listing, shared across up to 3 platforms. */
    from_pence: 17500, unit: "listing",
    packages: [
      { key: "pm-gold", name: "Gold", price_pence: 17500, posts: 5,
        includes: ["Coming soon", "New listing", "Video tour", "Successfully sold", "Client testimonial"] },
      { key: "pm-platinum", name: "Platinum", price_pence: 28500, posts: 9,
        includes: ["Coming soon", "New listing", "Video tour plus 2 additional videos", "Open house invitation and reminder", "Successfully sold", "Client testimonial"] },
    ],
  },
  {
    key: "profile-optimisation",
    name: "Profile Optimisation",
    summary: "A quarterly review to optimise your social profiles, branding and visibility across every platform.",
    from_pence: 15500, unit: "quarter",
  },
];

export const PRICE_NOTE =
  "Prices start from these figures and vary depending on your agency, your package and how much you need from us. Get in touch and we'll talk you through what fits.";

// ---- Lead kinds, CRM tags & pipeline stages --------------------------------
// stage values are FREE-TEXT (the smm_leads.stage column has no CHECK constraint).
export const LEAD = {
  brochure:  { kind: "brochure",  tag: "Brochure Download", stage: "brochure_downloaded" },
  discovery: { kind: "discovery", tag: "Discovery Call",    stage: "discovery_call_booked" },
  enquiry:   { kind: "enquiry",   tag: "General Enquiry",   stage: "general_enquiry" },
  /* Social Media Management has no capacity, so the ask is to be told when a
     space opens rather than to buy. A stage of its own in front of Inquiry, as
     Dani described it — and the CRM tag below is permanent, so how someone
     arrived survives them moving down the board.

     Not to be confused with /waitlist/register, which is the CANCELLATION list
     for a fully-booked videography session. Different table, different email,
     different thing. */
  waitlist:  { kind: "waitlist",  tag: "SMM Waitlist",      stage: "waitlist" },
};

/* Where a waitlist sign-up came from. Recorded on the lead so we can tell which
   funnel is working. Three eventually: the public site, the member hub's Your
   SMM page, and a link in a marketing email. */
export const WAITLIST_SOURCES = ["website", "hub", "email"];

/** The CRM tag that says what they want. Kept here so every funnel agrees. */
export const WAITLIST_INTEREST_TAG = "Interest: Social Media Management";

// ---- Password policy (shared) ----------------------------------------------
// Brief: min 8 chars incl. at least one number and one special character.
// NOTE (Phase 0 decision): applied to SMM forms now. Flipping the videography
// flow (currently min-8 only) to this rule is a separate, explicit change —
// pending James's confirmation of "site-wide".
export const PASSWORD_RULE = {
  minLength: 8,
  // 8+ chars, ≥1 digit, ≥1 non-alphanumeric
  regex: /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
  helpText:
    "Use at least 8 characters, including one number and one special character.",
};

export function validatePassword(pw) {
  return PASSWORD_RULE.regex.test(String(pw || ""));
}

// ---- Helper text under password fields (per brief) -------------------------
export const ACCOUNT_HELP = {
  brochure:
    "Create a TMKE account to manage your downloads, templates, and bookings in one place.",
  discovery:
    "We'll create your TMKE account at this step so your call details, documents, and any future bookings are all in one place.",
  enquiry:
    "Create a TMKE account to manage your enquiries, downloads, and bookings in one place.",
};

// ---- Page copy (Slides 2–4) ------------------------------------------------
export const COPY = {
  positioning: {
    /* The three on the opening. Dani's wording, 7 Oct — verbatim. */
    headline: "Reach That Matters",
    body:
      "Going viral sounds great. But millions of views from people who will never buy, sell or let a property through you won\u2019t grow your business. What matters is being consistently visible to the right people, in the right place, at the right time. Your local market, your audience, your community.",
    pillars: [
      {
        title: "Property first, always.",
        body:
          "TMKE works exclusively in the property sector. We understand the market, the audience and what resonates, so there\u2019s no learning curve or applying tactics borrowed from industries that work completely differently. Everything we create is built around property, your business and the people you actually want to reach.",
      },
      {
        title: "One account manager.",
        body:
          "You\u2019ll work with one dedicated account manager who owns your strategy, content and account growth from day one. They\u2019ll get to know your brand, your tone and your market, giving you one consistent point of contact who understands your business and works as an extension of your team.",
      },
    ],
  },
  whatWeDo: {
    headline: "What we do, and how we do it.",
    body:
      "We plan, create, and manage your social media so it's consistent, considered, and built around your business. Everything, strategy, content, captions, scheduling, engagement, and reporting, is handled by your account manager, tailored to your brand and your local market.",
    chooseLine: "Choose the level of support that fits where you are right now:",
  },
  whatGoodLooksLike: {
    headline: "Social Media Marketing",
    body:
      "Shot and Scheduled covers content creation and scheduling, while you stay in control of your accounts, engagement and listings. It's ideal if you want a consistent flow of professionally made content without handing over your whole social presence. You keep the flexibility to post, reply and manage things day to day, while we handle the time-consuming content production. Social media management goes further. One account manager takes ownership of the strategy, content, engagement and reporting, and runs your accounts for you.",
    cta: "See Our Work",
  },
  ctas: {
    brochure: {
      title: "Download a Brochure",
      body:
        "Everything you need to know about our social media management services, in one place. Download our services brochure for a full breakdown of what's included, how it works, and what it costs.",
    },
    call: {
      title: "Book a Call",
      body:
        "Not sure which package is right for you, or want to talk it through before committing? Book a call with our team and we'll help you figure out the best fit for your business, your budget, and your goals.",
    },
    contact: {
      title: "Get in Touch",
      body:
        "Prefer to drop us a message first? Fill in the form below and we'll come back to you within one working day. No pressure, no obligation — just a straightforward conversation about what you need.",
    },
  },
  privacyLine: "By submitting this form you agree to our Privacy Policy.",
};

// ---- External resources ----------------------------------------------------
export const PRIVACY_URL = "/privacy";
// The TMKE services brochure (social media; the videography one lives in
// videography-config.js). Direct link to the file — the fallback the form uses
// if the Worker didn't hand back its own download URL.
export const BROCHURE_URL = "https://assets.tmke.co.uk/TMKE%20SMM/TMKE%20-%20Services%20Brochure%202026.pdf";
