import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { Region } from "../src/types/index.ts";
import type { FiscoFormState } from "../src/types/index.ts";
import type {
  FiscalReportCalculator,
  PerformanceBonusCalculator,
} from "../src/domain/fiscal/index.ts";
import {
  InvariantViolationError,
  ValidationError,
} from "../src/domain/fiscal/index.ts";
import {
  toFiscalReportInput,
  toPerformanceBonusInput,
} from "../src/services/formMapping.ts";
import {
  UNEXPECTED_ERROR_MESSAGE,
  createFiscalCalculationService,
} from "../src/services/fiscalCalculationService.ts";
import {
  combineLoggers,
  createConsoleLogger,
  createMemoryLogger,
  noopLogger,
} from "../src/services/logging.ts";
import { createAppServices } from "../src/services/container.ts";
import { roundHalfEven } from "../src/domain/shared/rounding.ts";
import { BASE_PATH, SITE_URL, withBasePath } from "../src/config/site.ts";

const form = (overrides: Partial<FiscoFormState> = {}): FiscoFormState => ({
  ral: 30_000,
  num_months: 13,
  inps_tax_rate: 9.19,
  municipal_tax_rate: 0.9,
  region: Region.LAZIO,
  dependent_work_days: 365,
  has_suitable_dependent_spouse: false,
  num_suitable_dependent_children: 0,
  brain_gain_case_flag: "no",
  other_income: 0,
  tax_credits: 0,
  pf_employee_contributions: [0],
  pf_company_contribution: 0,
  bp_daily_amount: 0,
  bp_num_days: 220,
  bp_electronic: true,
  bonus_gross_amount: 0,
  bonus_ral_previous_year: 0,
  bonus_inps_tax_rate: 9.19,
  bonus_substitute_tax_rate: 1,
  bonus_max_substitute_tax_amount: 5_000,
  ...overrides,
});

const fixedNow = () => new Date("2026-12-11T10:00:00.000Z");

describe("form mapping", () => {
  test("maps the brain gain select to two flags", () => {
    assert.deepEqual(
      ["no", "yes_no_children", "yes_with_children"].map((flag) => {
        const input = toFiscalReportInput(
          form({
            brain_gain_case_flag:
              flag as FiscoFormState["brain_gain_case_flag"],
          }),
        );
        return [input.brain_gain_case_flag, input.has_minor_children];
      }),
      [
        [false, false],
        [true, false],
        [true, true],
      ],
    );
  });

  test("drops empty pension scenarios (none left is valid)", () => {
    assert.deepEqual(
      toFiscalReportInput(
        form({ pf_employee_contributions: [undefined, 500, Number.NaN, 1000] }),
      ).pf_employee_contributions,
      [500, 1000],
    );
    assert.deepEqual(
      toFiscalReportInput(form({ pf_employee_contributions: [undefined] }))
        .pf_employee_contributions,
      [],
    );
  });

  test("maps the bonus fields", () => {
    assert.deepEqual(
      toPerformanceBonusInput(form({ bonus_gross_amount: 1_000 })),
      {
        gross_amount: 1_000,
        ral_previous_year: 0,
        inps_tax_rate: 9.19,
        substitute_tax_rate: 1,
        max_substitute_tax_amount: 5_000,
      },
    );
  });
});

describe("fiscal calculation service", () => {
  const throwing = (err: unknown): FiscalReportCalculator => ({
    compute: () => {
      throw err;
    },
  });
  const unusedBonus: PerformanceBonusCalculator = {
    compute: () => assert.fail("bonus calculator should not be called"),
  };

  test("returns the reports computed by the real engines", () => {
    const { fiscalCalculation } = createAppServices({ logger: noopLogger });
    const result = fiscalCalculation.calculate(form());
    assert.ok(result.ok);
    // The app runs the engines unrounded: the display rounds once.
    assert.deepEqual(
      result.value.fiscal.monthly_net_salary.map((v) => roundHalfEven(v, 1)),
      [1846.5],
    );
    assert.equal(result.value.fiscalInput.ral, 30_000);
    assert.equal(result.value.bonus.net_amount, 0);
  });

  test("turns domain errors into typed failures and logs a warning", () => {
    const logger = createMemoryLogger({ now: fixedNow });
    const service = createFiscalCalculationService({
      fiscalReport: throwing(new ValidationError("RAL non valida", "ral")),
      performanceBonus: unusedBonus,
      logger,
    });
    assert.deepEqual(service.calculate(form()), {
      ok: false,
      error: { kind: "validation", message: "RAL non valida", field: "ral" },
    });
    assert.equal(logger.entries()[0].level, "warn");

    const invariant = createFiscalCalculationService({
      fiscalReport: throwing(
        new InvariantViolationError("imponibile negativo"),
      ),
      performanceBonus: unusedBonus,
      logger,
    }).calculate(form());
    assert.ok(!invariant.ok && invariant.error.kind === "invariant");
  });

  test("hides unexpected errors behind a generic message and logs them", () => {
    const logger = createMemoryLogger({ now: fixedNow });
    const service = createFiscalCalculationService({
      fiscalReport: throwing(new TypeError("boom")),
      performanceBonus: unusedBonus,
      logger,
    });
    assert.deepEqual(service.calculate(form()), {
      ok: false,
      error: { kind: "unexpected", message: UNEXPECTED_ERROR_MESSAGE },
    });
    assert.deepEqual(logger.entries(), [
      {
        level: "error",
        message: "Errore inatteso nel calcolo fiscale",
        timestamp: "2026-12-11T10:00:00.000Z",
        context: { error: "TypeError: boom" },
      },
    ]);
  });

  test("a calculation failure is reported through the default diagnostics log", () => {
    const services = createAppServices({ logger: noopLogger });
    const result = services.fiscalCalculation.calculate(
      form({ ral: 500, tax_credits: 1_000 }),
    );
    assert.ok(!result.ok && result.error.field === "tax_credits");
    assert.equal(services.diagnostics.entries().length, 1);
  });
});

describe("logging", () => {
  test("memory logger keeps only the most recent entries", () => {
    const logger = createMemoryLogger({ capacity: 2, now: fixedNow });
    logger.info("a");
    logger.info("b");
    logger.error("c");
    assert.deepEqual(
      logger.entries().map((e) => e.message),
      ["b", "c"],
    );
    logger.clear();
    assert.equal(logger.entries().length, 0);
  });

  test("console logger filters by level and prefixes messages", () => {
    const calls: [string, unknown[]][] = [];
    const target = {
      debug: (...args: unknown[]) => calls.push(["debug", args]),
      info: (...args: unknown[]) => calls.push(["info", args]),
      warn: (...args: unknown[]) => calls.push(["warn", args]),
      error: (...args: unknown[]) => calls.push(["error", args]),
    };
    const logger = createConsoleLogger({ minLevel: "warn", target });
    logger.info("ignored");
    logger.warn("kept", { a: 1 });
    assert.deepEqual(calls, [["warn", ["[fisco-fiasco] kept", { a: 1 }]]]);
  });

  test("combined logger fans out to every sink", () => {
    const first = createMemoryLogger();
    const second = createMemoryLogger();
    combineLoggers(first, second).warn("x");
    assert.equal(first.entries().length, 1);
    assert.equal(second.entries().length, 1);
  });
});

describe("site config", () => {
  test("withBasePath prefixes assets with the repository path", () => {
    assert.equal(withBasePath("/LOGO.png"), "/fisco-fiasco/LOGO.png");
    assert.equal(withBasePath("LOGO.png"), "/fisco-fiasco/LOGO.png");
  });

  test("the site URL is the GitHub Pages address of the repository", () => {
    assert.equal(BASE_PATH, "/fisco-fiasco");
    assert.equal(SITE_URL, `https://andrealenzi11.github.io${BASE_PATH}`);
  });
});
