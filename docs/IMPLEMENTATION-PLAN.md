# Ozeonix Infinity Website — Audit & Production Optimization Implementation Plan

> **Persistent Task Tracker** for Phases 1–17.
> **Actual Stack Verified:** TanStack Start (`1.168.60`) + TanStack Router (`1.170.41`) + React (`19.2.0`) + Vite (`8.0.16`) + Nitro (`3.0.260603-beta`, `cloudflare-module`) + Tailwind CSS v4 (`@tailwindcss/vite`) + Supabase + TypeScript/JS. _(Not Next.js — router and architecture preserved per project rules.)_

---

## Phase 1 — Existing Project Discovery & Baseline Inventory

### 1. Architecture & Tooling
- **Framework & Routing:** File-based TanStack Router & SSR via TanStack Start (`src/routes/`, generated manifest `src/routeTree.gen.ts`), custom SSR wrapper `src/server.ts` (h3 500 JSON-to-HTML error normalization), global middleware `src/start.ts` (`createCsrfMiddleware` for `serverFn`, `attachSupabaseAuth`, `errorMiddleware`).
- **Build & Deployment:** `vite.config.ts` (`tailwindcss()`, `tanstackStart({ server: { entry: "server" } })`, `nitro({ compatibilityDate: "2024-09-19", cloudflare: { deployConfig: true, nodeCompat: true, wrangler: { name: "ozeonix" } } })`, `viteReact()`), plus `vercel.json`.
- **Database, Auth & APIs:** Supabase (`@supabase/supabase-js` `2.110.0`) client & admin helpers (`src/integrations/supabase/`), public lead POST endpoint `src/routes/api/public/contact.ts` (Zod-validated + per-IP memory rate limit), server functions (`src/lib/referrals.functions.ts`, `src/lib/payments.functions.ts`, `src/lib/i18n/translate.functions.ts`), eSewa HMAC helpers (`src/lib/esewa.server.ts`), React Email templates (`src/lib/email-templates/`), Cloudinary helpers (`src/lib/cloudinary.js`, `src/lib/cloudinary.server.js`).
- **Styling & Design System:** Centralized tokens in `src/styles.css` governed by `AGENTS.md`, `docs/design-system.md`, and `.agents/rules/brand-precedence.md` (Brand Orange `#ea580c` / `#f97316`, semantic surfaces, kinetic `.oz-card` + `Reveal.jsx`).
- **Route Inventory (`36` route files):**
  - Core Marketing: `/`, `/about`, `/services`, `/services/erp-development`, `/services/crm-solutions`, `/services/lms-platforms`, `/products`, `/industries`, `/industries/$slug` (9 verticals), `/process`, `/portfolio`, `/faq`, `/careers`, `/blog`, `/contact`.
  - Regional Variants: `/$market` layout + `/$market/`, `/$market/about`, `/$market/services`, `/$market/contact` (`NP`, `IN`, `GLOBAL`).
  - Legal: `/privacy`, `/terms`, `/refund`, `/cookies`.
  - Transactional / Auth / Internal: `/payment/success`, `/payment/failed`, `/_authenticated/partner`, `/_authenticated/admin`, `/design-tokens` (`noindex`), `/reveal-preview` (`noindex`), `/sitemap.xml` (`sitemap[.]xml.ts`), `/api/public/contact`, `/email/preview`.

### 2. Baseline Verification Results (Observed Pre-Changes)
- `npm test`: **38/38 passed** (9 suites).
- `npm run lint`: **0 errors**, **9 warnings** (`react-refresh/only-export-components` in 6 `src/components/ui/*.tsx` and 3 `src/lib/email-templates/*.tsx` files).
- `npx tsc --noEmit`: **0 errors** (exit code 0).
- `WORKERS_CI=1 npm run build`: **Succeeded** (client largest chunk `index-*.js` = `841.18 kB` raw / `245.17 kB` gzip; server SSR `_libs/prettier.mjs` = `301.64 kB`).
- `npm audit --omit=dev`: **1 high vulnerability** (`zod <4.6.6`, `GHSA-mrhx-c7xc-m3w5`, fix requires major upgrade `zod@4.6.7`).

---

## Phase 2 — Audit Findings Summary

### A. Technical & International SEO
1. **[P0] Broken `hreflang` links pointing to non-existent `/$market/*` URLs (`src/lib/seo.ts`):** `buildHreflangLinks(path)` appends `/np`, `/in`, `/global` to _any_ path, even though only `/`, `/about`, `/services`, and `/contact` exist under `/$market/*`. Routes `/services/erp-development`, `/services/crm-solutions`, `/services/lms-platforms`, `/products`, `/industries`, `/industries/$slug`, `/process`, `/portfolio`, `/faq`, `/careers`, and legal routes either lack `hreflang` or risk emitting 404 alternate URLs (`en-NP`, `en-IN`, `en`).
2. **[P0] Indexing conflict on `/blog` & `/in/*`:**
   - `src/routes/blog.jsx` sets `name="robots" content="noindex, follow"` ("Coming soon"), yet `/blog` is included in both `public/sitemap.xml` and `src/routes/sitemap[.]xml.ts` AND `public/llms.txt`.
   - `/in/*` routes exist in `sitemap.xml` and `buildHreflangLinks`, yet `MarketContext.jsx` silently maps `"IN"` -> `"GLOBAL"` (`normalized === "IN" ? "GLOBAL" : normalized`) and `MarketSelector.jsx` filters `"IN"` out—creating near-duplicate `/in/*` and `/global/*` content.
3. **[P0] Dual competing sitemaps (`public/sitemap.xml` vs `src/routes/sitemap[.]xml.ts`):** Static `public/sitemap.xml` duplicates and can drift from `src/routes/sitemap[.]xml.ts` (`public/_headers` / static serving can shadow dynamic `/sitemap.xml`).
4. **[P1] Hardcoded `og:locale: "en_NP"` & duplicate/missing OG/Twitter tags (`src/routes/__root.jsx`, `src/lib/seo.ts`, routes):**
   - `__root.jsx` sets global `og:locale: "en_NP"`, `og:title`, `og:description`, `og:url: "https://ozeonix.com/"`, and route heads add another set of `og:*` tags instead of overriding cleanly from a centralized head builder.
   - `og:image` and `twitter:image` are missing across all routes even though `twitter:card` is `"summary_large_image"`.
5. **[P1] Unused/legacy client runtime translation & language scaffolding:** `src/components/PageTranslator.jsx` & `LanguageSwitcher.jsx` exist unused in routes while Google Translate `<div id="google_translate_element">` in `__root.jsx` runs an external script on every load.
6. **[P1] Static `robots.txt` blocks `/auth`, `/payment/`, `/design-tokens`, `/reveal-preview` for `*`,** which is good, while `/api/` and `/email/preview` should also be disallowed cleanly.

### B. Structured Data (JSON-LD)
7. **[P0] Empty invalid `FAQPage` schema in `src/routes/faq.jsx`:** `FAQ_JSONLD` only has `{"@context":"https://schema.org","@type":"FAQPage"}` with **no `mainEntity`** questions/answers.
8. **[P1] Misaligned Schema types in routes:**
   - `src/routes/index.jsx` uses `LOCALBUSINESS_JSONLD` typed as `@type: "SoftwareApplication"` (missing `offers`) wrapping an `Organization` with `LocalBusiness`-only fields (`priceRange`, `openingHoursSpecification`, `image`), duplicating `__root.jsx` `Organization`.
   - `src/routes/services.erp-development.jsx`, `crm-solutions.jsx`, `lms-platforms.jsx` declare `provider: { "@type": "LocalBusiness" }` without required `address` fields (`Organization` fits global remote services).
   - `src/routes/careers.jsx` sets `JobPosting.baseSalary.value.value: "Competitive"` (Google Jobs requires numeric `value` or omitting `baseSalary`).
   - Missing `BreadcrumbList` and `WebSite` structured data on core routes.

### C. On-Page SEO & Trust / E-E-A-T
9. **[P2 - NEEDS APPROVAL] Unverified claims & statistics:** `src/routes/industries.$slug.jsx` shows `"3x"`, `"40%"`, `"99.9%"`, `"2 min"`, `"4.8★"` stats; `HomePageView.jsx` / `AboutPageView.jsx` show `"25+ Projects Completed"`, `"20+ Happy Clients"`, `"99.9% System Uptime"`. Must be confirmed by business owner or replaced with factual capability statements.
10. **[P2 - NEEDS APPROVAL] Contact info inconsistency:** `markets.ts` uses `contact@ozeonix.com` and `Opposite Gyankoop School, 13 Ward, Janakpur...`, `public/llms.txt` uses `info@ozeonix.com` and the same Janakpur address, while `AGENTS.md` references Bhairahawa/Rupandehi.
11. **[P2 - NEEDS APPROVAL] Fake footer newsletter form (`src/components/Footer.jsx`):** `handleSubscribe` only flips local `subscribed` boolean with no persistence or API endpoint.
12. **[P2] Sub-optimal route metadata & breadcrumbs:** Several inner pages (`about.jsx`, `products.jsx`, `industries.jsx`, `portfolio.jsx`, `faq.jsx`, `process.jsx`, legal pages) use inline head objects rather than a centralized typed SEO helper, and lack semantic `BreadcrumbList` UI/schema on deep pages (`/services/*`, `/industries/$slug`).

### D. Security & Production Readiness
13. **[P0] Hardcoded Cloudinary fallback credentials in `src/lib/cloudinary.server.js`:** Lines 14–17 contain literal fallback `cloud_name`, `api_key`, and `api_secret` strings in source code. Must fail safely when env vars are unset rather than bundling fallback credentials.
14. **[P0] Missing HTTP security headers:** Neither `src/server.ts` nor `public/_headers` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, or `Content-Security-Policy` (Report-Only/Enforced).
15. **[P1] In-memory rate limiter scope (`src/routes/api/public/contact.ts`) & spam protection:** Per-isolate `Map` resets on cold starts/horizontal workers (acceptable baseline with Cloudflare WAF/Turnstile recommended externally); honeypot field missing on `ProjectBriefForm`.
16. **[P2 - NEEDS APPROVAL] Dependency CVE (`zod <4.6.6` high severity):** Requires major version upgrade (`zod@4.x`) and testing all schemas across forms, server functions, and API routes.

### E. Performance & Core Web Vitals
17. **[P1] Unoptimized large PNG/GIF assets in `public/assets/` & `src/assets/`:**
    - `ozeonix-infinity-nav-logo.png` is **960 KB** (loaded in navbar on every page!), `ozeonix-infinity-saas-hero-mockup.png` is **480 KB**, `ozeonix-infinity-hero-laptop.png` is **309 KB**, `ozeonix-infinity-footer-logo.png` is **260 KB**, and unused `nepal-flag.gif` is **476 KB**.
18. **[P1] Large client JS chunk (`index-*.js` = 841.18 KB raw / 245.17 KB gzip) & server `prettier.mjs` (`301.64 KB`):** Audit why `@react-email/render` / `prettier` / unused UI libraries or Lucide/Radix barrels enter client or SSR chunks, and add explicit route-level code splitting or manualChunks where safe.
19. **[P2] Google Fonts loading in `__root.jsx`:** 5 font families (`Caveat`, `Dancing Script`, `Mulish`, `Inter`, `Roboto`) loaded with 19 weight variations via blocking stylesheet `<link>`.
20. **[P2] Accessibility & Icon Consistency:** `AGENTS.md` mandates `react-icons` over custom `<svg>`, whereas `Navbar.jsx` (hamburger/close `<svg>`) and `Footer.jsx` (inline background `<svg>`) plus mixed `lucide-react` / `react-icons` remain. Also verify focus management, `width`/`height` attributes on all `<img` elements (`ServicesPageView.jsx`, etc.) to keep CLS <= 0.1.

---

## Phase 3 — Implementation Roadmap & Task Tracker

| Task ID | Priority | Task | Status | Approval Needed | Target Files | Validation |
|---|---|---|---|---|---|---|
| P0-1 | P0 Critical | Fix `seo.ts` head/canonical/hreflang builder so `hreflang` alternates only emit valid existing regional URLs & eliminate 404 alternates | COMPLETED | No | `src/lib/seo.ts`, `src/routes/__root.jsx`, `src/routes/*.jsx`, `tests/international.test.mjs` | `npm test` + JSON-LD/head checks |
| P0-2 | P0 Critical | Fix `faq.jsx` empty `FAQPage` JSON-LD (`mainEntity` populated from `FAQ_CATEGORIES`) | COMPLETED | No | `src/routes/faq.jsx` | JSON-LD parse & schema test |
| P0-3 | P0 Critical | Remove `noindex` `/blog` from `sitemap[.]xml.ts` & `public/sitemap.xml`, clean `public/robots.txt` (`www` duplicate removed, `/api/` & `/email/` disallowed); keep `/blog` & `llms.txt` content choices reversible | COMPLETED (safe indexing cleanup) | Partial (publishing `/blog` later) | `src/routes/sitemap[.]xml.ts`, `public/sitemap.xml`, `public/robots.txt`, `tests/seo.test.mjs` | Sitemap & robots tests |
| P0-4 | P0 Critical | Remove hardcoded Cloudinary fallback credentials in `cloudinary.server.js` | COMPLETED | No | `src/lib/cloudinary.server.js`, `tests/security.test.mjs` | Security test + build |
| P0-5 | P0 Critical | Add HTTP security headers in `src/server.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Content-Security-Policy-Report-Only`) | COMPLETED | No | `src/server.ts`, `tests/security.test.mjs` | Security tests |
| P1-1 | P1 High | Refactor centralized `buildSeoHead()` & `buildMarketHead()` in `src/lib/seo.ts` for unique title, description, canonical, `og:*`, `og:image` (`public/assets/og-image.png`), `og:locale`, `twitter:*` without `__root.jsx` collisions | COMPLETED | No | `src/lib/seo.ts`, `src/routes/__root.jsx`, all public `src/routes/*.jsx`, `public/assets/og-image.png` | `npm test` + build |
| P1-2 | P1 High | Fix JSON-LD schemas across `/` (`WebSite` + `FAQPage`), `/services/*` (`Organization` provider), and `/careers` (remove invalid `"Competitive"` string `baseSalary`) + add `BreadcrumbList` | COMPLETED | No | `src/routes/index.jsx`, `src/routes/services.*.jsx`, `src/routes/careers.jsx`, `tests/seo.test.mjs` | JSON-LD unit tests |
| P1-3 | P1 High | Generate compressed WebP assets (`nav-logo.webp` 94 KB, `footer-logo.webp` 29 KB, `hero-laptop.webp` 46 KB, `saas-hero-mockup.webp` 84 KB), wire `<picture>` in Navbar/Footer/Hero, add hero WebP preload | COMPLETED | No | `public/assets/*.webp`, `src/components/Navbar.jsx`, `src/components/Footer.jsx`, `src/components/HeroIllustration.jsx`, `src/routes/index.jsx`, `src/routes/$market.index.jsx` | Asset size check + build |
| P1-4 | P1 High | Trim redundant Google Font families (`Dancing Script`, `Inter`, `Roboto`) from `__root.jsx` `<head>` leaving `Mulish` + `Caveat` with `display=swap` | COMPLETED | No | `src/routes/__root.jsx` | Build & CSS check |
| P1-5 | P1 High | Decide `/in/*` route strategy (301 redirect to `/global/*` or `/`, or keep distinct regional page) | NEEDS APPROVAL | Yes | `src/routes/$market*.jsx`, `src/lib/seo.ts`, `src/config/markets.ts`, `tests/international.test.mjs` | Awaits owner approval |
| P2-1 | P2 Medium | Audit & align company facts: confirm/replace unverified metrics (`industries.$slug.jsx`, `HomePageView.jsx`), unify `contact@ozeonix.com` vs `info@ozeonix.com` and official office address | NEEDS APPROVAL | Yes | `src/routes/industries.$slug.jsx`, `src/components/pages/HomePageView.jsx`, `public/llms.txt`, `src/config/markets.ts` | Awaits owner approval |
| P2-2 | P2 Medium | Add honeypot anti-spam (`website` field) to `ProjectBriefForm` + `/api/public/contact`, configurable `CONTACT_ADMIN_EMAIL`; newsletter removal/backend awaits approval | PARTIALLY COMPLETED | Partial (newsletter backend/removal) | `src/components/ProjectBriefForm.jsx`, `src/routes/api/public/contact.ts`, `src/lib/notify.server.ts`, `src/components/Footer.jsx` | Build & lint |
| P2-3 | P2 Medium | Add visual & schema breadcrumbs on `/services/*` and `/industries/$slug` | COMPLETED | No | `src/components/Breadcrumbs.jsx`, `src/styles.css`, `src/routes/services.*.jsx`, `src/routes/industries.$slug.jsx` | `npm test` + lint |
| P3-1 | P3 Medium | Restrict `hreflang` alternates to actual regional routes while keeping `en` + `x-default` self-canonicals for global routes; keep crawler bypass active | COMPLETED | No | `src/lib/seo.ts`, `tests/international.test.mjs` | `npm test` |
| P3-2 | P3 Medium | Create International Keyword & Content Strategy doc (`docs/SEO-KEYWORD-STRATEGY.md`) labeled as research hypotheses | COMPLETED | No | `docs/SEO-KEYWORD-STRATEGY.md` | Doc review |
| P4-1 | P4 Medium | Add explicit `width`/`height`/`decoding="async"` on `Footer` (`1664x686`), `HeroIllustration`, `ServicesPageView`, and `AboutPageView` images | COMPLETED | No | `src/components/Footer.jsx`, `src/components/HeroIllustration.jsx`, `src/components/pages/ServicesPageView.jsx`, `src/components/pages/AboutPageView.jsx` | Lint + build |
| P4-2 | P4 Medium | Replace inline `<svg>` hamburger/close icon in `Navbar.jsx` with `react-icons/lu` (`LuMenu`, `LuX`) | COMPLETED | No | `src/components/Navbar.jsx` | Lint + build |
| P5-1 | P5 Low | Security dependency audit: evaluate `zod` v3 -> v4 upgrade (`GHSA-mrhx-c7xc-m3w5`) | NEEDS APPROVAL | Yes | `package.json`, `package-lock.json`, Zod schemas | Awaits major bump approval |
| P5-2 | P5 Low | Integrate two-tier Upstash Redis L2 + strictly bounded L1 LRU cache (`200` entries / `128 KB` entry / `4 MB` heap ceiling) across SSR HTML, `/sitemap.xml`, `translateBatch`, and distributed `checkRateLimit` on `/api/public/contact` | COMPLETED | No | `src/lib/cache.server.ts`, `src/server.ts`, `src/routes/sitemap[.]xml.ts`, `src/lib/i18n/translate.functions.ts`, `src/routes/api/public/contact.ts`, `.env.example` | Unit eviction & SSR `X-Cache` checks |
| P5-3 | P5 Low | Implement interactive Cookie Consent controls (`CookieConsent.jsx`, `consent.ts`, Google Consent Mode v2 default before GTM, Footer "Cookie Settings" trigger) | COMPLETED | No | `src/lib/consent.ts`, `src/components/CookieConsent.jsx`, `src/routes/__root.jsx`, `src/components/Footer.jsx`, `src/styles.css` | `npm test` + lint + build |
| P5-4 | P5 Low | Independent technical SEO re-crawl & internal-link remediation: eliminate internal `<Link>` targets hitting 301-redirected root/legacy routes across 13 route/component files | COMPLETED | No | `src/routes/*.jsx`, `src/components/pages/HomePageView.jsx`, `tests/routes.test.mjs` | Zero legacy links test + SSR crawl |
| P5-5 | P5 Low | Author Competitor Gap Analysis (`docs/COMPETITOR-GAP-ANALYSIS.md`), expand Content Plan in `docs/SEO-KEYWORD-STRATEGY.md`, run full verification & Lighthouse audits | COMPLETED | No (external GTM/GSC & backlink citations external) | `docs/COMPETITOR-GAP-ANALYSIS.md`, `docs/SEO-KEYWORD-STRATEGY.md`, `docs/IMPLEMENTATION-PLAN.md` | Full test/lint/tsc/build + SSR crawl + Lighthouse |

---

## Continuation Point
- **Completed:** International locale routing (`/en*`, `/en-np*`), 301 canonical redirects, HTTP security headers + staging `X-Robots-Tag`, JSON-LD fixes, compressed WebP & OG assets, zero-301 internal linking, Upstash Redis L2 + bounded L1 LRU cache & distributed rate limiting, Cookie Consent Mode v2 + interactive banner, Competitor Gap Analysis, and International Keyword & Content Strategy.
- **Pending Owner Decisions (`NEEDS APPROVAL`):** `P1-5` (`/in/*` long-term regional plan vs 301 redirect), `P2-1` (verified client metrics + canonical email/office alignment), `P2-2` (footer newsletter API wiring vs removal), `P5-1` (`zod` v3 -> v4 security upgrade), and publishing `/blog` articles before lifting `noindex`.


