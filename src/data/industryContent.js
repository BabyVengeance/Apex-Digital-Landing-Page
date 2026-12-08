// Who-we-help pages. Each has its own leaks, rules and FAQs, so no page is a copy of another with the noun swapped.
// Real client work shows where it exists; pages without it use `firstBuild` instead of an empty work section.
export const industryContent = {
  'medical-practices': {
    wireframe: 'clinic',
    h1: 'Growth partner for medical and aesthetic practices',
    metaTitle: 'Websites and marketing for medical practices in Durban | Apex Digital SA',
    metaDescription:
      'Apex Digital SA builds and runs websites, Google profiles, booking paths and reviews for medical and aesthetic practices in Durban and across South Africa, within POPIA and HPCSA rules.',
    lede:
      'Apex Digital SA helps Durban medical and aesthetic practices turn people researching a procedure into booked consultations. We have built websites for a plastic surgeon in Umhlanga and a four-branch aesthetic clinic, with clear treatment pages, simple booking paths and patient forms that respect POPIA.',
    where: [
      ['Patients research for weeks before they call', 'Someone considering a procedure reads every page they can find. If yours is thin, out of date or hard to read on a phone, they keep reading someone else\'s.'],
      ['Booking only works during reception hours', 'Enquiries that come in after hours wait until morning. A clear online booking or enquiry path, answered quickly, keeps them with you.'],
      ['Health information is special personal information', 'POPIA treats health details with extra care. Forms that ask for too much, or send it somewhere unsafe, put the practice at risk.'],
      ['Advertising rules limit what you can say', 'The HPCSA\'s ethical rules restrict how practitioners advertise. Copy has to stay factual, which is harder to write well than hype.'],
    ],
    approach: [
      ['Procedure pages that answer real questions', 'One page per treatment, written in plain language: what it involves, recovery, who it suits and how to book a consultation.', 'website-design'],
      ['A booking path from any page', 'A consultation enquiry form or an integration with your booking system, so a patient can act the moment they are ready.', 'ai-automation'],
      ['Found by patients nearby', 'A complete Google Business Profile, medical structured data and local pages, so the practice shows up when people search by area.', 'seo'],
      ['Reviews asked for the right way', 'A simple, rule-abiding way to ask every patient for a Google review, with replies that never disclose anything about their care.', 'reviews-and-reputation'],
    ],
    compliance:
      'We keep patient forms to the minimum, explain why each detail is asked for, and point to a privacy notice at the point of collection. Wording stays factual and within the HPCSA\'s ethical rules on advertising. We are not your legal adviser, so we flag anything that needs your own professional sign-off.',
    faqs: [
      { q: 'Can a medical practice ask patients for Google reviews?', a: 'Yes, as long as you ask every patient the same way, never offer anything in return and never filter out unhappy patients before they reach Google. Replies must never confirm that the reviewer is a patient or mention their treatment.' },
      { q: 'Can patients book through the website?', a: 'Yes. We can add a consultation enquiry form, or connect your existing booking system so patients choose a time themselves. New You Medical\'s website, for example, links straight into its booking system across four branches.' },
      { q: 'Is it safe to collect health information through a website form?', a: 'Only collect what you need to book the consultation. Detailed medical history belongs in your clinical system, not a website form. We build forms with a consent checkbox, a link to your privacy notice and secure delivery to the practice.' },
    ],
  },
  'ecommerce-brands': {
    wireframe: 'store',
    h1: 'Growth partner for e-commerce and product brands',
    metaTitle: 'Shopify stores and marketing for South African product brands | Apex Digital SA',
    metaDescription:
      'Apex Digital SA builds Shopify stores, product customisers and shipping integrations for South African product brands, then runs their marketing, search and automation every month.',
    lede:
      'Apex Digital SA helps South African product brands sell more online without adding staff. We have built a custom wallet designer for a leather goods brand, an international store with automated shipping for a cosmetics brand, and a Shopify store for an LPG supplier. We then keep the store, search and social media running.',
    where: [
      ['Visitors leave before they understand the product', 'Slow pages, unclear photos or missing sizes and delivery times send people back to the search results.'],
      ['Checkout has too many surprises', 'Delivery costs that appear at the last step, or a confusing returns policy, are where most carts are abandoned.'],
      ['Overseas orders run on manual admin', 'Selling outside South Africa is easy to switch on and hard to fulfil, unless shipping and customs are automated.'],
      ['Social media and the store do not talk to each other', 'Posts get likes but do not lead to a product page, so the effort never shows up in sales.'],
    ],
    approach: [
      ['A store that sells on a phone', 'Shopify stores built for speed, with product pages that answer size, delivery and returns questions before they are asked.', 'website-design'],
      ['Custom tools when the product needs them', 'Product customisers, quote builders or bundles, built when a customer has to see their own version before they buy.', 'website-design'],
      ['Automated orders and follow-ups', 'Shipping integrations, abandoned-cart reminders and order updates that run without someone sitting at a laptop.', 'ai-automation'],
      ['Content that leads to products', 'Social media planned around what is in stock and linked straight to the right product page.', 'social-media-marketing'],
    ],
    compliance:
      'Online stores in South Africa must show the supplier\'s full details, prices including VAT, a chance to review the order before paying, and the cooling-off rights the Electronic Communications and Transactions Act gives buyers. Payments go through a hosted gateway, so card details never touch your website.',
    faqs: [
      { q: 'Do you build on Shopify?', a: 'Yes. Most of our store work is on Shopify because it handles payments, stock and security well and is easy for you to run day to day. We build custom features on top when your product needs them.' },
      { q: 'Can my store sell to customers outside South Africa?', a: 'Yes. For Colour Correct we set up a separate international .com store with a shipping integration, so overseas orders are labelled and tracked without manual work.' },
      { q: 'Can customers design or customise a product on my site?', a: 'Yes. For Ayesha M we built a wallet designer, first for a live expo in 48 hours, then inside the Shopify store so customers can design their own online.' },
    ],
  },
  'logistics-and-b2b': {
    wireframe: 'bridge',
    h1: 'Growth partner for logistics and B2B companies',
    metaTitle: 'Websites and lead generation for logistics and B2B companies | Apex Digital SA',
    metaDescription:
      'Apex Digital SA builds quote-ready websites, enquiry routing and search visibility for South African logistics, freight and B2B companies, then runs them every month.',
    lede:
      'Apex Digital SA helps South African logistics and B2B companies win more quote requests from buyers who research online first. We have built a freight website with a quote request flow and clear SADC routes for a cross-border transport company.',
    where: [
      ['Buyers cannot tell what you actually move', 'A procurement manager wants routes, load types and lead times. A homepage that that only says "your trusted transport partner" gives them nothing to shortlist.'],
      ['Quote requests land in a shared inbox', 'Nobody owns them, so a large job waits a day for a reply while the buyer asks two other suppliers.'],
      ['The website does not look the size of the company', 'B2B buyers judge capacity by what they see online. An old site makes a large operation look small.'],
      ['Nobody finds you by route or service', 'Search for a specific lane or service and your competitors appear, because their pages name it and yours do not.'],
    ],
    approach: [
      ['Routes, services and capacity, spelled out', 'Pages for each service and route a buyer searches for, with the details they need to put you on a shortlist.', 'website-design'],
      ['A quote form that asks the right questions', 'Origin, destination, load and timing captured up front, so you can price the job on the first reply.', 'website-design'],
      ['Enquiries routed and followed up', 'Each request goes to the right person, gets an immediate acknowledgement and a reminder if nobody has replied.', 'ai-automation'],
      ['Found for the work you want', 'Search and AI-search visibility built around your services, routes and the industries you serve.', 'seo'],
    ],
    compliance:
      'Quote forms collect business contact details, which POPIA still protects. We keep forms to what is needed to quote, add a privacy notice link and consent where required, and make sure every follow-up email includes a way to opt out.',
    faqs: [
      { q: 'Why does a B2B company need a growth partner?', a: 'Most B2B buyers now research suppliers online before they make contact. A growth partner makes sure your website, search presence and enquiry handling are good enough to make the shortlist, and keeps them that way every month.' },
      { q: 'Can the website send different enquiries to different people?', a: 'Yes. We route enquiries by service, region or load type, so each request reaches the right person or department straight away.' },
      { q: 'Do you write the technical content for logistics services?', a: 'We write it with you. You tell us your routes, fleet and services; we turn that into clear pages that buyers and search engines understand, and you approve every page before it goes live.' },
    ],
  },
  'non-profits': {
    wireframe: 'impact',
    h1: 'Growth partner for non-profits and NPOs',
    metaTitle: 'Websites and donor engagement for South African non-profits | Apex Digital SA',
    metaDescription:
      'Apex Digital SA builds websites with clear programme pages, galleries and donation paths for South African non-profits, then keeps them updated so donors can see the work.',
    lede:
      'Apex Digital SA helps South African non-profits show donors and volunteers the work they do and make giving simple. For Human Aid SA we completed a part-built website with project galleries, featured videos, programme pages and accessible donation paths.',
    where: [
      ['Donors cannot see the work', 'People give to what they can see. A site without recent projects, photos or videos asks for trust without earning it.'],
      ['Giving takes too many steps', 'A donor who has to hunt for banking details or a payment link often gives up before they finish.'],
      ['The site was started and never finished', 'Volunteer-built websites often stall halfway, leaving broken pages that make the organisation look inactive.'],
      ['Updates depend on one volunteer', 'When the one person who knows the website moves on, it stops being updated.'],
    ],
    approach: [
      ['Programme pages and galleries', 'Each project gets a page with photos, video and what it achieved, so donors see where their money goes.', 'website-design'],
      ['Simple, accessible donation paths', 'A clear way to give from every page, through a hosted payment gateway, that works with a screen reader and on a phone.', 'website-design'],
      ['Content that keeps supporters close', 'Regular updates on social media from the field, linked back to the projects on your website.', 'social-media-marketing'],
      ['Looked after every month', 'Hosting, security and updates handled by us, so the website no longer depends on one volunteer.', 'website-design'],
    ],
    compliance:
      'Donor details are personal information under POPIA. We keep donation forms short, use a hosted payment gateway so card details never touch the website, and make sure donors can opt out of newsletters. Any tax receipt wording should be confirmed with your own adviser.',
    faqs: [
      { q: 'Can you finish a website someone else started?', a: 'Yes. That is what we did for Human Aid SA: we took a part-built website and completed it with an interactive homepage, project galleries, featured videos and programme pages.' },
      { q: 'How do donations work on the website?', a: 'Donations go through a hosted payment gateway, so card details are handled by the payment provider and never stored on your website. We can also show bank details clearly for donors who prefer EFT.' },
      { q: 'Who updates the website after it is built?', a: 'We do, as part of the monthly Growth Engine. You send us new projects, photos and videos and we publish them, so the site stays current without relying on one volunteer.' },
    ],
  },
  automotive: {
    wireframe: 'scan',
    h1: 'Growth partner for automotive businesses',
    metaTitle: 'Websites and marketing for automotive businesses in Durban | Apex Digital SA',
    metaDescription:
      'Websites, Google profiles, ads and booking for South African workshops, panel beaters, dealers and vehicle customisers, built by Apex Digital SA so the work sells itself on a phone.',
    lede:
      'Apex Digital SA helps workshops, panel beaters, dealers and customisers win more jobs online. Car owners judge you on photos of your work, how fast you answer a quote request and what your Google reviews say. We build websites that show the work properly on a phone, as we did for vehicle styling business Boss Rides, and make booking or asking for a quote quick.',
    where: [
      ['The work is great but nobody can see it', 'Finished cars, repairs and builds live in someone\'s phone gallery. Without a proper gallery on your site and profile, buyers cannot tell you apart from the shop down the road.'],
      ['Quotes only happen over the phone', 'A driver after a quote at 8pm cannot get one. If there is no simple way to send photos and details, they ask the next workshop that makes it easy.'],
      ['Weak on Google Maps', '"Panel beater near me" and "car service" are Map Pack searches. An incomplete profile with few reviews hands those calls to competitors.'],
      ['No way to book a service slot', 'Every booking still means a phone call during working hours, so busy customers put it off or go elsewhere.'],
    ],
    approach: [
      ['A site built around your best work', 'Before-and-after galleries, services by vehicle type, and pages that load fast on mobile data, so a buyer sees what you can do in seconds.', 'website-design'],
      ['Quote requests with photos', 'A short form or WhatsApp flow where customers send their car, the work needed and photos, delivered straight to you.', 'ai-automation'],
      ['Found on Maps for the jobs you want', 'A complete Google profile with the right categories, regular photos of finished work and a steady flow of reviews.', 'seo'],
      ['Reels of the builds people stop for', 'Short video of transformations, repairs and handovers, made for Instagram, TikTok and Facebook and used in your ads.', 'content-creation'],
    ],
    compliance:
      'The Consumer Protection Act gives car owners the right to a clear quote before work starts and to accurate descriptions of what they buy, so prices, vehicle details and service promises on your site have to match what you actually do. We keep claims factual, show real work only, and add a privacy notice to every form that collects a customer\'s vehicle or contact details.',
    faqs: [
      { q: 'Can customers get a quote online?', a: 'Yes. We set up a short quote request where customers describe the job and attach photos. It reaches you on email or WhatsApp, so you can reply with a price or a question without a phone call.' },
      { q: 'We already post on Instagram. Do we still need a website?', a: 'Yes. Instagram shows your work to followers; Google sends you people searching for a workshop right now. A website and Google profile catch those searches and give buyers somewhere to compare your services, hours and reviews.' },
      { q: 'Do you work with dealerships as well as workshops?', a: 'Yes. Dealers need stock that is easy to browse and enquiries answered fast; workshops need quotes and bookings. The audit shows which matters most for your business.' },
    ],
  },
  'law-firms': {
    wireframe: 'lattice',
    h1: 'Growth partner for attorneys and law firms',
    metaTitle: 'Websites and marketing for law firms in Durban | Apex Digital SA',
    metaDescription:
      'Practice-area pages, fast first replies and POPIA-safe intake for South African attorneys, written by Apex Digital SA within the Legal Practice Council\'s marketing rules.',
    lede:
      'Apex Digital SA helps attorneys and law firms turn people searching for legal help into consultations. Someone facing a divorce, a dismissal or a property transfer searches, reads and calls the first firm that answers clearly. We build practice-area pages in plain language, intake that reaches the right attorney quickly, and keep everything factual within the Legal Practice Council\'s rules.',
    where: [
      ['Practice areas hidden on one page', 'A single "Our services" list cannot rank for "divorce attorney Durban" or "unfair dismissal lawyer". Each matter type needs its own clear page.'],
      ['The first reply comes too late', 'People with urgent legal problems contact several firms. The one that acknowledges them first, and explains the next step, usually gets the consultation.'],
      ['Websites written for lawyers, not clients', 'Dense legal language makes a worried client feel lost. Plain explanations of the process, timelines and what to bring build trust before the first meeting.'],
      ['Intake forms that ask for too much', 'Collecting case details through an open web form creates POPIA and confidentiality risk, and still does not let you check for conflicts.'],
    ],
    approach: [
      ['One page per practice area', 'Plain-language pages for each type of matter: what the process involves, how long it usually takes, and how to book a consultation.', 'website-design'],
      ['Found when people search for legal help', 'Practice-area search work, a complete Google profile and structured data, so the firm appears for the matters it wants.', 'seo'],
      ['Every enquiry acknowledged at once', 'An instant, factual acknowledgement on the website and WhatsApp, with the enquiry routed to the right attorney by matter type.', 'ai-automation'],
      ['A brand that looks as established as the firm', 'A consistent, professional identity across the website, letterheads, email signatures and profiles.', 'brand-identity'],
    ],
    compliance:
      'The Legal Practice Council\'s Code of Conduct lets attorneys market their practice, within limits: no misleading or comparative claims, no touting for work, and nothing that brings the profession into disrepute. We write factual copy, avoid promises about outcomes, and your firm signs off every page. Intake forms ask only for what is needed to arrange a consultation and run a conflict check, with a privacy notice at the point of collection.',
    faqs: [
      { q: 'Who writes the legal content?', a: 'We write plain-language drafts of each practice-area page from a short briefing with your attorneys. Your firm checks the legal accuracy and signs off before anything goes live.' },
      { q: 'Can the intake form help with conflict checks?', a: 'Yes. The form can ask for the names of the other parties alongside the client\'s details, so you can run a conflict check before replying, without collecting the facts of the matter.' },
      { q: 'Can a law firm use a chat assistant?', a: 'Yes, if it is set up carefully. It acknowledges enquiries, explains how consultations work and collects contact details. It never gives legal advice, and it says clearly that it is an assistant.' },
    ],
    firstBuild: [
      ['Practice-area pages', 'One clear page for each type of matter you want more of, written for clients and checked by your attorneys.'],
      ['An intake path that respects confidentiality', 'A short consultation request with a conflict-check field, a privacy notice and delivery to the right person.'],
      ['A Google profile that matches the firm', 'Correct categories, practice areas, hours and photos, so the firm shows up for local legal searches.'],
    ],
  },
  'professional-services': {
    wireframe: 'nodes',
    h1: 'Growth partner for accountants, financial advisers and professional services',
    metaTitle: 'Marketing for accountants and professional services | Apex Digital SA',
    metaDescription:
      'Websites, LinkedIn, search and follow-up for South African accountants, financial advisers, consultants and other professional firms, from Apex Digital SA in Durban.',
    lede:
      'Apex Digital SA helps accountants, financial advisers, consultants and other professional firms win clients who are comparing several options. Buyers of professional services want to understand how you work, what it roughly involves and who they will deal with before they make contact. We build websites and LinkedIn presence that answer those questions plainly, and follow-up that keeps a warm enquiry from going cold.',
    where: [
      ['Every firm\'s website says the same thing', '"Professional, reliable, client-focused" tells a buyer nothing. Specific services, who they suit and how an engagement runs are what make someone get in touch.'],
      ['No answer to "how does it work?"', 'Prospects want to know the steps, what you need from them and when they will hear back. If the site does not say, they ask a competitor that does.'],
      ['Referrals check you online first', 'Even a warm referral searches your name. A dated website or an empty LinkedIn page can undo a good recommendation.'],
      ['Enquiries that need nurturing', 'Professional services are rarely bought on the first contact. Without follow-up, a good enquiry quietly goes elsewhere at tax season or year-end.'],
    ],
    approach: [
      ['Service pages that explain the engagement', 'A page per service with who it is for, how it works, what you need from the client and how to start.', 'website-design'],
      ['Visible where buyers research', 'Search work for your services and area, plus a LinkedIn company page and posts that show how you think.', 'social-media-marketing'],
      ['Follow-up that happens on time', 'Automatic acknowledgements, reminders before key deadlines and a simple pipeline, so enquiries become engagements.', 'ai-automation'],
      ['Reviews from real clients', 'A steady, rule-abiding way to ask satisfied clients for Google reviews, which matter even for referral-led firms.', 'reviews-and-reputation'],
    ],
    compliance:
      'Financial advisers\' marketing must identify the business as an authorised financial services provider and avoid misleading statements or guaranteed returns under the FAIS General Code of Conduct, and we include your FSP details wherever they are required. For every firm we keep claims factual, collect only the personal information needed to respond, and treat financial details as confidential from the first form.',
    faqs: [
      { q: 'Do you work with one-person practices?', a: 'Yes. Many accountants, advisers and consultants work alone or with a small team. The website and follow-up do the work of a receptionist and a marketing assistant, without the salary.' },
      { q: 'Should we publish our fees?', a: 'That is your call, and it depends on your market and any professional rules you follow. Even without prices, explaining what affects the cost and how you quote removes a common reason people hesitate.' },
      { q: 'Is LinkedIn worth it for a small firm?', a: 'Usually, yes. Decision-makers check LinkedIn before they meet you. A complete company page and occasional useful posts make the firm look active and established.' },
    ],
    firstBuild: [
      ['A page for each service', 'Who it suits, how an engagement runs and how to start, in plain language.'],
      ['Enquiry follow-up', 'An instant acknowledgement, a booking link and reminders, so warm enquiries do not go cold.'],
      ['A complete LinkedIn and Google presence', 'Profiles that match the website and give referrals somewhere credible to land.'],
    ],
  },
  'trades-and-home-services': {
    wireframe: 'pin',
    h1: 'Growth partner for trades and home services',
    metaTitle: 'Websites and marketing for trades and home services | Apex Digital SA',
    metaDescription:
      'More calls for plumbers, electricians, gas installers, solar, pest control and other trades: Google Maps, quick quotes and instant replies, from Apex Digital SA in Durban.',
    lede:
      'Apex Digital SA helps plumbers, electricians, gas installers, solar teams, pest controllers and other trades get more calls from the suburbs they serve. Homeowners search when something breaks, ring the first business on Google Maps that looks trustworthy, and move on if nobody answers. We build fast sites, Google profiles and instant replies for trades, as we did for LPG supplier and installer Jobe Gas.',
    where: [
      ['Missed calls while you are on a job', 'You cannot answer the phone with your hands in a geyser. Every unanswered call is a customer ringing the next name on the list.'],
      ['Invisible in the Map Pack', 'Most trade jobs start with "near me". Without a complete Google profile, service areas and recent reviews, you do not appear.'],
      ['No proof you are registered', 'Customers worry about cowboys. Registrations, certificates of compliance and real photos of your work reassure them before they call.'],
      ['Quotes take a site visit to start', 'Many customers just want a rough idea first. A quick way to send photos and details saves wasted trips for both of you.'],
    ],
    approach: [
      ['A fast site that makes calling easy', 'Click-to-call and WhatsApp on every page, your services and suburbs listed clearly, and pages that load on weak signal.', 'website-design'],
      ['Found in the suburbs you serve', 'A Google profile set up as a service-area business, with your areas, categories, photos and a steady flow of reviews.', 'seo'],
      ['Instant replies when you cannot answer', 'Missed-call texts and a WhatsApp assistant that takes the job details, so the customer waits for you instead of calling someone else.', 'ai-automation'],
      ['Ads for urgent jobs', 'Search ads for emergency and high-value work in your area, sent to a page with one clear way to call.', 'google-ads'],
    ],
    compliance:
      'Many trades are regulated: plumbers registered with PIRB, electricians who issue electrical certificates of compliance, and gas installers registered with SAQCC Gas. Where your registrations apply, we show them clearly and keep them current. Quotes and service promises follow the Consumer Protection Act, and job-request forms come with a privacy notice.',
    faqs: [
      { q: 'I am always on site. How do I keep up with enquiries?', a: 'That is what the automation is for. Customers get an instant reply that collects the address, the problem and photos, and you get one tidy message to answer when you put the tools down.' },
      { q: 'Should I list every suburb I work in?', a: 'List your real service areas in your Google profile and on your site. Separate suburb pages only help when each one has something genuine to say, such as jobs you have done there.' },
      { q: 'Do I need a website if I get work from word of mouth?', a: 'Referred customers still search your name before they call. A simple site with your registrations, reviews and photos turns that check into a booking.' },
    ],
  },
  property: {
    wireframe: 'browser',
    h1: 'Growth partner for property and real estate businesses',
    metaTitle: 'Websites and marketing for estate agents and property | Apex Digital SA',
    metaDescription:
      'Own-brand websites, fast lead replies and listing content for South African estate agents, brokers and property businesses, from Apex Digital SA in Durban.',
    lede:
      'Apex Digital SA helps estate agents, brokerages and property businesses win buyers, sellers and tenants directly instead of relying only on the portals. We build websites that present listings and mandates properly, reply to viewing requests at once and keep your brand in front of sellers. We built the brokerage website for KwaZulu-Natal luxury agency Blue Ocean Realty, with direct consultation and viewing enquiries.',
    where: [
      ['Leads belong to the portals', 'Listing portals bring enquiries, but the buyer remembers the portal, not your agency. Your own site and brand are what bring them back.'],
      ['Viewing requests wait too long', 'Buyers enquire on several properties at once. The agent who confirms a viewing first is usually the one who shows them a home.'],
      ['Sellers judge you on your marketing', 'Before choosing an agent, sellers look at how you present other listings. Poor photos and a weak site lose mandates.'],
      ['Listings that disappear when sold', 'Sold properties and past mandates are proof of your track record, but most agency sites delete them.'],
    ],
    approach: [
      ['A site that presents property properly', 'Listings and mandates with full photo galleries, clear details and a viewing request on every page, fast on a phone.', 'website-design'],
      ['Viewing requests answered at once', 'An instant reply that confirms the enquiry, asks the right questions and routes it to the listing agent.', 'ai-automation'],
      ['Listing reels and walkthroughs', 'Short video of properties and areas for Instagram, TikTok and Facebook, which also shows sellers how you would market their home.', 'content-creation'],
      ['Found for your areas', 'Search work for the suburbs and property types you specialise in, and a Google profile with a steady flow of reviews.', 'seo'],
    ],
    compliance:
      'Property practitioners need a valid Fidelity Fund Certificate from the Property Practitioners Regulatory Authority, and their marketing must not mislead buyers, sellers or tenants. We present listings accurately, show your agency\'s registration details where required, and handle buyer and tenant information under POPIA, with consent before anyone is added to a marketing list.',
    faqs: [
      { q: 'Can our website show listings from our existing system?', a: 'Often, yes, depending on what your listing system allows. Where a feed is not available, we set up a simple way for your team to publish listings themselves.' },
      { q: 'Do you make property videos?', a: 'Yes. Content creation covers listing reels and walkthroughs, edited for social media and your website. It is quoted separately because it depends on how many properties you list.' },
      { q: 'Do you work with commercial and industrial property?', a: 'Yes. Commercial buyers and tenants want floor areas, zoning, access and power details up front, so those pages are built around the specifications they compare.' },
    ],
  },
  'beauty-and-wellness': {
    wireframe: 'star',
    h1: 'Growth partner for beauty, wellness and salon businesses',
    metaTitle: 'Websites and marketing for salons, spas and wellness | Apex Digital SA',
    metaDescription:
      'Online booking, Instagram that leads to appointments and steady reviews for South African salons, spas, therapists and wellness practitioners, from Apex Digital SA.',
    lede:
      'Apex Digital SA helps salons, spas, therapists and wellness practitioners fill their books. Clients find you on Instagram and Google, then want to see prices or a booking link, not wait for a DM reply. We connect your social media to a site with clear treatments and online booking, and keep the reviews coming. We built the international website for hypnotherapy and RTT practice Althea Soul, with a discovery call booking path.',
    where: [
      ['Bookings stuck in DMs', 'A client asks about a slot on Instagram, waits for a reply, and books elsewhere. Every booking that needs a conversation is a booking at risk.'],
      ['Instagram but no website', 'Followers love the posts, but Google cannot find you and new clients cannot see your treatment list, hours or location in one place.'],
      ['Reviews nobody asks for', 'Happy clients leave without being asked. A thin rating makes new clients choose the salon with more recent reviews.'],
      ['Quiet days in the diary', 'Midweek gaps and no-shows cost money. Without reminders and simple offers to past clients, those slots stay empty.'],
    ],
    approach: [
      ['Treatments and booking in one place', 'A site with your treatments, durations and booking link, so a client can choose and book in under a minute.', 'website-design'],
      ['Social that leads to appointments', 'Posts and reels of your real work, with a clear booking link in every profile and caption.', 'social-media-marketing'],
      ['Reminders and rebooking', 'Automatic confirmations, reminders that cut no-shows, and rebooking messages to clients who are due.', 'ai-automation'],
      ['A review after every visit', 'A simple message with a direct link after each appointment, and a reply to every review.', 'reviews-and-reputation'],
    ],
    compliance:
      'Claims about results must be honest under the Consumer Protection Act and the advertising code, so we avoid promises of outcomes and use before-and-after images only with the client\'s written consent and without editing. If you collect health details before treatment, POPIA treats them as special personal information, so forms ask only for what you need and explain why.',
    faqs: [
      { q: 'Can clients book online?', a: 'Yes. We connect the booking system you already use, or help you choose one, and put the booking link on your website, Google profile and social media.' },
      { q: 'Do I need a website if I am busy on Instagram?', a: 'Instagram reaches people who already follow you. A website and Google profile reach people searching for a salon or therapist nearby right now, and they give everyone one place to see prices and book.' },
      { q: 'Do you work with solo therapists and practitioners?', a: 'Yes. Many of the businesses we help are run by one person. Booking, reminders and review requests run automatically, so you can stay with your clients.' },
    ],
  },
  'solo-businesses': {
    wireframe: 'peak',
    h1: 'Growth partner for solo operators and freelancers',
    metaTitle: 'Websites and marketing for solo businesses and freelancers | Apex Digital SA',
    metaDescription:
      'A website, Google profile and automatic replies that win clients while you work: Apex Digital SA helps South African consultants, coaches, freelancers and one-person businesses.',
    lede:
      'Apex Digital SA works with consultants, coaches, photographers, tutors, therapists, freelancers and other one-person businesses. When you are the whole business, every hour spent on marketing is an hour you cannot bill. We set up a website, Google profile and automatic replies that bring in and answer enquiries while you work, and look after them every month so you never have to.',
    where: [
      ['No time to market yourself', 'Client work always comes first, so the website stays half-finished and the social pages go quiet, until work dries up.'],
      ['Enquiries arrive while you are busy', 'You are with a client, on a shoot or teaching a lesson. By the time you reply, the person has booked someone else.'],
      ['Looking smaller than you are', 'A free email address, no website and a profile picture as a logo make it hard to charge what your work is worth.'],
      ['Everything depends on referrals', 'Word of mouth is great until it slows down. Without a way to be found, there is nothing to fall back on.'],
    ],
    approach: [
      ['A website that sells while you work', 'A short, clear site that says what you do, who it is for and how to book, on your own domain.', 'website-design'],
      ['Replies when you cannot answer', 'An assistant on your site and WhatsApp that answers common questions and books a call, so no enquiry waits.', 'ai-automation'],
      ['Found by people near you', 'A Google profile set up properly and a few reviews from happy clients, so you show up when people search.', 'seo'],
      ['A brand that looks established', 'A simple logo, colours and email signature that make a one-person business look like a serious one.', 'brand-identity'],
    ],
    compliance:
      'Even a one-person business must follow POPIA when it collects names, numbers and emails. We add a privacy notice and consent to your forms, keep the information to what you need, and set up email marketing only for people who agreed to it.',
    faqs: [
      { q: 'Is the Growth Engine too big for a one-person business?', a: 'No. Many solo operators start on the Foundation level, which covers the website, hosting, upkeep and marketing basics. It is quoted after the free audit, so you only pay for what you need.' },
      { q: 'How much of my time will it take?', a: 'A short call to start, a review of the drafts, and a few minutes a month approving content. We do the rest.' },
      { q: 'I already have a free website builder site. Can you work with that?', a: 'We will look at it in the audit. Sometimes improving what you have is enough; sometimes a proper site on your own domain pays for itself quickly. We tell you which.' },
    ],
    firstBuild: [
      ['A one-page or short website', 'What you do, who it is for, proof of your work and a booking link, on your own domain with a professional email address.'],
      ['An assistant that books calls', 'Instant answers to common questions on your site and WhatsApp, with a link to book a time in your calendar.'],
      ['A Google profile that gets found', 'The right category, service area, photos and a simple way to ask clients for reviews.'],
    ],
  },
  'small-businesses': {
    wireframe: 'hub',
    h1: 'Growth partner for small local businesses',
    metaTitle: 'Websites and marketing for small businesses in Durban | Apex Digital SA',
    metaDescription:
      'One team for the website, Google Maps, reviews, social media and instant replies: Apex Digital SA helps small South African businesses with a handful of staff win more local customers.',
    lede:
      'Apex Digital SA helps small local businesses with a few staff, from shops and workshops to practices and service companies, win more customers from their area. Usually the owner handles marketing between everything else, with a web designer, a social media freelancer and nobody answering messages after hours. We replace that with one team that runs it all every month, starting with the leaks that cost you most.',
    where: [
      ['Too many suppliers, nobody in charge', 'The web designer, the person who does social media and the IT friend all do a piece, and nobody looks at whether any of it brings customers.'],
      ['Losing local searches to competitors', 'Customers nearby search on Google Maps and choose from the top three. If your profile and reviews are weaker, they never see you.'],
      ['Enquiries handled whenever someone has time', 'Messages on Facebook, WhatsApp and email pile up during busy days. The slowest reply loses the job.'],
      ['No idea what is working', 'Money goes on boosts, flyers and directory listings with no way to tell which brought in a customer.'],
    ],
    approach: [
      ['A website your customers can use', 'Clear services, prices or how you quote, hours and directions, with WhatsApp and booking on every page.', 'website-design'],
      ['Top of the local map', 'Your Google profile completed and kept active, consistent details on every directory, and a steady flow of reviews.', 'seo'],
      ['Every enquiry answered quickly', 'Website, WhatsApp, Facebook and Instagram messages answered at once, with the details sent to whoever handles them.', 'ai-automation'],
      ['Social media that keeps you visible', 'A monthly plan of posts showing your real work, products and team, posted for you.', 'social-media-marketing'],
    ],
    compliance:
      'Small businesses carry the same POPIA duties as large ones. We set up privacy notices and consent on every form, keep customer information to what you need, and make sure marketing messages only go to people who agreed to receive them or are existing customers, with an easy way to opt out.',
    faqs: [
      { q: 'We are a small team. Do we need all of this?', a: 'Probably not all at once. The free audit shows which leak costs you the most customers, and we start there. Most small businesses begin with the website, Google profile and reviews.' },
      { q: 'Who will we deal with?', a: 'One point of contact at Apex Digital SA for everything, from the website to social media and automation, with one monthly report.' },
      { q: 'Can you work with what we already have?', a: 'Yes. If your website, profiles or booking system work, we keep them and fix what is missing. We only rebuild when it will bring you more customers.' },
    ],
    firstBuild: [
      ['A local search check', 'Where you appear on Google Maps for your main services, compared with the businesses customers see instead.'],
      ['The quick fixes', 'Google profile, contact details on every directory, a review request after every sale, and click-to-call on the website.'],
      ['One inbox for every enquiry', 'Messages from every channel answered at once and passed to the right person in your team.'],
    ],
  },
  'growing-businesses': {
    wireframe: 'globe',
    h1: 'Growth partner for growing and multi-branch businesses',
    metaTitle: 'Marketing for growing and multi-branch businesses | Apex Digital SA',
    metaDescription:
      'Location pages, one brand across branches, enquiry routing, ads and reporting for South African businesses with several branches or regions, from Apex Digital SA.',
    lede:
      'Apex Digital SA works with businesses that have outgrown a simple website: several branches, a growing team, more than one region or a plan to expand. At this stage the problems are consistency and control. Each branch needs to be found locally, every enquiry has to reach the right person, and you need to see what each channel brings in. We set that up and run it as your digital department.',
    where: [
      ['Branches that look like different businesses', 'Different logos, phone numbers and hours across branches and profiles confuse customers and weaken how Google sees the brand.'],
      ['One website for many places', 'A single contact page cannot rank in five towns. Each branch needs its own page and its own Google profile.'],
      ['Enquiries landing in the wrong inbox', 'Messages go to head office or a general address, then wait to be forwarded while the customer calls a competitor.'],
      ['Marketing spend with no clear return', 'Several people run ads, social media and promotions, and nobody can say which branch or channel brought in the business.'],
    ],
    approach: [
      ['A page and profile for every branch', 'Location pages with real local details and a Google profile for each branch, all consistent with the main brand.', 'seo'],
      ['Enquiries routed by branch', 'Every message and form routed to the right branch or team automatically, with follow-up and reporting.', 'ai-automation'],
      ['Ads with their own budget per region', 'Google and social campaigns planned by branch or region, with spend and enquiries reported separately.', 'google-ads'],
      ['One brand everywhere', 'Brand guidelines and templates so every branch, vehicle and post looks like the same business.', 'brand-identity'],
    ],
    compliance:
      'With more branches comes more personal information moving between people. We keep customer data in one secure place with access limited to the people who need it, set up POPIA notices and consent across every branch\'s forms, and document which service providers handle the information.',
    faqs: [
      { q: 'Which Growth Engine level suits a business with several branches?', a: 'Usually the Partner level, which adds a custom marketing plan, wider automation and more of our time. We recommend a level after the free audit, based on what your branches need.' },
      { q: 'Can each branch manage its own content?', a: 'Yes, within the brand. Branch managers can update their hours, news and photos, while we keep the structure, search work and brand consistent.' },
      { q: 'Can you report by branch?', a: 'Yes. Enquiries, calls, bookings and ad spend can be tracked per branch, so you can see which locations and channels bring in business.' },
    ],
    firstBuild: [
      ['A brand and listings check across branches', 'Every branch\'s website section, Google profile and directory listing compared for consistency.'],
      ['Location pages and profiles', 'A page and Google profile for each branch with real local details, hours and contact routes.'],
      ['Enquiry routing and reporting', 'Every enquiry sent to the right branch, followed up, and counted in one monthly report.'],
    ],
  },
};
