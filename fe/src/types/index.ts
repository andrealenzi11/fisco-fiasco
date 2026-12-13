/* Domain models are defined in `@/domain/fiscal`; re-exported here for the UI. */
export { Region } from "@/domain/fiscal/region";
export type {
  FiscalReport,
  FiscalReportInput,
  PerformanceBonusInput,
  PerformanceBonusReport,
} from "@/domain/fiscal/models";

import type { Region } from "@/domain/fiscal/region";

/* Fisco Form State Interface
 * Represents the state of the multi-step fiscal form
 */
export interface FiscoFormState {
  // Reddito fields
  ral: number;
  num_months: number;

  // Aliquote fields
  inps_tax_rate: number;
  municipal_tax_rate: number;
  region: Region;

  // Agevolazioni fields
  dependent_work_days: number;
  has_suitable_dependent_spouse: boolean;
  num_suitable_dependent_children: number;
  brain_gain_case_flag: "no" | "yes_no_children" | "yes_with_children"; // Frontend logic helper
  other_income: number;
  tax_credits: number;

  // Fondo Pensione fields
  pf_employee_contributions: Array<number | undefined>; // Array of up to 5 absolute amounts
  pf_company_contribution: number;

  // Buoni Pasto fields
  bp_daily_amount: number;
  bp_num_days: number;
  bp_electronic: boolean;

  // Bonus Risultato fields
  bonus_gross_amount: number;
  bonus_ral_previous_year: number;
  bonus_inps_tax_rate: number;
  bonus_substitute_tax_rate: number;
  bonus_max_substitute_tax_amount: number;
}
