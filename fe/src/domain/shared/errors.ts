export type FiscalDomainErrorKind = "validation" | "invariant";

/** Base class for every error raised by the fiscal domain. */
export abstract class FiscalDomainError extends Error {
  abstract readonly kind: FiscalDomainErrorKind;
}

/** The user input breaks a documented constraint (range, type, cross-field rule). */
export class ValidationError extends FiscalDomainError {
  readonly kind = "validation";
  readonly field: string | undefined;

  constructor(message: string, field?: string) {
    super(message);
    // Explicit names: class names are mangled by the production minifier.
    this.name = "ValidationError";
    this.field = field;
  }
}

/**
 * The input is formally valid but leads to a scenario the fiscal model cannot
 * represent (e.g. a negative taxable income).
 */
export class InvariantViolationError extends FiscalDomainError {
  readonly kind = "invariant";

  constructor(message: string) {
    super(message);
    this.name = "InvariantViolationError";
  }
}

export const isFiscalDomainError = (err: unknown): err is FiscalDomainError =>
  err instanceof FiscalDomainError;
