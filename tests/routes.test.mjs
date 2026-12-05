import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

describe("Route Files & Structured Data Integrity", () => {
  const rootDir = process.cwd();

  const requiredRoutes = [
    "services.erp-development.jsx",
    "services.crm-solutions.jsx",
    "services.lms-platforms.jsx",
    "services.index.jsx",
    "careers.jsx",
    "industries.jsx",
    "industries.index.jsx",
    "industries.$slug.jsx",
    "about.jsx",
    "contact.jsx",
    "process.jsx",
    "products.jsx",
    "portfolio.jsx",
    "faq.jsx",
  ];

  it("all primary inner page routes exist in src/routes", () => {
    for (const file of requiredRoutes) {
      const fullPath = path.join(rootDir, "src", "routes", file);
      assert.ok(fs.existsSync(fullPath), `Route file src/routes/${file} must exist`);
    }
  });

  it("ERP development route includes structured JSON-LD data and photographic cards", () => {
    const erpPath = path.join(rootDir, "src", "routes", "services.erp-development.jsx");
    const content = fs.readFileSync(erpPath, "utf-8");

    assert.ok(content.includes("SERVICE_JSONLD"), "Must include SERVICE_JSONLD");
    assert.ok(content.includes("FAQ_JSONLD"), "Must include FAQ_JSONLD");
    assert.ok(content.includes("MODULES"), "Must define MODULES array");
    assert.ok(content.includes("INDUSTRY_SOLUTIONS"), "Must define INDUSTRY_SOLUTIONS array");
    assert.ok(content.includes("IMPLEMENTATION_STEPS"), "Must define IMPLEMENTATION_STEPS array");
  });

  it("Careers route includes Google Jobs schema and culture pillars", () => {
    const careersPath = path.join(rootDir, "src", "routes", "careers.jsx");
    const content = fs.readFileSync(careersPath, "utf-8");

    assert.ok(content.includes("JobPosting"), "Must define JobPosting schema for Google Jobs");
    assert.ok(content.includes("CULTURE_PILLARS"), "Must define CULTURE_PILLARS");
    assert.ok(content.includes("BENEFITS"), "Must define BENEFITS with imagery");
  });

  it("deprecated routes and quick actions components are completely removed", () => {
    const removedRoutes = ["pay.jsx", "partner-program.jsx", "auth.jsx"];
    for (const file of removedRoutes) {
      const fullPath = path.join(rootDir, "src", "routes", file);
      assert.strictEqual(fs.existsSync(fullPath), false, `Deprecated route ${file} must not exist`);
    }

    const navActionsPath = path.join(rootDir, "src", "components", "NavActionsDropdown.jsx");
    assert.strictEqual(
      fs.existsSync(navActionsPath),
      false,
      "NavActionsDropdown.jsx component must not exist",
    );

    const navbarPath = path.join(rootDir, "src", "components", "Navbar.jsx");
    const navbarContent = fs.readFileSync(navbarPath, "utf-8");
    assert.strictEqual(
      navbarContent.includes("NavActionsDropdown"),
      false,
      "Navbar must not import or render NavActionsDropdown",
    );
    assert.strictEqual(
      navbarContent.includes('to="/pay"'),
      false,
      'Navbar must not link to "/pay"',
    );
    assert.strictEqual(
      navbarContent.includes("<LanguageSwitcher"),
      false,
      "Navbar must not render manual LanguageSwitcher",
    );
    assert.strictEqual(
      navbarContent.includes("<MarketSelector"),
      false,
      "Navbar must not render geo-location MarketSelector",
    );

    const footerPath = path.join(rootDir, "src", "components", "Footer.jsx");
    const footerContent = fs.readFileSync(footerPath, "utf-8");
    assert.strictEqual(
      footerContent.includes("<MarketSelector"),
      false,
      "Footer must not render visible geo-location MarketSelector",
    );
  });

  it("NotFoundComponent does not duplicate Navbar or Footer", () => {
    const rootPath = path.join(rootDir, "src", "routes", "__root.jsx");
    const rootContent = fs.readFileSync(rootPath, "utf-8");

    // Extract NotFoundComponent block
    const notFoundMatch = rootContent.match(/function NotFoundComponent\(\)\s*\{([\s\S]*?)\n\}/);
    assert.ok(notFoundMatch, "NotFoundComponent must be defined in __root.jsx");
    const notFoundBody = notFoundMatch[1];

    assert.strictEqual(
      notFoundBody.includes("<Navbar"),
      false,
      "NotFoundComponent must not render <Navbar /> directly to avoid duplicate navigation",
    );
    assert.strictEqual(
      notFoundBody.includes("<Footer"),
      false,
      "NotFoundComponent must not render <Footer /> directly to avoid duplicate footers",
    );
  });

  it("LMS platforms route defines valid photographic feature cards without missing images", () => {
    const lmsPath = path.join(rootDir, "src", "routes", "services.lms-platforms.jsx");
    const content = fs.readFileSync(lmsPath, "utf-8");

    assert.ok(content.includes("Certificates & Badges"), "Must include Certificates & Badges card");
    assert.strictEqual(
      content.includes("photo-1569533086760-99470c35b6e5"),
      false,
      "Broken 404 Unsplash image photo-1569533086760-99470c35b6e5 must be replaced",
    );
    assert.ok(
      content.includes("photo-1589330694653-ded6df03f754"),
      "Must use verified certificate image photo-1589330694653-ded6df03f754",
    );
  });

  it("hyperlinks logo in footer and navbar to home with smooth scroll handler", () => {
    const footerPath = path.join(rootDir, "src", "components", "Footer.jsx");
    const footerContent = fs.readFileSync(footerPath, "utf-8");

    assert.ok(
      footerContent.includes("to={homePath}") && footerContent.includes("oz-footer__logo-link"),
      "Footer logo must link to homePath",
    );
    assert.ok(
      footerContent.includes("handleLogoClick"),
      "Footer logo must attach handleLogoClick handler for smooth top scrolling",
    );
    assert.ok(
      footerContent.includes("oz-footer__slogan-link"),
      "Footer slogan must also be hyperlinked to homePath",
    );
    assert.ok(
      footerContent.includes("oz-footer__brand-link"),
      "Footer copyright brand name must be hyperlinked to homePath",
    );

    const navbarPath = path.join(rootDir, "src", "components", "Navbar.jsx");
    const navbarContent = fs.readFileSync(navbarPath, "utf-8");
    assert.ok(
      navbarContent.includes("to={homePath}") && navbarContent.includes("oz-brand oz-brand--logo"),
      "Navbar logo must link to homePath",
    );

    const rootPath = path.join(rootDir, "src", "routes", "__root.jsx");
    const rootContent = fs.readFileSync(rootPath, "utf-8");
    assert.ok(
      rootContent.includes("ScrollRestoration"),
      "Root document must include ScrollRestoration component",
    );
  });

  it("hides India (INR) market button from MarketSelector and MarketContext", () => {
    const selectorPath = path.join(rootDir, "src", "components", "MarketSelector.jsx");
    const selectorContent = fs.readFileSync(selectorPath, "utf-8");

    assert.ok(
      selectorContent.includes(
        'const selectableMarkets = MARKET_CODES.filter((code) => code !== "IN")',
      ),
      "MarketSelector must filter out IN market option in all variants",
    );

    const countryServicePath = path.join(rootDir, "src", "services", "CountryDetectionService.ts");
    const countryServiceContent = fs.readFileSync(countryServicePath, "utf-8");
    assert.strictEqual(
      countryServiceContent.includes('return "IN";\n  } catch'),
      false,
      "Client timezone fallback must not default to IN",
    );

    const contextPath = path.join(rootDir, "src", "lib", "market", "MarketContext.jsx");
    const contextContent = fs.readFileSync(contextPath, "utf-8");
    assert.ok(
      contextContent.includes('normalized === "IN" ? "GLOBAL" : normalized'),
      "MarketContext must map IN route/cookie fallback to GLOBAL",
    );
  });

  it("internal Links avoid redirecting legacy root paths", () => {
    const scanDirs = [path.join(rootDir, "src", "routes"), path.join(rootDir, "src", "components")];
    const offending = [];
    const legacyLinkRe =
      /to="\/(?:about|services|contact|np|in|global)?"|to="\/(?:np|in|global)\//g;

    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(jsx|tsx|js|ts)$/.test(entry.name)) {
          const text = fs.readFileSync(full, "utf-8");
          const matches = text.match(legacyLinkRe);
          if (matches) {
            offending.push(`${path.relative(rootDir, full)}: ${matches.join(", ")}`);
          }
        }
      }
    };

    for (const d of scanDirs) walk(d);
    assert.deepStrictEqual(
      offending,
      [],
      `Found internal <Link> pointing to 301-redirected root/legacy routes:\n${offending.join("\n")}`,
    );
  });

  it("industries.$slug loader strips non-serializable React Icon component", () => {
    const slugContent = fs.readFileSync(
      path.join(rootDir, "src", "routes", "industries.$slug.jsx"),
      "utf-8",
    );
    assert.ok(
      slugContent.includes("slug: item.slug, label: item.label"),
      "industries.$slug loader must return plain serializable fields without React Icon component",
    );
  });
});
