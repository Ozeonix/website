import { test, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("SEO & Search Engine Indexing", () => {
  const rootDir = process.cwd();

  it("sitemap.xml exists and excludes noindex /blog route", () => {
    const sitemapPath = path.join(rootDir, "public", "sitemap.xml");
    assert.ok(fs.existsSync(sitemapPath), "public/sitemap.xml must exist");
    const content = fs.readFileSync(sitemapPath, "utf-8");

    assert.ok(content.includes("<urlset"), "Must be a valid XML urlset");
    assert.ok(
      content.includes("https://ozeonix.com/services/erp-development"),
      "Must include /services/erp-development",
    );
    assert.ok(
      content.includes("https://ozeonix.com/services/crm-solutions"),
      "Must include /services/crm-solutions",
    );
    assert.ok(
      content.includes("https://ozeonix.com/services/lms-platforms"),
      "Must include /services/lms-platforms",
    );
    assert.ok(content.includes("https://ozeonix.com/careers"), "Must include /careers");
    assert.ok(
      content.includes("https://ozeonix.com/industries/e-commerce"),
      "Must include industry slugs",
    );
    assert.strictEqual(
      content.includes("https://ozeonix.com/blog"),
      false,
      "sitemap.xml must not list noindex /blog route",
    );
  });

  it("faq.jsx outputs populated FAQPage JSON-LD mainEntity", () => {
    const faqContent = fs.readFileSync(path.join(rootDir, "src", "routes", "faq.jsx"), "utf-8");
    assert.ok(faqContent.includes('"@type": "FAQPage"'), "Must define FAQPage schema");
    assert.ok(faqContent.includes("mainEntity:"), "FAQPage schema must populate mainEntity");
  });

  it("structured data on service, home and careers routes avoids invalid schema properties", () => {
    const indexContent = fs.readFileSync(path.join(rootDir, "src", "routes", "index.jsx"), "utf-8");
    assert.strictEqual(
      indexContent.includes('"@type": "SoftwareApplication"'),
      false,
      "index.jsx should not emit incomplete SoftwareApplication without offers",
    );
    assert.ok(indexContent.includes('"@type": "WebSite"'), "index.jsx must emit WebSite JSON-LD");

    const careersContent = fs.readFileSync(
      path.join(rootDir, "src", "routes", "careers.jsx"),
      "utf-8",
    );
    assert.strictEqual(
      careersContent.includes('value: "Competitive"'),
      false,
      "careers.jsx JobPosting must not put non-numeric string in MonetaryAmount.value",
    );

    for (const file of [
      "services.erp-development.jsx",
      "services.crm-solutions.jsx",
      "services.lms-platforms.jsx",
    ]) {
      const content = fs.readFileSync(path.join(rootDir, "src", "routes", file), "utf-8");
      assert.strictEqual(
        content.includes('"@type": "LocalBusiness"'),
        false,
        `${file} should use Organization provider instead of LocalBusiness without address`,
      );
      assert.ok(content.includes("<Breadcrumbs"), `${file} must render Breadcrumbs UI`);
    }
  });

  it("robots.txt properly configured for canonical domain and AI search engines", () => {
    const robotsPath = path.join(rootDir, "public", "robots.txt");
    assert.ok(fs.existsSync(robotsPath), "public/robots.txt must exist");
    const content = fs.readFileSync(robotsPath, "utf-8");

    assert.ok(
      content.includes("Sitemap: https://ozeonix.com/sitemap.xml"),
      "Must declare canonical sitemap location",
    );
    assert.strictEqual(
      content.includes("www.ozeonix.com"),
      false,
      "robots.txt must not advertise duplicate www sitemap host",
    );
    assert.ok(content.includes("Disallow: /api/"), "Must disallow /api/ routes");
    assert.ok(content.includes("GPTBot"), "Must configure GPTBot directives");
    assert.ok(content.includes("ClaudeBot"), "Must configure ClaudeBot directives");
    assert.ok(content.includes("PerplexityBot"), "Must configure PerplexityBot directives");
  });

  it("llms.txt exists with structured context for LLM search engines", () => {
    const llmsPath = path.join(rootDir, "public", "llms.txt");
    assert.ok(fs.existsSync(llmsPath), "public/llms.txt must exist");
    const content = fs.readFileSync(llmsPath, "utf-8");

    assert.ok(content.includes("# Ozeonix Infinity"), "Must have header");
    assert.ok(content.includes("+977-9769294624"), "Must contain verified contact info");
  });

  it("social metadata registry provides unique 1200x630 OG previews and complete OG/Twitter tags", async () => {
    const { PAGE_SOCIAL_REGISTRY, resolveSocialMetadata } =
      await import("../src/config/social-metadata.ts");
    const { buildSeoHead } = await import("../src/lib/seo.ts");
    const { isCrawler } = await import("../src/services/CountryDetectionService.ts");

    const seenImages = new Set();
    for (const entry of Object.values(PAGE_SOCIAL_REGISTRY)) {
      const filePath = path.join(rootDir, "public", "assets", "og", entry.imageFile);
      assert.ok(fs.existsSync(filePath), `Missing OG asset ${entry.imageFile}`);

      const buf = fs.readFileSync(filePath);
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      assert.strictEqual(width, 1200, `${entry.imageFile} width must be 1200px`);
      assert.strictEqual(height, 630, `${entry.imageFile} height must be 630px`);
      assert.ok(buf.length < 300 * 1024, `${entry.imageFile} should be <300KB for WhatsApp/mobile`);

      assert.strictEqual(
        seenImages.has(entry.imageFile),
        false,
        `Duplicate OG image ${entry.imageFile} across PAGE_SOCIAL_REGISTRY`,
      );
      seenImages.add(entry.imageFile);
    }

    const headEn = buildSeoHead({
      path: "/en",
      title: "Custom Software",
      description: "Desc",
      ogLocale: "en_US",
      contentLanguage: "en",
    });
    const props = headEn.meta.map((m) => m.property || m.name);
    for (const required of [
      "og:site_name",
      "og:title",
      "og:description",
      "og:type",
      "og:url",
      "og:locale",
      "og:locale:alternate",
      "og:image",
      "og:image:secure_url",
      "og:image:type",
      "og:image:width",
      "og:image:height",
      "og:image:alt",
      "twitter:card",
      "twitter:title",
      "twitter:description",
      "twitter:image",
      "twitter:image:alt",
    ]) {
      assert.ok(props.includes(required), `buildSeoHead must emit ${required}`);
    }

    const customSocial = resolveSocialMetadata({
      path: "/industries/education",
      seoTitle: "Education Software Solutions | Ozeonix Infinity",
      seoDescription: "LMS & Campus ERP",
      ogImage:
        "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80",
      ogImageAlt: "School and college digital learning environment",
    });
    assert.ok(customSocial.image.includes("w=1200") && customSocial.image.includes("h=630"));
    assert.strictEqual(customSocial.imageType, "image/jpeg");
    assert.strictEqual(customSocial.imageAlt, "School and college digital learning environment");

    for (const ua of [
      "WhatsApp/2.23.20.0",
      "facebookexternalhit/1.1",
      "LinkedInBot/1.0",
      "Twitterbot/1.0",
      "TelegramBot (like TwitterBot)",
      "Discordbot/2.0",
      "Slackbot-LinkExpanding 1.0",
    ]) {
      assert.strictEqual(isCrawler(ua), true, `Must recognize social crawler UA: ${ua}`);
    }
  });
});
