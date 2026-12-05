import { createFileRoute } from "@tanstack/react-router";
import { buildSeoHead } from "../lib/seo";
import { CONSENT_DOMAIN, COOKIE_CATEGORIES, openCookieSettings } from "../lib/consent";

export const Route = createFileRoute("/cookies")({
  head: () =>
    buildSeoHead({
      path: "/cookies",
      title: "Cookie Policy | Ozeonix Infinity",
      description: `How Ozeonix Infinity uses Necessary, Functional, Analytics, Performance, Advertisement, and Uncategorised cookies on ${CONSENT_DOMAIN}.`,
    }),
  component: Cookies,
});

function Cookies() {
  return (
    <>
      <header className="oz-legalhead">
        <div className="oz-container">
          <div className="oz-legalhead__row">
            <h1>Cookie Policy</h1>
            <span className="oz-legalhead__meta">Legal · {CONSENT_DOMAIN}</span>
          </div>
        </div>
      </header>
      <section className="oz-section oz-section--tight" aria-label="Cookie categories and preferences">
        <div className="oz-container oz-prose" style={{ maxWidth: 820 }}>
          <p>
            We use cookies to help you navigate efficiently and perform certain functions on{" "}
            <strong>{CONSENT_DOMAIN}</strong>. Cookies categorised as &quot;Necessary&quot; are
            stored on your browser as they are essential for basic site functionalities. Non-essential
            categories are stored only with your prior consent.
          </p>

          <p style={{ marginBlock: "1rem 1.5rem" }}>
            <button
              type="button"
              className="oz-btn oz-btn--primary"
              onClick={openCookieSettings}
            >
              Customize Consent Preferences
            </button>
          </p>

          {COOKIE_CATEGORIES.map((category) => (
            <div key={category.key} style={{ marginBottom: "1.25rem" }}>
              <h2>
                {category.label}
                {category.alwaysActive ? " (Always Active)" : ""}
              </h2>
              <p>{category.description}</p>
            </div>
          ))}

          <h2>Managing Your Consent</h2>
          <p>
            You can enable, disable, or withdraw consent for any optional category at any time
            using the <strong>Customize Consent Preferences</strong> control above or via the{" "}
            <strong>Cookie Settings</strong> button in the site footer, or manage cookies directly
            in your browser settings.
          </p>
        </div>
      </section>
    </>
  );
}
