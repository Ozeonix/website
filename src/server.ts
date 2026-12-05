import "./lib/error-capture";

import { cacheGet, cacheSet } from "./lib/cache.server";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { isStagingOrPreviewHost, resolvePermanentRedirect } from "./lib/redirects";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} - try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com https://translate.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://images.unsplash.com https://res.cloudinary.com https://www.googletagmanager.com https://www.gstatic.com https://translate.googleapis.com https://fonts.gstatic.com",
  "connect-src 'self' https://*.supabase.co https://www.googletagmanager.com https://www.google-analytics.com https://translate.googleapis.com https://translate-pa.googleapis.com",
  "frame-src 'self' https://www.googletagmanager.com https://translate.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

const PRIVATE_PATH_PREFIXES = [
  "/_authenticated",
  "/admin",
  "/partner",
  "/api/",
  "/payment/",
  "/email/",
];

function withSecurityAndCacheHeaders(response: Response, request: Request): Response {
  const headers = new Headers(response.headers);
  const url = new URL(request.url);

  if (!headers.has("X-Content-Type-Options")) headers.set("X-Content-Type-Options", "nosniff");
  if (!headers.has("X-Frame-Options")) headers.set("X-Frame-Options", "DENY");
  if (!headers.has("Referrer-Policy")) {
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  }
  if (!headers.has("Permissions-Policy")) {
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  }
  if (!headers.has("Content-Security-Policy-Report-Only")) {
    headers.set("Content-Security-Policy-Report-Only", CSP_REPORT_ONLY);
  }

  const proto = request.headers.get("x-forwarded-proto") || url.protocol;
  if (proto.startsWith("https") && !headers.has("Strict-Transport-Security")) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  // Prevent accidental search-engine indexing on staging/preview domains.
  if (
    isStagingOrPreviewHost(
      request.url,
      request.headers.get("x-forwarded-host"),
      process.env.SITE_ENV,
      process.env.NOINDEX,
    )
  ) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  // Apply explicit CDN / browser caching strategy.
  const pathname = url.pathname;
  const contentType = headers.get("content-type") ?? "";
  if (PRIVATE_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    headers.set("Cache-Control", "private, no-store");
  } else if (pathname === "/sitemap.xml") {
    headers.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
  } else if (
    (request.method === "GET" || request.method === "HEAD") &&
    response.status === 200 &&
    contentType.includes("text/html") &&
    !headers.has("Cache-Control")
  ) {
    headers.set("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=86400");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const SSR_CACHE_TTL_SECONDS = 120;
const SSR_MAX_BODY_BYTES = 180 * 1024;

function isCacheablePublicHtmlRequest(request: Request, url: URL): boolean {
  if (request.method !== "GET" || url.search !== "") return false;
  if (PRIVATE_PATH_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return false;
  if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt") return false;
  if (
    isStagingOrPreviewHost(
      request.url,
      request.headers.get("x-forwarded-host"),
      process.env.SITE_ENV,
      process.env.NOINDEX,
    )
  ) {
    return false;
  }
  const cookie = request.headers.get("cookie") || "";
  if (/(?:sb-|oz_session|admin|token)/i.test(cookie)) return false;
  return true;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (request.method === "GET" || request.method === "HEAD") {
        const redirectTarget = resolvePermanentRedirect(url.pathname, url.search);
        if (redirectTarget) {
          const targetUrl = new URL(redirectTarget, url.origin).toString();
          return withSecurityAndCacheHeaders(
            new Response(null, {
              status: 301,
              headers: {
                Location: targetUrl,
                "Cache-Control": "public, max-age=3600, s-maxage=86400",
              },
            }),
            request,
          );
        }
      }

      const canCacheHtml = isCacheablePublicHtmlRequest(request, url);
      const cacheKey = `ssr:html:v1:${url.pathname}`;
      if (canCacheHtml) {
        const cachedHtml = await cacheGet(cacheKey);
        if (cachedHtml !== null) {
          return withSecurityAndCacheHeaders(
            new Response(cachedHtml, {
              status: 200,
              headers: {
                "content-type": "text/html; charset=utf-8",
                "x-cache": "HIT",
              },
            }),
            request,
          );
        }
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);

      if (
        canCacheHtml &&
        normalized.status === 200 &&
        !normalized.headers.has("set-cookie") &&
        (normalized.headers.get("content-type") ?? "").includes("text/html")
      ) {
        const htmlBody = await normalized.clone().text();
        if (htmlBody.length > 0 && htmlBody.length <= SSR_MAX_BODY_BYTES) {
          await cacheSet(cacheKey, htmlBody, SSR_CACHE_TTL_SECONDS);
        }
        const missResponse = withSecurityAndCacheHeaders(normalized, request);
        missResponse.headers.set("X-Cache", "MISS");
        return missResponse;
      }

      return withSecurityAndCacheHeaders(normalized, request);
    } catch (error) {
      console.error(error);
      return withSecurityAndCacheHeaders(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
        request,
      );
    }
  },
};
