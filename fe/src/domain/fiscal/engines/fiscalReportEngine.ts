import { InvariantViolationError } from "../../shared/errors";
import {
  applyBrainGainRelief,
  computeInpsContribution,
  computePensionFundDeduction,
  splitMealVouchers,
} from "../calculators/income";
import {
  computeChildrenDetraction,
  computeGrossIrpef,
  computeMunicipalSurcharge,
  computeRegionalSurcharge,
  computeSpouseDetraction,
  computeSupplementaryTreatment,
  computeTaxWedgeCut,
  computeWorkDetraction,
} from "../calculators/irpef";
import type { FiscalReport, FiscalReportInput } from "../models";
import { DEFAULT_TAX_RULES, type TaxRules } from "../rules";
import { validateFiscalReportInput } from "../validation";
import { roundNumericFields, type ReportOptions } from "./rounding";

export interface FiscalReportCalculator {
  /** @throws ValidationError | InvariantViolationError */
  compute(input: FiscalReportInput): FiscalReport;
}

/** Values shared by every pension-fund scenario. */
interface ReportBase {
  /** Gross income including the taxable part of the meal vouchers. */
  readonly grossIncome: number;
  readonly inpsTax: number;
  readonly companyContribution: number;
}

/** Yearly outcome of a single pension-fund scenario. */
export interface ScenarioResult {
  readonly employeeContribution: number;
  readonly taxableIncome: number;
  readonly grossIrpef: number;
  readonly workDetraction: number;
  readonly spouseDetraction: number;
  readonly childrenDetraction: number;
  readonly taxWedgeDetraction: number;
  readonly taxWedgeBonus: number;
  readonly supplementaryTreatment: number;
  readonly taxCredits: number;
  readonly netIrpef: number;
  readonly municipalSurcharge: number;
  readonly regionalSurcharge: number;
  readonly netSalary: number;
}

export function computeScenario(
  base: ReportBase,
  employeeContribution: number,
  input: FiscalReportInput,
  rules: TaxRules,
): ScenarioResult {
  const pensionDeduction = computePensionFundDeduction(
    employeeContribution,
    base.companyContribution,
    rules.pensionFund,
  );
  // Employer contributions are taxable income; deductible contributions are not.
  const ordinaryTaxableIncome =
    base.grossIncome -
    base.inpsTax +
    base.companyContribution -
    pensionDeduction;
  if (ordinaryTaxableIncome < 0) {
    throw new InvariantViolationError(
      "Il reddito imponibile risulta negativo: i contributi al fondo pensione superano il reddito al netto dei contributi INPS.",
    );
  }
  const taxableIncome = applyBrainGainRelief(
    ordinaryTaxableIncome,
    {
      enabled: input.brain_gain_case_flag,
      hasMinorChildren: input.has_minor_children,
    },
    rules.brainGain,
  );

  const grossIrpef = computeGrossIrpef(taxableIncome, rules.irpef);
  const workDetraction = computeWorkDetraction(
    taxableIncome,
    input.dependent_work_days,
    rules.workDetraction,
  );
  const spouseDetraction = computeSpouseDetraction(
    taxableIncome,
    input.has_suitable_dependent_spouse,
    rules.spouseDetraction,
  );
  const childrenDetraction = computeChildrenDetraction(
    taxableIncome,
    input.num_suitable_dependent_children,
    rules.childrenDetraction,
  );
  const taxWedge = computeTaxWedgeCut(
    taxableIncome,
    input.other_income,
    rules.taxWedge,
  );
  const totalDetraction =
    workDetraction +
    spouseDetraction +
    childrenDetraction +
    taxWedge.detraction;
  const supplementaryTreatment = computeSupplementaryTreatment(
    taxableIncome,
    grossIrpef,
    totalDetraction,
    input.other_income,
    rules.supplementaryTreatment,
  );
  // Net IRPEF cannot be negative, even in the no-tax area.
  const netIrpef = Math.max(grossIrpef - totalDetraction, 0);
  const municipalSurcharge = computeMunicipalSurcharge(
    taxableIncome,
    input.municipal_tax_rate,
  );
  const regionalSurcharge = computeRegionalSurcharge(
    taxableIncome,
    input.region,
    rules.regionalSurcharge,
  );
  const taxCredits = input.tax_credits;

  const netSalary =
    base.grossIncome -
    employeeContribution -
    base.inpsTax -
    netIrpef -
    municipalSurcharge -
    regionalSurcharge +
    taxWedge.bonus +
    supplementaryTreatment +
    taxCredits;

  return {
    employeeContribution,
    taxableIncome,
    grossIrpef,
    workDetraction,
    spouseDetraction,
    childrenDetraction,
    taxWedgeDetraction: taxWedge.detraction,
    taxWedgeBonus: taxWedge.bonus,
    supplementaryTreatment,
    taxCredits,
    netIrpef,
    municipalSurcharge,
    regionalSurcharge,
    netSalary,
  };
}

/**
 * Full report: the same salary is simulated once per employee pension-fund
 * contribution, then yearly values are projected on a monthly basis.
 */
export function computeFiscalReport(
  input: FiscalReportInput,
  rules: TaxRules = DEFAULT_TAX_RULES,
  options: ReportOptions = {},
): FiscalReport {
  validateFiscalReportInput(input);

  const mealVouchers = splitMealVouchers(
    {
      dailyAmount: input.bp_daily_amount,
      days: input.bp_num_days,
      electronic: input.bp_electronic,
    },
    rules.mealVouchers,
  );
  const grossIncome = input.ral + mealVouchers.taxableAmount;
  const base: ReportBase = {
    grossIncome,
    inpsTax: computeInpsContribution(grossIncome, input.inps_tax_rate),
    companyContribution: input.pf_company_contribution,
  };

  // No contribution at all is valid: it is simulated as a single zero contribution.
  const contributions =
    input.pf_employee_contributions.length > 0
      ? input.pf_employee_contributions
      : [0];
  const scenarios = contributions.map((contribution) =>
    computeScenario(base, contribution, input, rules),
  );
  const pick = (selector: (scenario: ScenarioResult) => number): number[] =>
    scenarios.map(selector);
  const perMonth = (value: number): number => value / input.num_months;

  const yearly = {
    ral: base.grossIncome,
    bp_net: mealVouchers.netAmount,
    inps_tax: base.inpsTax,
    pf_company_contr: base.companyContribution,
    pf_employee_contr: pick((s) => s.employeeContribution),
    taxable_income: pick((s) => s.taxableIncome),
    gross_irpef_tax: pick((s) => s.grossIrpef),
    dep_work_detraction: pick((s) => s.workDetraction),
    dep_spouse_detraction: pick((s) => s.spouseDetraction),
    dep_children_detraction: pick((s) => s.childrenDetraction),
    cuneo_detraction: pick((s) => s.taxWedgeDetraction),
    cuneo_bonus: pick((s) => s.taxWedgeBonus),
    renzi_bonus: pick((s) => s.supplementaryTreatment),
    tax_credits: pick((s) => s.taxCredits),
    net_irpef_tax: pick((s) => s.netIrpef),
    municipal_tax: pick((s) => s.municipalSurcharge),
    regional_tax: pick((s) => s.regionalSurcharge),
    net_salary: pick((s) => s.netSalary),
  };

  const report: FiscalReport = {
    num_months: input.num_months,
    ...yearly,
    rml: perMonth(yearly.ral),
    monthly_bp_net: perMonth(yearly.bp_net),
    monthly_inps_tax: perMonth(yearly.inps_tax),
    monthly_pf_company_contr: perMonth(yearly.pf_company_contr),
    monthly_pf_employee_contr: yearly.pf_employee_contr.map(perMonth),
    monthly_taxable_income: yearly.taxable_income.map(perMonth),
    monthly_gross_irpef_tax: yearly.gross_irpef_tax.map(perMonth),
    monthly_dep_work_detraction: yearly.dep_work_detraction.map(perMonth),
    monthly_dep_spouse_detraction: yearly.dep_spouse_detraction.map(perMonth),
    monthly_dep_children_detraction:
      yearly.dep_children_detraction.map(perMonth),
    monthly_cuneo_detraction: yearly.cuneo_detraction.map(perMonth),
    monthly_cuneo_bonus: yearly.cuneo_bonus.map(perMonth),
    monthly_renzi_bonus: yearly.renzi_bonus.map(perMonth),
    monthly_tax_credits: yearly.tax_credits.map(perMonth),
    monthly_net_irpef_tax: yearly.net_irpef_tax.map(perMonth),
    monthly_municipal_tax: yearly.municipal_tax.map(perMonth),
    monthly_regional_tax: yearly.regional_tax.map(perMonth),
    monthly_net_salary: yearly.net_salary.map(perMonth),
  };

  return roundNumericFields(report, options.decimals);
}

export const createFiscalReportCalculator = (
  rules: TaxRules = DEFAULT_TAX_RULES,
  options: ReportOptions = {},
): FiscalReportCalculator => ({
  compute: (input) => computeFiscalReport(input, rules, options),
});
