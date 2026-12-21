// The Done For You agreement (draft, 21 Dec 2026). Signed on the invite page
// before the first payment: read the terms, tick, type their name (as the
// Videography booking does). Written from the Videography booking terms
// (src/lib/videography-config.js) and the process agreed with Danielle on
// 21 Dec (docs/done-for-you-process). A plain-English working draft for
// TMKE's solicitor to confirm, like the Videography terms.
//
// `p` is a string or an array of paragraphs and may contain <strong>.
// `confirm` marks wording Danielle still needs to decide; it is shown
// highlighted in the draft and must be gone before the agreement goes live.

export const DFY_AGREEMENT_VERSION = "draft-2026-12-21";
export const DFY_AGREEMENT_TITLE = "TMKE — Done For You Content Calendar Subscription Agreement";
export const DFY_AGREEMENT_NOTE = "A plain-English summary of how we work together, written to set clear expectations. This is a working draft for review — the final wording will be confirmed by TMKE and takes precedence.";

export const DFY_AGREEMENT = [
  { h: "Your subscription", p: [
    "Our Done For You Content Calendar subscription service is a <strong>rolling monthly subscription</strong> with no minimum term.",
    "Each month, our creative team personalises <strong>ten posts</strong> from your brand's Content Calendar, tailoring the artwork and captions to you and your business, and schedules them to your linked Facebook and Instagram accounts.",
  ] },
  { h: "Who it's for", p: [
    "Done For You is available to agents of The Property Experts and Prestige Property Experts. If you're an agent with more than one brand, your subscription covers <strong>one brand only</strong>, which you confirm when you sign up.",
  ], confirm: "If an agent leaves their brand, does their subscription end at the end of their last paid month?" },
  { h: "Price & payment", p: [
    "Your subscription is <strong>£99 + VAT per month</strong>.",
    "Your first payment is taken when you sign this agreement and covers your first month. After that, payment is taken on the <strong>22nd of each month</strong> for the following month, from the card you used to sign up.",
  ], confirm: "How much notice of a price change: 30 days?" },
  { h: "When you start", p: [
    "If you sign and pay by the <strong>22nd</strong> of the month, your content starts the following month. This gives us time to get to know you and prepare your first posts.",
    "For January 2027 only, you need to sign and pay by <strong>28 December 2026</strong>. Your first month may be a little lighter at the start while we get to know you, with more posts towards the end of the month.",
  ] },
  { h: "Getting started", p: [
    "Once your payment is confirmed, we'll send your onboarding details. You'll tell us about yourself, your business and your local area, with the option to upload your photography, and link your Facebook and Instagram accounts.",
    "We start creating your posts once onboarding is complete. If it's completed late, your first posts may start later in the month.",
  ], confirm: "Is the monthly fee the same if posts start later because onboarding was finished late?" },
  { h: "Your content each month", p: [
    "Each month we'll email you the plan for the month ahead. Our creative team then personalises your posts and checks them before they're scheduled.",
    "Every Friday, we'll email you to let you know that your posts for the week ahead are ready to view in your Marketing Planner and Done For You area.",
  ] },
  { h: "Changes to your posts", p: [
    "If you'd like us to make a change, open the relevant post and select <strong>'Notice something wrong?'</strong> to let our creative team know. We'll update details such as wording, photos and information about you and your business.",
  ], confirm: "How long before a post goes out must a change be asked for: 24 hours? And are the month's chosen posts and their designs fixed?" },
  { h: "What we need from you", p: [
    "Please make sure the information you give us is accurate and up to date, and let us know if anything changes, such as your contact details or office.",
    "Any photos or content you send us must be yours to use, with the permission of anyone who appears in them.",
    "Your Facebook and Instagram accounts need to stay linked for us to publish your posts. If they're disconnected, for example after a password change, we'll let you know, but we can't publish until they're linked again, and posts missed for this reason aren't refunded.",
  ] },
  { h: "Use of content", p: [
    "You receive a licence to use your personalised posts for your own marketing. TMKE retains ownership of the Content Calendar templates and designs they're built from.",
    "Your photography remains yours. You give us permission to use it to create your content while you're subscribed.",
  ], confirm: "Can agents keep using their posts after they leave? And may TMKE show their posts as examples of our work, as the Videography terms allow?" },
  { h: "Cancelling", p: [
    "You can cancel at any time from your account or by letting us know in writing. To stop the following month's payment, please cancel by the <strong>20th</strong> of the month. If you cancel after the 20th, the next month's payment is taken and that month's posts are delivered.",
    "After your last paid month, your final posts go out as planned, your Facebook and Instagram accounts are unlinked from our scheduling, and your subscription returns to the Content Calendar included with your brand.",
  ], confirm: "Which email address for cancelling in writing?" },
  { h: "Missed payments", p: [
    "If a payment doesn't go through, we'll let you know and try again each day until the last working day of the month. If it still hasn't been paid by then, your subscription is cancelled and your space is offered to another agent on our waitlist.",
  ], confirm: "Do we keep creating next month's posts while a payment is being retried?" },
  { h: "Liability & circumstances beyond our control", p: [
    "TMKE is not liable for delays or missed posts caused by circumstances beyond our reasonable control, including outages or changes at Facebook, Instagram or our scheduling partners. We can't guarantee particular results, such as reach, engagement or enquiries. Our total liability is limited to the fees paid for the affected month.",
  ] },
  { h: "Data & governing law", p: "We handle your details in line with our privacy policy and only to deliver and support your subscription. This agreement is governed by the laws of <strong>England &amp; Wales</strong>." },
];

export const DFY_AGREEMENT_SIGN = "I have read and agree to the Done For You Content Calendar Subscription Agreement above.";
