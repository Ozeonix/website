export const SITE_URL = "https://ozeonix.com";
export const OG_ASSET_VERSION = "20261205";

export type OgImageMimeType = "image/png" | "image/jpeg" | "image/webp";

export interface PageSocialConfig {
  /** Normalized route key, e.g. "/en", "/en-np/services", "/services/erp-development". */
  key: string;
  /** Filename inside public/assets/og/ for generated static branded OG cards. */
  imageFile: string;
  eyebrow: string;
  headline: string;
  tagline: string;
  highlights: string[];
  accentLabel: string;
  ogTitle: string;
  ogDescription: string;
  ogImageAlt: string;
  type?: "website" | "article";
}

export const SITE_SOCIAL_DEFAULTS = {
  siteName: "Ozeonix Infinity",
  defaultTitle: "Ozeonix Infinity | Custom CRM, ERP, LMS, Web & Mobile Development",
  defaultDescription:
    "Ozeonix Infinity builds custom CRM, ERP, LMS, websites and mobile apps for businesses, schools and growing teams worldwide.",
  defaultImage: `${SITE_URL}/assets/og/og-home.png?v=${OG_ASSET_VERSION}`,
  defaultImageAlt:
    "Ozeonix Infinity — Custom CRM, ERP, LMS, Web and Flutter Mobile App Engineering Studio",
  defaultType: "website" as const,
  twitterCard: "summary_large_image" as const,
  imageWidth: 1200,
  imageHeight: 630,
};

export function buildOgAssetUrl(imageFile: string): string {
  return `${SITE_URL}/assets/og/${imageFile}?v=${OG_ASSET_VERSION}`;
}

export function normalizeSocialImageUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) {
    return SITE_SOCIAL_DEFAULTS.defaultImage;
  }
  const trimmed = rawUrl.trim();
  const absolute = trimmed.startsWith("http")
    ? trimmed
    : `${SITE_URL}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;

  if (absolute.includes("images.unsplash.com")) {
    try {
      const parsed = new URL(absolute);
      parsed.searchParams.delete("auto");
      parsed.searchParams.set("fm", "jpg");
      parsed.searchParams.set("fit", "crop");
      parsed.searchParams.set("w", "1200");
      parsed.searchParams.set("h", "630");
      if (!parsed.searchParams.has("q")) parsed.searchParams.set("q", "80");
      return parsed.toString();
    } catch {
      return absolute;
    }
  }
  return absolute;
}

export function inferImageMimeType(url: string): OgImageMimeType {
  const clean = url.split("?")[0]?.toLowerCase() ?? "";
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.includes("images.unsplash.com")) return "image/jpeg";
  return "image/png";
}

export const PAGE_SOCIAL_REGISTRY: Record<string, PageSocialConfig> = {
  "/en": {
    key: "/en",
    imageFile: "og-home.png",
    eyebrow: "Global Engineering Studio",
    headline: "Business software that fits how you work.",
    tagline:
      "Custom CRM, modular ERP, school LMS, high-speed web platforms, and cross-platform Flutter apps engineered for ambitious teams worldwide.",
    highlights: ["USD Remote Delivery", "CRM • ERP • LMS", "React & Flutter"],
    accentLabel: "ozeonix.com/en",
    ogTitle: "Custom CRM, ERP, LMS, Web & Mobile Development | Ozeonix Infinity",
    ogDescription:
      "International software engineering studio building custom CRM, ERP, LMS, websites and Flutter mobile apps for ambitious businesses worldwide.",
    ogImageAlt:
      "Ozeonix Infinity homepage preview — Custom CRM, ERP, LMS, Web and Flutter Mobile Development",
  },
  "/en-np": {
    key: "/en-np",
    imageFile: "og-home-np.png",
    eyebrow: "Nepal Desk • NPR & eSewa",
    headline: "Custom software crafted for Nepal & global teams.",
    tagline:
      "School & college ERP, LMS portals, custom CRM, eSewa payment integration, and Flutter apps with dedicated Janakpur engineering support.",
    highlights: ["NPR & eSewa Ready", "School ERP & LMS", "Janakpur Support"],
    accentLabel: "ozeonix.com/en-np",
    ogTitle: "Software Development Company in Nepal | ERP, CRM & Mobile Apps | Ozeonix Infinity",
    ogDescription:
      "Custom CRM, school and college ERP, LMS, eSewa-ready web platforms and Flutter mobile apps built for Nepalese institutions and enterprises.",
    ogImageAlt:
      "Ozeonix Infinity Nepal preview — School ERP, LMS, Custom CRM and eSewa Web Development in NPR",
  },
  "/en/about": {
    key: "/en/about",
    imageFile: "og-about.png",
    eyebrow: "About Ozeonix Infinity",
    headline: "Direct engineering craft, zero outsourcing layers.",
    tagline:
      "Partner directly with the product designers and full-stack engineers building your ERP, CRM, LMS, and cloud platforms.",
    highlights: ["Direct Senior Access", "Transparent Milestones", "Long-Term Support"],
    accentLabel: "ozeonix.com/en/about",
    ogTitle: "About Ozeonix Infinity | Global Software Engineering Studio",
    ogDescription:
      "Discover how Ozeonix Infinity partners with startups, enterprises and institutions worldwide to design and build reliable custom software.",
    ogImageAlt:
      "About Ozeonix Infinity — Product-led software engineering team and remote partnership approach",
  },
  "/en-np/about": {
    key: "/en-np/about",
    imageFile: "og-about-np.png",
    eyebrow: "About Us • Nepal Studio",
    headline: "Built in Nepal. Engineered for reliability everywhere.",
    tagline:
      "From our engineering desk in Janakpur, we build tailored ERP, CRM, and education platforms trusted across Nepal and international markets.",
    highlights: ["Janakpur, Nepal", "Education & SME Tech", "Global Standards"],
    accentLabel: "ozeonix.com/en-np/about",
    ogTitle: "About Ozeonix Infinity Nepal | Technology Studio in Janakpur",
    ogDescription:
      "Meet Ozeonix Infinity in Nepal: building school ERPs, business CRMs, and web & mobile software for Nepalese organizations and global teams.",
    ogImageAlt:
      "About Ozeonix Infinity Nepal — Janakpur engineering studio building local and global software",
  },
  "/en/services": {
    key: "/en/services",
    imageFile: "og-services.png",
    eyebrow: "Engineering Services",
    headline: "Full-stack custom software built around your workflow.",
    tagline:
      "Tailored CRM pipelines, modular ERP operations, school LMS platforms, React web apps, Flutter mobile apps, and cloud integrations.",
    highlights: ["Custom CRM & ERP", "LMS Platforms", "Web, Mobile & Cloud"],
    accentLabel: "ozeonix.com/en/services",
    ogTitle: "Custom Software, CRM, ERP & Mobile App Services | Ozeonix Infinity",
    ogDescription:
      "Full-stack custom software engineering in USD for global teams: CRM platforms, modular ERP systems, LMS portals, Flutter mobile apps and AI workflows.",
    ogImageAlt:
      "Ozeonix Infinity Services — Custom CRM, ERP, LMS, Web & Flutter Mobile Engineering",
  },
  "/en-np/services": {
    key: "/en-np/services",
    imageFile: "og-services-np.png",
    eyebrow: "Services in Nepal • NPR",
    headline: "Local workflow software & eSewa-ready platforms.",
    tagline:
      "Custom websites, school and college ERP, WhatsApp-friendly CRM pipelines, and cross-platform Flutter apps tailored for Nepalese businesses.",
    highlights: ["eSewa & Bank Links", "Campus ERP & LMS", "NPR Transparent Scope"],
    accentLabel: "ozeonix.com/en-np/services",
    ogTitle: "Software Development Services in Nepal (NPR / eSewa) | Ozeonix Infinity",
    ogDescription:
      "Explore custom websites, school & college ERP systems, eSewa payment integration, CRM platforms and Flutter apps tailored for Nepal in NPR.",
    ogImageAlt:
      "Ozeonix Infinity Nepal Services — ERP, CRM, LMS and eSewa Web Platforms priced in NPR",
  },
  "/services/erp-development": {
    key: "/services/erp-development",
    imageFile: "og-services-erp.png",
    eyebrow: "Service • Custom ERP",
    headline: "Unify inventory, finance, HR & operations in one ERP.",
    tagline:
      "Custom enterprise resource planning modules shaped around your approvals, multi-branch stock, payroll, and executive reporting.",
    highlights: ["Inventory & Procurement", "Accounting & Payroll", "Multi-Branch Access"],
    accentLabel: "ozeonix.com/services/erp-development",
    ogTitle: "Custom ERP Software Development | ERP Solutions | Ozeonix Infinity",
    ogDescription:
      "Tailored ERP software integrating inventory, finance, HR, payroll and multi-branch operations with structured rollout and team training.",
    ogImageAlt:
      "Custom ERP Development by Ozeonix Infinity — Unified inventory, accounting, HR and reporting",
  },
  "/services/crm-solutions": {
    key: "/services/crm-solutions",
    imageFile: "og-services-crm.png",
    eyebrow: "Service • Custom CRM",
    headline: "Close more deals with a pipeline shaped for your sales team.",
    tagline:
      "Lead capture, follow-up automation, quotes, invoices, WhatsApp workflows, and conversion analytics in one clear CRM workspace.",
    highlights: ["Lead & Pipeline Sync", "Quotes & Follow-Ups", "Automated Alerts"],
    accentLabel: "ozeonix.com/services/crm-solutions",
    ogTitle: "Custom CRM Development | Tailored Sales Pipelines | Ozeonix Infinity",
    ogDescription:
      "Tailored CRM platforms for sales teams and distributors: automated lead capture, follow-up reminders, quotations, invoices and pipeline analytics.",
    ogImageAlt:
      "Custom CRM Solutions by Ozeonix Infinity — Visual pipelines, lead tracking and automation",
  },
  "/services/lms-platforms": {
    key: "/services/lms-platforms",
    imageFile: "og-services-lms.png",
    eyebrow: "Service • Education LMS",
    headline: "Modern classrooms, exams & parent portals in one LMS.",
    tagline:
      "Built with teachers and school administrators for smooth attendance, digital coursework, online testing, certificates, and fee tracking.",
    highlights: ["Digital Classrooms", "Exams & Attendance", "Parent & Student Apps"],
    accentLabel: "ozeonix.com/services/lms-platforms",
    ogTitle: "LMS Development for Schools, Colleges & Teams | Ozeonix Infinity",
    ogDescription:
      "Scalable Learning Management Systems uniting digital classrooms, online exams, attendance, assignments and parent portals from day one.",
    ogImageAlt:
      "LMS Platform Development by Ozeonix Infinity — Schools, colleges and corporate training",
  },
  "/products": {
    key: "/products",
    imageFile: "og-products.png",
    eyebrow: "Product Suites",
    headline: "Six modular software suites ready to tailor for your team.",
    tagline:
      "CampusFlow Edu ERP, LeadPulse CRM, RetailPOS, MedPulse Core, StayOps PMS, and FlowDesk Workspace engineered for fast deployment.",
    highlights: ["CampusFlow ERP", "LeadPulse CRM", "Retail & Med Suites"],
    accentLabel: "ozeonix.com/products",
    ogTitle: "Products & Modular Software Suites | Ozeonix Infinity",
    ogDescription:
      "Explore Ozeonix Infinity ready-to-tailor software suites for schools, sales teams, retail inventory, clinics and hospitality businesses.",
    ogImageAlt:
      "Ozeonix Infinity Product Suites — CampusFlow ERP, LeadPulse CRM and industry platforms",
  },
  "/industries": {
    key: "/industries",
    imageFile: "og-industries.png",
    eyebrow: "9 Specialized Verticals",
    headline: "Domain-tuned software across nine high-growth industries.",
    tagline:
      "E-Commerce, On-Demand, Fitness, Payments, Entertainment, Education, Events, Restaurants, and Healthcare platforms built cleanly.",
    highlights: ["Education & Health", "E-Commerce & Fintech", "Hospitality & On-Demand"],
    accentLabel: "ozeonix.com/industries",
    ogTitle: "Industries We Serve | 9 Specialized Software Verticals | Ozeonix Infinity",
    ogDescription:
      "Custom web, mobile, CRM and ERP platforms across e-commerce, education, healthcare, payments, fitness, events, restaurants and on-demand delivery.",
    ogImageAlt:
      "Industries served by Ozeonix Infinity across e-commerce, education, fintech and healthcare",
  },
  "/process": {
    key: "/process",
    imageFile: "og-process.png",
    eyebrow: "Delivery Methodology",
    headline: "Clear milestones from discovery call to production launch.",
    tagline:
      "Eight transparent engineering stages with clickable prototypes, weekly staging demos, automated QA, and dependable post-launch care.",
    highlights: ["UI/UX Prototyping", "Staging Previews", "Zero Black-Box Delays"],
    accentLabel: "ozeonix.com/process",
    ogTitle: "Our Software Development Process | Discovery to Launch | Ozeonix Infinity",
    ogDescription:
      "Step-by-step custom software workflow: discovery, architecture blueprint, interactive UI/UX, agile engineering, QA and production handover.",
    ogImageAlt:
      "Ozeonix Infinity Development Process — Transparent 8-step delivery from discovery to support",
  },
  "/portfolio": {
    key: "/portfolio",
    imageFile: "og-portfolio.png",
    eyebrow: "Selected Work & Demos",
    headline: "Platforms built with clean UX and resilient engineering.",
    tagline:
      "Explore live client implementations and interactive architecture concepts across enterprise portals, commerce, education and mobile apps.",
    highlights: ["Production Launches", "Architecture Demos", "Mobile & Web Craft"],
    accentLabel: "ozeonix.com/portfolio",
    ogTitle: "Portfolio & Case Showcases | Ozeonix Infinity",
    ogDescription:
      "Explore selected software builds, UI/UX case studies and interactive product walkthroughs engineered by Ozeonix Infinity.",
    ogImageAlt:
      "Ozeonix Infinity Portfolio — Selected client platforms and software architecture showcases",
  },
  "/en/contact": {
    key: "/en/contact",
    imageFile: "og-contact.png",
    eyebrow: "Global Consultation Desk",
    headline: "Share your project brief and get a clear roadmap.",
    tagline:
      "Schedule a 30-minute discovery call for custom CRM, ERP, LMS, web or Flutter mobile development with transparent USD milestones.",
    highlights: ["24h Response Target", "Written Scope & Timeline", "Direct Product Team"],
    accentLabel: "ozeonix.com/en/contact",
    ogTitle: "Contact Ozeonix Infinity | Global Software Consultation",
    ogDescription:
      "Start a custom CRM, ERP, LMS, web or mobile app project with our international engineering desk. Fast scope and clear milestones.",
    ogImageAlt:
      "Contact Ozeonix Infinity — Request a software consultation and written project scope",
  },
  "/en-np/contact": {
    key: "/en-np/contact",
    imageFile: "og-contact-np.png",
    eyebrow: "Nepal Desk • Janakpur & WhatsApp",
    headline: "Speak directly with our engineering team in Nepal.",
    tagline:
      "Connect on WhatsApp (+977 9769294624) or submit a brief for custom ERP, LMS, CRM, and eSewa-integrated platforms priced in NPR.",
    highlights: ["WhatsApp +977 Desk", "NPR Milestone Quotes", "On-Site & Remote"],
    accentLabel: "ozeonix.com/en-np/contact",
    ogTitle: "Contact Ozeonix Infinity Nepal | Janakpur Office & WhatsApp Desk",
    ogDescription:
      "Speak with Ozeonix Infinity in Janakpur or on WhatsApp (+977 9769294624) for custom ERP, CRM, LMS, web and mobile apps in NPR.",
    ogImageAlt:
      "Contact Ozeonix Infinity Nepal — Janakpur engineering office and WhatsApp project consultation",
  },
  "/faq": {
    key: "/faq",
    imageFile: "og-faq.png",
    eyebrow: "Frequently Asked Questions",
    headline: "Straight answers on pricing, timelines, ownership & NDAs.",
    tagline:
      "Everything buyers ask before kicking off a custom software build: full source code ownership, milestone billing, and support.",
    highlights: ["100% Code Ownership", "NDA Protection", "Clear Timelines"],
    accentLabel: "ozeonix.com/faq",
    ogTitle: "FAQ — Software Timelines, Ownership & Support | Ozeonix Infinity",
    ogDescription:
      "Answers to common questions about custom ERP, CRM, LMS development timelines, NDA confidentiality, code ownership and post-launch support.",
    ogImageAlt:
      "Ozeonix Infinity FAQ — Answers on software pricing, timelines, code ownership and NDAs",
  },
  "/careers": {
    key: "/careers",
    imageFile: "og-careers.png",
    eyebrow: "Engineering & Design Careers",
    headline: "Build thoughtful software with high-ownership engineers.",
    tagline:
      "Open roles across full-stack React/TypeScript, Flutter mobile, and product UI/UX design — collaborative culture without agency bloat.",
    highlights: ["Full-Stack React", "Flutter Mobile", "UI/UX Craft"],
    accentLabel: "ozeonix.com/careers",
    ogTitle: "Careers & Open Positions | Ozeonix Infinity",
    ogDescription:
      "Join Ozeonix Infinity to build modern ERP, CRM, LMS, web and Flutter mobile software in an engineering-first product environment.",
    ogImageAlt:
      "Careers at Ozeonix Infinity — Open roles in full-stack web, Flutter mobile and UI/UX",
  },
  "/blog": {
    key: "/blog",
    imageFile: "og-blog.png",
    eyebrow: "Engineering Notes & Guides",
    headline: "Practical architecture guides & product playbooks.",
    tagline:
      "Upcoming deep dives on dual-calendar ERPs, eSewa verification flows, custom CRM rollouts, and fast edge web engineering.",
    highlights: ["ERP & LMS Guides", "Payment Architecture", "Edge Performance"],
    accentLabel: "ozeonix.com/blog",
    ogTitle: "Engineering Blog & Playbooks | Ozeonix Infinity",
    ogDescription:
      "Technical guides and architecture playbooks from Ozeonix Infinity on ERP systems, CRM pipelines, payment flows and web performance.",
    ogImageAlt: "Ozeonix Infinity Engineering Blog — Architecture playbooks and technical guides",
  },
  "/privacy": {
    key: "/privacy",
    imageFile: "og-privacy.png",
    eyebrow: "Trust & Compliance",
    headline: "Privacy Policy",
    tagline:
      "How Ozeonix Infinity collects, protects, and handles contact inquiry data with minimal telemetry and strict access controls.",
    highlights: ["Minimal Data Collection", "Consent Mode v2", "Zero Data Resale"],
    accentLabel: "ozeonix.com/privacy",
    ogTitle: "Privacy Policy | Ozeonix Infinity",
    ogDescription:
      "Read how Ozeonix Infinity protects inquiry data, manages user privacy preferences and secures communications.",
    ogImageAlt: "Ozeonix Infinity Privacy Policy and data protection commitments",
  },
  "/terms": {
    key: "/terms",
    imageFile: "og-terms.png",
    eyebrow: "Trust & Compliance",
    headline: "Terms & Conditions",
    tagline:
      "Service engagement terms, intellectual property handover standards, and website usage rules for Ozeonix Infinity clients and visitors.",
    highlights: ["Clear IP Handover", "Milestone Scopes", "Service Standards"],
    accentLabel: "ozeonix.com/terms",
    ogTitle: "Terms & Conditions | Ozeonix Infinity",
    ogDescription:
      "Review the Terms and Conditions governing Ozeonix Infinity website usage and custom software engineering engagements.",
    ogImageAlt: "Ozeonix Infinity Terms and Conditions",
  },
  "/refund": {
    key: "/refund",
    imageFile: "og-refund.png",
    eyebrow: "Trust & Compliance",
    headline: "Refund & Cancellation Policy",
    tagline:
      "Fair, transparent milestone cancellation and refund policy for software consultations, design sprints, and digital invoices.",
    highlights: ["Milestone Clarity", "Fair Resolution", "Direct Billing Desk"],
    accentLabel: "ozeonix.com/refund",
    ogTitle: "Refund Policy | Ozeonix Infinity",
    ogDescription:
      "Transparent milestone refund and cancellation terms for Ozeonix Infinity project engagements and invoices.",
    ogImageAlt: "Ozeonix Infinity Refund and Cancellation Policy",
  },
  "/cookies": {
    key: "/cookies",
    imageFile: "og-cookies.png",
    eyebrow: "Trust & Compliance",
    headline: "Cookie Policy & Preference Controls",
    tagline:
      "Details on essential security cookies, regional currency preferences, and optional analytics controls you can customize anytime.",
    highlights: ["Essential Security", "Preference Memory", "Opt-In Analytics"],
    accentLabel: "ozeonix.com/cookies",
    ogTitle: "Cookie Policy | Ozeonix Infinity",
    ogDescription:
      "Learn how Ozeonix Infinity uses essential security cookies and lets you manage optional analytics and preference settings.",
    ogImageAlt: "Ozeonix Infinity Cookie Policy and granular preference controls",
  },
};

export function resolveSocialMetadata({
  path,
  seoTitle,
  seoDescription,
  ogTitle,
  ogDescription,
  ogImage,
  ogImageAlt,
  type,
}: {
  path: string;
  seoTitle: string;
  seoDescription: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  type?: "website" | "article" | string;
}) {
  const cleanKey = path === "/" ? "/en" : path.replace(/\/+$/, "") || "/en";
  const pageEntry = PAGE_SOCIAL_REGISTRY[cleanKey];

  const resolvedTitle =
    ogTitle || pageEntry?.ogTitle || seoTitle || SITE_SOCIAL_DEFAULTS.defaultTitle;
  const resolvedDescription =
    ogDescription ||
    pageEntry?.ogDescription ||
    seoDescription ||
    SITE_SOCIAL_DEFAULTS.defaultDescription;

  const rawImage =
    ogImage ||
    (pageEntry ? buildOgAssetUrl(pageEntry.imageFile) : SITE_SOCIAL_DEFAULTS.defaultImage);
  const resolvedImage = normalizeSocialImageUrl(rawImage);

  const resolvedImageAlt =
    ogImageAlt || pageEntry?.ogImageAlt || `${resolvedTitle} — Ozeonix Infinity`;

  return {
    siteName: SITE_SOCIAL_DEFAULTS.siteName,
    title: resolvedTitle,
    description: resolvedDescription,
    image: resolvedImage,
    imageAlt: resolvedImageAlt,
    imageWidth: String(SITE_SOCIAL_DEFAULTS.imageWidth),
    imageHeight: String(SITE_SOCIAL_DEFAULTS.imageHeight),
    imageType: inferImageMimeType(resolvedImage),
    type: type || pageEntry?.type || SITE_SOCIAL_DEFAULTS.defaultType,
    twitterCard: SITE_SOCIAL_DEFAULTS.twitterCard,
  };
}

