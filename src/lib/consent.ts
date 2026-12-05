export const CONSENT_COOKIE_NAME = "oz.consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "oz:open-cookie-settings";
export const CONSENT_DOMAIN = "ozeonix.com";
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

export type OptionalConsentKey =
  "functional" | "analytics" | "performance" | "advertisement" | "uncategorised";

export type ConsentCategoryKey = "necessary" | OptionalConsentKey;

export interface CookieCategoryDefinition {
  key: ConsentCategoryKey;
  label: string;
  description: string;
  alwaysActive?: boolean;
}

export const COOKIE_CATEGORIES: readonly CookieCategoryDefinition[] = [
  {
    key: "necessary",
    label: "Necessary",
    alwaysActive: true,
    description:
      "Necessary cookies are required to enable the basic features of this site, such as providing secure log-in or adjusting your consent preferences. These cookies do not store any personally identifiable data.",
  },
  {
    key: "functional",
    label: "Functional",
    description:
      "Functional cookies help perform certain functionalities like sharing the content of the website on social media platforms, collecting feedback, and other third-party features.",
  },
  {
    key: "analytics",
    label: "Analytics",
    description:
      "Analytical cookies are used to understand how visitors interact with the website. These cookies help provide information on metrics such as the number of visitors, bounce rate, traffic source, etc.",
  },
  {
    key: "performance",
    label: "Performance",
    description:
      "Performance cookies are used to understand and analyse the key performance indexes of the website which helps in delivering a better user experience for the visitors.",
  },
  {
    key: "advertisement",
    label: "Advertisement",
    description:
      "Advertisement cookies are used to provide visitors with customised advertisements based on the pages you visited previously and to analyse the effectiveness of the ad campaigns.",
  },
  {
    key: "uncategorised",
    label: "Uncategorised",
    description:
      "Other uncategorised cookies are those that are being analysed and have not been classified into a category as yet.",
  },
] as const;

export interface CookieConsentPreferences {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  performance: boolean;
  advertisement: boolean;
  uncategorised: boolean;
  updatedAt: string;
}

export type OptionalConsentValues = Pick<
  CookieConsentPreferences,
  "functional" | "analytics" | "performance" | "advertisement" | "uncategorised"
>;

export const DEFAULT_CONSENT: CookieConsentPreferences = {
  necessary: true,
  functional: false,
  analytics: false,
  performance: false,
  advertisement: false,
  uncategorised: false,
  updatedAt: "",
};

export const ALL_ACCEPTED_CONSENT: OptionalConsentValues = {
  functional: true,
  analytics: true,
  performance: true,
  advertisement: true,
  uncategorised: true,
};

export const ALL_REJECTED_CONSENT: OptionalConsentValues = {
  functional: false,
  analytics: false,
  performance: false,
  advertisement: false,
  uncategorised: false,
};

type LegacyParsedConsent = Partial<CookieConsentPreferences> & {
  preferences?: boolean;
};

export function normalizeConsentPayload(
  raw: LegacyParsedConsent | null | undefined,
): CookieConsentPreferences {
  return {
    necessary: true,
    functional: Boolean(raw?.functional ?? raw?.preferences ?? false),
    analytics: Boolean(raw?.analytics ?? false),
    performance: Boolean(raw?.performance ?? false),
    advertisement: Boolean(raw?.advertisement ?? false),
    uncategorised: Boolean(raw?.uncategorised ?? false),
    updatedAt: typeof raw?.updatedAt === "string" ? raw.updatedAt : "",
  };
}

export function readConsent(): CookieConsentPreferences | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie || "";
  const match = cookies.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE_NAME}=([^;]*)`));
  if (!match?.[1]) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(match[1])) as LegacyParsedConsent;
    return normalizeConsentPayload(parsed);
  } catch {
    return null;
  }
}

export function pushConsentToDataLayer(
  prefs: Partial<OptionalConsentValues>,
  mode: "default" | "update" = "update",
): void {
  if (typeof window === "undefined") return;
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    const analyticsGranted = Boolean(prefs.analytics || prefs.performance);
    const adGranted = Boolean(prefs.advertisement);
    const functionalGranted = Boolean(prefs.functional);

    const payload = {
      analytics_storage: analyticsGranted ? "granted" : "denied",
      ad_storage: adGranted ? "granted" : "denied",
      ad_user_data: adGranted ? "granted" : "denied",
      ad_personalization: adGranted ? "granted" : "denied",
      functionality_storage: functionalGranted ? "granted" : "denied",
      personalization_storage: functionalGranted ? "granted" : "denied",
      security_storage: "granted",
    };

    // Google Consent Mode v2 command array format understood by GTM
    w.dataLayer.push(["consent", mode, payload]);
    if (mode === "update") {
      w.dataLayer.push({
        event: "cookie_consent_updated",
        consent_functional: functionalGranted,
        consent_analytics: Boolean(prefs.analytics),
        consent_performance: Boolean(prefs.performance),
        consent_advertisement: adGranted,
        consent_uncategorised: Boolean(prefs.uncategorised),
      });
    }
  } catch {
    // ignore dataLayer errors
  }
}

export function writeConsent(prefs: OptionalConsentValues): CookieConsentPreferences {
  const full: CookieConsentPreferences = {
    necessary: true,
    functional: Boolean(prefs.functional),
    analytics: Boolean(prefs.analytics),
    performance: Boolean(prefs.performance),
    advertisement: Boolean(prefs.advertisement),
    uncategorised: Boolean(prefs.uncategorised),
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
