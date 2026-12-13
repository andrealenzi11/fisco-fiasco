import { describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  buildFiscalViewData,
  getDesktopDetailValues,
  getDesktopSections,
  getDesktopTableMetrics,
  getMobileScenarioSections,
  getSummaryItems,
} from "../src/components/output/fiscal-report/data.ts";
import type { FiscalViewData } from "../src/components/output/fiscal-report/types.ts";
import type { FiscalReport } from "../src/types/index.ts";

/** Two scenarios (e.g. without / with pension fund contribution). */
const response: FiscalReport = {
  num_months: 13,
  // yearly
  ral: 26000,
  bp_net: 1000,
  inps_tax: 2389.4,
  pf_company_contr: 300,
  pf_employee_contr: [0, 500],
  taxable_income: [23610, 23110],
  gross_irpef_tax: [5500, 5300],
  dep_work_detraction: [1000, 1010],
  dep_spouse_detraction: [10, 11],
  dep_children_detraction: [20, 21],
  cuneo_detraction: [30, 31],
  cuneo_bonus: [100, 110],
  renzi_bonus: [200, 210],
  tax_credits: [50, 60],
  net_irpef_tax: [4400, 4200],
  municipal_tax: [150, 140],
  regional_tax: [350, 330],
  net_salary: [20000, 20400],
  // monthly
  rml: 2000,
  monthly_bp_net: 80,
  monthly_inps_tax: 183,
  monthly_pf_company_contr: 25,
  monthly_pf_employee_contr: [0, 40],
  monthly_taxable_income: [1800, 1760],
  monthly_gross_irpef_tax: [420, 400],
  monthly_dep_work_detraction: [75, 76],
  monthly_dep_spouse_detraction: [1, 2],
  monthly_dep_children_detraction: [3, 4],
  monthly_cuneo_detraction: [5, 6],
  monthly_cuneo_bonus: [7, 8],
  monthly_renzi_bonus: [9, 10],
  monthly_tax_credits: [11, 12],
  monthly_net_irpef_tax: [330, 320],
  monthly_municipal_tax: [12, 11],
  monthly_regional_tax: [27, 26],
  monthly_net_salary: [1500, 1540],
};

describe("buildFiscalViewData", () => {
  test("maps the yearly fields in 'year' mode", () => {
    const view = buildFiscalViewData(response, "year");

    assert.equal(view.summaryMonths, 13);
    assert.equal(view.summaryRal, 26000);
    assert.equal(view.summaryInps, 2389.4);
    assert.equal(view.summaryBpNet, 1000);
    assert.equal(view.pfCompanyContr, 300);
    assert.deepEqual(view.pfEmployeeContr, [0, 500]);
    assert.deepEqual(view.taxableIncome, [23610, 23110]);
    assert.deepEqual(view.grossIrpefTax, [5500, 5300]);
    assert.deepEqual(view.depWorkDetraction, [1000, 1010]);
    assert.deepEqual(view.depSpouseDetraction, [10, 11]);
    assert.deepEqual(view.depChildrenDetraction, [20, 21]);
    assert.deepEqual(view.cuneoDetraction, [30, 31]);
    assert.deepEqual(view.cuneoBonus, [100, 110]);
    assert.deepEqual(view.renziBonus, [200, 210]);
    assert.deepEqual(view.taxCredits, [50, 60]);
    assert.deepEqual(view.netIrpefTax, [4400, 4200]);
    assert.deepEqual(view.regionalTax, [350, 330]);
    assert.deepEqual(view.municipalTax, [150, 140]);
    assert.deepEqual(view.netSalary, [20000, 20400]);
  });

  test("maps the monthly fields in 'month' mode", () => {
    const view = buildFiscalViewData(response, "month");

    assert.equal(view.summaryMonths, 13);
    assert.equal(view.summaryRal, 2000, "uses rml as gross income");
    assert.equal(view.summaryInps, 183);
    assert.equal(view.summaryBpNet, 80);
    assert.equal(view.pfCompanyContr, 25);
    assert.deepEqual(view.pfEmployeeContr, [0, 40]);
    assert.deepEqual(view.taxableIncome, [1800, 1760]);
    assert.deepEqual(view.grossIrpefTax, [420, 400]);
    assert.deepEqual(view.depWorkDetraction, [75, 76]);
    assert.deepEqual(view.depSpouseDetraction, [1, 2]);
    assert.deepEqual(view.depChildrenDetraction, [3, 4]);
    assert.deepEqual(view.cuneoDetraction, [5, 6]);
    assert.deepEqual(view.cuneoBonus, [7, 8]);
    assert.deepEqual(view.renziBonus, [9, 10]);
    assert.deepEqual(view.taxCredits, [11, 12]);
    assert.deepEqual(view.netIrpefTax, [330, 320]);
    assert.deepEqual(view.regionalTax, [27, 26]);
    assert.deepEqual(view.municipalTax, [12, 11]);
    assert.deepEqual(view.netSalary, [1500, 1540]);
  });

  test("falls back to 0 for missing monthly scalar values", () => {
    const partial = {
      ...response,
      monthly_inps_tax: undefined,
      monthly_bp_net: undefined,
      monthly_pf_company_contr: undefined,
    } as unknown as FiscalReport;

    const view = buildFiscalViewData(partial, "month");

    assert.equal(view.summaryInps, 0);
    assert.equal(view.summaryBpNet, 0);
    assert.equal(view.pfCompanyContr, 0);
  });

  test("does not mix yearly and monthly values", () => {
    const year = buildFiscalViewData(response, "year");
    const month = buildFiscalViewData(response, "month");

    assert.notEqual(year.summaryRal, month.summaryRal);
    assert.notDeepEqual(year.netSalary, month.netSalary);
  });
});

describe("getSummaryItems", () => {
  const base = buildFiscalViewData(response, "year");

  test("lists months, gross income and INPS contributions", () => {
    const items = getSummaryItems({ ...base, summaryBpNet: 0 });

    assert.deepEqual(items, [
      { label: "Mesi", value: 13 },
      { label: "Reddito Lordo", value: 26000 },
      { label: "Contributi INPS", value: 2389.4 },
    ]);
  });

  test("adds the meal vouchers item only when their net value is positive", () => {
    const withVouchers = getSummaryItems(base);
    assert.equal(withVouchers.length, 4);
    assert.deepEqual(withVouchers[3], {
      label: "Buoni Pasto Netto",
      value: 1000,
    });

    assert.equal(getSummaryItems({ ...base, summaryBpNet: 0 }).length, 3);
    assert.equal(getSummaryItems({ ...base, summaryBpNet: -5 }).length, 3);
  });
});

describe("getMobileScenarioSections", () => {
  const view = buildFiscalViewData(response, "year");
  const sections = getMobileScenarioSections(view);

  test("returns one group of four sections per scenario", () => {
    assert.equal(sections.length, 2);
    for (const group of sections) {
      assert.deepEqual(
        group.map((section) => section.key),
        ["pension", "taxableIncome", "fiscal", "bonus"],
      );
    }
  });

  test("pension total is employee + company contribution", () => {
    const [first, second] = sections.map((group) => group[0]);

    assert.equal(first.value, 0 + 300);
    assert.equal(second.value, 500 + 300);
    assert.equal(second.expandable, true);
    assert.deepEqual(second.rows, [
      { label: "Contributo personale", value: 500 },
      { label: "Contributo datore di lavoro", value: 300 },
    ]);
  });

  test("taxable income is exposed per scenario and is not expandable", () => {
    const taxable = sections.map((group) => group[1]);

    assert.deepEqual(
      taxable.map((section) => section.value),
      [23610, 23110],
    );
    for (const section of taxable) {
      assert.deepEqual(section.rows, []);
      assert.ok(!section.expandable);
    }
  });

  test("fiscal total is net IRPEF + regional + municipal tax", () => {
    const fiscal = sections.map((group) => group[2]);

    assert.equal(fiscal[0].value, 4400 + 350 + 150);
    assert.equal(fiscal[1].value, 4200 + 330 + 140);
    assert.equal(fiscal[0].rows.length, 8);
    assert.deepEqual(fiscal[1].rows[0], { label: "IRPEF lorda", value: 5300 });
    assert.deepEqual(fiscal[1].rows[5], { label: "IRPEF netta", value: 4200 });
  });

  test("bonus total is cuneo + Renzi + tax credits", () => {
    const bonuses = sections.map((group) => group[3]);

    assert.equal(bonuses[0].value, 100 + 200 + 50);
    assert.equal(bonuses[1].value, 110 + 210 + 60);
    assert.deepEqual(
      bonuses[0].rows.map((row) => row.label),
      ["Bonus cuneo", "Bonus Renzi", "Crediti d'imposta"],
    );
  });

  test("returns no sections when there are no scenarios", () => {
    const empty: FiscalViewData = { ...view, pfEmployeeContr: [] };
    assert.deepEqual(getMobileScenarioSections(empty), []);
  });
});

describe("getDesktopSections", () => {
  const view = buildFiscalViewData(response, "year");
  const sections = getDesktopSections(view);

  test("returns the pension, fiscal and bonus sections in order", () => {
    assert.deepEqual(
      sections.map((section) => section.key),
      ["pension", "fiscal", "bonus"],
    );
    assert.deepEqual(
      sections.map((section) => section.title),
      ["Fondo Pensione", "Contributi Fiscali", "Bonus"],
    );
  });

  test("computes totals per scenario", () => {
    assert.deepEqual(sections[0].totals, [300, 800]);
    assert.deepEqual(sections[1].totals, [4900, 4670]);
    assert.deepEqual(sections[2].totals, [350, 380]);
  });

  test("row labels match the detail values layout", () => {
    const details = getDesktopDetailValues(view);

    assert.equal(sections[0].rows.length, details.pension.length);
    assert.equal(sections[1].rows.length, details.fiscal.length);
    assert.equal(sections[2].rows.length, details.bonus.length);
  });

  test("every totals array has one entry per scenario", () => {
    for (const section of sections) {
      assert.equal(section.totals.length, 2);
    }
  });
});

describe("getDesktopDetailValues", () => {
  const view = buildFiscalViewData(response, "year");
  const details = getDesktopDetailValues(view);

  test("pension rows contain employee and (repeated) company contributions", () => {
    assert.deepEqual(details.pension, [
      [0, 500],
      [300, 300],
    ]);
  });

  test("fiscal rows follow the displayed row order", () => {
    assert.deepEqual(details.fiscal, [
      view.grossIrpefTax,
      view.depWorkDetraction,
      view.depSpouseDetraction,
      view.depChildrenDetraction,
      view.cuneoDetraction,
      view.netIrpefTax,
      view.regionalTax,
      view.municipalTax,
    ]);
  });

  test("bonus rows follow the displayed row order", () => {
    assert.deepEqual(details.bonus, [
      view.cuneoBonus,
      view.renziBonus,
      view.taxCredits,
    ]);
  });
});

describe("getDesktopTableMetrics", () => {
  test("uses the default layout when neither compact nor spacious", () => {
    const metrics = getDesktopTableMetrics(2, {
      compact: false,
      spacious: false,
    });

    assert.equal(metrics.firstColumnWidth, 33);
    assert.equal(metrics.scenarioColumnWidth, (100 - 33) / 2);
    assert.equal(metrics.minWidth, 720); // max(720, 240 + 2*124 = 488)
  });

  test("compact layout uses a wider first column and smaller widths", () => {
    const metrics = getDesktopTableMetrics(3, {
      compact: true,
      spacious: false,
    });

    assert.equal(metrics.firstColumnWidth, 36);
    assert.equal(metrics.scenarioColumnWidth, 64 / 3);
    assert.equal(metrics.minWidth, 600);
  });

  test("spacious layout uses a narrower first column and larger widths", () => {
    const metrics = getDesktopTableMetrics(4, {
      compact: false,
      spacious: true,
    });

    assert.equal(metrics.firstColumnWidth, 30);
    assert.equal(metrics.scenarioColumnWidth, 70 / 4);
    assert.equal(metrics.minWidth, 860);
  });

  test("compact takes precedence over spacious", () => {
    const metrics = getDesktopTableMetrics(2, {
      compact: true,
      spacious: true,
    });
    assert.equal(metrics.firstColumnWidth, 36);
  });

  test("minWidth grows with the number of scenarios", () => {
    const metrics = getDesktopTableMetrics(10, {
      compact: false,
      spacious: false,
    });
    assert.equal(metrics.minWidth, 240 + 10 * 124);
  });

  test("column widths always sum to 100%", () => {
    for (const count of [1, 2, 3, 5]) {
      for (const layout of [
        { compact: false, spacious: false },
        { compact: true, spacious: false },
        { compact: false, spacious: true },
      ]) {
        const metrics = getDesktopTableMetrics(count, layout);
        const total =
          metrics.firstColumnWidth + metrics.scenarioColumnWidth * count;
        assert.ok(Math.abs(total - 100) < 1e-9, `${count} ${total}`);
      }
    }
  });

  test("avoids dividing by zero when there are no scenarios", () => {
    const metrics = getDesktopTableMetrics(0, {
      compact: false,
      spacious: false,
    });
    assert.equal(metrics.scenarioColumnWidth, 0);
    assert.equal(metrics.minWidth, 720);
  });
});
