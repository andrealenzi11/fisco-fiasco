import type { Region } from "./region";

/*
 * Input/output models of the fiscal engines.
 *
 * Field names are snake_case on purpose: they are identical to the former REST
 * contract of the Python backend, so the results UI and the golden fixtures
 * generated from the Python reference engine keep working unchanged.
 * All amounts are in euro, all rates are percentages (9.19 = 9.19%).
 */

/** Maximum number of pension-fund scenarios simulated in a single report. */
export const MAX_PENSION_SCENARIOS = 5;

export interface FiscalReportInput {
  /** Reddito Annuo Lordo (or, for VAT-registered workers, profit net of deductible costs). */
  ral: number;
  /** Number of monthly salaries per year (12-16). */
  num_months: number;
  /** Employee share of INPS social-security contributions. */
  inps_tax_rate: number;
  region: Region;
  /** Flat municipal IRPEF surcharge rate. */
  municipal_tax_rate: number;
  /** One yearly employee pension-fund contribution per simulated scenario. */
  pf_employee_contributions: readonly number[];
  /** Yearly employer pension-fund contribution (same for every scenario). */
  pf_company_contribution: number;
  /** Daily meal-voucher amount. */
  bp_daily_amount: number;
  /** Days per year on which meal vouchers are received. */
  bp_num_days: number;
  bp_electronic: boolean;
  /** Days of dependent employment in the year (pro-rates the work detraction). */
  dependent_work_days: number;
  /** Other income, only used to determine bonus eligibility thresholds. */
  other_income: number;
  has_suitable_dependent_spouse: boolean;
  num_suitable_dependent_children: number;
  /** "Impatriati" regime (D.Lgs. 209/2023). */
  brain_gain_case_flag: boolean;
  has_minor_children: boolean;
  tax_credits: number;
}

export interface FiscalReport {
  num_months: number;
  // === Yearly values (arrays: one entry per pension-fund scenario) === //
  ral: number;
  bp_net: number;
  inps_tax: number;
  pf_company_contr: number;
  pf_employee_contr: number[];
  taxable_income: number[];
  gross_irpef_tax: number[];
  dep_work_detraction: number[];
  dep_spouse_detraction: number[];
  dep_children_detraction: number[];
  cuneo_detraction: number[];
  cuneo_bonus: number[];
  renzi_bonus: number[];
  tax_credits: number[];
  net_irpef_tax: number[];
  municipal_tax: number[];
  regional_tax: number[];
  net_salary: number[];
  // === Monthly values (yearly value / num_months) === //
  rml: number;
  monthly_bp_net: number;
  monthly_inps_tax: number;
  monthly_pf_company_contr: number;
  monthly_pf_employee_contr: number[];
  monthly_taxable_income: number[];
  monthly_gross_irpef_tax: number[];
  monthly_dep_work_detraction: number[];
  monthly_dep_spouse_detraction: number[];
  monthly_dep_children_detraction: number[];
  monthly_cuneo_detraction: number[];
  monthly_cuneo_bonus: number[];
  monthly_renzi_bonus: number[];
  monthly_tax_credits: number[];
  monthly_net_irpef_tax: number[];
  monthly_municipal_tax: number[];
  monthly_regional_tax: number[];
  monthly_net_salary: number[];
}

export interface PerformanceBonusInput {
  /** Gross amount of the performance bonus (premio di risultato). */
  gross_amount: number;
  /** Previous-year gross income: above the legal limit the substitute tax does not apply. */
  ral_previous_year: number;
  inps_tax_rate: number;
  substitute_tax_rate: number;
  /** Maximum bonus amount eligible for the substitute tax. */
  max_substitute_tax_amount: number;
}

export interface PerformanceBonusReport {
  gross_amount: number;
  inps_tax: number;
  fiscal_tax: number;
  net_amount: number;
}
