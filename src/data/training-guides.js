import { areaImg } from "./hub-art.js";
// Training — how to use the hub. Four short courses, one per part of the
// hub, each lesson a page of the reader with, where it helps, a "Show me"
// walkthrough on the real page (src/data/walkthroughs.js) and room for a
// video. They ship with the site; a published guide in the database with the
// same slug takes over, so any of them can be edited in Admin → Guides.
//
// `training: true` keeps them out of the Learn grid: they live in the
// Getting Started row on Learn instead.

const p = (t) => `<p>${t}</p>`;
const ph = (label, src) => src
  ? `<figure class="ci-ph ci-ph--img"><img src="${src}" alt="" loading="lazy"></figure>`
  : `<figure class="ci-ph" data-ph="${label}"><span>${label}</span></figure>`;
const pillars = (items) => `<div class="ci-pillars">${items.map(([t, b, img]) => `<div class="ci-pillar ci-pillar--static">${ph("Image", img && areaImg(img))}<strong>${t}</strong><span>${b}</span></div>`).join("")}</div>`;
const steps = (items) => `<div class="ci-grid">${items.map(([t, b], i) => `<article class="ci-card"><span class="ci-no">${String(i + 1).padStart(2, "0")}</span><h4>${t}</h4><p>${b}</p></article>`).join("")}</div>`;
const ul = (...items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const tip = (t) => `<p class="ci-rhythm"><strong>Tip.</strong> ${t}</p>`;
// "Where to go first": a wide card with a picture beside it, the whole row a
// link to the place it talks about.
// `img` is either the name of one of the eight area pictures or, when a lesson
// has its own, a path from /public.
const rowImg = (img) => (!img ? null : img.charAt(0) === "/" ? img : areaImg(img));
const go = (items) => items.map(([t, b, href, img], i) => `<a class="ci-go" href="${href}"><span class="ci-go-card"><strong><span class="ci-no">${String(i + 1).padStart(2, "0")}</span>${t}</strong><span>${b}</span></span>${ph("Image", rowImg(img))}</a>`).join("");

// A row of small cards: a heading and a line, nothing numbered. Used for the
// three reasons, the four parts of a brand, and the four payoffs at the end.
const cards = (items, cols = 3) => `<div class="bk-cards bk-cards--${cols}">${items.map(([t, b, kind]) =>
  `<div class="bk-card${kind ? ` bk-card--${kind}` : ""}"><strong>${t}</strong><span>${b}</span></div>`).join("")}</div>`;
// Three cards side by side, each with a small "What we provide" box under it:
// cards one height with the words centred, boxes one height with the words at
// the top. Each card and its box are one .bk-format (rows shared by subgrid),
// so the pair moves and stacks together.
const formats = (items) => `<div class="bk-formats">${items.map(([t, b, w]) =>
  `<div class="bk-format"><div class="bk-card bk-card--mid"><strong>${t}</strong><span>${b}</span></div><div class="bk-provide"><strong>What we provide:</strong> ${w}</div></div>`).join("")}</div>`;
// A checklist: one box per thing to do, each with a tick the reader can press
// (kept on their device by the reader). `body` is HTML: paragraphs, cards, a link.
const checklist = (items) => `<ol class="bk-check">${items.map(([t, body]) =>
  `<li><button type="button" class="bk-check-box" aria-label="Tick when done"></button><div class="bk-check-b"><strong>${t}</strong>${body}</div></li>`).join("")}</ol>`;
// A quiet panel for an aside that is not an instruction.
const panel = (h, body) => `<div class="bk-panel">${h ? `<strong>${h}</strong>` : ""}${body}</div>`;
// Something to go and read, at the end of a lesson.
const ctaBox = (h, body, href, label) =>
  `<a class="bk-cta" href="${href}"><span class="bk-cta-tx"><strong>${h}</strong><span>${body}</span></span><span class="bk-cta-go">${label} &rarr;</span></a>`;
// The six parts of the kit: a card each, opening onto the detail.
const openers = (items) => `<div class="bk-open-grid">${items.map(([t, b, detail], i) =>
  `<button type="button" class="bk-open" data-bk-open="bk-${i}">
     <span class="bk-open-t">${t}</span><span class="bk-open-b">${b}</span><span class="bk-open-go">Read more &rarr;</span>
   </button><div class="bk-open-body" id="bk-${i}" hidden><h3>${t}</h3>${detail}</div>`).join("")}</div>`;
/* Four numbered cards, two across, each carrying its own copy and its own
   walkthrough box along the bottom. Replaces the pop-out version: with only
   four of them there is nothing to save by hiding the copy, and a reader had
   to open every one to find out what was in it. Dani, 12 Oct: "rather than
   having the popouts ... we do two by two and actually have the content in the
   mini cards, and then have the red box at the bottom of each one." */
const toolCards = (items) => `<div class="bk-tools">${items.map(([title, body, walkId, part, line], i) =>
  `<div class="bk-tool">
     <span class="bk-tool-n">${String(i + 1).padStart(2, "0")}</span>
     <h3 class="bk-tool-t">${title}</h3>
     <div class="bk-tool-b">${body}</div>
     <div class="gr-walk gr-walk--in">
       <span class="gr-walk-tx"><strong>Walkthrough</strong><span>${line}</span></span>
       <button type="button" class="ws-btn ws-btn--primary ws-btn--sm" data-walk="${walkId}" data-part="${part}">Show me &rarr;</button>
     </div>
   </div>`).join("")}</div>`;
// An example, set apart so nobody reads it as an instruction.
const example = (body, note) => `<div class="bk-eg"><span class="bk-eg-l">For example</span><blockquote>${body}</blockquote>${note ? `<span class="bk-eg-n">${note}</span>` : ""}</div>`;
// A "Show me" offer that can sit anywhere in a lesson - including inside one
// of the pop-out cards, which the reader page wires up the same way. The
// reader replaces <!--WALK--> with the lesson's own walk box; this is for the
// ones that need a second, or a different, walk in the middle of the copy.
const showMe = (id, part, line, lead) => `<div class="gr-walk">
  <span class="gr-walk-tx"><strong>${lead || "See it on the page"}</strong><span>${line || "A guided look at the real thing. Finish brings you back here."}</span></span>
  <button type="button" class="ws-btn ws-btn--primary ws-btn--sm" data-walk="${id}" data-part="${part}">Show me &rarr;</button>
</div>`;
// A picture that deserves a proper look: a wide button in the lesson, the
// picture itself (and whatever goes with it) in the pop-out.
const shotOpen = (id, title, line, src, extra = "") => `<button type="button" class="bk-shot" data-bk-open="${id}">
    <img class="bk-shot-img" src="${src}" alt="" loading="lazy">
    <span class="bk-shot-tx"><span class="bk-shot-t">${title}</span><span class="bk-shot-b">${line}</span></span>
    <span class="bk-shot-go">Take a look &rarr;</span>
  </button><div class="bk-open-body" id="${id}" data-wide hidden><h3>${title}</h3>
    <figure class="bk-figure"><img src="${src}" alt="" loading="lazy"></figure>${extra}</div>`;
// One picture, given room, at the end of a lesson.
const bigShot = (src, caption) => `<figure class="bk-figure"><img src="${src}" alt="" loading="lazy">${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;

/* Worksheets (Danielle, 15 Dec): the strategy pack's templates as boxes to
   fill in on the page. Every answer is kept as it's typed (the reader,
   read.astro, keeps them per course on this device), and the course's last
   part can gather them onto one page to print (ssSummary).
     sheet(cols, ...sections)   the sections side by side, `cols` across
     ssSec(title, items, cols)  one section under the wine strip, its own
                                boxes `cols` across
     items: { k, label, hint, rows }            a line (no rows) or a box
            { k, label, ticks: [...], max, note } choices to tick, up to `max` */
const ssAttr = (s) => String(s || "").replace(/"/g, "&quot;");
const ssItem = (f) => f.ticks
  ? `<div class="ss-f ss-f--ticks"><span class="ss-l">${f.label}</span>${f.note ? `<span class="ss-note">${f.note}</span>` : ""}
      <div class="ss-ticks" data-ss="${f.k}" data-ss-kind="ticks" data-ss-label="${ssAttr(f.label)}"${f.max ? ` data-ss-max="${f.max}"` : ""}>${f.ticks.map((t) =>
        `<button type="button" class="ss-tick" data-v="${ssAttr(t)}" aria-pressed="false"><span class="ss-box" aria-hidden="true"></span>${t}</button>`).join("")}</div></div>`
  : `<label class="ss-f${f.rows ? " ss-f--area" : ""}"><span class="ss-l">${f.label}</span>${f.rows
      ? `<textarea class="ss-in" data-ss="${f.k}" data-ss-label="${ssAttr(f.label)}" rows="${f.rows}" placeholder="${ssAttr(f.hint)}"></textarea>`
      : `<input type="text" class="ss-in" data-ss="${f.k}" data-ss-label="${ssAttr(f.label)}" placeholder="${ssAttr(f.hint)}" />`}</label>`;
const ssSec = (title, items, cols = 1, wide) => `<section class="ss-sec${wide ? " ss-sec--wide" : ""}"><p class="ss-head">${title}</p><div class="ss-fields" style="--c:${cols}">${items.map(ssItem).join("")}</div></section>`;
const sheet = (cols, ...secs) => `<div class="ss-sheet" style="--c:${cols}">${secs.join("")}</div>`;
// One aim, its three pillars and two topics under each (the pack's page,
// which it gave four times): one to start, Add another aim for up to four.
// Drawn as a tree (Danielle, 15 Dec): the aim on the left, branching to its
// pillars, each branching to its topics; the column heads say which is which,
// so the boxes carry their names as placeholders only.
const ssBox = (k, label, hint, rows) => rows
  ? `<textarea class="ss-in" data-ss="${k}" data-ss-label="${ssAttr(label)}" aria-label="${ssAttr(label)}" rows="${rows}" placeholder="${ssAttr(hint || label)}"></textarea>`
  : `<input type="text" class="ss-in" data-ss="${k}" data-ss-label="${ssAttr(label)}" aria-label="${ssAttr(label)}" placeholder="${ssAttr(hint || label)}" />`;
const ssAims = (o) => `<div class="ss-aims" data-ss-aims>${[1, 2, 3, 4].map((a) =>
  `<section class="ss-sec ss-aim" data-ss-aim="${a}"${a > 1 ? " hidden" : ""}><p class="ss-head">${o.aimHead} ${a}</p>
    <div class="ss-tree">
      <span class="ss-th">${o.aim}</span><span class="ss-th">${o.pillars}</span><span class="ss-th">${o.topics}</span>
      <div class="ss-ta">${ssBox(`aim${a}`, o.aim, (o.aimHints || [])[a - 1], 4)}</div>
      ${[1, 2, 3].map((p) => `<div class="ss-tp" style="grid-row:${p + 1}"><span class="ss-tp-box">${ssBox(`aim${a}_p${p}`, `${o.pillar} ${p}`, (o.pillarHints || [])[p - 1])}</span></div>
      <div class="ss-tt" style="grid-row:${p + 1}">${[1, 2].map((t) => `<span class="ss-tt-i">${ssBox(`aim${a}_p${p}_t${t}`, `${o.pillar} ${p}, ${o.topic.toLowerCase()} ${t}`, ((o.topicHints || [])[p - 1] || [])[t - 1])}</span>`).join("")}</div>`).join("")}
    </div></section>`).join("")}
  <div class="ss-add-row"><button type="button" class="ss-add" data-ss-add-aim>${o.add}</button>${o.addNote ? `<span class="ss-note">${o.addNote}</span>` : ""}</div></div>`;
// A worked example as a profile card: label and answer side by side
// (Danielle, 15 Dec, in place of an italic list).
const profile = (name, rows) => `<div class="ss-profile"><span class="bk-eg-l">For example</span><p class="ss-profile-h">${name}</p>
  <dl>${rows.map(([l, v]) => `<div class="ss-sum-row"><dt>${l}</dt><dd>${v}</dd></div>`).join("")}</dl></div>`;
// A card in the house's second or third colour, for what to do next.
const toneCard = (tone, h, body) => `<div class="ss-card bk-tone--${tone}">${h ? `<p class="ss-card-h">${h}</p>` : ""}${body}</div>`;
// Every answer in the course on one page, with a button to print it.
const ssSummary = (head, print) => `<div class="ss-summary-wrap"><div class="ss-summary-top"><p class="ss-summary-h">${head}</p>
  <button type="button" class="ws-btn ws-btn--primary ws-btn--sm" data-ss-print>${print}</button></div>
  <div class="ss-summary" data-ss-summary></div></div>`;

const guide = (o) => ({
  kind: "course", topic: "getting-started", status: "published", audience: "members",
  training: true, cover_url: null, ...o,
});

export const TRAINING_GUIDES = [
  guide({
    slug: "training-hub",
    title: "Getting Around Your Hub",
    summary: "Where everything lives, what each area is for, and where to go first.",
    // The course's own copy of the laptop photo: the "Make one design" card
    // uses the same picture, and neither should follow the other's changes.
    est_minutes: 4, sort_order: 1, art: "/images/learn/hub/cover-training-hub-v1.jpg",
    lessons: [
      { title: "The Hub at a Glance", walk: "hub-tour", video_url: "",
        body_html:
          p("Your Member Hub brings your TMKE tools, content and services together in one place. From creating designs and planning content to managing bookings and accessing training, everything has its own area and is always easy to get back to.") +
          p("The quickest way to get familiar with it is to explore it. Use <strong>Show me</strong> for a guided tour of the dashboard, then choose the areas you'd like to look at in more detail. You can explore them in any order and return here whenever you're ready.") +
          tip("Nothing in the walkthrough will make changes to your account, so click around and get familiar with where everything lives.") },
      { title: "What's Where",
        body_html:
          p("Everything in your Member Hub has a clear purpose. Once you know what each area does, finding what you need becomes much quicker.") +
          pillars([
            ["Dashboard", "Home. See what's coming up, what's been planned and quickly jump back into the things you're working on.", "dashboard"],
            ["Studio", "Create and customise your social media content. Access the packs you own, your saved designs and the Studio editor.", "studio"],
            ["Marketing Planner", "Plan all of your marketing on the day it happens, with a Content Calendar view of just what you're posting.", "planner"],
            ["Orders", "Find everything you've purchased from The Edit, including your packs, order details and receipts.", "orders"],
            ["Bookings", "Manage your TMKE videography bookings, follow their progress and access your finished galleries.", "bookings"],
            ["Your SMM", "Everything relating to Social Media Management, from what's included to your current package and monthly performance.", "smm"],
            ["Training Studio", "Your training and insights library. Find practical guides, Member Hub courses and our latest social media trends.", "learn"],
            // No picture until Dani's is in (public/images/learn/hub/areas/community-v5.jpg).
            ["Community", "Talk estate agency marketing with other members, join the fortnight's discussion and tell us what to build next.", null],
          ]) },
      { title: "Where to Go First",
        body_html:
          p("If you're new to the Member Hub, start with these three things. They'll set up the basics and make everything else considerably easier.") +
          go([
            ["Set up your Brand Kit", "Add your logo, colours and fonts once, then let the Studio apply them to your templates automatically.", "/account/profile", "start-brand-kit"],
            ["Plan a week", "Add a few posts to your Marketing Planner so you can see what's coming up and start building a consistent rhythm.", "/account/schedule", "start-plan"],
            ["Make a design", "Choose a template, make it your own and download your finished post. The more you use the Studio, the quicker it becomes.", "/account/editor?new=1", "start-design"],
          ]) +
          tip("Need help later? Head to the Training Studio for guides and training, or open the Help Centre from the menu if you can't find what you need.") },
    ],
  }),

  guide({
    slug: "training-brand-kit",
    title: "Your Brand Kit",
    summary: "Set up the logos, colours and fonts behind your brand, then use them to personalise your designs, content and Creative Assistant.",
    est_minutes: 8, sort_order: 2, art: "/images/learn/brand-kit/cover-training-brand-kit-v2.jpg",
    lessons: [
      { title: "Why Your Brand Kit Matters", walk: "brand-kit", video_url: "",
        body_html:
          p("<strong>Set it once. Use it everywhere.</strong>") +
          p("Your Brand Kit gives the Member Hub the information it needs to recognise your business, from your logo and colours to the way your brand sounds.") +
          p("Set it up before you start designing and the Studio can do more of the work for you. Templates can use your logo and business details, while Quick Edit can apply your colours and typography across an entire design in just a few clicks. Your tone of voice also gives the Creative Assistant more context when generating captions, helping its suggestions better reflect how your business communicates.") +
          p("<strong>Three reasons to set up your Brand Kit today.</strong>") +
          cards([
            ["Faster editing", "Apply your branding without changing every element individually."],
            ["More consistency", "Keep the same logos, colours and typography across your content."],
            ["Better AI output", "Give your Creative Assistant more context about your business."],
          ]) },

      { title: "Before You Build Your Brand Kit",
        body_html:
          p("<strong>First, know what you're building.</strong>") +
          p("Your brand isn't just your logo. It's the way your business looks, sounds and presents itself consistently, from the colours and typography you use to the language you communicate in.") +
          p("For an estate agent, that consistency matters.<br>People might see a For Sale board today, an Instagram post next week and a property listing months later. A clear brand helps those separate moments feel like they came from the same business.") +
          p("<strong>What makes up your brand?</strong>") +
          cards([
            ["How you look", "Your logo, colours, typography and imagery."],
            ["How you sound", "Your language, personality and tone of voice."],
            ["Who you're for", "The audience you're trying to reach and the market you operate in."],
            ["What you stand for", "The impression you want people to have of your business."],
          ], 2) +
          panel("Why does it matter for an estate agent?",
            p("Your brand does some of its work before you ever speak to someone. Sellers are forming an impression through your boards, listings, website, social media and marketing long before they book a valuation.<br>A consistent brand helps make that impression recognisable and intentional.")) +
          p("<strong>Do you already have brand guidelines?</strong>") +
          p("If you have brand guidelines, keep them nearby while setting up your Brand Kit. They should contain most of the information you'll need.<br>If you don't, don't guess your way through it. Take some time to decide how you want your business to look and sound before you start creating content.") +
          ctaBox("Need to create your brand?",
            "Our Before You Post series covers the foundations behind your marketing, including your audience, positioning, brand and content strategy.",
            "/account/guides", "Read the series") },

      { title: "Build Your Brand Kit",
        body_html:
          p("Six parts to fill in. Open any of them for what to add and why it matters.") +
          tip("The three boxes at the top of your Brand Kit keep track for you. They show what's still missing and take you straight to it. If your brand supplies your kit, you'll see that there too, with a button to confirm it's still up to date.") +
          openers([
            ["Business", "Your name, location and slogan",
              p("Add your business name, the area you cover and your slogan if you use one.") +
              p("Make sure they're written exactly as you'd want them to appear publicly. Your business information can be used elsewhere in the Member Hub and within your content.")],
            ["Logos", "Light and dark versions of your logo",
              p("Upload at least two versions of your logo: one dark and one light. This gives you an option that works against both light and dark backgrounds.") +
              p("Use high-quality files with transparent backgrounds wherever possible. This avoids unwanted boxes around your logo and gives you much more flexibility when designing.") +
              tip("Templates you've purchased can automatically use the logo saved in your Brand Kit, so it's worth getting this right before you start creating.")],
            ["Colours", "Up to six brand colours",
              p("Add up to six colours from your existing brand palette. Enter the hex code for each colour to make sure you're using the exact shade.") +
              panel("What's a hex code?",
                p("A hex code is the six-character reference used to identify a specific digital colour, for example <code>#E32237</code>. You'll usually find yours in your brand guidelines, or you can ask whoever created your branding.")) +
              tip("You don't need to fill all six spaces. Add the colours your business actually uses, including any neutral shades that regularly appear in your designs.")],
            ["Typography", "Your heading and body fonts",
              p("Choose one font for headings and one for body copy. The Studio uses Google Fonts, so start by searching for the fonts already used in your branding.") +
              p("Can't find yours? Look for a similar Google Font rather than choosing something completely different. Aim for a similar shape, weight and overall feel.") +
              tip("If you already have brand guidelines, use them as your starting point rather than choosing new fonts simply because you prefer them.")],
            ["Tone of voice", "How your brand should sound",
              p("Your tone of voice describes how your business communicates, from the personality behind your writing to the language you use with your audience.") +
              p("Add as much useful detail as you can. The Creative Assistant uses this information alongside its knowledge of property when generating captions, helping the content it creates better reflect your business.") +
              p("Not sure what to write? The next part covers what makes a useful tone of voice, what to include and an example.")],
            ["Your details", "Headshot, contact details and review link",
              p("Add your headshot, email address, telephone number and review link. These details can then be used within selected Studio designs and your contact presets for calls to action and closing slides.") +
              ul("<strong>Headshot:</strong> a clear, recent image you're happy to use across your marketing. Square works best, around 600&times;600.",
                 "<strong>Email:</strong> the address you want customers to contact you on.",
                 "<strong>Telephone:</strong> the number you'd normally publish across your marketing.",
                 "<strong>Review link:</strong> where customers leave you a review, such as your Google reviews page. When you plan a testimonial request in your Marketing Planner, this is the link it sends.")],
          ]) },

      { title: "Finding Your Voice",
        body_html:
          p("<strong>Your tone of voice is how your business sounds.</strong>") +
          p("Tell us how you communicate with your audience and the Creative Assistant can use that context when helping you write captions. The more useful detail you provide, the better it can understand how your business should sound.") +
          p("<strong>Think about:</strong>") +
          cards([
            ["Your audience", "Who are you usually speaking to? First-time buyers, families, landlords, downsizers, premium homeowners or a broad local market?"],
            ["Your personality", "Should you sound friendly, confident, knowledgeable, conversational, polished, direct or something else?"],
            ["Your language", "Do you keep things simple and informal, or is your communication more considered and professional?"],
            ["Your market position", "Are you a premium agency, an approachable local independent, a personal agent or something different?"],
            ["What to avoid", "Are there words, phrases, clich&eacute;s, emojis or styles of writing that simply don't sound like you?"],
            ["Tip", "That last one is worth keeping. Telling AI what you don't sound like can be just as useful as telling it what you do.", "tip"],
          ]) +
          example(
            p("We're a friendly, knowledgeable independent estate agency speaking mainly to homeowners and families in our local area. Our tone should feel confident and professional without being formal. We use straightforward language, keep property jargon to a minimum and want our social media to sound like a real person rather than corporate marketing. Avoid clich&eacute;s, excessive emojis and over-the-top sales language."),
            "Not a script to copy - it shows the kind of detail that's useful.") },

      { title: "Put Your Brand Kit to Work",
        body_html:
          p("Once your Brand Kit is set up, you don't need to rebuild your branding every time you create something.") +
          go([
            ["Open a template", "Your saved logo and business information can already be applied.", "/account/studio", "/images/learn/brand-kit/work-template-v1.jpg"],
            ["Quick Edit", "Apply your colours and typography across an entire design in a few clicks.", "/account/editor?new=1", "/images/learn/brand-kit/work-quick-edit-v1.jpg"],
            ["Create a caption", "Your tone of voice gives the Creative Assistant more context about how your business communicates.", "/account/editor?new=1", "/images/learn/brand-kit/work-caption-v1.jpg"],
            ["Add your details", "Use your saved headshot and contact information to quickly create calls to action and closing slides.", "/account/profile", "/images/learn/brand-kit/work-details-v1.jpg"],
          ]) +
          panel("Changed your branding?",
            p("Update your Brand Kit whenever you need to. Your latest details will then be ready for the next thing you create.")) },
    ],
  }),

  guide({
    slug: "training-studio",
    title: "Your First Design",
    summary: "Open your first template, make it your own and turn it into a finished post.",
    est_minutes: 10, sort_order: 3,
    // Dani, 15 Oct: the coffee and magazine, on the card and on the cover.
    art: "/images/learn/your-first-design-cover.webp",
    cover_url: "/images/learn/your-first-design-cover.webp",
    lessons: [
      { title: "Start With a Template", walk: "studio-template", video_url: "",
        body_html:
          /* Dani's copy, 12 Oct. */
          p("The Studio is where you create and customise your social media content, whether you're working with one of our templates or creating something of your own.") +
          p("<strong>For your first design, we're going to start with a template.</strong>") +
          /* One paragraph, broken rather than split: what you get, then what to
             do with it. Dani, 12 Oct. */
          p("Every Member Hub account includes a free Demo Pack with three ready-made designs, so you can get familiar with the Studio without purchasing anything.<br>Choose a template, make a few changes and see how everything works. You don't even need to publish the finished post. This is simply an opportunity to explore the editor and learn the tools you'll use most often.") +
          shotOpen("bkx-studio", "Your Studio",
            "Take a look around the Studio homepage and see where your templates, saved designs and creative tools live.",
            "/images/learn/demo/studio-page-v1.jpg",
            cards([
              ["Your packs", "Find the content packs you own, including your free demo templates."],
              ["Your designs", "Jump back into your most recent designs. Select See all designs to open your complete design library."],
              ["Create a design", "Start something completely new with a blank canvas."],
              ["Design tools", "Shortcuts to useful Studio tools, from the Caption Generator to your Brand Kit."],
            ], 2)) +
          /* "Let's open your first template" is the walk box's own heading, and
             since 12 Oct it carries the experiment tip as its second line too:
             three coloured cards in a row on page one was too many, and the tip
             belongs with the thing it is a tip about (walkthroughs.js, `note`).

             "Ready to create your own?" has moved to the end of the course.
             Dani, 12 Oct: "at this point, they're not ready to create their
             own" — it is the last thing they read, not the first. */
          "<!--WALK-->" },

      { title: "Make It Your Brand", walk: "studio-make-yours",
        body_html:
          /* Dani's copy, 12 Oct. The order is hers too: the Brand Kit card
             comes before the walk, because somebody without a kit cannot do
             what the walk is about to show them. */
          p("<strong>Start with your branding.</strong>") +
          p("Before you start changing the content, let's make sure the design looks like it belongs to your business.") +
          p("To use the Studio's branding features, you'll first need to complete your Brand Kit. This stores your logos, colours and fonts, allowing the Studio to apply them to your designs automatically.") +
          /* One paragraph, broken rather than split: the second sentence is
             what you see once you have done the first. */
          p("Once your Brand Kit is complete, open the <strong>Brand</strong> tab in the editor and select <strong>Make this design yours</strong>.<br>You'll see the colours and fonts currently used in the template alongside those saved in your Brand Kit. Choose your replacements, and the Studio will update the matching elements throughout your design.") +
          ctaBox("Haven't completed your Brand Kit?",
            "You'll need to do this before using Make this design yours. It only takes a few minutes and means you won't have to manually update your branding every time you create something.",
            "/account/profile", "Set up your Brand Kit") +
          "<!--WALK-->" },

      { title: "Make It Your Content",
        body_html:
          /* Dani's copy, 12 Oct. */
          p("<strong>Making the content your own.</strong>") +
          p("With your branding in place, it's time to adapt the template to the post you want to create.<br>You don't need to learn every feature in the Studio straight away. For now, concentrate on the four things you'll probably use most often: changing text, replacing backgrounds, swapping images and adjusting the layout.") +
          toolCards([
            ["Change the words",
              p("Select any text on your design to change the wording, or open the <strong>Text</strong> panel to edit it from the side menu.<br>From there, you can adjust the font, size, colour and alignment to suit your content.") +
              p("You can also use <strong>Text selection</strong> to find individual text boxes, particularly useful when you're working with a busier template."),
              "studio-text", 3, "Changing text in the Studio."],
            ["Change the background",
              p("Open <strong>Background</strong> and select <strong>Change image</strong> to replace the existing background with one of your own photos or an image from the Studio's free libraries.") +
              p("Once added, you can reposition the image and adjust how it fits within the design.<br>You can also replace the background with a solid colour or gradient, including colours saved in your Brand Kit."),
              "studio-background", 3, "Changing your background."],
            ["Change an image",
              p("If your template contains an image, select it and choose <strong>Replace image</strong>. Your new photo will take its place, keeping the original size and position.") +
              p("You can then adjust the image to make sure it sits correctly.<br>Want to add another photo? Open <strong>Images</strong> to upload your own or browse the free image libraries."),
              "studio-image", 3, "Replacing and adding images."],
            ["Resize and reposition",
              p("Templates give you a starting point, but your wording and imagery won't always fit exactly like the original.") +
              p("Select an element to move it, drag its corners to resize it or adjust the font size to make your text fit.<br>The Studio also displays alignment guides as you move elements, helping you keep everything neatly positioned."),
              "studio-layout", 3, "Moving and resizing elements."],
          ]) },

      { title: "A Few Things Worth Knowing",
        body_html:
          p("A handful of things that come up on almost everybody's first design.") +
          /* Dani's copy, 12 Oct. */
          cards([
            ["Text not fitting?", "Try reducing the font size or resizing the text box. You can also move it slightly to give your wording more room."],
            ["Image not sitting right?", "Before choosing another photo, try repositioning or resizing the one you've added. Sometimes a small adjustment makes all the difference."],
            ["Made a mistake?", "Use <strong>Undo</strong> at the top of the editor or Ctrl/Cmd&nbsp;+&nbsp;Z. You're working on your own copy, so the original template is always there if you need it."],
            ["Don't forget the other pages", "Creating a carousel? Open <strong>Pages</strong> and check each slide before downloading. Make sure your branding, wording and contact details are correct throughout."],
          ], 2) +
          panel("Your Creative Assistant",
            p("Need a hand? Your Creative Assistant is there whenever you get stuck. Ask it how to use a feature, find your way around the Member Hub or get help with something you're working on.<br>It can also help with the creative side, from writing captions and refining copy to coming up with content ideas when you're not sure what to post.")) },

      { title: "Finish Your Design", walk: "studio-finish",
        body_html:
          /* Dani's copy, 12 Oct. Her order too: the next course is trailed
             before the walkthrough, so the page ends on the thing to go and
             do rather than on the thing to read later. */
          p("<strong>Your design is ready. What's next?</strong>") +
          p("Once you're happy with your design, you can download it to your device or take it straight into your Marketing Planner.") +
          cards([
            ["Download", "Download your finished design when you're ready to publish it.<br>For social media graphics, we'd generally recommend PNG for a good balance of image quality and compatibility."],
            ["Plan your post", "Once your design is ready, you can add it to your content calendar and choose when you'd like to publish it. Set a reminder and your finished content will be sent directly to your chosen device, making it easy to post to your social media when the time comes."],
          ], 2) +
          panel("Coming Up: Planning Your Marketing",
            p("We'll cover the Marketing Planner, reminders and how to plan all of your marketing in more detail in the next course.")) +
          "<!--WALK-->" },

      { title: "Saved and Ready When You Are", walk: "studio-designs",
        body_html:
          /* Dani's copy, 12 Oct. Her order too: the walkthrough comes after
             the sign-off, with the next course last. */
          p("The Studio automatically saves your work as you create, so you don't need to finish everything in one sitting.") +
          p("Your four most recent designs appear under <strong>Your designs</strong> on the Studio homepage. Select <strong>See all designs</strong> to open your complete library, where you can return to previous designs, continue editing or download them again whenever you need to.") +
          cards([
            ["TMKE Tip", "Although the Studio saves your changes automatically, check that saving has finished before leaving the editor. You'll see the saving status at the top of the screen.", "tip"],
          ], 1) +
          p("<strong>Your first design is done.</strong>") +
          p("You've opened a template, applied your branding, customised the content and created your first design in the Studio. And now you know the basics, the next one should feel considerably easier.") +
          "<!--WALK-->" +
          /* Moved off page one on 12 Oct: somebody opening their first template
             is not ready to create their own, somebody who has just finished
             one is. Dani's page-six copy does not list it — kept here pending
             her word, since she asked for it to be moved rather than dropped. */
          ctaBox("Ready to create your own?",
            "Once you're comfortable editing templates, our Creating in the Studio course takes you through starting from scratch and the wider creative tools available to you.",
            "/account/guides", "Explore the course") +
          ctaBox("Up Next: Planning Your Marketing",
            "Plan your posts, print, events and campaigns in one calendar, with reminders when it's time.",
            "/account/guides/read?g=training-planner&p=1", "Start the course") },
    ],
  }),

  /* Rewritten 17 Oct 2026 for the Planner as it now is: a marketing calendar
     of posts AND activities in six groups, campaigns, ideas and key dates,
     reminders and calendar sync (src/data/marketing-activities.js). The why
     lives here; the walkthrough cards say where and how. */
  /* Dani's revised Planner course (18 Oct, "TMKE Training Wording - Revised
     Planner Course"), brought up to date with that evening's changes: the two
     tabs, posts planned in the Content Calendar, the content plan, the sync
     carrying posts, Save & add to my calendar. A short tour of the page, then
     a focused walk for each job (walkthroughs.js). */
  guide({
    slug: "training-planner",
    title: "Planning Your Marketing",
    summary: "Plan your social media, print, campaigns and everything else you do to market your agency, all in one place.",
    est_minutes: 11, sort_order: 4, art: "https://assets.tmke.co.uk/orange-1.webp",
    lessons: [
      { title: "More Than a Content Calendar", walk: "planner", video_url: "",
        body_html:
          p("Your Planner is more than somewhere to schedule social media posts. It brings your wider marketing together, from creating content and arranging photography to canvassing, property campaigns, networking and requesting reviews.") +
          p("Seeing it together makes it easier to plan ahead, keep track of what needs doing and make sure the different parts of your marketing work together. So the Planner has two tabs: the <strong>Marketing Planner</strong> for your marketing activities, and the <strong>Content Calendar</strong> for your posts. A post is something you design, write and publish; a leaflet drop or an open house is something you do on a day. Each is planned in its own way, in its own tab.") +
          p("Click a day to get started. The Planner already knows the date you selected, so you only need to add the details that matter.") +
          tip("You don't need to fill every day. Use the Planner to plan the marketing you can realistically deliver, not to create extra work.") },

      { title: "What Can You Plan?",
        body_html:
          p("In the Marketing Planner, select a day and choose what you're planning. Activities are organised into six groups, each with its own colour, so you can recognise different types of marketing at a glance.") +
          cards([
            ["Content & Social", "Content planning, Content Studio sessions, agent filming days, emails and paid advertising."],
            ["Property Marketing", "Property photography or filming, open houses and property events."],
            ["Print & Canvassing", "Creating print designs, ordering print marketing and planning leaflet drops."],
            ["Campaigns", "Story of the Sale, new listing, open house and seasonal campaigns."],
            ["Business & Community", "Local events, networking, testimonial requests and marketing follow-ups."],
            ["Something Else", "Any other marketing activity, with your own title and details."],
          ]) +
          p("Some activities only need a time and a note. Others offer useful extras, such as a checklist, linked designs, files or links. These are optional, so you can keep an entry as simple as you need.") +
          /* An example month, opening to both tabs (Dani, 18 Oct). Captured
             from the Planner with a realistic November supplied. */
          shotOpen("pl-key", "The Colour Key and Your Posts",
            "Each group in its own colour, and where your posts show.",
            "/images/learn/demo/shots/planner-key--marketing-planner@2x.webp",
            p("The colour key sits above the calendar. Your social media posts are planned in the Content Calendar; in the Marketing Planner, a day with posts shows how many, so you can still see the whole picture. A campaign runs across its days as a thin bar.") +
            bigShot("/images/learn/demo/shots/planner-key--content-calendar@2x.webp",
              "The same month in the Content Calendar: your posts on their days, with post ideas and key dates. A dashed post is still to design.")) },

      { title: "Planning Your Social Media", walk: "post-plan",
        body_html:
          p("Posts live in the <strong>Content Calendar</strong>, alongside the post ideas and key dates written for you. Open a day and choose <strong>Plan a post for this day</strong>. There are three ways to plan it, depending on whether your content is already made.") +
          cards([
            ["Use one of your designs", "Choose a design you've already saved in the Studio."],
            ["Design from a template", "Make it from your packs, then plan it from the Studio."],
            ["Upload a post", "Add a file made outside the Studio, or a link to it."],
          ]) +
          p("Then add the caption, with <strong>Generate with AI</strong> if you'd like a hand, and the time it goes out. Tick <strong>Remind me on the day</strong> and we'll email you the design and caption at 8am that morning, ready to post.") +
          p("The Content Calendar helps you prepare and remember your posts. It doesn't publish to your social media accounts for you.") +
          panel("Planning a month of posts?",
            p("We love an organised Ollie! Use your Content Planner to map out your month, decide what you're posting and when, and keep everything in one place. You can create new designs or link ones you've already made, so your content is ready when you need it.")) },
          /* The content plan gets a short guide of its own (Dani, 18 Oct); link
             it in the panel above once it's written. */

      { title: "Planning Your Marketing Activities",
        body_html:
          p("The Marketing Planner is where you organise the work that happens around your social media. Here are just a few of the ways you can use it to plan and manage your marketing, with plenty more to explore.") +
          cards([
            ["Photography and filming", "For property photography or filming, a Content Studio session or an agent filming day, explore TMKE's services, see the brochure or book with us. Already arranged it yourself? Add it to your calendar. Anything you book with TMKE appears on its own."],
            ["Print and canvassing", "Plan when you'll create a print design, order materials or deliver them. Open your print packs or start a print design in the Studio, and keep the details alongside the activity."],
            ["Campaigns", "Choose a campaign, add its details and work through a ready-made checklist you can change to suit you. Link designs you've already made, and Plan these posts puts each one on its day in your Content Calendar. The campaign lists them, with their dates and times."],
          ]) +
          "<!--WALK:plan-filming--><!--WALK:plan-print--><!--WALK:plan-campaign-->" },

      /* Dani's copy (19 Oct). Staying organised (the sync, Save & add) moved
         to the last part, with making the Planner work for you. */
      { title: "Requesting Reviews", walk: "plan-testimonial",
        body_html:
          p("<strong>A good review is worth asking for.</strong>") +
          p("Happy clients don't always think to leave a review, even when they've had a great experience. A simple follow-up after a successful sale or let can make all the difference.") +
          p("Your Marketing Planner makes that easier, with ready-written email and WhatsApp messages you can personalise and send to your clients.") +
          p("<strong>Choose how you'd like to ask</strong>") +
          p("Not every agent communicates in the same way, so we've included three different approaches:") +
          cards([
            ["Friendly &amp; Personal", "A warm, conversational message that feels natural and approachable."],
            ["Professional &amp; Appreciative", "A slightly more formal approach that thanks your client for choosing you."],
            ["Short &amp; Direct", "A quick, straightforward request that gets straight to the point."],
          ]) +
          p("Each option is available as an email or WhatsApp message, so you can choose whichever suits your relationship with the client.") +
          p("<strong>Your details, already included</strong>") +
          p("Your Planner uses the information saved in your Brand Kit to personalise the messages with your name, business details and review link.") +
          p("Whether you collect reviews through Google, Trustpilot or your own website, simply add the relevant link to your Brand Kit and it'll be included in your review requests.") +
          p("All you need to do is add your client's name, check the wording and copy the message into your email or WhatsApp.") +
          p("<strong>Plan it for later</strong>") +
          p("You don't need to send the request immediately. Add it to your Marketing Planner for a date that suits you, such as a few days after completion. You can also set a reminder so you don't forget to follow up.") +
          tip("The best time to ask for a review is when the experience is still fresh. Keep your message personal, thank your client for working with you and make it easy for them to leave their feedback.") },

      { title: "Make Your Planner Work for You",
        body_html:
          p("The Planner is there to help you plan, not to give you another list to keep up with.") +
          p("Look out for post ideas and key dates in your Content Calendar. If a prompt suits your audience, add it to your content plan or open it and start designing. If it doesn't, leave it. Your own marketing priorities come first.") +
          p("Select anything you've planned to review its details, make changes or check what's still outstanding. The colours, and the two tabs, show how your posts, campaigns, print and local activity fit together across the month.") +
          p("Start with the things you already know are coming up, then add the smaller tasks around them. A realistic plan you can follow is more useful than a packed calendar you never come back to.") +
          p("<strong>In the calendar you use every day</strong>") +
          p("<strong>Sync to my calendar</strong> adds both tabs to Apple Calendar, Google Calendar or Outlook. Your activities appear alongside your other commitments, and each post arrives with its design and caption, as a reminder to post it. Updates can take a little while to appear, depending on your calendar app.") +
          p("Not synced? When you add something, choose <strong>Save &amp; add to my calendar</strong> to put that entry in your calendar as you save it.") +
          tip("Try planning around your next property launch or local event. Add the main activity first, then the posts, print and follow-ups that support it.") +
          p("Need ideas? Explore this month's trends, the Evergreen Content course and practical guides in the Training Studio.") },
    ],
  }),
];

/* ---- Content Calendar ----------------------------------------------------
   Course 2, Getting the Most From Your Content Calendar: Dani's copy, 20 Nov,
   laid out the house way (labelled points are cards, a mid-lesson heading is
   a bold line). No longer held (Danielle, 23 Nov): its level does the gating,
   so it is on Learn and in the reader for members who have the Content
   Calendar and hidden from everyone else (src/lib/guide-level.js). TPE and
   PPE agents get that level when the December rule is switched on. */
export const CALENDAR_GUIDES = [
  /* Course 1, Using Your Content Calendar: Danielle's copy, 23 Nov, the how-to
     before Course 2. Same level as Course 2, so the same members see it. Her
     "Show me" cards are each lesson's walkthrough steps (walkthroughs.js),
     added lesson by lesson as the walks are built. */
  guide({
    slug: "training-calendar-use",
    title: "Using Your Content Calendar",
    summary: "Find your monthly posts, personalise them in the Studio and plan or schedule your content.",
    est_minutes: 10, sort_order: 5, training: false, topic: "content-calendar", level: "calendar",
    lessons: [
      /* Lessons 1 and 2 as one part (Danielle, 23 Nov: "combine 1 and 2"),
         titled Finding Your Templates. Her two intro lines open it, then two
         cards side by side, each with its own Show me: finding the calendar,
         and opening a post. So the Overview goes back to the card line. */
      { title: "Finding Your Templates",
        body_html:
          p("Your Content Calendar gives you ready-made social media content for every weekday, with designs, captions and guidance to help you make each post your own.") +
          p("This course takes you through finding your content, editing it in the Studio and adding it to your Planner. If you have Content Calendar Plus, you'll also learn how to schedule or publish directly to social media.") +
          toolCards([
            ["Finding Your Content Calendar",
              p("Your Content Calendar sits within the Planner, alongside your own planned marketing activities.") +
              p("Each month, you'll find a collection of posts organised by date. Every post has a title and content pillar, helping you see what's planned and what each post is designed to achieve.") +
              p("You can browse the month, open individual posts and decide which ones you'd like to use. You don't have to follow the suggested dates or use every post."),
              "cc-find", 1, "Find your Content Calendar."],
            ["Opening a Post",
              p("Selecting a post opens its details, including the suggested posting date, content format, caption and our guidance on what to change.") +
              p("Before opening the design, take a moment to read <strong>How to edit</strong>. This explains which details need personalising and whether you'll need to provide any photographs, information or footage of your own.") +
              p("When you select <strong>Use This Template</strong>, the design opens in the Studio and creates your own copy in <strong>Your designs</strong>. You can then edit and save it without changing the original template."),
              "cc-post", 1, "Open a post."],
          ]) },

      { title: "Editing Your Design", walk: "cc-edit",
        body_html:
          p("Most of the editing you'll need to do is already organised for you.") +
          p("When your design opens in the Studio, select <strong>Start</strong> from the left-hand menu. At the top, you'll find information about the post, followed by an <strong>Edit</strong> section containing the words and images you can change.") +
          p("Rather than moving elements around the page, you can work through this section and update the relevant details. The layout stays in place, so you can focus on making the content suitable for your business.") +
          p("<strong>What fills in automatically?</strong>") +
          p("Where your Brand Kit contains the relevant information, the Studio can automatically populate details such as your name, contact information, area, logo and photographs.") +
          p("This means some parts of your design may already be complete when you open it.") +
          p("You should still check everything before saving, particularly where a post includes property details, local information or wording that needs to reflect your own experience.") +
          p("<strong>Editing carousels</strong>") +
          p("Carousels contain several slides, and each slide has its own content to review.") +
          p("Use <strong>Pages</strong> on the left-hand menu to move between slides. As you select a different slide, the <strong>Edit</strong> section updates to show the words and images available on that particular page.") +
          p("Make sure you work through every slide before saving the finished carousel.") },

      /* Reels as a part of their own (Danielle, 23 Nov). */
      { title: "Reels", walk: "cc-reels",
        body_html:
          p("Reels work slightly differently from single-image posts and carousels.") +
          p("For each reel, we provide an editable cover, a suggested caption and guidance on what to film. You'll need to create the video yourself.") +
          p("You can film and edit your reel using your phone or your preferred video editing app.") +
          p("Once it's ready, you have two options:") +
          ul("Upload your finished video when adding the post to your Planner or scheduling it through Content Calendar Plus.",
             "Download the reel cover and publish or schedule the video yourself through your chosen social media platform.") +
          p("If you upload the video through the Studio, it can be kept together with the planned post, making it easier to manage everything in one place.") },

      /* Captions, then the Planner and sharing side by side, each card with
         its own Show me (Danielle, 23 Nov: "Combine captions with Adding
         posts to planners also include Scheduling"). The captions walk sits
         under the captions copy (<!--WALK-->). Scheduling's card is now
         Share to Socials With Content Calendar Plus. */
      { title: "Captions, Planning and Sharing", walk: "cc-captions",
        body_html:
          p("Alongside your designs, we provide suggested captions to help you get your posts ready more quickly.") +
          p("Where possible, captions include information from your Brand Kit, but some details will still need adding or changing. These might include a property address, a local recommendation, a personal experience or something specific to your business.") +
          p("You can review and amend the caption when adding a post to your Planner or sharing it directly to social media.") +
          "<!--WALK-->" +
          toolCards([
            ["Adding Posts to Your Planner",
              p("If you're using the standard Content Calendar, you can add your finished designs to your Planner and organise when you'd like to publish them.") +
              p("Adding a post to your Planner doesn't publish it to social media. It keeps your content organised and gives you the option to receive everything you need by email.") +
              p("You can have the image and caption emailed to you immediately or set a reminder for the day you plan to publish.") +
              p("When the email arrives, you'll have your content ready to upload to Instagram or Facebook, whether you're posting from your phone or desktop.") +
              p("You can also sync your Planner with your usual work calendar, helping you see your social media activity alongside the rest of your schedule."),
              "cc-plan", 4, "Add a post to your Planner."],
            ["Share to Socials With Content Calendar Plus",
              p("If you have Content Calendar Plus, you can go a step further and schedule or publish posts directly to Instagram, Facebook or both.") +
              p("This means you can prepare your content in the Studio, choose when you'd like it to go out and let the scheduling feature handle the publishing.") +
              p("Before you begin, make sure your social media accounts are linked under <strong>Your Account</strong> &rarr; <strong>Plan</strong> &rarr; <strong>Your social accounts</strong>.") +
              p("You'll find step-by-step instructions in our separate guide, <a href=\"/account/guides/read?g=training-calendar-link-accounts\">Linking Your Accounts</a>.") +
              p("<strong>Scheduling your content</strong>") +
              p("Once your accounts are connected, select <strong>Share</strong> in the Studio and choose the platform you'd like to publish to.") +
              p("You can review the caption, choose whether to post immediately or schedule for later, and select both platforms if you'd like to share the same content to Instagram and Facebook.") +
              p("For reels, upload your finished video so it can be published alongside the cover you've prepared.") +
              p("Scheduled posts will appear in your Planner, where you can check their status or make changes before they're published."),
              "cc-schedule", 4, "Schedule a post."],
          ]) },
    ],
  }),

  guide({
    slug: "training-calendar-content",
    title: "Getting the Most From Your Content Calendar",
    summary: "The thinking behind your monthly posts, and how to make them work for your business.",
    est_minutes: 12, sort_order: 6, training: false, topic: "content-calendar", level: "calendar",
    lessons: [
      { title: "Understanding the Different Formats",
        body_html:
          p("Your Content Calendar is designed to make planning your social media easier, but there's a little more to it than having posts ready to use.") +
          p("Each month, we plan a mix of content formats, topics and ideas to help you build a recognisable presence, demonstrate your expertise and stay connected with your local audience. This course explains the thinking behind that approach and how to make the most of what we've created.") +
          p("<strong>Not every message is best delivered in the same way.</strong>") +
          p("That's why your Content Calendar includes three different formats: single-image posts, carousels and reels. Each has a different purpose, and understanding those differences will help you choose the right content for your audience.") +
          formats([
            ["Single-image posts", "A single-image post communicates one main message through a designed graphic or photograph. They're particularly useful when you want someone to understand something quickly, whether that's a property tip, a local announcement, a seasonal message or a reminder about your services.",
              "An editable design and a ready-written caption that you can personalise before posting."],
            ["Carousels", "A carousel brings several images or slides together in one post, allowing people to swipe through the content. They're particularly useful for explaining something in more detail, breaking information into smaller sections or telling a story across several slides.<br><br>But carousels don't always need lots of text. They can also be highly visual, showcasing a property's interiors, exploring different design styles or sharing a collection of photographs that give people a better sense of who you are.",
              "A complete set of editable slides and a caption to accompany the post."],
            ["Reels", "Reels are short-form videos that give your audience a different way to engage with your content. They're particularly effective for introducing yourself, showcasing properties, sharing local knowledge or giving people a glimpse into your working day.<br><br>Video allows you to show things that photographs alone can't always capture, from the flow of a property and its standout features to your personality and approach as an agent. Reels can also help your content reach people who don't already follow you, although reach will depend on the content and how people respond to it.",
              "A reel cover, a suggested filming concept, guidance on what to capture and a ready-written caption. You'll need to film and assemble the video yourself."],
          ]) +
          p("<strong>Why we use all three</strong>") +
          p("Variety isn't just about making your feed look different. Some messages need only a few seconds of attention. Others deserve a little more explanation. And some are far more effective when they come directly from you.") +
          p("By using different formats, you can communicate in ways that suit the subject, rather than trying to make every idea fit the same type of post. You don't need to use every format equally, but we'd encourage you to include a mixture over the course of the month.") },

      { title: "Understanding Your Content Pillars",
        body_html:
          p("A successful social media presence needs to do more than advertise properties or remind people that you're an estate agent.") +
          p("People might follow you because they're thinking about moving, because they enjoy your local content or simply because they find your advice useful. Your content needs to give those different audiences reasons to keep paying attention. That's why we build every monthly calendar around four content pillars.") +
          cards([
            ["The Person Behind the Business", "<strong>Helping people get to know you.</strong><br><br>Estate agency is a personal service. When someone chooses an agent, they're trusting a person to guide them through an important decision. This pillar gives your audience an opportunity to understand who you are, how you work and what matters to you.<br><br>It might include an introduction, a behind-the-scenes reel, something you've learned through your career or a glimpse into your life outside work.<br><br>The purpose isn't to share everything about yourself. It's to become more familiar and approachable to the people who may eventually need your services."],
            ["Educate and Empower", "<strong>Demonstrating your knowledge by helping people.</strong><br><br>Buying, selling and letting property can be complicated, particularly for people who haven't done it before. This pillar focuses on answering questions, explaining processes and sharing advice that helps your audience make more informed decisions.<br><br>It might cover preparing a home for sale, understanding a valuation, navigating a property chain or common mistakes to avoid.<br><br>Useful advice gives people a reason to follow you before they're ready to move. It also helps demonstrate your expertise without needing to tell people how experienced you are."],
            ["Promote Your Service With Purpose", "<strong>Showing people what you do and why it matters.</strong><br><br>Your social media should help generate business, so there's absolutely a place for promoting your services. The difference is how you approach it. Rather than repeatedly asking people to book a valuation or list their property, this pillar focuses on explaining the value of what you offer.<br><br>That might mean showing how you market a property, explaining your approach to viewings, sharing a client experience or highlighting what makes your service different.<br><br>You're helping potential clients understand what working with you would actually look like."],
            ["Connect With the Community", "<strong>Building your presence in the areas you serve.</strong><br><br>Local knowledge is one of the most valuable things an estate agent can demonstrate. This pillar is about the neighbourhoods, businesses, events and places that make your area what it is.<br><br>It might include a favourite local café, an upcoming event, a neighbourhood spotlight or a reel showing somewhere you particularly enjoy.<br><br>Not everyone following you will be planning to move. Local content gives people another reason to engage with your account and helps build recognition within your community."],
          ], 2) +
          p("<strong>Why the balance matters</strong>") +
          p("Each pillar serves a different purpose, but they work best together. Someone might first discover you through a local reel, follow you for your property advice and gradually become familiar with your personality and approach. When they eventually need an estate agent, they'll already have a sense of who you are and what you offer.") +
          p("That's the thinking behind our monthly calendar. We move between the four pillars so your content doesn't become overly promotional, too impersonal or focused on just one part of your business.") +
          p("You'll see the relevant content pillar on each post in your calendar, helping you understand its purpose before you decide how to use or personalise it.") },

      { title: "Why We Plan Five Days a Week",
        body_html:
          p("Your Content Calendar provides a planned post for every weekday, Monday to Friday. We do this to give you a reliable supply of content across the month, with enough variety to cover different topics, formats and content pillars.") +
          p("But five planned posts doesn't mean you need to publish five times a week.") +
          p("<strong>Start with a routine you can maintain</strong>") +
          p("Consistency matters because building familiarity takes time. If you post regularly, people have more opportunities to recognise your name, see your expertise and become familiar with your business.") +
          p("That doesn't mean you need to post every day, and it certainly doesn't mean that posting more automatically produces better results. For many agents, three posts a week is a sensible starting point. Others may comfortably manage four or five.") +
          p("The important thing is choosing a frequency you can realistically maintain, rather than posting every day for two weeks and then disappearing for a month.") +
          p("<strong>Leave room for your own content</strong>") +
          p("We deliberately leave weekends without planned posts. That gives you flexibility to share content that comes directly from your business, such as:") +
          ul("New property listings, price changes and recently agreed sales.",
             "Relevant local property news or market updates.",
             "Community events, local recommendations and spontaneous content.",
             "Reels showing properties, your working day or something happening in your area.") +
          p("You don't have to save those posts for weekends, either. If a new instruction comes in on a Wednesday, there's no reason you can't share it instead of the planned calendar post. Your own property marketing should always have room within your social media activity.") +
          panel("Don't mistake availability for obligation",
            p("Five planned posts and two free days are not an instruction to publish seven days a week. The calendar gives you options. It's there to make regular posting achievable, not create another daily task you feel you have to complete.")) },

      { title: "Making the Calendar Your Own",
        body_html:
          p("One of the most important things to understand about your Content Calendar is that it's a starting point, not a fixed schedule you have to follow.") +
          p("We've already developed the ideas, written the captions and prepared the creative content, but you know your business and your audience better than anyone. That local knowledge is what makes the calendar more valuable.") +
          p("<strong>Choose what works for you</strong>") +
          p("You might love some of the ideas we've planned and decide that others aren't quite right for your audience. That's fine. You can use three posts one week, five the next, or replace a planned post with something you've created yourself. There's no requirement to use every piece of content.") +
          p("<strong>Make the content relevant</strong>") +
          p("Where possible, add your own knowledge, examples and experiences. A general post about preparing a property for sale might be stronger with a tip you've learned from working with sellers in your area. A reel about local amenities will be more meaningful when it features places your audience actually recognises.") +
          p("And a post explaining your service should reflect how you genuinely work, rather than making claims that don't apply to your business. The templates give you a professional starting point. Your experience and personality make them relevant.") +
          p("<strong>Think about the overall mix</strong>") +
          p("If you're choosing only a handful of posts from the calendar, try not to select everything from the same content pillar. For example, three promotional posts might communicate what you offer, but they don't give people much opportunity to get to know you or benefit from your knowledge.") +
          p("A personal reel, an educational carousel and a service-led post would give your audience a more rounded picture. You don't need to achieve a perfect balance every week. Just be mindful of what your content is communicating over time.") +
          p("<strong>Plan around your business</strong>") +
          p("Your social media should support what's happening in your agency. If you're launching several properties, those listings might take priority. If it's a quieter week, you might use more of the planned content to maintain your presence. And if something relevant happens in your local market, you can respond to it rather than waiting for a particular date in the calendar.") +
          p("The aim is to use the calendar to support your marketing, rather than organising your marketing around the calendar.") },

      { title: "Before You Start",
        body_html:
          p("A little preparation will make your Content Calendar much easier to use, particularly when you're personalising posts or getting several ready at once. Here are a few things we'd recommend checking before you begin.") +
          checklist([
            ["Check your Brand Kit",
              p("Your Brand Kit holds the information used to personalise your marketing materials, including your name, contact details, logo and other relevant branding. Before editing your first post, open your Brand Kit in the Member Hub and check that everything is correct.") + p("This is particularly important because the same details can appear across multiple designs. Correcting them at the source will save you having to make the same changes repeatedly.") +
              `<a class="bk-check-go" href="/account/profile">View your Brand Kit &rarr;</a>`],
            ["Build a small library of your own content",
              p("Although we provide the designs, ideas and captions, some posts will need your own photographs or videos. Having a collection ready makes it much easier to personalise templates and create reels without having to film something from scratch every time. We'd recommend gathering:") +
              cards([
                ["Photographs of you", "A mixture of professional headshots and more natural lifestyle photographs."],
                ["Local photographs and footage", "Recognisable streets, independent businesses, parks and other places within your area."],
                ["Everyday working footage", "Short clips from your working day, such as arriving at a viewing, preparing marketing materials or travelling between appointments."],
                ["Property footage", "Clips of homes you're marketing, including interesting features and spaces that work particularly well on video."],
              ], 2).replaceAll('class="bk-card"', 'class="bk-card bk-tone--linen"') +
              p("You don't need expensive equipment or professionally produced footage for every post. Natural, well-lit content filmed on your phone can work well, particularly for behind-the-scenes and personal reels.") + p("If you'd prefer professional content, The Experts Group's Content Studio in Rugby and TMKE's property media services can help you build a library of photographs and videos.")],
            ["Connect your social media accounts",
              p("If you're using Content Calendar Plus, or another plan that includes scheduling and posting, make sure your Instagram and Facebook accounts are connected before you begin. This allows you to schedule or publish your content directly from your calendar, rather than downloading each post and uploading it manually.") + p("You'll find the instructions in our separate guide, Linking Your Social Media Accounts. If you're using the standard Content Calendar, you can still download your content and publish it yourself.")],
            ["Set up your Planner",
              p("If you're using the Planner to organise your social media alongside your other commitments, we'd recommend connecting it to your work calendar. That way, you can see your planned content alongside your existing schedule and make time for filming, editing or preparing posts.") + p("It's particularly useful if you're managing your social media yourself and want to set aside a little time each week rather than approaching every post individually.")],
            ["Decide how often you want to post",
              p("Before your first month, choose a realistic posting routine. You might decide to use three planned posts each week, with space for your own property content when you have something to share. Once you've settled into that routine, you can increase or adjust it based on what works for your business. You can always change your approach as you go.")],
          ]) +
          `<div class="bk-panel bk-tone--wine"><strong>Ready to put it into practice?</strong>${p("Head to Course 1, Using Your Content Calendar, for a step-by-step guide to finding, editing and using your monthly posts.")}</div>` },
    ],
  }),

  /* Linking Your Accounts (Danielle, 23 Nov), the guide Course 1 points to.
     One page for Content Calendar Plus: what sharing does, where to connect,
     what Instagram and Facebook ask, Zernio and the access given. Its Show
     me stops at Your Account: the rest happens on Instagram's and Facebook's
     own pages. Copy by the copywriter from her brief, with the wording
     already agreed on Your Account. Listed locked for anyone without Plus. */
  guide({
    slug: "training-calendar-link-accounts",
    title: "Linking Your Accounts",
    kind: "guide",
    summary: "Connect your Instagram and Facebook accounts so you can share and schedule posts straight from the Studio.",
    est_minutes: 4, sort_order: 7, training: false, topic: "content-calendar", level: "scheduling", level_lock: "locked",
    lessons: [
      { title: "Linking Your Accounts",
        body_html:
          p("<strong>What sharing to socials does</strong>") +
          p("With Content Calendar Plus, you can share posts from the Studio straight to Instagram, Facebook or both. You won't need to download a design and upload it yourself. Select <strong>Share</strong>, then choose <strong>Share to Instagram</strong> or <strong>Share to Facebook</strong>, and select <strong>Also share to Facebook</strong> or <strong>Also share to Instagram</strong> if you'd like the post on both. Once you've reviewed your caption, select <strong>Schedule it</strong> to choose a date and time at least 10 minutes ahead, or select <strong>Post now</strong>. If you're sharing a reel, add your video as you share and your design becomes its cover.") +
          p("<strong>Your Planner keeps track</strong>") +
          p("Every post you share or schedule is added to your Planner automatically, so you don't need to add it yourself. In the Planner, you can see whether a post is Scheduled, Posted or Failed. You can also change it, publish it straight away, or select <strong>Don't post it</strong> to stop it going out.") +
          p("<strong>Where to connect</strong>") +
          p("Before you can share, you'll need to link your accounts. Open <strong>Your Account</strong> from the menu at the top right, go to the <strong>Plan</strong> tab and find <strong>Your social accounts</strong>. You connect Instagram and Facebook separately, using <strong>Connect Instagram</strong> and <strong>Connect Facebook</strong>.") +
          showMe("cc-link", 0, "A guided look at Your Account. Finish brings you back here.", "See where to connect") +
          p("<strong>What happens next</strong>") +
          p("Both buttons take you to Instagram's or Facebook's own sign-in pages, and you finish the setup there. Each one asks for something slightly different:") +
          ul("<strong>Instagram:</strong> Sign in directly through Instagram using your Business or Creator account. Personal accounts aren't supported.",
             "<strong>Facebook:</strong> Sign in with your personal Facebook account, then select the business Page you'd like to connect. You'll need full control of the Page.",
             "<strong>Switching accounts:</strong> If Facebook asks you to switch accounts, select <strong>Continue</strong> to return to your personal account.") +
          p("When you've finished, you'll come back to <strong>Your Account</strong>, which confirms the account is connected.") +
          p("<strong>What you're giving access to</strong>") +
          p("We use Zernio to securely connect your social accounts, so you may see their name during setup. Connecting your accounts allows us to publish the posts you choose and see how they perform. We can't access your private messages, reply to comments or manage your advertising.") +
          p("<strong>Disconnecting</strong>") +
          p("You can disconnect an account at any time under <strong>Your social accounts</strong>. Once you disconnect, any posts scheduled to that account will no longer be published.") +
          p("If you don't publish or schedule anything for 30 days, we'll disconnect your accounts automatically. You can reconnect at any time.") },
    ],
  }),
];

/* ---- Print ---------------------------------------------------------------
   Your First Print Design: a canvassing card from the print pack, start to
   PDF. For The Experts Group's agents only (`audience: "teg"`, checked on the
   Learn page and in the reader). It sits in the Guides grid, not the
   Training row (`training: false`). Copy: Dani's review, 13 Oct, with three
   changes for accuracy -- the Brand Kit is opened from the hub's menu, the
   PDF is not called "print-ready" (the Studio exports no bleed), and no card
   size is given until the Canvassing Cards' size is confirmed.
   The walkthroughs are in walkthroughs.js (print-*), held back with
   `pending` until their pictures are taken. */
export const PRINT_GUIDES = [
  guide({
    slug: "print-first-design",
    title: "Your First Print Design",
    /* Dani's rewrite, 30 Oct: her words, laid out as the course lays things
       out elsewhere -- a list of labelled points is cards, a mid-lesson
       heading is a bold line, "Important" is a bold lead-in. */
    summary: "Create your first personalised canvassing card using the print templates available to agents of The Experts Group.",
    topic: "getting-started", audience: "teg", training: false,
    est_minutes: 10, sort_order: 5,
    /* Dani's own picture (30 Oct): the Valuation Invitation on a doormat,
       2560 x 1120. Held to the right so a narrower screen keeps the card. */
    cover_url: "/images/learn/print-first-design-cover-v2.webp", cover_pos: "88% 50%",
    lessons: [
      { title: "Finding Your Print Templates", walk: "print-find",
        body_html:
          p("<strong>Your print templates, ready to personalise.</strong>") +
          p("You'll find your print templates in the Design Studio, alongside your social media designs. They're organised into packs, with each pack containing templates created for a particular marketing purpose.") +
          p("In this course, we'll be using the Canvassing Cards pack. These templates are designed to help you reach homeowners in your local area, whether you're introducing yourself, promoting a property or encouraging someone to book a valuation.") +
          p("By the end of the course, you'll have created your own personalised card, ready to download and send to print.") +
          "<!--WALK-->" },

      { title: "Where Your Details Come From", walk: "print-details",
        body_html:
          p("<strong>Your Brand Kit is already set up.</strong>") +
          p("As an agent of The Experts Group, your Brand Kit is automatically populated when you join the Member Hub, using the information held about you and your business. This means your print templates can include your branding and contact information without you having to enter everything manually.") +
          p("Your Brand Kit contains two main sets of information:") +
          cards([
            ["Your brand", "Your company name, logo, brand colours, fonts, website and tone of voice."],
            ["Your details", "Your name, job title, area covered, telephone number, email address and approved headshot."],
          ], 2) +
          p("These details are automatically applied to your print templates, giving you a personalised starting point whenever you open a design.") +
          p("<strong>Important:</strong> Before creating your first card, check that your details are correct and up to date. If anything needs changing, update your Brand Kit and reopen the template to apply the latest information.") +
          ctaBox("Check your Brand Kit",
            "Review your contact details, area and branding before creating your first print design.",
            "/account/profile", "View your Brand Kit") +
          "<!--WALK-->" },

      /* Three steps rather than a walkthrough or a picture (Dani, 30 Oct):
         there is little to show, and a drag can't be shown in a still. */
      { title: "Your Headshot",
        body_html:
          p("<strong>Keeping your personal brand consistent.</strong>") +
          p("Your canvassing cards automatically include your approved headshot, helping homeowners recognise you and keeping your printed marketing consistent with The Experts Group's branding.") +
          p("Your headshot is managed centrally, so you won't be able to upload or replace it yourself. However, you can adjust how your photograph appears within the template, making sure it's positioned correctly before downloading your design.") +
          p("<strong>How to reposition your headshot</strong>") +
          cards([
            ["1. Select Your Photo", "Click your headshot on the card to open its editing options in the left-hand panel."],
            ["2. Select Reposition", "Select Reposition to adjust how your photograph sits within its frame."],
            ["3. Move and Resize", "Drag the image to change its position, or scroll to zoom in and out. Click away, or press Enter or Esc, when you're happy with the result."],
          ], 3) +
          cards([
            ["TMKE Tip", "Make sure your face is clearly visible and comfortably positioned within the frame. Avoid cropping too closely, particularly around the top of your head or your chin.", "tip"],
          ], 1) },

      { title: "Editing Your Card", walk: "print-edit",
        body_html:
          p("<strong>Make the design your own.</strong>") +
          p("Every print template has editable elements, allowing you to personalise the wording and photography while keeping the original layout and branding consistent.") +
          p("When you open a template, the Edit panel shows everything you can change on both sides of the card. The front of your card is designed to catch someone's attention, while the back gives you space to explain your message and encourage them to take the next step.") +
          p("Most canvassing cards include two main pieces of wording:") +
          cards([
            ["Your message", "Explain why you're contacting the homeowner and what makes the information relevant to them."],
            ["Your call to action", "Give them a clear next step, whether that's arranging a valuation, viewing a property or getting in touch."],
          ], 2) +
          p("You can also replace the placeholder photography with your own property images, helping make the design relevant to the home or area you're promoting.") +
          p("<strong>Need help with the wording?</strong>") +
          p("Your Creative Assistant can help you write or refine your message. It's designed for estate agency marketing and uses the tone of voice saved in your Brand Kit.<br>Explain what your card is promoting, who you're trying to reach and what you'd like them to do next. You can then review the suggested wording, make any adjustments and add it to your design.") +
          cards([
            ["TMKE Tip", "Keep your message short, relevant and focused on one clear action. Although the text automatically adjusts to fit the available space, that doesn't mean you need to fill every line.", "tip"],
          ], 1) +
          "<!--WALK-->" },

      { title: "Your QR Code", walk: "print-qr",
        body_html:
          p("<strong>Make it easy to take the next step.</strong>") +
          p("Every canvassing card includes a QR code, giving homeowners a quick and convenient way to find out more or contact you. By default, the QR code links to your website. However, you can change its destination to something more relevant to your card.") +
          p("For example, you might direct homeowners to:") +
          cards([
            ["A property listing", "Give people more information about a home you're marketing."],
            ["Your valuation page", "Encourage local homeowners to find out what their property could be worth."],
            ["WhatsApp", "Allow someone to start a conversation with you directly."],
          ], 3) +
          p("If you choose WhatsApp, you can add your mobile number and an optional opening message, making it even easier for someone to get in touch. Once you've selected your destination, choose <strong>Update QR code</strong> to apply the changes.") +
          panel("Always test your QR code",
            p("Before downloading your design, scan the QR code using your phone and check that it opens the correct destination.<br>Once your cards have been printed, you won't be able to change the destination on those printed cards. Taking a few seconds to test it now can prevent an expensive mistake later.")) +
          "<!--WALK-->" },

      { title: "Downloading for Print", walk: "print-download",
        body_html:
          p("<strong>Ready to print?</strong>") +
          p("Once you've finished personalising your canvassing card, take a moment to review the finished design before downloading it.<br>Check both sides carefully, paying particular attention to:") +
          cards([
            ["Contact details", "Make sure your name, telephone number, email address and other information are correct."],
            ["Photography", "Check that the images are relevant, clear and positioned correctly."],
            ["Wording", "Read through your message and call to action, checking for spelling mistakes and tone."],
            ["QR code", "Scan it one final time to confirm it opens the intended destination."],
          ], 2) +
          p("When you're happy with your design, open <strong>Download</strong>. The Studio automatically selects PDF for print designs, giving you a single file containing both sides of your canvassing card.") +
          "<!--WALK-->" +
          panel("Getting your cards printed",
            p("Your finished design is supplied as a PDF containing both sides of the card. When placing an order with your chosen printing provider, make sure you select the correct dimensions and double-sided printing.<br>You can find your design's dimensions in the Studio, alongside its name.") +
            p("<strong>Important:</strong> Check your printer's file requirements before ordering, including any bleed, safe-area or print-ready PDF specifications. A PDF download doesn't automatically guarantee compatibility with every printer.")) +
          p("<strong>Your first print design is ready.</strong>") +
          p("You've chosen a template, checked your details, personalised your design and prepared your canvassing card for printing.") +
          p("Next time, you'll know exactly where to start.") },
    ],
  }),
];

/* ---- Strategy -------------------------------------------------------------
   Strategy courses (Danielle, 15 Dec): past how to use the hub, into the
   marketing itself, with worksheets to fill in. Their own list, so they stay
   out of Getting Started (which lists every TRAINING_GUIDES course). */
export const STRATEGY_GUIDES = [
  /* Building Your Social Media Strategy (Danielle, 15 Dec; called Your 2027 Marketing Strategy until 18 Dec, when
     Samantha's 2027 strategy guide, /account/strategy, took that place. To be redone to match it): the Social Media
     Strategy Pack (2026/27 PDF) as a course, the first of the strategy
     courses that go past how to use the hub. Each topic is a part on why,
     then a worksheet to fill in on the page (sheet / ssAims above); the last
     part gathers every answer onto one page to print. Copy by the
     copywriter from her pack. Live from 15 Dec, on her go-ahead. Answers
     save to the member's account (src/lib/guide-answers.js) and the Planner
     shows them. */
  guide({
    slug: "strategy-social-media",
    title: "Building Your Social Media Strategy",
    summary: "Set your business objectives for 2027, then work out who you're marketing to, what you want social media to do and what you'll post, and bring it all together on one page.",
    intro: [
      "Planning your marketing for 2027 starts with knowing what you want your business to achieve and who you need to reach.",
      "This course takes you from your business objectives through your audience, your social media, your content pillars and your brand story, with a worksheet for each, so you finish with a strategy written in your own words.",
    ],
    est_minutes: 50, sort_order: 8, training: false, topic: "content-strategy",
    // Tier 1, the Content Calendar level: every agent of The Experts Group
    // has it. Shown with a padlock to everyone else (Danielle, 15 Dec).
    level: "calendar", level_lock: "locked",
    lessons: [
      /* Planning for 2027, from her session with agents on the Planner (15 Dec). */
      { title: "Planning Your Marketing for 2027",
        body_html:
          p("Most agents fit their marketing in around everything else. There are WhatsApp messages to answer, valuation requests, viewings, photos, reviews, compliance, HMRC and family life, so without a plan marketing is usually the first thing to be dropped. This course helps you plan 2027 differently, and this first part explains why it's worth the time.") +
          p("<strong>How people choose an agent is changing</strong>") +
          p("AI tools such as ChatGPT are extending the buyer journey. People can ask their questions long before they speak to an agent, so they arrive more informed from the outset. We expect the traditional marketing funnel to become much less relevant by the end of 2027, and the \"messy middle\" to matter more. That's the stretch between someone first thinking about a move and deciding who to call.") +
          p("<strong>Market to people who don't need you yet</strong>") +
          p("Most agents' marketing targets people who want to sell, buy or rent right now. If people are doing their research earlier, that's worth rethinking. We'd encourage you to market your business to people who don't need it yet, building know, like and trust without expecting an immediate return, so you're the agent of choice when they're ready.") +
          p("<strong>Considered, not reactive</strong>") +
          p("Reactive marketing is waking up on a Monday wondering what to post this week, knocking on a few doors or looking for an event to go to. Planning puts you in control of how you show up. It also keeps your marketing going at every stage, as much when your pipeline is quiet as when your diary is full. The goal is a return on the time and money you invest, which means listings, sales, landlord clients and tenants.") +
          p("<strong>The four stages of planning</strong>") +
          p("These four stages are often confused with one another, so it helps to see them in order:") +
          steps([
            ["Business Objectives", "What you want to achieve in 2027, set once a year. They're your starting point, because without them you can't know how to market your business."],
            ["Marketing Strategy", "How marketing will help you achieve those objectives, covering your audience, your brand story and your local markets. You set it once a year and review it about every six months."],
            ["Marketing Plan", "What you'll do and when, for every month of the year. Planning is a monthly process."],
            ["Marketing Activity", "Doing what you planned, on the days you said you would. That could be social media, email, WhatsApp messages, a microsite, BNI meetings, local community activities, sponsoring the local football team or paid adverts."],
          ]) +
          panel("A posting schedule belongs in your plan",
            p("\"Posting on Instagram three times a week\" tells you what you'll do and when, so it's part of your marketing plan. Your strategy comes first, and it tells you who those posts are for and what they need to achieve.")) +
          p("<strong>Where this course fits</strong>") +
          p("This course is stage two, your marketing strategy. You'll begin by noting your business objectives, then work through your audience, what you want social media to do, your content pillars and your brand story. Stage three happens in the Planner in your Member Hub, where you plan your marketing month by month: posts, print, campaigns, events and more.") +
          p("<strong>Why it matters:</strong> Make marketing planning a non-negotiable, and protect that time in your diary as you would a valuation or a viewing. It gives you more control over the direction of your business and how your time and budget are allocated, shows you when to bring in help and helps you reach the goals you've set.") },

      { title: "Your 2027 Business Objectives",
        body_html:
          p("Your business objectives are the starting point for everything else in this course, so note them here before you go any further. If you've already set your objectives for 2027, copy them in. Your answers save to your account as you type, so you can come back to them on any device, and you'll find them in your Planner whenever you need them.") +
          sheet(1, ssSec("The Year Ahead", [
            { k: "bo_achieve", label: "What do you want to achieve in 2027?", hint: "e.g. Build a steady flow of instructions, so I'm not relying on one good month, and take on my first lettings clients", rows: 3 },
            { k: "bo_numbers", label: "What numbers are you aiming for?", hint: "e.g. 40 instructions, 30 sales agreed, 10 new landlords and 25 tenancies", rows: 3 },
            { k: "bo_marketing", label: "What does your marketing need to do to help?", hint: "e.g. Reach homeowners in two new areas and stay in touch with past clients", rows: 3 },
          ])) },

      { title: "Knowing Who You're Talking To",
        body_html:
          p("Most agents would say their ideal client is anyone with a property to sell or let, ideally this month. That's understandable, but it makes marketing harder. A post written for everyone tends to sound like every other agent's post, and it gives nobody in particular a reason to stop and read it.") +
          p("A customer avatar, sometimes called a buyer persona, is a detailed, fictional picture of your ideal client. It's the part of your strategy that everything else in this course builds on. For 2027, it should describe someone who may be months or years away from moving, as well as someone who's ready now.") +
          p("<strong>What an avatar tells you</strong>") +
          p("Understanding your avatar means understanding what drives their decisions, what challenges they face and how they live day to day. Once you know that, a lot of smaller decisions become easier: which platforms to use, which subjects to cover, and how to describe your service so it answers the questions they actually have.") +
          p("It also changes how your marketing feels to the person reading it. People are asking their questions earlier, often well before they contact an agent. When your content keeps addressing what's on their mind during that time, they get to know you long before they need you.") +
          p("<strong>What it looks like in practice</strong>") +
          p("Here's a short example for an agent who works with a lot of downsizers.") +
          profile("Margaret, the downsizer", [
            ["Age bracket", "65 to 75"],
            ["Location", "A four-bedroom family home on the edge of town, where she's lived for more than 25 years"],
            ["Social platforms", "Facebook, mostly local community groups"],
            ["The problem", "The house and garden are more than she needs, but she hasn't sold a property in decades and doesn't know where to start"],
            ["How she feels", "Overwhelmed, and worried about making an expensive mistake, so she keeps putting the decision off"],
            ["What she wants", "An agent who explains each stage plainly, doesn't rush her and is easy to get hold of"],
          ]) +
          p("With Margaret in mind, you'd know to spend your time on Facebook, to explain the selling process one step at a time and to show that you're patient and easy to reach. You'd also know not to expect a valuation request this month. Margaret may be a year or more from selling, and the agent who's been helpful throughout that time is the one she's most likely to call. None of that would be obvious if you were writing for \"homeowners\".") +
          p("<strong>You can have more than one</strong>") +
          p("Most agents work with several types of client, and you may want an avatar for each in time. Start with the client you'd most like more of. The next two parts of this course take you through building that first avatar.") },

      { title: "Your Customer Avatar: The Basics and The Personality",
        body_html:
          p("Picture one client you'd like more of and answer as if you were describing a real person. They don't need to be ready to move yet.") +
          sheet(2,
            ssSec("The Basics", [
              { k: "av_name", label: "Name", hint: "e.g. Sarah, the growing family" },
              { k: "av_age", label: "Age bracket", hint: "e.g. 35 to 50" },
              { k: "av_marital", label: "Marital status", hint: "e.g. Married or living with a partner" },
              { k: "av_dependants", label: "Dependants", hint: "e.g. Two children at primary school" },
              { k: "av_location", label: "Location", hint: "e.g. A three-bedroom semi within a mile of the town centre" },
              { k: "av_profession", label: "Profession", hint: "e.g. One works in healthcare, the other is self-employed" },
              { k: "av_income", label: "Income", hint: "e.g. A joint household income of around £80,000" },
              { k: "av_politics", label: "Political views", hint: "e.g. Cares most about local issues, such as schools and planning" },
              { k: "av_platforms", label: "Social platforms", hint: "e.g. Instagram most evenings, Facebook for local groups", rows: 2 },
              { k: "av_news", label: "News sources", hint: "e.g. BBC News, the local paper's Facebook page, Rightmove alerts", rows: 2 },
            ]),
            ssSec("The Personality", [
              { k: "av_traits", label: "Character traits", hint: "e.g. Organised, careful with money, likes to research before deciding", rows: 5 },
              { k: "av_hobbies", label: "Hobbies and interests", hint: "e.g. Weekend football with the children, home improvements, eating out locally", rows: 5 },
              { k: "av_goals", label: "Personal goals", hint: "e.g. A bigger home in the right school catchment before the eldest starts secondary school", rows: 5 },
            ])) },

      { title: "Your Customer Avatar: The Problems",
        body_html:
          p("This is the most useful part of your avatar, because your content and your service should answer what you write here. Be as specific as you can, using the things clients actually say to you.") +
          sheet(1, ssSec("The Problems", [
            { k: "av_problems", label: "What problems or challenges do they face?", hint: "e.g. They need to sell and buy at the same time, and they're worried about the chain falling through", rows: 4 },
            { k: "av_feel", label: "How do they feel? What are the consequences?", hint: "e.g. Anxious and short of time. If the sale drags on, they could lose the house they want and miss the school deadline", rows: 4 },
            { k: "av_want", label: "What do they want from a solution?", hint: "e.g. A realistic price, regular updates without having to chase, and someone who keeps the chain moving", rows: 4 },
          ])) },

      { title: "Deciding What Social Media Is For",
        body_html:
          p("Social media is one of several ways to market your business, alongside email, WhatsApp messages, BNI meetings and local community activities. It can help you connect with potential clients, build trust and give people a reason to get in touch. It can only do that if you're clear about what you want from it, and it takes more than posting content.") +
          p("Before you plan a single post, go back to the business objectives you wrote down at the start of this course. Then define why you're using social media, how you're going to use it and how you'll measure whether it's working. You're looking for a return on the time and money you put in, which means listings, sales, landlord clients and tenants, and you can only judge that if you have something to compare your results against.") +
          p("The next worksheet covers four areas:") +
          cards([
            ["The objectives", "What you want social media to achieve, and how that supports your business objectives for 2027. You'll also note who you want your content to reach and what you want people to know about you, including your USP. Your USP belongs here too. That's your unique selling point, the thing that sets you apart from other agents in your area."],
            ["The platforms", "Where your audience spends their time. Your customer avatar should make this easier to answer, and we'll ask you to prioritise three."],
            ["The competitors and local markets", "The areas you cover, what's happening in them and who you're up against there: what other agents do well and what they don't do. The gaps are often where your opportunity is."],
            ["The resources", "What you'll need to carry out your strategy, from time, money and equipment to the tools you'll use to manage and measure it."],
          ], 2) +
          p("<strong>Why we ask you to prioritise three platforms</strong>") +
          p("You don't need to be everywhere. Each platform needs its own time and attention, and most agents are managing their social media alongside valuations, viewings and everything else. Choosing the three where your audience is most active means you can use each one properly.") +
          p("<strong>Match what you measure to what you want</strong>") +
          p("Likes and follower numbers are the easiest things to see, but they aren't always the most relevant.") +
          panel("Check your analytics against your objectives",
            p("If your objective is lead generation, the number of messages and link clicks will tell you more than the number of likes. If it's brand awareness, views and follower growth are more useful, particularly when you're marketing to people who aren't ready to move yet and won't be getting in touch straight away. In the worksheet, choose the analytics that relate to the objectives you've ticked, so you're tracking a few figures that mean something to your business.")) },

      { title: "Your Objectives, Platforms and Resources",
        body_html:
          p("These answers set the direction for everything you post in 2027, so take your time with them and keep your business objectives in mind as you go. You can come back and change them as your business changes.") +
          sheet(2,
            ssSec("The Objectives", [
              { k: "ls_objectives", label: "What do you want to achieve from your social media strategy?", note: "Tick all that apply.", ticks: ["Brand Awareness", "Audience Growth", "Engagement", "Lead Generation", "Driving Traffic", "Sales"] },
              { k: "ls_reach", label: "Who do you want your content to reach?", hint: "e.g. Homeowners in and around Rugby who are thinking of moving in the next year or two", rows: 3 },
              { k: "ls_usp", label: "What do you want people to know about you? What is your USP?", hint: "e.g. I've lived here for 20 years and I handle every sale personally, from valuation to completion", rows: 3 },
            ]),
            ssSec("The Resources", [
              { k: "ls_resources", label: "What resources will you need to implement your strategy?", note: "Tick all that apply.", ticks: ["Time", "Money", "Equipment", "Management Tools", "Analytics Tools", "Scorecards"] },
              { k: "ls_analytics", label: "What analytics will you track to see if your strategy is working? Do they align with your objectives?", note: "Tick the ones that relate to your objectives.", ticks: ["Views", "Followers", "Follower Growth Rate", "Likes", "Shares", "Comments", "Link Clicks", "Messages", "Downloads", "Other"] },
              { k: "ls_analytics_other", label: "Other", hint: "e.g. Valuation requests that mention social media" },
            ]),
            ssSec("The Platforms", [
              { k: "ls_platforms", label: "Where does your audience spend their time?", note: "Choose the three that matter most.", max: 3, ticks: ["Facebook", "Instagram", "TikTok", "LinkedIn", "YouTube", "X (Twitter)", "Threads"] },
            ]),
            ssSec("The Competitors", [
              { k: "ls_competitors", label: "Who are your competitors?", hint: "e.g. Two high-street agencies in town and one online agent", rows: 2 },
              { k: "ls_comp_well", label: "What do they do well?", hint: "e.g. They post new listings quickly and their photography is consistent", rows: 2 },
              { k: "ls_comp_not", label: "What do they not do?", hint: "e.g. They rarely appear on camera or share anything about the local area", rows: 2 },
            ]),
            // Local markets, part of a strategy in her 2027 session (Danielle, 15 Dec).
            ssSec("The Local Markets", [
              { k: "ls_areas", label: "Which areas do you cover, and where would you like to grow?", hint: "e.g. Bilton and Hillmorton now, with Dunchurch next", rows: 3 },
              { k: "ls_market", label: "What's happening in those markets?", hint: "e.g. Family homes sell quickly, prices have held steady and more young professionals are looking to rent", rows: 3 },
              { k: "ls_market_need", label: "What do people there need from an agent?", hint: "e.g. Honest advice on price, and someone who knows the schools and the new developments", rows: 3 },
            ], 3, true)) },

      { title: "Understanding Content Pillars and Topics",
        body_html:
          p("Knowing who you're talking to and what you want to achieve still leaves the question most agents get stuck on: what to post. Content pillars are how you answer it before Monday morning arrives.") +
          p("A content pillar is a core theme that you create and organise your content around. Pillars help you deliver consistent, useful messages to your audience, and they save you from starting with a blank page every week.") +
          p("<strong>A worked example: our four pillars</strong>") +
          p("If you have the Content Calendar, you'll already recognise these. We build every monthly calendar around four content pillars:") +
          cards([
            ["The Person Behind the Business", "Helping people get to know you, how you work and what matters to you."],
            ["Educate and Empower", "Demonstrating your knowledge by answering questions and explaining how buying, selling and letting work."],
            ["Promote Your Service With Purpose", "Showing people what you do and why it matters, so they understand what working with you would look like."],
            ["Connect With the Community", "Building your presence in the areas you serve through local places, businesses and events."],
          ], 2) +
          p("Between them, these pillars cover what people want to know before they choose an agent: who you are, whether you know your subject, what working with you involves and whether you're part of their area. That's how you build know, like and trust with people who don't need an agent yet. Only one of the four is about promoting your service, which suits an audience that isn't ready to buy, sell or let.") +
          p("You're welcome to use these as they are, adapt them or write your own. What matters is that your pillars suit your business and the client you described in your avatar.") +
          p("<strong>Start with the aim</strong>") +
          p("Content pillars should align with your marketing goals, because they reflect what you want your content to achieve. Your aims come from your business objectives, so look back at what you said your marketing needs to do to help. The next worksheet starts with an aim and works down from there:") +
          ul("<strong>Aim:</strong> What you want your marketing to achieve, such as winning more valuations from homeowners in your area.",
             "<strong>Content pillars:</strong> Three themes that support that aim. For this example, you might choose Educate and Empower, Connect With the Community and Promote Your Service With Purpose.",
             "<strong>Content topics:</strong> Two subjects you could post about within each pillar. Under Educate and Empower, that might be how a valuation works and what to do before putting your home on the market.") +
          panel("One aim is enough to begin with",
            p("The worksheet starts with a single aim. If your objectives point to more than one, you can add up to four. We'd suggest completing one properly before adding the next.")) },

      { title: "Your Aims, Pillars and Topics",
        body_html:
          p("Break your aim down into three content pillars, then note two topics you could post about within each one. Look back at your business objectives and your avatar's problems if you need ideas.") +
          ssAims({ aimHead: "Aim", aim: "Aim", pillar: "Content pillar", topic: "Content topic", pillars: "Content pillars", topics: "Content topics",
            add: "Add another aim", addNote: "You can add up to four aims.",
            aimHints: ["e.g. Win more valuations from homeowners in my area", "e.g. Become the agent people recognise in my town", "e.g. Attract more landlords with properties to let", "e.g. Stay in touch with past clients so they recommend me"],
            pillarHints: ["e.g. Educate and Empower", "e.g. Connect With the Community", "e.g. Promote Your Service With Purpose"],
            topicHints: [
              ["e.g. How a valuation works and what I look at", "e.g. What to do before you put your home on the market"],
              ["e.g. A favourite independent café or shop each month", "e.g. What it's like to live on a particular street or estate"],
              ["e.g. How I prepare and photograph a home before it goes live", "e.g. A recent seller's experience, in their own words"],
            ] }) },

      { title: "Why Your Brand Story Matters",
        body_html:
          p("Many of the agents your clients could choose offer a similar service, at a similar fee, on the same property portals. As people do more of their own research before they get in touch, we expect them to arrive already knowing that. What they'll still be deciding is who they want to work with, and that's something only you can offer.") +
          p("Your personal brand is ultimately the reason a potential client becomes willing to pay for your services. It represents what you stand for, both as an individual and as a business owner.") +
          p("<strong>More than a headshot</strong>") +
          p("A personal brand isn't only a professional photograph, your business cards or the clothes you wear. Those things help people recognise you, but they don't tell anyone why they should trust you with their home. Your brand is your experience, your story and your reason for doing this work.") +
          p("That matters whether you run an independent agency or work under a larger brand. The name above the door tells people which company they're dealing with. Your story tells them who'll be answering the phone.") +
          p("<strong>Why consistency builds trust</strong>") +
          p("Trust rarely comes from a single post. It builds when someone sees the same person, with the same values and the same way of working, every time they come across your marketing. For someone who's a year or two from moving, that could be many months of posts, emails and conversations. A strong personal brand, shown consistently across all of them, gives people the confidence to get in touch when the time comes.") +
          p("<strong>What you'll write down</strong>") +
          p("The next worksheet asks seven questions: your core essence, brand story, brand personality, brand pillars, brand culture, value proposition and customer experience. A few sentences for each is plenty.") +
          panel("Brand pillars and content pillars are different things",
            p("Your content pillars are the themes you post about. Your brand pillars are the values and characteristics that define your business. You'll use both, but they do different jobs.")) },

      { title: "Your Brand Story",
        body_html:
          p("Answer these in your own words, the way you'd explain them to a client across the table. They don't need to be polished.") +
          sheet(2,
            ssSec("Core Essence", [{ k: "bs_essence", label: "If you had to describe your business in five words, what would you say?", hint: "e.g. Honest advice for local movers", rows: 3 }]),
            ssSec("Brand Personality", [{ k: "bs_personality", label: "If someone described your business as a person, what human traits would they give it?", hint: "e.g. Warm, straight-talking, calm under pressure", rows: 3 }]),
            ssSec("Brand Story", [{ k: "bs_story", label: "What were the events that led you to start your business? How does your story drive your business today?", hint: "e.g. After 12 years in corporate agency, I wanted to give each client more of my time. It's why I only take on a small number of homes at once", rows: 4 }], 1, true),
            ssSec("Brand Pillars", [{ k: "bs_pillars", label: "What are the values and characteristics that define your brand? How do they set you apart from your competitors?", hint: "e.g. Honesty about price, one point of contact, real local knowledge. Sellers deal with me from start to finish", rows: 3 }]),
            ssSec("Brand Culture", [{ k: "bs_culture", label: "What is the belief system shared by everyone working in and with your business?", hint: "e.g. We treat every home as if it were our own family's, and we return every call the same day", rows: 3 }]),
            ssSec("Value Proposition", [{ k: "bs_value", label: "Why should someone choose you? What solution does your business provide? What can clients expect from you?", hint: "e.g. A sale handled personally by someone who knows the area, with a weekly update whether there's news or not", rows: 3 }]),
            ssSec("Customer Experience", [{ k: "bs_experience", label: "How do you want a client to feel after any interaction they have with your brand?", hint: "e.g. Listened to, well informed and confident they chose the right agent", rows: 3 }])) },

      { title: "Your Strategy on One Page",
        body_html:
          p("You've set your business objectives for 2027, described your ideal client, decided what you want social media to do for your business, chosen your content pillars and written your brand story. Together, that's your marketing strategy, the second of the four stages. Everything you've entered is brought together below, so you can read it as one document. Your answers are saved to your account, and you can open them from your Planner at any time. You can also print the page or save it as a PDF.") +
          ssSummary("Your Social Media Strategy", "Print or save as PDF") +
          toneCard("stone", "What Next",
            p("Your strategy is in place. The next stage is your marketing plan, which sets out what you'll do and when, month by month. Here's how we'd suggest putting your strategy to work in 2027:") +
            ul("<strong>Planning each month in the Planner:</strong> Open the Planner in your Member Hub and set out the month's marketing, including posts, print, campaigns and events. Check each activity against one of your aims. If something doesn't support any of them, ask whether it's worth your time. Your strategy is there too, in the button at the top of the Planner, so you can look back at it as you plan.",
               "<strong>Booking your planning session:</strong> Add a <strong>Content Planning</strong> activity to a day each month, so you have time set aside to plan your social media content. Protect it as you would a valuation or a viewing, so it isn't the first thing to move when your diary fills up.",
               "<strong>Choosing your Content Calendar posts:</strong> If you have the Content Calendar, each post shows its content pillar. Use your aims and pillars to decide which posts to use, particularly if you're only choosing a few each week.",
               "<strong>Personalising your captions:</strong> Before you edit a caption, look back at your avatar's problems and your brand story. A line that speaks to what your ideal client is worried about, in the way you'd say it, makes a ready-written caption yours.",
               "<strong>Reviewing your results:</strong> Go back to the analytics you chose to track and see whether they're moving in the right direction. Look at them alongside the numbers in your business objectives, so you can see whether your time and money are bringing a return.") +
            p("Your business objectives are set for the year, but your strategy should be reviewed about every six months. We'd recommend coming back to this course around the middle of 2027 to update your answers and print a fresh copy.")) },
    ],
  }),
];
