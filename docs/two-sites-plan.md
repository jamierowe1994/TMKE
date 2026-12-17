# Two sites: TMKE and The Marketing Experts

Agreed 5 December 2026.

## What we're doing

We're splitting what we offer into two websites that share one Studio and one admin centre.

**The Marketing Experts (themarketingexperts.co.uk)** is for TEG members only. It covers videography, photography and social media management, with bookings, the client portal and deliveries.

**TMKE (tmke.co.uk)** is for external members. It covers The Edit and the Content Calendar. It may mention that we do videography and social media, but only by enquiry, with no direct bookings.

## What stays the same

- **The company.** Both trade as The Marketing Experts. TMKE is the brand name, so invoices, payments and Stripe don't change. Money still goes to the Property Experts account.
- **The Studio and member area.** Nothing changes inside. TEG members keep the access they have now. Both sites' Log in buttons go to the one member area.
- **The admin centre.** One admin centre runs both sites.

## Naming

The site is always called **The Marketing Experts** in full, never "TME". (`tme` is only the build setting's value.)

## How it's built

There's one codebase with a brand switch. Each page knows which brand it's built for: the name, logo, navigation, footer, which pages exist, and small style differences.

The site is built twice, once for each address. A fix to the blog or the About page lands on both, so the two can't drift apart.

The member area lives at one address, tmke.co.uk. A sign-in only belongs to the address it was made on, so one home for the member area is the dependable choice.

## The order

### 1. Split them out (live site unchanged)

- Add the brand switch. TMKE stays the default, so tmke.co.uk builds exactly as it does today. **Done 5 Dec.**
- Set up a private preview of The Marketing Experts site on a Railway address. It's hidden from Google, so its pages can be built and reviewed without anything going live. **Done 5 Dec:** its own Railway project, at the-marketing-experts-preview-production.up.railway.app.

How the switch works:
- `src/data/site-brand.mjs` holds each site's name, mark, menu, footer links, contact address and the pages it keeps.
- A build with `PUBLIC_SITE_BRAND=tme` makes The Marketing Experts site. Nothing set makes TMKE.
- Until `PUBLIC_SITE_LIVE=1` is set on it, The Marketing Experts site has noindex on every page and counts no visits.
- On The Marketing Experts build, every page it doesn't keep becomes a forward to the same address on tmke.co.uk. That includes Log in, Create account, the hub, the Studio, admin and The Edit.
- Locally: `npm run dev:tme` or `npm run build:tme`.

To add the preview on Railway:
1. Open the TMKE project on Railway and add a new service from the same GitHub repo (main).
2. Under Variables, add `PUBLIC_SITE_BRAND` = `tme`. Don't add `PUBLIC_SITE_LIVE`.
3. Under Settings › Networking, generate a Railway domain. That address is the preview.

It redeploys on every push to main.

**Saving in the admin centre rebuilds both sites (15 Dec).** The Worker's `/deploy` rebuilds TMKE, then the Railway service named "The Marketing Experts" (themarketingexperts.up.railway.app), using that project's own token (`RAILWAY_TME_API_TOKEN`). Tested with a blog save: both sites came up on the same build number.

**The right copy is themarketingexperts.up.railway.app** (Danielle, 15 Dec). It was called amusing-victory-production-26525ced until that day, the name Railway gave it when the project was split off from TMKE's. The domain goes on this one. The older the-marketing-experts-preview-production.up.railway.app from 5 Dec is not used: it doesn't rebuild on an admin save, so don't review on it. It can be removed in Railway.

### 2. Build The Marketing Experts site

The pages are:
- home
- videography and booking
- photography
- social media management
- client portal, deliveries and reviews
- About (the shared page, restyled)
- blog
- contact
- legal pages

**How we're working (10 Dec):** get every page's structure built first, then come back for the smaller details below.

**Details to come back to**

About page (10 Dec):
- [ ] A new headshot for Danielle.
- [ ] Jack's bio (the card has a draft at the moment).
- [ ] A new headshot for Jack (there are better ones than the one in now).
- [ ] New pictures for the Graphic Design & Content Creation and Social Media Management cards in What We Do.
- [ ] The Mortgage Experts and The Auction Company logos for the brands strip (Danielle is finding them; upload them to the brand kits in admin or send them over).
- [ ] Decide whether the brands strip stays in one ink colour or goes back to each brand's colours.
- [ ] Words for the page's opening (it still shows the TMKE dictionary entry).

### 3. Reshape TMKE

- The home page leads with The Edit and the Content Calendar.
- ~~Videography and social media become enquiry only.~~ **Changed 16 Dec (Danielle):** the social media and videography pages come off tmke.co.uk altogether. People reach them on themarketingexperts.co.uk and in the member area only. **Done 17 Dec.** `/services`, `/videography` and `/book` forward to The Marketing Experts (`src/pages/[toTme].astro`); They're off TMKE's menu and footer; the home and About pages' mentions link to The Marketing Experts. Members book from Bookings in the member area (`src/lib/hub-booking.js`). `/ourservices` now forwards to The Marketing Experts' home page. The pages clients open from a link (`/portal`, `/deliver`, `/edits`, `/manage`, `/leave-a-review`, `/videography/new-starter`) are on The Marketing Experts too, and their tmke.co.uk addresses forward with the link's code (`movedPages` in `src/data/site-brand.mjs`). Emails link straight to the new addresses: `tmeEmail` in `src/lib/email-brand.js` changes them as each email goes out. Brochures: Danielle is making The Marketing Experts versions (week of 21 Dec); the PDFs linked now are TMKE's.
- When TMKE's social media page goes, the waiting list form and email can drop the old service names (`/smm/waitlist` in the Worker keeps them for the website only). The admin centre still calls the services Shot and Scheduled and Social Media Management, and reads a package called "Social Media Marketing" as Shot and Scheduled (`isShotAndScheduled`), so change that before using the new name on a client's file.
- Inspiration saved for it (5 Dec): https://www.awwwards.com/inspiration/loading-studio-olimpo (a loading screen).

### 4. Email from two domains

**Changed 15 Dec (Danielle): every email moves to The Marketing Experts**, not just the ones to TEG clients. The TMKE name ends over the next few months and something else replaces it. So there's no TMKE or The Marketing Experts choice to build, and the points below are out of date where they say otherwise.

Found the same day from the public DNS records:
- The two domains are in different Microsoft 365 accounts: themarketingexperts.co.uk in the "newmanps" one, tmke.co.uk in its own. The admin centre's access is to TMKE's, so it needs its own access to the other before it can send from there.
- themarketingexperts.co.uk has no Resend records yet (campaign emails).
- Its DNS is at GoDaddy; tmke.co.uk's is at Cloudflare.
- tmke.co.uk has to stay registered and working after the name goes: it holds the member area and sign-ins, and the pictures and links in every email already sent (assets.tmke.co.uk, api.tmke.co.uk).

- Some emails still go out from Mailchimp on themarketingexperts.co.uk (Danielle, 15 Dec). Keep its two DNS records, `k2._domainkey` and `k3._domainkey`, when the DNS moves to Cloudflare. If those emails move into the admin centre later, bring Mailchimp's unsubscribed list across first.

- **The DNS stays at GoDaddy (Ian, 15 Dec).** Ian won't change the nameservers, as it would hand control of the DNS to the Cloudflare account, and will add records at GoDaddy instead. The copy of the domain in Cloudflare is not live and not needed.
- Records Ian needs to add now, for Resend: TXT `resend._domainkey`, CNAME `rsend` to rsend-euw1.forge.rmta.net, CNAME `send` to send.forge.rmta.net.
- Railway can't serve the address without www from GoDaddy (it needs CNAME flattening, which GoDaddy doesn't have). So the new site's main address is https://www.themarketingexperts.co.uk, and the one without www has to forward to it. Asked Ian whether GoDaddy can do that over https, leaving the email records alone.

To decide: the new name and address for the member area.


- The admin Email studio gets a From choice: TMKE or The Marketing Experts.
- Booking, delivery and portal emails to TEG clients come from The Marketing Experts.
- Ian needs to add the sending records to themarketingexperts.co.uk, so Resend can send from it.

### 5. Go live (with Ian)

**Switched 16 Dec 2026.** All five GoDaddy records are in, www shows the new site over https, and the address without www forwards to it. `TME_SITE_URL` is changed. Still to do:
- ~~`PUBLIC_SITE_LIVE=1` in Railway~~ Done 16 Dec. Visits are marked by site (`props.site`), and Website insights and the dashboard show each site or both.
- Google Search Console for themarketingexperts.co.uk, so Insights can show its searches.
- Campaign emails still send from hello@tmke.co.uk through Resend (`MARKETING_MAIL_FROM`), with TMKE's name and footer (`src/lib/email-render.js`).
- GoDaddy's forward only covers the home address: old page links without www (such as /tpe-home) give a 404 instead of reaching the new site. With Ian. The same links with www work.
- ~~Verify the domain in Resend.~~ Done 16 Dec.
- HighLevel can be cancelled a month after the switch: about 16 Jan 2027.

- Change `TME_SITE_URL` in `worker/wrangler.toml` to https://www.themarketingexperts.co.uk and deploy the Worker, so the monthly check reads the real address.
- Check the site's own address setting (canonical links and sitemap) uses www too.
- Send Ian the two website records Railway gives for www (a CNAME and a TXT).
- Every old HighLevel address forwards to the new home page (docs/old-site-pages.md). With no Cloudflare in front, the site itself has to do this.
- themarketingexperts.co.uk is pointed at the new site, and HighLevel is retired.
- ~~Old videography and social media pages on tmke.co.uk redirect to their new home, so links and Google rankings carry over.~~ Done 17 Dec.
- The second domain is added to Google Search Console, the Meta Pixel domain check and cookie consent.

## Decided

- **Blog (5 Dec).** Each post picks its site: TMKE, The Marketing Experts or both. A post on both names one site as its original, so Google doesn't treat the other as a copy.

- **Content Calendar on The Marketing Experts home page (5 Dec).** The Edit section there becomes the Content Calendar, showing the live month's Property Experts posts (the Property edition), read from the Worker when the site is built. Its buttons open the member's calendar on tmke.co.uk at that month, via sign-in if needed. TMKE's home page keeps The Edit until an external calendar is ready.

- **The calendar section moves on by itself (15 Dec).** Six times a day, starting at midnight, the Worker compares the month the site shows with the Property month that is live, and rebuilds The Marketing Experts site if it is behind. A month with a later go-live date is picked up on that date. The month needs ten or more posts.

- **The logo (15 Dec).** The name in spaced capitals, Darker Grotesque semi-bold, on one line, with a stacked version (the footer and square spaces). On the site it's `src/components/tme/Mark.astro`; as files, light and dark, it's in `public/images/tme-logo/`. The browser tab has an M on burgundy.
- **The emails (15 Dec).** `EMAIL_BRAND` in `worker/wrangler.toml`: "" for now, "tme" moves every email sent through `sendEmail` to The Marketing Experts (logo, name, footer, sender; `src/lib/email-brand.js`). Replies still go to the mailbox that sent it before, because the admin centre reads client replies there. If Microsoft refuses the new mailbox, the email goes from the old one. Preview each in Email > Built-in emails > The Marketing Experts. Turn on once Microsoft accepts the mailbox, www is live and Danielle has approved the examples. The post reminder, "Today" reminder and cancellation list get the look but still send from the TMKE address through Resend (`MAIL_FROM`) until the new domain is verified there. Not covered: campaigns, calendar invites, PDFs, Supabase sign-in emails.
- **The marketing emails (16 Dec).** Campaigns, one-off sends and marketing automations go through Resend, so they don't wait on the mailbox. `MARKETING_TME` in `src/lib/email-brand.js` (off) moves them to info@themarketingexperts.co.uk, replies to the same, with the logo, name, footer and unsubscribe page; saved emails are changed as they're sent, not in the database. Admin test sends already go that way. `/admin/email?look=tme` shows every saved email the new way. To switch: set it to true, deploy the site and the Worker. Needs Danielle's yes on a test first; start with smaller sends.
- **Linked calendars (16 Dec).** People link their own Outlook calendar in Settings > Your profile (`worker/src/calendar-links.js`). Jack's is checked as well as jack@tmke.co.uk, and shoots still book there until Danielle says; Abigail's takes every social media call. Needs, once: `supabase/admin_calendars.sql`, the web address `https://tmke.co.uk/admin/calendar-link` on the Marketing Hub's Microsoft app, and its secret in Cloudflare as `CAL_MS_CLIENT_SECRET`.
- **Who hears about enquiries (16 Dec).** The Contact page's Videography form emails Jack, its Social Media form Sam and Abigail, and a new social call Sam and Abigail, each with info@themarketingexperts.co.uk copied in (`OVERSIGHT_CC`). Studio Support and General stay with hello@tmke.co.uk.
- **The client emails' look (15 Dec).** Agreed on `docs/email-mockups/client-emails.html`: the gallery emails' white shell, an 18px heading, the grey details box, slim website-style buttons, no social icons. Same switch. `src/lib/email-client.js` lays out each email from its existing content; `wrapForTeam` in the Worker keeps the branded base for the team's own alerts. A new client email only needs `wrapInBrandedBase`.

- **The emails are switched (16 Dec).** `EMAIL_BRAND = "tme"` and `MARKETING_TME = true`, on Danielle's word: every email the Worker sends is from info@themarketingexperts.co.uk in the new look. Replies to marketing and calendar reminders go to info@, replies to everything else to hello@tmke.co.uk, which the admin centre reads. The sign-in and password emails are the Worker's, so they moved too. Still TMKE's: the invoice PDF's logo, invites from Jack's calendar come from jack@tmke.co.uk. To go back: `EMAIL_BRAND = ""`, `MARKETING_TME = false`, deploy the site and the Worker.

## Still to decide

- **More brands on the calendar section.** When more TEG brands' calendars go live: a different brand on each visit, or swipe between them.

- **What's on The Marketing Experts footer.** Its contact address and social accounts are TMKE's for now. The logo is the name set in type until the home pages are agreed.
- **What each site's home page looks like.** We'll agree this on a clickable mock-up of both, side by side, before building.
