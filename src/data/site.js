// Verified business facts. Every public page reads from here, so a change is made once.
export const SITE_URL = 'https://apexdigitalsa.com';
// Date the page copy last changed. Bump only when wording changes, never on a plain redeploy.
export const CONTENT_UPDATED = '2026-12-07';

export const org = {
  name: 'Apex Digital SA',
  legalName: 'Apex Digital SA (Pty) Ltd',
  registration: '2026/237102/07',
  email: 'info@apexdigitalsa.com',
  phoneDisplay: '+27 69 522 4226',
  phoneHref: 'tel:+27695224226',
  whatsappHref: 'https://wa.me/27695224226',
  city: 'Durban',
  region: 'KwaZulu-Natal',
  country: 'South Africa',
  founder: 'Rohan Ramlall',
  oneLiner: 'You run the business. We bring the clients.',
  offer: 'free Growth Audit and website demo',
  gbpShare: 'https://share.google/TFVeX7XAuwBQ2LyQl',
  gbpEntity: 'https://www.google.com/search?kgmid=/g/11zx45szbv',
};

export const socials = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/apex-digital-southafrica/' },
  { name: 'Instagram', href: 'https://www.instagram.com/apexdigitalsa_/' },
  { name: 'Facebook', href: 'https://www.facebook.com/people/Apex-Digital-SA/61597093026998/' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@apex.digital.sa' },
];

export const nav = [
  { label: 'Services', href: '/services/' },
  { label: 'Growth Engine', href: '/growth-engine/' },
  { label: 'Who we help', href: '/industries/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

// The eight capabilities. `wireframe` picks the line object drawn in each page hero.
// `quotedSeparately`: needs its own budget, so it sits outside the Growth Engine levels.
export const services = [
  {
    slug: 'website-design',
    name: 'Website design and development',
    short: 'Websites',
    phrase: 'websites',
    wireframe: 'browser',
    line: 'Fast websites you own, built so a visitor knows what you do, trusts you and gets in touch.',
  },
  {
    slug: 'seo',
    name: 'SEO, local search and AI search',
    short: 'SEO and AI search',
    phrase: 'SEO and AI search',
    wireframe: 'pin',
    line: 'Show up when Durban and South Africa search for what you sell: on Google, on Maps and in AI answers.',
  },
  {
    slug: 'social-media-marketing',
    name: 'Social media marketing',
    short: 'Social media',
    phrase: 'social media',
    wireframe: 'social',
    line: 'Content planned, made and posted for you, so your profiles look alive and send people your way.',
  },
  {
    slug: 'ai-automation',
    name: 'AI automation and chatbots',
    short: 'AI automation',
    phrase: 'AI automation',
    wireframe: 'nodes',
    line: 'Every enquiry answered, booked and followed up, including the ones that arrive at 9pm.',
  },
  {
    slug: 'reviews-and-reputation',
    name: 'Reviews and reputation',
    short: 'Reviews',
    phrase: 'reviews',
    wireframe: 'star',
    line: 'A steady flow of honest Google reviews and replies that show new customers you can be trusted.',
  },
  {
    slug: 'brand-identity',
    name: 'Brand identity',
    short: 'Brand',
    phrase: 'brand',
    wireframe: 'brand',
    line: 'A logo, colours and type that look like a business people can rely on, used the same everywhere.',
  },
  {
    slug: 'google-ads',
    quotedSeparately: true,
    name: 'Google Ads and paid social',
    short: 'Google Ads',
    phrase: 'Google Ads',
    wireframe: 'ads',
    line: 'Ads on Google, Meta and TikTok aimed at the jobs you want, each sending people to a page that answers what they clicked for.',
  },
  {
    slug: 'content-creation',
    quotedSeparately: true,
    name: 'Content creation',
    short: 'Content creation',
    phrase: 'content creation',
    wireframe: 'content',
    line: 'Reels, carousels, branded graphics and captions planned around what your customers ask, made for every platform you use.',
  },
];


// Who we help. `kind: 'sector'` pages describe an industry; `kind: 'stage'` pages describe a business size, so nobody is left out.
// `phrase` is the sentence-case form used inside headings and schema.
export const industries = [
  { slug: 'medical-practices', kind: 'sector', name: 'Medical and aesthetic practices', short: 'Medical practices', phrase: 'medical and aesthetic practices' },
  { slug: 'ecommerce-brands', kind: 'sector', name: 'E-commerce and product brands', short: 'E-commerce brands', phrase: 'e-commerce and product brands' },
  { slug: 'logistics-and-b2b', kind: 'sector', name: 'Logistics and B2B companies', short: 'Logistics and B2B', phrase: 'logistics and B2B companies' },
  { slug: 'non-profits', kind: 'sector', name: 'Non-profits and NPOs', short: 'Non-profits', phrase: 'non-profits and NPOs' },
  { slug: 'automotive', kind: 'sector', name: 'Automotive businesses', short: 'Automotive', phrase: 'automotive businesses' },
  { slug: 'law-firms', kind: 'sector', name: 'Attorneys and law firms', short: 'Law firms', phrase: 'attorneys and law firms' },
  { slug: 'professional-services', kind: 'sector', name: 'Accountants, financial and professional services', short: 'Professional services', phrase: 'accountants, financial advisers and professional services' },
  { slug: 'trades-and-home-services', kind: 'sector', name: 'Trades and home services', short: 'Trades and home services', phrase: 'trades and home services' },
  { slug: 'property', kind: 'sector', name: 'Property and real estate', short: 'Property', phrase: 'property and real estate businesses' },
  { slug: 'beauty-and-wellness', kind: 'sector', name: 'Beauty, wellness and salons', short: 'Beauty and wellness', phrase: 'beauty, wellness and salon businesses' },
  { slug: 'solo-businesses', kind: 'stage', name: 'Solo operators and freelancers', short: 'Solo operators', phrase: 'solo operators and freelancers' },
  { slug: 'small-businesses', kind: 'stage', name: 'Small local businesses', short: 'Small businesses', phrase: 'small local businesses' },
  { slug: 'growing-businesses', kind: 'stage', name: 'Growing and multi-branch businesses', short: 'Growing businesses', phrase: 'growing and multi-branch businesses' },
];

// Live client work, already public. Described by what was built, never by results we cannot show.
export const projects = [
  { name: 'Dr Susan Johnson', url: 'https://drsusanjohnson.co.za', domain: 'drsusanjohnson.co.za', sector: 'Plastic and reconstructive surgery, Umhlanga', industries: ['medical-practices'], preview: '/assets/images/preview_drsusan.webp', built: 'A multi-page practice website with clear procedure information, a simple consultation enquiry path, POPIA-aware forms and medical structured data.' },
  { name: 'New You Medical', url: 'https://newyoumedical.co.za', domain: 'newyoumedical.co.za', sector: 'Aesthetic medicine, Durban North, Ballito, Sandton and Richards Bay', industries: ['medical-practices'], preview: '/assets/images/preview_newyoumedical.webp', built: 'A rebuilt website with treatment pages, a more direct booking journey and a Health Access booking integration across four branches.' },
  { name: 'Human Aid SA', url: 'https://humanaidsa.co.za', domain: 'humanaidsa.co.za', sector: 'Humanitarian non-profit', industries: ['non-profits'], preview: '/assets/images/preview_humanaidsa.webp', built: 'Completed a part-built website: interactive homepage, project galleries, featured videos, programme pages and accessible donation paths.' },
  { name: 'Compass Logistics', url: 'https://compasslogistics.co.za', domain: 'compasslogistics.co.za', sector: 'Freight and SADC transport', industries: ['logistics-and-b2b'], preview: '/assets/images/preview_compass.webp', built: 'A B2B website with a quote request flow and clear routes and services for cross-border freight buyers.' },
  { name: 'Jobe Gas', url: 'https://jobegas.co.za', domain: 'jobegas.co.za', sector: 'Residential and commercial LPG', industries: ['trades-and-home-services', 'ecommerce-brands'], preview: '/assets/images/preview_jobegas.webp', built: 'A Shopify store and website for gas installations and LPG supply, focused on clear service information and fast enquiries.' },
  { name: 'Colour Correct', url: 'https://globalcolourcorrect.com', domain: 'globalcolourcorrect.com', sector: 'Cosmetics e-commerce, international', industries: ['ecommerce-brands'], preview: '/assets/images/preview_colour.webp', built: 'A separate international .com store with a refreshed theme and Tunl shipping integration so overseas orders run without manual logistics.' },
  { name: 'Ayesha M Jewellery', url: 'https://ayesham.co.za', domain: 'ayesham.co.za', sector: 'Custom leather goods and jewellery', industries: ['ecommerce-brands'], preview: '/assets/images/preview_ayesha.webp', built: 'A custom wallet designer, first built in 48 hours for a live expo, then moved into the Shopify store so customers can design their own online.' },
  { name: 'Boss Rides', url: 'https://bossrides.co.za/wordpress_5', domain: 'bossrides.co.za', sector: 'Vehicle customisation', industries: ['automotive'], preview: '/assets/images/preview_boss.webp', built: 'A showroom website for vehicle styling work, built to show the cars properly on a phone.' },
  { name: 'Althea Soul', url: 'https://altheasoul.com', domain: 'altheasoul.com', sector: 'Hypnotherapy and RTT practice, international', industries: ['beauty-and-wellness'], preview: '/assets/images/preview_altheasoul.webp', built: 'An international practice website for online hypnotherapy and RTT sessions, with programme pages, FAQs and a discovery call booking path.' },
  { name: 'Blue Ocean Realty', url: 'https://blueoceanluxury.co.za', domain: 'blueoceanluxury.co.za', sector: 'Luxury residential and commercial property, KwaZulu-Natal', industries: ['property'], preview: '/assets/images/preview_blueocean.webp', built: 'A brokerage website showcasing KwaZulu-Natal luxury residential estates and commercial and industrial mandates, with direct consultation and viewing enquiries.' },
];

// The claim Rohan has confirmed for public use (2026-12-07).
export const proofLine = 'Every client so far has earned back more than they invested in their first month with us. They win new clients through their websites and use them to build trust with the clients they already have.';

// The seven areas the free Growth Audit checks.
export const auditAreas = [
  { name: 'Website', check: 'Does it load fast on a phone, say clearly what you do and make it easy to get in touch?' },
  { name: 'Google Business Profile', check: 'Do you show up on Google Maps for the searches that matter, with the right category, hours and photos?' },
  { name: 'Reviews', check: 'How many, how recent, and does anyone reply to them?' },
  { name: 'Response speed', check: 'What happens to an enquiry that arrives at 9pm or on a Sunday?' },
  { name: 'Booking', check: 'Can someone book or request a quote without phoning during office hours?' },
  { name: 'Social media', check: 'Do your profiles look active, and do they lead anywhere?' },
  { name: 'Compliance', check: 'Do your forms, cookies and privacy notice meet POPIA?' },
];

export const leaks = [
  { title: 'Enquiries answered the next morning', body: 'Someone fills in your form at 8pm. By the time you reply, they have booked whoever answered first.' },
  { title: 'Reviews that stopped', body: 'Your last Google review was months ago. A new customer comparing you with the business next door notices.' },
  { title: 'No way to book online', body: 'People want to book from their phone at night. If the only option is a phone call during office hours, many never call.' },
  { title: 'A slow or missing website', body: 'The site takes too long on mobile data, or there is none. Visitors go back to Google and pick someone else.' },
  { title: 'Quiet social media', body: 'The last post is from March. To a new customer, a quiet profile can look like a closed business.' },
  { title: 'Invisible on Google Maps', body: 'When someone nearby searches for what you do, your competitors appear on the map and you do not.' },
];
