/**
 * Unit tests of the single calculators, ported from the former backend suite
 * (be/src/testing/fiscal_computation_testing.py at commit 1122e6c) with the same tolerances.
 */
import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { roundHalfEven } from "../src/domain/shared/rounding.ts";

import {
  applyBrainGainRelief,
  computeInpsContribution,
  computePensionFundDeduction,
  splitMealVouchers,
} from "../src/domain/fiscal/calculators/income.ts";
import {
  computeChildrenDetraction,
  computeGrossIrpef,
  computeMunicipalSurcharge,
  computeRegionalSurcharge,
  computeSpouseDetraction,
  computeSupplementaryTreatment,
  computeTaxWedgeCut,
  computeWorkDetraction,
} from "../src/domain/fiscal/calculators/irpef.ts";
import {
  computeMarginalTax,
  findFlatBandRate,
} from "../src/domain/fiscal/calculators/rates.ts";
import {
  computeFiscalReport,
  computePerformanceBonusReport,
  InvariantViolationError,
  Region,
  TAX_RULES_2026 as R,
} from "../src/domain/fiscal/index.ts";
import type {
  FiscalReportInput,
  TaxRules,
} from "../src/domain/fiscal/index.ts";

const close = (actual: number, expected: number, tolerance = 1) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${expected} ± ${tolerance}, got ${actual}`,
  );

describe("rates", () => {
  test("marginal tax applies each rate only to its slice", () => {
    const brackets = [
      { upTo: 10, rate: 0.1 },
      { upTo: null, rate: 0.5 },
    ];
    assert.equal(computeMarginalTax(0, brackets), 0);
    assert.equal(computeMarginalTax(10, brackets), 1);
    assert.equal(computeMarginalTax(12, brackets), 2);
  });

  test("flat band lookup uses inclusive upper bounds", () => {
    const bands = [
      { upTo: 100, ratePct: 1 },
      { upTo: null, ratePct: 2 },
    ];
    assert.equal(findFlatBandRate(100, bands), 1);
    assert.equal(findFlatBandRate(100.01, bands), 2);
    assert.throws(
      () => findFlatBandRate(1, [{ upTo: 0, ratePct: 1 }]),
      InvariantViolationError,
    );
  });
});

describe("income calculators", () => {
  test("pension fund deduction is capped at 5300 €", () => {
    for (const [employee, company, expected] of [
      [0, 0, 0],
      [5_000, 2_000, 5_300],
      [2_000, 1_000, 3_000],
      [1_000, 500, 1_500],
    ]) {
      assert.equal(
        computePensionFundDeduction(employee, company, R.pensionFund),
        expected,
      );
    }
  });

  test("INPS contribution uses the given rate", () => {
    assert.equal(computeInpsContribution(100_000, 9.19), 9_190);
  });

  test("brain gain relief depends on minor children", () => {
    for (const [enabled, hasMinorChildren, expected] of [
      [true, false, 50_000],
      [true, true, 40_000],
      [false, false, 100_000],
      [false, true, 100_000],
    ] as const) {
      assert.equal(
        applyBrainGainRelief(
          100_000,
          { enabled, hasMinorChildren },
          R.brainGain,
        ),
        expected,
      );
    }
  });

  test("brain gain relief does not apply above 600k €", () => {
    const relief = { enabled: true, hasMinorChildren: false };
    assert.equal(applyBrainGainRelief(700_000, relief, R.brainGain), 400_000);
  });

  test("electronic meal vouchers are exempt up to 10 € per day", () => {
    for (const [daily, net, taxable] of [
      [8, 1_600, 0],
      [10, 2_000, 0],
      [11, 2_000, 200],
      [12, 2_000, 400],
    ]) {
      const split = splitMealVouchers(
        { dailyAmount: daily, days: 200, electronic: true },
        R.mealVouchers,
      );
      close(split.netAmount, net);
      close(split.taxableAmount, taxable);
    }
  });

  test("paper meal vouchers are exempt up to 4 € per day", () => {
    const split = splitMealVouchers(
      { dailyAmount: 6, days: 100, electronic: false },
      R.mealVouchers,
    );
    assert.deepEqual(split, { netAmount: 400, taxableAmount: 200 });
  });
});

describe("IRPEF calculators", () => {
  test("gross IRPEF across the brackets", () => {
    for (const [income, expected] of [
      [10_000, 2_300],
      [30_000, 7_100],
      [50_000, 13_700],
      [100_000, 35_200],
    ]) {
      close(computeGrossIrpef(income, R.irpef), expected);
    }
  });

  test("from 200k € the second bracket stays at 35%", () => {
    close(
      computeGrossIrpef(200_000, R.irpef),
      28_000 * 0.23 + 22_000 * 0.35 + 150_000 * 0.43,
    );
  });

  test("work detraction decreases with income", () => {
    for (const [income, expected] of [
      [10_000, 1_955],
      [20_000, 2_642],
      [30_000, 1_736],
      [40_000, 868],
      [50_000, 0],
      [60_000, 0],
    ]) {
      close(computeWorkDetraction(income, 365, R.workDetraction), expected);
    }
  });

  test("work detraction is pro-rated on the days worked", () => {
    close(computeWorkDetraction(10_000, 73, R.workDetraction), 391);
  });

  test("spouse detraction", () => {
    for (const [hasSpouse, income, expected] of [
      [false, 10_000, 0],
      [true, 10_000, 726],
      [true, 30_000, 690],
      [true, 50_000, 517],
      [true, 60_000, 345],
    ] as const) {
      close(
        computeSpouseDetraction(income, hasSpouse, R.spouseDetraction),
        expected,
      );
    }
  });

  test("children detraction", () => {
    for (const [children, income, expected] of [
      [0, 50_000, 0],
      [1, 50_000, 450],
      [2, 50_000, 1_036],
      [3, 50_000, 1_710],
      [1, 100_000, 0],
    ]) {
      close(
        computeChildrenDetraction(income, children, R.childrenDetraction),
        expected,
      );
    }
  });

  test("tax wedge cut: bonus for low incomes, detraction above", () => {
    for (const [income, bonus, detraction] of [
      [10_000, 530, 0],
      [20_000, 960, 0],
      [30_000, 0, 1_000],
      [38_000, 0, 250],
      [50_000, 0, 0],
    ]) {
      const cut = computeTaxWedgeCut(income, 0, R.taxWedge);
      close(cut.bonus, bonus);
      close(cut.detraction, detraction);
    }
  });

  test("tax wedge thresholds include other income", () => {
    assert.deepEqual(computeTaxWedgeCut(15_000, 10_000, R.taxWedge), {
      bonus: 0,
      detraction: 1_000,
    });
  });

  test("supplementary treatment (ex bonus Renzi)", () => {
    for (const [income, grossIrpef, detractions, expected] of [
      [10_000, 0, 0, 1_200],
      [15_000, 0, 0, 1_200],
      [25_000, 6_000, 3_000, 1_200],
      [25_000, 6_000, 5_000, 1_000],
      [30_000, 0, 0, 0],
    ]) {
      close(
        computeSupplementaryTreatment(
          income,
          grossIrpef,
          detractions,
          0,
          R.supplementaryTreatment,
        ),
        expected,
      );
    }
  });

  test("municipal surcharge is a flat rate", () => {
    assert.equal(computeMunicipalSurcharge(100_000, 0.9), 900);
  });

  test("regional surcharge per region", () => {
    for (const [region, expected] of [
      [Region.LAZIO, 3_330],
      [Region.LOMBARDIA, 1_730],
      [Region.CALABRIA, 1_730],
      [Region.PUGLIA, 1_850],
    ] as const) {
      close(
        computeRegionalSurcharge(100_000, region, R.regionalSurcharge),
        expected,
      );
    }
  });

  test("every region has a complete, ascending band table", () => {
    for (const region of Object.values(Region)) {
      const bands = R.regionalSurcharge[region];
      assert.ok(bands.length > 0, region);
      assert.equal(
        bands.at(-1)?.upTo,
        null,
        `${region}: last band must be open-ended`,
      );
      const bounds = bands.slice(0, -1).map((b) => b.upTo as number);
      assert.deepEqual(
        bounds,
        [...bounds].sort((a, b) => a - b),
        region,
      );
    }
  });
});

const baseInput = (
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

describe("fiscal report engine", () => {
  test("reference scenario from the backend test suite", () => {
    const report = computeFiscalReport(
      baseInput({
        ral: 57_800,
        num_months: 14,
        bp_daily_amount: 6.7,
        pf_employee_contributions: [1734, 2312, 2890, 3468],
        pf_company_contribution: 1445,
        municipal_tax_rate: 0.8,
      }),
    );
    assert.equal(report.ral, 57_800);
    assert.equal(report.bp_net, 1474);
    assert.equal(report.inps_tax, 5311.8);
    assert.deepEqual(
      report.taxable_income,
      [50754.2, 50176.2, 49598.2, 49020.2],
    );
    assert.deepEqual(
      report.net_irpef_tax,
      [14024.3, 13775.8, 13532.5, 13291.6],
    );
    assert.deepEqual(report.net_salary, [34633.7, 34328.1, 34017.3, 33704.1]);
    assert.deepEqual(
      report.monthly_net_salary,
      [2473.8, 2452.0, 2429.8, 2407.4],
    );
  });

  test("decimals: null returns the exact values, rounded once by the caller", () => {
    const rounded = computeFiscalReport(baseInput());
    const exact = computeFiscalReport(baseInput(), undefined, {
      decimals: null,
    });
    assert.deepEqual(
      exact.net_salary.map((value) => roundHalfEven(value, 1)),
      rounded.net_salary,
    );
    assert.deepEqual(
      exact.monthly_net_salary.map((value) => roundHalfEven(value, 1)),
      rounded.monthly_net_salary,
    );
    assert.notDeepEqual(exact.monthly_net_salary, rounded.monthly_net_salary);
    assert.deepEqual(
      computeFiscalReport(baseInput(), undefined, { decimals: 2 }).rml,
      roundHalfEven(exact.rml, 2),
    );
  });

  test("an empty scenario list is treated as a single zero contribution", () => {
    const report = computeFiscalReport(
      baseInput({ pf_employee_contributions: [] }),
    );
    assert.deepEqual(report.pf_employee_contr, [0]);
    assert.equal(report.net_salary.length, 1);
  });

  test("a negative taxable income is rejected with an explicit error", () => {
    assert.throws(
      () =>
        computeFiscalReport(
          baseInput({ ral: 3_000, pf_employee_contributions: [3_000] }),
        ),
      (err: unknown) =>
        err instanceof InvariantViolationError &&
        /imponibile risulta negativo/.test(err.message),
    );
  });

  test("injected rules replace the defaults (open/closed)", () => {
    const noRegionalTax: TaxRules = {
      ...R,
      regionalSurcharge: {
        ...R.regionalSurcharge,
        [Region.LAZIO]: [{ upTo: null, ratePct: 0 }],
      },
    };
    const report = computeFiscalReport(baseInput(), noRegionalTax);
    assert.deepEqual(report.regional_tax, [0]);
    const reference = computeFiscalReport(baseInput());
    assert.ok(report.net_salary[0] > reference.net_salary[0]);
  });
});

describe("performance bonus engine", () => {
  test("substitute tax below the cap", () => {
    const report = computePerformanceBonusReport({
      gross_amount: 2_000,
      ral_previous_year: 58_000,
      inps_tax_rate: 9.19,
      substitute_tax_rate: 5,
      max_substitute_tax_amount: 5_000,
    });
    close(report.inps_tax, 183);
    close(report.fiscal_tax, 91);
    close(report.net_amount, 1_725);
  });

  test("ordinary IRPEF when the previous-year income exceeds 80k €", () => {
    const report = computePerformanceBonusReport({
      gross_amount: 2_000,
      ral_previous_year: 80_000.01,
      inps_tax_rate: 0,
      substitute_tax_rate: 5,
      max_substitute_tax_amount: 5_000,
    });
    assert.equal(report.fiscal_tax, 460);
  });

  test("gross just above the cap no longer fails (backend raised an error)", () => {
    const report = computePerformanceBonusReport({
      gross_amount: 5_100,
      ral_previous_year: 30_000,
      inps_tax_rate: 9.19,
      substitute_tax_rate: 1,
      max_substitute_tax_amount: 5_000,
    });
    assert.equal(report.inps_tax, 468.7);
    assert.equal(report.fiscal_tax, 50);
    assert.equal(report.net_amount, 4581.3);
  });
});
