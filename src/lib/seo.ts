import { getMarketConfig, type MarketCode } from "../config/markets.ts";
import { getLocaleConfig, PUBLISHED_LOCALES, type PublishedLocaleSlug } from "../config/locales.ts";
import { resolveSocialMetadata, SITE_SOCIAL_DEFAULTS } from "../config/social-metadata.ts";

export interface HreflangLink {
  rel: "alternate";
  hrefLang: string;
  href: string;
}

export interface CanonicalLink {
  rel: "canonical";
  href: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export const BASE_URL = "https://ozeonix.com";
export const DEFAULT_OG_IMAGE = SITE_SOCIAL_DEFAULTS.defaultImage;

const REGIONAL_BASE_PATHS = new Set(["/", "/about", "/services", "/contact"]);

/**
 * Normalizes a path by removing any locale (/en, /en-np) or legacy (/np, /in, /global) prefix.
 */
export function normalizePathWithoutMarket(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const stripped = clean.replace(/^\/(en-np|en|np|in|global)(?=\/|$)/i, "");
  return stripped === "" ? "/" : stripped;
}

/**
 * Returns true when a normalized path has dedicated localized route variants (/en and /en-np).
 */
export function hasRegionalVariants(path: string): boolean {
  return REGIONAL_BASE_PATHS.has(normalizePathWithoutMarket(path));
}

/**
 * Generates reciprocal hreflang links for published locales (/en, /en-np) and x-default (/en),
 * or safe self-referencing en / x-default alternates for non-localized global routes.
 */
export function buildHreflangLinks(path: string): HreflangLink[] {
  const norm = normalizePathWithoutMarket(path);
  const suffix = norm === "/" ? "" : norm;

  if (!hasRegionalVariants(norm)) {
    return [
      {
        rel: "alternate",
        hrefLang: "en",
        href: `${BASE_URL}${norm}`,
      },
      {
        rel: "alternate",
        hrefLang: "x-default",
        href: `${BASE_URL}${norm}`,
      },
    ];
  }

  return [
    {
      rel: "alternate",
      hrefLang: "en",
      href: `${BASE_URL}/en${suffix}`,
    },
    {
      rel: "alternate",
      hrefLang: "en-NP",
      href: `${BASE_URL}/en-np${suffix}`,
    },
    {
      rel: "alternate",
      hrefLang: "x-default",
      href: `${BASE_URL}/en${suffix}`,
    },
  ];
}

/**
 * Generates canonical link for a given route path.
 */
export function buildCanonicalLink(path: string): CanonicalLink {
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  const clean = withSlash.length > 1 ? withSlash.replace(/\/+$/, "") : withSlash;
  return {
    rel: "canonical",
    href: `${BASE_URL}${clean}`,
  };
}

/**
 * Generates a valid Schema.org BreadcrumbList JSON-LD object.
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : `${BASE_URL}${item.path}`,
    })),
  };
}

export interface SeoHeadInput {
  path: string;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogLocale?: string;
  contentLanguage?: string;
  type?: string;
  robots?: string;
  includeHreflang?: boolean;
  extraLinks?: Array<Record<string, string>>;
  jsonLd?: Array<Record<string, unknown>>;
}

/**
 * Centralized SEO & Open Graph head builder for TanStack Router routes.
 */
export function buildSeoHead({
  path,
  title,
  description,
  ogTitle,
  ogDescription,
  ogImage,
  ogImageAlt,
  ogLocale = "en_US",
  contentLanguage = "en",
  type,
  robots,
  includeHreflang = true,
  extraLinks = [],
  jsonLd = [],
}: SeoHeadInput) {
  const canonical = buildCanonicalLink(path);
  const hreflangs = includeHreflang ? buildHreflangLinks(path) : [];
  const social = resolveSocialMetadata({
    path,
    seoTitle: title,
    seoDescription: description,
    ogTitle,
    ogDescription,
    ogImage,
    ogImageAlt,
    type,
  });

  const alternateOgLocales = hasRegionalVariants(path)
    ? Object.values(PUBLISHED_LOCALES)
        .map((loc) => loc.ogLocale)
        .filter((loc) => loc !== ogLocale)
    : [];

  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { httpEquiv: "content-language", content: contentLanguage },
    { property: "og:site_name", content: social.siteName },
    { property: "og:title", content: social.title },
    { property: "og:description", content: social.description },
    { property: "og:type", content: social.type },
    { property: "og:url", content: canonical.href },
    { property: "og:locale", content: ogLocale },
    ...alternateOgLocales.map((alt) => ({ property: "og:locale:alternate", content: alt })),
    { property: "og:image", content: social.image },
    { property: "og:image:secure_url", content: social.image },
    { property: "og:image:type", content: social.imageType },
    { property: "og:image:width", content: social.imageWidth },
    { property: "og:image:height", content: social.imageHeight },
    { property: "og:image:alt", content: social.imageAlt },
    { name: "twitter:card", content: social.twitterCard },
    { name: "twitter:title", content: social.title },
    { name: "twitter:description", content: social.description },
    { name: "twitter:image", content: social.image },
    { name: "twitter:image:alt", content: social.imageAlt },
  ];

  if (robots) {
    meta.push({ name: "robots", content: robots });
  }

  const head: {
    meta: Array<Record<string, string>>;
    links: Array<CanonicalLink | HreflangLink | Record<string, string>>;
    scripts?: Array<{ type: string; children: string }>;
  } = {
    meta,
    links: [canonical, ...hreflangs, ...extraLinks],
  };

  if (jsonLd.length > 0) {
    head.scripts = jsonLd.map((block) => ({
      type: "application/ld+json",
      children: JSON.stringify(block),
    }));
  }

  return head;
}

/**
 * Helper to build TanStack Router head configuration for a published locale (/en, /en-np).
 */
export function buildLocaleHead({
  path,
  localeSlug,
  title,
  description,
  ogTitle,
  ogDescription,
  ogImage,
  ogImageAlt,
  extraLinks = [],
  jsonLd = [],
}: {
  path: string;
  localeSlug: PublishedLocaleSlug;
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  extraLinks?: Array<Record<string, string>>;
  jsonLd?: Array<Record<string, unknown>>;
}) {
  const locale = getLocaleConfig(localeSlug);
  const norm = normalizePathWithoutMarket(path);
  const pageTitle =
    title ||
    (norm === "/about"
      ? locale.seo.aboutTitle
      : norm === "/services"
        ? locale.seo.servicesTitle
        : norm === "/contact"
          ? locale.seo.contactTitle
          : locale.seo.homeTitle);
  const pageDesc =
    description ||
    (norm === "/about"
      ? locale.seo.aboutDescription
      : norm === "/services"
        ? locale.seo.servicesDescription
        : norm === "/contact"
          ? locale.seo.contactDescription
          : locale.seo.homeDescription);

  return buildSeoHead({
    path,
    title: pageTitle,
    description: pageDesc,
    ogTitle,
    ogDescription,
    ogImage,
    ogImageAlt,
    ogLocale: locale.ogLocale,
    contentLanguage: locale.htmlLang,
    extraLinks,
    jsonLd,
  });
}

/**
 * Backwards-compatible wrapper that builds market head metadata aligned to active locales.
 */
export function buildMarketHead({
  path,
  marketCode,
  title,
  description,
  extraLinks = [],
  jsonLd = [],
}: {
  path: string;
  marketCode?: MarketCode;
  title?: string;
  description?: string;
  extraLinks?: Array<Record<string, string>>;
  jsonLd?: Array<Record<string, unknown>>;
}) {
  const localeSlug: PublishedLocaleSlug = marketCode === "NP" ? "en-np" : "en";
  const market = marketCode ? getMarketConfig(marketCode) : null;
  const locale = getLocaleConfig(localeSlug);

  return buildSeoHead({
    path,
    title: title || locale.seo.homeTitle || market?.metaTitle || "Ozeonix Infinity",
    description: description || locale.seo.homeDescription || market?.metaDesc || "",
    ogLocale: locale.ogLocale,
    contentLanguage: locale.htmlLang,
    extraLinks,
    jsonLd,
  });
}
