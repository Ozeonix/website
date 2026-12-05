import { getMarketConfig, type MarketCode } from "../config/markets.ts";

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
export const DEFAULT_OG_IMAGE = `${BASE_URL}/assets/og-image.png`;

const REGIONAL_BASE_PATHS = new Set(["/", "/about", "/services", "/contact"]);

/**
 * Normalizes a path by removing any /np, /in, or /global market prefix.
 */
export function normalizePathWithoutMarket(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const stripped = clean.replace(/^\/(np|in|global)/i, "");
  return stripped === "" ? "/" : stripped;
}

/**
 * Returns true when a normalized path has dedicated /np, /in, and /global route variants.
 */
export function hasRegionalVariants(path: string): boolean {
  return REGIONAL_BASE_PATHS.has(normalizePathWithoutMarket(path));
}

/**
 * Generates reciprocal hreflang links for routes with regional variants,
 * or safe self-referencing en / x-default alternates for non-regional routes.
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
      hrefLang: "en-NP",
      href: `${BASE_URL}/np${suffix}`,
    },
    {
      rel: "alternate",
      hrefLang: "en-IN",
      href: `${BASE_URL}/in${suffix}`,
    },
    {
      rel: "alternate",
      hrefLang: "en",
      href: `${BASE_URL}/global${suffix}`,
    },
    {
      rel: "alternate",
      hrefLang: "x-default",
      href: `${BASE_URL}${norm}`,
    },
  ];
}

/**
 * Generates canonical link for a given route path.
 */
export function buildCanonicalLink(path: string): CanonicalLink {
  const clean = path.startsWith("/") ? path : `/${path}`;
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
  ogLocale?: string;
  type?: string;
  robots?: string;
  includeHreflang?: boolean;
  extraLinks?: Array<Record<string, string>>;
  jsonLd?: Array<Record<string, unknown>>;
}

/**
 * Centralized SEO head builder for TanStack Router routes.
 */
export function buildSeoHead({
  path,
  title,
  description,
  ogTitle,
  ogDescription,
  ogImage = DEFAULT_OG_IMAGE,
  ogLocale = "en_US",
  type = "website",
  robots,
  includeHreflang = true,
  extraLinks = [],
  jsonLd = [],
}: SeoHeadInput) {
  const canonical = buildCanonicalLink(path);
  const hreflangs = includeHreflang ? buildHreflangLinks(path) : [];
  const socialTitle = ogTitle || title;
  const socialDesc = ogDescription || description;

  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: socialTitle },
    { property: "og:description", content: socialDesc },
    { property: "og:type", content: type },
    { property: "og:url", content: canonical.href },
    { property: "og:locale", content: ogLocale },
    { property: "og:image", content: ogImage },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    {
      property: "og:image:alt",
      content: "Ozeonix Infinity - Custom CRM, ERP, LMS, Web & Mobile Apps",
    },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: socialTitle },
    { name: "twitter:description", content: socialDesc },
    { name: "twitter:image", content: ogImage },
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
 * Helper to build TanStack Router head configuration with international SEO metadata.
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
  const market = marketCode ? getMarketConfig(marketCode) : null;
  const pageTitle = title || market?.metaTitle || "Ozeonix Infinity | Global Technology Company";
  const pageDesc =
    description ||
    market?.metaDesc ||
    "Custom CRM, ERP, LMS, web and mobile app development company.";
  const ogLocale = marketCode === "NP" ? "en_NP" : marketCode === "IN" ? "en_IN" : "en_US";

  return buildSeoHead({
    path,
    title: pageTitle,
    description: pageDesc,
    ogLocale,
    extraLinks,
    jsonLd,
  });
}
