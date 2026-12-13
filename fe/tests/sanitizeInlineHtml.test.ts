import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { sanitizeInlineHtml } from "../src/utils/sanitizeInlineHtml.ts";

describe("sanitizeInlineHtml", () => {
  test("preserves supported inline formatting and removes unsupported tags", () => {
    const result = sanitizeInlineHtml(
      "<strong>Fisco</strong> <script>alert(1)</script> <em>Fiasco</em>",
    );

    assert.equal(result, "<strong>Fisco</strong>  <em>Fiasco</em>");
  });

  test("keeps line breaks and plain text intact", () => {
    const result = sanitizeInlineHtml("Prima riga<br />Seconda riga");

    assert.equal(result, "Prima riga<br />Seconda riga");
  });

  test("returns an empty string for empty or nullish input", () => {
    assert.equal(sanitizeInlineHtml(""), "");
    assert.equal(sanitizeInlineHtml(undefined as unknown as string), "");
    assert.equal(sanitizeInlineHtml(null as unknown as string), "");
  });

  test("leaves plain text without markup untouched", () => {
    const text = "Stipendio netto: 1.500 € (a < b > c)";
    assert.equal(sanitizeInlineHtml(text), text);
  });

  test("keeps every allowed tag", () => {
    const html = "<b>b</b><i>i</i><u>u</u><strong>s</strong><em>e</em>";
    assert.equal(sanitizeInlineHtml(html), html);
  });

  test("normalizes every <br> variant to <br />", () => {
    assert.equal(sanitizeInlineHtml("a<br>b"), "a<br />b");
    assert.equal(sanitizeInlineHtml("a<br/>b"), "a<br />b");
    assert.equal(sanitizeInlineHtml("a<BR>b"), "a<br />b");
    assert.equal(sanitizeInlineHtml("a<br   />b"), "a<br />b");
  });

  test("removes <script> and <style> together with their content", () => {
    assert.equal(sanitizeInlineHtml("x<script>alert(1)</script>y"), "xy");
    assert.equal(sanitizeInlineHtml("x<style>a{color:red}</style>y"), "xy");
    assert.equal(
      sanitizeInlineHtml('x<SCRIPT type="text/javascript">a()</SCRIPT>y'),
      "xy",
    );
    assert.equal(sanitizeInlineHtml("x<script>\nalert(1)\n</script>y"), "xy");
  });

  test("removes dangerous tags such as img, iframe, svg, object and embed", () => {
    for (const tag of ["iframe", "object", "embed", "svg", "link", "meta"]) {
      assert.equal(sanitizeInlineHtml(`a<${tag} src="x">b`), "ab", tag);
    }
    assert.equal(sanitizeInlineHtml("<img src=x onerror=alert(1)>"), "");
  });

  test("unwraps unsupported tags but keeps their text", () => {
    assert.equal(
      sanitizeInlineHtml('<a href="javascript:alert(1)">link</a>'),
      "link",
    );
    assert.equal(sanitizeInlineHtml("<p>uno</p><div>due</div>"), "unodue");
  });

  test("handles nested allowed and disallowed tags", () => {
    assert.equal(
      sanitizeInlineHtml("<strong><span>ciao</span> <em>mondo</em></strong>"),
      "<strong>ciao <em>mondo</em></strong>",
    );
  });

  test("strips attributes (e.g. event handlers) from allowed tags", () => {
    assert.equal(
      sanitizeInlineHtml('<strong onmouseover="alert(1)">x</strong>'),
      "<strong>x</strong>",
    );
    assert.equal(sanitizeInlineHtml('<b style="x">y</b>'), "<b>y</b>");
    assert.equal(
      sanitizeInlineHtml("<em onclick=alert(1)>z</em>"),
      "<em>z</em>",
    );
  });

  test("strips attributes separated by a slash instead of whitespace", () => {
    assert.equal(
      sanitizeInlineHtml("<strong/onmouseover=alert(1)>x</strong>"),
      "<strong>x</strong>",
    );
  });

  test("normalizes allowed tags to lowercase", () => {
    assert.equal(
      sanitizeInlineHtml("<STRONG>a</STRONG>"),
      "<strong>a</strong>",
    );
  });
});
