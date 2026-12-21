/* The Done For You waitlist page (src/pages/waitlist/done-for-you.astro).
   Everything it says lives here. The price is in PRICES only. One subscription at
   £99 + VAT a month from 21 Dec 2026 (was £79 from 14 Dec); the monthly add-on was dropped. */

export const PRICES = {
  subscription: { price: "£99", per: "+ VAT / month", term: "Rolling monthly subscription" },
};

export const DFY = {
  title: "Done For You Waitlist — TMKE",
  description: "Done For You launches in January 2027 with only 6 spaces. Every month, our creative team personalises ten of your Content Calendar posts and schedules them for you. Join the waitlist now.",
  og: "/assets/signup/1.webp",
  hero: { src: "/assets/signup/dfy-hero-phone.webp", alt: "A phone showing an agent's Instagram grid of personalised posts" },

  eyebrow: "Coming in January",
  board: "Done For You",
  boardLink: "Join the waitlist",

  /* The board's showcase (Danielle, 14 Dec): hovering the board swaps the
     embossed name for January's ten posts as they come in the Content
     Calendar, then each one turns into the version our team made for an
     agent (Alex Mercer, a made-up agent). Pictures are
     public/assets/dfy-waitlist/before-NN.webp and after-NN.webp, made from
     the full-size PNGs in docs/done-for-you-waitlist. `order` is the order
     the tiles change in. */
  showcase: {
    alt: "Ten January Content Calendar templates, each changing into the version personalised for an agent.",
    count: 10,
    order: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], // reading order: top row left to right, then down (Danielle, 14 Dec)
  },

  // Section 2: the offer under its photo (Danielle, 14 Dec).
  featureLabel: "Done For You",
  heading: "Your Content Calendar, Taken Care Of.",
  meta: "Launching January 2027",
  featureBody: [
    "You already have access to your brand's monthly Content Calendar. With Done For You, we take it a step further, turning that content into something that's genuinely personal to you, your business and your local area.",
    "Every month, our creative team personalises ten posts from your Content Calendar, adapting the artwork, photography and captions before scheduling them across Facebook and Instagram. You'll retain full visibility of your content without having to spend time creating, editing or posting it yourself.",
    "We're launching in January with just six spaces, allowing our team to give each agent the time and attention their marketing deserves.",
  ],
  button: "Join the waitlist",

  brands: ["The Property Experts", "Prestige Property Experts", "The Letting Experts"],

  panel: {
    heading: "Join the Done For You Waitlist",
    sub: "Tell us who you are and which brand you're with, and we'll email you with the next steps.",
    brand: "Your brand",
    submit: "Join the waitlist",
    privacy: "We'll only use your details to manage the waitlist and contact you about Done For You.",
  },

  messages: {
    left: "{place} spaces left",
    leftOne: "1 space left",
    full: "Reserve list open",
    chooseBrand: "Choose your brand.",
    sending: "Joining…",
    offline: "That didn't go through. Please try again.",
    closed: "The waitlist isn't open yet, so please check back soon.",
    // Danielle's wording, 21 Dec. Each item is a paragraph.
    space: { heading: "You're on the Waitlist", line: [
      "Thanks for joining the waitlist for our Done For You Content Calendar monthly subscription service.",
      "We'll email you as soon as a space becomes available, with everything you need to know about getting started.",
      "In the meantime, if you have any questions about the service, please don't hesitate to get in touch at hello@themarketingexperts.co.uk.",
    ] },
    reserve: { heading: "You're on the Reserve List", line: "All {spaces} spaces have been taken, so you're on the reserve list, which we keep in order. We've sent you a confirmation email from hello@tmke.co.uk." },
    already: { heading: "You're Already on the List", line: "That email is already on the waitlist, at number {place}." },
  },

  // Section 3: how it works (Danielle, 14 Dec).
  steps: {
    label: "How It Works",
    heading: "Getting to Know You.\nThen Getting to Work.",
    intro: "Good marketing should feel like it comes from you.\nThat's why we take the time to understand your business before we start creating your content.",
    items: [
      { title: "Getting Started", body: "Once you've subscribed, we'll guide you through a short, one-time onboarding process to collect everything we need to personalise your marketing.", short: "We'll guide you through our onboarding process, gathering everything we need to personalise your content." },
      { title: "Getting to Know You", body: "Tell us about your business, your local area, your experience and your journey as an agent. You'll also have the opportunity to upload your own photography and visual content.", short: "Tell us about yourself, your business and your local area, with the option to upload your photography." },
      { title: "Making It Yours", body: "Each month, our creative team selects ten posts from your brand's Content Calendar, covering educational, community, personal and service-led content. We personalise the designs and captions using the information you've shared with us.", short: "Each month, we personalise ten posts from your Content Calendar, tailoring the artwork and captions to you." },
      { title: "Keeping You in the Loop", body: "Your personalised posts and captions are added to your Marketing Planner, giving you full visibility of what's scheduled and the opportunity to review your content before it goes live.", short: "View your personalised posts and captions in your Marketing Planner before they go live." },
      { title: "From Calendar to Social", body: "We take care of scheduling and publishing your content across your connected Instagram and Facebook accounts, keeping your social media moving consistently throughout the month.", short: "We take care of scheduling and publishing your content across your connected Facebook and Instagram accounts." },
    ],
  },

  // Section 4: the one subscription (Danielle, 14 Dec).
  subscription: {
    label: "Your Subscription",
    name: "Done For You",
    summary: "Professional, personalised social media content every month, with the creative work and scheduling taken care of by our team.",
    includesLabel: "What's included",
    includes: [
      "Ten professionally personalised posts every month",
      "Two reels, four static posts and four carousels each month",
      "Content tailored to you, your business and local area",
      "Personalised artwork and social media captions",
      "Integration of your own photography and content",
      "Content review before publishing",
      "Managed scheduling and publishing",
      "Everything in Content Calendar Plus",
      "Full access to our previous content library",
      "Advanced training courses and masterclasses",
    ],
  },

  // Section 5: more than just content, with the 3 by 2 grid (Danielle, 14 Dec).
  more: {
    label: "More Than Just Content",
    heading: "Everything You Need to Keep Showing Up.",
    intro: [
      "Your Done For You subscription goes beyond ten personalised posts. With everything in Content Calendar Plus included, you'll have access to the tools, resources and training to manage the rest of your marketing alongside the content we create for you.",
      "One subscription, one place to manage your content and a creative team supporting you every month.",
    ],
    button: "Join the waitlist",
    tiles: [
      { key: "Personalise", line: "Ten posts tailored to you and your area every month.", img: "/assets/signup/dfy-tile-personalise.webp" },
      { key: "Photography", line: "Your own images, incorporated into your content.", img: "/assets/signup/dfy-tile-photography.webp" },
      { key: "Captions", line: "Written around you, your business and your area.", short: "Written around you and your business.", img: "/assets/signup/dfy-tile-captions.webp" },
      { key: "Review", line: "See your content before it goes live.", img: "/assets/signup/dfy-tile-review.webp" },
      { key: "Plan", line: "Full visibility of your upcoming content.", img: "/assets/signup/dfy-tile-plan.webp" },
      { key: "Publish", line: "Scheduling and posting taken care of.", img: "/assets/signup/dfy-tile-publish.webp" },
    ],
  },
};
