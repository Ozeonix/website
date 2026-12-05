import { createFileRoute } from "@tanstack/react-router";
import AboutPageView from "../components/pages/AboutPageView.jsx";
import { buildBreadcrumbJsonLd, buildLocaleHead } from "../lib/seo";
import { normalizeLocaleSlug } from "../config/locales";

export const Route = createFileRoute("/$market/about")({
  head: ({ params }) => {
    const localeSlug = normalizeLocaleSlug(params?.market);
    const breadcrumb = buildBreadcrumbJsonLd([
      { name: "Home", path: `/${localeSlug}` },
      { name: "About Us", path: `/${localeSlug}/about` },
    ]);
    return buildLocaleHead({
      path: `/${localeSlug}/about`,
      localeSlug,
      jsonLd: [breadcrumb],
    });
  },
  component: AboutPageView,
});
