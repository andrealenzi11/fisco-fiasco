import { computeInpsContribution } from "../calculators/income";
import { computeGrossIrpef } from "../calculators/irpef";
import { applyPercentage } from "../calculators/rates";
import type { PerformanceBonusInput, PerformanceBonusReport } from "../models";
import { DEFAULT_TAX_RULES, type TaxRules } from "../rules";
import { validatePerformanceBonusInput } from "../validation";
import { roundNumericFields, type ReportOptions } from "./rounding";

export interface PerformanceBonusCalculator {
  /** @throws ValidationError | InvariantViolationError */
  compute(input: PerformanceBonusInput): PerformanceBonusReport;
}

/**
 * Premio di risultato: INPS contributions first, then a substitute tax up to
 * `max_substitute_tax_amount` and ordinary IRPEF brackets on the excess. The
 * substitute tax is not available when the previous-year income exceeds the
 * legal limit: the whole bonus is then taxed with ordinary IRPEF brackets.
 *
 * Simplification (inherited from the backend, declared in the form tooltip):
 * the ordinary brackets are applied to the bonus alone, as if it were the only
 * income, and not on top of the worker's other income. In that case the real
 * marginal rate is usually higher, so the tax is underestimated.
 */
export function computePerformanceBonusReport(
  input: PerformanceBonusInput,
  rules: TaxRules = DEFAULT_TAX_RULES,
  options: ReportOptions = {},
): PerformanceBonusReport {
  validatePerformanceBonusInput(input);

  const inpsTax = computeInpsContribution(
    input.gross_amount,
    input.inps_tax_rate,
  );
  const taxableAmount = input.gross_amount - inpsTax;

  let fiscalTax: number;
  if (
    input.ral_previous_year > rules.performanceBonus.previousYearIncomeLimit
  ) {
    fiscalTax = computeGrossIrpef(taxableAmount, rules.irpef);
  } else if (input.gross_amount <= input.max_substitute_tax_amount) {
    fiscalTax = applyPercentage(taxableAmount, input.substitute_tax_rate);
  } else {
    // The cap is compared with the gross amount but subtracted from the amount
    // net of INPS (as in the backend). When the latter is below the cap the
    // excess is clamped at 0: the Python backend raised an error instead.
    const ordinaryExcess = Math.max(
      taxableAmount - input.max_substitute_tax_amount,
      0,
    );
    fiscalTax =
      applyPercentage(
        input.max_substitute_tax_amount,
        input.substitute_tax_rate,
      ) + computeGrossIrpef(ordinaryExcess, rules.irpef);
  }

  return roundNumericFields(
    {
      gross_amount: input.gross_amount,
      inps_tax: inpsTax,
      fiscal_tax: fiscalTax,
      net_amount: taxableAmount - fiscalTax,
    },
    options.decimals,
  );
}

export const createPerformanceBonusCalculator = (
  rules: TaxRules = DEFAULT_TAX_RULES,
  options: ReportOptions = {},
): PerformanceBonusCalculator => ({
  compute: (input) => computePerformanceBonusReport(input, rules, options),
});
