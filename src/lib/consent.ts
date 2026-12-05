export const CONSENT_COOKIE_NAME = "oz.consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "oz:open-cookie-settings";
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

export interface CookieConsentPreferences {
  essential: true;
  analytics: boolean;
  preferences: boolean;
  updatedAt: string;
}

export const DEFAULT_CONSENT: CookieConsentPreferences = {
  essential: true,
  analytics: false,
  preferences: true,
  updatedAt: "",
};

export function readConsent(): CookieConsentPreferences | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie || "";
  const match = cookies.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE_NAME}=([^;]*)`));
  if (!match?.[1]) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(match[1])) as Partial<CookieConsentPreferences>;
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      preferences: parsed.preferences !== false,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return null;
  }
}

export function pushConsentToDataLayer(
  prefs: Pick<CookieConsentPreferences, "analytics" | "preferences">,
  mode: "default" | "update" = "update",
): void {
  if (typeof window === "undefined") return;
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    const payload = {
      analytics_storage: prefs.analytics ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      functionality_storage: prefs.preferences ? "granted" : "denied",
      security_storage: "granted",
    };
    // Google Consent Mode v2 command array format understood by GTM
    w.dataLayer.push(["consent", mode, payload]);
    if (mode === "update") {
      w.dataLayer.push({
        event: "cookie_consent_updated",
        consent_analytics: prefs.analytics,
        consent_preferences: prefs.preferences,
      });
    }
  } catch {
    // ignore dataLayer errors
  }
}

export function writeConsent(
  prefs: Pick<CookieConsentPreferences, "analytics" | "preferences">,
): CookieConsentPreferences {
  const full: CookieConsentPreferences = {
    essential: true,
    analytics: Boolean(prefs.analytics),
    preferences: Boolean(prefs.preferences),
    updatedAt: new Date().toISOString(),
  };

  if (typeof document !== "undefined") {
    const secure =
      typeof window !== "undefined" && window.location?.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(
      JSON.stringify(full),
    )}; path=/; max-age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  }

  pushConsentToDataLayer(full, "update");
  return full;
}

export function openCookieSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}
