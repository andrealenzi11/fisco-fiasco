import { beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";

import { useAppStore } from "../src/store/useAppStore.ts";
import type {
  FiscoFormState,
  FiscalReport,
  FiscalReportInput,
  PerformanceBonusReport,
} from "../src/types/index.ts";
import { Region } from "../src/types/index.ts";

const fiscalInput: FiscalReportInput = {
  ral: 30000,
  num_months: 13,
  bp_daily_amount: 0,
  bp_num_days: 220,
  bp_electronic: true,
  pf_employee_contributions: [0],
  pf_company_contribution: 0,
  inps_tax_rate: 9.19,
  municipal_tax_rate: 0.9,
  region: Region.LAZIO,
  other_income: 0,
  brain_gain_case_flag: false,
  has_minor_children: false,
  dependent_work_days: 365,
  has_suitable_dependent_spouse: false,
  num_suitable_dependent_children: 0,
  tax_credits: 0,
};
const fiscal = { ral: 30000, num_months: 13 } as FiscalReport;
const bonus: PerformanceBonusReport = {
  gross_amount: 1000,
  inps_tax: 91.9,
  fiscal_tax: 10,
  net_amount: 898.1,
};

const emptyResults = {
  fiscal: null,
  fiscalInput: null,
  bonus: null,
};

describe("useAppStore", () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState(), true);
  });

  test("has the expected initial state", () => {
    const state = useAppStore.getState();
    assert.deepEqual(state.results, emptyResults);
    assert.equal(state.themeMode, "dark");
  });

  test("setResults replaces the stored results", () => {
    const results = { fiscal, fiscalInput, bonus };
    useAppStore.getState().setResults(results);

    assert.deepEqual(useAppStore.getState().results, results);
  });

  test("setResults accepts partial results with null entries", () => {
    useAppStore.getState().setResults({ ...emptyResults, fiscal, fiscalInput });

    const { results } = useAppStore.getState();
    assert.equal(results.fiscal, fiscal);
    assert.equal(results.bonus, null);
  });

  test("setResults does not touch the theme", () => {
    useAppStore.getState().toggleTheme();
    useAppStore.getState().setResults({ fiscal, fiscalInput, bonus });

    assert.equal(useAppStore.getState().themeMode, "light");
  });

  test("resetResults clears the results", () => {
    useAppStore.getState().setResults({ fiscal, fiscalInput, bonus });

    useAppStore.getState().resetResults();

    assert.deepEqual(useAppStore.getState().results, emptyResults);
  });

  test("setLastForm remembers the submitted form and survives resetResults", () => {
    const form = { ral: 42_000 } as FiscoFormState;
    assert.equal(useAppStore.getState().lastForm, null);

    useAppStore.getState().setLastForm(form);
    useAppStore.getState().setResults({ fiscal, fiscalInput, bonus });
    useAppStore.getState().resetResults();

    assert.equal(useAppStore.getState().lastForm, form);
  });

  test("resetResults keeps the theme mode", () => {
    useAppStore.getState().toggleTheme();
    useAppStore.getState().resetResults();

    assert.equal(useAppStore.getState().themeMode, "light");
  });

  test("toggleTheme alternates between dark and light", () => {
    const { toggleTheme } = useAppStore.getState();

    toggleTheme();
    assert.equal(useAppStore.getState().themeMode, "light");
    toggleTheme();
    assert.equal(useAppStore.getState().themeMode, "dark");
  });

  test("notifies subscribers on change", () => {
    const seen: string[] = [];
    const unsubscribe = useAppStore.subscribe((state) => {
      seen.push(state.themeMode);
    });

    useAppStore.getState().toggleTheme();
    useAppStore.getState().toggleTheme();
    unsubscribe();
    useAppStore.getState().toggleTheme();

    assert.deepEqual(seen, ["light", "dark"]);
  });
});
