import type { Metadata } from "next";

import { buildPageMetadata } from "@/lib/metadata";
import AboutContent from "@/components/views/AboutContent";
import SeoJsonLd from "@/lib/structuredData";
import { aboutCopy } from "@/content/aboutCopy";
import {
  AuthorName,
  AuthorEmail,
  AuthorOrcid,
  datePublished,
  dateLastModified,
  LogoPath,
  SiteLanguage,
  SiteName,
  buildCanonicalUrl,
} from "@/seo/seoConfig";

// Metadata for the About page
export const metadata: Metadata = buildPageMetadata({
  title: "Fisco Fiasco - About",
  description:
    "Scopri il progetto Fisco Fiasco, la missione e le informazioni di contatto del calcolatore fiscale.",
  path: "/about",
  author: AuthorName,
});

// Force static generation for the About page
export const dynamic = "force-static";

// About Page schema
const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Fisco Fiasco",
  description:
    "Scopri il progetto Fisco Fiasco, la missione e le informazioni di contatto del calcolatore fiscale.",
  url: buildCanonicalUrl("/about"),
  datePublished: datePublished,
  dateModified: dateLastModified,
  inLanguage: SiteLanguage,
  author: {
    "@type": "Person",
    name: AuthorName,
    email: AuthorEmail,
    sameAs: [AuthorOrcid],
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
 * About page component that renders the about content with static copy
 * Fully optimized for SSG by passing static content as props
 * SEO structured data is included for better search engine visibility
 *
 * @returns JSX.Element - The server-rendered About page
 */
export default function AboutPage() {
  return (
    <>
      <SeoJsonLd schemas={aboutPageSchema} />
      <AboutContent copy={aboutCopy} />
    </>
  );
}
