// Made by docs/strategy-guide-2027/make-catalogue.mjs on 2026-12-23 from the site's own prices. Don't edit by hand.
export const CATALOGUE = {
  "planner": {
    "name": "Marketing Planner",
    "member": true,
    "spend": "business"
  },
  "training": {
    "name": "Training resources",
    "member": true,
    "spend": "business"
  },
  "your_packs": {
    "name": "Your template packs",
    "pence": null,
    "spend": "business"
  },
  "print_studio": {
    "name": "Your print packs",
    "pence": null,
    "spend": "business",
    "includes": [
      "print designs made for their brand, such as canvassing cards, leaflets and brochures",
      "personalised in the Studio and downloaded as a print-ready PDF",
      "sent to the printer of their choice, so the printing itself is paid for separately"
    ]
  },
  "content_calendar": {
    "name": "Content Calendar",
    "pence": null,
    "spend": "business"
  },
  "content_calendar_plus": {
    "name": "Content Calendar Plus",
    "pence": 1200,
    "unit": "month",
    "spend": "business",
    "covers": [
      "content_calendar"
    ],
    "includes": [
      "Everything in your existing Content Calendar",
      "Direct scheduling and publishing to Instagram and Facebook",
      "Your own personalised Content Calendar",
      "Full library of previously released content",
      "Additional training and social media strategy courses"
    ]
  },
  "done_for_you": {
    "name": "Done For You",
    "pence": 9900,
    "unit": "month",
    "spend": "business",
    "covers": [
      "content_calendar",
      "content_calendar_plus"
    ],
    "includes": [
      "Everything in Content Calendar Plus",
      "Ten professionally personalised posts every month",
      "Tailored content and captions",
      "Social media scheduling and publishing",
      "Advanced training courses and masterclasses"
    ],
    "waitlist": true
  },
  "property_pack": {
    "name": "The Property Pack",
    "pence": 2400,
    "unit": "one-off",
    "spend": "business"
  },
  "property_campaign": {
    "name": "Property Marketing Campaigns",
    "pence": 17500,
    "from": true,
    "unit": "listing",
    "spend": "property",
    "includes": [
      "A dedicated social media campaign for your individual listing",
      "Content planning aligned with your property's marketing timeline",
      "Professional artwork, video editing and tailored captions",
      "Content created using your existing property photography and videography",
      "Managed scheduling and publishing across up to three social media platforms"
    ]
  },
  "property_videography": {
    "name": "Property Videography & Photography",
    "pence": 59000,
    "from": true,
    "unit": "property",
    "spend": "property"
  },
  "shot_and_scheduled": {
    "name": "Shot and Scheduled",
    "pence": 52500,
    "from": true,
    "unit": "month",
    "spend": "business",
    "includes": [
      "Quarterly strategy meeting, content planning and videography brief",
      "Quarterly filming session in our purpose-built Content Studio",
      "Professional video editing and personalised caption writing",
      "Weekly scheduling and publishing across Instagram, Facebook and TikTok",
      "Monthly social media insights and performance report"
    ]
  },
  "social_media_management": {
    "name": "Social Media Marketing",
    "pence": 65500,
    "from": true,
    "unit": "month",
    "spend": "business",
    "covers": [
      "content_calendar",
      "content_calendar_plus",
      "done_for_you",
      "shot_and_scheduled"
    ],
    "includes": [
      "Quarterly strategy meetings and audience-focused content planning",
      "Monthly content calendars tailored to you and your business",
      "Professional video editing, bespoke artwork and caption writing",
      "Managed scheduling and publishing across Instagram and Facebook",
      "Monthly social media insights and performance report"
    ],
    "waitlist": true
  }
};
