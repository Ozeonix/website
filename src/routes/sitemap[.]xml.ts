import { createFileRoute } from "@tanstack/react-router";
import { cacheOrCompute } from "../lib/cache.server";
import type {} from "@tanstack/react-start";
import { PUBLISHED_LOCALE_SLUGS } from "../config/locales.ts";

const BASE_URL = "https://ozeonix.com";

interface SitemapAlternate {
  hreflang: string;
  href: string;
}

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  alternates?: SitemapAlternate[];
}

function localizedPairEntries(
  basePath: "" | "/about" | "/services" | "/contact",
  lastmod: string,
  changefreq: "weekly" | "monthly",
  priority: string,
): SitemapEntry[] {
  const alternates: SitemapAlternate[] = [
    ...PUBLISHED_LOCALE_SLUGS.map((slug) => ({
      hreflang: slug === "en-np" ? "en-NP" : "en",
      href: `${BASE_URL}/${slug}${basePath}`,
    })),
    {
      hreflang: "x-default",
      href: `${BASE_URL}/en${basePath}`,
    },
  ];

  return PUBLISHED_LOCALE_SLUGS.map((slug) => ({
    path: `/${slug}${basePath}`,
    lastmod,
    changefreq,
    priority,
    alternates,
  }));
}

export function buildSitemapXml(): string {
  const entries: SitemapEntry[] = [
    ...localizedPairEntries("", "2026-12-05", "weekly", "1.0"),
    ...localizedPairEntries("/services", "2026-12-05", "weekly", "0.9"),
    ...localizedPairEntries("/about", "2026-12-05", "monthly", "0.8"),
    ...localizedPairEntries("/contact", "2026-12-05", "monthly", "0.8"),

    {
      path: "/services/erp-development",
      lastmod: "2026-12-05",
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      path: "/services/crm-solutions",
      lastmod: "2026-12-05",
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      path: "/services/lms-platforms",
      lastmod: "2026-12-05",
      changefreq: "weekly",
      priority: "0.9",
    },
    { path: "/products", lastmod: "2026-12-05", changefreq: "weekly", priority: "0.9" },
    { path: "/industries", lastmod: "2026-12-05", changefreq: "weekly", priority: "0.8" },
    { path: "/process", lastmod: "2026-12-05", changefreq: "monthly", priority: "0.8" },
    { path: "/portfolio", lastmod: "2026-12-05", changefreq: "weekly", priority: "0.8" },
    { path: "/faq", lastmod: "2026-12-05", changefreq: "monthly", priority: "0.7" },
    { path: "/careers", lastmod: "2026-12-05", changefreq: "weekly", priority: "0.8" },

    {
      path: "/industries/e-commerce",
      lastmod: "2026-12-05",
      changefreq: "monthly",
      priority: "0.7",
    },
    {
      path: "/industries/on-demand",
      lastmod: "2026-12-05",
      changefreq: "monthly",
      priority: "0.7",
    },
    { path: "/industries/fitness", lastmod: "2026-12-05", changefreq: "monthly", priority: "0.7" },
    { path: "/industries/payments", lastmod: "2026-12-05", changefreq: "monthly", priority: "0.7" },
    {
      path: "/industries/entertainment",
      lastmod: "2026-12-05",
      changefreq: "monthly",
      priority: "0.7",
    },
    {
      path: "/industries/education",
      lastmod: "2026-12-05",
      changefreq: "monthly",
      priority: "0.7",
    },
    { path: "/industries/event", lastmod: "2026-12-05", changefreq: "monthly", priority: "0.7" },
    {
      path: "/industries/restaurant",
      lastmod: "2026-12-05",
      changefreq: "monthly",
      priority: "0.7",
    },
    { path: "/industries/health", lastmod: "2026-12-05", changefreq: "monthly", priority: "0.7" },

    { path: "/privacy", lastmod: "2026-12-05", changefreq: "yearly", priority: "0.3" },
    { path: "/terms", lastmod: "2026-12-05", changefreq: "yearly", priority: "0.3" },
    { path: "/refund", lastmod: "2026-12-05", changefreq: "yearly", priority: "0.3" },
    { path: "/cookies", lastmod: "2026-12-05", changefreq: "yearly", priority: "0.3" },
  ];

  const urls = entries.map((e) => {
    const altLines = (e.alternates || []).map(
      (alt) => `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`,
    );
    return [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      ...altLines,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n");
  });

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { value: xml, hit } = await cacheOrCompute(
          "seo:sitemap:xml:v1",
          3600,
          buildSitemapXml,
        );
        return new Response(xml, {
          status: 200,
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600, s-maxage=3600",
            "x-cache": hit ? "HIT" : "MISS",
          },
        });
      },
    },
  },
});
