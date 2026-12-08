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
export const DFY_REVIEWERS = [
  { key: "abigail", name: "Abigail", email: "abigail.saunders@themarketingexperts.co.uk" },
  { key: "sam", name: "Sam", email: "samantha@themarketingexperts.co.uk" },
  { key: "danielle", name: "Danielle", email: "danielle@tmke.co.uk" },
];

// Who a brand shoot's hours and travel go to (Danielle, 8 Dec 2026).
export const BRAND_HOURS_TO = DFY_REVIEWERS.find((r) => r.key === "sam").email;
