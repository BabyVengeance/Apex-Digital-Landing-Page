// Apex Growth Engine levels. What each includes only: prices are quoted after the free audit (decision 2026-12-07).
export const tiers = [
  {
    id: 'foundation',
    name: 'Foundation',
    tagline: 'Website and marketing',
    forWho: 'For a business that needs to look credible online and stay visible, without hiring anyone.',
    includes: [
      'A five-page website, with legal pages and a working enquiry form',
      'Domain, hosting, security and upkeep handled by us',
      'Search basics so Google understands what you do and where',
      'Social media marketing planned, made and posted for you',
      'Five changes to your website every month',
    ],
  },
  {
    id: 'velocity',
    name: 'Velocity',
    tagline: 'Plus AI and automation',
    forWho: 'For a business that gets enquiries but loses some to slow replies or admin.',
    includes: [
      'Everything in Foundation',
      'An AI chat assistant that answers enquiries on your website at any hour',
      'One automation for a core task, such as bookings or follow-ups (or more marketing, if that suits you better)',
      'Unlimited website changes, done in order of request',
    ],
  },
  {
    id: 'partner',
    name: 'Partner',
    tagline: 'Plus a plan built around you',
    forWho: 'For a business ready to grow faster, with us acting as its digital department.',
    includes: [
      'Everything in Velocity',
      'A marketing plan built around your goals and your market',
      'An AI assistant that answers on your website, WhatsApp and social channels',
      'Two business automations',
      'Unlimited changes, first in our queue',
    ],
  },
];
