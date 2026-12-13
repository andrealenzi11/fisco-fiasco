/** Public API of the fiscal domain (pure TypeScript, no React / browser dependencies). */
export * from "./models";
export { Region, ALL_REGIONS, isRegion } from "./region";
export { DEFAULT_TAX_RULES, TAX_RULES_2026 } from "./rules";
export type { TaxRules } from "./rules";
export {
  computeFiscalReport,
  createFiscalReportCalculator,
  type FiscalReportCalculator,
} from "./engines/fiscalReportEngine";
export {
  computePerformanceBonusReport,
  createPerformanceBonusCalculator,
  type PerformanceBonusCalculator,
} from "./engines/performanceBonusEngine";
export type { ReportOptions } from "./engines/rounding";
export {
  validateFiscalReportInput,
  validatePerformanceBonusInput,
} from "./validation";
export {
  FiscalDomainError,
  InvariantViolationError,
  ValidationError,
  isFiscalDomainError,
  type FiscalDomainErrorKind,
} from "../shared/errors";
