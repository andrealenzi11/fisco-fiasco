import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/metadata";
import FiscalFormIsland from "@/components/views/FiscalFormIsland";
import { homeCopy } from "@/content/homeCopy";
import type { HomeCopy } from "@/content/homeCopy";
import SeoJsonLd, {
  getWebSiteSchema,
  getPersonSchema,
  getOrganizationSchema,
} from "@/lib/structuredData";
import {
  DefaultDescription,
  DefaultTitle,
  AuthorName,
  Citations,
  datePublished,
  dateLastModified,
  SiteLanguage,
  SiteName,
  buildCanonicalUrl,
} from "@/seo/seoConfig";

// Metadata for the home page
export const metadata: Metadata = buildPageMetadata({
  title: DefaultTitle,
  description: DefaultDescription.trim(),
  path: "/",
  author: AuthorName,
});

// Force static generation for the home page
export const dynamic = "force-static";

// SoftwareApplication Schema
const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: SiteName,
  applicationCategory: "FinanceApplication",
  applicationSubCategory: "FiscalCalculator",
  operatingSystem: "Web",
  isAccessibleForFree: true,
  datePublished: datePublished,
  dateModified: dateLastModified,
  citation: Citations,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "EUR",
  },
  description: DefaultDescription.trim(),
  url: buildCanonicalUrl("/"),
  inLanguage: SiteLanguage,
  featureList: [
    "Calcolo stipendio netto dal lordo",
    "Calcolo IRPEF, INPS, addizionali, imponibile, detrazioni, bonus",
    "Simulazione sull'impatto dei contributi al fondo pensione",
    "Scenari fiscali per lavoratori italiani",
    "Normativa fiscale aggiornata all'anno 2027",
  ],
};

// Helper function to convert FAQ answer tokens to plain text for structured data
const toFaqAnswerText = (answer: HomeCopy["faqItems"][number]["answer"]) =>
  answer.map((token) => token.text).join("");

// FAQ Schema
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  datePublished: datePublished,
  dateModified: dateLastModified,
  citation: Citations,
  mainEntity: homeCopy.faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: toFaqAnswerText(item.answer),
    },
  })),
};

/**
 *  HomePage Component that serves as the main entry point for the application.
 *  It renders the FiscalFormIsland component and includes structured data for SEO.
 */
export default function HomePage() {
  return (
    <>
      <SeoJsonLd
        schemas={[
          getWebSiteSchema(),
          softwareApplicationSchema,
          faqSchema,
          getPersonSchema(),
          getOrganizationSchema(),
        ]}
      />
      <FiscalFormIsland copy={homeCopy} />
    </>
  );
}
