import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("Security & Middleware Integrity", () => {
  const rootDir = process.cwd();

  it("src/start.ts configures CSRF protection middleware for server functions", () => {
    const startPath = path.join(rootDir, "src", "start.ts");
    assert.ok(fs.existsSync(startPath), "src/start.ts must exist");
    const content = fs.readFileSync(startPath, "utf-8");

    assert.ok(content.includes("createCsrfMiddleware"), "Must import createCsrfMiddleware");
    assert.ok(content.includes("csrfMiddleware"), "Must instantiate csrfMiddleware");
    assert.ok(
      content.includes("requestMiddleware: [csrfMiddleware"),
      "csrfMiddleware must be in requestMiddleware",
    );
    assert.ok(
      content.includes('ctx.handlerType === "serverFn"'),
      "Must filter for serverFn handlerType",
    );
  });

  it("src/start.ts attaches error handling and Supabase auth middleware", () => {
    const startPath = path.join(rootDir, "src", "start.ts");
    const content = fs.readFileSync(startPath, "utf-8");

    assert.ok(content.includes("errorMiddleware"), "Must include errorMiddleware");
    assert.ok(content.includes("attachSupabaseAuth"), "Must include attachSupabaseAuth");
  });

  it(".env files are not checked in and sensitive tokens are not exposed", () => {
    const gitignorePath = path.join(rootDir, ".gitignore");
    assert.ok(fs.existsSync(gitignorePath), ".gitignore must exist");
    const gitignore = fs.readFileSync(gitignorePath, "utf-8");

    assert.ok(gitignore.includes(".env"), ".gitignore must ignore .env files");

    const cloudinaryServer = fs.readFileSync(
      path.join(rootDir, "src", "lib", "cloudinary.server.js"),
      "utf-8",
    );
    assert.strictEqual(
      cloudinaryServer.includes("223693476611268") ||
        cloudinaryServer.includes("7a0aGsWiNQFyAcN3uJBNdbHpivU"),
      false,
      "cloudinary.server.js must not hardcode fallback API credentials",
    );
  });

  it("src/server.ts enforces HTTP security response headers", () => {
    const serverContent = fs.readFileSync(path.join(rootDir, "src", "server.ts"), "utf-8");
    assert.ok(serverContent.includes("X-Content-Type-Options"), "Must set X-Content-Type-Options");
    assert.ok(serverContent.includes("X-Frame-Options"), "Must set X-Frame-Options");
    assert.ok(serverContent.includes("Referrer-Policy"), "Must set Referrer-Policy");
    assert.ok(serverContent.includes("Permissions-Policy"), "Must set Permissions-Policy");
    assert.ok(
      serverContent.includes("X-Robots-Tag"),
      "Must set X-Robots-Tag on staging/preview hosts",
    );
  });

  it("bounded L1 LRU cache enforces entry and size limits and rate limiting", async () => {
    const { l1Get, l1Set, checkRateLimit, getCacheStats, clearL1Cache } =
      await import("../src/lib/cache.server.ts");

    clearL1Cache();

    // Evicts oldest keys past MAX_L1_ENTRIES (200)
    for (let i = 0; i < 205; i += 1) {
      l1Set(`k:${i}`, `v:${i}`, 60);
    }
    const statsAfterInsert = getCacheStats();
    assert.strictEqual(statsAfterInsert.entries, 200, "L1 cache must strictly cap at 200 entries");
    assert.strictEqual(l1Get("k:0"), null, "Oldest entry k:0 must be evicted");
    assert.strictEqual(l1Get("k:204"), "v:204", "Most recent entry k:204 must remain");

    // Rejects oversized single entries (> 192 KB)
    const oversized = "x".repeat(194 * 1024);
    l1Set("too-big", oversized, 60);
    assert.strictEqual(l1Get("too-big"), null, "Oversized entries must not pollute L1 memory");

    // Rate limiting allows up to maxRequests then blocks
    clearL1Cache();
    for (let i = 1; i <= 5; i += 1) {
      const res = await checkRateLimit("rl:test:1.2.3.4", 5, 60);
      assert.strictEqual(res.allowed, true, `Request ${i} should be allowed`);
    }
    const blocked = await checkRateLimit("rl:test:1.2.3.4", 5, 60);
    assert.strictEqual(blocked.allowed, false, "6th request must be rate limited");
    assert.strictEqual(blocked.remaining, 0);

    clearL1Cache();
  });

  it("cookie consent mode v2 defaults before GTM and Cookie Settings is exposed in Footer", () => {
    const rootContent = fs.readFileSync(path.join(rootDir, "src", "routes", "__root.jsx"), "utf-8");
    const consentDefaultIdx = rootContent.indexOf("['consent','default'");
    const gtmIdx = rootContent.indexOf("gtm.js");
    assert.ok(consentDefaultIdx !== -1, "__root.jsx must set Consent Mode v2 default");
    assert.ok(gtmIdx !== -1 && consentDefaultIdx < gtmIdx, "Consent default must run before GTM");
    assert.ok(rootContent.includes("<CookieConsent"), "__root.jsx must render <CookieConsent />");

    const footerContent = fs.readFileSync(
      path.join(rootDir, "src", "components", "Footer.jsx"),
      "utf-8",
    );
    assert.ok(
      footerContent.includes("openCookieSettings") && footerContent.includes("Cookie Settings"),
      "Footer must include Cookie Settings button wired to openCookieSettings",
    );
  });

  it("supports all 6 cookie consent categories with Customize Consent Preferences UI and ozeonix.com scope", async () => {
    const {
      COOKIE_CATEGORIES,
      CONSENT_DOMAIN,
      normalizeConsentPayload,
      ALL_ACCEPTED_CONSENT,
      ALL_REJECTED_CONSENT,
    } = await import("../src/lib/consent.ts");

    assert.strictEqual(CONSENT_DOMAIN, "ozeonix.com");
    assert.deepStrictEqual(
      COOKIE_CATEGORIES.map((c) => c.key),
      ["necessary", "functional", "analytics", "performance", "advertisement", "uncategorised"],
    );
    assert.strictEqual(COOKIE_CATEGORIES[0].alwaysActive, true);

    const accepted = normalizeConsentPayload(ALL_ACCEPTED_CONSENT);
    assert.strictEqual(accepted.necessary, true);
    assert.strictEqual(accepted.functional, true);
    assert.strictEqual(accepted.analytics, true);
    assert.strictEqual(accepted.performance, true);
    assert.strictEqual(accepted.advertisement, true);
    assert.strictEqual(accepted.uncategorised, true);

    const rejected = normalizeConsentPayload(ALL_REJECTED_CONSENT);
    assert.strictEqual(rejected.necessary, true);
    assert.strictEqual(rejected.functional, false);
    assert.strictEqual(rejected.analytics, false);
    assert.strictEqual(rejected.performance, false);
    assert.strictEqual(rejected.advertisement, false);
    assert.strictEqual(rejected.uncategorised, false);

    const consentComponent = fs.readFileSync(
      path.join(rootDir, "src", "components", "CookieConsent.jsx"),
      "utf-8",
    );
    for (const label of [
      "Customize Consent Preferences",
      "Show less",
      "Show more",
      "Always Active",
      "Reject All",
      "Save My Preferences",
      "Accept All",
    ]) {
      assert.ok(consentComponent.includes(label), `CookieConsent.jsx must include "${label}"`);
    }
    assert.strictEqual(
      consentComponent.toLowerCase().includes("anydesk"),
      false,
      "CookieConsent.jsx must use ozeonix.com and never third-party template domains",
    );
  });
});
