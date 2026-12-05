import { createFileRoute, Outlet, notFound, redirect } from "@tanstack/react-router";
import { MarketProvider } from "../lib/market/MarketContext.jsx";
import {
  getLegacyRedirectLocale,
  isPublishedLocaleSlug,
  localeSlugToMarketCode,
  normalizeLocaleSlug,
} from "../config/locales";
import { normalizePathWithoutMarket } from "../lib/seo";

export const Route = createFileRoute("/$market")({
  beforeLoad: ({ params, location }) => {
    const legacyTarget = getLegacyRedirectLocale(params?.market);
    if (legacyTarget) {
      const stripped = normalizePathWithoutMarket(location.pathname);
      const suffix = stripped === "/" ? "" : stripped;
      throw redirect({
        href: `/${legacyTarget}${suffix}`,
        statusCode: 301,
      });
    }
    if (!isPublishedLocaleSlug(params?.market)) {
      throw notFound();
    }
    const localeSlug = normalizeLocaleSlug(params.market);
    if (params.market !== localeSlug) {
      const stripped = normalizePathWithoutMarket(location.pathname);
      const suffix = stripped === "/" ? "" : stripped;
      throw redirect({
        href: `/${localeSlug}${suffix}`,
        statusCode: 301,
      });
    }
    return {
      localeSlug,
      marketCode: localeSlugToMarketCode(localeSlug),
    };
  },
  loader: ({ params }) => {
    const localeSlug = normalizeLocaleSlug(params?.market);
    return {
      localeSlug,
      marketCode: localeSlugToMarketCode(localeSlug),
    };
  },
  component: MarketLayout,
});

function MarketLayout() {
  const { marketCode } = Route.useLoaderData();

  return (
    <MarketProvider routeMarket={marketCode}>
      <Outlet />
    </MarketProvider>
  );
}
