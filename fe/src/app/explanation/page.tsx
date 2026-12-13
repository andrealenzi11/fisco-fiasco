import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/metadata";
import ExplanationContent from "@/components/views/ExplanationContent";
import SeoJsonLd from "@/lib/structuredData";
import { explanationCopy } from "@/content/explanationCopy";
import {
  AuthorName,
  Citations,
  datePublished,
  dateLastModified,
  LogoPath,
  SiteLanguage,
  SiteName,
  buildCanonicalUrl,
} from "@/seo/seoConfig";

// Metadata for the explanation page
export const metadata: Metadata = buildPageMetadata({
  title: "Fisco Fiasco - Concetti",
  description:
    "Glossario e metodo di calcolo del calcolatore fiscale: RAL, IRPEF, addizionali e fondo pensione complementare.",
  path: "/explanation",
  author: AuthorName,
});

// Force static generation for the explanation page
export const dynamic = "force-static";

// Article schema for the glossary explanation
const explanationSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Concetti fiscali e metodo di calcolo",
  description:
    "Glossario e metodo di calcolo del calcolatore fiscale: RAL, IRPEF, addizionali e fondo pensione complementare.",
  datePublished: datePublished,
  dateModified: dateLastModified,
  inLanguage: SiteLanguage,
  about: explanationCopy.glossary.map((concept) => ({
    "@type": "Thing",
    name: concept.title,
    description: concept.content.trim(),
  })),
  isPartOf: {
    "@type": "WebSite",
    name: SiteName,
    url: buildCanonicalUrl("/"),
  },
  citation: Citations,
  mainEntityOfPage: buildCanonicalUrl("/explanation"),
  author: {
    "@type": "Person",
    name: AuthorName,
  },
  publisher: {
    "@type": "Organization",
    name: SiteName,
    url: buildCanonicalUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: buildCanonicalUrl(LogoPath),
    },
  },
};

// HowTo schema for the algorithm explanation
const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Algoritmo di calcolo dello stipendio netto",
  description:
    "Passaggi principali usati per calcolare lo stipendio netto a partire dal reddito annuo lordo (RAL).",
  inLanguage: SiteLanguage,
  datePublished: datePublished,
  dateModified: dateLastModified,
  mainEntityOfPage: buildCanonicalUrl("/explanation"),
  isPartOf: {
    "@type": "WebSite",
    name: SiteName,
    url: buildCanonicalUrl("/"),
  },
  citation: Citations,
  step: explanationCopy.algorithm.map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    name: step.title,
    text: step.content,
  })),
  author: {
    "@type": "Person",
    name: AuthorName,
  },
  publisher: {
    "@type": "Organization",
    name: SiteName,
    url: buildCanonicalUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: buildCanonicalUrl(LogoPath),
    },
  },
};

/**
 * Explanation page component that renders the glossary and algorithm with static copy
 * Fully optimized for SSG by passing static content as props
 * SEO structured data includes Article and HowTo schemas for better discoverability
 *
 * @returns JSX.Element - The server-rendered Explanation page
 */
export default function ExplanationPage() {
  return (
    <>
      <SeoJsonLd schemas={[explanationSchema, howToSchema]} />
      <ExplanationContent copy={explanationCopy} />
    </>
  );
}
