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
  // Paid and sent their onboarding questionnaire, not back yet (Danielle, 21 Dec).
  // Day 2 and day 4 after it was sent; the team hears on day 6 (ONBOARD_TEAM).
  dfy_onboard_chase_1: {
    when: "Paid but onboarding questionnaire not back: reminder 1 (day 2)",
    subject: "Let's get to know you",
    heading: "Let's Get to Know You.",
    body: [
      "Hi {first},",
      "We're looking forward to getting started with your Done For You Content Calendar subscription.",
      "Before our creative team can start personalising your posts, we'd love to learn a little more about you, your business and your local area.",
      "Your onboarding questionnaire consists of 15 questions and should take around 10 minutes to complete. We'd also encourage you to upload some of your own photography to help us make your content even more personal.",
      "Your answers automatically save as you go, so you can always come back to it if needed.",
      "[Complete Your Questionnaire →]",
      "We're looking forward to getting creative with your content!",
      SIGN,
    ],
  },
  dfy_onboard_chase_2: {
    when: "Paid but onboarding questionnaire not back: reminder 2 (day 4)",
    subject: "A reminder to complete your Done For You onboarding",
    heading: "We're Ready When You Are.",
    body: [
      "Hi {first},",
      "We're looking forward to creating your first month's content, but we're still waiting for you to complete your Done For You onboarding questionnaire.",
      "We need this information before our creative team can start personalising and scheduling your posts. Please complete your questionnaire by {deadline} to help us get your content ready for {startMonth}.",
      "[Complete Your Questionnaire →]",
      "If you're having any difficulties completing your questionnaire or would prefer to speak to a member of our team, please email us at hello@themarketingexperts.co.uk and we'll be happy to help.",
      SIGN,
    ],
  },
};

// Onboarding review (Danielle, 21 Dec): the team ask for more, or confirm it's complete.
EMAILS.dfy_onboard_request = {
  when: "The team ask for more onboarding information (Request further information on their profile)",
  subject: "A little more information for your Done For You content",
  heading: "We Just Need a Little More Information.",
  body: [
    "Hi {first},",
    "Thank you for completing your Done For You onboarding questionnaire. Before our creative team can start creating your content, we just need a little more information:",
    "{message}",
    "You can reply from Done For You in your Member Hub, where you'll find this message under Your messages. You can also update your questionnaire or add more photos at any time.",
    "[Reply in Done For You →]",
    "If you have any questions, please email us at hello@themarketingexperts.co.uk.",
    SIGN,
  ],
};
EMAILS.dfy_onboard_complete = {
  when: "The team confirm onboarding complete on their profile",
  subject: "Your Done For You onboarding is complete",
  heading: "You're All Set.",
  body: [
    "Hi {first},",
    "Thank you for completing your onboarding. We've got all the information we need, and our creative team will now start creating your {startMonth} content.",
    "You'll receive an email from us over the next couple of days to confirm your {startMonth} content schedule.",
    "If you have any questions in the meantime, just reply to this email.",
    SIGN,
  ],
};
// To Danielle, Sam and Angel, by email and bell.
export const ONBOARD_READY = {
  subject: "{test}{name}'s Done For You onboarding is ready for review",
  heading: "{name}'s Onboarding Is Ready for Review.",
  lines: ["They've sent their questionnaire ({answered} of 15 questions answered, {photos} photos) and linked {linked}.",
    "Check their profile, then confirm their onboarding is complete or ask them for more information."],
  button: "Open their profile",
  bell: "{test}{name}'s onboarding is ready for review",
  bellBody: "{answered} of 15 answered · {photos} photos · {linked} linked",
};
export const ONBOARD_REPLIED = {
  subject: "{test}{name} has sent the information you asked for",
  heading: "{name} Has Replied.",
  lines: ["{name} replied to your request for more information:", "{reply}", "Their onboarding is back in For review."],
  button: "Open their profile",
  bell: "{test}{name} has sent the information you asked for",
  bellBody: "{short}",
};
export function onboardTeamNote(S, site, T, r) {
  const V = { test: r.test ? "Test: " : "", short: String(r.reply || "").slice(0, 160), ...r };
  return {
    subject: fill(T.subject, V),
    html: `<div style="${S.WRAP}"><h1 style="${S.H1}">${html(T.heading, V)}</h1>${T.lines.map((t) => `<p style="${S.P}">${html(t, V).replace(/\n/g, "<br>")}</p>`).join("")}<p style="${S.P}"><a href="${esc(site + r.href)}" style="${btn(S)}">${esc(T.button)}</a></p></div>`,
    bell: { title: fill(T.bell, V), body: fill(T.bellBody, V), href: r.href },
  };
}
export const SAMPLE_REVIEW = { name: "Alex Mercer", answered: 15, photos: 12, linked: "Instagram and Facebook", reply: "Our office moved to 12 High Street last month, so please use that address.", href: "/admin/done-for-you" };
// Ready for "Request further information" when they haven't linked their accounts (Danielle, 21 Dec).
export const ONBOARD_LINK_ASK = "Please link your Instagram and Facebook accounts so we can schedule your posts. You can do this on the last step of your questionnaire, or from Your Account in your Member Hub.";

// To Danielle and Sam, by email and bell, on an invite's deadline day if they
// haven't signed and paid (21 Dec). Nothing moves by itself.
export const DEADLINE_TEAM = {
  subject: "{test}{name}'s Done For You invite has run out",
  heading: "{name}'s Invite Has Run Out.",
  who: "{name} ({email}) was invited on {invited} to start in {startMonth}, and hasn't {what} by their deadline today.",
  next: "Move them to Removed to free up the space. To give them longer, move them to Waiting and then Invited again: they'll get a fresh invite with a new deadline.",
  button: "Open the Waitlist",
  bell: "{test}{name}'s Done For You invite has run out",
  bellBody: "{short} · deadline {deadline}",
};
export function deadlineAlert(S, site, r) {
  const T = DEADLINE_TEAM, V = { test: r.test ? "Test: " : "", ...r,
    what: r.signed ? "paid" : "signed their agreement or paid", short: r.signed ? "Signed, not paid" : "Not signed" };
  const href = "/admin/done-for-you?tab=waitlist";
  return {
    subject: fill(T.subject, V),
    html: `<div style="${S.WRAP}"><h1 style="${S.H1}">${html(T.heading, V)}</h1>${[T.who, T.next].map((t) => `<p style="${S.P}">${html(t, V)}</p>`).join("")}<p style="${S.P}"><a href="${esc(site + href)}" style="${btn(S)}">${esc(T.button)}</a></p></div>`,
    bell: { title: fill(T.bell, V), body: fill(T.bellBody, V), href },
  };
}
export const SAMPLE_DEADLINE = { name: "Alex Mercer", email: "alex@example.com", invited: "Monday 21 December", startMonth: "January", deadline: "Monday 28 December", signed: false };

// To Danielle and Sam, by email and bell, on day 6 if the questionnaire still isn't back.
export const ONBOARD_TEAM = {
  subject: "{test}{name} hasn't completed their Done For You onboarding",
  heading: "{name} Hasn't Completed Their Onboarding.",
  who: "{name} ({email}) was sent their onboarding questionnaire on {sent}. It isn't back yet, and they've had both reminders.",
  progress: "So far: {answered} of 15 questions answered, {photos} photos uploaded.",
  due: "Their onboarding is due by {deadline}, ready for their {startMonth} content, so please chase them personally.",
  button: "Open their profile",
  bell: "{test}{name} hasn't completed their onboarding",
  bellBody: "Sent {sent} · {answered} of 15 answered · due {deadline}",
};
export function onboardingLateAlert(S, site, r) {
  const T = ONBOARD_TEAM, V = { test: r.test ? "Test: " : "", ...r };
  return {
    subject: fill(T.subject, V),
    html: `<div style="${S.WRAP}"><h1 style="${S.H1}">${html(T.heading, V)}</h1>${[T.who, T.progress, T.due].map((t) => `<p style="${S.P}">${html(t, V)}</p>`).join("")}<p style="${S.P}"><a href="${esc(site + r.href)}" style="${btn(S)}">${esc(T.button)}</a></p></div>`,
    bell: { title: fill(T.bell, V), body: fill(T.bellBody, V), href: r.href },
  };
}
export const SAMPLE_ONBOARD = { name: "Alex Mercer", email: "alex@example.com", sent: "Monday 21 December", answered: 4, photos: 2, deadline: "Monday 28 December", startMonth: "January", href: "/admin/done-for-you" };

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

/* ---- The dates (Danielle, 21 Dec 2026) ----
   Cut-off: signed and paid by the 22nd starts the next month, which leaves a
   week for chasing and onboarding. January 2027 only: by 28 December.
   Deadline: 7 days after the invite, never later than the cut-off before
   their start month, so "starting in {startMonth}" is always true while
   they're inside it. Chasers: invited and nothing done, day 2 and day 5 from
   the invite; signed and not paid, the day after signing and day 3. None
   goes after the deadline. At the deadline nothing closes by itself: Danielle
   and Sam get an email and bell asking them to decide. Scheduled emails go
   at 8.30am UK; ones we trigger (Invited, At capacity) go straight away.
   Dates are UK calendar days as "YYYY-MM-DD". */
export const DFY_TIMES = { inviteDays: 7, invitedChasers: [2, 5], unpaidChasers: [1, 3], sendAt: "08:30", cutoffDay: 22,
  // Onboarding (21 Dec): reminders on day 2 and 4 after the questionnaire went, the team on day 6; due by the 28th before their start month.
  onboardChasers: [2, 4], onboardAlert: 6, onboardDueDay: 28 };
const ymd = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const addDays = (day, n) => { const [y, m, d] = day.split("-").map(Number); return ymd(y, m - 1, d + n); };
// The last day to sign and pay for a month ("YYYY-MM").
export function dfyCutoff(month) {
  if (month === "2027-01") return "2026-12-28";
  const [y, m] = month.split("-").map(Number);
  return ymd(y, m - 2, DFY_TIMES.cutoffDay);
}
// The month someone invited on this day would start.
export function dfyStartMonth(day) {
  const [y, m] = day.split("-").map(Number);
  for (let k = 1; k <= 3; k += 1) {
    const month = ymd(y, m - 1 + k, 1).slice(0, 7);
    if (day <= dfyCutoff(month)) return month;
  }
  return ymd(y, m + 2, 1).slice(0, 7);
}
// Their deadline: 7 days on, or the cut-off if that's sooner.
export function dfyDeadline(inviteDay) {
  const cut = dfyCutoff(dfyStartMonth(inviteDay));
  const week = addDays(inviteDay, DFY_TIMES.inviteDays);
  return week < cut ? week : cut;
}
// The chasers' days, dropping any that would land after the deadline.
export function dfyChaseDays(fromDay, kind, deadline) {
  return (kind === "unpaid" ? DFY_TIMES.unpaidChasers : DFY_TIMES.invitedChasers).map((n) => addDays(fromDay, n)).filter((d) => d <= deadline);
}

// Onboarding's days from the day the questionnaire was sent, and when it's due:
// the 28th of the month before they start, or day 6 if that's later.
export function dfyOnboardDates(sentDay, startMonth) {
  const [y, m] = String(startMonth || sentDay).split("-").map(Number);
  const due = ymd(y, m - 2, DFY_TIMES.onboardDueDay), six = addDays(sentDay, DFY_TIMES.onboardAlert);
  return { chase: DFY_TIMES.onboardChasers.map((n) => addDays(sentDay, n)), alert: six, deadline: due > six ? due : six };
}

// Sample values for Built-in emails' previews.
export const SAMPLE = { name: "Alex Mercer", email: "alex@example.com", brand: "The Property Experts", matched: true, contact: true, created_at: "2026-12-21T19:42:00Z" };
export const SAMPLE_V = { first: "Alex", startMonth: "January", price: "£99", deadline: "Monday 28 December", link: "https://tmke.co.uk/account/done-for-you/join?invite=sample",
  message: "Could you send us a photo of your office from the outside, and let us know which areas you cover?" };
