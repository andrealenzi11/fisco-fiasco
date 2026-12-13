/**
 * Inserts the Content-Security-Policy `<meta>` tag as early as possible in the
 * `<head>` of an exported HTML page: right after the charset declaration (which
 * must stay within the first 1024 bytes) and, in any case, before every
 * `<script>` / `<link>` emitted by Next.js, which a meta policy cannot govern
 * if it comes later in the document.
 *
 * Idempotent: a page that already has the tag is returned unchanged.
 */
const CSP_META_PRESENT = /<meta[^>]+http-equiv="Content-Security-Policy"/i;
const CHARSET_META = /<meta\s+charSet="utf-8"\s*\/?>/i;
const HEAD_OPEN = /<head(\s[^>]*)?>/i;

const escapeAttribute = (value) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

export function injectCsp(html, policy) {
  if (CSP_META_PRESENT.test(html)) {
    return html;
  }
  const tag = `<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}"/>`;
  const anchor = html.match(CHARSET_META) ?? html.match(HEAD_OPEN);
  if (!anchor) {
    throw new Error("No <head> element found: cannot inject the CSP meta tag.");
  }
  const end = anchor.index + anchor[0].length;
  return html.slice(0, end) + tag + html.slice(end);
}
