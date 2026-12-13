import {
  DEFAULT_TAX_RULES,
  createFiscalReportCalculator,
  createPerformanceBonusCalculator,
  type ReportOptions,
  type TaxRules,
} from "@/domain/fiscal";

import {
  createFiscalCalculationService,
  type FiscalCalculationService,
} from "./fiscalCalculationService";
import {
  combineLoggers,
  createConsoleLogger,
  createMemoryLogger,
  type Logger,
  type MemoryLogger,
} from "./logging";

/** Everything the UI needs, wired once (composition root). */
export interface AppServices {
  readonly taxRules: TaxRules;
  readonly logger: Logger;
  /** Recent warnings/errors kept in memory for local diagnostics. */
  readonly diagnostics: MemoryLogger;
  readonly fiscalCalculation: FiscalCalculationService;
}

export interface AppServicesOptions {
  readonly taxRules?: TaxRules;
  /** Extra sink for log entries (the in-memory diagnostics log is always attached). */
  readonly logger?: Logger;
}

/**
 * The UI formats amounts (whole euros) by itself: the engines must not round
 * them first, otherwise the value would be rounded twice.
 */
const UI_REPORT_OPTIONS: ReportOptions = { decimals: null };

export function createAppServices(
  options: AppServicesOptions = {},
): AppServices {
  const taxRules = options.taxRules ?? DEFAULT_TAX_RULES;
  const diagnostics = createMemoryLogger({ capacity: 50 });
  const logger = combineLoggers(
    diagnostics,
    options.logger ??
      createConsoleLogger({
        minLevel: process.env.NODE_ENV === "production" ? "error" : "debug",
      }),
  );
  return {
    taxRules,
    logger,
    diagnostics,
    fiscalCalculation: createFiscalCalculationService({
      fiscalReport: createFiscalReportCalculator(taxRules, UI_REPORT_OPTIONS),
      performanceBonus: createPerformanceBonusCalculator(
        taxRules,
        UI_REPORT_OPTIONS,
      ),
      logger,
    }),
  };
}
