import type { FiscalReportInput, PerformanceBonusInput } from "@/domain/fiscal";
import type { FiscoFormState } from "@/types";

/*
 * Pure adapters from the UI form model to the domain inputs. Kept apart from
 * the React components so they can be unit-tested without rendering.
 */

const isNumber = (value: number | undefined): value is number =>
  typeof value === "number" && !Number.isNaN(value);

export function toFiscalReportInput(form: FiscoFormState): FiscalReportInput {
  const pensionScenarios = (form.pf_employee_contributions ?? []).filter(
    isNumber,
  );
  return {
    ral: form.ral,
    num_months: form.num_months,
    inps_tax_rate: form.inps_tax_rate,
    region: form.region,
    municipal_tax_rate: form.municipal_tax_rate,
    // May be empty: the engine treats it as a single zero contribution.
    pf_employee_contributions: pensionScenarios,
    pf_company_contribution: form.pf_company_contribution,
    bp_daily_amount: form.bp_daily_amount,
    bp_num_days: form.bp_num_days,
    bp_electronic: form.bp_electronic,
    dependent_work_days: form.dependent_work_days,
    other_income: form.other_income,
    has_suitable_dependent_spouse: form.has_suitable_dependent_spouse,
    num_suitable_dependent_children: form.num_suitable_dependent_children,
    brain_gain_case_flag: form.brain_gain_case_flag !== "no",
    has_minor_children: form.brain_gain_case_flag === "yes_with_children",
    tax_credits: form.tax_credits,
  };
}

export function toPerformanceBonusInput(
  form: FiscoFormState,
): PerformanceBonusInput {
  return {
    gross_amount: form.bonus_gross_amount,
    ral_previous_year: form.bonus_ral_previous_year,
    inps_tax_rate: form.bonus_inps_tax_rate,
    substitute_tax_rate: form.bonus_substitute_tax_rate,
    max_substitute_tax_amount: form.bonus_max_substitute_tax_amount,
  };
}
