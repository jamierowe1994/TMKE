// Who runs what, beyond management (Dani, 9 Nov 2026).
//
// Management (Danielle and Sam; admins.is_management) do everything with money.
// Videography is run by Danielle, Sam and Jack: Jack raises, edits drafts of and
// sends a shoot's invoices, and can release a shoot before payment. Marking paid,
// voiding, reissuing, Invoicing and Revenue stay with management. Social media is
// Danielle, Sam and Abbie, and works through its own pages.
//
// Read by the Videography page and by the Worker, which enforces it.
export const VIDEOGRAPHY_INVOICERS = ["jack@tmke.co.uk"];

export const isVideographyInvoicer = (email) => VIDEOGRAPHY_INVOICERS.includes(String(email || "").trim().toLowerCase());

// Who a Done For You post can be sent to for approval (Danielle, 8 Dec 2026).
// Their admin sign-in addresses: the bell only shows a notification to the
// address it was written to.
// `quick`: Danielle and Sam can also approve a post waiting for them straight
// from its pop-out in the admin centre, without the email or its page
// (Danielle, 19 Dec 2026). Abigail approves from her email or Review this post.
export const DFY_REVIEWERS = [
  { key: "abigail", name: "Abigail", email: "abigail.saunders@themarketingexperts.co.uk" },
  { key: "sam", name: "Sam", email: "samantha@themarketingexperts.co.uk", quick: true },
  { key: "danielle", name: "Danielle", email: "danielle@tmke.co.uk", quick: true },
];
export const dfyQuickApprover = (email) => DFY_REVIEWERS.some((r) => r.quick && r.email === String(email || "").trim().toLowerCase());

// Who a brand shoot's hours and travel go to (Danielle, 8 Dec 2026).
// Who hears about a Done For You client (Danielle, 14 Dec 2026). A new
// sign-up goes to Danielle, Sam and Angel; a returned questionnaire to
// Danielle and Angel. Each gets an email and a line in their bell.
const dfyWho = (key) => DFY_REVIEWERS.find((r) => r.key === key).email;
export const DFY_ANGEL = "angel@themarketingexperts.co.uk";
export const DFY_SIGNUP_TO = [dfyWho("danielle"), dfyWho("sam"), DFY_ANGEL];
export const DFY_STORY_TO = [dfyWho("danielle"), DFY_ANGEL];
// Someone joins the Done For You waitlist: Danielle and Sam (21 Dec 2026).
export const DFY_WAITLIST_TO = [dfyWho("danielle"), dfyWho("sam")];
export const BRAND_HOURS_TO = DFY_REVIEWERS.find((r) => r.key === "sam").email;
