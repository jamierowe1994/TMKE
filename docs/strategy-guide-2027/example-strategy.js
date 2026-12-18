/* The worked example: the finished document for the fictional agent moving from 18 completions to 30.
   Same shape the generator will return (see strategy-doc.js), so it is the first test of the design and the standard the AI is held to.
   Every figure comes from the example's own answers in content.js (worked), or is worked out from them. Written by hand, not by the AI. */
window.EXAMPLE_STRATEGY = {
  example: true,
  name: "Worked example",
  agency: "A fictional agent, with figures for illustration only",
  period: "January to December 2027",
  date: "January 2027",
  summary: {
    text: [
      "In 2027 I want to grow my gross fee income from £90,000 to £150,000 by completing 30 sales. My business is well supported by referrals, but it also depends on them, because 20 of the 24 instructions I won in 2026 came from people who already knew me. This is the year I want homeowners outside my network to think of me too.",
      "To get there, I'm going to concentrate on five neighbouring villages and on the homeowners within them who are planning a downsize or a relocation. I'll build recognition steadily, show people how I work and what it's like to move with me, and look after the relationships that already bring me most of my business.",
    ],
    stats: [["£150,000", "gross fee income"], ["30", "completions"], ["40", "instructions"], ["80", "attended valuations"]],
    focus: ["Strengthen recognition in my five priority villages", "Become a credible choice for homeowners making more complex moves", "Develop more business from my existing network"],
  },
  sections: {
    "01": {
      text: [
        "I'm starting 2027 with a service people recommend and a network that keeps coming back. I won half of the valuations I attended last year, so once I'm in front of someone I have a good chance of working with them, and I don't believe the service itself is what's holding me back.",
        "What limits me is how few people outside my network know who I am. More than eight in ten of my instructions came from referrals or existing contacts, which says a lot about the relationships I've built, but it also ties my growth to the number of people I already know. My marketing now needs to create opportunities that wouldn't have reached me otherwise.",
      ],
      figures: [["48", "valuations attended"], ["24", "instructions won"], ["18", "sales completed"], ["£90,000", "gross fee income"], ["£5,000", "average fee"], ["50%", "valuations to instructions", "calc"], ["75%", "completions against instructions", "calc"], ["83%", "instructions from people I knew", "calc"]],
      lists: [["Foundations to build on", ["A strong referral network", "Consistent results once I'm at the valuation", "Good relationships with past clients"]], ["Challenges to address", ["Limited recognition outside my network", "Reliance on one source of business", "Few valuations from new prospects"]]],
    },
    "02": {
      text: [
        "The five villages I've chosen sit close together and have a steady supply of family homes, which gives me enough potential business to justify putting most of my effort there. The other agents I compete with are visible, mainly through their listings, but I see very little practical advice for people who are thinking about moving and haven't decided yet.",
        "That gap suits the way I like to work, because I can be useful to someone months before they need a valuation instead of meeting them at the point where they're comparing fees. It's my own reading of the market, so I'll test it by asking new clients what they'd seen from me, and from other agents, before they got in touch.",
      ],
      implies: [["Five neighbouring villages with a good concentration of family homes", "Focus on one connected area, where people are likely to see me more than once"], ["Other agents rely on their listings to be seen", "Stand out through advice and local knowledge"], ["There's little guidance for people planning a complex move", "Make this the subject I'm known for"]],
    },
    "03": {
      text: [
        "My ambition is £150,000 of gross fee income from 30 completions, which is around two thirds more than I earned last year. Working back from my average fee and last year's ratios, I'd need to win about 40 instructions from 80 attended valuations.",
        "I expect 45 of those valuations to come from existing contacts and referrals, which leaves 35 to come from people I haven't worked with before. Last year that figure was eight, so generating new opportunities is the main job of my marketing in 2027.",
      ],
      funnel: {
        calc: { fee: 150000, avg: 5000, conv: 50, comp: 75 },
        steps: [{ n: 80, l: "attended valuations" }, { n: 40, l: "instructions" }, { n: 30, l: "completions" }],
        rates: [["50%", "of valuations become instructions (planning assumption)"], ["75%", "completions against instructions (planning assumption)"], ["£5,000", "average fee for each completion"]],
        result: ["£150,000", "gross fee income target"],
        note: "These are planning estimates, based on my 2026 figures. They aren't a forecast, and the sales I complete in 2027 won't all come from instructions won in the same year.",
      },
      objectives: [["Valuations from new marketing prospects", "8", "35", "31 December 2027"], ["Valuations from existing contacts and referrals", "40", "45", "31 December 2027"], ["Instructions in my five priority villages", "12", "28", "31 December 2027"]],
    },
    "04": {
      text: [
        "I'm concentrating my marketing on five neighbouring villages. I won 12 instructions there last year, so I already have recent sales and local relationships to build on, and because the villages are so close together, a board in one, a leaflet in the next and a conversation in the local shop can all reinforce each other.",
        "I'll still say yes to suitable referrals from further afield, because they're valuable and cost me very little to win, but I won't spend money or time on attracting them. If I spread a modest budget across a wider area, I'd end up slightly visible in a lot of places and properly recognised in none of them.",
      ],
      places: [["My five priority villages", "Primary focus", "I already have instructions and local knowledge here, and there's a good concentration of family homes."], ["Surrounding locations", "Accept, but don't market to", "I'll take on suitable referrals without spending my budget on attracting them."], ["Any additional town", "Not in 2027", "It would dilute my recognition where I need it most."]],
    },
    "05": {
      text: ["My marketing will speak first to people whose move involves more than selling one house and buying another. They tend to plan for longer and have more questions, and they value an agent who'll guide them through the parts they're unsure about."],
      audiences: [
        { t: "Owners of family homes who are downsizing or relocating", tag: "Primary audience", rows: [["What prompts them", "A home that no longer suits them, or a move to a new area"], ["What matters to them", "Guidance, communication and clarity about the process"], ["What holds them back", "Not knowing where to start, or how the steps fit together"], ["What I need to show", "That I can make a complicated move feel manageable"]] },
        { t: "Local homeowners who aren't ready to move", tag: "Secondary audience", rows: [["What matters to them", "Useful local information, without any pressure"], ["What I need to show", "That I know the villages and I'm worth remembering"]] },
        { t: "Previous clients and referral contacts", tag: "Secondary audience", rows: [["What matters to them", "Hearing from me in a way that feels personal"], ["What I need to show", "That I value their recommendations and look after the people they send"]] },
      ],
    },
    "06": {
      statement: "I'm the local agent who makes a complicated move feel manageable, with clear advice and personal support from the first conversation to completion.",
      text: ["Most agents describe themselves as local and professional, so those words on their own won't give anyone a reason to choose me. What sets me apart is the help I give people when a move isn't straightforward, and the fact that they deal with me the whole way through. The best way to make that believable is to show it, using real clients and real situations."],
      evidence: [["I guide people through complicated moves", "Examples of my work, explained from the client's point of view"], ["I give honest advice on pricing", "Local market insight that explains how I reach a figure"], ["Clients deal with me personally", "Genuine client feedback about communication and support"]],
    },
    "07": {
      text: [
        "I want people to describe me as knowledgeable, approachable and honest. My marketing will sound the way I speak to clients, which means it'll be clear and warm, and direct about pricing and the realities of moving even when that isn't what someone hoped to hear.",
        "I'd rather be recognised for a few things than seen saying a bit of everything. I'll keep coming back to the same small set of messages, so that someone who picks up my leaflet, follows me on Instagram and reads my reviews comes away with the same impression each time.",
      ],
      messages: ["A complicated move can still be a calm one.", "Good advice starts long before a valuation.", "You'll always know what's happening, and why.", "I know these villages because I work in them."],
      voice: ["Plain language, with no jargon", "Helpful before promotional", "Honest about price and timescales", "Consistent with my agency's brand"],
    },
    "08": {
      text: ["Everything in this strategy supports three priorities. If an opportunity comes along during the year that doesn't help with one of them, it can wait, however good it sounds at the time."],
      priorities: [
        { t: "Strengthen recognition in my five priority villages", d: "My growth depends on being known by people who haven't been referred to me, and I'll earn that by being visible locally, again and again, over the whole year.", out: "28 instructions from the five villages, up from 12" },
        { t: "Become a credible choice for homeowners making more complex moves", d: "This is where my service is at its strongest and where other agents say the least, so advice and evidence will do more for me here than promotion.", out: "35 valuations from new marketing prospects, up from 8" },
        { t: "Develop more business from my existing network", d: "My network already brings me most of my instructions. Having a plan for staying in touch protects that, and gives it room to grow.", out: "45 valuations from contacts and referrals, up from 40" },
      ],
      columns: [["Continue", ["Building referral relationships", "Accepting suitable referrals from outside the area"]], ["Invest more", ["Recognition in the five villages", "Advice and evidence for complex moves"]], ["Stop or pause", ["Expansion into another town", "Launching additional social platforms"]]],
    },
    "09": {
      text: [
        "I've chosen channels that do two different jobs. Google Business Profile and local search put me in front of people who are looking for an agent now, while direct mail, Facebook and Instagram help me become familiar to homeowners who may not need one for some time.",
        "Each one makes the other work harder, because someone who already recognises my name is far more likely to pick it out of a list of search results.",
      ],
      matrix: [["Google Business Profile and local search", "People researching agents", "Show reviews and local relevance", "existing"], ["Direct mail", "Homeowners in the five villages", "Reinforce recognition close to home", "future"], ["Facebook and Instagram", "Local homeowners", "Build familiarity and show how I work", "future"], ["Email and local relationships", "Past clients and referral partners", "Keep in touch in a relevant, personal way", "both"]],
    },
    "10": {
      text: ["My content will help people before it tries to sell them anything. Most of it will answer the questions homeowners ask me when a move feels complicated, backed up by local insight and real examples of how I've helped. My listings will still have a place, but they won't be the main thing people see from me."],
      themes: [
        { t: "Education", lead: "Greatest emphasis", d: "Help homeowners understand a complex move and make informed decisions.", ex: ["Where to start when you're downsizing", "How selling and buying fit together"] },
        { t: "Service & Results", lead: "", d: "Show the value of my service through genuine evidence.", ex: ["How we made a client's move simpler", "What happens between offer and completion"] },
        { t: "Community & Local", lead: "", d: "Build recognition across the villages and show that I know them.", ex: ["What's changing in the local market", "The people and places behind village life"] },
      ],
    },
    "11": {
      text: ["People will come to me in different ways. Someone who's been referred might book a valuation the same day, while someone who first sees me on a leaflet could take years, and I want both of them to have a good experience without assuming they need the same one. The two stages I'll put the most work into are Familiarity, which is where I'm weakest, and Retention & Advocacy, which is where I have the most to protect."],
      journey: [["Discovery", "They need to find out I exist.", "Local content, direct mail and search"], ["Familiarity", "They need to see me more than once.", "Consistent messages across the five villages", 1], ["Consideration", "They need a reason to trust me.", "Reviews, examples and honest market insight"], ["Enquiry & Instruction", "They need an easy first conversation.", "A simple way to get in touch and a personal reply"], ["Client Experience", "They need to know what's happening.", "Clear updates and support throughout"], ["Retention & Advocacy", "They need to hear from me afterwards.", "Relevant contact after completion, where I have permission", 1]],
    },
    "12": {
      text: [
        "I'll invest £6,000 in marketing this year, which works out at £500 a month and 4% of my fee income target. The largest share goes to local print and direct mail, because being recognised in the five villages is my first priority.",
        "Time is the tighter of the two. I've set aside three hours a week, so I'll use what my agency already provides wherever I can and bring in support with producing content. I've also kept 10% in reserve, which means I can say yes to a good opportunity without taking money away from work that needs time to show results.",
      ],
      budget: { total: 6000, hours: 3, rows: [["Local print and direct mail", 40], ["Content production and support", 30], ["Paid search and social testing", 20], ["Reserve for new opportunities", 10]] },
      lists: [["What I already have", ["Existing agency resources and brand tools", "A strong referral network", "Client feedback I can draw on"]], ["Where I need support", ["Producing content consistently", "Testing paid search and social"]]],
    },
    "13": {
      text: [
        "I'll judge my marketing by the business it helps to bring in, so attended valuations, instructions and fee income are the measures that matter most. I'll record them by source and location in my CRM, because without that I'd have no way of telling what's working.",
        "Some of this year's work, such as direct mail, is there to build recognition and will take longer to show up in those figures. I'll keep an eye on how visible I am locally as an early sign of progress, but I won't mistake it for a result.",
      ],
      score: [["Valuations from new prospects", "8", "35", "CRM, by source", "Monthly"], ["Valuations from contacts and referrals", "40", "45", "CRM, by source", "Monthly"], ["Instructions in the five villages", "12", "28", "CRM, by location", "Monthly"]],
      after: "I'm responsible for recording this, and I'll ask every new enquirer how they first heard of me and what prompted them to get in touch.",
    },
    "14": {
      text: [
        "Each month I'll look at what I've delivered, what it cost and what came from it, and use that to improve the detail. At the end of each quarter I'll step back and ask whether the direction is still right.",
        "I won't change course because of one quiet month. If a channel isn't contributing after a fair test, I'll look at the message, the delivery and the quality of the enquiries first, and if the evidence is still weak I'll move the money somewhere else while keeping my focus on the five villages.",
      ],
      timeline: [["Every month", "Performance review"], ["31 March 2027", "Q1 strategy review"], ["30 June 2027", "Q2 strategy review"], ["30 September 2027", "Q3 strategy review"], ["31 December 2027", "Annual review"]],
      lists: [["What would prompt a change", ["A channel that isn't contributing after a fair test", "A shift in the local market", "A change in the time or budget I have"]], ["What I'll write down when I make one", ["What I changed and why", "What I expect to happen", "When I'll check whether it worked"]]],
    },
  },
  recs: {
    text: ["You've set aside £1,800 for content production and support, and three hours a week to deliver everything. These suggestions start with what you already have, and only add something where it helps with one of your priorities and fits within that budget."],
    from: "from the £1,800 you've set aside for content production and support",
    groups: [
      { k: "have", t: "Make use of what you already have", items: [
        { key: "planner", d: "You have several channels to look after in three hours a week. Planning your direct mail, content and reviews in one place means you won't be relying on memory when you're busy with clients.", s: "Consistency across all three priorities" },
        { key: "training", d: "You're planning to test paid search and social this year. Working through a course first will help you decide what to test, and how to tell whether it worked.", s: "Getting value from the £1,200 you've set aside for testing" },
      ] },
      { k: "add", t: "Recommended additional support", items: [
        { key: "content_calendar_plus", d: "Staying visible on Facebook and Instagram supports your recognition in the villages, but it's likely to be the first thing to slip in a busy week. Being able to prepare and schedule your posts in one sitting would protect that.", s: "Recognition in your five priority villages", b: "Content production and support" },
        { key: "property_pack", d: "You're aiming for 28 instructions in the five villages, and each one is a chance for the neighbours to see your name. The templates cover every stage of a sale, so your listings will look consistent without you designing each post from scratch.", s: "Recognition in your five priority villages", b: "Content production and support" },
      ] },
      { k: "later", t: "Consider as your business develops", items: [
        { key: "shot_and_scheduled", d: "So much of your positioning is about personal guidance, and video is a natural way to show it. On its own this would cost more than your whole marketing budget for 2027, so it's one to come back to as your fee income grows.", s: "Becoming a credible choice for more complex moves", b: "Would need additional investment" },
      ] },
    ],
  },
  consider: [
    { t: "Growth in new business", d: "You're aiming to go from 8 valuations with new prospects to 35, which is more than four times as many, on three hours and around £115 a week. It isn't out of reach, but it's the part of the plan that everything else depends on.", do: "Set a milestone for each quarter, so you'll know by the end of March whether your marketing is bringing in enough opportunities.", n: "03" },
    { t: "Winning people who don't know you yet", d: "Your plan assumes you'll win half of your valuations, as you did last year. Most of those were with people who already knew you, and someone meeting you for the first time may take more convincing.", do: "Record how many valuations turn into instructions by source, and compare the two at your first quarterly review.", n: "03" },
    { t: "Your time", d: "Three hours a week has to cover direct mail, search, social media, email and keeping your records up to date. Some weeks your clients will need that time instead.", do: "Decide now which activities carry on in a busy week. Your direct mail and your Google Business Profile are the two to protect first.", n: "12" },
    { t: "When your sales will complete", d: "Instructions you win towards the end of 2027 may not complete until 2028, and some of this year's completions will depend on the sales you already have in progress.", do: "Write down your opening pipeline in January, then check the expected completion dates each quarter.", n: "03" },
  ],
};
