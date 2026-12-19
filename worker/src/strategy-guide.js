// Made by docs/strategy-guide-2027/publish.mjs. Don't edit by hand: the guide's own questions, prices and sums,
// so the Worker checks a strategy exactly as the guide would.
const window = {};
/* Creating Your 2027 Marketing Strategy: the words.
   From Samantha Thornicroft's guide (Marketing_Strategy_2027.docx, Dec 2026).
   `lead` and `body` are trimmed for the page; `guidance` keeps Sam's full
   wording for the pop-out and the PDF. Questions, examples and "what to write
   down" are hers, word for word. Draft 1, local only. */
window.GUIDE = {
  title: "Creating Your 2027 Marketing Strategy",
  sub: "A practical guide to making better marketing decisions for your business",
  author: "Samantha Thornicroft",

  parts: [
    { id: "understand", n: "01", name: "Understand your business and market", lines: ["Understand your business", "and market"], short: "Understand", about: "Where your business stands today, what is happening in your local market and what you want 2027 to deliver." },
    { id: "define", n: "02", name: "Define your market position", short: "Position", about: "Where you will focus, who you most want to reach and why they should choose you." },
    { id: "direction", n: "03", name: "Establish your strategic direction", lines: ["Establish your strategic", "direction"], short: "Direction", about: "The priorities, channels, content and client relationships that will get you there." },
    { id: "invest", n: "04", name: "Investment, measurement & review", short: "Invest & review", about: "What you will invest, how you will measure success and when you will stop to review." },
  ],

  intro: {
    lead: "If your first thought when planning 2027 is how often you should post on social media, you're starting in the wrong place.",
    body: "Before deciding what to do, establish what you want your marketing to achieve, who you're trying to reach and where your efforts will make a difference. A marketing strategy gives you that direction. It connects the ambitions you have for your business with the decisions you make about marketing.",
    guidance: [
      "If your first thought when planning your marketing for 2027 is how often you should post on social media, you're starting in the wrong place.",
      "Before deciding what to do, you need to establish what you want your marketing to achieve, who you're trying to reach and where your efforts are most likely to make a difference. A marketing strategy gives you that direction. It connects the ambitions you have for your business with the decisions you make about marketing.",
      "For an estate & letting agent, that means understanding your local market, deciding which clients you want to attract and giving them a credible reason to choose you when the time comes. It also means knowing which opportunities aren't worth your time or money.",
      "Not everyone who encounters your marketing will be ready to move. Some will be looking for an agent today; others might not need one for years. A good strategy supports both your immediate business requirements and the reputation you're building for the future.",
    ],
    strategy: "Build recognition among homeowners in five priority villages and become a credible choice for people considering downsizing.",
    plan: "Publish relevant local advice, deliver targeted direct mail and run campaigns with defined dates, budgets and responsibilities.",
    line: "The strategy helps you decide whether an activity is worth doing. The plan helps you make sure it happens. You need both, but the strategy comes first.",
    pair: "Your marketing strategy and your marketing plan work together, but they aren't the same thing. Your strategy establishes the direction and the choices behind it. Your plan sets out how you'll deliver those choices.",
    how: [
      ["Work through it in order", "There are 14 steps in four parts, and each step builds on the decisions you've made in the ones before it."],
      ["Read each step first", "It explains one decision and why it matters, with an example or further guidance to open if you'd like more help."],
      ["Complete your worksheet", "Answer in your own words. If you don't know something, write down what you need to find out rather than guessing."],
      ["Take your time", "Your answers save to your account as you type, so you can stop at any point and carry on later from any computer."],
      ["Generate your strategy", "Once all 14 worksheets are complete, we'll turn them into a written strategy. You can generate two in total."],
      ["Put it into practice", "Your strategy is saved to your account and in the Marketing Planner, where you can start turning it into a plan."],
    ],
  },

  sections: [
    {
      n: "01", part: "understand", img: "s01", title: "Understanding Your Starting Point",
      reveal: true,
      lead: "Before you decide what your marketing needs to achieve in 2027, take an honest look at your business today.",
      body: "Review your business figures alongside your marketing results, focusing on valuations, instructions won and fee income. Look at where your business actually came from, not just where your enquiries came from. An activity that generates 30 enquiries but no instructions may be less valuable than one that generates three genuine opportunities.",
      body2: "Use your CRM, accounts, portal reports and marketing insights, recording any estimates where data is unavailable. If you're new to agency, assess your existing network, local knowledge, resources and visibility instead.",
      noGuide: true,
      guidance: [
        ["", "Before you decide what your marketing needs to achieve in 2027, take an honest look at your business today. If you don't know what's currently working, it's very difficult to decide where to invest next."],
        ["Review the last 12 months", "Look at your business figures alongside your marketing results. How many valuation appointments did you attend, how many instructions did you win and how much fee income did those instructions generate? Look at where your business came from, not just where your enquiries came from. An activity that generates 30 enquiries but no instructions may be less valuable than one that generates three good opportunities."],
        ["", "Use your CRM, accounts, portal reports and marketing insights. If the information isn't available, make a reasonable estimate and record it as such. If you're new to agency, assess your existing network, local knowledge, available resources and current visibility instead."],
      ],
      tool: "starting",
      modes: ["6 months or more", "Under 6 months"],
      figuresOver: "Your 2026 figures",
      figures: ["Valuations attended", "Instructions won", "Conversion (%)", "Completions", "Avg. fee (£)", "Gross fee income (£)"],
      figuresNew: "Your progress so far",
      newFigures: ["Valuations attended", "Instructions won", "Completions", "Average agreed fee (£)", "Current pipeline value (£)", "Forecast average fee (£)"],
      newFiguresNote: "Complete the figures you have available. If you've only recently launched, refer to your induction forecast where relevant.",
      questions: [
        "Which marketing activities and sources generated my best business, and which delivered little return?",
        "Where am I already recognised, and where do I need to build awareness?",
        "What's currently limiting my growth, and what are the two or three most important areas my marketing strategy needs to address?",
      ],
      newQuestions: [
        "Where has my business come from so far, and where do I expect my next instructions to come from?",
        "Where am I already known, and what existing relationships, networks or local connections could I build upon?",
        "What are the biggest challenges I'm facing in establishing my business, and what does my marketing need to help me achieve?",
      ],
      example: "An agent won 24 instructions in 2026. Twelve came from referrals, eight from their existing database and four from other sources. Their social media reach grew, but few enquiries were recorded. Rather than simply increasing posting frequency, they decide to understand how social media supports recognition and introduce better lead-source tracking.",
      doc: "Record your key business figures, identify your strongest sources of business and consider what's currently limiting your growth.",
      egFull: [
              "In 2026, an agent attended 48 valuations, won 24 instructions and completed 18 sales, generating £90,000 in gross fee income.",
              "Of those 24 instructions, 12 came from referrals, eight from their existing database and four from other sources. Although their social media reach increased, few enquiries were recorded.",
              "The figures suggest a strong existing network, but highlight the need to generate more business beyond it and better understand which marketing activities contribute to instructions."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "intro": "My ambition for 2027 is to generate £150,000 in gross fee income. Based on my existing average fee and assumed conversion rates, my targets are:",
              "list": [
                      "80 attended valuations",
                      "40 new instructions",
                      "30 completed sales",
                      "£5,000 average fee"
              ],
              "after": [
                      "To achieve this, I need to continue nurturing my existing network while building recognition among homeowners who don't already know me.",
                      "I'll focus on increasing my visibility across five nearby villages, producing more helpful local and property-related content, and improving my lead-source tracking to understand which activities generate instructions.",
                      "I'll also account for my existing pipeline and completion times when reviewing progress against my income target."
              ]
      },
      newDoc: "Review your progress since launching, using your induction forecast where you don't yet have enough data. Consider your existing network, current visibility and where your next business opportunities are likely to come from.",
      template: "Current figures, sources of business, strongest results and biggest challenges.",
    },
    {
      n: "02", part: "understand", img: "s02", title: "Local Market & Competitor Analysis",
      lead: "Your strategy needs to reflect the market you operate in, not the market another agent happens to be succeeding in.",
      body: "Research your local market, looking at property types, typical price ranges, sales activity and emerging trends. Identify where you're already winning instructions and where there's enough opportunity to justify further investment.",
      body2: "Identify a handful of direct competitors and review their listings, websites, Google reviews, social media and local presence. What do they offer, what do clients value and where are there gaps in their service?",
      body3: "Use local market reports, available portal data and your own knowledge to inform your research. You don't need specialist marketing software.",
      egFull: [
              "An agent identifies a cluster of nearby villages with consistent family-home sales. Several competing agents have a strong presence through property listings, but few regularly share local insights or practical advice for homeowners. The research highlights an opportunity to build recognition in these villages and differentiate their service beyond fees."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "I'll concentrate my marketing efforts on these villages, rather than spreading my time and budget across a wider area.",
                      "I'll create content that demonstrates my local knowledge, answers common questions about moving and provides practical advice for homeowners, supported by targeted local marketing and community engagement.",
                      "My aim is to become a recognised local expert, giving homeowners a reason to choose me beyond the fee I charge."
              ]
      },
      noGuide: true,
      aside: "Lettings? Look at rental demand, landlord types and the size of the local rental market.",
      guidance: [
        ["", "Your strategy needs to reflect the market you operate in, rather than the market another agent happens to be succeeding in. Understanding local demand and competition helps you identify where you can realistically win business."],
        ["Look beyond what other agents are posting", "Research the number and types of properties coming to market, typical price ranges, sales activity and local trends. Look at the areas where you're already winning instructions and the areas where there's enough opportunity to justify your investment. For lettings, consider rental demand, landlord types and the size of the local rental market."],
        ["", "Identify a handful of agents competing for the same clients. Review their listings, websites, Google reviews, social channels and local presence. What do they promise? What do clients praise or criticise? Are there needs they're not addressing? Use local market reports, portal data available to you and your own knowledge. You don't need specialist marketing software."],
      ],
      questions: [
        "Which locations, property types and price ranges offer the greatest opportunity for my business?",
        "Who are my main competitors, and how are they currently marketing themselves?",
        "What do my competitors do well, and where could I offer something different or better?",
        "What local market trends or changes should influence my marketing strategy for 2027?",
      ],
      example: "An agent identifies a cluster of villages with steady family-home sales. Several competitors have strong listing visibility, but few explain the moving process or demonstrate local expertise consistently. The agent sees an opportunity to become a trusted source of advice for homeowners in those villages, rather than trying to compete purely on fees.",
      doc: "Use your local market and competitor research to identify where you should focus your marketing, who you're competing against and how you can differentiate your business.",
      template: "Market opportunities, competitors, strengths, gaps and external factors.",
    },
    {
      n: "03", part: "understand", img: "s03", title: "Business Ambitions & Marketing Objectives", tool: "numbers",
      lead: "Start with the commercial outcome, then work backwards to the contribution marketing needs to make.",
      body: "Your business objective may be to increase fee income, win more instructions in a particular area or grow a managed lettings portfolio. Your marketing objectives should support that outcome. They might relate to qualified valuation enquiries, recognition in your target market or business generated by referrals.",
      body2: "Make each objective SMART and establish a starting figure and a target wherever possible. Choose a small number of objectives that matter, rather than setting a target for every metric you can measure.",
      egFull: [
              "An agent sets a 2027 income target of £150,000. Based on an average fee of £5,000, a 75% instruction-to-completion rate and a 50% valuation-to-instruction rate, they'll need 80 valuations, 40 instructions and 30 completions.",
              "If referrals and existing relationships are expected to generate 45 valuations, their marketing strategy needs to support the remaining 35."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "My marketing needs to help generate 35 additional valuation appointments in 2027, approximately three per month.",
                      "I'll focus on building awareness among new homeowners while maintaining relationships with my existing network. Rather than measuring success purely through reach and engagement, I'll track how many valuation appointments and instructions my marketing generates.",
                      "I'll review my progress throughout the year, accounting for my existing pipeline, conversion rates and completion times."
              ]
      },
      noGuide: true,
      aside: "SMART: specific, measurable, achievable, relevant and time-bound.",
      guidance: [
        ["", "Marketing should support what you're trying to achieve in your business. Start with the commercial outcome, then work backwards to establish the contribution marketing needs to make."],
        ["Set objectives that have a commercial purpose", "Your business objective may be to increase fee income, win more instructions in a particular area or grow a managed lettings portfolio. Your marketing objectives should support that outcome. They might relate to qualified valuation enquiries, recognition in your target market or business generated by referrals."],
        ["", "Make each objective SMART: specific, measurable, achievable, relevant and time-bound. Establish a starting figure and a target wherever possible. Choose a small number of objectives that matter, rather than setting a target for every metric you can measure."],
      ],
      modeQ: "Which are you planning for?",
      modes: ["Sales", "Lettings"],
      calcTitle: "Work out your numbers",
      calcSales: ["Gross fee income target (£)", "Average fee (£)", "Instruction-to-completion rate (%)", "Valuation-to-instruction rate (%)", "Valuations expected from existing contacts and referrals"],
      outSales: ["Completions", "Instructions", "Valuations", "Additional valuations needed"],
      calcLet: ["Current managed properties", "Target managed properties", "Expected properties lost", "Valuation-to-instruction rate (%)", "Valuations expected from existing contacts and referrals"],
      outLet: ["Net portfolio growth", "New managed properties", "Landlord valuations", "Additional valuations needed"],
      calcNoteLet: "Illustrative figures only. Consider your existing pipeline, landlord retention and the time required to bring new properties under management.",
      calcNote: "Illustrative only: your opening pipeline and timing matter too.",
      questions: [
        "What is my main business ambition for 2027?",
        "How much new business does my marketing need to help generate?",
        "What three to five measurable marketing objectives will support my business targets?",
        "Are these objectives achievable given my budget, available time and resources?",
      ],
      objCols: ["Marketing objective", "Starting point", "Target", "Deadline"],
      objExamples: [
        ["Generate valuations through\nsocial media", "5 per year", "15 per year", "December 2027"],
        ["Grow my local email database", "200 contacts", "500 contacts", "December 2027"],
        ["Generate valuations through\nlocal print campaigns", "0 per year", "10 per year", "December 2027"],
      ],
      letQuestions: [
        "What portfolio growth or lettings income am I aiming for in 2027?",
        "How many new landlord valuations and instructions does my marketing need to help generate?",
        "What three to five measurable marketing objectives will support my business targets?",
        "Are these objectives achievable given my budget, available time and resources?",
      ],
      objExamplesLet: [
        ["Generate landlord valuations through\nsocial media", "5", "15", "Dec 2027"],
        ["Grow my landlord email database", "100", "250", "Dec 2027"],
        ["Generate landlord valuations through\ntargeted print campaigns", "0", "10", "Dec 2027"],
      ],
      objNote: "Illustrative examples only.",
      objAdd: "Add another objective",
      example: "An agent aims for £150,000 in gross fee income from completed sales. At an average fee of £5,000, that's 30 completions. Assuming 75% of instructions complete and 50% of attended valuations become instructions, they'll need around 40 instructions and 80 attended valuations. If referrals and existing relationships are expected to deliver 45 valuations, marketing aimed at new prospects needs to support the remaining 35. These are illustrative figures; timing and the existing pipeline matter.",
      doc: "Use the calculator to establish your business targets for 2027. Consider how marketing will contribute towards achieving them and set three to five measurable marketing objectives.",
      letDoc: "Use the calculator to establish your portfolio growth targets for 2027. Consider how marketing will contribute towards achieving them and set three to five measurable marketing objectives.",
      egFullLet: [
              "A letting agent starts 2027 with 40 managed properties and aims to increase their portfolio to 65 by the end of the year. Allowing for five properties leaving management, they'll need to secure 30 new managed properties.",
              "Based on a 50% valuation-to-instruction rate, they'll need 60 landlord valuations. If existing relationships and referrals are expected to generate 25, their marketing strategy needs to support the remaining 35."
      ],
      egMoreLet: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "My marketing needs to help generate 35 additional landlord valuations in 2027, approximately three per month.",
                      "I'll focus on building awareness among local landlords, demonstrating my expertise through educational content and communicating the benefits of my management service.",
                      "Alongside attracting new landlords, I'll maintain relationships with my existing clients to support retention and encourage referrals. I'll measure success through landlord enquiries, valuations, new managed properties and portfolio growth."
              ]
      },
      template: "Business target, required instructions/valuations; up to five SMART marketing objectives with baseline, target and deadline.",
    },
    {
      n: "04", part: "define", img: "s04", title: "Geographical Targeting & Market Opportunity",
      lead: "The area you're willing to work in isn't necessarily the area you should actively market to.",
      body: "Define your primary area: the streets, villages, neighbourhoods or postcodes where you want to win most of your business. If you have a secondary area, consider its potential and how much time and budget it warrants.",
      body2: "Assess property activity, typical fees, existing relationships, competition and the time required to service each area. A smaller, well-targeted patch may offer greater commercial potential than a larger territory where you have little recognition.",
      body3: "If you're part of a wider brand or network, ensure your chosen areas align with any agreed territories and brand arrangements.",
      noGuide: true,
      egFull: [
              "An agent operates within a 15-mile radius but identifies five neighbouring villages as their primary marketing area. They focus their time, budget and marketing activity on these villages while continuing to accept suitable instructions elsewhere."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "I'll prioritise these five villages when planning my local content, leaflet campaigns, community activities and business relationships.",
                      "I'll allocate the majority of my marketing budget to building recognition within this area, rather than spreading it across my entire territory. I'll continue to accept suitable business outside my primary area without committing the same level of marketing investment.",
                      "This allows me to build a stronger local presence while remaining flexible about the business I take on."
              ]
      },
      guidance: [
        ["", "The area you're willing to work in isn't necessarily the area you should actively market to. Concentrating your efforts can help you build recognition more effectively than spreading your resources too thinly."],
        ["Decide where you want to build a presence", "Define your primary area: the streets, villages, neighbourhoods or postcodes where you want to win the majority of your business. If you have a secondary area, be clear about the role it plays and how much investment it merits."],
        ["", "Consider the number of properties coming to market, typical fees, existing relationships, competition and the time it takes to service the area. A smaller patch with a strong opportunity may be more commercially attractive than a larger territory with little recognition. Where you're part of a wider brand or network, work within any agreed territories and brand arrangements."],
      ],
      questions: [
        "Which streets, villages, neighbourhoods or postcodes will form my primary marketing area, and why?",
        "Which property types and price ranges will I predominantly target within this area?",
        "Do I have a secondary marketing area, and what level of time and investment will I commit to it?",
        "Which areas am I happy to accept business from but won't actively market to?",
      ],
      example: "An agent is happy to sell homes across a 15-mile radius but selects five neighbouring villages as their primary marketing area. They concentrate local content, relationships and direct marketing there, while continuing to accept suitable referrals elsewhere. This allows them to build a stronger local presence without turning away appropriate business.",
      doc: "Define your primary and secondary marketing areas, why you've chosen them and where you'll concentrate your time, budget and resources.",
      template: "Primary and secondary locations, reasons for targeting them and areas to deprioritise.",
    },
    {
      n: "05", part: "define", img: "s05", title: "Target Audiences & Ideal Clients",
      lead: "Marketing to everyone usually means your message is too broad to be relevant to anyone.",
      body: "For most estate agents, homeowners and potential sellers will be a priority. Buyers, previous clients and local contacts can also be valuable sources of future business and referrals. For letting agents, landlords and property investors may be more important commercially, while tenants remain a key service audience.",
      body2: "Your target audience is the wider group of people you want to reach, while your ideal client is someone whose needs align particularly well with your service, expertise and business objectives. Identifying these clients helps you focus your marketing on the people most likely to generate the type of business you want to win.",
      body3: "Look beyond age and income. Think about the type of property people own, their reasons for moving or letting, what they might be worried about, where they look for advice and what would give them confidence in an agent.",
      noGuide: true,
      egFull: [
              "Rather than targeting all homeowners, an agent identifies owners of family homes who are considering downsizing as a key audience. These homeowners may be concerned about finding their next home, preparing their property for sale and managing a move after many years in the same property."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "I'll prioritise homeowners considering downsizing, tailoring my marketing to their concerns and the decisions they're likely to face.",
                      "I'll create practical content around preparing a long-term family home for sale, finding a smaller property and navigating the moving process. I'll use targeted print campaigns, social media and local relationships to reach this audience.",
                      "While downsizers will be a primary audience, I'll continue to market to other potential sellers, adapting my messaging and level of investment according to their needs and the commercial opportunity they represent.",
                      "My aim is to demonstrate that I understand my clients' circumstances and can support them throughout their move, rather than simply market their property."
              ]
      },
      guidance: [
        ["", "Marketing to everyone usually means your message is too broad to be particularly relevant to anyone. Decide which people are most important to your business, and understand what matters to them when they're choosing an agent."],
        ["Focus on circumstances, not just demographics", "For most sales agents, homeowners and potential sellers will be a priority. Buyers, previous clients and local contacts can also be valuable sources of future business and referrals. For letting agents, landlords and property investors may be more important commercially, while tenants remain a key service audience."],
        ["", "Look beyond age and income. Think about the type of property people own, their reasons for moving, what they might be worried about, where they look for advice and what would give them confidence in an agent. You may have more than one audience, but they don't all need the same level of investment."],
      ],
      questions: [
        "Who is my primary target audience, and what does my ideal client look like?",
        "Who are my secondary audiences, and how could they contribute to my business objectives?",
        "What motivates my target audiences, and what questions or concerns might influence their choice of agent?",
        "Where are my target audiences most likely to look for information, advice or an estate or letting agent?",
        "How should I adapt my marketing messages and level of investment for each audience?",
      ],
      example: "Rather than targeting all homeowners, an agent prioritises owners of family homes who are considering downsizing. They know these clients may be concerned about finding their next home, preparing a property for sale and managing a move after many years. This understanding shapes their marketing messages and choice of channels.",
      doc: "Identify your primary and secondary audiences, what motivates them, what influences their choice of agent and how you can reach them through your marketing.",
      template: "Priority audiences, circumstances, motivations, barriers and how to reach them.",
    },
    {
      n: "06", part: "define", img: "s06", title: "Market Positioning & Competitive Advantage",
      lead: "Positioning is the place you want to hold in your clients' minds when they think about selling or letting in your area.",
      body: "You don't need to offer a service that no other agent provides, but you do need a compelling reason for your ideal clients to choose you. This might be your knowledge of a particular market, experience handling complex moves, property marketing standards or the personal service you provide. Your competitive advantage should reflect what your ideal clients value most. Understanding these priorities helps you establish a position that resonates with your chosen audience.",
      body2: "Generic claims about being passionate, professional or offering exceptional service do little to differentiate you. Whatever you choose to build your positioning around, demonstrate its value through genuine reviews, relevant case studies, examples of your work and measurable results. If your fees form part of your positioning, explain the value behind them.",
      noGuide: true,
      egFull: [
              "An agent specialising in family homes recognises that homeowners downsizing after many years often value personal guidance and reassurance throughout the moving process. They identify their ability to manage complex moves, coordinate communication and explain decisions clearly as a competitive advantage."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "I'll position myself as an agent who provides hands-on guidance and personal support throughout the moving process, particularly for homeowners considering downsizing.",
                      "Rather than simply claiming to offer a personal service, I'll demonstrate what that means through client testimonials, case studies and examples of how I've helped homeowners navigate more complex moves.",
                      "I'll reinforce this positioning across my website, social media, printed marketing materials and valuation appointments, giving potential clients a consistent and credible reason to choose me."
              ]
      },
      guidance: [
        ["", "Positioning is the place you want to occupy in the minds of your potential clients. When someone thinks about selling or letting a property in your area, what do you want them to associate with you, and why should they choose you?"],
        ["Give people a credible reason to choose you", "You don't have to offer a service no other agent offers. You do need a compelling reason for your ideal clients to see you as a suitable choice. That might be your knowledge of a particular market, the way you handle a complex move, your property marketing standards or the personal service you provide."],
        ["", "Generic claims about being passionate, professional or offering exceptional service won't do much on their own. Think about what your approach means for the client and how you can prove it. Use genuine reviews, relevant case studies, examples of your work or measurable results, rather than claims you can't substantiate. If your fees form part of your positioning, explain the value behind them."],
      ],
      questions: [
        "What do I want to be known for within my target market?",
        "Which aspects of my service are most valuable to my ideal clients?",
        "What gives my ideal clients a reason to choose me over a competitor?",
        "How can I demonstrate my competitive advantage through reviews, case studies, results or examples of my work?",
        "How would I summarise my market positioning in two or three sentences?",
      ],
      qNotes: { "4": "Think about who you serve, what you want to be known for, the value you provide and why clients should choose you." },
      example: "An agent wants to be known for helping homeowners manage more complex moves. Rather than relying on the phrase 'personal service', they demonstrate how they coordinate communication, explain decisions and keep clients informed. Case studies and client feedback show what that experience actually looks like.",
      doc: "Using your audience and competitor research, establish what you want to be known for, what makes your service a credible choice and how you'll demonstrate its value.",
      template: "What I want to be known for, why clients should choose me and the proof I can provide.",
    },
    {
      n: "07", part: "define", img: "s07", title: "Personal Brand & Key Messaging",
      lead: "People often choose an estate agent as much for the individual they'll be dealing with as for the agency name above the door. Your personal brand is the reputation you build through the way you communicate and the experience you deliver.",
      body: "Your marketing should reflect how you actually work and how you want clients to perceive you. Consider your experience, personality, reasons for working in your market and what you genuinely believe matters when helping someone sell or let a property.",
      body2: "While your positioning establishes what you want to be known for, your personal brand brings that positioning to life. Your key messages should reinforce this, communicating what you believe in, how you work and what clients can expect from you.",
      body3: "Consistency doesn't mean repeating the same words in every post. It means the advice you give, the experiences you share and the way you interact with people all reinforce the same reputation. Keep your communication natural and ensure your marketing aligns with your agency's visual and brand guidelines.",
      noGuide: true,
      egFull: [
              "An agent supporting homeowners through more complex moves builds their personal brand around honest advice, clear communication and personal guidance. Their approachable and reassuring communication style reflects how they work with clients, while their marketing demonstrates their knowledge, experience and understanding of the moving process."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "I'll build my personal brand around three core messages: honest advice, informed decision-making and personal support throughout the moving process.",
                      "My communication will be approachable, reassuring and informative, reflecting the experience clients can expect when working with me. I'll share practical advice, personal insights and real client experiences to reinforce these messages.",
                      "I'll maintain a consistent tone across my marketing and client communications, allowing my personality to come through while remaining aligned with my agency's brand guidelines."
              ]
      },
      guidance: [
        ["", "People often choose an estate agent as much for the individual they'll be dealing with as for the agency name above the door. Your personal brand is the reputation you build through the way you communicate and the experience you deliver."],
        ["Decide what you want people to associate with you", "Your marketing should reflect how you actually work and how you want clients to perceive you. Think about the experience and perspectives you bring, why you've chosen to work in your market and the things you genuinely believe matter when someone moves home."],
        ["", "Choose a few key messages that reinforce your positioning and use them consistently across your marketing. Consistency doesn't mean repeating the same words in every post. It means that the advice you give, the examples you share and the way you interact with people reinforce the same reputation. Keep your language natural and follow the visual and brand guidelines that apply to your agency."],
      ],
      questions: [
        "What would I like clients to say about me when recommending me to others?",
        "What personal qualities, experiences and values do I want to communicate through my marketing?",
        "What three to five key messages do I want my audience to consistently associate with me?",
        "What tone of voice and communication style best reflect my personality and the service I provide?",
      ],
      example: "An agent positioning themselves as a local adviser focuses on informed decision-making, honest guidance about pricing and a personal approach to moving. Their communication is approachable and clear, without making promises about the market they can't keep. Each message is supported by useful advice or real examples.",
      doc: "Define the reputation you want to build, the personal qualities and values you want to communicate, and the key messages you'll consistently reinforce through your marketing.",
      template: "Desired reputation, core messages and communication style.",
    },
    {
      n: "08", part: "direction", img: "s08", title: "Strategic Marketing Priorities", tool: "priorities",
      lead: "A marketing strategy is not a list of everything you could do. It's a decision about where to focus your resources to make the biggest contribution to your business objectives.",
      body: "With limited time, budget and resources, not every marketing activity deserves the same level of attention. Establishing clear priorities helps you focus your efforts where they can make the greatest difference to your business.",
      body2: "Use your starting position, market opportunities, business objectives and target audiences to identify these priorities. If local awareness is limited, your focus might be building recognition. If you're generating enquiries but winning few instructions, you may need to improve enquiry quality or communicate the value of your service more effectively.",
      body3: "Set up to four strategic priorities, deciding what you'll continue, where you'll increase investment and what you'll stop or deprioritise. Use these priorities to guide your marketing decisions throughout the year, ensuring new activities support your business objectives.",
      noGuide: true,
      egFull: [
              "An agent identifies three marketing priorities: strengthening recognition across five neighbouring villages, attracting homeowners considering downsizing and generating more business through existing relationships and referrals. They decide against expanding into another town or introducing new marketing channels until their existing priorities are delivering results."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "intro": "I'll focus my marketing resources on three strategic priorities:",
              "list": [
                      "Build stronger brand recognition within my five target villages.",
                      "Generate more valuation appointments from homeowners considering downsizing.",
                      "Strengthen relationships with previous clients and existing contacts to encourage repeat business and referrals."
              ],
              "after": [
                      "I'll prioritise marketing activities that directly support these objectives, rather than expanding into new locations or investing in additional channels. I'll review these decisions throughout the year based on performance and available resources."
              ]
      },
      guidance: [
        ["", "A marketing strategy is not a list of everything you could do. It's a decision about where to focus your resources to make the biggest contribution to your business objectives."],
        ["Make choices before making a plan", "Review the decisions you've made so far. Your starting position, market opportunity, commercial objectives and chosen audiences should help you identify the areas that deserve the most attention. If your biggest issue is limited local awareness, your priority might be building recognition. If you have plenty of enquiries but few instructions, it might be improving the quality of those enquiries or the evidence you communicate to potential clients."],
        ["", "Set a small number of priorities. Decide what you'll continue, what needs greater investment and what you'll stop or deprioritise. If a new opportunity doesn't support one of your priorities, it may not be worth pursuing right now."],
      ],
      questions: [
        "Which challenges or opportunities should my marketing prioritise in 2027?",
        "What are my two to four strategic marketing priorities, in order of importance?",
        "Which marketing activities should I continue, invest more in or stop?",
        "What changes do I need to make to ensure these priorities are achievable?",
      ],
      prioCols: ["Strategic priority", "Business outcome this supports"],
      prioOptional: "Optional",
      ccsCols: [
              [
                      "Continue",
                      "Activities worth maintaining."
              ],
              [
                      "Invest more",
                      "Activities requiring greater focus."
              ],
              [
                      "Stop or pause",
                      "Activities to deprioritise."
              ]
      ],
      example: "An agent chooses to strengthen recognition in five villages, attract more owners of higher-value family homes and increase business from previous clients. They decide against expanding into another town or launching a new social channel until their existing priorities are delivering results.",
      doc: "Identify your most important marketing priorities for 2027, the business outcomes they support and where you'll need to redirect your time, budget and resources.",
      template: "Two to four priorities, the outcomes they support and what I will stop or deprioritise.",
    },
    {
      n: "09", part: "direction", img: "s09", title: "Marketing Channel Strategy", tool: "channels",
      lead: "You don't need to be on every platform or use every available marketing channel. You need to be visible in the places that are most relevant to your ideal clients.",
      body: "Your choice of marketing channels should be guided by your target audiences and strategic priorities. Consider where potential clients spend their time, how they search for information and how you can reach them effectively.",
      body2: "Some channels help you capture existing demand from people actively looking for an agent, while others build recognition among those who may not move for months or years. Both play an important role in your marketing strategy, and the same channel can serve more than one purpose.",
      body3: "Give each channel a clear purpose and base your selection on audience relevance, evidence of effectiveness, cost and your ability to maintain a consistent presence. A smaller number of well-managed channels may deliver better results than trying to post everywhere.",
      noGuide: true,
      egFull: [
              "An agent looking to build recognition across five neighbouring villages identifies a need to reach homeowners actively considering a move, build familiarity with future sellers and maintain relationships with existing contacts. Rather than investing in every available channel, they select a combination that supports these priorities and suits their available resources."
      ],
      egMore: {
              "title": "Turning Insights Into a Strategy",
              "after": [
                      "I'll use Google Business Profile and local search to reach homeowners actively researching estate agents, while Facebook and Instagram will help me build recognition and demonstrate my expertise over time.",
                      "Targeted direct mail will reinforce my presence across my five priority villages, particularly among homeowners considering downsizing. I'll also use email marketing to maintain relationships with previous clients and existing contacts, encouraging repeat business and referrals.",
                      "I'll prioritise these channels rather than introducing additional platforms that I don't have the time or resources to manage effectively."
              ]
      },
      guidance: [
        ["", "You don't need to be on every platform or use every available marketing channel. You need to be visible in the places that are relevant to your ideal clients, with a clear purpose for each channel you choose."],
        ["Choose channels for the job they need to do", "Some activity helps you reach people who are already looking for an agent. Other activity builds familiarity with people who may not move for months or years. Both matter. Google search, local search visibility and valuation campaigns can help capture existing demand. Social media, community involvement and useful content can help build future demand. The same channel can serve more than one purpose."],
        ["", "Consider organic and paid social media, email, Google Business Profile, local search, direct mail, local networking, partnerships, sponsorship and portals. Property portals may primarily serve buyers or tenants, but your listings also demonstrate your marketing standards to prospective sellers and landlords. Select channels based on evidence, audience relevance, cost and your ability to maintain them."],
      ],
      chanQ: "What role will each marketing channel play in my strategy?",
      chanNote: "Choose a purpose below, then select the channels you intend to use for it.",
      chanStates: ["Existing demand", "Future demand", "Both"],
      boardTitles: ["Capture existing demand", "Build future demand"],
      chanWhat: ["Reach people who are actively looking for an agent.", "Build recognition with future clients.", "Reach immediate clients and build long-term recognition."],
      chanHint: "Select a channel again to remove it, or choose another purpose to change it.",
      questions: [
        "Where do my ideal clients spend their time or look for information and advice?",
        "Which marketing channels have generated the best business opportunities, or where do I see the greatest potential?",
        "Which channels will I prioritise, and what do I want each to achieve?",
        "Which channels will receive less investment or won't form part of my strategy?",
      ],
      example: "An agent chooses Google Business Profile to reach active local researchers, Facebook and Instagram to build recognition, direct mail to reinforce visibility in priority villages and email to stay in touch with existing contacts. They don't launch another platform because they can't give it the attention it needs.",
      doc: "Identify the marketing channels that will help you reach your ideal clients, the purpose each will serve and where you'll focus your time and investment. Leave individual campaigns, posting schedules and detailed budgets for your marketing plan.",
      template: "Chosen channels, audience, purpose and relative level of investment.",
    },
    {
      n: "10", part: "direction", img: "s10", title: "Content Marketing Strategy", tool: "themes",
      lead: "Content gives people a chance to get to know your approach before they need to instruct you. The aim isn't simply to fill a social media calendar, but to create content that supports your positioning and gives the right people a reason to pay attention.",
      body: "Establish a small number of content themes that reflect your audience's interests, your positioning and your business objectives. These themes, often referred to as content pillars, provide direction for your marketing and help you maintain a balance between promoting your business and providing value to your audience.",
      body2: "Not every piece of content needs to generate an immediate enquiry. Some should help people discover you, while others should answer questions, build confidence or encourage a conversation. The balance of your content should reflect what you're trying to achieve.",
      body3: "Your strategy defines your content themes and their purpose, while your marketing plan determines the specific topics, formats and frequency.",
      noGuide: true,
      pillars: {
        cap: "Understanding Your Content Pillars",
        teaser: "From educational advice and local insights to personal stories and examples of your work, different types of content serve different purposes. Understanding these will help you establish the right balance for your business and your audience.",
        btn: "Explore the content pillars",
        title: "Choosing the Right Content Pillars",
        intro: "Your content pillars should reflect what you want to be known for, what matters to your ideal clients and what your business needs to achieve. Below are five common content themes and examples of how they can be applied to property marketing.",
        exCap: "Practical examples",
        items: [
          { t: "Educational Content", img: "s01", d: "Help your audience make more informed decisions while demonstrating your professional knowledge.", ex: ["Preparing your home for sale", "Understanding property pricing", "A landlord's guide to preparing a property for letting"] },
          { t: "Community & Local Content", img: "s02", d: "Demonstrate your knowledge of the area and build stronger connections within the communities you serve.", ex: ["Local business recommendations", "Upcoming events in your area", "Neighbourhood guides and local market updates"] },
          { t: "Service & Results Content", img: "s10", d: "Demonstrate the value of your service, how you work and the results you deliver for your clients.", ex: ["The story behind a successful sale or let", "Client testimonials and case studies", "Behind the scenes of your property marketing"] },
          { t: "Personal Content", img: "s07", d: "Help potential clients understand who they'll be working with, what matters to you and how you approach your role.", ex: ["A day in your life as an agent", "Why you chose to work in property", "Personal perspectives and industry opinions"] },
          { t: "Property & Lifestyle Content", img: "s05", pos: "70% 50%", d: "Showcase the properties you represent and communicate what it's like to live in the areas you serve.", ex: ["Property tours and standout features", "Interior design and home inspiration", "What it's like to live in a particular village or neighbourhood"] },
        ],
        more: { title: "Turning Insights Into a Strategy", after: [
          "You don't need to give every content pillar equal attention. Choose the themes that best support your positioning, appeal to your ideal clients and contribute to your strategic priorities.",
          "For example, if your priority is building local recognition, community and lifestyle content may deserve greater attention. If you're looking to improve your valuation conversion rate, educational content, case studies and examples of your service may be more valuable.",
        ] },
      },
      aside: "",
      guidance: [
        ["", "Content gives people a chance to get to know your approach before they need to instruct you. The aim isn't simply to fill a social media calendar. It's to create content that supports your positioning and gives the right people a reason to pay attention."],
        ["Decide what your content should achieve", "Establish a small number of themes that reflect your audience's interests and your business objectives. Education might help clients make better decisions. Community content can reinforce local knowledge. Service-related content can demonstrate your standards. Personal content can help people understand who they'll be working with. Lifestyle content can communicate what it's like to live in the areas you serve."],
        ["", "Not every piece of content needs to generate an immediate enquiry. Some should help people discover you; others should answer questions, build confidence or prompt a conversation. Make sure the balance reflects your priorities. Your strategy defines the themes and their purpose; the marketing plan determines the specific topics, formats and frequency."],
      ],
      thQ: "Which content pillars will form part of my marketing strategy?",
      thNote: "Select the content pillars that support your positioning, audience and business objectives, then describe what you want each to achieve.",
      thCols: ["Content pillar", "What I want it to achieve"],
      themes: [
        ["Education", "Help homeowners make informed decisions about selling."],
        ["Community & Local", "Build recognition across my five target villages."],
        ["Service & Results", "Demonstrate the value of my service through real results."],
        ["Personal", "Help people get to know me before they get in touch."],
        ["Property & Lifestyle", "Show what it's like to live in the areas I serve."],
      ],
      questions: [
        "What questions, concerns or interests could I address through my content?",
        "What experiences, results or personal insights can I draw upon to make my content more credible and distinctive?",
        "Which content pillars should receive the most attention based on my strategic priorities, and why?",
      ],
      example: "An agent targeting homeowners considering downsizing chooses to focus on moving advice, local market insights, community knowledge and real client experiences. Property marketing is included as evidence of their service rather than making every post a new listing. Their content has a clear relationship to their audience's needs.",
      doc: "Identify your main content pillars, what you want each to achieve and the messages you want to reinforce. Focus on the purpose of your content rather than individual post ideas or posting frequency.",
      template: "Content themes, their purpose and the messages or evidence they reinforce.",
    },
    {
      n: "11", part: "direction", img: "s11", title: "Customer Journey & Relationship Marketing", tool: "journey",
      lead: "People don't always instruct the first time they see your marketing. Your strategy should consider the entire client relationship, from initial discovery to repeat business and recommendations.",
      body: "Your marketing plays a different role at each stage of the customer journey. Some activity builds awareness and familiarity, while other activity demonstrates your expertise, builds confidence and encourages people to get in touch.",
      body2: "Consider how you'll stay relevant to people who aren't ready to move, support those actively considering your service and maintain relationships with existing and previous clients. The experience you deliver can be just as important to future business as the marketing that attracted them.",
      body3: "Your strategy should establish how you'll approach these relationships, leaving specific contact schedules, CRM workflows and automations for your marketing plan.",
      noGuide: true,
      egBtn: "Explore the customer journey",
      wide: true,
      stQ: "The stages of a relationship",
      stList: ["Discover", "Recognise", "Consider", "Enquire", "Instruct", "Experience", "Refer & return"],
      stNote: "Every journey is different. People may enter at different stages, revisit earlier stages or skip them altogether.",
      egFull: ["A homeowner first discovers an agent through their local community content and continues to see their advice on social media. When they begin considering a move, they explore the agent's previous work and client reviews before arranging a valuation. Following completion, the agent maintains the relationship, creating opportunities for future recommendations and repeat business."],
      egMore: { title: "Turning Insights Into a Strategy", after: [
        "Not everyone will follow the same journey. A personal recommendation may lead directly to a valuation, while someone following you on social media may take years to get in touch.",
        "Consider where your current marketing is strongest and where there are gaps. You may be good at generating awareness but provide little evidence of your service, or win instructions consistently without maintaining relationships with previous clients. Your strategy should address those gaps.",
        "For letting agents, particular attention should be given to ongoing landlord relationships and retention.",
      ] },
      journey: {
        title: "Understanding the Customer Journey",
        intro: "How your marketing and service can support people at each stage of their relationship with you.",
        stages: [
          { t: "Discovery", d: "I become aware of you.", p: "Build awareness", ex: "Social media, direct mail, local events." },
          { t: "Familiarity", d: "I begin to recognise you.", p: "Build recognition and trust", ex: "Educational content, newsletters, community content." },
          { t: "Consideration", d: "I explore whether you're right for me.", p: "Demonstrate your value", ex: "Reviews, case studies, property marketing." },
          { t: "Enquiry & Instruction", d: "I get in touch and decide to instruct.", p: "Encourage action", ex: "Valuation campaigns, brochures, personal follow-ups." },
          { t: "Client Experience", d: "I experience your service.", p: "Reinforce confidence", ex: "Progress updates, guidance, personal communication." },
          { t: "Retention & Advocacy", d: "I return or recommend you.", p: "Encourage future business", ex: "Client check-ins, landlord updates, review requests." },
        ],
        note: "Not every client follows the same journey. People may enter at different stages, revisit earlier stages or skip them altogether.",
      },
      aside: "",
      guidance: [
        ["", "People don't always instruct the first time they see your marketing. They may discover you through a local event, read your advice months later and only contact you when their circumstances change. Your strategy should consider the entire relationship, not just the initial enquiry."],
        ["Think about the stages of a relationship", "People need to discover you, become familiar with you, consider whether you're right for them and know how to get in touch. Once they enquire, your communication and evidence can support their decision to instruct. During and after the transaction, the experience you deliver can influence reviews, recommendations, repeat business and referrals. These stages aren't always linear."],
        ["", "Decide how you'll stay relevant to people who aren't ready to move, how you'll support active enquiries and how you'll maintain relationships with previous clients. For letting agents, ongoing landlord communication and retention may be especially important. Set the principles here; detailed CRM workflows, contact schedules and automations belong in your plan. Only use contact information and marketing channels in ways you're permitted to use them."],
      ],
      questions: [
        "How will I help new prospects discover my business and build familiarity with me over time?",
        "What information or evidence will give potential clients the confidence to get in touch?",
        "How will I support potential clients between their initial enquiry and their decision to instruct me?",
        "How will I use communication and the client experience to strengthen relationships once I've been instructed?",
        "How will I maintain relationships with future, existing and previous clients to encourage retention, repeat business and referrals?",
      ],
      example: "An agent shares useful local advice for future sellers, makes it easy to request a valuation and provides relevant examples of previous work to prospective clients. After completion, they maintain appropriate relationships and encourage genuine client feedback and recommendations. They treat past clients as an ongoing relationship, not a finished transaction.",
      doc: "Describe how marketing will support each stage from awareness to enquiry, instruction and post-transaction relationships. Include your priorities for client retention, repeat business and referrals.",
      template: "How I will support discovery, consideration, enquiry, instruction and ongoing relationships.",
    },
    {
      n: "12", part: "invest", img: "s12", title: "Marketing Investment & Resources", tool: "budget",
      lead: "A strategy needs to be commercially viable and realistic to deliver. Your resources aren't limited to money; your time, skills and access to support all influence what you can achieve.",
      body: "Decide how much you're prepared to invest in marketing and how that investment should be distributed across your priorities. Consider production, advertising, print, software and external support, leaving some budget available for new opportunities throughout the year.",
      body2: "Before committing your budget, review the resources, tools and marketing support already available through your agency or network. Identify what you can manage yourself, where technology could save you time and which activities would benefit from professional support.",
      body3: "Your strategy establishes your overall investment and resource requirements, while your marketing plan determines exactly how and when that budget is spent.",
      noGuide: true,
      aside: "",
      invest: {
        cap: "Where Could You Invest Your Marketing Budget?",
        teaser: "Marketing investment looks different for every agent. Understanding the options available will help you allocate your budget to activities that support your objectives, rather than simply spending money on marketing because you feel you should.",
        btn: "Explore where to invest",
        title: "Where Could You Invest Your Marketing Budget?",
        intro: "Marketing investment looks different for every agent. Understanding the options available will help you allocate your budget to activities that support your objectives, rather than simply spending money on marketing because you feel you should.",
        /* s: the short name in the worksheet. ch: Step 9 channels and re: words in Step 8 that suggest it */
        areas: [
          { i: "phone", t: "Social Media Marketing", s: "Social media marketing", d: "Organic content, paid advertising, content calendars, scheduling and account management.", ch: ["Facebook", "Instagram", "LinkedIn", "TikTok", "Paid social"], re: "social|instagram|facebook|linkedin|tiktok" },
          { i: "print", t: "Print & Direct Marketing", s: "Print & direct marketing", d: "Leaflets, prospecting letters, postcards, brochures and targeted door drops.", ch: ["Direct mail"], re: "print|leaflet|letter|postcard|door drop|direct mail|canvass" },
          { i: "search", t: "Digital & Search Marketing", s: "Digital & search marketing", d: "Google Business Profile, website development, SEO and paid search campaigns.", ch: ["Google Business Profile", "Local search & website", "Paid search"], re: "google|website|seo|search" },
          { i: "camera", t: "Property Marketing", s: "Property marketing", d: "Professional photography, videography, property brochures and dedicated social media campaigns.", ch: ["Portals"], re: "photograph|property marketing|listing" },
          { i: "video", t: "Personal Brand & Content", s: "Personal brand & content", d: "Personal branding shoots, educational videos, professional headshots and content production.", re: "personal brand|headshot|video|content" },
          { i: "mail", t: "Database & Email Marketing", s: "Database & email marketing", d: "Newsletters, market updates, prospect nurturing and previous client communications.", ch: ["Email"], re: "email|newsletter|database" },
          { i: "people", t: "Community & Local Marketing", s: "Community & local marketing", d: "Local events, sponsorships, pop-up events, networking and business partnerships.", ch: ["Local networking", "Partnerships", "Sponsorship"], re: "sponsor|event|network|community|partnership" },
          { i: "horn", t: "Local Advertising", s: "Local advertising", d: "Local publications, outdoor advertising, signage and community advertising opportunities.", re: "advert|magazine|signage|billboard" },
          { i: "star", t: "Reputation & Referrals", s: "Reputation & referrals", d: "Client reviews, testimonials, case studies and referral initiatives.", re: "review|testimonial|referral|reputation" },
          { i: "tools", t: "Tools & Professional Support", s: "Tools & professional support", d: "Marketing software, scheduling tools, design resources, training and outsourced marketing.", re: "software|tool|training|outsourc|support" },
        ],
        endT: "Make the Most of What You Already Have",
        endD: "Before investing in additional marketing services, explore the tools, templates, training and professional support available through The Marketing Experts. You may already have access to resources that support several of your strategic priorities.",
      },
      budQ: "My marketing investment",
      budLabels: ["Annual marketing budget (£)", "Weekly marketing hours"],
      splitQ: "How will I distribute my marketing budget?",
      splitNote: "Choose the areas you want to invest in and allocate a percentage of your budget to each.",
      budCols: ["Area", "Share of budget", "Amount"],
      budReserve: "Reserve for new opportunities",
      budPick: "Choose an area",
      budOwn: "Something else…",
      budOwnHint: "Name your area",
      budAdd: "Add another area",
      budTotal: "Total allocated",
      budSug: "Suggested from your answers in Steps 8 and 9. Change or remove any.",
      guidance: [
        ["", "A strategy needs to be commercially viable and realistic to deliver. Your resources aren't limited to money. Your time, skills, existing assets and access to support all influence what you can achieve."],
        ["Work out what you can commit to consistently", "Decide how much you're prepared to invest in marketing over the year and how that investment should be distributed across your priorities. Include production, advertising, print, software and external support where relevant. Set aside a modest amount for testing or responding to opportunities rather than committing everything upfront."],
        ["", "Consider the time you can dedicate to marketing alongside valuations, viewings and client service. Identify what you can do well yourself, what your agency or network already provides and what you may need to outsource. Be realistic about ongoing costs and the time required to maintain a channel. Your detailed spending schedule belongs in the marketing plan, but the overall allocation and resource choices belong here."],
      ],
      questions: [
        "What marketing tools, resources and support do I already have access to?",
        "Which marketing activities am I confident managing myself, and which would benefit from professional support?",
        "Where could investing in additional support or technology free up my time or improve my marketing?",
      ],
      example: "An agent sets an annual marketing budget of £6,000, assigning £2,400 to local print and direct mail, £1,800 to content production and support, £1,200 to paid search and social testing, and £600 as a reserve. They protect three hours a week for their own marketing and use existing brand tools where available. These amounts are illustrative, not recommended spending levels.",
      doc: "Record your annual budget, broad allocation, realistic time commitment, available resources and responsibilities. Check that the investment supports your priorities and that you can sustain it.",
      template: "Annual budget, broad allocation, time commitment, available support and responsibilities.",
    },
    {
      n: "13", part: "invest", img: "s13", title: "Measuring Marketing Success", tool: "measure",
      lead: "If you don't define what success looks like, it's easy to mistake being busy for making progress. Measuring your marketing helps you understand what's working, where you're seeing a return and where changes may be needed.",
      body: "Different marketing activities serve different purposes, so they shouldn't all be measured in the same way. An activity designed to build local awareness will have different measures of success to a campaign designed to generate valuation enquiries.",
      body2: "Choose a manageable number of measures that relate directly to your marketing objectives. Consider both early indicators of progress, such as reach, engagement and website visits, and commercial outcomes, such as enquiries, valuations, instructions and fee income.",
      body3: "Establish how you'll collect this information and review it consistently. Record where enquiries come from, recognising that people may have encountered your marketing through several channels before getting in touch. Look for patterns over time rather than making decisions based on isolated results.",
      noGuide: true,
      wide: true,
      aside: "",
      measQ: "Measuring your objectives",
      measFrom: "Objective # · From Step 03",
      measLabels: ["Starting figure", "2027 target", "Target deadline"],
      measFields: ["How will I measure progress?", "Where will I find this information?", "Who will be responsible for recording it?", "How often will I review progress?"],
      measHints: ["e.g. Attended valuations from marketing-generated enquiries", "e.g. My CRM and lead source records", ""],
      measOften: ["Weekly", "Monthly", "Quarterly"],
      measEmpty: "Your objectives from Step 03 will appear here once you've added them.",
      measGo: "Go to Step 03",
      metrics: {
        cap: "Understanding Your Marketing Metrics",
        teaser: "Not every marketing activity will generate an immediate instruction. Understanding the different types of marketing measures helps you recognise progress at different stages and assess whether your investment is contributing to your objectives.",
        btn: "Explore marketing metrics",
        title: "Understanding Your Marketing Metrics",
        intro: "Not every marketing activity will generate an immediate instruction. Understanding the different types of marketing measures helps you recognise progress at different stages and assess whether your investment is contributing to your objectives.",
        groups: [
          { t: "Awareness", d: "Are more of the right people discovering me?", m: ["Relevant local reach", "Social media impressions", "Google Business Profile views", "Website visitors"] },
          { t: "Engagement & Interest", d: "Are people taking an interest in my business?", m: ["Content interactions", "Website engagement", "Profile visits", "Email clicks"] },
          { t: "Enquiries & Opportunities", d: "Is my marketing generating business opportunities?", m: ["Qualified enquiries", "Valuation requests", "Attended valuations", "Cost per qualified enquiry"] },
          { t: "Conversion & Commercial Results", d: "Are those opportunities turning into business?", m: ["New instructions", "Valuation-to-instruction conversion rate", "Fee income", "Cost per instruction"] },
          { t: "Retention & Reputation", d: "Are my relationships contributing to future business?", m: ["Client reviews", "Referral enquiries", "Repeat instructions", "Landlord retention"] },
        ],
        dataTitle: "Where to Find Your Marketing Data",
        cols: ["Source", "What you can measure"],
        data: [
          ["Social media insights", "Reach, impressions, engagement and audience growth"],
          ["Google Business Profile", "Profile views, website clicks and call clicks"],
          ["Website analytics", "Visitors, traffic sources and tracked conversions"],
          ["CRM", "Enquiries, valuations, instructions and conversion rates"],
          ["Advertising platforms", "Campaign performance, spend and cost per result"],
          ["Email marketing software", "Clicks, engagement and tracked enquiries"],
          ["Business records", "Fee income, marketing expenditure and commercial return"],
          ["Client feedback", "Satisfaction, recommendations and how clients discovered you"],
        ],
        more: { title: "Turning Insights Into a Strategy", after: [
          "Choose measures that reflect the purpose of your marketing. Growing your audience may indicate increasing awareness, but it doesn't necessarily mean you're generating more business. Equally, an activity that generates few enquiries today may still be contributing to future instructions.",
          "The aim is to understand how your marketing is performing collectively, rather than expecting every individual activity to deliver an immediate commercial return.",
        ] },
      },
      guidance: [
        ["", "If you don't define what success looks like, it's easy to mistake being busy for making progress. Your measures should help you decide whether your marketing is contributing to the objectives you've set."],
        ["Measure the outcomes as well as the activity", "Choose measures that relate directly to your marketing objectives. For business generation, look at qualified enquiries, attended valuations, instructions, conversion rates, fee income and cost per instruction where it can be measured. For awareness, consider relevant local reach, website visits, branded searches or other available indicators of recognition. Avoid treating follower growth or engagement as proof of new business."],
        ["", "Establish how you'll collect the information. Record lead sources consistently and ask new clients how they first heard about you and what prompted them to get in touch. People may have encountered several channels before enquiring, so don't assume the last touchpoint deserves all the credit. Look for patterns over time rather than making decisions on one month's results."],
      ],
      questions: [
        "What early indicators will help me understand whether my marketing is building awareness and interest?",
        "How will I identify where my enquiries and instructions are coming from?",
        "What information am I not currently recording that would help me understand my marketing performance?",
      ],
      example: "An agent wants 35 attended valuations from new marketing prospects in 2027. They track attended valuations by source, the proportion converting to instructions and the resulting fee income. They also monitor relevant local visibility as an early indicator, but they don't judge every awareness activity solely on immediate enquiries.",
      doc: "Review the marketing objectives you established earlier and decide how you'll measure your progress. Identify where you'll find the information, how frequently you'll review it and who will be responsible for recording it.",
      template: "Measures linked to objectives, baseline and target, source of data and review frequency.",
    },
    {
      n: "14", part: "invest", img: "s14", title: "Reviewing & Adapting Your Strategy", tool: "reviews",
      lead: "Your marketing strategy sets your direction for the year, but your market, business and circumstances will inevitably evolve. Regular reviews help you recognise when to stay on course and when to make changes.",
      body: "Review your marketing performance monthly. Look at the activity you've delivered, how much you've invested and the results you're seeing. Identify what's working, where improvements can be made and whether you're making progress towards your objectives. Use these insights to refine your marketing plan.",
      body2: "Review your marketing strategy quarterly. Take a step back and consider whether your objectives, target audiences, geographical focus and marketing priorities are still right for your business. Changes in your local market, business performance or available resources may mean you need to adapt your approach.",
      body3: "At the end of the year, assess your overall performance against your original objectives. Use what you've learned to inform the following year's strategy, rather than starting from scratch.",
      noGuide: true,
      wide: true,
      aside: "",
      egBtn: "Plan your marketing reviews",
      egFull: [
        "An agent notices that their direct mail activity is generating fewer enquiries than anticipated. During their monthly review, they assess the messaging, design and distribution. At their quarterly strategy review, they consider whether direct mail still warrants the same level of investment or whether another channel could better support their objectives.",
      ],
      reviews: {
        title: "Planning Your Marketing Reviews",
        cols: ["Monthly performance review", "Quarterly strategy review"],
        rows: [
          ["Purpose", "Improve your marketing activity", "Reassess your strategic direction"],
          ["Review", "Activity, spending, enquiries and results", "Objectives, audiences, priorities and investment"],
          ["Ask yourself", "Are we doing the right things well?", "Are we still doing the right things?"],
          ["Potential changes", "Messaging, content, campaigns and frequency", "Channel choices, target areas and budget allocation"],
          ["Update", "Marketing plan", "Marketing strategy"],
        ],
      },
      schQ: "When will I review my marketing performance and strategy?",
      schLabels: ["Monthly performance review", "Q1 strategy review", "Q2 strategy review", "Q3 strategy review", "Annual strategy review"],
      schPick: "Choose a day or date",
      schGroups: ["By day", "By date"],
      schT: "Add your reviews to your Planner",
      schD: "Set aside time throughout the year to review your progress and keep your strategy on track.",
      schTicks: ["Monthly marketing performance reviews", "Quarterly and annual strategy reviews"],
      schBtn: "Add reviews to my Planner",
      schUpdate: "Update the reviews in my Planner",
      schEntries: ["Review your marketing performance", "Review your marketing strategy", "Annual marketing strategy review"],
      schNone: "Tick the reviews you'd like to add first.",
      schNoDay: "Choose when you'll do your monthly review first, or untick it.",
      schDone: "Your Planner is up to date",
      schFail: "Your reviews weren't added to your Planner. Please try again.",
      schDraft: "This is the draft copy, so nothing has been added to a Planner. Once the guide is on the Hub, this will add # reviews.",
      guidance: [
        ["", "Your strategy gives you direction, but it shouldn't be fixed regardless of what happens in your market. Equally, you shouldn't change direction every time a post underperforms or an advert generates fewer enquiries than expected."],
        ["Know when to adjust activity and when to change direction", "Review your marketing performance monthly. Check whether you're delivering the planned activity, how much you're spending and whether the results are moving in the right direction. Use this information to improve the execution of your marketing plan."],
        ["", "Review your strategy quarterly. Consider whether your objectives, priority audiences, geographical focus and channel choices are still appropriate. Has local market activity changed? Has a channel failed to deliver despite a fair test? Is the level of investment sustainable? Make changes where the evidence supports them. At the end of the year, review your performance against your original objectives and use that learning to inform the next strategy."],
      ],
      questions: [
        "What results would prompt me to change my marketing activity or investment?",
        "What changes in my business or local market would prompt me to revisit my strategy?",
        "How will I record my decisions and assess whether the changes have been effective?",
      ],
      example: "An agent notices after three months that their local print activity is generating few recorded responses. Rather than abandoning the area immediately, they check distribution, messaging, enquiry quality and other indicators of recognition. If a fair test still suggests the channel isn't contributing, they reallocate budget while retaining their geographical focus.",
      doc: "Decide when you'll review your marketing performance and strategy. Consider what would prompt a change in direction and how you'll record your decisions and assess their impact.",
      template: "Monthly and quarterly review dates, conditions for changes and how decisions will be recorded.",
    },
  ],

  /* The worked example: a fictional, established, self-employed sales agent. */
  worked: {
    intro: "A fictional example for an established, self-employed sales agent. It shows the level of detail to aim for. The figures are illustrative, not industry benchmarks.",
    stats2026: [["48", "valuations attended"], ["24", "instructions won"], ["18", "sales completed"], ["£90k", "gross fee income"]],
    stats2027: [["80", "valuations"], ["40", "instructions"], ["30", "completions"], ["£150k", "gross fee income"]],
    objectives: [
      ["Valuations from new marketing prospects", "8", "35"],
      ["Valuations from existing contacts and referrals", "40", "45"],
      ["Instructions in five priority villages", "12", "28"],
    ],
    blocks: [
      ["01–03", "Starting point, market and objectives", "In 2026 I attended 48 valuations, won 24 instructions and completed 18 sales at an average fee of £5,000, generating £90,000 in gross fee income. Twenty instructions came from referrals or existing contacts. I have a strong network but limited recognition outside it. Five nearby villages offer a viable concentration of family-home sales. Competitors are visible through listings but there is an opportunity to provide more helpful local moving advice. My 2027 business ambition is £150,000 gross fee income from 30 completions. Assuming a £5,000 average fee, a 75% instruction-to-completion rate and a 50% valuation-to-instruction rate, I aim for 40 instructions and 80 attended valuations. I'll account for the opening pipeline and completion delays when assessing progress."],
      ["04–05", "Geography and audience", "I'll concentrate on five neighbouring villages, with suitable referrals outside the area accepted but not actively targeted. My primary audience is owners of family homes considering downsizing or relocating. They value guidance, communication and clarity about the moving process. Secondary audiences are previous clients, local homeowners who aren't ready to move and relevant referral contacts."],
      ["06–07", "Positioning and messaging", "I want to be known as a knowledgeable local agent who makes more complex moves feel manageable, providing clear advice and personal support throughout. I'll demonstrate this through genuine client feedback, examples of my work and relevant local market insight. My communication will be clear, approachable and honest about pricing and the realities of moving."],
      ["08–10", "Priorities, channels and content", "My priorities are to strengthen recognition in the five villages, become a credible choice for homeowners making more complex moves and develop more business from my existing network. I won't expand into another town or launch additional social platforms this year. Google Business Profile and local search capture demand from people actively researching agents. Facebook and Instagram build familiarity with local homeowners and show how I work. Direct mail reinforces recognition in my priority villages. Email and local relationships maintain relevant contact with existing clients and referral partners. My content will focus on practical moving advice, local market insight, community knowledge and evidence of my service."],
      ["11–12", "Relationships and investment", "I'll help prospects discover me through relevant local content, make it easy to enquire, provide useful evidence during consideration and maintain appropriate relationships after completion. My budget is £6,000: £2,400 local print/direct mail, £1,800 content production and support, £1,200 paid search and social testing and £600 reserve. I'll protect three hours a week for marketing and use existing agency resources where available."],
      ["13–14", "Measurement and review", "I'll track attended valuations and instructions by source and location in my CRM, review conversion rates and fee income against my business target, and monitor local visibility as an early indicator. I'll review results and expenditure monthly and revisit the strategy at the end of each quarter. If a channel isn't contributing after a fair test, I'll consider reallocating investment without automatically changing my geographical focus."],
    ],
    note: "All figures relate to gross agency fee income before expenses; actual results depend on the market, pipeline and conversion rates.",
  },

  /* bring your strategy together: the check, the review and the document */
  gen: {
    eye: "Your personalised strategy",
    title: "Bring Your Strategy Together",
    lead: "You've explored your market, established your objectives and made decisions about how you'll market your business in 2027.",
    body: "We'll bring your answers together into a personalised marketing strategy, connecting your decisions, identifying your priorities and recommending relevant tools and resources to help you deliver it.",
    btn: "Generate my strategy",
    egBtn: "See an example strategy",
    stepEg: "Worked example",
    panel: "Your progress",
    count: "sections complete",
    states: ["Not started", "In progress"],
    notReady: "You can generate your strategy once every section is complete. What's left is listed with a link back to each worksheet.",
    ready: "Everything is in place. We'll review your answers first and point out anything worth a second look.",
    allDone: "All 14 sections are complete.",
    /* what each step needs before that part of the strategy can be written; the rules are need() in index.html, in the same order */
    need: {
      "01": ["Where your business comes from", "Where you're already known", "What's limiting your growth"],
      "02": ["Where the opportunities are", "A view of your competitors or your local market"],
      "03": ["Your main ambition or target", "At least one marketing objective with a target"],
      "04": ["Your primary marketing area"],
      "05": ["Your primary audience", "What matters to them"],
      "06": ["What you want to be known for", "Why clients should choose you"],
      "07": ["The reputation you want", "Your key messages", "Your tone of voice"],
      "08": ["At least two priorities", "The outcome each priority supports"],
      "09": ["The channels you'll use"],
      "10": ["Your content pillars", "What you want each pillar to achieve"],
      "11": ["How people will discover you", "How you'll help them decide", "How you'll look after the relationship"],
      "12": ["Your annual budget, even if it's 0", "Your weekly hours", "The resources or support you have"],
      "13": ["Your objectives from Step 03", "How you'll measure each objective"],
      "14": ["When you'll review your marketing", "What would prompt a change"],
    },
    revEye: "Your personalised strategy",
    revTitle: "A Few Things to Consider",
    revIntro: "We've reviewed your answers and identified # you may want to revisit before finalising your strategy.",
    revisit: "Revisit",
    revBack: "Review my answers",
    revGo: "Continue to strategy",
    concern: {
      time: ["Marketing capacity", "You've selected #1 marketing channels but allocated only #2 a week. Consider reducing the number of channels or putting some of your budget towards external support."],
      conv: ["Conversion rate", "Your plan assumes you'll win #1% of your valuations. Last year you won #2%. If the rate stays the same, you'll need more valuations to reach your target."],
      vals: ["Business objectives", "Your fee income target needs around #1 valuations, based on the figures you've provided. Last year you attended #2, so check that your marketing objectives can make up the difference."],
      split: ["Budget allocation", "Your budget allocation adds up to #1%. Adjust it to 100% so your strategy shows where all of your budget is going."],
      paid: ["Paid advertising", "You've chosen paid advertising as a channel, but your marketing budget is 0. Add a budget for it, or remove it for now."],
      source: ["Where enquiries come from", "You haven't said how you'll identify where your enquiries come from. Without that, it will be hard to tell which of your marketing is working."],
    },
    draftT: "Your Strategy Will Open Here",
    draftD: "This is the draft copy, so the writing isn't connected yet. Once it is, your personalised strategy will open here. In the meantime, you can see the finished document for our worked example.",
    /* writing, checking and saving the finished strategy */
    busyT: "Writing Your 2027 Strategy",
    busyD: "We're writing your strategy from your 14 worksheets, which usually takes about three minutes. You don't need to wait here, because we'll carry on if you leave or close the page. A notification will appear in your Member Hub when it's ready, and if you've left we'll also email you a link straight back to it.",
    busySteps: ["Reading your 14 worksheets", "Connecting your decisions", "Writing each section", "Matching the tools and support that suit you", "Checking every figure"],
    busyRow: "Being written",
    watch: "See how it's going",
    busyOpen: "View",
    readyNote: "You can generate two strategies in total, so check your answers are how you want them before you start. You can change your worksheets as often as you like, but each strategy you generate uses one of the two.", lastT: "Your Second and Last Strategy", lastD: "You can generate two strategies in total, and this will be your second. Your first strategy stays saved to your account and you can still change your worksheets afterwards, but you won't be able to generate another. Check your answers are how you want them before you go ahead.", lastGo: "Generate my second strategy", lastBack: "Check my answers first", fullT: "You've Used Both Strategies", fullD: "You can generate two strategies in total, and you've now used both. They stay saved to your account, so you can open them from the guide or from the Marketing Planner under Your 2027 strategy. You can still update your worksheets whenever you need to.", staleLeft: "You've changed your answers since your latest strategy was written, so it's based on your earlier answers. You have one strategy left, and your earlier one stays saved if you generate it.", staleNone: "You've changed your answers since your latest strategy was written, so it's based on your earlier answers. You've used both of your strategies, so a new one can't be generated, but your worksheets and both strategies stay saved.",
    toastT: "Your 2027 strategy is ready", toastD: "It's saved to your account and ready to read.", toastGo: "Read my strategy",
    teamNote: "You've used both, but team logins can carry on so you can test it.",
    failT: "We Couldn't Finish Your Strategy",
    failD: "We weren't able to finish writing your strategy this time. Your worksheet answers are safe, and because it wasn't finished it hasn't used one of your two strategies. You can try again whenever you're ready.",
    retry: "Try again",
    savedCap: "Your saved strategies",
    savedOpen: "Open",
    again: "Generate my second strategy",
    docEg: "Worked example",
    docMine: "My 2027 marketing strategy",
  },

  next: {
    eye: "From strategy to plan",
    popEye: "Your next step",
    lead: "You've established what you want to achieve, who you want to reach and where you'll focus your marketing. Now it's time to put those decisions into practice.",
    body: "Your marketing strategy gives you direction. Your marketing plan turns that direction into activity, establishing what you'll do, when you'll do it, how much you'll invest and who will be responsible for delivering it.",
    body2: "Start with your strategic priorities and use them to guide the campaigns, content and activities you plan throughout the year. Our Marketing Planner gives you a dedicated space to organise your marketing, schedule activities and keep track of what's coming up.",
    close: "You don't need to do more marketing for the sake of it. You need to make better decisions about the marketing you do.",
    waysT: "Ways to get started",
    ways: [
      { i: "cal", t: "Open Your Marketing Planner", d: "See how your priorities become dated activity before you start planning.", pop: "planner", h: "https://tmke.co.uk/account/schedule" },
      { i: "cap", t: "Explore Your Training Resources", d: "Go straight to the guides and courses that help you deliver your strategy.", h: "https://tmke.co.uk/account/guides" },
      { i: "box", t: "Find the Right Marketing Support", d: "Match your priorities to the tools, templates and services that support them.", pop: "support", h: "https://tmke.co.uk/account" },
    ],
    /* what Open Your Marketing Planner shows (Danielle, 19 Dec) */
    planner: {
      title: "Your Marketing Planner", btn: "Open my Planner", h: "https://tmke.co.uk/account/schedule?view=all",
      intro: "Your Marketing Planner is one calendar for all of your marketing, from social media posts and leaflet drops to open houses and shoots. It's where the priorities in your strategy become dated activity, so you can see what you're doing and when.",
      stepsT: "Build your first plan",
      steps: [
        ["Start with one priority", "Choose one of the priorities you set in Step 08 to begin with, so your first plan is built around a single decision rather than all of them."],
        ["Add your first activity", "Pick a day in the Planner and add an activity from a colour-coded group: Content & Social, Print & Canvassing, Business & Community, Property Marketing, Campaigns or Something Else."],
        ["Use a ready-made campaign", "Story of the Sale, New Listing Campaign, Open House Campaign and Seasonal Campaign each come with a checklist, which you can adapt to suit the way you work."],
        ["Book in your reviews", "Add a monthly performance review and a quarterly strategy review, as you set out in Step 14, so checking what's working is already in the calendar."],
      ],
      doT: "What you can do in the Planner",
      can: [
        ["One calendar for everything", "Plan every kind of marketing in one place, with dates, notes, files, links and a checklist kept on each activity."],
        ["Photography and filming", "Book photography and filming with TMKE, or add a shoot you've arranged elsewhere so it sits alongside the rest of your plan."],
        ["Testimonial requests", "Prepare a testimonial request to send by email or WhatsApp, with the wording written for you."],
        ["Calendar sync", "Sync your Planner to Apple Calendar, Google Calendar or Outlook, so your marketing sits alongside your other commitments."],
        ["Your strategy", "Once you've generated your strategy, you'll find it in the Planner under Your 2027 strategy, so you can check your priorities as you plan."],
      ],
      calHave: ["Your Content Calendar", "Your Content Calendar is the second tab in the Planner. You'll find a ready-made post for every weekday to make your own, next to any posts you've planned yourself."],
      calNot: ["Planning your posts", "The Content Calendar tab is where you plan your own posts, with post ideas and key dates to work from. Members with a Content Calendar subscription also get a ready-made post for every weekday there."],
    },
    /* what Find the Right Marketing Support shows. k is the service in service-catalogue.js; show says who sees a row
       (have, not, upgrade: needs a Content Calendar, dfy: dfyBrands, print: their brand has print packs); own and
       ownBtn are where it goes when it's already theirs. No prices: each page has its own */
    support: {
      title: "Find the Right Marketing Support", btn: "Talk to us", h: "https://tmke.co.uk/account/contact",
      intro: "Start with the priorities you set in your strategy, then choose only the tools and support that help you deliver them.",
      prioT: "Your priorities", whenT: "Useful when", have: "Already yours", wait: "Waitlist",
      end: "Still not sure what would suit your priorities? Talk to our team and we'll help you work out where to start.",
      dfyBrands: ["The Property Experts", "Prestige Property Experts"],   // who its waitlist is open to (src/data/dfy-waitlist.js)
      tabs: [
        { tab: "Digital", intro: "Create your social media content yourself, hand part of it to our team or have it managed for you, depending on the time you have.", rows: [
          { t: "Content Calendar", k: "content_calendar", show: "have", d: "A ready-made social media post for every weekday, which you personalise in the Studio.", w: "you want to stay visible online and have time to personalise the posts yourself.", btn: "Open my Content Calendar", h: "https://tmke.co.uk/account/schedule?view=posts" },
          { t: "Content Calendar", k: "content_calendar", show: "not", d: "A subscription that gives you a ready-made social media post for every weekday to personalise in the Studio, with a preview in the Planner.", w: "you want to stay visible online and have time to personalise the posts yourself.", btn: "See a preview", h: "https://tmke.co.uk/account/schedule?view=posts" },
          { t: "Content Calendar Plus", k: "content_calendar_plus", show: "upgrade", d: "Adds scheduling and publishing straight to Instagram and Facebook, the full library of earlier content and extra training to your Content Calendar.", w: "you want to schedule your posts ahead and draw on earlier content.", btn: "See Content Calendar Plus", h: "https://tmke.co.uk/account/settings?tab=plan#ya-up-block", own: "https://tmke.co.uk/account/schedule?view=posts", ownBtn: "Open my Content Calendar" },
          { t: "Done For You", k: "done_for_you", show: "dfy", wait: true, d: "Our team personalises ten posts a month from the calendar with your information, photography and local area, writes tailored captions and schedules them.", w: "you like the calendar's posts but don't have time to personalise and schedule them.", btn: "Join the waitlist", h: "https://tmke.co.uk/waitlist/done-for-you", own: "https://tmke.co.uk/account/done-for-you", ownBtn: "Open Done For You" },
          { t: "Shot and Scheduled", k: "shot_and_scheduled", d: "A quarterly planning meeting and filming session in our Content Studio, then editing, captions and weekly publishing on Instagram, Facebook and TikTok, with a monthly report.", w: "you want video filmed, edited and published for you, with one filming session each quarter.", btn: "See Shot and Scheduled", h: "https://tmke.co.uk/account/social", ownBtn: "Open my social media" },
          { t: "Social Media Marketing", k: "social_media_management", wait: true, d: "Our team runs your social media for you, covering content planning, video editing, design, captions, publishing on Instagram and Facebook and a monthly report.", w: "you want your social media managed for you, from planning through to reporting.", btn: "See Social Media Marketing", h: "https://tmke.co.uk/account/social", ownBtn: "Open my social media" },
          { t: "The Edit", d: "Our shop of template packs to edit in the Studio, each built around a situation such as service and reviews, local life or seasonal content.", w: "you need content for a particular purpose, bought once, on its own or alongside a Content Calendar.", btn: "Browse The Edit", h: "https://tmke.co.uk/edit" },
          { t: "The Content Studio", d: "A professional filming space in Rugby, where you film a batch of short-form videos in one session with our videographer.", w: "you'd rather film a batch of videos in one visit than find time for it every week.", btn: "See the Content Studio", h: "https://tmke.co.uk/videography" },
          { t: "Agent videography", d: "Elevator pitch videos, headshots, lifestyle photographs and B-roll, filmed on location.", w: "you need professional video and photographs of you to use across your marketing.", btn: "See agent videography", h: "https://tmke.co.uk/videography" },
        ] },
        { tab: "Print", intro: "Design your print in the Studio, plan when it goes out in the Planner and send it to the printer of your choice.", rows: [
          { t: "Your print packs", show: "print", d: "Canvassing cards, leaflets and brochures designed for your brand, ready to personalise in the Studio.", w: "you want print that's already designed for your brand and ready to make your own.", btn: "Open my print packs", h: "https://tmke.co.uk/account/studio" },
          { t: "Design your own print", d: "Start a design in the Studio at a standard UK print size and download a print-ready PDF for the printer of your choice.", w: "you have a specific piece of print in mind and a printer you'd like to use.", btn: "Open the Studio", h: "https://tmke.co.uk/account/studio" },
          { t: "Plan your canvassing", d: "The Planner has activities for creating a design, ordering print and doing a leaflet drop, so your print arrives in time to go out.", w: "canvassing is one of your priorities and you want each leaflet drop planned ahead.", btn: "Open my Planner", h: "https://tmke.co.uk/account/schedule?view=all" },
        ] },
        { tab: "Property", intro: "How you market each listing shows future clients what to expect from you, whether we produce it or you create it yourself.", rows: [
          { t: "Property photography and videography", d: "Professional photography, video tours and drone footage for a listing.", w: "you have a listing coming to market and want it presented professionally.", btn: "See property shoots", h: "https://tmke.co.uk/videography" },
          { t: "Property Marketing Campaigns", d: "A social media campaign for one listing, from coming soon to client testimonial, created, captioned and published by our team from your existing photography and video.", w: "you already have the photography and video and want the listing promoted for you.", btn: "See property campaigns", h: "https://tmke.co.uk/account/social" },
          { t: "The Property Pack", k: "property_pack", d: "Templates from The Edit for promoting your listings, which you edit yourself in the Studio.", w: "you'd rather promote your listings yourself and want designs ready to work from.", btn: "See The Property Pack", h: "https://tmke.co.uk/edit/the-property-pack", own: "https://tmke.co.uk/account/studio", ownBtn: "Open the Studio" },
        ] },
        { tab: "Everything else", intro: "Your events, reviews, referrals and brand all shape how people see your business, and the Planner, the Studio and our training can help you with each of them.", rows: [
          { t: "Community and events", d: "Plan local events, networking and open houses in the Planner, and design the invitations and posts in the Studio.", w: "being known locally is a priority and you want your events planned and promoted in good time.", btn: "Open my Planner", h: "https://tmke.co.uk/account/schedule?view=all" },
          { t: "Reviews and referrals", d: "The Planner's Request a Testimonial activity prepares an email or WhatsApp message with your review link, and Marketing Follow-Up puts getting back in touch on a date.", w: "you want more of your business to come from past clients and the people who recommend you.", btn: "Open my Planner", h: "https://tmke.co.uk/account/schedule?view=all" },
          { t: "Your Brand Kit", d: "Your logo, colours, fonts and contact details, used across your designs in the Studio so everything you create is consistent.", w: "you want everything you send out to be recognisably yours.", btn: "Open my Brand Kit", h: "https://tmke.co.uk/account/profile" },
          { t: "Training resources", d: "Guides and courses on using our tools and on marketing yourself as an agent.", w: "you want to do more of your marketing yourself and build the skills for it.", btn: "Explore the training", h: "https://tmke.co.uk/account/guides" },
        ] },
      ],
    },
    aboutT: "About The Marketing Experts",
    about: "We specialise in marketing for property professionals, providing estate and letting agents with the tools, resources, training and creative services to market their businesses with confidence. From planning your marketing to creating and delivering it, we're here to support you at every stage.",
  },
};

;
/* Made by make-catalogue.mjs on 2026-12-18 from the site's own prices. Don't edit by hand. */
window.SERVICE_CATALOGUE = {
 "planner": {
  "name": "Marketing Planner",
  "member": true,
  "spend": "business",
  "url": "https://tmke.co.uk/account/schedule",
  "cta": "Open the Marketing Planner",
  "img": "planner"
 },
 "training": {
  "name": "Training resources",
  "member": true,
  "spend": "business",
  "url": "https://tmke.co.uk/account/guides",
  "cta": "Explore the training",
  "img": "training"
 },
 "your_packs": {
  "name": "Your template packs",
  "pence": null,
  "spend": "business",
  "url": "https://tmke.co.uk/account/studio",
  "ownUrl": "https://tmke.co.uk/account/studio",
  "cta": "Open my packs",
  "ownCta": "Open my packs",
  "img": "pack"
 },
 "content_calendar": {
  "name": "Content Calendar",
  "pence": null,
  "spend": "business",
  "url": "https://tmke.co.uk/account/studio",
  "cta": "Open the Content Calendar",
  "img": "calendar",
  "note": "Included for members whose brand has it. Check their access."
 },
 "content_calendar_plus": {
  "name": "Content Calendar Plus",
  "pence": 1200,
  "unit": "month",
  "spend": "business",
  "url": "https://tmke.co.uk/account/settings?tab=plan",
  "cta": "Explore Content Calendar Plus",
  "img": "plus",
  "covers": [
   "content_calendar"
  ],
  "includes": [
   "Everything in your existing Content Calendar",
   "Direct scheduling and publishing to Instagram and Facebook",
   "Your own personalised Content Calendar",
   "Full library of previously released content",
   "Additional training and social media strategy courses"
  ],
  "note": "Exclusive introductory offer"
 },
 "done_for_you": {
  "name": "Done For You",
  "pence": 7900,
  "unit": "month",
  "spend": "business",
  "url": "https://tmke.co.uk/waitlist/done-for-you",
  "ownUrl": "https://tmke.co.uk/account/done-for-you",
  "ownCta": "Open Done For You",
  "cta": "Join the waitlist",
  "img": "dfy",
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
  "spend": "business",
  "url": "https://tmke.co.uk/edit/the-property-pack",
  "ownUrl": "https://tmke.co.uk/account/studio",
  "ownCta": "Open my packs",
  "cta": "See The Property Pack",
  "img": "pack"
 },
 "property_campaign": {
  "name": "Property Marketing Campaigns",
  "pence": 17500,
  "from": true,
  "unit": "listing",
  "spend": "property",
  "url": "https://tmke.co.uk/account/social",
  "cta": "Explore property campaigns",
  "img": "campaign",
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
  "spend": "property",
  "url": "https://tmke.co.uk/videography",
  "cta": "Explore property shoots",
  "img": "video"
 },
 "shot_and_scheduled": {
  "name": "Shot and Scheduled",
  "pence": 52500,
  "from": true,
  "unit": "month",
  "spend": "business",
  "url": "https://tmke.co.uk/account/social",
  "ownUrl": "https://tmke.co.uk/account/social",
  "ownCta": "Open my social media",
  "cta": "Explore Shot and Scheduled",
  "img": "shot",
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
  "url": "https://tmke.co.uk/account/social",
  "ownUrl": "https://tmke.co.uk/account/social",
  "ownCta": "Open my social media",
  "cta": "Explore Social Media Marketing",
  "img": "smm",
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

;
/* Every sum in the strategy is done here, never by the AI. Also checks the data that comes back before anything is shown. */
(function(){
  var C={};
  C.money=function(n){ return '£'+Math.round(n).toLocaleString('en-GB'); };
  C.pence=function(p){ return '£'+(p/100).toLocaleString('en-GB',p%100?{minimumFractionDigits:2}:{}); };
  C.change=function(a,b){ return a>0?Math.round((b-a)/a*100):null; };
  /* sales: from a fee target back to the valuations it needs. Rates are planning assumptions, never a result. */
  C.funnel=function(o){ var comp=Math.ceil(o.fee/o.avg), ins=Math.ceil(comp/(o.comp/100)-1e-9), val=Math.ceil(ins/(o.conv/100)-1e-9); return {valuations:val,instructions:ins,completions:comp,fee:o.fee}; };
  /* what a service costs over the year: monthly ones for the months left, one-offs once, per-listing ones never added up */
  C.yearCost=function(s,months){ return s.pence==null?0:s.unit==='month'?s.pence*(months||12):s.unit==='one-off'?s.pence:0; };
  C.recCost=function(doc,cat,group){ var t=0; (doc.recs.groups||[]).forEach(function(g){ if(g.k===group) g.items.forEach(function(x){ var s=cat[x.key]; if(s&&s.spend==='business'&&!s.member) t+=C.yearCost(s); }); }); return t; };

  /* the returned strategy has to pass this before it is saved. Returns a list of problems; empty means fine. */
  C.check=function(doc,steps,cat,answers){ var out=[], bad=function(m){out.push(m)}; answers=answers||{};
    function txt(v,w){ if(!v||!String(v).trim()) bad(w+' is empty'); if(/<[a-z]/i.test(String(v))) bad(w+' contains code'); }
    if(!doc||!doc.summary||!doc.sections){ return ['The strategy is incomplete']; }
    (doc.summary.text||[]).length?doc.summary.text.forEach(function(t){txt(t,'Executive Summary')}):bad('Executive Summary is empty');
    steps.forEach(function(s){ var x=doc.sections[s.n]; if(!x||!(x.text||[]).length) bad('Section '+s.n+' is missing'); else x.text.forEach(function(t){txt(t,'Section '+s.n)}); });
    var seen={}, have=answers.entitlements||[];
    ((doc.recs||{}).groups||[]).forEach(function(g){ g.items.forEach(function(x){ var s=cat[x.key];
      if(!s) return bad('"'+x.key+'" is not a service we offer');
      if(seen[x.key]) bad(s.name+' is recommended twice'); seen[x.key]=g.k;
      if(g.k==='add'&&!s.member&&have.indexOf(x.key)>-1) bad('They already have '+s.name);
      txt(x.d,s.name); if(x.price||x.cost) bad('Prices come from the catalogue, not the AI ('+s.name+')'); }); });
    for(var k in seen) if(seen[k]==='add') (cat[k].covers||[]).forEach(function(c){ if(seen[c]==='add') bad(cat[k].name+' already includes '+cat[c].name); });
    if(answers.budget!=null&&doc.recs){ var t=C.recCost(doc,cat,'add')/100; if(t>answers.budget) bad('The recommended support costs '+C.money(t)+', more than the '+C.money(answers.budget)+' budget'); }
    var b=doc.sections['12']&&doc.sections['12'].budget; if(b){ var sum=b.rows.reduce(function(a,r){return a+r[1]},0); if(sum!==100) bad('The budget adds up to '+sum+'%'); if(answers.budget!=null&&b.total!==answers.budget) bad('The budget was changed'); }
    var f=doc.sections['03']&&doc.sections['03'].funnel; if(f&&f.calc){ var r=C.funnel(f.calc), v=f.steps.map(function(s){return s.n}); if(v[0]!==r.valuations||v[1]!==r.instructions||v[2]!==r.completions) bad('The business figures in Section 03 don\u2019t add up'); }
    (doc.consider||[]).forEach(function(k){ txt(k.d,'A consideration'); txt(k.do,'What to do about "'+k.t+'"'); });
    return out; };
  window.StrategyCalc=C;
})();

;
/* What the AI is given, and the parts of the finished strategy it never writes.
   strategyFacts(A, S, o) turns the worksheet answers into:
     who    sales or lettings, new or established
     qa     every question with its answer, by section
     sums   every sum already done, in words (the only figures the AI may quote besides the agent's own)
     parts  the figures, funnel, budget and review dates, ready for strategy-doc.js
     issues anything the figures themselves show up
   No page needed, so the test profiles can be run through it too. A = answers, S = GUIDE.sections, o = {day: "First Monday", themes: [...]}. */
(function(root){
  var C=root.StrategyCalc;
  function num(v){ var x=parseFloat(String(v==null?'':v).replace(/[^0-9.]/g,'')); return isNaN(x)?NaN:x; }
  function has(v){ return v!=null&&String(v).trim()!==''; }
  function t(v){ return String(v==null?'':v).replace(/\s+/g,' ').trim(); }
  function pct(a,b){ return Math.round(a/b*100); }
  var DUE=[['dq1','2027-03-31','Q1 strategy review'],['dq2','2027-06-30','Q2 strategy review'],['dq3','2027-09-30','Q3 strategy review'],['dyear','2027-12-31','Annual strategy review']];
  var ROLE={now:'existing',later:'future',both:'both'}, ROLE_T={now:'captures existing demand',later:'builds future demand',both:'captures existing demand and builds future demand'};
  root.strategyFacts=function(A,S,o){ o=o||{};
    var by={}; S.forEach(function(s){by[s.n]=s}); var isNew=A['01.mode']==='new', lets=A['03.mode']==='lettings', qa=[], sums=[], parts={sections:{}}, m=C.money;
    function sec(n){ var x=qa.filter(function(q){return q.n===n})[0]; if(!x){ x={n:n,title:by[n].title,items:[]}; qa.push(x); } return x.items; }
    function put(n,q,a){ if(has(a)) sec(n).push([t(q),t(a)]); }
    S.forEach(function(s){ sec(s.n); });

    // 01: where they are now
    var s1=by['01'], labs=isNew?s1.newFigures:s1.figures, pre=isNew?'01.fn.':'01.fo.', F=labs.map(function(l,j){ var v=A[pre+j]; if(has(v)) put('01',l+(isNew?' (so far)':' (2026)'),v); return num(v); });
    (isNew?s1.newQuestions:s1.questions).forEach(function(q,j){ put('01',q,A[(isNew?'01.u':'01.o')+j]); });
    var val=F[0], ins=F[1], comp=isNew?F[2]:F[3], fee=isNew?F[3]:F[4], inc=isNew?NaN:F[5], fig=[], W=lets?['landlord valuations attended','instructions won','lets completed']:['valuations attended','instructions won','sales completed'];
    if(val>=0) fig.push([String(val),W[0]]); if(ins>=0) fig.push([String(ins),W[1]]); if(comp>=0) fig.push([String(comp),W[2]]);
    if(inc>0) fig.push([m(inc),'gross fee income']); if(fee>0) fig.push([m(fee),isNew?'average agreed fee':'average fee']);
    if(isNew&&F[4]>0) fig.push([m(F[4]),'current pipeline']); if(isNew&&F[5]>0) fig.push([m(F[5]),'forecast average fee','plan']);
    if(!(inc>0)&&!isNew&&comp>0&&fee>0){ inc=comp*fee; fig.push([m(inc),'gross fee income','calc']); }
    var conv0=val>0&&ins>=0?pct(ins,val):NaN;
    if(conv0>=0&&val>=10){ fig.push([conv0+'%','valuations to instructions','calc']); sums.push((isNew?'So far ':'Last year ')+conv0+'% of attended valuations became instructions ('+ins+' of '+val+').'); }
    else if(conv0>=0) sums.push(ins+' of the '+val+' valuations attended '+(isNew?'so far ':'')+'became instructions. That is too few to rely on as a rate.');
    if(!isNew&&F[2]>0&&isNaN(conv0)){ conv0=F[2]; fig.push([F[2]+'%','valuations to instructions']); }
    var cr0=ins>0&&comp>=0?pct(comp,ins):NaN; if(cr0>=0&&ins>=10){ fig.push([cr0+'%','completions against instructions','calc']); sums.push(comp+' completions against '+ins+' instructions is '+cr0+'%. These are totals for the year and are not necessarily the same transactions, so it is a planning ratio and not a confirmed conversion rate.'); }
    if(fig.length) parts.sections['01']={figures:fig};

    // 02, 04 to 07, 11: questions as written
    ['02','04','05','06','07','11'].forEach(function(n){ by[n].questions.forEach(function(q,j){ put(n,q,A[n+'.q'+j]); }); });

    // 03: ambition, calculator and objectives
    var s3=by['03'], ck=lets?'03.l.':'03.c.', keys=lets?['cur','tgt','lost','conv','ref']:['fee','avg','comp','conv','ref'], cl=lets?s3.calcLet:s3.calcSales, qs=lets?s3.letQuestions:s3.questions, q3=lets?'03.lq':'03.q', ob=lets?'03.lob.':'03.ob.', N={};
    keys.forEach(function(k,j){ put('03',cl[j],A[ck+k]); N[k]=num(A[ck+k]); });
    qs.forEach(function(q,j){ if(j!==2) put('03',q,A[q3+j]); });
    var objs=[]; for(var r=0;r<5;r++){ var v=[0,1,2,3].map(function(j){return t(A[ob+r+'.'+j])}); if(v[0]) objs.push({name:v[0],now:v[1],target:v[2],by:v[3],k:'13.'+(lets?'l':'s')+r+'.'}); }
    objs.forEach(function(x,i){ sec('03').push(['Marketing objective '+(i+1),x.name+'. Starting point: '+(x.now||'not given')+'. Target: '+(x.target||'not given')+'. Deadline: '+(x.by||'not given')+'.']);
      var a=num(x.now), b=num(x.target), c=C.change(a,b); if(c!=null&&!isNaN(c)&&!(isNew&&a<10)) sums.push('"'+x.name+'" goes from '+a+' to '+b+', a change of '+(c>0?'+':'')+c+'% ('+(Math.round(b/a*10)/10)+' times the starting point).'); });
    var stats=[];
    if(!lets&&N.fee>0){ stats.push([m(N.fee),'gross fee income']); if(inc>0){ var g=C.change(inc,N.fee); sums.push('The fee income target of '+m(N.fee)+' is '+(g>=0?g+'% more':Math.abs(g)+'% less')+' than '+m(inc)+' last year.'); }
      if(N.avg>0){ var cN=Math.ceil(N.fee/N.avg-1e-9); stats.push([String(cN),'completions']); sums.push('At an average fee of '+m(N.avg)+', '+m(N.fee)+' needs '+cN+' completions.');
        if(N.comp>0&&N.conv>0){ var f=C.funnel({fee:N.fee,avg:N.avg,comp:N.comp,conv:N.conv}); stats.push([String(f.instructions),'instructions'],[String(f.valuations),'attended valuations']);
          sums.push('At the rates they have assumed ('+N.conv+'% of valuations becoming instructions, and completions at '+N.comp+'% of instructions), that is '+f.instructions+' instructions and '+f.valuations+' attended valuations in 2027.');
          if(N.ref>=0){ var mk=Math.max(0,f.valuations-N.ref); sums.push('They expect '+N.ref+' valuations from existing contacts and referrals, so marketing has to bring in the other '+mk+', about '+Math.ceil(mk/12)+' a month.'); }
          if(val>0&&!isNew) sums.push('Last year they attended '+val+' valuations, so '+f.valuations+' is '+(Math.round(f.valuations/val*10)/10)+' times as many ('+(C.change(val,f.valuations)>0?'+':'')+C.change(val,f.valuations)+'%).');
          if(ins>0&&!isNew) sums.push('Instructions go from '+ins+' to '+f.instructions+' ('+(C.change(ins,f.instructions)>0?'+':'')+C.change(ins,f.instructions)+'%).');
          parts.sections['03']={funnel:{calc:{fee:N.fee,avg:N.avg,conv:N.conv,comp:N.comp},steps:[{n:f.valuations,l:'attended valuations'},{n:f.instructions,l:'instructions'},{n:f.completions,l:'completions'}],
            rates:[[N.conv+'%','of valuations become instructions (planning assumption)'],[N.comp+'%','completions against instructions (planning assumption)'],[m(N.avg),'average fee for each completion']],result:[m(N.fee),'gross fee income target'],
            note:'These are planning estimates, based on the figures and rates I\u2019ve entered. They aren\u2019t a forecast, and the sales I complete in 2027 won\u2019t all come from instructions won in the same year.'}}; } }
      if(conv0>0&&N.conv>0&&val>=10&&N.conv!==conv0) sums.push('They assume '+N.conv+'% of valuations will become instructions. Last year it was '+conv0+'%.'); }
    if(lets&&N.tgt>0){ stats.push([String(N.tgt),'managed properties']); var lost=N.lost>0?N.lost:0;
      if(N.cur>=0){ var net=N.tgt-N.cur, nw=Math.max(0,net+lost); sums.push('The managed portfolio goes from '+N.cur+' to '+N.tgt+', net growth of '+net+(N.cur>0?' ('+C.change(N.cur,N.tgt)+'%)':'')+'. Allowing for '+lost+' properties lost, that needs '+nw+' new managed properties.'); stats.push([String(nw),'new managed properties']);
        if(N.conv>0&&nw>0){ var lv=Math.ceil(nw/(N.conv/100)-1e-9); stats.push([String(lv),'landlord valuations']); sums.push('At the '+N.conv+'% rate they have assumed, '+nw+' new properties needs '+lv+' landlord valuations.');
          if(N.ref>=0){ var ml=Math.max(0,lv-N.ref); sums.push('They expect '+N.ref+' of those from existing contacts and referrals, so marketing has to bring in the other '+ml+', about '+Math.ceil(ml/12)+' a month.'); }
          if(val>0&&!isNew) sums.push('Last year they attended '+val+' landlord valuations, so '+lv+' is '+(Math.round(lv/val*10)/10)+' times as many.');
          parts.sections['03']={funnel:{steps:[{n:lv,l:'landlord valuations'},{n:nw,l:'new managed properties'}],rates:[[N.conv+'%','of valuations become instructions (planning assumption)'],[String(lost),lost===1?'property I expect to lose during the year':'properties I expect to lose during the year']],result:[N.tgt+' managed properties','up from '+N.cur+' at the start of the year'],
            note:'These are planning estimates, based on the figures and rates I\u2019ve entered. They aren\u2019t a forecast.'}}; } } }
    if(stats.length) parts.stats=stats;

    // 08 priorities
    put('08',by['08'].questions[0],A['08.q0']); [1,2,3,4].forEach(function(i){ if(has(A['08.p'+i])) sec('08').push(['Strategic priority '+i,t(A['08.p'+i])+'. Business outcome it supports: '+(t(A['08.o'+i])||'not given')+'.']); });
    put('08','Continue',A['08.cont']); put('08','Invest more',A['08.more']); put('08','Stop or pause',A['08.stop']); put('08',by['08'].questions[3]||'Anything else',A['08.q3']);
    // 09 channels
    var ch=A['09.ch']||{}, names=Object.keys(ch); if(names.length) sec('09').push(['Channels chosen, and the job of each',names.map(function(k){return k+' ('+ROLE_T[ch[k]]+')'}).join('; ')]); by['09'].questions.forEach(function(q,j){ put('09',q,A['09.q'+j]); });
    // 10 content pillars
    (A['10.th']||[]).forEach(function(k){ sec('10').push(['Content pillar: '+k,'What it should achieve: '+(t(A['10.job.'+k])||'not given')]); }); by['10'].questions.forEach(function(q,j){ put('10',q,A['10.q'+j]); });
    // 12 money and time
    var tot=num(A['12.c.total']), hrs=num(A['12.c.hours']), rows=(A['12.rows']||[]).filter(function(w){return w.p>0&&t(w.c)}), sp=rows.reduce(function(a,w){return a+w.p},0);
    put('12','Annual marketing budget (£)',A['12.c.total']); put('12','Hours a week for marketing',A['12.c.hours']); rows.forEach(function(w){ sec('12').push(['Budget share: '+t(w.c),w.p+'%'+(tot>0?' ('+m(tot*w.p/100)+')':'')]); }); by['12'].questions.forEach(function(q,j){ put('12',q,A['12.q'+j]); });
    if(tot>0){ sums.push('The budget of '+m(tot)+' a year is '+m(tot/12)+' a month, about '+m(tot/52)+' a week.'+(!lets&&N.fee>0?' It is '+(Math.round(tot/N.fee*1000)/10)+'% of the fee income target.':'')); rows.forEach(function(w){ sums.push(t(w.c)+' is '+w.p+'% of the budget: '+m(tot*w.p/100)+' a year, '+m(tot*w.p/1200)+' a month.'); });
      if(rows.length&&sp===100) parts.sections['12']={budget:{total:tot,hours:hrs>0?hrs:0,rows:rows.map(function(w){return [t(w.c),w.p]})}}; }
    else if(tot===0) sums.push('They have said they will not be spending money on marketing in 2027.');
    if(hrs>0) sums.push(hrs+(hrs===1?' hour':' hours')+' a week is about '+Math.round(hrs*52/12)+' hours a month'+(names.length?', spread across '+names.length+' channels':'')+'.');
    // 13 measures
    objs.forEach(function(x,i){ var g=function(k){return t(A[x.k+k])}; sec('13').push(['Measuring objective '+(i+1)+' ('+x.name+')','How: '+(g('how')||'not given')+'. Where: '+(g('src')||'not given')+'. Who records it: '+(g('who')||'not given')+'. Reviewed: '+(g('often')||'not given')+'.']); }); by['13'].questions.forEach(function(q,j){ put('13',q,A['13.q'+j]); });
    // 14 reviews
    var day=t(o.day), tl=[]; if(day){ tl.push(['Every month','Performance review: '+day.charAt(0).toLowerCase()+day.slice(1)]); sec('14').push(['Monthly performance review',day]); }
    DUE.forEach(function(q){ var v=A['14.'+q[0]]; if(v==null) v=q[1]; if(!v) return; var d=new Date(v+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}); tl.push([d,q[2]]); sec('14').push([q[2],d]); });
    by['14'].questions.forEach(function(q,j){ put('14',q,A['14.q'+j]); }); if(tl.length) parts.sections['14']={timeline:tl};

    return { who:{path:lets?'lettings':'sales',stage:isNew?'new':'established'}, qa:qa, sums:sums, parts:parts, channels:names.map(function(k){return [k,ROLE[ch[k]]]}), objectives:objs.map(function(x){return {name:x.name,now:x.now,target:x.target,by:x.by}}), budget:isNaN(tot)?null:tot, hours:isNaN(hrs)?null:hrs };
  };

  /* Claude's words (the shape set in worker/src/strategy.js) and our figures, put together into what strategy-doc.js draws.
     Figures, dates, targets and channel types always come from the agent's answers, whatever Claude sent. */
  var TITLES={have:'Already working for you',add:'Recommended additional support',later:'Consider as your business develops'};
  function tidy(v){ return typeof v==='string'?v.replace(/\s*\u2014\s*/g,', ').trim():Array.isArray(v)?v.map(tidy):v&&typeof v==='object'?Object.keys(v).reduce(function(a,k){a[k]=tidy(v[k]);return a},{}):v; }
  root.strategyBuild=function(raw,f,who){ raw=tidy(raw); who=who||{}; var X={}, P=f.parts.sections, O=f.objectives;
    function ob(n){ return O[n-1]; } function nn(v){ return v||'To establish'; }
    function S2(n,o){ X[n]=Object.assign({},P[n]||{},o); Object.keys(X[n]).forEach(function(k){ var v=X[n][k]; if(v==null||v===''||(Array.isArray(v)&&!v.length)) delete X[n][k]; }); }
    function lists(a){ return a.filter(function(x){return x[1]&&x[1].length}); }
    S2('01',{text:raw.s01.text,lists:lists([['Foundations to build on',raw.s01.foundations],['Challenges to address',raw.s01.challenges]])});
    S2('02',{text:raw.s02.text,implies:raw.s02.implies.map(function(r){return [r.see,r.means]})});
    S2('03',{text:raw.s03.text,objectives:raw.s03.objectives.filter(function(r){return ob(r.number)}).map(function(r){var o=ob(r.number);return [r.name,nn(o.now),nn(o.target),o.by||'a date to be decided']})});
    S2('04',{text:raw.s04.text,places:raw.s04.places.map(function(r){return [r.name,r.label,r.reason]})});
    S2('05',{text:raw.s05.text,audiences:raw.s05.audiences.map(function(a){return {t:a.name,tag:a.label,rows:a.rows.map(function(r){return [r.label,r.text]})}})});
    S2('06',{statement:raw.s06.statement,text:raw.s06.text,evidence:raw.s06.evidence.map(function(r){return [r.claim,r.proof]})});
    S2('07',{text:raw.s07.text,messages:raw.s07.messages,voice:raw.s07.voice});
    S2('08',{text:raw.s08.text,priorities:raw.s08.priorities.map(function(r){return {t:r.title,d:r.why,out:r.outcome}}),columns:lists([['Continue',raw.s08.carry_on],['Invest more',raw.s08.invest_more],['Stop or pause',raw.s08.stop_or_pause]])});
    S2('09',{text:raw.s09.text,matrix:f.channels.map(function(c){ var r=raw.s09.matrix.filter(function(m){return m.channel.toLowerCase()===c[0].toLowerCase()})[0]; return r&&[c[0],r.reaches,r.does,c[1]]; }).filter(Boolean)});
    S2('10',{text:raw.s10.text,themes:raw.s10.themes.map(function(r){return {t:r.name,lead:r.lead,d:r.purpose,ex:r.examples}})});
    S2('11',{text:raw.s11.text,journey:raw.s11.journey.map(function(r){return r.focus?[r.stage,r.need,r.approach,1]:[r.stage,r.need,r.approach]})});
    S2('12',{text:raw.s12.text,lists:lists([['What I already have',raw.s12.have],['Where I need support',raw.s12.need]])});
    var named={}; raw.s03.objectives.forEach(function(r){named[r.number]=r.name});   // the row is named after its objective, so the figures always belong to it
    S2('13',{text:raw.s13.text,score:raw.s13.score.filter(function(r){return ob(r.number)}).map(function(r){var o=ob(r.number);return [named[r.number]||o.name,nn(o.now),nn(o.target),r.where,r.review]}),after:raw.s13.after});
    S2('14',{text:raw.s14.text,lists:lists([['What would prompt a change',raw.s14.prompts],['What I\u2019ll write down when I make one',raw.s14.record]])});
    var doc={name:who.name||'',agency:who.agency||'',period:'January to December 2027',date:who.date||new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),
      summary:{text:raw.summary.text,focus:raw.summary.focus},sections:X,
      recs:{text:[raw.recs.text],from:raw.recs.from,groups:['have','add','later'].map(function(g){return {k:g,t:TITLES[g],items:raw.recs.items.filter(function(i){return i.group===g}).map(function(i){return {key:i.key,d:i.why,s:i.supports,b:i.budget,o:(who.own||{})[i.key]||''}})}}).filter(function(g){return g.items.length})},
      consider:raw.consider.map(function(c){return {t:c.title,d:c.noticed,do:c.action,n:c.section}})};
    if(f.parts.stats) doc.summary.stats=f.parts.stats;
    return doc; };

  /* every figure Claude wrote has to be one it was given. Small plain numbers ("three villages", "2 posts") are left alone. */
  var FIG=/£?\d[\d,]*(?:\.\d+)?\s?(?:%|k\b|million\b|m\b)?/gi;
  function figs(s){ return (String(s).match(FIG)||[]).map(function(x){ var n=parseFloat(x.replace(/[^\d.]/g,'')); if(/k$/i.test(x)) n*=1e3; if(/(m|million)$/i.test(x)) n*=1e6; return {s:x.trim(),n:n,unit:/[£%]/.test(x)}; }); }
  root.strategyFigures=function(raw,f,checks){ var ok={}, out=[], seen={};
    if(/million/i.test(JSON.stringify(f.qa))) ok[1e6]=1;
    figs(JSON.stringify([f.qa,f.sums,f.parts,checks||[]])).forEach(function(x){ok[x.n]=1; ok[x.n*1e3]=1; /* 350-600k */ });
    (function walk(v,w){ if(typeof v==='string') figs(v).forEach(function(x){ if(ok[x.n]||(!x.unit&&(x.n<=12||(x.n>=2024&&x.n<=2028)))||seen[x.s]) return; seen[x.s]=1; out.push('"'+x.s+'" ('+w+') isn\u2019t a figure they gave or one that was worked out for them'); });
      else if(v&&typeof v==='object') Object.keys(v).forEach(function(k){ walk(v[k],w||({consider:'considerations',recs:'recommendations',summary:'Executive Summary'}[k])||'section '+k.slice(1)); }); })(raw,'');
    return out; };
  /* and it has to have covered what they chose: each objective and channel, once */
  root.strategyCover=function(raw,f){ var out=[];
    f.objectives.forEach(function(o,i){ if(!raw.s03.objectives.some(function(r){return r.number===i+1})) out.push('Marketing objective '+(i+1)+' is missing from section 03'); });
    f.channels.forEach(function(c){ if(!raw.s09.matrix.some(function(r){return r.channel.toLowerCase()===c[0].toLowerCase()})) out.push('The channel "'+c[0]+'" is missing from section 09, or its name was changed'); });
    raw.s09.matrix.forEach(function(r){ if(!f.channels.some(function(c){return c[0].toLowerCase()===r.channel.toLowerCase()})) out.push('"'+r.channel+'" in section 09 isn\u2019t a channel they chose'); });
    if(/\u2014/.test(JSON.stringify(raw))) out.push('It uses em dashes'); if(/!/.test(JSON.stringify(raw))) out.push('It uses exclamation marks');
    return out; };
})(typeof window==='undefined'?globalThis:window);

;
const EDITS = {"sections.0.body":"Review your business figures alongside your marketing results, focusing on valuations, instructions won and fee income. Look at where your business actually came from, not just where your enquiries came from. An activity that generates 30 enquiries but no instructions may be less valuable than one that generates three genuine opportunities.","sections.0.lead":"Before you decide what your marketing needs to achieve in 2027, take an honest look at your business today.","sections.1.body":"Research your local market, looking at property types, typical price ranges, sales activity and emerging trends. Identify where you're already winning instructions and where there's enough opportunity to justify further investment.","sections.2.lead":"Marketing should support what you're trying to achieve in your business. Start with the commercial outcome, then work backwards to establish the contribution marketing needs to make.","sections.3.lead":"The area you're willing to work in isn't necessarily the area you should actively market to. Concentrating your efforts can help you build recognition more effectively than spreading your resources too thinly."};
for (const k in EDITS) { const ps = k.split("."); let o = window.GUIDE; for (let i = 0; i < ps.length - 1 && o; i++) o = o[ps[i]]; if (o) o[ps[ps.length - 1]] = EDITS[k]; }
export const SECTIONS = window.GUIDE.sections;
export const SERVICES = window.SERVICE_CATALOGUE;
export const { StrategyCalc, strategyFacts, strategyBuild, strategyFigures, strategyCover } = window;
