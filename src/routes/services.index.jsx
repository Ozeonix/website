import { createFileRoute, redirect } from "@tanstack/react-router";
import ServicesPageView from "../components/pages/ServicesPageView.jsx";
import { buildBreadcrumbJsonLd, buildSeoHead } from "../lib/seo";

const SERVICE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Custom Software, CRM & ERP Development Services",
  provider: {
    "@type": "Organization",
    name: "Ozeonix Infinity",
    url: "https://ozeonix.com",
  },
  areaServed: "Worldwide",
  serviceType: "Software Development",
  description:
    "Custom websites, Flutter mobile apps, CRM systems, ERP solutions, UI/UX design, cloud deployment and AI-ready automation for ambitious businesses and institutions.",
};

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: "Home", path: "/en" },
  { name: "Services", path: "/en/services" },
]);

export const Route = createFileRoute("/services/")({
  beforeLoad: () => {
    throw redirect({ to: "/$market/services", params: { market: "en" }, statusCode: 301 });
  },
  head: () =>
    buildSeoHead({
      path: "/en/services",
      title: "Custom Software Development Services | Ozeonix Infinity",
      description:
        "Explore custom CRM, ERP, LMS, website, mobile app and cloud development services from Ozeonix Infinity.",
      ogTitle: "Custom Software Development Services | Ozeonix Infinity",
      ogDescription: "Custom CRM, ERP, LMS, website, mobile app and cloud development services.",
      jsonLd: [SERVICE_JSONLD, BREADCRUMB_JSONLD],
    }),
  component: ServicesPageView,
});
