import {
  assertDaysInYear,
  assertNonNegative,
  assertPercentage,
} from "../../shared/guards";
import type {
  BrainGainRules,
  MealVoucherRules,
  PensionFundRules,
} from "../rules/types";
import { applyPercentage } from "./rates";

/*
 * Calculators that build the taxable income: social security, meal vouchers,
 * pension-fund deduction and the "Impatriati" relief.
 */

/** Employee INPS contributions (e.g. 9.19% for private-sector employees). */
export function computeInpsContribution(base: number, ratePct: number): number {
  assertNonNegative(base, "base imponibile INPS");
  assertPercentage(ratePct, "aliquota INPS");
  return applyPercentage(base, ratePct);
}

export interface MealVoucherInput {
  readonly dailyAmount: number;
  readonly days: number;
  readonly electronic: boolean;
}

export interface MealVoucherSplit {
  /** Tax- and contribution-free yearly amount. */
  readonly netAmount: number;
  /** Yearly amount above the daily exemption: it is added to the gross income. */
  readonly taxableAmount: number;
}

export function splitMealVouchers(
  { dailyAmount, days, electronic }: MealVoucherInput,
  rules: MealVoucherRules,
): MealVoucherSplit {
  assertNonNegative(dailyAmount, "importo giornaliero buoni pasto");
  assertDaysInYear(days, "giorni buoni pasto");
  const exemption = electronic
    ? rules.electronicDailyExemption
    : rules.paperDailyExemption;
  if (dailyAmount <= exemption) {
    return { netAmount: dailyAmount * days, taxableAmount: 0 };
  }
  return {
    netAmount: exemption * days,
    taxableAmount: (dailyAmount - exemption) * days,
  };
}

/** Deductible pension-fund contributions (employee + employer), capped by law. */
export function computePensionFundDeduction(
  employeeContribution: number,
  companyContribution: number,
  rules: PensionFundRules,
): number {
  assertNonNegative(
    employeeContribution,
    "contributo personale fondo pensione",
  );
  assertNonNegative(companyContribution, "contributo aziendale fondo pensione");
  return Math.min(
    employeeContribution + companyContribution,
    rules.maxDeductibleContribution,
  );
}

export interface BrainGainInput {
  readonly enabled: boolean;
  readonly hasMinorChildren: boolean;
}

/** Reduced taxable income for the "Impatriati" regime; income above the cap is fully taxable. */
export function applyBrainGainRelief(
  taxableIncome: number,
  { enabled, hasMinorChildren }: BrainGainInput,
  rules: BrainGainRules,
): number {
  assertNonNegative(taxableIncome, "reddito imponibile");
  if (!enabled) {
    return taxableIncome;
  }
  const share = hasMinorChildren
    ? rules.taxableShareWithMinorChildren
    : rules.taxableShare;
  if (taxableIncome <= rules.incomeCap) {
    return taxableIncome * share;
  }
  return rules.incomeCap * share + (taxableIncome - rules.incomeCap);
}
