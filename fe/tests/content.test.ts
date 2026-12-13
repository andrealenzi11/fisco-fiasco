import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { aboutCopy } from "../src/content/aboutCopy.ts";
import { explanationCopy } from "../src/content/explanationCopy.ts";
import { homeCopy } from "../src/content/homeCopy.ts";
import { privacyCopy } from "../src/content/privacyCopy.ts";
import { AuthorEmail, AuthorName, PAYPAL } from "../src/seo/seoConfig.ts";
import { sanitizeInlineHtml } from "../src/utils/sanitizeInlineHtml.ts";

/**
 * Recursively collects every string found in a content object.
 * Empty `description` strings are skipped: privacy list items intentionally
 * leave it blank when the title alone is self-explanatory.
 */
const collectStrings = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, entry]) =>
      key === "description" && entry === "" ? [] : collectStrings(entry),
    );
  }
  return [];
};

const copies = {
  aboutCopy,
  explanationCopy,
  homeCopy,
  privacyCopy,
};

describe("static content", () => {
  for (const [name, copy] of Object.entries(copies)) {
    describe(name, () => {
      test("contains no empty or whitespace-only strings", () => {
        const strings = collectStrings(copy);
        assert.ok(strings.length > 0);
        for (const value of strings) {
          assert.ok(value.trim().length > 0, `empty string in ${name}`);
        }
      });

      test("survives sanitizeInlineHtml without losing its text", () => {
        // Content is rendered through dangerouslySetInnerHTML after
        // sanitisation: it must not rely on tags that would be stripped.
        for (const value of collectStrings(copy)) {
          const sanitized = sanitizeInlineHtml(value);
          const textOnly = (s: string) => s.replace(/<[^>]*>/g, "");
          assert.equal(textOnly(sanitized), textOnly(value), value);
        }
      });
    });
  }
});

describe("aboutCopy", () => {
  test("contact details are consistent with the SEO configuration", () => {
    assert.equal(aboutCopy.contact.name, AuthorName);
    assert.equal(aboutCopy.contact.email, AuthorEmail);
    assert.equal(aboutCopy.contact.paypal, PAYPAL);
  });

  test("the email address is well formed", () => {
    assert.match(aboutCopy.contact.email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  });

  test("the IBAN has the Italian format", () => {
    assert.match(aboutCopy.contact.iban, /^IT\d{2}[A-Z]\d{10}[A-Z0-9]{12}$/);
  });

  test("provides at least one introduction and disclaimer paragraph", () => {
    assert.ok(aboutCopy.introduction.length > 0);
    assert.ok(aboutCopy.disclaimer.length > 0);
  });
});

describe("explanationCopy", () => {
  test("has algorithm steps and glossary terms with title and content", () => {
    assert.ok(explanationCopy.algorithm.length > 0);
    assert.ok(explanationCopy.glossary.length > 0);

    for (const item of [
      ...explanationCopy.algorithm,
      ...explanationCopy.glossary,
    ]) {
      assert.ok(item.title.trim());
      assert.ok(item.content.trim());
    }
  });

  test("glossary terms are unique", () => {
    const titles = explanationCopy.glossary.map((term) => term.title);
    assert.equal(new Set(titles).size, titles.length);
  });
});

describe("privacyCopy", () => {
  test("has sections with a title and at least one paragraph", () => {
    assert.ok(privacyCopy.sections.length > 0);
    for (const section of privacyCopy.sections) {
      assert.ok(section.title.trim());
      assert.ok(section.content.length > 0, section.title);
    }
  });

  test("section titles are numbered consecutively", () => {
    privacyCopy.sections.forEach((section, index) => {
      assert.ok(
        section.title.startsWith(`${index + 1}.`),
        `"${section.title}" should start with "${index + 1}."`,
      );
    });
  });

  test("list items always have a title (the description may be empty)", () => {
    for (const section of privacyCopy.sections) {
      for (const item of section.list?.items ?? []) {
        assert.ok(item.title.trim());
        assert.equal(typeof item.description, "string");
      }
    }
  });

  test("names the data controller with the same contact as the about page", () => {
    const text = collectStrings(privacyCopy.sections).join("\n");
    assert.ok(text.includes(AuthorEmail));
    assert.ok(text.includes(AuthorName));
  });
});

describe("homeCopy", () => {
  const validInternalPaths = ["/explanation", "/about", "/privacy"];

  test("FAQ items have a question and a non-empty answer", () => {
    assert.ok(homeCopy.faqItems.length > 0);
    for (const item of homeCopy.faqItems) {
      assert.ok(item.question.trim());
      assert.ok(item.answer.length > 0, item.question);
    }
  });

  test("FAQ questions are unique", () => {
    const questions = homeCopy.faqItems.map((item) => item.question);
    assert.equal(new Set(questions).size, questions.length);
  });

  test("FAQ answer tokens are well formed and link to existing pages", () => {
    for (const item of homeCopy.faqItems) {
      for (const token of item.answer) {
        assert.ok(token.text.length > 0, item.question);
        if (token.type === "link") {
          assert.ok(
            validInternalPaths.includes(token.href),
            `unexpected link target ${token.href}`,
          );
        } else {
          assert.equal(token.type, "text");
        }
      }
    }
  });

  test("submit button label is provided", () => {
    assert.ok(homeCopy.submit.idleLabel);
  });

  test("every form section is defined", () => {
    assert.deepEqual(Object.keys(homeCopy.form).sort(), [
      "benefits",
      "bonus",
      "income",
      "mealVouchers",
      "pension",
      "rates",
    ]);
  });
});
