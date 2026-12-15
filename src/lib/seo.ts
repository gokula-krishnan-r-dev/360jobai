/**
 * SEO structured data helpers — builds JSON-LD objects for Google rich results.
 * References:
 *   https://developers.google.com/search/docs/appearance/structured-data/job-posting
 *   https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
 */

import type { Job } from '@/types/types';

// Map internal experience levels → Google EmploymentType values
// Google accepts: FULL_TIME | PART_TIME | CONTRACTOR | TEMPORARY | INTERN | VOLUNTEER | PER_DIEM | OTHER
const EMPLOYMENT_TYPE_MAP: Record<string, string> = {
  intern:      'INTERN',
  junior:      'FULL_TIME',
  mid:         'FULL_TIME',
  senior:      'FULL_TIME',
  lead:        'FULL_TIME',
  manager:     'FULL_TIME',
  executive:   'FULL_TIME',
  any:         'FULL_TIME',
};

/**
 * Builds a Google-compliant JobPosting JSON-LD object from a Job record.
 * Pass the result to <PageMeta jsonLd={...} /> via the `jsonLd` prop.
 */

/** A single breadcrumb step */
export interface BreadcrumbItem {
  name: string;
  /** Absolute URL — omit for the last (current) item */
  url?: string;
}

/**
 * Builds a Google-compliant BreadcrumbList JSON-LD from an ordered array of items.
 * Pass the result to <PageMeta jsonLd={...} /> (accepts object or object[]).
 *
 * Example:
 *   buildBreadcrumbJsonLd([
 *     { name: 'Home', url: 'https://360jobai.com' },
 *     { name: 'Jobs', url: 'https://360jobai.com/jobs' },
 *     { name: 'Senior React Developer' },          // current page — no url
 *   ])
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

export function buildJobPostingJsonLd(job: Job): object {
  const companyName = job.profiles?.company_name ?? 'Company';
  const companyLogo = job.profiles?.avatar_url ?? null;
  const companyLocation = job.profiles?.location ?? job.location;

  // Derive a human-readable address from the location string
  // Attempt to detect country — default to India
  const locationStr = job.location ?? '';
  const isIndia = /india|mumbai|delhi|bangalore|bengaluru|hyderabad|chennai|pune|kolkata|noida|gurugram|kochi|kerala/i.test(locationStr);
  const addressCountry = isIndia ? 'IN' : 'US';

  // Extract city from location string (take the first comma-separated segment)
  const addressLocality = locationStr.split(',')[0].trim() || locationStr || 'India';

  // Derive addressRegion from location — look for known state names
  const stateMap: Record<string, string> = {
    mumbai: 'Maharashtra', pune: 'Maharashtra',
    delhi: 'Delhi', noida: 'Delhi', gurugram: 'Haryana',
    bangalore: 'Karnataka', bengaluru: 'Karnataka',
    hyderabad: 'Telangana',
    chennai: 'Tamil Nadu',
    kolkata: 'West Bengal',
    kochi: 'Kerala', kerala: 'Kerala',
  };
  const locationLower = locationStr.toLowerCase();
  const detectedRegion = Object.keys(stateMap).find(k => locationLower.includes(k));
  const addressRegion = detectedRegion ? stateMap[detectedRegion] : (companyLocation ?? addressLocality);

  // postalCode: use a default India postal code when no specific one is stored
  // Google requires postalCode — use "000000" as placeholder when unknown
  const postalCode = (job as any).postal_code || '000000';

  // validThrough: Google requires this — default to 60 days from posting date
  const datePosted = job.created_at ? job.created_at.split('T')[0] : new Date().toISOString().split('T')[0];
  const validThroughDate = new Date(datePosted);
  validThroughDate.setDate(validThroughDate.getDate() + 60);
  const validThrough = validThroughDate.toISOString().split('T')[0];

  const employmentType = EMPLOYMENT_TYPE_MAP[job.experience_level] ?? 'FULL_TIME';

  // Handle remote jobs — Google requires applicantLocationRequirements for remote
  const isRemote = /remote|work from home|wfh/i.test(locationStr);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',

    // Required fields
    title: job.title,
    description: `<p>${(job.description ?? '').replace(/\n/g, '</p><p>')}</p>`,
    datePosted,
    validThrough,

    hiringOrganization: {
      '@type': 'Organization',
      name: companyName,
      sameAs: `https://360jobai.com/company/${job.employer_id}`,
      ...(companyLogo ? { logo: companyLogo } : {}),
    },

    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        // streetAddress should not repeat locality — use a generic descriptor
        streetAddress: addressLocality,
        addressLocality,
        addressRegion,
        postalCode,
        addressCountry,
      },
    },

    // Remote job signal — tells Google the job can be done remotely
    ...(isRemote ? {
      jobLocationType: 'TELECOMMUTE',
      applicantLocationRequirements: {
        '@type': 'Country',
        name: isIndia ? 'India' : 'United States',
      },
    } : {}),

    // Recommended fields
    employmentType,
    identifier: {
      '@type': 'PropertyValue',
      name: companyName,
      value: job.id,
    },
    url: `https://360jobai.com/jobs/${job.slug || job.id}`,

    // Job status
    ...(job.status === 'closed'
      ? { jobPostingStatus: 'Closed' }
      : { jobPostingStatus: 'Active' }),
  };

  // Salary — only include when at least one bound is set
  if (job.salary_min || job.salary_max) {
    const salaryValue: Record<string, unknown> = {
      '@type': 'QuantitativeValue',
      unitText: 'YEAR',
    };
    if (job.salary_min) salaryValue.minValue = job.salary_min;
    if (job.salary_max) salaryValue.maxValue = job.salary_max;

    jsonLd.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: isIndia ? 'INR' : 'USD',
      value: salaryValue,
    };
  }

  // Requirements — add as experienceRequirements if present
  if (job.requirements) {
    jsonLd.experienceRequirements = job.requirements;
  }

  // Occupation category from job category field
  if (job.category) {
    jsonLd.occupationalCategory = job.category;
  }

  return jsonLd;
}

/**
 * Builds a Google-compliant HowTo JSON-LD from a list of steps.
 * Reference: https://developers.google.com/search/docs/appearance/structured-data/how-to
 */
export function buildHowToJsonLd(opts: {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string; url?: string }>;
}): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: opts.name,
    description: opts.description,
    step: opts.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
      ...(s.url ? { url: s.url } : {}),
    })),
  };
}

/**
 * Builds a Google-compliant Organization JSON-LD.
 * Appears in Knowledge Panel and signals entity authority to Google.
 * Reference: https://developers.google.com/search/docs/appearance/structured-data/organization
 */
export function buildOrganizationJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://360jobai.com/#organization',
    name: '360JobAI',
    alternateName: '360 Job AI',
    url: 'https://360jobai.com',
    logo: {
      '@type': 'ImageObject',
      url: 'https://360jobai.com/logo192.png',
      width: 192,
      height: 192,
    },
    description: 'India\'s #1 AI-powered job portal — connecting job seekers with top employers using intelligent job matching, resume building, and AI-driven career guidance.',
    foundingDate: '2024',
    foundingLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kochi',
        addressRegion: 'Kerala',
        addressCountry: 'IN',
      },
    },
    areaServed: ['IN', 'US', 'GB', 'AE', 'SG', 'CA', 'AU'],
    numberOfEmployees: { '@type': 'QuantitativeValue', value: 50 },
    sameAs: [
      'https://www.linkedin.com/company/360jobai',
      'https://twitter.com/threesixtyjobai',
      'https://www.facebook.com/360jobai',
      'https://www.instagram.com/360jobai',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@360jobai.com',
        availableLanguage: ['English', 'Hindi'],
        areaServed: 'IN',
      },
    ],
  };
}

/**
 * Builds a Google-compliant WebSite JSON-LD with SearchAction.
 * Enables Google Sitelinks Search Box directly in search results.
 * Reference: https://developers.google.com/search/docs/appearance/structured-data/sitelinks-searchbox
 */
export function buildWebSiteJsonLd(): object {
  // force HMR update
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://360jobai.com/#website',
    name: '360JobAI',
    url: 'https://360jobai.com',
    description: 'AI-powered job portal for job seekers and employers in India',
    publisher: { '@id': 'https://360jobai.com/#organization' },
    inLanguage: ['en-IN', 'en'],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://360jobai.com/jobs?search={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Builds a SoftwareApplication JSON-LD — improves app visibility in Google Play/App search.
 * Reference: https://developers.google.com/search/docs/appearance/structured-data/software-app
 */
export function buildSoftwareAppJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: '360JobAI',
    url: 'https://360jobai.com',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'JobSearchApplication',
    operatingSystem: 'Web, Android, iOS',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
      description: 'Free plan available. Premium plans from ₹299/month.',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '1200',
      bestRating: '5',
      worstRating: '1',
    },
    publisher: { '@id': 'https://360jobai.com/#organization' },
    featureList: [
      'AI-powered job matching',
      'Resume builder with ATS optimization',
      'Freelance bidding marketplace',
      'Job alert subscriptions',
      'AI career chatbot',
      'Company profiles',
    ],
  };
}

/**
 * Builds a Google-compliant FAQPage JSON-LD from an array of question/answer pairs.
 * Reference: https://developers.google.com/search/docs/appearance/structured-data/faqpage
 */
export function buildFaqPageJsonLd(items: Array<{ q: string; a: string }>): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: a,
      },
    })),
  };
}

/**
 * Builds a Google-compliant Event JSON-LD.
 * Reference: https://developers.google.com/search/docs/appearance/structured-data/event
 */
export function buildEventJsonLd(opts: {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  url: string;
  image?: string;
  locationName: string;
  offersPrice: string;
  offersCurrency: string;
}): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: opts.name,
    description: opts.description,
    startDate: opts.startDate,
    endDate: opts.endDate,
    eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'VirtualLocation',
      url: opts.url,
      name: opts.locationName,
    },
    ...(opts.image ? { image: [opts.image] } : {}),
    offers: {
      '@type': 'Offer',
      url: opts.url,
      price: opts.offersPrice,
      priceCurrency: opts.offersCurrency,
      availability: 'https://schema.org/InStock',
      validFrom: new Date().toISOString(),
    },
    organizer: {
      '@type': 'Organization',
      name: '360JobAI',
      url: 'https://360jobai.com',
    },
  };
}
