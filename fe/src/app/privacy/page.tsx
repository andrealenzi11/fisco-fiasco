import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/metadata";
import PrivacyContent from "@/components/views/PrivacyContent";
import SeoJsonLd from "@/lib/structuredData";
import { privacyCopy } from "@/content/privacyCopy";
import {
  AuthorName,
  datePublished,
  dateLastModified,
  LogoPath,
  SiteLanguage,
  SiteName,
  buildCanonicalUrl,
} from "@/seo/seoConfig";

// Metadata for the privacy page
export const metadata: Metadata = buildPageMetadata({
  title: "Fisco Fiasco - Privacy",
  description:
    "Informativa privacy e trattamento dei dati per il calcolatore fiscale Fisco Fiasco.",
  path: "/privacy",
  author: AuthorName,
});

// Force static generation for the Privacy page
export const dynamic = "force-static";

// WebPage schema for the privacy page
const privacySchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Informativa privacy",
  description:
    "Informativa privacy e trattamento dei dati per il calcolatore fiscale Fisco Fiasco.",
  datePublished: datePublished,
  dateModified: dateLastModified,
  url: buildCanonicalUrl("/privacy"),
  inLanguage: SiteLanguage,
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
 * Privacy page component that renders the privacy content with static copy
 * Fully optimized for SSG by passing static content as props
 * SEO structured data is included for GDPR compliance visibility
 *
 * @returns JSX.Element - The server-rendered Privacy page
 */
export default function PrivacyPage() {
  return (
    <>
      <SeoJsonLd schemas={privacySchema} />
      <PrivacyContent copy={privacyCopy} />
    </>
  );
}
