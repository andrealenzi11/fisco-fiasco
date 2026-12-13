import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { roundHalfEven } from "../src/domain/shared/rounding.ts";
import {
  InvariantViolationError,
  ValidationError,
  isFiscalDomainError,
  validateFiscalReportInput,
  validatePerformanceBonusInput,
  Region,
} from "../src/domain/fiscal/index.ts";
import type {
  FiscalReportInput,
  PerformanceBonusInput,
} from "../src/domain/fiscal/index.ts";

describe("roundHalfEven (Python round() semantics)", () => {
  test("exact ties round to even", () => {
    assert.equal(roundHalfEven(0.25, 1), 0.2);
    assert.equal(roundHalfEven(0.75, 1), 0.8);
    assert.equal(roundHalfEven(2.5, 0), 2);
    assert.equal(roundHalfEven(3.5, 0), 4);
    assert.equal(roundHalfEven(-0.25, 1), -0.2);
  });

  test("non-ties are decided on the exact binary value", () => {
    assert.equal(roundHalfEven(2.675, 2), 2.67); // stored as 2.67499999...
    assert.equal(roundHalfEven(0.15, 1), 0.1); // stored as 0.14999999...
    assert.equal(roundHalfEven(0.35, 1), 0.3);
    assert.equal(roundHalfEven(1.26, 1), 1.3);
  });

  test("never returns negative zero", () => {
    assert.ok(Object.is(roundHalfEven(-0.04, 1), 0));
    assert.ok(Object.is(roundHalfEven(-0.5, 0), 0)); // tie rounded to even
    assert.ok(Object.is(roundHalfEven(-0, 2), 0));
  });

  test("non-finite values pass through, bad digits are rejected", () => {
    assert.ok(Number.isNaN(roundHalfEven(Number.NaN, 1)));
    assert.equal(roundHalfEven(Infinity, 1), Infinity);
    assert.throws(() => roundHalfEven(1, -1), RangeError);
    assert.throws(() => roundHalfEven(1, 1.5), RangeError);
  });
});

describe("domain errors", () => {
  test("are recognisable and keep their name after minification", () => {
    const validation = new ValidationError("x", "ral");
    const invariant = new InvariantViolationError("y");
    assert.equal(validation.name, "ValidationError");
    assert.equal(validation.kind, "validation");
    assert.equal(validation.field, "ral");
    assert.equal(invariant.kind, "invariant");
    assert.ok(
      isFiscalDomainError(validation) && isFiscalDomainError(invariant),
    );
    assert.ok(!isFiscalDomainError(new Error("z")));
  });
});

const fiscalInput = (
  overrides: Partial<FiscalReportInput> = {},
): FiscalReportInput => ({
  ral: 30_000,
  num_months: 13,
  inps_tax_rate: 9.19,
  region: Region.LAZIO,
  municipal_tax_rate: 0.9,
  pf_employee_contributions: [0],
  pf_company_contribution: 0,
  bp_daily_amount: 0,
  bp_num_days: 220,
  bp_electronic: true,
  dependent_work_days: 365,
  other_income: 0,
  has_suitable_dependent_spouse: false,
  num_suitable_dependent_children: 0,
  brain_gain_case_flag: false,
  has_minor_children: false,
  tax_credits: 0,
  ...overrides,
});

const rejects = (fn: () => void, field: string) =>
  assert.throws(
    fn,
    (err: unknown) => err instanceof ValidationError && err.field === field,
  );

describe("validateFiscalReportInput", () => {
  test("accepts a valid input", () => {
    assert.doesNotThrow(() => validateFiscalReportInput(fiscalInput()));
  });

  // Same invalid inputs as the backend suite (test_fiscal_report_request_validation)
  const invalid: [Partial<FiscalReportInput>, string][] = [
    [{ ral: -10_000 }, "ral"],
    [{ num_months: 11 }, "num_months"],
    [{ bp_daily_amount: 100 }, "bp_daily_amount"],
    [{ bp_num_days: 370 }, "bp_num_days"],
    [{ pf_employee_contributions: [1_100_000] }, "pf_employee_contributions"],
    [{ pf_company_contribution: -300 }, "pf_company_contribution"],
    [{ inps_tax_rate: 51 }, "inps_tax_rate"],
    [{ municipal_tax_rate: 5 }, "municipal_tax_rate"],
    [{ dependent_work_days: 400 }, "dependent_work_days"],
    [
      { num_suitable_dependent_children: 32 },
      "num_suitable_dependent_children",
    ],
    [
      { ral: 50_000, pf_employee_contributions: [60_000] },
      "pf_employee_contributions",
    ],
    // Cases Pydantic rejected through type coercion
    [{ num_months: 13.5 }, "num_months"],
    [{ ral: Number.NaN }, "ral"],
    [{ region: "Atlantide" as Region }, "region"],
    [
      { pf_employee_contributions: [0, 1, 2, 3, 4, 5] },
      "pf_employee_contributions",
    ],
    [{ tax_credits: 40_000 }, "tax_credits"],
  ];
  for (const [overrides, field] of invalid) {
    test(`rejects ${JSON.stringify(overrides)}`, () => {
      rejects(() => validateFiscalReportInput(fiscalInput(overrides)), field);
    });
  }
});

describe("validatePerformanceBonusInput", () => {
  const bonus = (
    overrides: Partial<PerformanceBonusInput> = {},
  ): PerformanceBonusInput => ({
    gross_amount: 1_000,
    ral_previous_year: 30_000,
    inps_tax_rate: 9.19,
    substitute_tax_rate: 1,
    max_substitute_tax_amount: 5_000,
    ...overrides,
  });

  test("accepts a valid input", () => {
    assert.doesNotThrow(() => validatePerformanceBonusInput(bonus()));
  });

  const invalid: [Partial<PerformanceBonusInput>, string][] = [
    [{ gross_amount: -1_000 }, "gross_amount"],
    [{ ral_previous_year: -50_000 }, "ral_previous_year"],
    [{ inps_tax_rate: 51 }, "inps_tax_rate"],
    [{ substitute_tax_rate: 51 }, "substitute_tax_rate"],
    [{ max_substitute_tax_amount: 100_001 }, "max_substitute_tax_amount"],
  ];
  for (const [overrides, field] of invalid) {
    test(`rejects ${JSON.stringify(overrides)}`, () => {
      rejects(() => validatePerformanceBonusInput(bonus(overrides)), field);
    });
  }
});
