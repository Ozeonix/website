import { createFileRoute, redirect } from "@tanstack/react-router";
import AboutPageView from "../components/pages/AboutPageView.jsx";
import { buildBreadcrumbJsonLd, buildSeoHead } from "../lib/seo";

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: "Home", path: "/en" },
  { name: "About Us", path: "/en/about" },
]);

export const Route = createFileRoute("/about")({
  beforeLoad: () => {
    throw redirect({ to: "/$market/about", params: { market: "en" }, statusCode: 301 });
  },
  head: () =>
    buildSeoHead({
      path: "/en/about",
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
