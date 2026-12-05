import { createFileRoute } from "@tanstack/react-router";
import ContactPageView from "../components/pages/ContactPageView.jsx";
import { buildBreadcrumbJsonLd, buildLocaleHead } from "../lib/seo";
import { normalizeLocaleSlug } from "../config/locales";

export const Route = createFileRoute("/$market/contact")({
  head: ({ params }) => {
    const localeSlug = normalizeLocaleSlug(params?.market);
    const breadcrumb = buildBreadcrumbJsonLd([
      { name: "Home", path: `/${localeSlug}` },
      { name: "Contact", path: `/${localeSlug}/contact` },
    ]);
    return buildLocaleHead({
      path: `/${localeSlug}/contact`,
      localeSlug,
      jsonLd: [breadcrumb],
    });
  },
  component: ContactPageView,
});
