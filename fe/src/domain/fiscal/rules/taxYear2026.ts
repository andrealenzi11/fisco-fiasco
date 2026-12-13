import { Region } from "../region";
import type { FlatRateBand, TaxRules } from "./types";

const flat = (ratePct: number): readonly FlatRateBand[] => [
  { upTo: null, ratePct },
];

/**
 * Fiscal parameters for tax year 2026, ported 1:1 from the Python backend
 * (be/src/fiscal_computation.py and be/src/regional_logic.py, v0.0.9 at
 * commit 1122e6c). Parity is enforced by tests/fiscalEngine.golden.test.ts.
 *
 * Regional surcharges source:
 * https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/sceltaregione.htm
 */
export const TAX_RULES_2026: TaxRules = {
  taxYear: 2026,

  irpef: {
    brackets: [
      { upTo: 28_000, rate: 0.23 },
      { upTo: 50_000, rate: 0.33 },
      { upTo: null, rate: 0.43 },
    ],
    // From 200k€ the 2026 cut of the second bracket (35% -> 33%) does not apply.
    highIncomeThreshold: 200_000,
    highIncomeBrackets: [
      { upTo: 28_000, rate: 0.23 },
      { upTo: 50_000, rate: 0.35 },
      { upTo: null, rate: 0.43 },
    ],
  },

  workDetraction: {
    fullAmountUpTo: 15_000,
    fullAmount: 1_955,
    decreasingUpTo: 28_000,
    decreasingBase: 1_910,
    decreasingExtra: 1_190,
    zeroFrom: 50_000,
    daysInYear: 365,
  },

  spouseDetraction: {
    lowIncomeUpTo: 15_000,
    lowIncomeBase: 800,
    lowIncomeReduction: 110,
    plateauUpTo: 40_000,
    plateauAmount: 690,
    zeroFrom: 80_000,
  },

  childrenDetraction: {
    amountPerChild: 950,
    baseThreshold: 95_000,
    thresholdIncreasePerExtraChild: 15_000,
  },

  taxWedge: {
    bonusBands: [
      { upTo: 8_500, ratePct: 7.1 },
      { upTo: 15_000, ratePct: 5.3 },
      { upTo: 20_000, ratePct: 4.8 },
    ],
    plateauUpTo: 32_000,
    plateauDetraction: 1_000,
    zeroFrom: 40_000,
  },

  supplementaryTreatment: {
    fullAmountUpTo: 15_000,
    maxAmount: 1_200,
    partialUpTo: 28_000,
  },

  mealVouchers: {
    electronicDailyExemption: 10,
    paperDailyExemption: 4,
  },

  pensionFund: {
    maxDeductibleContribution: 5_300,
  },

  brainGain: {
    taxableShare: 0.5,
    taxableShareWithMinorChildren: 0.4,
    incomeCap: 600_000,
  },

  performanceBonus: {
    previousYearIncomeLimit: 80_000,
  },

  regionalSurcharge: {
    [Region.ABRUZZO]: [
      { upTo: 28_000, ratePct: 1.67 },
      { upTo: 50_000, ratePct: 2.87 },
      { upTo: null, ratePct: 3.33 },
    ],
    [Region.BASILICATA]: flat(1.23),
    [Region.CALABRIA]: flat(1.73),
    [Region.CAMPANIA]: [
      { upTo: 15_000, ratePct: 1.73 },
      { upTo: 28_000, ratePct: 2.96 },
      { upTo: 50_000, ratePct: 3.2 },
      { upTo: null, ratePct: 3.33 },
    ],
    [Region.EMILIA_ROMAGNA]: [
      { upTo: 15_000, ratePct: 1.33 },
      { upTo: 28_000, ratePct: 1.93 },
      { upTo: 50_000, ratePct: 2.93 },
      { upTo: null, ratePct: 3.33 },
    ],
    [Region.FRIULI_VENEZIA_GIULIA]: [
      { upTo: 15_000, ratePct: 0.7 },
      { upTo: null, ratePct: 1.23 },
    ],
    [Region.LAZIO]: [
      { upTo: 15_000, ratePct: 1.73 },
      { upTo: null, ratePct: 3.33 },
    ],
    [Region.LIGURIA]: [
      { upTo: 28_000, ratePct: 1.23 },
      { upTo: 50_000, ratePct: 3.18 },
      { upTo: null, ratePct: 3.23 },
    ],
    [Region.LOMBARDIA]: [
      { upTo: 15_000, ratePct: 1.23 },
      { upTo: 28_000, ratePct: 1.58 },
      { upTo: 50_000, ratePct: 1.72 },
      { upTo: null, ratePct: 1.73 },
    ],
    [Region.MARCHE]: [
      { upTo: 15_000, ratePct: 1.23 },
      { upTo: 28_000, ratePct: 1.53 },
      { upTo: 50_000, ratePct: 1.7 },
      { upTo: null, ratePct: 1.73 },
    ],
    [Region.MOLISE]: [
      { upTo: 15_000, ratePct: 2.03 },
      { upTo: 28_000, ratePct: 2.23 },
      { upTo: null, ratePct: 3.63 },
    ],
    [Region.PIEMONTE]: [
      { upTo: 15_000, ratePct: 1.62 },
      { upTo: 28_000, ratePct: 2.13 },
      { upTo: 50_000, ratePct: 2.75 },
      { upTo: null, ratePct: 3.33 },
    ],
    [Region.PUGLIA]: [
      { upTo: 15_000, ratePct: 1.33 },
      { upTo: 28_000, ratePct: 1.43 },
      { upTo: 50_000, ratePct: 1.63 },
      { upTo: null, ratePct: 1.85 },
    ],
    [Region.SARDEGNA]: flat(1.23),
    [Region.SICILIA]: flat(1.23),
    [Region.TOSCANA]: [
      { upTo: 15_000, ratePct: 1.42 },
      { upTo: 28_000, ratePct: 1.43 },
      { upTo: 50_000, ratePct: 3.32 },
      { upTo: null, ratePct: 3.33 },
    ],
    [Region.TRENTINO_ALTO_ADIGE]: [
      { upTo: 50_000, ratePct: 1.23 },
      { upTo: null, ratePct: 1.73 },
    ],
    [Region.UMBRIA]: [
      { upTo: 15_000, ratePct: 1.73 },
      { upTo: 28_000, ratePct: 3.02 },
      { upTo: 50_000, ratePct: 3.12 },
      { upTo: null, ratePct: 3.33 },
    ],
    [Region.VALLE_D_AOSTA]: flat(1.23),
    [Region.VENETO]: flat(1.23),
  },
};
