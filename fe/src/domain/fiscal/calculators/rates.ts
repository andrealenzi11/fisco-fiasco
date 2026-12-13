import { InvariantViolationError } from "../../shared/errors";
import type { FlatRateBand, MarginalBracket } from "../rules/types";

/*
 * Generic rate helpers. The order of the operations is part of the contract:
 * it determines the floating-point results that the tests assert exactly.
 */

/** `amount * ratePct / 100`, e.g. applyPercentage(1000, 9.19) === 91.9. */
export const applyPercentage = (amount: number, ratePct: number): number =>
  (amount * ratePct) / 100;

/** Progressive tax: each bracket's rate applies only to the income slice inside it. */
export function computeMarginalTax(
  income: number,
  brackets: readonly MarginalBracket[],
): number {
  let tax = 0;
  let lowerBound = 0;
  for (const { upTo, rate } of brackets) {
    if (income <= lowerBound) {
      break;
    }
    const upperBound = upTo === null ? income : Math.min(income, upTo);
    tax += (upperBound - lowerBound) * rate;
    if (upTo === null || income <= upTo) {
      break;
    }
    lowerBound = upTo;
  }
  return tax;
}

/** Rate (percentage) of the first band whose inclusive upper bound contains `income`. */
export function findFlatBandRate(
  income: number,
  bands: readonly FlatRateBand[],
): number {
  const band = bands.find(({ upTo }) => upTo === null || income <= upTo);
  if (!band) {
    throw new InvariantViolationError(
      `Nessuna fascia di aliquota configurata per un reddito di ${income} €.`,
    );
  }
  return band.ratePct;
}
