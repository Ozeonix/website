import { createFileRoute } from "@tanstack/react-router";
import { buildSeoHead } from "../lib/seo";

export const Route = createFileRoute("/cookies")({
  head: () =>
    buildSeoHead({
      path: "/cookies",
      title: "Cookie Policy - Ozeonix Infinity",
      description: "How Ozeonix Infinity uses cookies on this website.",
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
            <span className="oz-legalhead__meta">Legal · Last updated January 2026</span>
          </div>
        </div>
      </header>
      <section className="oz-section oz-section--tight" aria-label="Essential Cookies">
        <div className="oz-container oz-prose" style={{ maxWidth: 820 }}>
          <p>
            This site uses a minimal set of cookies to keep the website working correctly and to
            help us understand how it is used.
          </p>
          <h2>Essential Cookies</h2>
          <p>Required for basic site functionality such as navigation and secure areas.</p>
          <h2>Analytics Cookies</h2>
          <p>
            Help us understand usage patterns so we can improve the site. These are anonymized where
            possible.
          </p>
          <h2>Managing Cookies</h2>
          <p>
            You can control cookies via your browser settings. Disabling essential cookies may
            affect site functionality.
          </p>
        </div>
      </section>
    </>
  );
}
