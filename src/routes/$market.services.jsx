import { createFileRoute } from "@tanstack/react-router";
import ServicesPageView from "../components/pages/ServicesPageView.jsx";
import { buildBreadcrumbJsonLd, buildLocaleHead } from "../lib/seo";
import { getLocaleConfig, normalizeLocaleSlug } from "../config/locales";

export const Route = createFileRoute("/$market/services")({
  head: ({ params }) => {
    const localeSlug = normalizeLocaleSlug(params?.market);
    const locale = getLocaleConfig(localeSlug);
    const serviceJsonLd = {
      "@context": "https://schema.org",
      "@type": "Service",
      name:
        localeSlug === "en-np"
          ? "Custom Software, CRM, ERP & eSewa Web Development in Nepal"
          : "Custom Software, CRM & ERP Development Services",
      provider: {
        "@type": "Organization",
        name: "Ozeonix Infinity",
        url: "https://ozeonix.com",
      },
      areaServed: localeSlug === "en-np" ? "Nepal" : "Worldwide",
      serviceType: "Software Development",
      description: locale.seo.servicesDescription,
    };
    const breadcrumb = buildBreadcrumbJsonLd([
      { name: "Home", path: `/${localeSlug}` },
      { name: "Services", path: `/${localeSlug}/services` },
    ]);
    return buildLocaleHead({
      path: `/${localeSlug}/services`,
      localeSlug,
      jsonLd: [serviceJsonLd, breadcrumb],
    });
  },
  component: ServicesPageView,
});
