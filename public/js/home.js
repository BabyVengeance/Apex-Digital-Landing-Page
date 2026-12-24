/* Homepage interactions: Growth Engine tier picker and the Leak Finder. */
(function () {
  'use strict';

  /* ---------- tier picker (ARIA tabs, arrow-key navigation) ---------- */
  const picker = document.querySelector('[data-tier-picker]');
  if (picker) {
    const tabs = [...picker.querySelectorAll('[role="tab"]')];
    const engineCanvas = document.querySelector('#growth-engine .engine-stage-wf');
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      const tier = tab.dataset.tier;
      if (engineCanvas && tier) engineCanvas.dataset.engineTier = tier;
      if (tier) window.dispatchEvent(new CustomEvent('apex:tier-change', { detail: { tier } }));
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  }

  /* ---------- Leak Finder ---------- */
  const stageBox = document.getElementById('lf-stage');
  const typeBox = document.getElementById('lf-type');
  const painBox = document.getElementById('lf-pain');
  if (!stageBox || !typeBox || !painBox) return;

  // Step 1: business size / stage, mapped 1:1 to /industries/<stage>/
  const stages = {
    solo: {
      label: 'Just me (Solo)',
      sub: 'Freelancer, coach, consultant or one-person business',
      href: '/industries/solo-businesses/',
      linkLabel: 'See how we help solo operators',
      startBase: 'For a solo operator, we start lean on the Foundation level: a clean website on your own domain, a complete Google profile and instant WhatsApp replies that work while you are with clients.',
      leaks: [
        { cat: 'ops', title: 'Marketing stops whenever client work gets busy', body: 'When one person runs every job and every post, updates go quiet for months until the next slow patch hits.' },
        { cat: 'response', title: 'Enquiries arrive while you are with a client', body: 'You cannot pick up during a consult, call or job. Without an instant reply and booking link, warm leads phone the next name on Google.' },
        { cat: 'credibility', title: 'Looking smaller than the quality of your work', body: 'A free email address, no proper website or a personal social page makes buyers hesitate when comparing prices.' },
        { cat: 'referrals', title: 'Everything depends on word of mouth', body: 'Referrals still check your name on Google before messaging. A thin presence makes good recommendations stall.' },
      ],
    },
    small: {
      label: 'Small team (2 to 10)',
      sub: 'Owner-run local business, practice or shop',
      href: '/industries/small-businesses/',
      linkLabel: 'See how we help small businesses',
      startBase: 'For a small team, we pull the website, Google Maps profile, review requests and enquiry handling under one roof so nothing depends on who happens to check the inbox.',
      leaks: [
        { cat: 'ops', title: 'Too many suppliers, nobody owning the result', body: 'One person built the site, someone else posts occasionally, and nobody tracks which channel actually brings enquiries.' },
        { cat: 'visibility', title: 'Losing local searches to nearby competitors', body: 'Customers compare the top three Google Map Pack listings first. Outdated hours, missing categories or quiet profiles cost calls every week.' },
        { cat: 'response', title: 'Messages split across WhatsApp, Instagram and email', body: 'Enquiries sit unanswered between channels on busy days, and the slowest business to reply usually loses the job.' },
        { cat: 'reviews', title: 'Happy customers leave without being asked to review', body: 'Without a steady ask and reply habit after each job, your Google rating sits still while newer competitors pass you.' },
      ],
    },
    growing: {
      label: 'Growing or multi-branch',
      sub: '10+ staff, multiple branches or regional',
      href: '/industries/growing-businesses/',
      linkLabel: 'See how we help growing businesses',
      startBase: 'For a growing or multi-branch business, we unify brand and contact details across every location, give each branch its own page and Google profile, and route enquiries straight to the right team.',
      leaks: [
        { cat: 'visibility', title: 'One website trying to rank across several towns', body: 'A single contact page rarely ranks in five suburbs or regions. Each branch needs its own local page and its own Google profile.' },
        { cat: 'credibility', title: 'Inconsistent details across branches and directories', body: 'Old phone numbers, mismatched trading hours and uneven branding across locations weaken both customer trust and Google Maps rankings.' },
        { cat: 'response', title: 'Enquiries bottlenecking at head office', body: 'Requests land in one general inbox and wait to be forwarded, instead of reaching the right branch or specialist straight away.' },
        { cat: 'ops', title: 'Marketing activity with no clear branch-level tracking', body: 'Social posts, ads and website leads run separately, so it is hard to tell which location or campaign is paying for itself.' },
      ],
    },
  };

  // Step 2: sector options, grounded in /industries/<sector>/ (plus catch-all)
  const types = {
    medical: {
      label: 'Medical or aesthetic practice',
      heading: 'medical or aesthetic practices',
      href: '/industries/medical-practices/',
      linkLabel: 'See how we help medical practices',
      leaks: [
        { cat: 'booking', title: 'No consultation booking after reception hours', body: 'Patients research procedures in the evening. If they can only call between 8am and 5pm, many book the practice that lets them request a slot online.' },
        { cat: 'conversion', title: 'Treatment pages that leave key questions unanswered', body: 'Patients want plain-language answers on what a procedure involves, recovery time, who treats them and what to expect before enquiring.' },
        { cat: 'reviews', title: 'A Google profile with few recent, compliant reviews', body: 'Patients compare practices on Google Maps before calling. A steady, HPCSA-safe way to invite reviews builds trust without breaching rules.' },
        { cat: 'website', title: 'Forms that collect too much or lack POPIA clarity', body: 'Health details are special personal information under POPIA. Booking forms need minimal fields, clear consent and secure delivery.' },
      ],
    },
    wellness: {
      label: 'Beauty, wellness, salon or coaching',
      heading: 'beauty, wellness and coaching businesses',
      href: '/industries/beauty-and-wellness/',
      linkLabel: 'See how we help wellness businesses',
      leaks: [
        { cat: 'booking', title: 'Bookings trapped in Instagram DMs and WhatsApp threads', body: 'When clients have to message back and forth to see prices or open times, half drop off before confirming a slot.' },
        { cat: 'visibility', title: 'Active on Instagram, invisible on Google Search and Maps', body: 'Social media reaches existing followers. Without a website and complete Google profile, people searching nearby never find you.' },
        { cat: 'reviews', title: 'Empty midweek slots and no automatic rebooking', body: 'Happy clients forget to leave a Google review or rebook on schedule unless a short reminder and direct link follow their visit.' },
        { cat: 'website', title: 'No single page showing services, durations and booking', body: 'Visitors want to check treatments, times and how to book in under a minute on their phone without scrolling through old posts.' },
      ],
    },
    trade: {
      label: 'Trade, automotive or home service',
      heading: 'trades, automotive and home services',
      href: '/industries/trades-and-home-services/',
      linkLabel: 'See how we help trades and workshops',
      leaks: [
        { cat: 'response', title: 'Missed calls while you are on a job or in the bay', body: 'You cannot answer with your hands on a geyser or under a bonnet. Without an instant WhatsApp or SMS reply, the customer rings the next listing.' },
        { cat: 'visibility', title: 'Missing from the Google Map Pack in your service suburbs', body: 'Urgent jobs start with "near me" searches. Incomplete service areas, wrong categories and thin photos hand those calls to competitors.' },
        { cat: 'credibility', title: 'No proof of real work or registrations upfront', body: 'Customers check before-and-after photos and registrations like PIRB, SAQCC Gas or COC status to rule out fly-by-night operators.' },
        { cat: 'booking', title: 'Every quote requiring a back-and-forth phone call', body: 'A quick form or WhatsApp prompt where customers send job details and photos cuts wasted trips and speeds up approvals.' },
      ],
    },
    shop: {
      label: 'Shop, restaurant or e-commerce brand',
      heading: 'shops, restaurants and e-commerce brands',
      href: '/industries/ecommerce-brands/',
      linkLabel: 'See how we help product brands',
      leaks: [
        { cat: 'website', title: 'Pages that load slowly on South African mobile data', body: 'Most local shoppers browse on a phone over mobile data. Heavy images and slow scripts push buyers back to search results.' },
        { cat: 'booking', title: 'Surprises at checkout or ordering', body: 'Delivery fees, collection hours or returns rules hidden until the final step are the most common reason carts and orders are abandoned.' },
        { cat: 'conversion', title: 'Social posts that do not send people straight to buy', body: 'Posts get likes without a direct tap to the product page, table booking or order flow, so interest fades in seconds.' },
        { cat: 'visibility', title: 'Outdated hours, menu or stock details on Google', body: 'Shoppers checking opening times, directions or product availability leave for a competitor the moment Google shows wrong or missing info.' },
      ],
    },
    professional: {
      label: 'Professional service (legal, finance, property, consulting)',
      heading: 'professional service firms',
      href: '/industries/professional-services/',
      linkLabel: 'See how we help professional firms',
      leaks: [
        { cat: 'conversion', title: 'Service pages that read like every competitor', body: 'A single bullet list of services cannot rank for specific searches or show buyers how you work. Each core matter or service needs its own plain-language page.' },
        { cat: 'response', title: 'Enquiries waiting hours for a first acknowledgement', body: 'Clients comparing attorneys, advisers, accountants or agents usually meet whoever replies clearly and explains the next step first.' },
        { cat: 'credibility', title: 'Referrals checking you online and finding thin proof', body: 'Even warm recommendations search your name. An outdated site, missing FSP/LPC/PPRA details or an empty LinkedIn profile creates doubt.' },
        { cat: 'booking', title: 'Consultation intake with too much friction or risk', body: 'Forms either ask for nothing useful, delaying conflict or scope checks, or ask for sensitive details without clear POPIA notices.' },
      ],
    },
    b2b: {
      label: 'B2B, logistics or industrial',
      heading: 'B2B, logistics and industrial companies',
      href: '/industries/logistics-and-b2b/',
      linkLabel: 'See how we help B2B companies',
      leaks: [
        { cat: 'conversion', title: 'Services described too vaguely for procurement shortlists', body: 'Buyers need routes, capacity, lead times, specs and compliance credentials stated plainly before they invite you to quote.' },
        { cat: 'booking', title: 'Quote forms that miss the details needed to price', body: 'When a site only shows a generic contact form or email address, teams spend days chasing origin, volume and timing.' },
        { cat: 'visibility', title: 'Invisible in search for specific services or corridors', body: 'Decision-makers search for exact capabilities and lanes. Without dedicated service pages, your competitors take the RFQ.' },
        { cat: 'credibility', title: 'A dated website that makes a solid operation look small', body: 'Industrial and B2B buyers judge reliability and scale by what they see online before picking up the phone.' },
      ],
    },
    nonprofit: {
      label: 'Non-profit or NPO',
      heading: 'non-profits and NPOs',
      href: '/industries/non-profits/',
      linkLabel: 'See how we help non-profits',
      leaks: [
        { cat: 'booking', title: 'Donating takes too many steps on a mobile phone', body: 'Supporters abandon donations when they have to hunt for banking details or navigate broken payment links.' },
        { cat: 'credibility', title: 'Impact and recent field work are hard to see', body: 'Donors give again when they can see programme pages, real photos and videos showing what their contributions achieved.' },
        { cat: 'ops', title: 'Website updates stuck with one busy volunteer', body: 'Volunteer-built sites often stall halfway or go untouched for a year once that person moves on.' },
        { cat: 'conversion', title: 'Social updates that do not connect back to programmes', body: 'Campaign appeals land harder when supporters regularly see field updates linked to specific projects on your site.' },
      ],
    },
    other: {
      label: 'Another local or online service',
      heading: 'local and online service businesses',
      href: null,
      linkLabel: null,
      leaks: [
        { cat: 'conversion', title: 'Visitors cannot tell within seconds what you do or where', body: 'If a new visitor has to scroll or guess what you offer, who it is for and how to get in touch, they hit the back button.' },
        { cat: 'visibility', title: 'Incomplete Google Business Profile and local search gaps', body: 'Missing categories, sparse service descriptions and out-of-date details keep you off Google Maps and out of AI search answers.' },
        { cat: 'response', title: 'After-hours enquiries left until the next morning', body: 'People enquire on their phones at night. By the time someone replies the next day, they have often moved on.' },
        { cat: 'reviews', title: 'Little visible proof from real local customers', body: 'Without recent Google reviews and photos of real work, new customers have no reason to pick you over a familiar name.' },
      ],
    },
  };

  // Step 3: frustration options mapped to GrowthField options + grounded stage/sector overrides
  const pains = {
    enquiries: {
      label: 'Not enough enquiries',
      blocker: 'Not enough enquiries',
      cat: 'conversion',
      byType: {
        medical: ['Patients read your site and leave without requesting a consult', 'People researching procedures want clear expectations, practitioner credentials and an easy consultation step right on the page.'],
        wellness: ['Profile views and website clicks are not turning into bookings', 'Visitors need clear treatment lists, guidance on what to expect and a one-tap booking or WhatsApp path without waiting in DMs.'],
        trade: ['Searchers see your listing or site, then call someone else', 'Homeowners and drivers decide quickly on urgency, visible work photos, verified registrations and an effortless call or WhatsApp button.'],
        shop: ['Traffic arrives, but checkouts and enquiries stay flat', 'Slow mobile pages, unclear delivery costs or social posts without direct product links quietly kill buying intent.'],
        professional: ['Visitors cannot see why they should shortlist your firm', 'Generic statements do not convert. Specific service or practice-area pages and clear engagement steps turn browsers into consults.'],
        b2b: ['Buyers visit the site but never submit an RFQ', 'Procurement teams skip suppliers whose site hides capacity, routes, lead times or a fast, structured quote form.'],
        nonprofit: ['Supporters visit the site without donating or volunteering', 'Unclear programme outcomes and multi-step giving paths lose well-meaning visitors before they complete a gift.'],
      },
      fallback: ['Visitors leave without taking the next step', 'We check whether your top screen states plainly what you do, who you help and gives one obvious way to enquire on a phone.'],
    },
    referrals: {
      label: 'Relying only on word of mouth',
      blocker: 'Not enough enquiries',
      cat: 'referrals',
      byStage: {
        solo: ['Nothing replaces referrals during a quiet month', 'When your calendar depends on past clients passing your name along, you have no control over when the next lead arrives.'],
        small: ['Word of mouth stops scaling once you add staff', 'Referrals alone rarely keep a team busy every week, and referred prospects still check your Google reviews and website before calling.'],
        growing: ['New areas and branches cannot rely on your founder\'s network', 'Expanding into new suburbs or regions requires search visibility and local proof where nobody knows you yet.'],
      },
      fallback: ['No reliable channel outside personal referrals', 'Word of mouth is strong until it slows down. A searchable website and Google profile capture buyers who do not already know you.'],
    },
    cold: {
      label: 'Enquiries going cold or ghosting',
      blocker: 'Slow follow-up on enquiries',
      cat: 'response',
      byType: {
        trade: ['Calls and WhatsApps missed while you are on site', 'Urgent jobs go to whoever responds first. A missed-call text or instant WhatsApp capture holds the customer until you finish the job.'],
        professional: ['Consult requests waiting too long for a human reply', 'Clients with legal, tax or property questions message two or three firms at once and book the first one that responds clearly.'],
      },
      byStage: {
        solo: ['Enquiries go cold while you are busy serving clients', 'When you are in sessions or delivering work, a manual reply four hours later often arrives after they have booked elsewhere.'],
        growing: ['Leads slip between branches or shared inboxes', 'Without automatic routing and instant acknowledgement, enquiries wait for forwarding while competitors follow up in minutes.'],
      },
      fallback: ['Replies arrive too late to hold the buyer\'s interest', 'Most enquiries go to the first helpful reply. An instant acknowledgement and booking link keep the lead warm even at 9pm.'],
    },
    booking: {
      label: 'Too much back-and-forth to book or quote',
      blocker: 'No online booking',
      cat: 'booking',
      byType: {
        medical: ['Reception bottlenecks and missed after-hours bookings', 'Patients want to request or confirm a consultation time online without waiting on hold during office hours.'],
        wellness: ['Appointment times negotiated manually in DMs', 'Sending available times back and forth over WhatsApp or Instagram wastes hours and loses impulse bookings.'],
        trade: ['Phone tag just to give a ballpark quote', 'A short photo-upload quote flow on WhatsApp or your site captures the issue and address upfront before you drive out.'],
        shop: ['Manual order or delivery questions flooding WhatsApp', 'Clear product specs, delivery timelines and automated order updates remove repetitive pre-sale messages.'],
        professional: ['Scheduling a consult takes four emails', 'A simple intake form paired with a calendar booking link cuts admin and captures scope or conflict-check details upfront.'],
        b2b: ['Back-and-forth emails to gather basic RFQ specs', 'A structured quote form asking for volume, dates and location lets your team price accurately on the first reply.'],
        nonprofit: ['Donors dropping off before completing a gift', 'A one-page hosted payment flow alongside clear EFT details removes friction for both once-off and monthly givers.'],
      },
      fallback: ['Every booking or quote requires manual message tennis', 'Adding an online booking link or structured quote form lets buyers act the moment they decide, day or night.'],
    },
    website: {
      label: 'Outdated website (or none yet)',
      blocker: 'No website, or an outdated one',
      cat: 'website',
      byStage: {
        solo: ['Running a business off social links or a free page builder', 'Without your own fast domain and professional site, buyers struggle to find you on Google or take your pricing seriously.'],
        small: ['An old site that breaks on phones or shows stale info', 'Customers decide in seconds on mobile data. Outdated services, slow load times or broken forms send them straight back to Google.'],
        growing: ['A website that has fallen behind the size of the company', 'New services, branches and capabilities are missing online, so bigger buyers underestimate what you can handle.'],
      },
      fallback: ['Your website does not match the business you actually run', 'If your site is slow on mobile, hard to edit or missing altogether, visitors trust competitors with a clearer presence.'],
    },
    google: {
      label: 'Not showing up on Google or Maps',
      blocker: 'Not showing up on Google',
      cat: 'visibility',
      byType: {
        medical: ['Competitors owning Google Maps for your treatments', 'Patients search by suburb and procedure. Missing treatment pages, medical schema or incomplete Google categories cost high-intent consults.'],
        trade: ['Other trades taking the top three Map Pack spots', 'Most local emergency and repair calls go to the Map Pack. Service-area setup, local reviews and matching directory details decide who ranks.'],
        shop: ['Invisible for local "near me" or product searches', 'Incomplete Google Business listings, thin product titles and slow mobile pages keep local buyers from finding your store.'],
        professional: ['One generic services page that cannot rank', 'Google matches specific search queries to dedicated pages. A single bullet-point list never ranks against specialist pages.'],
        b2b: ['Missing from search when buyers look up specific lanes or specs', 'Procurement teams search exact services. Dedicated service pages and clean technical SEO put you on their shortlist.'],
      },
      byStage: {
        growing: ['Head office ranks, while other branches stay invisible', 'A single website location page will not rank every branch. Each branch needs its own local page and verified Google profile.'],
      },
      fallback: ['Google and AI tools cannot match your site to real searches', 'Each service and area you cover needs a clear page, clean structured data and consistent details across Google and directories.'],
    },
    reviews: {
      label: 'Too few recent Google reviews',
      blocker: 'Too few Google reviews',
      cat: 'reviews',
      byType: {
        medical: ['No compliant system to invite and reply to patient reviews', 'Practices often stop asking out of caution. Asking every patient equally with a direct link, and replying without confirming care, stays inside rules.'],
        trade: ['Years of good jobs with almost no reviews to show for it', 'Homeowners check recent reviews before trusting someone inside their home or with their car.'],
      },
      fallback: ['Nobody has a simple habit to ask at the right moment', 'Happy customers rarely review unprompted. An automated message with a direct review link right after delivery turns finished work into proof.'],
    },
    time: {
      label: 'No time to keep up with marketing',
      blocker: 'Something else',
      cat: 'ops',
      byStage: {
        solo: ['Doing the work and the marketing in the same 24 hours', 'When you are the technician, salesperson and admin, marketing always slips first whenever client delivery ramps up.'],
        small: ['Marketing sits on the owner\'s after-hours to-do list', 'Posts, site updates and review requests happen in bursts, then stop for months whenever the business gets busy.'],
        growing: ['Managing multiple freelancers and tools eats leadership time', 'Coordinating separate web, social, ad and IT suppliers creates overhead without one accountable growth plan.'],
      },
      fallback: ['Growth depends on your spare hours', 'When the website, social calendar and follow-up rely on you finding spare time, consistency breaks the moment work gets busy.'],
    },
  };

  const state = { stage: null, type: null, pain: null };

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const makeSvg = (cls, viewBox, paths) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', cls === 'lf-stage-icon' ? '1.75' : '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (cls) svg.setAttribute('class', cls);
    paths.forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      svg.appendChild(node);
    });
    return svg;
  };

  const stageIcons = {
    solo: () => makeSvg('lf-stage-icon', '0 0 24 24', [
      ['circle', { cx: '12', cy: '8', r: '4' }],
      ['path', { d: 'M5 20a7 7 0 0 1 14 0' }],
    ]),
    small: () => makeSvg('lf-stage-icon', '0 0 24 24', [
      ['circle', { cx: '9', cy: '8', r: '3.2' }],
      ['path', { d: 'M3.5 19a5.5 5.5 0 0 1 11 0' }],
      ['circle', { cx: '16.5', cy: '9', r: '2.5' }],
      ['path', { d: 'M16.5 14a4.5 4.5 0 0 1 4.5 5' }],
    ]),
    growing: () => makeSvg('lf-stage-icon', '0 0 24 24', [
      ['rect', { x: '3', y: '9', width: '7', height: '12', rx: '1' }],
      ['rect', { x: '13', y: '4', width: '8', height: '17', rx: '1' }],
      ['path', { d: 'M6.5 13v2M6.5 17v1M16.5 8v2M16.5 12v2M16.5 16v2' }],
    ]),
  };

  const makeCheck = () => {
    const check = document.createElement('span');
    check.className = 'lf-check';
    check.setAttribute('aria-hidden', 'true');
    check.appendChild(makeSvg('', '0 0 12 12', [
      ['path', { d: 'M2.2 6.2 4.8 8.8 9.8 3.4' }],
    ]));
    return check;
  };

  const makeOption = (box, group, key, item, isStage) => {
    const id = `lf-${group}-${key}`;
    const wrap = document.createElement('label');
    wrap.className = isStage ? 'lf-option lf-stage-option' : 'lf-option';
    wrap.htmlFor = id;
    const input = document.createElement('input');
    input.type = 'radio';
    input.className = 'lf-input';
    input.name = `lf-${group}`;
    input.id = id;
    input.value = key;
    input.addEventListener('change', () => { state[group] = key; render(); });
    wrap.append(input);
    if (isStage) {
      const head = document.createElement('span');
      head.className = 'lf-stage-head';
      const idWrap = document.createElement('span');
      idWrap.className = 'lf-stage-id';
      if (stageIcons[key]) idWrap.appendChild(stageIcons[key]());
      const titleEl = document.createElement('span');
      titleEl.className = 'lf-stage-title';
      titleEl.textContent = item.label;
      idWrap.appendChild(titleEl);
      head.append(idWrap, makeCheck());
      const subEl = document.createElement('span');
      subEl.className = 'lf-stage-sub';
      subEl.textContent = item.sub;
      wrap.append(head, subEl);
    } else {
      const text = document.createElement('span');
      text.className = 'lf-label-text';
      text.textContent = item.label;
      wrap.append(makeCheck(), text);
    }
    box.appendChild(wrap);
  };

  Object.entries(stages).forEach(([k, v]) => makeOption(stageBox, 'stage', k, v, true));
  Object.entries(types).forEach(([k, v]) => makeOption(typeBox, 'type', k, v, false));
  Object.entries(pains).forEach(([k, v]) => makeOption(painBox, 'pain', k, v, false));

  const promptEl = document.getElementById('lf-prompt');
  const result = document.getElementById('lf-result');
  const titleEl = document.getElementById('lf-result-title');
  const listEl = document.getElementById('lf-result-list');
  const startTextEl = document.getElementById('lf-start-text');
  const auditBtn = document.getElementById('lf-audit-btn');
  const industryLink = document.getElementById('lf-industry-link');

  let currentSelection = null;

  if (auditBtn) {
    auditBtn.addEventListener('click', () => {
      if (typeof window.openModal === 'function') {
        window.openModal(currentSelection || undefined);
      }
    });
  }

  function resolvePainLeak(stageKey, typeKey, painKey) {
    const p = pains[painKey];
    let pair = null;
    if (stageKey === 'solo' && p.byStage && p.byStage.solo && (painKey === 'referrals' || painKey === 'cold' || painKey === 'website' || painKey === 'time')) {
      pair = p.byStage.solo;
    } else if (stageKey === 'growing' && p.byStage && p.byStage.growing && (painKey === 'referrals' || painKey === 'cold' || painKey === 'website' || painKey === 'google' || painKey === 'time')) {
      pair = p.byStage.growing;
    } else if (p.byType && p.byType[typeKey]) {
      pair = p.byType[typeKey];
    } else if (p.byStage && p.byStage[stageKey]) {
      pair = p.byStage[stageKey];
    } else {
      pair = p.fallback;
    }
    return { cat: p.cat, title: pair[0], body: pair[1] };
  }

  function buildHeading(stageKey, typeKey) {
    if (typeKey === 'other') {
      if (stageKey === 'solo') return 'Three leaks we usually find in solo businesses';
      if (stageKey === 'small') return 'Three leaks we usually find in small local businesses';
      return 'Three leaks we usually find in growing businesses';
    }
    const prefix = stageKey === 'solo' ? 'solo' : stageKey === 'small' ? 'small' : 'growing';
    return `Three leaks we usually find in ${prefix} ${types[typeKey].heading}`;
  }

  function buildStartNote(stageKey, typeKey, painKey) {
    const stage = stages[stageKey];
    const painAction = {
      enquiries: 'First priority is sharpening your core offer pages and enquiry path so existing visitors convert.',
      referrals: 'First priority is turning your site and Google profile into a steady source of new enquiries alongside referrals.',
      cold: 'First priority is connecting instant WhatsApp and form replies so warm enquiries never go cold.',
      booking: 'First priority is replacing manual back-and-forth with online booking or a structured quote form.',
      website: 'First priority is launching a fast mobile website that matches the business you run today.',
      google: 'First priority is fixing your Google Business Profile, local pages and search foundations.',
      reviews: 'First priority is putting a simple, rule-abiding review request and reply flow in place.',
      time: 'First priority is taking updates, social posts and enquiry follow-up off your daily plate.',
    }[painKey];
    const typeNote = typeKey === 'medical'
      ? ' Everything stays within POPIA and HPCSA advertising rules.'
      : typeKey === 'professional'
        ? ' Copy and intake respect your industry regulator and POPIA.'
        : typeKey === 'trade'
          ? ' Your registrations and real project photos go front and centre.'
          : '';
    return `${stage.startBase} ${painAction}${typeNote}`;
  }

  function render() {
    const missing = [];
    if (!state.stage) missing.push('team size');
    if (!state.type) missing.push('business type');
    if (!state.pain) missing.push('main frustration');

    if (missing.length > 0) {
      if (promptEl) {
        promptEl.textContent = `Pick your ${missing.join(' and ')} to see the three leaks we usually find first.`;
        promptEl.hidden = false;
      }
      result.hidden = true;
      return;
    }

    if (promptEl) promptEl.hidden = true;

    const stageObj = stages[state.stage];
    const typeObj = types[state.type];
    const painObj = pains[state.pain];

    const first = resolvePainLeak(state.stage, state.type, state.pain);
    const usedCats = new Set([first.cat]);
    const usedTitles = new Set([first.title]);
    const picks = [first];

    const pickUnused = (pool) => {
      for (const item of pool) {
        if (!usedCats.has(item.cat) && !usedTitles.has(item.title)) {
          usedCats.add(item.cat);
          usedTitles.add(item.title);
          picks.push(item);
          return true;
        }
      }
      return false;
    };

    // Prioritize a sector leak second and a stage leak third (with cross-pool fallback to guarantee 3)
    pickUnused(typeObj.leaks);
    pickUnused(stageObj.leaks);
    while (picks.length < 3) {
      if (!pickUnused(typeObj.leaks) && !pickUnused(stageObj.leaks)) break;
    }

    titleEl.textContent = buildHeading(state.stage, state.type);
    listEl.replaceChildren(...picks.slice(0, 3).map((item) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const p = document.createElement('span');
      p.textContent = item.body;
      li.append(strong, p);
      return li;
    }));

    if (startTextEl) {
      startTextEl.textContent = buildStartNote(state.stage, state.type, state.pain);
    }

    if (industryLink) {
      const useSector = typeObj.href && state.stage !== 'solo';
      industryLink.href = useSector ? typeObj.href : stageObj.href;
      industryLink.textContent = useSector ? typeObj.linkLabel : stageObj.linkLabel;
    }

    currentSelection = {
      context: `${stageObj.label} | ${typeObj.label} | ${painObj.label}`,
      badge: `Your Leak Finder answers: ${stageObj.label}; ${typeObj.label}; ${painObj.label}`,
      blocker: painObj.blocker,
    };

    result.hidden = false;
  }
})();
