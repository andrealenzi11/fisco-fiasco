/**
 * Where the site is published: GitHub Pages "project page" of this repository,
 * https://github.com/andrealenzi11/fisco-fiasco  ->  https://andrealenzi11.github.io/fisco-fiasco/
 *
 * Single source of truth, shared by next.config.ts (basePath), the SEO metadata
 * and the asset helpers. If the repository is renamed or moved, change it here.
 */
export const GITHUB_USER = "andrealenzi11";
export const REPO_NAME = "fisco-fiasco";

/** Path prefix under which every page and asset is served. */
export const BASE_PATH = `/${REPO_NAME}`;

/** Public origin + base path, without trailing slash. */
export const SITE_URL = `https://${GITHUB_USER}.github.io${BASE_PATH}`;

/**
 * Google Search Console ownership token, emitted as
 * <meta name="google-site-verification"> by the root layout metadata.
 */
export const GOOGLE_SITE_VERIFICATION =
  "pJoJafF_b2iRAIJeOK4-6na1gOdWvRydgDPiahiD0AU";

/**
 * Prefixes a root-relative public asset with the base path. Needed only for
 * raw URLs (`<img src>`, metadata icons): `next/link` and `next/navigation`
 * already apply the base path.
 */
export const withBasePath = (path: string): string =>
  `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
