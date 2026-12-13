import { roundHalfEven } from "../../shared/rounding";
import {
  assertDaysInYear,
  assertNonNegative,
  assertPercentage,
} from "../../shared/guards";
import type { Region } from "../region";
import type {
  ChildrenDetractionRules,
  IrpefRules,
  SpouseDetractionRules,
  SupplementaryTreatmentRules,
  TaxRules,
  TaxWedgeRules,
  WorkDetractionRules,
} from "../rules/types";
import { applyPercentage, computeMarginalTax, findFlatBandRate } from "./rates";

/*
 * IRPEF: gross tax, detractions, bonuses and local surcharges.
 * Detractions are rounded to the cent and floored at zero, as in the
 * original backend.
 */

const toCents = (value: number): number => Math.max(0, roundHalfEven(value, 2));

export function computeGrossIrpef(
  taxableIncome: number,
  rules: IrpefRules,
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  const brackets =
    taxableIncome >= rules.highIncomeThreshold
      ? rules.highIncomeBrackets
      : rules.brackets;
  return computeMarginalTax(taxableIncome, brackets);
}

/** Detrazione per lavoro dipendente, pro-rated on the days worked. */
export function computeWorkDetraction(
  taxableIncome: number,
  workDays: number,
  rules: WorkDetractionRules,
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  assertDaysInYear(workDays, "giorni di lavoro dipendente");
  let detraction: number;
  if (taxableIncome <= rules.fullAmountUpTo) {
    detraction = rules.fullAmount;
  } else if (taxableIncome <= rules.decreasingUpTo) {
    detraction =
      rules.decreasingBase +
      (rules.decreasingExtra * (rules.decreasingUpTo - taxableIncome)) /
        (rules.decreasingUpTo - rules.fullAmountUpTo);
  } else if (taxableIncome <= rules.zeroFrom) {
    detraction =
      (rules.decreasingBase * (rules.zeroFrom - taxableIncome)) /
      (rules.zeroFrom - rules.decreasingUpTo);
  } else {
    detraction = 0;
  }
  return toCents(detraction * (workDays / rules.daysInYear));
}

/** Detrazione per coniuge a carico (spouse income below the legal limit). */
export function computeSpouseDetraction(
  taxableIncome: number,
  hasDependentSpouse: boolean,
  rules: SpouseDetractionRules,
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  if (!hasDependentSpouse) {
    return 0;
  }
  let detraction: number;
  if (taxableIncome <= rules.lowIncomeUpTo) {
    detraction =
      rules.lowIncomeBase -
      (rules.lowIncomeReduction * taxableIncome) / rules.lowIncomeUpTo;
  } else if (taxableIncome <= rules.plateauUpTo) {
    detraction = rules.plateauAmount;
  } else if (taxableIncome <= rules.zeroFrom) {
    detraction =
      (rules.plateauAmount * (rules.zeroFrom - taxableIncome)) /
      (rules.zeroFrom - rules.plateauUpTo);
  } else {
    detraction = 0;
  }
  return toCents(detraction);
}

/**
 * Detrazione per figli a carico. Children under 21 are covered by the INPS
 * "assegno unico" instead, so only older dependent children must be counted.
 */
export function computeChildrenDetraction(
  taxableIncome: number,
  dependentChildren: number,
  rules: ChildrenDetractionRules,
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  assertNonNegative(dependentChildren, "numero di figli a carico");
  if (dependentChildren === 0) {
    return 0;
  }
  const threshold =
    rules.baseThreshold +
    rules.thresholdIncreasePerExtraChild * (dependentChildren - 1);
  if (taxableIncome >= threshold) {
    return 0;
  }
  const coefficient = (threshold - taxableIncome) / threshold;
  return toCents(rules.amountPerChild * dependentChildren * coefficient);
}

export interface TaxWedgeCut {
  /** Tax-free amount paid on top of the salary. */
  readonly bonus: number;
  /** Additional IRPEF detraction. */
  readonly detraction: number;
}

/**
 * Taglio del cuneo fiscale. Thresholds are checked on the total income
 * (taxable + other income), while the bonus is a percentage of the taxable income.
 */
export function computeTaxWedgeCut(
  taxableIncome: number,
  otherIncome: number,
  rules: TaxWedgeRules,
): TaxWedgeCut {
  assertNonNegative(taxableIncome, "reddito imponibile");
  assertNonNegative(otherIncome, "altri redditi");
  const totalIncome = taxableIncome + otherIncome;
  const bonusBand = rules.bonusBands.find(({ upTo }) => totalIncome <= upTo);
  if (bonusBand) {
    return {
      bonus: applyPercentage(taxableIncome, bonusBand.ratePct),
      detraction: 0,
    };
  }
  if (totalIncome <= rules.plateauUpTo) {
    return { bonus: 0, detraction: rules.plateauDetraction };
  }
  if (totalIncome <= rules.zeroFrom) {
    return {
      bonus: 0,
      detraction: toCents(
        (rules.plateauDetraction * (rules.zeroFrom - totalIncome)) /
          (rules.zeroFrom - rules.plateauUpTo),
      ),
    };
  }
  return { bonus: 0, detraction: 0 };
}

/** Trattamento integrativo (ex "bonus Renzi"). */
export function computeSupplementaryTreatment(
  taxableIncome: number,
  grossIrpef: number,
  totalDetraction: number,
  otherIncome: number,
  rules: SupplementaryTreatmentRules,
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  assertNonNegative(grossIrpef, "IRPEF lorda");
  assertNonNegative(totalDetraction, "totale detrazioni");
  assertNonNegative(otherIncome, "altri redditi");
  const totalIncome = taxableIncome + otherIncome;
  if (totalIncome <= rules.fullAmountUpTo) {
    return rules.maxAmount;
  }
  if (totalIncome <= rules.partialUpTo) {
    return Math.min(rules.maxAmount, Math.max(grossIrpef - totalDetraction, 0));
  }
  return 0;
}

/** Addizionale comunale: a flat rate decided by each municipality. */
export function computeMunicipalSurcharge(
  taxableIncome: number,
  ratePct: number,
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  assertPercentage(ratePct, "aliquota addizionale comunale");
  return applyPercentage(taxableIncome, ratePct);
}

/** Addizionale regionale: the rate of the band containing the income applies to the whole income. */
export function computeRegionalSurcharge(
  taxableIncome: number,
  region: Region,
  bandsByRegion: TaxRules["regionalSurcharge"],
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  const ratePct = findFlatBandRate(taxableIncome, bandsByRegion[region]);
  assertPercentage(ratePct, `aliquota addizionale regionale (${region})`);
  return applyPercentage(taxableIncome, ratePct);
}
