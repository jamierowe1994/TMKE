/* The Done For You waitlist's emails, wording in one place (Danielle, 21 Dec 2026).
   Every email in the joining part of the process lives here, so the copy can be
   changed in one file and Built-in emails › Done For You can preview each one.
   Her wording, 21 Dec. Terms: "our Done For You Content Calendar subscription
   service" for what we offer, "your Done For You Content Calendar subscription"
   for theirs; after the first mention, Done For You or your subscription.

   S is the house style strings { WRAP, H1, P, BTN } (index.js passes EM_*).
   {braces} are filled in when the email goes. A paragraph that is only [Text]
   is the button. */

const SIGN = "The TMKE Team";
const QUESTIONS = "If you've got any questions before getting started, please don't hesitate to get in touch.";

export const EMAILS = {
  // Sent automatically when they join.
  dfy_waitlist_joined: {
    when: "Automatically, once their details are submitted to the waitlist",
    subject: "You're on the 'Done For You' waitlist.",
    heading: "You're on the Waitlist.",
    body: [
      "Hi {first},",
      "Thanks for joining the waitlist for our Done For You Content Calendar subscription service.",
      "We'll be in touch as soon as we have a space available, with everything you need to know about getting started.",
      "In the meantime, if you have any questions about the service, please don't hesitate to get in touch.",
      SIGN,
    ],
  },
  // Sent when their status is moved to Invited.
  dfy_waitlist_invited: {
    when: "When their status is moved to Invited",
    subject: "Your Done For You space is available!",
    heading: "Your Space is Available",
    body: [
      "Hi {first},",
      "Thanks for joining the waitlist for Done For You. We're pleased to let you know that we have a space available on our Done For You Content Calendar subscription service, starting in {startMonth}.",
      "To confirm your place, please activate your monthly subscription of {price} + VAT using the link below by {deadline}.",
      "[Secure Your Place]",
      "Once your subscription is confirmed, we'll be in touch with your onboarding details so we can get to know a little more about your business and begin preparing your {startMonth} content.",
      QUESTIONS,
      "We're looking forward to working with you!",
      SIGN,
    ],
  },
  // Sent when their status is moved to At capacity.
  dfy_waitlist_capacity: {
    when: "When their status is moved to At capacity",
    subject: "A little update on Done For You",
    heading: "An Update on Your Waitlist Place",
    body: [
      "Hi {first},",
      "We wanted to give you a quick update on your Done For You Content Calendar subscription. We're currently at capacity, but you're still on our waitlist.",
      "As soon as a space becomes available, we'll be in touch with the details of how to get started.",
      "Thank you for your interest in Done For You. We hope to be working with you soon!",
      SIGN,
    ],
  },
  // Invited, but nothing done yet.
  dfy_invite_chase_1: {
    when: "Invited but no action taken: chaser 1",
    subject: "Ready to get started with Done For You?",
    heading: "Your Space is Waiting",
    body: [
      "Hi {first},",
      "Just a quick reminder that we've reserved a space for you on our Done For You Content Calendar subscription service, starting in {startMonth}.",
      "If you'd like to go ahead, you can secure your place by activating your monthly subscription using the link below.",
      "[Secure Your Place]",
      "If you've got any questions about the service or getting started, please don't hesitate to get in touch.",
      SIGN,
    ],
  },
  dfy_invite_chase_2: {
    when: "Invited but no action taken: chaser 2",
    subject: "A reminder to secure your Done For You space",
    heading: "There's Still Time to Get Started",
    body: [
      "Hi {first},",
      "There's still time to secure your place on our Done For You Content Calendar subscription service for {startMonth}.",
      "To confirm your place, please activate your subscription by {deadline}. After this date, we'll make the space available to another agent on our waitlist.",
      "[Secure Your Place]",
      "We'd love to work with you, so if you've got any questions before getting started, just let us know.",
      SIGN,
    ],
  },
  // Agreement signed, payment still to make.
  dfy_unpaid_chase_1: {
    when: "Agreement signed but payment outstanding: chaser 1",
    subject: "One last step to get started with Done For You",
    heading: "You're Almost There",
    body: [
      "Hi {first},",
      "Thanks for completing your agreement for our Done For You Content Calendar subscription service. All that's left to do is activate your monthly subscription of {price} + VAT.",
      "[Activate Your Subscription]",
      "Once we've received your payment, we'll send over your onboarding details so our creative team can start getting to know you and your business.",
      "We're looking forward to working with you!",
      SIGN,
    ],
  },
  dfy_unpaid_chase_2: {
    when: "Agreement signed but payment outstanding: chaser 2",
    subject: "Don't forget to confirm your Done For You space",
    heading: "Let's Get You Started",
    body: [
      "Hi {first},",
      "We've received your agreement for our Done For You Content Calendar subscription service, but your payment is still outstanding.",
      "To secure your space for {startMonth}, please complete your payment by {deadline} using the link below.",
      "[Activate Your Subscription]",
      "If we haven't received your payment by this date, we'll make the space available to another agent on our waitlist.",
      "If you're having any trouble completing your payment, please get in touch and we'll be happy to help.",
      SIGN,
    ],
  },
};

// To Danielle and Sam, by email and bell, when anyone joins.
export const TEAM = {
  subject: "{test}Done For You waitlist: {name} has joined",
  heading: "{name} Has Joined the Done For You Waitlist.",
  who: "{name} ({email}) joined on {when}. They're number {place} on the list.",
  brand: "Brand: {brand}.",
  matched: "They're an agent on {brand}, so they qualify.",
  unmatched: "We couldn't find them as an agent on {brand}, so please check them before inviting.",
  contact: "They're already one of our contacts.",
  noContact: "They aren't one of our contacts yet.",
  next: "Nothing else happens until you invite them from the Waitlist.",
  button: "Open the Waitlist",
  bell: "{test}{name} has joined the Done For You waitlist",
  bellBody: "{brand} · number {place}",
};

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fill = (t, V) => String(t).replace(/\{(\w+)\}/g, (_, k) => (V[k] ?? ""));
// The copy's straight apostrophes become curly ones in the email.
const html = (t, V) => esc(fill(t, V)).replace(/'/g, "&rsquo;");
// A smaller button than the house one (Danielle, 21 Dec): the later value wins.
const btn = (S) => S.BTN + "font-size:11px;padding:9px 18px;";

// One email from EMAILS. V: { first, startMonth, price, deadline, link }.
export function dfyMail(S, id, to, V) {
  const E = EMAILS[id];
  const body = E.body.map((t) => {
    const b = /^\[(.+)\]$/.exec(t);
    return b ? `<p style="${S.P}"><a href="${esc(V.link || "#")}" style="${btn(S)}">${html(b[1], V)}</a></p>` : `<p style="${S.P}">${html(t, V)}</p>`;
  });
  return { to, subject: fill(E.subject, V), html: `<div style="${S.WRAP}"><h1 style="${S.H1}">${html(E.heading, V)}</h1>${body.join("")}</div>` };
}

// The team's alert. r: { name, email, brand, matched, contact, created_at, test }.
export function waitlistTeamAlert(S, site, r, place) {
  const T = TEAM;
  const when = new Date(r.created_at || Date.now()).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).replace(",", " at");
  const V = { test: r.test ? "Test: " : "", name: r.name, email: r.email, brand: r.brand, place, when };
  const href = "/admin/done-for-you?tab=waitlist";
  const lines = [T.who, T.brand, r.matched ? T.matched : T.unmatched, r.contact ? T.contact : T.noContact, T.next];
  return {
    subject: fill(T.subject, V),
    html: `<div style="${S.WRAP}"><h1 style="${S.H1}">${html(T.heading, V)}</h1>${lines.map((t) => `<p style="${S.P}">${html(t, V)}</p>`).join("")}<p style="${S.P}"><a href="${esc(site + href)}" style="${btn(S)}">${esc(T.button)}</a></p></div>`,
    bell: { title: fill(T.bell, V), body: fill(T.bellBody, V), href },
  };
}

// Sample values for Built-in emails' previews.
export const SAMPLE = { name: "Alex Mercer", email: "alex@example.com", brand: "The Property Experts", matched: true, contact: true, created_at: "2026-12-21T19:42:00Z" };
export const SAMPLE_V = { first: "Alex", startMonth: "January", price: "£99", deadline: "Monday 28 December", link: "https://tmke.co.uk/done-for-you/invite?t=sample" };
