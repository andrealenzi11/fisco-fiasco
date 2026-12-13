/**
 * Content-Security-Policy of the published site.
 *
 * GitHub Pages cannot set HTTP headers, so the policy is delivered as a
 * `<meta http-equiv>` tag. A meta policy only governs what is parsed after it:
 * `scripts/postbuild.mjs` therefore injects it at the very top of the `<head>`
 * of every exported page (Next.js cannot place a tag before its own scripts).
 * It is not applied by `next dev`, which needs eval() and WebSockets (HMR).
 *
 * Everything is served from the same origin and no network API is called.
 * `frame-ancestors` and `report-uri` are ignored in a meta tag, so they are omitted.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "connect-src 'self'",
  "font-src 'self'",
  "form-action 'self'",
  "img-src 'self' data:",
  "manifest-src 'self'",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "upgrade-insecure-requests",
].join("; ");
