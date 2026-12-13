import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { CONTENT_SECURITY_POLICY } from "../src/config/csp.ts";
import { injectCsp } from "../scripts/injectCsp.mjs";

const META = `<meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}"/>`;

// Shape of the <head> emitted by Next.js (charset first, then preloads and scripts).
const page =
  '<!DOCTYPE html><html lang="it"><head><meta charSet="utf-8"/>' +
  '<meta name="viewport" content="width=device-width"/>' +
  '<script src="/fisco-fiasco/_next/a.js" async=""></script></head><body></body></html>';

describe("injectCsp", () => {
  test("inserts the policy right after the charset, before every script", () => {
    const html = injectCsp(page, CONTENT_SECURITY_POLICY);
    assert.ok(html.includes(`<meta charSet="utf-8"/>${META}`));
    assert.ok(
      html.indexOf("Content-Security-Policy") < html.indexOf("<script"),
    );
  });

  test("falls back to the start of the <head> without a charset tag", () => {
    const html = injectCsp(
      '<html><head lang="it"><script></script></head></html>',
      CONTENT_SECURITY_POLICY,
    );
    assert.ok(html.startsWith(`<html><head lang="it">${META}<script>`));
  });

  test("is idempotent", () => {
    const once = injectCsp(page, CONTENT_SECURITY_POLICY);
    assert.equal(injectCsp(once, CONTENT_SECURITY_POLICY), once);
  });

  test("escapes the attribute value", () => {
    const html = injectCsp(page, `a "b" & c`);
    assert.ok(html.includes('content="a &quot;b&quot; &amp; c"'));
  });

  test("fails loudly when the page has no <head>", () => {
    assert.throws(() => injectCsp("<p>not a page</p>", "x"), /No <head>/);
  });

  test("the policy only allows same-origin resources and no plugins", () => {
    assert.match(CONTENT_SECURITY_POLICY, /default-src 'self'/);
    assert.match(CONTENT_SECURITY_POLICY, /object-src 'none'/);
    assert.doesNotMatch(CONTENT_SECURITY_POLICY, /https?:\/\//);
  });
});
