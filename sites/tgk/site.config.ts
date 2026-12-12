/**
 * The Graphic Kings Site Configuration
 */

import type { BaseSiteConfig } from '@platform/core-components/types/site-config';
import type { BusinessConfig, LocalBusinessSchemaOptions } from '@platform/core-components';

export interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
}

export interface CTAConfig {
  primary: {
    label: string;
    href: string;
  };
  phone: {
    show: boolean;
    label?: string;
  };
}

export interface FooterConfig {
  showServices: boolean;
  showLocations: boolean;
  maxServices: number;
  maxLocations: number;
  copyright: string;
  builtBy?: {
    name: string;
    url: string;
  };
  /** Address as the footer prints it, one entry per line. */
  addressLines?: string[];
  /** Opening hours as the footer prints them. */
  hours?: Array<{ days: string; time: string }>;
  /** Sister companies shown in the footer logo row; `current` marks this site. */
  kingsFamily?: Array<{
    name: string;
    label: string;
    href: string;
    logo: 'tgk' | 'ttk' | 'tck';
    alt: string;
    current?: boolean;
  }>;
  /** Fine-print disclaimer line in the footer legal row. */
  disclaimer?: string;
}

export interface CredentialStat {
  value: string;
  label: string;
  description?: string;
}

export interface Certification {
  name: string;
  description: string;
  icon?: string;
}

export interface CredentialsConfig {
  yearEstablished: string;
  stats: CredentialStat[];
  certifications: Certification[];
  insurance?: {
    amount: string;
    type: string;
  };
}

export interface ServiceAreaRegion {
  name: string;
  slug: string;
  towns: Array<{ name: string; slug: string }>;
}

export interface SiteConfig extends BaseSiteConfig {
  /** Site name and branding */
  name: string;
  tagline: string;
  url: string;

  /** Business information */
  business: {
    name: string;
    legalName: string;
    type: 'LocalBusiness' | 'ProfessionalService' | 'HomeAndConstructionBusiness';
    phone: string;
    email: string;
    address: {
      street: string;
      city: string;
      region: string;
      postalCode: string;
      country: string;
    };
    hours: {
      monday: string;
      tuesday: string;
      wednesday: string;
      thursday: string;
      friday: string;
      saturday: string;
      sunday: string;
    };
    socialMedia: {
      facebook?: string;
      twitter?: string;
      instagram?: string;
      linkedin?: string;
    };
    geo?: {
      latitude: number;
      longitude: number;
    };
  };

  /** Navigation configuration */
  navigation: {
    main: NavItem[];
  };

  /** Call-to-action configuration */
  cta: CTAConfig;

  /** Footer configuration */
  footer: FooterConfig;

  /** Credentials and accreditations */
  credentials: CredentialsConfig;

  /** Service areas */
  serviceAreas: string[];

  /** Service area regions for dropdown navigation (optional) */
  serviceAreaRegions?: ServiceAreaRegion[];

  /** Featured services */
  services: {
    title: string;
    slug: string;
    description: string;
  }[];

  /** Feature flags */
  features: {
    analytics: boolean;
    consentBanner: boolean;
    contactForm: boolean;
    rateLimit: boolean;
    testimonials: boolean;
    blog: boolean;
  };

  /** Schema.org business configuration */
  schema: {
    businessConfig: BusinessConfig;
    businessType: LocalBusinessSchemaOptions['businessType'];
  };

  /** Optional rich about page content */
  about?: {
    /** Short badges/tags shown in the hero (e.g. "Est. 2009", "Family Business") */
    heroBadges?: string[];
    /** Company founding narrative — each string is a paragraph */
    story?: string[];
    /** Why-choose-us bullet points */
    whyChooseUs?: string[];
    /** Company values shown as a card grid */
    values?: Array<{
      title: string;
      description: string;
    }>;
  };
}

export const siteConfig: SiteConfig = {
  slug: 'tgk',
  // Canonical host is www: the apex is a 308 redirect to it (Vercel project domain setting), so
  // every canonical, sitemap entry and JSON-LD id must use www. Email addresses stay on the apex.
  domain: 'www.thegraphickings.co.uk',
  name: 'The Graphic Kings',
  tagline: 'Signs, graphics and print',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',

  business: {
    name: 'The Graphic Kings',
    legalName: 'The Graphic Kings',
    // schema.org has no sign-shop type in the platform's allowed set; LocalBusiness is the
    // closest accurate generic type.
    type: 'LocalBusiness',
    phone: '01323 589 700',
    email: 'office@thegraphickings.co.uk',
    address: {
      street: 'Unit H2 Chaucer Business Park, Dittons Road',
      city: 'Polegate',
      region: 'East Sussex',
      postalCode: 'BN26',
      country: 'United Kingdom',
    },
    hours: {
      monday: '8:00 AM - 5:00 PM',
      tuesday: '8:00 AM - 5:00 PM',
      wednesday: '8:00 AM - 5:00 PM',
      thursday: '8:00 AM - 5:00 PM',
      friday: '8:00 AM - 5:00 PM',
      saturday: 'By appointment',
      sunday: 'Closed',
    },
    socialMedia: {
      instagram: 'https://www.instagram.com/thegraphickings.co.uk/',
      facebook: 'https://www.facebook.com/Thegraphickings.co.uk',
    },
  },

  navigation: {
    main: [
      // Prototype header order and labels (index.html). Routes per the build brief, Phase 5.
      { label: 'Services', href: '/services' },
      { label: 'Our work', href: '/portfolio' },
      { label: 'Areas', href: '/locations' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
  },

  cta: {
    primary: {
      label: 'Free quote',
      href: '/contact',
    },
    phone: {
      show: true,
      label: 'Call Us',
    },
  },

  footer: {
    showServices: true,
    showLocations: false,
    maxServices: 10,
    maxLocations: 0,
    copyright: 'The Graphic Kings. All rights reserved.',
    // Footer copy below is the prototype footer's (index.html), verbatim.
    addressLines: [
      'Unit H2, Chaucer Business Park,',
      'Dittons Road, Polegate,',
      'East Sussex BN26',
    ],
    hours: [
      { days: 'Mon to Fri', time: '8am to 5pm' },
      { days: 'Saturday', time: 'By appointment' },
      { days: 'Sunday', time: 'Closed' },
    ],
    kingsFamily: [
      {
        name: 'The Graphic Kings',
        label: 'Graphics & print',
        href: '/',
        logo: 'tgk',
        alt: 'The Graphic Kings (this site)',
        current: true,
      },
      {
        name: 'The Tape Kings',
        label: 'Tape shop',
        href: 'https://www.thetapekings.co.uk/',
        logo: 'ttk',
        alt: 'The Tape Kings',
      },
      {
        name: 'The Clothing Kings',
        label: 'Clothing & workwear',
        href: 'https://www.theclothingkings.co.uk/',
        logo: 'tck',
        alt: 'The Clothing Kings',
      },
    ],
    // Replaces the prototype's per-image mock-up tags and hero/services-head lines (decision 2026-12-03).
    disclaimer: 'This site uses AI-generated imagery.',
    builtBy: {
      name: 'Digital Consulting Services Limited',
      url: 'https://www.digitalconsultingservices.co.uk',
    },
  },

  credentials: {
    yearEstablished: '',
    stats: [],
    certifications: [],
  },

  // The 19 towns, in the prototype's display order (index.html .towns / footer .f-towns,
  // build_inner.py locations index). Names match content/locations/*.mdx `name`.
  serviceAreas: [
    'Eastbourne',
    'Hastings',
    'Lewes',
    'Bexhill-on-Sea',
    'Uckfield',
    'Crowborough',
    'Seaford',
    'Hailsham',
    'Newhaven',
    'Polegate',
    'Peacehaven',
    'Battle',
    'St Leonards-on-Sea',
    'Heathfield',
    'Pevensey',
    'Ringmer',
    'Herstmonceux',
    'Wadhurst',
    'Alfriston',
  ],

  services: [],

  features: {
    analytics: false,
    consentBanner: false,
    contactForm: true,
    rateLimit: true,
    testimonials: false,
    blog: false,
  },

  schema: {
    businessType: 'LocalBusiness',
    businessConfig: {
      name: 'The Graphic Kings',
      legalName: 'The Graphic Kings',
      description: 'Signs, graphics and print in Polegate, East Sussex.',
      email: 'office@thegraphickings.co.uk',
      telephone: '+441323589700',
      address: {
        streetAddress: 'Unit H2 Chaucer Business Park, Dittons Road',
        addressLocality: 'Polegate',
        addressRegion: 'East Sussex',
        postalCode: 'BN26',
        addressCountry: 'GB',
      },
      // geo and areaServed copied from sites/mad-graphics/site.config.ts (same business)
      geo: {
        latitude: '50.8161',
        longitude: '0.2372',
      },
      areaServed: ['East Sussex'],
      openingHours: [
        {
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '08:00',
          closes: '17:00',
        },
      ],
      socialProfiles: [
        'https://www.instagram.com/thegraphickings.co.uk/',
        'https://www.facebook.com/Thegraphickings.co.uk',
      ],
    },
  },
};
