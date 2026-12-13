import { describe, test } from "node:test";
import assert from "node:assert/strict";

import robots from "../src/app/robots.ts";
import sitemap from "../src/app/sitemap.ts";
import {
  SEO_DEFAULTS,
  buildCanonicalUrl,
  dateLastModified,
} from "../src/seo/seoConfig.ts";

describe("sitemap", () => {
  const entries = sitemap();
  const baseUrl = SEO_DEFAULTS.baseUrl;

  test("lists the public pages", () => {
    assert.deepEqual(
      entries.map((entry) => entry.url),
      [
        `${baseUrl}/`,
        `${baseUrl}/explanation`,
        `${baseUrl}/about`,
        `${baseUrl}/privacy`,
      ],
    );
  });

  test("the home entry matches the canonical URL of the home page", () => {
    assert.equal(entries[0].url, buildCanonicalUrl("/"));
  });

  test("excludes the protected /results page", () => {
    assert.ok(entries.every((entry) => !entry.url.includes("/results")));
  });

  test("uses the configured last modification date", () => {
    for (const entry of entries) {
      assert.deepEqual(entry.lastModified, new Date(dateLastModified));
    }
  });

  test("gives the home page the highest priority", () => {
    const [home, ...others] = entries;
    assert.equal(home.priority, 1);
    for (const entry of others) {
      assert.ok((entry.priority ?? 0) < (home.priority ?? 0), entry.url);
    }
  });

  test("has valid priorities and a change frequency on every entry", () => {
    for (const entry of entries) {
      assert.ok((entry.priority ?? -1) >= 0 && (entry.priority ?? 2) <= 1);
      assert.equal(entry.changeFrequency, "monthly");
    }
  });

  test("has unique URLs", () => {
    assert.equal(new Set(entries.map((e) => e.url)).size, entries.length);
  });
});

describe("robots", () => {
  const result = robots();

  test("allows all crawlers on the site root", () => {
    assert.deepEqual(result.rules, {
      userAgent: "*",
      allow: "/",
      disallow: ["/results"],
    });
  });

  test("points to the sitemap on the configured base URL", () => {
    assert.equal(result.sitemap, `${SEO_DEFAULTS.baseUrl}/sitemap.xml`);
  });

  test("disallows the same protected page the sitemap omits", () => {
    const rules = result.rules as { disallow: string[] };
    for (const path of rules.disallow) {
      assert.ok(
        sitemap().every((entry) => !entry.url.endsWith(path)),
        path,
      );
    }
  });
});
