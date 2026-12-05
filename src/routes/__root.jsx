import { QueryClientProvider } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  ScrollRestoration,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { detectLocaleFromPath, getLocaleConfig } from "../config/locales";

import appCss from "../styles.css?url";
import { reportOzeonixError } from "../lib/ozeonix-error-reporting";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
import CookieConsent from "../components/CookieConsent.jsx";
import { CONSENT_COOKIE_NAME } from "../lib/consent";
import { MarketProvider } from "../lib/market/MarketContext.jsx";
import { applyRevealConfig } from "../lib/revealConfig";
import { captureReferralCode } from "../lib/referral.js";

function NotFoundComponent() {
  return (
    <section className="oz-section" aria-label="Page not found">
      <div className="oz-container oz-center">
        <span className="oz-eyebrow">404</span>
        <h1>We couldn’t find that page</h1>
        <p className="oz-muted">The link may be broken, or the page may have moved.</p>
        <Link to="/en" className="oz-btn oz-btn--primary" style={{ marginTop: 16 }}>
          Go home
        </Link>
      </div>
    </section>
  );
}

function ErrorComponent({ error, reset }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportOzeonixError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <section className="oz-section" aria-label="Something went wrong">
      <div className="oz-container oz-center">
        <span className="oz-eyebrow">Something went wrong</span>
        <h1>This page didn’t load</h1>
        <p className="oz-muted">You can try again, or head back to the homepage.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 16 }}>
          <button
            className="oz-btn oz-btn--primary"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <Link to="/en" className="oz-btn oz-btn--outline">
            Go home
          </Link>
        </div>
      </div>
    </section>
  );
}

const GTM_ID = "GTM-PSSFZGTQ";
const ORGANIZATION_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Ozeonix Infinity",
  url: "https://ozeonix.com",
  logo: "https://ozeonix.com/assets/ozeonix-infinity-nav-logo.png",
  description:
    "Ozeonix Infinity builds custom CRM, ERP, LMS, websites and mobile apps for ambitious businesses and institutions.",
  slogan: "Shape Thought. Power Tomorrow",
  areaServed: "Worldwide",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Customer Support",
    telephone: "+977-9769294624",
    availableLanguage: ["English", "Nepali", "Hindi"],
  },
  sameAs: [
    "https://www.linkedin.com/company/ozeonix-infinity",
    "https://www.instagram.com/ozeonix.infinity",
    "https://www.facebook.com/ozeonix.infinity",
  ],
};

export const Route = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { httpEquiv: "content-language", content: "en" },
      { name: "google", content: "translate" },
      { title: "Ozeonix Infinity | Custom CRM, ERP, LMS, Web & Mobile Development" },
      {
        name: "description",
        content:
          "Ozeonix Infinity designs and develops custom CRM, ERP, LMS, websites and mobile apps for businesses, schools and growing teams. Shape Thought. Power Tomorrow.",
      },
      {
        name: "keywords",
        content:
          "custom software development, CRM development, ERP software, learning management systems, website development, mobile app development, Flutter development, e-commerce platforms, POS software, HRMS software, business automation, Ozeonix Infinity",
      },
      { name: "author", content: "Ozeonix Infinity" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:site_name", content: "Ozeonix Infinity" },
    ],

    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "preload",
        as: "style",
        href: "https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Mulish:wght@400;500;600;700;800&display=swap",
      },
      {
        rel: "stylesheet",
        id: "oz-google-fonts",
        media: "print",
        href: "https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Mulish:wght@400;500;600;700;800&display=swap",
      },
    ],
    scripts: [
      {
        children: `(function(){var l=document.getElementById('oz-google-fonts');if(!l)return;var enable=function(){l.media='all';};if(l.sheet)enable();else l.addEventListener('load',enable,{once:true});})();`,
      },
      {
        children: `(function(){try{var dl=window.dataLayer=window.dataLayer||[];var c=document.cookie.match(/(?:^|;\\s*)${CONSENT_COOKIE_NAME}=([^;]*)/);var p=c&&c[1]?JSON.parse(decodeURIComponent(c[1])):null;var a=p&&p.analytics===true?'granted':'denied';var f=p&&p.preferences===false?'denied':'granted';dl.push(['consent','default',{analytics_storage:a,ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',functionality_storage:f,security_storage:'granted'}]);}catch(e){}})();`,
      },
      {
        children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(ORGANIZATION_JSONLD),
      },
      {
        children: `function googleTranslateElementInit(){if(window.google&&window.google.translate){new window.google.translate.TranslateElement({pageLanguage:'en',autoDisplay:true,multilanguagePage:true},'google_translate_element');}}`,
      },
      {
        src: "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit",
        async: true,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const localeSlug = detectLocaleFromPath(pathname);
  const htmlLang = getLocaleConfig(localeSlug).htmlLang;

  return (
    <html lang={htmlLang}>
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <div id="google_translate_element" style={{ display: "none" }} aria-hidden="true" />
        <ScrollRestoration />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useEffect(() => {
    applyRevealConfig();
    captureReferralCode();

    const root = document.documentElement;
    const connection =
      navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const saveData = connection?.saveData === true;
    const slowNetwork =
      connection?.effectiveType && /^(slow-2g|2g|3g)$/.test(connection.effectiveType);
    const lowMemory = typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 2;
    if (saveData || slowNetwork || lowMemory) root.classList.add("oz-lite");
    return () => root.classList.remove("oz-lite");
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <MarketProvider>
        <a href="#main-content" className="oz-skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
        <Footer />
        <WhatsAppButton />
        <CookieConsent />
      </MarketProvider>
    </QueryClientProvider>
  );
}
