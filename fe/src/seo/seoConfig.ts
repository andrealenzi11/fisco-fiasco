import { SITE_URL } from "@/config/site";

// Default Title for the site, used in SEO metadata.
export const DefaultTitle: string = "Fisco Fiasco";

// Default Description for the site, used in SEO metadata.
// Kept on a single line (no newlines): it is emitted as-is in <meta> description tags.
export const DefaultDescription: string = [
  "Calcolatore fiscale online pensato per i lavoratori italiani.",
  "Gratuito e facile da usare, con normativa aggiornata all'anno fiscale 2026.",
  "Partendo dal tuo stipendio lordo, calcola: stipendio netto, tasse (INPS, IRPEF, addizionali), imponibile, detrazioni, bonus.",
  "Analizza il tuo scenario fiscale in pochi clic variando il contributo versato al fondo pensione.",
].join(" ");

// Author information for SEO and structured data.
export const AuthorName: string = "Andrea Lenzi";
export const AuthorEmail: string = "andrealenziofficial@gmail.com";
export const AuthorLocation: string = "Rome, Italy";
export const AuthorOrcid: string = "https://orcid.org/0000-0002-8997-9862";
export const PAYPAL: string = "paypal.me/AndreaLenzi827";

// Shared SEO constants and dates.
export const SiteName: string = "Fisco Fiasco";
export const SiteLanguage: string = "it-IT";
export const LogoPath: string = "/LOGO.png";
export const datePublished: string = "2026-02-08";
// Update whenever the content or the tax rules change: it feeds the sitemap and the JSON-LD.
export const dateLastModified: string = "2026-12-11";

// Citations
export const Citations: string[] = [
  "https://www.normattiva.it/",
  "https://www.gazzettaufficiale.it/",
  "https://www.agenziaentrate.gov.it/",
  "https://www.finanze.gov.it/it/",
  "https://www.inps.it/",
  "https://www.lavoro.gov.it/",
  "https://www.cnel.it/",
  "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/sceltaregione.htm",
  "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/sceltaregione.htm",
];

// SEO configuration and utility functions for the application.
export const SEO_DEFAULTS = {
  siteName: SiteName,
  baseUrl: SITE_URL,
  defaultTitle: DefaultTitle,
  defaultDescription: DefaultDescription,
  defaultImage: LogoPath,
  locale: SiteLanguage,
};

// Type definition for the props accepted by the Seo component.
export const buildCanonicalUrl = (path?: string, canonicalUrl?: string) => {
  if (canonicalUrl) {
    return canonicalUrl;
  }
  const normalizedPath = path
    ? path.startsWith("/")
      ? path
      : `/${path}`
    : "/";
  return `${SEO_DEFAULTS.baseUrl}${normalizedPath}`;
};
