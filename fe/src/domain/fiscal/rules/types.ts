import type { Region } from "../region";

/*
 * Parameters of the fiscal legislation for a given tax year.
 *
 * The calculators are pure functions of (input, rules): supporting a new tax
 * year means adding a new `TaxRules` object, not editing the calculators.
 * Every band uses an inclusive upper bound (`income <= upTo`), with `null`
 * meaning "no upper bound", matching the original backend.
 */

/** A bracket of a marginal (progressive) tax: `rate` applies only to the income slice inside it. */
export interface MarginalBracket {
  readonly upTo: number | null;
  /** Fraction, e.g. 0.23 for 23%. */
  readonly rate: number;
}

/** A band of a flat-by-band tax: the rate of the band containing the income applies to the whole income. */
export interface FlatRateBand {
  readonly upTo: number | null;
  /** Percentage, e.g. 1.73 for 1.73%. */
  readonly ratePct: number;
}

export interface IrpefRules {
  readonly brackets: readonly MarginalBracket[];
  /** From this taxable income on, `highIncomeBrackets` replace `brackets`. */
  readonly highIncomeThreshold: number;
  readonly highIncomeBrackets: readonly MarginalBracket[];
}

/** Detrazione per lavoro dipendente (art. 13 TUIR). */
export interface WorkDetractionRules {
  readonly fullAmountUpTo: number;
  readonly fullAmount: number;
  readonly decreasingUpTo: number;
  readonly decreasingBase: number;
  readonly decreasingExtra: number;
  readonly zeroFrom: number;
  readonly daysInYear: number;
}

/** Detrazione per coniuge a carico (art. 12 TUIR). */
export interface SpouseDetractionRules {
  readonly lowIncomeUpTo: number;
  readonly lowIncomeBase: number;
  readonly lowIncomeReduction: number;
  readonly plateauUpTo: number;
  readonly plateauAmount: number;
  readonly zeroFrom: number;
}

/** Detrazione per figli a carico (only children not covered by the "assegno unico"). */
export interface ChildrenDetractionRules {
  readonly amountPerChild: number;
  readonly baseThreshold: number;
  readonly thresholdIncreasePerExtraChild: number;
}

export interface TaxWedgeBonusBand {
  readonly upTo: number;
  /** Percentage of the taxable income paid as a tax-free bonus. */
  readonly ratePct: number;
}

/** Taglio del cuneo fiscale: tax-free bonus within `bonusBands`, then a (decreasing) detraction. */
export interface TaxWedgeRules {
  readonly bonusBands: readonly TaxWedgeBonusBand[];
  readonly plateauUpTo: number;
  readonly plateauDetraction: number;
  readonly zeroFrom: number;
}

/** Trattamento integrativo (ex "bonus Renzi"). */
export interface SupplementaryTreatmentRules {
  readonly fullAmountUpTo: number;
  readonly maxAmount: number;
  readonly partialUpTo: number;
}

export interface MealVoucherRules {
  readonly electronicDailyExemption: number;
  readonly paperDailyExemption: number;
}

export interface PensionFundRules {
  readonly maxDeductibleContribution: number;
}

/** Regime "Impatriati" (D.Lgs. 209/2023). */
export interface BrainGainRules {
  /** Share of the taxable income that remains taxable (0.5 = 50% exempt). */
  readonly taxableShare: number;
  readonly taxableShareWithMinorChildren: number;
  readonly incomeCap: number;
}

export interface PerformanceBonusRules {
  /** Above this previous-year income the substitute tax is not available. */
  readonly previousYearIncomeLimit: number;
}

export interface TaxRules {
  readonly taxYear: number;
  readonly irpef: IrpefRules;
  readonly workDetraction: WorkDetractionRules;
  readonly spouseDetraction: SpouseDetractionRules;
  readonly childrenDetraction: ChildrenDetractionRules;
  readonly taxWedge: TaxWedgeRules;
  readonly supplementaryTreatment: SupplementaryTreatmentRules;
  readonly mealVouchers: MealVoucherRules;
  readonly pensionFund: PensionFundRules;
  readonly brainGain: BrainGainRules;
  readonly performanceBonus: PerformanceBonusRules;
  readonly regionalSurcharge: Readonly<Record<Region, readonly FlatRateBand[]>>;
}
