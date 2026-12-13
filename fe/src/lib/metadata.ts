import type { Metadata } from "next";

import { SITE_URL } from "@/config/site";

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  noFollow?: boolean;
  ogType?: "website" | "article";
  author?: string;
}

const SITE_NAME = "Fisco Fiasco";
const DEFAULT_IMAGE = "/LOGO.png";
const LOCALE = "it_IT";

/**
 * This function generates a Metadata object for a page based on the provided input.
 * It constructs the title, description, Open Graph data, Twitter card data, and canonical URL.
 * It also handles optional parameters for indexing and following by search engines.
 *
 * @param input - Object containing the necessary information to build the metadata.
 * @returns A Metadata object compatible with Next.js.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  noIndex,
  noFollow,
  ogType = "website",
  author,
}: PageMetaInput): Metadata {
  const fullTitle = title.includes(SITE_NAME)
    ? title
    : `${title} | ${SITE_NAME}`;
  const url = `${SITE_URL}${path}`;
  const imageUrl = `${SITE_URL}${DEFAULT_IMAGE}`;

  return {
    title: fullTitle,
    description,
    ...(noIndex || noFollow
      ? {
          robots: {
            index: !noIndex,
            follow: !noFollow,
          },
        }
      : {}),
    ...(author ? { authors: [{ name: author }] } : {}),
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: LOCALE,
      type: ogType,
      images: [{ url: imageUrl }],
    },
    twitter: {
      card: "summary",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
    alternates: {
      canonical: url,
    },
  };
}
