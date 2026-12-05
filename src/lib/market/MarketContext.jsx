import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import {
  MARKETS,
  getMarketConfig,
  normalizeMarketCode,
  isValidMarketCode,
} from "../../config/markets";
import {
  getMarketCookie,
  setMarketCookie,
  detectClientFallbackMarket,
} from "../../services/CountryDetectionService";
import {
  getLocaleConfig,
  localeSlugToMarketCode,
  marketCodeToLocaleSlug,
} from "../../config/locales";
import { hasRegionalVariants, normalizePathWithoutMarket } from "../seo";

const MarketContext = createContext(null);

export function MarketProvider({ children, routeMarket }) {
  const [activeMarketCode, setActiveMarketCode] = useState(() => {
    if (routeMarket && isValidMarketCode(routeMarket)) {
      const normalized = normalizeMarketCode(routeMarket);
      return normalized === "IN" ? "GLOBAL" : normalized;
    }
    const cookieMarket = getMarketCookie();
    if (cookieMarket && cookieMarket !== "IN") {
      return cookieMarket;
    }
    return "GLOBAL";
  });

  // Sync if routeMarket prop changes
  useEffect(() => {
    if (routeMarket && isValidMarketCode(routeMarket)) {
      const normalized = normalizeMarketCode(routeMarket);
      const effective = normalized === "IN" ? "GLOBAL" : normalized;
      setActiveMarketCode(effective);
      setMarketCookie(effective);
    }
  }, [routeMarket]);

  // Client-side fallback detection on mount if no cookie is set and no routeMarket
  useEffect(() => {
    if (!routeMarket && typeof window !== "undefined") {
      const existingCookie = getMarketCookie();
      if (!existingCookie) {
        const detected = detectClientFallbackMarket();
        if (detected !== "GLOBAL") {
          setActiveMarketCode(detected);
        }
      }
    }
  }, [routeMarket]);

  const switchMarket = useCallback((targetMarket) => {
    const raw = normalizeMarketCode(targetMarket);
    const normalized = raw === "IN" ? "GLOBAL" : raw;
    setActiveMarketCode(normalized);
    setMarketCookie(normalized);

    if (typeof window === "undefined") return;

    const currentPath = window.location.pathname;
    const search = window.location.search || "";
    const hash = window.location.hash || "";
    const targetSlug = marketCodeToLocaleSlug(normalized);

    const stripped = normalizePathWithoutMarket(currentPath);
    const suffix = stripped === "/" ? "" : stripped;
    const newPath = hasRegionalVariants(stripped)
      ? `/${targetSlug}${suffix}`
      : `/${targetSlug}`;

    window.location.href = `${newPath.replace(/\/+/g, "/")}${search}${hash}`;
  }, []);

  const getLocalizedPath = useCallback(
    (path, targetMarket) => {
      const code = targetMarket
        ? normalizeMarketCode(targetMarket)
        : localeSlugToMarketCode(marketCodeToLocaleSlug(activeMarketCode));
      const targetSlug = marketCodeToLocaleSlug(code === "IN" ? "GLOBAL" : code);
      const stripped = normalizePathWithoutMarket(path);

      // Non-localized routes stay cleanly at root without nonexistent /en-np/* prefixes
      if (!hasRegionalVariants(stripped)) {
        return stripped;
      }

      if (stripped === "/") {
        return `/${targetSlug}`;
      }

      return `/${targetSlug}${stripped}`.replace(/\/+/g, "/");
    },
    [activeMarketCode],
  );

  const currentMarket = useMemo(() => {
    return getMarketConfig(activeMarketCode);
  }, [activeMarketCode]);

  const localeConfig = useMemo(() => {
    return getLocaleConfig(marketCodeToLocaleSlug(activeMarketCode));
  }, [activeMarketCode]);

  const value = useMemo(
    () => ({
      marketCode: activeMarketCode,
      localeSlug: localeConfig.slug,
      localeConfig,
      currentMarket,
      switchMarket,
      getLocalizedPath,
      isNepal: activeMarketCode === "NP",
      isIndia: false,
      isGlobal: activeMarketCode === "GLOBAL",
    }),
    [activeMarketCode, localeConfig, currentMarket, switchMarket, getLocalizedPath],
  );

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket() {
  const context = useContext(MarketContext);
  if (!context) {
    return {
      marketCode: "GLOBAL",
      localeSlug: "en",
      localeConfig: getLocaleConfig("en"),
      currentMarket: MARKETS.GLOBAL,
      switchMarket: () => {},
      getLocalizedPath: (p) => (hasRegionalVariants(p) ? `/en${p === "/" ? "" : p}` : p),
      isNepal: false,
      isIndia: false,
      isGlobal: true,
    };
  }
  return context;
}
