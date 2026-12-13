import { describe, test } from "node:test";
import assert from "node:assert/strict";

import * as config from "../src/seo/seoConfig.ts";
import { SITE_URL } from "../src/config/site.ts";

const { buildCanonicalUrl } = config;

describe("seoConfig", () => {
  describe("base URL", () => {
    test("is the GitHub Pages project URL, without trailing slash", () => {
      assert.equal(
        config.SEO_DEFAULTS.baseUrl,
        "https://andrealenzi11.github.io/fisco-fiasco",
      );
      assert.equal(config.SEO_DEFAULTS.baseUrl, SITE_URL);
    });
  });

  describe("buildCanonicalUrl", () => {
    test("returns the base URL followed by '/' without arguments", () => {
      assert.equal(
        buildCanonicalUrl(),
        "https://andrealenzi11.github.io/fisco-fiasco/",
      );
    });

    test("joins paths that already start with '/'", () => {
      assert.equal(
        buildCanonicalUrl("/about"),
        "https://andrealenzi11.github.io/fisco-fiasco/about",
      );
    });

    test("adds the missing leading slash", () => {
      assert.equal(
        buildCanonicalUrl("privacy"),
        "https://andrealenzi11.github.io/fisco-fiasco/privacy",
      );
    });

    test("an explicit canonical URL always wins", () => {
      assert.equal(
        buildCanonicalUrl("/about", "https://other.org/x"),
        "https://other.org/x",
      );
      assert.equal(
        buildCanonicalUrl(undefined, "https://other.org/"),
        "https://other.org/",
      );
    });

    test("treats an empty path as the root", () => {
      assert.equal(
        buildCanonicalUrl(""),
        "https://andrealenzi11.github.io/fisco-fiasco/",
      );
    });
  });

  describe("constants", () => {
    test("SEO_DEFAULTS exposes the shared site constants", () => {
      assert.deepEqual(config.SEO_DEFAULTS, {
        siteName: config.SiteName,
        baseUrl: SITE_URL,
        defaultTitle: config.DefaultTitle,
        defaultDescription: config.DefaultDescription,
        defaultImage: config.LogoPath,
        locale: "it-IT",
      });
    });

    test("dates are valid ISO dates and lastModified is not before published", () => {
      for (const value of [config.datePublished, config.dateLastModified]) {
        assert.match(value, /^\d{4}-\d{2}-\d{2}$/);
        assert.ok(!Number.isNaN(new Date(value).getTime()), value);
      }
      assert.ok(
        new Date(config.dateLastModified) >= new Date(config.datePublished),
      );
    });

    test("citations are unique absolute https URLs", () => {
      assert.ok(config.Citations.length > 0);
      assert.equal(new Set(config.Citations).size, config.Citations.length);
      for (const citation of config.Citations) {
        assert.equal(new URL(citation).protocol, "https:", citation);
      }
    });

    test("the default description is a clean single line (it goes into <meta> tags)", () => {
      const description = config.DefaultDescription;
      assert.ok(!/[\r\n]/.test(description));
      assert.equal(description, description.trim());
      assert.ok(!/ {2,}/.test(description));
      assert.ok(!/\w' \w/.test(description), "stray space after an apostrophe");
    });

    test("the logo path is root-relative", () => {
      assert.ok(config.LogoPath.startsWith("/"));
    });
  });
});
