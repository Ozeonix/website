import type { MarketCode } from "./markets.ts";

export type PublishedLocaleSlug = "en" | "en-np";
export type LegacyMarketSlug = "np" | "in" | "global";

export interface LocaleConfig {
  slug: PublishedLocaleSlug;
  marketCode: MarketCode;
  hrefLang: string;
  htmlLang: string;
  ogLocale: string;
  label: string;
  regionName: string;
  currency: "USD" | "NPR";
  isDefault: boolean;
  published: true;
  keywordsFocus: string;
  seo: {
    homeTitle: string;
    homeDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    servicesTitle: string;
    servicesDescription: string;
    contactTitle: string;
    contactDescription: string;
  };
}

export interface PlannedLocaleConfig {
  slug: string;
  hrefLang: string;
  label: string;
  published: false;
  reason: string;
}

/**
 * Published locales with genuine business relevance and differentiated content.
 * Additional locales must only be promoted here once localized content and operations exist.
 */
export const PUBLISHED_LOCALES: Record<PublishedLocaleSlug, LocaleConfig> = {
  en: {
    slug: "en",
    marketCode: "GLOBAL",
    hrefLang: "en",
    htmlLang: "en",
    ogLocale: "en_US",
    label: "Global English",
    regionName: "International",
    currency: "USD",
    isDefault: true,
    published: true,
    keywordsFocus:
      "custom software development studio, international CRM ERP SaaS engineering, Flutter mobile apps",
    seo: {
      homeTitle: "Custom CRM, ERP, LMS, Web & Mobile Development | Ozeonix Infinity",
      homeDescription:
        "Ozeonix Infinity is an international software engineering studio building custom CRM, ERP, LMS, websites and Flutter mobile apps for ambitious businesses worldwide.",
      aboutTitle: "About Ozeonix Infinity | Global Software Engineering Studio",
      aboutDescription:
        "Discover how Ozeonix Infinity partners with startups, enterprises and institutions worldwide to design and build reliable custom web, mobile, CRM and ERP systems.",
      servicesTitle: "Custom Software, CRM, ERP & Mobile App Services | Ozeonix Infinity",
      servicesDescription:
        "Full-stack custom software engineering in USD for global teams: tailored CRM platforms, modular ERP systems, LMS portals, Flutter mobile apps and AI workflows.",
      contactTitle: "Contact Ozeonix Infinity | Global Software Consultation",
      contactDescription:
        "Start a custom CRM, ERP, LMS, web or mobile app project with our international engineering desk. Fast scope, clear milestones and USD invoicing.",
    },
  },
  "en-np": {
    slug: "en-np",
    marketCode: "NP",
    hrefLang: "en-NP",
    htmlLang: "en-NP",
    ogLocale: "en_NP",
    label: "Nepal English",
    regionName: "Nepal",
    currency: "NPR",
    isDefault: false,
    published: true,
    keywordsFocus:
      "software development company in Nepal, school and college ERP Nepal, eSewa integration, CRM Nepal",
    seo: {
      homeTitle:
        "Software Development Company in Nepal | ERP, CRM & Mobile Apps | Ozeonix Infinity",
      homeDescription:
        "Custom CRM, school and college ERP, LMS, eSewa-ready web platforms and Flutter mobile apps crafted for Nepalese institutions, startups and growing enterprises.",
      aboutTitle: "About Ozeonix Infinity Nepal | Technology Studio in Janakpur",
      aboutDescription:
        "Meet Ozeonix Infinity in Nepal: engineering reliable school ERPs, business CRMs, and web/mobile platforms for Nepalese organizations and worldwide clients.",
      servicesTitle: "Software Development Services in Nepal (NPR / eSewa) | Ozeonix Infinity",
      servicesDescription:
        "Explore custom websites, school & college ERP systems, eSewa payment integration, CRM platforms and Flutter apps tailored for Nepalese businesses in NPR.",
      contactTitle: "Contact Ozeonix Infinity Nepal | Janakpur Office & WhatsApp Desk",
      contactDescription:
        "Speak with our Nepal engineering team in Janakpur or on WhatsApp (+977 9769294624) for custom ERP, CRM, LMS, web and mobile app projects in NPR.",
    },
  },
};

export const PUBLISHED_LOCALE_SLUGS: PublishedLocaleSlug[] = ["en", "en-np"];
export const DEFAULT_LOCALE_SLUG: PublishedLocaleSlug = "en";

/**
 * Scalable registry blueprint for future markets (intentionally unpublished to avoid empty/doorway pages).
 */
export const PLANNED_EXPANSION_LOCALES: PlannedLocaleConfig[] = [
  {
    slug: "en-us",
    hrefLang: "en-US",
    label: "United States English",
    published: false,
    reason: "Awaiting US-specific compliance, time-zone SLA & commercial case studies",
  },
  {
    slug: "en-gb",
    hrefLang: "en-GB",
    label: "United Kingdom English",
    published: false,
    reason: "Awaiting UK GDPR & sterling-specific commercial copy",
  },
  {
    slug: "en-in",
    hrefLang: "en-IN",
    label: "India English",
    published: false,
    reason: "Paused per business policy while operations remain registered in Nepal",
  },
  {
    slug: "ne-np",
    hrefLang: "ne-NP",
    label: "Nepali (नेपाली)",
    published: false,
    reason: "Awaiting full human-reviewed Nepali content translation across all core pages",
  },
  {
    slug: "de-de",
    hrefLang: "de-DE",
    label: "Germany German",
    published: false,
    reason: "Awaiting native German copy and DACH engineering offerings",
  },
  {
    slug: "fr-fr",
    hrefLang: "fr-FR",
    label: "France French",
    published: false,
    reason: "Awaiting native French copy and regional offerings",
  },
  {
    slug: "ja-jp",
    hrefLang: "ja-JP",
    label: "Japan Japanese",
    published: false,
    reason: "Awaiting native Japanese copy and regional offerings",
  },
];

const LEGACY_REDIRECT_MAP: Record<LegacyMarketSlug, PublishedLocaleSlug> = {
  np: "en-np",
  in: "en",
  global: "en",
};

export function isPublishedLocaleSlug(slug: string | undefined): slug is PublishedLocaleSlug {
  if (!slug) return false;
  const lower = slug.toLowerCase();
  return lower === "en" || lower === "en-np";
}

export function getLegacyRedirectLocale(slug: string | undefined): PublishedLocaleSlug | null {
  if (!slug) return null;
  const lower = slug.toLowerCase() as LegacyMarketSlug;
  return LEGACY_REDIRECT_MAP[lower] || null;
}

export function isLocaleOrLegacySlug(slug: string | undefined): boolean {
  return isPublishedLocaleSlug(slug) || getLegacyRedirectLocale(slug) !== null;
}

export function normalizeLocaleSlug(slug: string | undefined): PublishedLocaleSlug {
  if (!slug) return DEFAULT_LOCALE_SLUG;
  const lower = slug.toLowerCase();
  if (lower === "en-np" || lower === "np") return "en-np";
  return "en";
}

export function getLocaleConfig(slugOrCode: string | undefined): LocaleConfig {
  const lower = (slugOrCode || "").toLowerCase();
  if (lower === "en-np" || lower === "np") {
    return PUBLISHED_LOCALES["en-np"];
  }
  return PUBLISHED_LOCALES.en;
}

export function marketCodeToLocaleSlug(marketCode: string | undefined): PublishedLocaleSlug {
  return (marketCode || "").toUpperCase() === "NP" ? "en-np" : "en";
}

export function localeSlugToMarketCode(slug: string | undefined): MarketCode {
  return normalizeLocaleSlug(slug) === "en-np" ? "NP" : "GLOBAL";
}

export function detectLocaleFromPath(pathname: string | undefined): PublishedLocaleSlug {
  if (!pathname) return DEFAULT_LOCALE_SLUG;
  const match = pathname.match(/^\/(en-np|en|np|in|global)(?:\/|$)/i);
  if (!match) return DEFAULT_LOCALE_SLUG;
  return normalizeLocaleSlug(match[1]);
}
