import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { formatCurrency } from "../src/utils/formatters.ts";

// Intl uses a non-breaking space between the number and the euro sign and
// (for 4-digit numbers) may or may not group thousands, so normalise first.
const normalize = (value: string) => value.replace(/\s/g, " ");

describe("Formatters", () => {
  test("formatCurrency should format EUR correctly", () => {
    // 1234.56 with 0 fraction digits rounds to 1235
    const result = formatCurrency(1234.56);
    assert.ok(result.includes("€"), `Expected "€" in "${result}"`);
    assert.ok(
      result.includes("1235"),
      `Expected rounded value "1235" in "${result}"`,
    );
  });

  test("formatCurrency never shows decimals", () => {
    assert.ok(!formatCurrency(10.4).includes(","));
    assert.equal(normalize(formatCurrency(10.4)), "10 €");
    assert.equal(normalize(formatCurrency(10.5)), "11 €");
  });

  test("formatCurrency groups thousands with a dot (it-IT)", () => {
    assert.equal(normalize(formatCurrency(1234567)), "1.234.567 €");
  });

  test("formatCurrency handles zero and negative values", () => {
    assert.equal(normalize(formatCurrency(0)), "0 €");
    // it-IT does not group 4-digit numbers (minimumGroupingDigits = 2)
    assert.equal(normalize(formatCurrency(-1500)), "-1500 €");
    assert.equal(normalize(formatCurrency(-15000)), "-15.000 €");
  });

  test("formatCurrency never shows a negative zero", () => {
    assert.equal(normalize(formatCurrency(-0)), "0 €");
    assert.equal(normalize(formatCurrency(-1e-9)), "0 €");
    assert.equal(normalize(formatCurrency(-0.4)), "0 €");
  });
});
