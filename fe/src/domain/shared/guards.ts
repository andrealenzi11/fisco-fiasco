import { InvariantViolationError } from "./errors";

/**
 * Internal invariants of the calculators. Inputs are validated at the boundary
 * (see `domain/fiscal/validation`), so a failure here means the scenario is not
 * representable rather than a malformed request.
 */

export function assertNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new InvariantViolationError(
      `Il valore calcolato per '${label}' risulta negativo o non valido (${value}).`,
    );
  }
}

export function assertPercentage(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new InvariantViolationError(
      `La percentuale '${label}' deve essere compresa tra 0 e 100 (${value}).`,
    );
  }
}

export function assertDaysInYear(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0 || value > 365) {
    throw new InvariantViolationError(
      `Il numero di giorni '${label}' deve essere un intero tra 0 e 365 (${value}).`,
    );
  }
}
