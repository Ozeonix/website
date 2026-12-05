// Shared constants so forms across the site don't drift.
import countryList from "country-list";

const COUNTRY_NAME_ALIASES = {
  "United Kingdom of Great Britain and Northern Ireland": "United Kingdom",
  "United States of America": "United States",
  "Korea (the Republic of)": "South Korea",
  "Korea (the Democratic People's Republic of)": "North Korea",
  "Tanzania, the United Republic of": "Tanzania",
  "Taiwan (Province of China)": "Taiwan",
  "Viet Nam": "Vietnam",
};

function normalizeCountryName(name) {
  const withoutArticle = name.replace(/\s*\(the\)$/i, "").trim();
  return COUNTRY_NAME_ALIASES[withoutArticle] || withoutArticle;
}

// Indian Rupee (₹) budget ranges. Keep in sync everywhere by importing this list.
export const BUDGETS = [
  "Under \u20b950,000",
  "\u20b950,000 \u2013 \u20b92,00,000",
  "\u20b92,00,000 \u2013 \u20b98,00,000",
  "\u20b98,00,000 \u2013 \u20b920,00,000",
  "\u20b920,00,000+",
  "Not sure yet",
];

// Full ISO 3166-1 country list sourced from the open-source `country-list` package.
const rawCountryNames = typeof countryList?.getNames === "function" ? countryList.getNames() : [];

export const COUNTRIES = Object.freeze(
  Array.from(new Set(rawCountryNames.map(normalizeCountryName))).sort((a, b) => a.localeCompare(b)),
);

// City / region options focused on Nepal and nearby key locations.
export const CITIES = [
  "Bhairahawa / Siddharthanagar",
  "Butwal",
  "Lumbini",
  "Kathmandu",
  "Pokhara",
  "Birgunj",
  "Dharan",
  "Biratnagar",
  "Nepalgunj",
  "Janakpur",
  "Hetauda",
  "Bharatpur / Chitwan",
  "Other city in Nepal",
  "Delhi / NCR",
  "Mumbai",
  "Bangalore",
  "Hyderabad",
  "Other city outside Nepal",
];

// Requirements / project type dropdown.
export const REQUIREMENTS = [
  "Custom Website Development",
  "E-Commerce Website",
  "Mobile App Development",
  "CRM Software",
  "ERP Software",
  "LMS / School-College Software",
  "HRMS / Payroll Software",
  "Inventory / POS Software",
  "Digital Marketing / SEO",
  "Cloud & DevOps",
  "AI / Automation Solution",
  "Maintenance / Redesign",
  "Other / Not sure yet",
];

// When the client wants to start the project.
export const START_TIMES = [
  "Immediately",
  "Within 1 week",
  "Within 1 month",
  "Within 1-2 months",
  "Just exploring",
];
