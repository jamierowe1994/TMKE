/* The marketing calendar's activities (Dani, 15 Oct 2026).

   The Planner is a marketing calendar, not only a content calendar: a member
   plans everything an estate agent's marketing involves, from the day they
   sit down to plan their posts to the day they drop leaflets or open a house.

   Categories, and the activities within them, are in working order: plan,
   then create, then do. Each activity says which fields its form asks for,
   whether its 8am reminder is ticked by default (only the time-sensitive
   ones: posting, and a property shoot), and the checklist it starts with.

   Stored on calendar_items / training_calendar_items (supabase/
   calendar_activities.sql): `activity` is the key, `details` holds the
   activity's own fields, `checklist` its items, `end_date` a run's last day.

   `afterDates` puts a field straight after the date and time; `buttons` are
   links shown as buttons after the dates (print: the packs, a new design).
   `line` is the one sentence under the title saying what the activity is
   (Dani, 17 Oct). A campaign whose checklist has a "... posts created and
   planned" step gets Design a post (schedule.astro, Danielle, 13 Dec). `checklistFirst` puts the checklist straight after the
   dates (campaigns); `noChecklist` leaves it off (a follow-up has a contact).

   Two flags:
     book   something we film: choosing it offers Book with TMKE (what's
            included, the brochure, and Book now, which opens the website's
            own booking form inside the calendar: src/components/
            VideographyBooking.astro, member mode) or adding it as a day
            yourself. Once booked with us, the booking appears on the calendar
            by itself (from Bookings). One item each since 16 Oct, not a
            "Book ..." item and a day item.
     teg    shown to agents of The Experts Group only (guide-audience.js).
   Names are in Title Case (Dani, 15 Oct). */

export const CATEGORIES = [
  { key: "content",  label: "Content & Social",     colour: "#371e28" },
  { key: "print",    label: "Print & Canvassing",   colour: "#2f5d62" },
  { key: "business", label: "Business & Community", colour: "#465a86" },
  { key: "property", label: "Property Marketing",   colour: "#8c5f37" },
  { key: "campaigns", label: "Campaigns",           colour: "#5f6a35" },
  { key: "other",    label: "Something Else",       colour: "#62666e" },
];

/* Field kinds the form knows how to draw:
     text      a line of text              (details[key])
     area      a few lines                 (details[key])
     number    a number                    (details[key])
     endDate   the last day of a run       (end_date)
     endTime   the time an event ends      (details.end_time)
     platform  where it runs (a choice)    (details.platform)
     printDesign   one of your print designs, optional   (details.design_id)
     linkedDesigns any of your designs, several          (details.design_ids)
     printDesigns  print designs, several              (details[key])
     campaignLink  one of their campaigns       (details.campaign_id); the
               campaign lists what's linked to it
     planMonth the month a session plans   (details.plan_month, 'YYYY-MM')
     files     uploads and links, several   (details[key]: [{ kind: "file",
               name, path, size, mime } | { kind: "link", url }]). Files go to
               the private calendar-files bucket (supabase/calendar_files.sql)
               and open through a short-lived link.
   Every activity also has its date, an optional time (unless `timeRequired`),
   notes, a checklist and the reminder tickbox. `title` names the field whose
   value becomes the entry's title on the calendar. */
// Where an email goes out from (Danielle, 14 Dec): mailing tools and agency CRMs.
export const EMAIL_PLATFORMS = ["Mailchimp", "Rex", "Reapit", "Alto", "Street", "Loop", "Outlook or Gmail", "Other"];
export const ACTIVITIES = [
  // Content & Social
  { key: "content_planning", category: "content", label: "Content Planning",
    line: "Take some time out to plan your social media content for the month.",
    // The session opens that month's content plan (/account/content-plan).
    title: null, fields: [
      { key: "plan_month", kind: "planMonth", label: "Planning for", afterDates: true },
    ] },
  { key: "social_post", category: "content", label: "Social Media Post",
    line: "A post going out on your social media, with its caption and design ready.",
    reminder: true, timeRequired: true, social: true },
  { key: "content_studio", category: "content", label: "Content Studio Session",
    line: "Your session in our Content Studio, filming content that's ready to post.", teg: true,
    book: { blurb: "Book a session in our Content Studio and leave with content that's ready to post.",
      discover: "Discover our studio", logs: [{ label: "Add a studio booking" }],
      info: "https://www.themarketingexperts.co.uk/videography#vp-studio", brochure: "https://assets.tmke.co.uk/TMKE%20-%20Videography%20Services.pdf", book: [{ service: "content-studio", label: "Book now" }] },
    // Date, time, then where (Dani, 16 Oct). A booking with us brings the
    // studio's own address.
    reminder: true, timeRequired: true, title: null, fields: [
      { key: "address", kind: "text", label: "Address", optional: true, afterDates: true },
    ] },
  { key: "agent_filming", category: "content", label: "Agent Filming Day",
    line: "Your day of filming with us, on camera for your social media.",
    book: { blurb: "Book a day of filming with you on camera: presenter-led content for your social media.",
      discover: "Discover videography packages", logs: [{ label: "Add a filming day" }],
      info: "https://www.themarketingexperts.co.uk/videography#vp-agent", brochure: "https://assets.tmke.co.uk/TMKE%20-%20Videography%20Services.pdf", book: [{ service: "agent", label: "Book now" }] },
    reminder: true, timeRequired: true, title: "location", fields: [{ key: "location", kind: "text", label: "Location", optional: true, afterDates: true }] },
  { key: "email_newsletter", category: "content", label: "Email / Newsletter",
    line: "An email to your contacts, such as your newsletter or a new listing.",
    title: "subject", fields: [
      { key: "subject", kind: "text", label: "Subject", required: true },
      // Where it's sent from (Danielle, 14 Dec).
      { key: "platform", kind: "platform", label: "Platform", optional: true, options: EMAIL_PLATFORMS },
      { key: "copy", kind: "files", label: "The copy", optional: true },
      // Who it's for, to refer back to; nothing is sent to them (Dani, 16 Oct).
      { key: "audience", kind: "area", label: "Your audience", optional: true, placeholder: "e.g. Sellers within two miles of CV22" },
      { key: "audience_files", kind: "files", label: "Audience details", optional: true },
    ] },
  { key: "paid_ads", category: "content", label: "Paid Advertising",
    line: "A paid campaign on social media or the portals, from the day it starts to the day it ends.",
    title: "campaign", fields: [
      { key: "platform", kind: "platform", label: "Platform" },
      { key: "campaign", kind: "text", label: "Campaign name", required: true },
      { key: "end_date", kind: "endDate", label: "End date", optional: true },
      { key: "budget", kind: "text", label: "Budget", optional: true, placeholder: "e.g. £150" },
    ] },

  // Print & Canvassing
  { key: "print_design", category: "print", label: "Create Print Design",
    line: "Set aside time to design your print marketing in the Studio, ready to order.",
    title: "purpose", buttons: [
      { href: "/account/studio#packs", label: "Open your print packs" },
      { href: "/account/editor?new=1", label: "Design a print asset" },
    ],
    fields: [
      { key: "purpose", kind: "text", label: "What it's for", required: true, placeholder: "e.g. Just sold card for Bilton" },
      { key: "files", kind: "files", label: "Files and links", optional: true },
    ] },
  { key: "print_order", category: "print", label: "Order Print Marketing",
    line: "Order your print marketing, so it arrives in time to go out.",
    title: "materials", fields: [
      { key: "materials", kind: "text", label: "Materials required", required: true, placeholder: "e.g. A5 canvassing cards" },
      { key: "quantity", kind: "number", label: "Quantity", optional: true },
      { key: "supplier", kind: "text", label: "Supplier", optional: true, placeholder: "e.g. Vistaprint, or your printer's website" },
      { key: "design_ids", kind: "printDesigns", label: "Print designs", optional: true },
      { key: "files", kind: "files", label: "Your own files and links", optional: true },
    ],
    buttons: [
      { href: "/account/studio#packs", label: "Open your print packs" },
      { href: "/account/editor?new=1", label: "Design a print asset" },
    ], },
  { key: "canvassing", category: "print", label: "Canvassing / Leaflet Drop",
    line: "Get your cards and leaflets through the doors in the area you want to win.",
    title: "area", fields: [
      { key: "area", kind: "text", label: "Area", required: true, placeholder: "e.g. Bilton, Rugby" },
      { key: "leaflets", kind: "number", label: "How many leaflets", optional: true },
      { key: "design_ids", kind: "printDesigns", label: "Designs you're taking", optional: true },
      { key: "files", kind: "files", label: "Your own files and links", optional: true },
    ],
    buttons: [
      { href: "/account/studio#packs", label: "Open your print packs" },
      { href: "/account/editor?new=1", label: "Design a print asset" },
    ], },

  // Property Marketing
  { key: "property_shoot", category: "property", label: "Property Photography or Filming",
    line: "The day the property is photographed or filmed.",
    book: { blurb: "Property photography and filming by TMKE: tours, Reels and stills that sell the home.",
      discover: "Discover our property packages",
      // Not always a shoot: they may be doing it themselves (Dani, 16 Oct).
      logs: [{ label: "Photography shoot", shoot: "Photography" }, { label: "Property videography", shoot: "Videography" }],
      info: "https://www.themarketingexperts.co.uk/videography#vp-property", brochure: "https://assets.tmke.co.uk/TMKE%20-%20Videography%20Services.pdf", book: [{ service: "property", label: "Book property filming" }, { service: "photography", label: "Book property photography" }] },
    reminder: true, title: "address", fields: [{ key: "address", kind: "text", label: "Property address", required: true }] },
  { key: "open_house", category: "property", label: "Open House / Property Event",
    line: "The day of an open house or event at a property.",
    timeRequired: true, title: "address", fields: [
      { key: "address", kind: "text", label: "Property address", required: true },
      { key: "end_time", kind: "endTime", label: "End time", optional: true },
      // A photo of the property fills the day's square on the calendar (Danielle, 13 Dec).
      { key: "photo", kind: "photo", label: "Photo of the property", optional: true },
      // An open house belongs to its campaign: linked both ways (Dani, 16 Oct).
      { key: "campaign_id", kind: "campaignLink", label: "Campaign", optional: true },
    ] },

  // Campaigns: a run of marketing towards one goal, each with its own steps
  // (Dani, 16 Oct). New Listing keeps the key property_launch, so launches
  // planned before the move are New Listing campaigns now.
  { key: "story_of_sale", category: "campaigns", label: "Story of the Sale",
    checklistFirst: true, socialPosts: ["Just sold", "Story of the Sale"],
    line: "Show how a sale happened, from going on the market to the keys, to win the next instruction.",
    title: "address", fields: [
      { key: "address", kind: "text", label: "Property address", required: true },
      { key: "end_date", kind: "endDate", label: "End date", optional: true },
      { key: "design_ids", kind: "linkedDesigns", label: "Linked designs", optional: true },
    ],
    phases: [
      { name: "Gather", when: "once the sale completes", steps: [
        ["Seller happy for the story of their sale to be shared", "doneOn"],
        ["Sale details gathered: days on the market, viewings and offers"],
        ["Photos chosen, including the sold board", "files"],
        ["Testimonial from the seller", "files"] ] },
      { name: "Share", when: "the week after", steps: [
        ["Plan, create and schedule your social posts", "social"],
        // Canvassing cards, ordered with their dates, then the drop itself,
        // which goes on the calendar as its own entry (Danielle, 15 Dec).
        ["Just Sold canvassing cards designed for the street", "print"],
        ["Just Sold canvassing cards ordered and delivered", "order"],
        ["Canvassing or leaflet drop", "canvass"] ] },
    ] },
  { key: "property_launch", category: "campaigns", label: "New Listing Campaign",
    checklistFirst: true, socialPosts: ["Coming soon", "Just listed", "Video tour"],
    line: "Everything that goes into launching a property, from the photos to the portals.",
    title: "campaign", fields: [
      { key: "address", kind: "text", label: "Property address", required: true },
      { key: "campaign", kind: "text", label: "Campaign name", optional: true },
      { key: "end_date", kind: "endDate", label: "End date", optional: true },
      // The listing's photo; it shows on the calendar before a linked design's (Danielle, 13 Dec).
      { key: "photo", kind: "photo", label: "Photo of the property", optional: true },
      { key: "design_ids", kind: "linkedDesigns", label: "Linked designs", optional: true },
    ],
    // The shoot first: booked with us or done yourself, the seller told what
    // to expect, and what's needed from it planned (Danielle, 15 Dec).
    phases: [
      { name: "Shoot", when: "once you're instructed", steps: [
        ["Property photography booked", "shoot"],
        ["Seller advised on what happens on the day and how to get the home ready", "doneOn"],
        ["Shot list planned: photos, videos and where they'll be used", "shotlist"] ] },
      { name: "Prepare", when: "before it goes live", steps: [
        ["Photos edited", "files"],
        ["Video and virtual tour ready (optional)", "files"],
        ["Floor plan created", "files"],
        ["Property description written", "files"] ] },
      { name: "Launch", when: "the day it goes live", steps: [
        ["Listing live on the portals", "doneOn"],
        ["Plan, create and schedule your social posts", "social"],
        ["Email sent to your buyer list", "email"] ] },
      { name: "Canvass", when: "the week after", steps: [
        ["Canvassing cards designed", "print"],
        ["Canvassing cards ordered", "order"],
        ["Canvassing or leaflet drop", "canvass"] ] },
    ] },
  { key: "open_house_campaign", category: "campaigns", label: "Open House Campaign",
    checklistFirst: true, socialPosts: ["Announcement", "Reminder", "On the day", "Thank you"],
    line: "The marketing that fills an open house: the announcement, invitations, reminders and follow-up.",
    title: "address", fields: [
      { key: "address", kind: "text", label: "Property address", required: true },
      { key: "end_date", kind: "endDate", label: "End date", optional: true },
      // Linked to the listing's New Listing campaign, which then shows it (Danielle, 14 Dec).
      { key: "campaign_id", kind: "campaignLink", label: "New Listing campaign", optional: true, only: ["property_launch"], none: "Not linked" },
      { key: "design_ids", kind: "linkedDesigns", label: "Linked designs", optional: true },
    ],
    // The portals step came out on 14 Dec (Danielle): Rightmove has no open house feature.
    phases: [
      { name: "Plan", when: "two weeks before", steps: [
        ["Date and time agreed with the seller", "datetime"] ] },
      { name: "Promote", when: "the week before", steps: [
        // Every post in one step, its own screen (Danielle, 15 Dec): the
        // announcement, the reminder, on the day and the thank-you.
        ["Plan, create and schedule your social posts", "social"],
        // Canvassing cards, not invitation cards (Danielle, 15 Dec), ordered
        // and dropped as the other campaigns.
        ["Open house canvassing cards designed", "print"],
        ["Open house canvassing cards ordered", "order"],
        ["Canvassing or leaflet drop", "canvass"],
        ["Email sent to your buyer list", "email"] ] },
      { name: "After", when: "the week after", steps: [
        ["Follow-up calls after the event", "doneOn"] ] },
    ] },
  { key: "seasonal_campaign", category: "campaigns", label: "Seasonal Campaign",
    checklistFirst: true, socialPosts: ["Seasonal announcement", "Seasonal reminder"],
    line: "A campaign around a time of year, such as the spring market, the summer holidays or Christmas.",
    title: "occasion", fields: [
      { key: "occasion", kind: "text", label: "Season or occasion", required: true, placeholder: "e.g. Spring market" },
      { key: "end_date", kind: "endDate", label: "End date", optional: true },
      { key: "design_ids", kind: "linkedDesigns", label: "Linked designs", optional: true },
    ],
    phases: [
      { name: "Plan", when: "a month before", steps: [
        ["Seasonal message decided"] ] },
      { name: "Create", when: "three weeks before", steps: [
        ["Plan, create and schedule your social posts", "social"],
        ["Seasonal canvassing cards designed", "print"],
        ["Profile and cover images updated for the season", "doneOn"] ] },
      { name: "Send", when: "as the season starts", steps: [
        // Ordered with its dates, then the drop, as Story of the Sale (Danielle, 15 Dec).
        ["Seasonal canvassing cards ordered and delivered", "order"],
        ["Canvassing or leaflet drop", "canvass"],
        ["Email sent to your contacts", "email"] ] },
    ] },

  // Business & Community
  { key: "local_event", category: "business", label: "Local Event / Networking",
    line: "A local event or networking, getting your name known in the area.",
    title: "event", fields: [
      { key: "event", kind: "text", label: "Event name", required: true },
      { key: "location", kind: "text", label: "Location", optional: true },
      { key: "files", kind: "files", label: "Documents and links", optional: true },
    ] },
  { key: "review_request", category: "business", label: "Request a Testimonial",
    line: "Ask a happy client for a testimonial while the move is fresh.",
    // A message to send, not a list to tick (Dani, 16 Oct): three tones, as
    // an email or a WhatsApp, filled in from the brand kit.
    noChecklist: true, title: "client", fields: [
      { key: "client", kind: "text", label: "Client or property", required: true },
      { key: "message", kind: "testimonial", label: "Your message", afterDates: true },
    ] },
  { key: "follow_up", category: "business", label: "Marketing Follow-Up",
    line: "Follow up on your marketing: a lead, a campaign or a conversation.",
    // A contact rather than a checklist (Dani, 16 Oct).
    noChecklist: true, title: "contact_name", fields: [
      { key: "contact_name", kind: "text", label: "Contact name", optional: true },
      { key: "contact_address", kind: "text", label: "Address", optional: true },
      { key: "contact_reach", kind: "text", label: "Phone or email", optional: true },
    ] },
  { key: "other", category: "other", label: "Something Else",
    line: "Anything else in your marketing that you want on the calendar.",
    title: "title", fields: [
      { key: "title", kind: "text", label: "Title", required: true },
      { key: "files", kind: "files", label: "Files and links", optional: true },
    ] },
];

/* Campaigns as a recipe (Danielle, 14 Dec): `phases` puts the steps in the
   order they're done, each with what it asks for when it's opened:
   datetime (date, start, end), posts (linked designs, a post on the
   calendar, Design a post), print (a print design), doneOn (the date it was
   done), files (uploads and links, Danielle, 14 Dec), order (ordered on,
   delivery due, supplier, how many), canvass (area, leaflets, date and time,
   which puts a Canvassing / Leaflet Drop on the calendar), shoot (book it
   with us in a new tab, or a date for doing it yourself, which puts a
   Property Photography or Filming on the calendar), shotlist (photos and
   videos needed, and where they'll be used), email (subject, platform, date
   and time, which puts an Email / Newsletter on the calendar), all 15 Dec;
   social (every post of the campaign on a screen of its own: each with its
   platforms, Facebook groups, date and time, and design, carried into the
   Studio; 15 Dec); or nothing (a note). posts (designs and posts linked to
   one step) is from before the social step, for steps added by hand.
   Every step has a note. The checklist a new
   entry starts with is the phases' steps, in order. */
ACTIVITIES.forEach((a) => { if (a.phases) a.checklist = a.phases.flatMap((p) => p.steps.map((st) => st[0])); });
/* Steps renamed since entries were saved with them: an entry's old wording
   still finds its step, and takes the new wording when it's opened. */
export const STEP_RENAMES = {
  "Just Sold cards designed for the street": "Just Sold canvassing cards designed for the street",
  "Just Sold cards ordered and delivered": "Just Sold canvassing cards ordered and delivered",
  // New Listing's wording (Danielle, 15 Dec).
  "Video and virtual tour ready": "Video and virtual tour ready (optional)",
  "Floor plan ready": "Floor plan created",
  "Canvassing card designed": "Canvassing cards designed",
  // Canvassing cards throughout (Danielle, 15 Dec).
  "Invitation cards designed": "Open house canvassing cards designed",
  "Invitation cards delivered to the street": "Canvassing or leaflet drop",
  "Seasonal print design created": "Seasonal canvassing cards designed",
  "Print ordered and delivered": "Seasonal canvassing cards ordered and delivered",
  "Thank-you post and follow-up calls after the event": "Follow-up calls after the event",
  "Seller happy for the sale to be shared": "Seller happy for the story of their sale to be shared",
};
/* The post steps before every post went into one step (Danielle, 15 Dec):
   an entry that has one becomes a post on the social step, with its name. */
export const OLD_POST_STEPS = {
  "Story of the Sale post created and planned": "Story of the Sale",
  "Launch posts created and planned": "Just listed",
  "Announcement post created and planned": "Announcement",
  "Reminder post planned for the day before": "Reminder",
  "Seasonal posts created and planned": "Seasonal announcement",
  "Story of the Sale post created and scheduled": "Story of the Sale",
  "Launch posts created and scheduled": "Just listed",
  "Announcement post created and scheduled": "Announcement",
  "Reminder post scheduled for the day before": "Reminder",
  "Seasonal posts created and scheduled": "Seasonal announcement",
};
export const SOCIAL_STEP = "Plan, create and schedule your social posts";
export function stepOf(activityKey, text) {
  const a = activityOf(activityKey);
  text = STEP_RENAMES[text] || text;
  for (let i = 0; i < (a.phases || []).length; i++) {
    const st = a.phases[i].steps.find((x) => x[0] === text);
    if (st) return { phase: i, kind: st[1] || "" };
  }
  return { phase: -1, kind: "" };
}

export const PLATFORMS = ["Instagram", "Facebook", "LinkedIn", "TikTok", "Google", "Rightmove", "Zoopla", "Other"];

export const activityOf = (key) => ACTIVITIES.find((a) => a.key === key) || ACTIVITIES.find((a) => a.key === "social_post");
export const categoryOf = (key) => CATEGORIES.find((c) => c.key === key) || CATEGORIES[CATEGORIES.length - 1];

/* What an entry is called on the calendar: the activity's naming field, or
   the activity itself. */
export function entryTitle(activityKey, details) {
  const a = activityOf(activityKey);
  const v = a.title && details && String(details[a.title] || "").trim();
  return v || a.label;
}
