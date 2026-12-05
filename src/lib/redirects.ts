const LOCALE_ROOT_REDIRECTS = new Set(["/", "/about", "/services", "/contact"]);
const LEGACY_PREFIX_RE = /^\/(np|in|global)(\/(?:about|services|contact))?\/?$/i;
const CANONICAL_LOCALE_TRAILING_RE = /^\/(en-np|en)(\/(?:about|services|contact))?\/+$/i;

/**
 * Resolves 301 permanent redirects for legacy market prefixes (/np, /in, /global),
 * root-level duplicates (/, /about, /services, /contact -> /en...), and trailing slashes.
 * Never auto-redirects based on visitor IP so search engines & users can access any locale.
 */
export function resolvePermanentRedirect(pathname: string, search = ""): string | null {
  if (pathname.startsWith("/api/") || pathname.startsWith("/assets/")) return null;

  const lower = pathname.toLowerCase();
  const normalizedNoSlash = lower.length > 1 ? lower.replace(/\/+$/, "") : lower;

  if (LOCALE_ROOT_REDIRECTS.has(normalizedNoSlash)) {
    const suffix = normalizedNoSlash === "/" ? "" : normalizedNoSlash;
    return `/en${suffix}${search}`;
  }

  const legacyMatch = pathname.match(LEGACY_PREFIX_RE);
  if (legacyMatch) {
    const targetBase = legacyMatch[1].toLowerCase() === "np" ? "/en-np" : "/en";
    const subpage = (legacyMatch[2] || "").toLowerCase();
    return `${targetBase}${subpage}${search}`;
  }

  const trailingMatch = pathname.match(CANONICAL_LOCALE_TRAILING_RE);
  if (trailingMatch) {
    const base = trailingMatch[1].toLowerCase();
    const sub = (trailingMatch[2] || "").toLowerCase();
    return `/${base}${sub}${search}`;
  }

  if (pathname.length > 1 && pathname.endsWith("/")) {
    return `${pathname.replace(/\/+$/, "")}${search}`;
  }

  return null;
}

/**
 * Identifies non-production / preview hostnames that must send X-Robots-Tag: noindex, nofollow.
 */
export function isStagingOrPreviewHost(
  urlStr: string,
  forwardedHost?: string | null,
  envSiteEnv?: string | undefined,
  envNoindex?: string | undefined,
): boolean {
  if (envSiteEnv === "staging" || envNoindex === "1") return true;
  try {
    const host = (forwardedHost || new URL(urlStr).hostname).split(":")[0].toLowerCase();
    if (!host) return false;
    if (host === "ozeonix.com" || host === "www.ozeonix.com") return false;
    if (host === "localhost" || host === "127.0.0.1") return false;
    return (
      host.endsWith(".workers.dev") ||
      host.endsWith(".pages.dev") ||
      host.endsWith(".vercel.app") ||
      host.startsWith("staging.") ||
      host.startsWith("preview.")
    );
  } catch {
    return false;
  }
}
