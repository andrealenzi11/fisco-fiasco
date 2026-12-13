import {
  isFiscalDomainError,
  ValidationError,
  type FiscalDomainErrorKind,
  type FiscalReport,
  type FiscalReportCalculator,
  type FiscalReportInput,
  type PerformanceBonusCalculator,
  type PerformanceBonusReport,
} from "@/domain/fiscal";
import type { FiscoFormState } from "@/types";

import { toFiscalReportInput, toPerformanceBonusInput } from "./formMapping";
import type { Logger } from "./logging";

export interface CalculationOutcome {
  readonly fiscal: FiscalReport;
  readonly fiscalInput: FiscalReportInput;
  readonly bonus: PerformanceBonusReport;
}

export interface CalculationFailure {
  readonly kind: FiscalDomainErrorKind | "unexpected";
  /** User-facing message (Italian). */
  readonly message: string;
  readonly field?: string;
}

export type CalculationResult =
  | { readonly ok: true; readonly value: CalculationOutcome }
  | { readonly ok: false; readonly error: CalculationFailure };

/** Use case behind the "Calcola Report" button. */
export interface FiscalCalculationService {
  calculate(form: FiscoFormState): CalculationResult;
}

export interface FiscalCalculationServiceDeps {
  readonly fiscalReport: FiscalReportCalculator;
  readonly performanceBonus: PerformanceBonusCalculator;
  readonly logger: Logger;
}

export const UNEXPECTED_ERROR_MESSAGE =
  "Si è verificato un errore inatteso durante il calcolo. Controlla i dati e riprova.";

export function createFiscalCalculationService({
  fiscalReport,
  performanceBonus,
  logger,
}: FiscalCalculationServiceDeps): FiscalCalculationService {
  return {
    calculate(form) {
      try {
        const fiscalInput = toFiscalReportInput(form);
        const fiscal = fiscalReport.compute(fiscalInput);
        const bonus = performanceBonus.compute(toPerformanceBonusInput(form));
        return { ok: true, value: { fiscal, fiscalInput, bonus } };
      } catch (err: unknown) {
        if (isFiscalDomainError(err)) {
          logger.warn("Calcolo rifiutato", {
            kind: err.kind,
            message: err.message,
          });
          const field = err instanceof ValidationError ? err.field : undefined;
          return {
            ok: false,
            error: { kind: err.kind, message: err.message, field },
          };
        }
        logger.error("Errore inatteso nel calcolo fiscale", {
          error:
            err instanceof Error ? `${err.name}: ${err.message}` : String(err),
        });
        return {
          ok: false,
          error: { kind: "unexpected", message: UNEXPECTED_ERROR_MESSAGE },
        };
      }
    },
  };
}
