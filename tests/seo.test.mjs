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
});
