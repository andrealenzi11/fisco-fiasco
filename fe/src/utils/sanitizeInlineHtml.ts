const ALLOWED_TAGS = new Set(["strong", "em", "b", "i", "u", "br"]);

export function sanitizeInlineHtml(value: string): string {
  if (!value) return "";

  const sanitized = value
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(
      /<(\/)?(script|style|link|iframe|object|embed|svg|img|meta|head|body|html)(\s[^>]*)?>/gi,
      "",
    )
    // Any remaining tag: keep it only if allowed, and always drop its attributes
    // (including those separated by "/" such as <strong/onmouseover=...>).
    .replace(
      /<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi,
      (_match, closingSlash, tagName) => {
        const normalizedTag = tagName.toLowerCase();

        if (!ALLOWED_TAGS.has(normalizedTag)) {
          return "";
        }

        return `<${closingSlash}${normalizedTag}>`;
      },
    );

  return sanitized.replace(/<br\s*\/?>/gi, "<br />");
}
