import React from "react";

import {
  AuthorName,
  AuthorEmail,
  AuthorLocation,
  AuthorOrcid,
  Citations,
  datePublished,
  dateLastModified,
  LogoPath,
  SiteLanguage,
  SiteName,
  buildCanonicalUrl,
} from "@/seo/seoConfig";

type JsonLd = Record<string, unknown>;

interface SeoJsonLdProps {
  schemas: JsonLd | JsonLd[];
}

/**
 * Server component that renders JSON-LD structured data blocks.
 */
export default function SeoJsonLd({ schemas }: SeoJsonLdProps) {
  const blocks = Array.isArray(schemas) ? schemas : [schemas];
  return (
    <>
      {blocks.map((schema, index) => (
        <script
          key={`jsonld-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}

// constants used in structured data schemas for SEO and JSON-LD.
const siteUrl = buildCanonicalUrl("/");
const personId = `${siteUrl}#person`;
const organizationId = `${siteUrl}#organization`;
const websiteId = `${siteUrl}#website`;

// Website Schema
export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    name: SiteName,
    url: siteUrl,
    datePublished: datePublished,
    dateModified: dateLastModified,
    inLanguage: SiteLanguage,
    publisher: { "@id": organizationId },
    creator: { "@id": personId },
    citation: Citations,
  };
}

// Person Schema
export function getPersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: AuthorName,
    email: AuthorEmail,
    address: AuthorLocation,
    sameAs: [AuthorOrcid],
  };
}

// Organization Schema
export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: SiteName,
    url: siteUrl,
    email: AuthorEmail,
    founder: { "@id": personId },
    logo: {
      "@type": "ImageObject",
      url: buildCanonicalUrl(LogoPath),
    },
  };
}
