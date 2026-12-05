import { createFileRoute } from "@tanstack/react-router";
import AboutPageView from "../components/pages/AboutPageView.jsx";
import { buildBreadcrumbJsonLd, buildSeoHead } from "../lib/seo";

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
]);

export const Route = createFileRoute("/about")({
  head: () =>
    buildSeoHead({
      path: "/about",
      title: "About Us - Ozeonix Infinity",
      description:
        "Ozeonix Infinity is a technology studio helping startups, institutions and businesses transform ideas into reliable digital products.",
      ogTitle: "About Us - Ozeonix Infinity",
      ogDescription:
        "We build websites, mobile apps, CRM and ERP systems that businesses can actually rely on.",
      jsonLd: [BREADCRUMB_JSONLD],
    }),
  component: AboutPageView,
});
