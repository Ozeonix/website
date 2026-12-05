import { createFileRoute, redirect } from "@tanstack/react-router";
import HomePageView, { FAQS } from "../components/pages/HomePageView.jsx";
import { buildSeoHead } from "../lib/seo";

const FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const WEBSITE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Ozeonix Infinity",
  url: "https://ozeonix.com",
  description:
    "Custom CRM, ERP, LMS, website and mobile app engineering studio serving businesses and institutions globally.",
  inLanguage: "en",
};

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/$market", params: { market: "en" }, statusCode: 301 });
  },
  head: () =>
    buildSeoHead({
      path: "/en",
      title: "Custom CRM, ERP, LMS, Web & Mobile Development | Ozeonix Infinity",
      description:
        "Ozeonix Infinity builds custom CRM, ERP, LMS, websites and mobile apps for ambitious businesses and institutions. Shape Thought. Power Tomorrow.",
      ogTitle: "Ozeonix Infinity | Shape Thought. Power Tomorrow",
      ogDescription:
        "Custom CRM, ERP, LMS, website and mobile app solutions built around your goals. Discuss your project with Ozeonix Infinity.",
      ogLocale: "en_US",
      extraLinks: [
        {
          rel: "preload",
          as: "image",
          type: "image/webp",
          href: "/assets/ozeonix-infinity-hero-laptop.webp",
        },
      ],
      jsonLd: [WEBSITE_JSONLD, FAQ_JSONLD],
    }),
  component: HomePageView,
});
