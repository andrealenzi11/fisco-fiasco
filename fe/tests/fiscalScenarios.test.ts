/**
 * Scenario tests: the fiscal engines are run on the human-readable scenarios of
 * `fixtures/fiscalScenarios.json` and must return exactly the expected values.
 * Each scenario carries a `check` note that shows how to verify it by hand.
 * Only the fields listed in `expected` are compared.
 */
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  computeFiscalReport,
  computePerformanceBonusReport,
} from "../src/domain/fiscal/index.ts";
import type {
  FiscalReport,
  FiscalReportInput,
  PerformanceBonusInput,
  PerformanceBonusReport,
} from "../src/domain/fiscal/index.ts";

interface Scenario<I, O> {
  name: string;
  check: string;
  input: Partial<I>;
  expected: Partial<O>;
}

interface Fixtures {
  defaults: FiscalReportInput;
  fiscalReport: Scenario<FiscalReportInput, FiscalReport>[];
  performanceBonus: Scenario<PerformanceBonusInput, PerformanceBonusReport>[];
}

const fixtures = JSON.parse(
  readFileSync(
    new URL("./fixtures/fiscalScenarios.json", import.meta.url),
    "utf8",
  ),
) as Fixtures;

/** Compares every field listed in `expected`, exactly (`0` and `-0` are equal). */
const assertExpected = (actual: object, expected: object) => {
  for (const [field, expectedValue] of Object.entries(expected)) {
    assert.deepEqual(
      (actual as Record<string, unknown>)[field],
      expectedValue,
      field,
    );
  }
};

describe("fiscal report scenarios (2027 rules)", () => {
  test("fixtures are loaded", () => {
    assert.ok(fixtures.fiscalReport.length > 0);
  });

  for (const { name, input, expected } of fixtures.fiscalReport) {
    test(name, () => {
      const report = computeFiscalReport({ ...fixtures.defaults, ...input });
      assertExpected(report, expected);
    });
  }
});

describe("performance bonus scenarios (2027 rules)", () => {
  test("fixtures are loaded", () => {
    assert.ok(fixtures.performanceBonus.length > 0);
  });

  for (const { name, input, expected } of fixtures.performanceBonus) {
    test(name, () => {
      const report = computePerformanceBonusReport(
        input as PerformanceBonusInput,
      );
      assertExpected(report, expected);
    });
  }
});
