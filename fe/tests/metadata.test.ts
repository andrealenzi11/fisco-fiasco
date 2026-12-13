import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { buildPageMetadata } from "../src/lib/metadata.ts";

const base = {
  title: "Chi siamo",
  description: "Descrizione della pagina",
  path: "/about",
};

describe("buildPageMetadata", () => {
  test("appends the site name to titles that do not include it", () => {
    assert.equal(buildPageMetadata(base).title, "Chi siamo | Fisco Fiasco");
  });

  test("does not duplicate the site name when the title already has it", () => {
    const meta = buildPageMetadata({ ...base, title: "Fisco Fiasco - Home" });
    assert.equal(meta.title, "Fisco Fiasco - Home");
  });

  test("builds canonical and Open Graph URLs from the path", () => {
    const meta = buildPageMetadata(base);

    assert.equal(
      meta.alternates?.canonical,
      "https://andrealenzi11.github.io/fisco-fiasco/about",
    );
    assert.equal(
      meta.openGraph?.url,
      "https://andrealenzi11.github.io/fisco-fiasco/about",
    );
  });

  test("fills the Open Graph block", () => {
    const meta = buildPageMetadata(base);

    assert.equal(meta.openGraph?.title, "Chi siamo | Fisco Fiasco");
    assert.equal(meta.openGraph?.description, base.description);
    assert.equal(meta.openGraph?.siteName, "Fisco Fiasco");
    assert.equal(meta.openGraph?.locale, "it_IT");
    assert.deepEqual(meta.openGraph?.images, [
      { url: "https://andrealenzi11.github.io/fisco-fiasco/LOGO.png" },
    ]);
  });

  test("defaults the Open Graph type to 'website' and honours overrides", () => {
    assert.equal(
      (buildPageMetadata(base).openGraph as { type?: string }).type,
      "website",
    );
    assert.equal(
      (
        buildPageMetadata({ ...base, ogType: "article" }).openGraph as {
          type?: string;
        }
      ).type,
      "article",
    );
  });

  test("fills the Twitter card", () => {
    const meta = buildPageMetadata(base);

    assert.deepEqual(meta.twitter, {
      card: "summary",
      title: "Chi siamo | Fisco Fiasco",
      description: base.description,
      images: ["https://andrealenzi11.github.io/fisco-fiasco/LOGO.png"],
    });
  });

  test("omits robots and authors by default", () => {
    const meta = buildPageMetadata(base);

    assert.equal(meta.robots, undefined);
    assert.equal(meta.authors, undefined);
  });

  test("noIndex produces index=false, follow=true", () => {
    const meta = buildPageMetadata({ ...base, noIndex: true });
    assert.deepEqual(meta.robots, { index: false, follow: true });
  });

  test("noFollow produces index=true, follow=false", () => {
    const meta = buildPageMetadata({ ...base, noFollow: true });
    assert.deepEqual(meta.robots, { index: true, follow: false });
  });

  test("noIndex and noFollow can be combined", () => {
    const meta = buildPageMetadata({ ...base, noIndex: true, noFollow: true });
    assert.deepEqual(meta.robots, { index: false, follow: false });
  });

  test("includes the author when provided", () => {
    const meta = buildPageMetadata({ ...base, author: "Andrea Lenzi" });
    assert.deepEqual(meta.authors, [{ name: "Andrea Lenzi" }]);
  });
});
