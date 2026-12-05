import { createFileRoute } from "@tanstack/react-router";
import HomePageView, { FAQS } from "../components/pages/HomePageView.jsx";
import { buildLocaleHead } from "../lib/seo";
import { normalizeLocaleSlug } from "../config/locales";

const FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export const Route = createFileRoute("/$market/")({
  head: ({ params }) => {
    const localeSlug = normalizeLocaleSlug(params?.market);
    const websiteJsonLd = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Ozeonix Infinity",
      url: `https://ozeonix.com/${localeSlug}`,
      inLanguage: localeSlug === "en-np" ? "en-NP" : "en",
    };

    return buildLocaleHead({
      path: `/${localeSlug}`,
      localeSlug,
      extraLinks: [
        {
          rel: "preload",
          as: "image",
          type: "image/webp",
          href: "/assets/ozeonix-infinity-hero-laptop.webp",
        },
      ],
      jsonLd: [websiteJsonLd, FAQ_JSONLD],
    });
  },
  component: HomePageView,
});
