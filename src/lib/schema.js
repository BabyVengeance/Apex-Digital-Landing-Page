import { SITE_URL, org, socials } from '../data/site.js';

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const FOUNDER_ID = `${SITE_URL}/about/#rohan-ramlall`;

export const abs = (path) => new URL(path, SITE_URL).href;

function organization() {
  return {
    '@type': ['ProfessionalService', 'Organization'],
    '@id': ORG_ID,
    name: org.name,
    legalName: org.legalName,
    alternateName: ['Apex Digital', 'Apex Digital South Africa'],
    slogan: org.oneLiner,
    description:
      'Apex Digital SA is a Durban-based digital marketing, website development, SEO and AI automation agency working as a growth partner for South African and international businesses. It audits a business\'s whole online presence, fixes where clients are being lost (website, SEO, ads, social media, content, automation, reviews and brand) and runs it every month under one team and one invoice.',
    url: `${SITE_URL}/`,
    logo: abs('/assets/images/logo-dark.webp'),
    image: abs('/assets/images/logo-dark.webp'),
    email: org.email,
    telephone: '+27695224226',
    foundingDate: '2026',
    identifier: { '@type': 'PropertyValue', propertyID: 'CIPC company registration number', value: org.registration },
    address: { '@type': 'PostalAddress', addressLocality: 'Durban', addressRegion: 'KwaZulu-Natal', addressCountry: 'ZA' },
    areaServed: [
      { '@type': 'City', name: 'Durban' },
      { '@type': 'AdministrativeArea', name: 'KwaZulu-Natal' },
      { '@type': 'Country', name: 'South Africa' },
    ],
    founder: { '@id': FOUNDER_ID },
    employee: [{ '@id': FOUNDER_ID }],
    knowsAbout: [
      'Digital marketing', 'Website development', 'Web development', 'Website design', 'Search engine optimization', 'Search engine optimisation', 'Local SEO', 'Google Business Profile', 'AI search visibility',
      'Social media marketing', 'Social media content creation', 'Pay-per-click advertising', 'Google Ads', 'Meta advertising', 'Marketing automation', 'AI chatbots', 'WhatsApp automation', 'Online reviews', 'Brand identity', 'POPIA',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: org.email,
      telephone: '+27695224226',
      areaServed: 'ZA',
      availableLanguage: ['en'],
    },
    sameAs: [...socials.map((s) => s.href), org.gbpEntity],
  };
}

function founder() {
  return {
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: org.founder,
    jobTitle: 'Founder and director',
    worksFor: { '@id': ORG_ID },
    url: abs('/about/'),
  };
}

function website() {
  return { '@type': 'WebSite', '@id': SITE_ID, url: `${SITE_URL}/`, name: org.name, inLanguage: 'en-ZA', publisher: { '@id': ORG_ID } };
}

/**
 * Builds the page @graph. Only real, visible facts go in.
 * opts: { path, title, description, pageType, breadcrumbs: [{name, path}], service, faqs, article, itemList }
 */
export function buildGraph(opts) {
  const url = abs(opts.path);
  const pageId = `${url}#webpage`;
  const graph = [organization(), founder(), website()];

  const page = {
    '@type': opts.pageType || 'WebPage',
    '@id': pageId,
    url,
    name: opts.title,
    description: opts.description,
    inLanguage: 'en-ZA',
    isPartOf: { '@id': SITE_ID },
    about: { '@id': ORG_ID },
  };
  if (opts.dateModified) page.dateModified = opts.dateModified;

  if (opts.breadcrumbs?.length) {
    const crumbId = `${url}#breadcrumb`;
    page.breadcrumb = { '@id': crumbId };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': crumbId,
      itemListElement: [{ name: 'Home', path: '/' }, ...opts.breadcrumbs].map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: abs(c.path),
      })),
    });
  }
  graph.push(page);

  if (opts.service) {
    graph.push({
      '@type': 'Service',
      '@id': `${url}#service`,
      name: opts.service.name,
      serviceType: opts.service.type || opts.service.name,
      description: opts.service.description,
      provider: { '@id': ORG_ID },
      ...(opts.service.audience ? { audience: { '@type': 'BusinessAudience', audienceType: opts.service.audience } } : {}),
      areaServed: [{ '@type': 'City', name: 'Durban' }, { '@type': 'Country', name: 'South Africa' }],
      url,
    });
    page.mainEntity = { '@id': `${url}#service` };
  }

  if (opts.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: { '@id': pageId },
      mainEntity: opts.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  if (opts.article) {
    graph.push({
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: opts.title.replace(/ \| Apex Digital SA$/, ''),
      description: opts.description,
      datePublished: opts.article.published,
      dateModified: opts.article.updated || opts.article.published,
      author: { '@id': FOUNDER_ID },
      publisher: { '@id': ORG_ID },
      mainEntityOfPage: { '@id': pageId },
      image: abs(opts.ogImage || '/assets/og/default.png'),
      inLanguage: 'en-ZA',
    });
  }

  if (opts.itemList?.length) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#list`,
      itemListElement: opts.itemList.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, url: item.url })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
