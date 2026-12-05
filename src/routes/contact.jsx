import { createFileRoute } from "@tanstack/react-router";
import ContactPageView from "../components/pages/ContactPageView.jsx";
import { buildBreadcrumbJsonLd, buildSeoHead } from "../lib/seo";

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact" },
]);

export const Route = createFileRoute("/contact")({
  head: () =>
    buildSeoHead({
      path: "/contact",
      title: "Contact Ozeonix Infinity - Start Your Software Project",
      description:
        "Contact Ozeonix Infinity for custom CRM, ERP, LMS, website and mobile app development. Get a free consultation for your next digital product.",
      ogTitle: "Contact Ozeonix Infinity - Start Your Software Project",
      ogDescription:
        "Get a free consultation for custom CRM, ERP, LMS, website and mobile app development.",
      jsonLd: [BREADCRUMB_JSONLD],
    }),
  component: ContactPageView,
});
