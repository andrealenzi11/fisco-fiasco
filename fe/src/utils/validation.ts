/**
 * Form validation schemas and error messages
 * Uses Yup library for declarative schema-based validation
 * Rules mirror the domain validation (src/domain/fiscal/validation.ts), which
 * remains the source of truth for cross-field constraints.
 */

import * as yup from "yup";
import { MAX_PENSION_SCENARIOS } from "../domain/fiscal/models";
import { Region } from "../types";

/**
 * Error messages in Italian for validation failures
 */
export const MANDATORY_FIELD_ERROR_MSG: string = "Questo campo è obbligatorio!";
export const NUM_TYPE_ERROR_MSG: string = "Questo campo deve essere un numero!";
export const STR_TYPE_ERROR_MSG: string =
  "Questo campo deve essere una stringa!";
export const POSITIVE_ERROR_MSG: string =
  "Questo campo deve essere maggiore o uguale a 0!";
export const TEN_MILLION_ERROR_MSG: string =
  "Questo campo deve essere al massimo 10 milioni!";
export const ONE_MILLION_ERROR_MSG: string =
  "Questo campo deve essere al massimo 1 milione!";
export const THREE_SIXTY_FIVE_ERROR_MSG: string =
  "Questo campo deve essere al massimo 365!";
export const TWENTY_ERROR_MSG: string =
  "Questo campo deve essere al massimo 20!";
export const FIFTY_ERROR_MSG: string =
  "Questo campo deve essere al massimo 50!";

/**
 * Fiscal Form Validation Schema
 *
 * Validates all fiscal calculator form fields with rules matching:
 * - Italian fiscal regulations (RAL limits, INPS rates, etc.)
 * - Domain engine constraints
 * - User experience (reasonable min/max values)
 *
 * Field groups:
 * - Income: RAL, months
 * - Rates: INPS, region, municipal
 * - Benefits: work days, dependents, brain gain, tax credits, other income
 * - Pension: employee and company contributions
 * - Meal vouchers: amount, days, type
 * - Bonus: amount, previous RAL, tax rates
 */
export const fiscoFormSchema = yup.object({
  // === INCOME SECTION ===

  /** Annual gross salary (RAL) - max 10M EUR */
  ral: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(10_000_000, TEN_MILLION_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),

  /** Number of monthly salaries (12-16, typical Italian contracts) */
  num_months: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(12, "Questo campo deve essere almeno 12!")
    .max(16, "Questo campo deve essere al massimo 16!")
    .required(MANDATORY_FIELD_ERROR_MSG),

  // === RATES SECTION ===

  /** INPS tax rate (%) - typically around 9.19% for employees */
  inps_tax_rate: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(50, FIFTY_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),

  /** Municipal tax rate (%) - max 2% */
  municipal_tax_rate: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(2, "Questo campo deve essere al massimo 2!")
    .required(MANDATORY_FIELD_ERROR_MSG),

  /** Italian region for regional tax rate calculation */
  region: yup
    .mixed<Region>()
    .oneOf(Object.values(Region))
    .typeError(STR_TYPE_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),

  // Agevolazioni
  dependent_work_days: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(365, THREE_SIXTY_FIVE_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),
  has_suitable_dependent_spouse: yup
    .boolean()
    .typeError(STR_TYPE_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),
  num_suitable_dependent_children: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(20, TWENTY_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),
  brain_gain_case_flag: yup
    .string()
    .oneOf(["no", "yes_no_children", "yes_with_children"])
    .typeError(STR_TYPE_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),
  other_income: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(1_000_000, ONE_MILLION_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),
  tax_credits: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(1_000_000, ONE_MILLION_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),

  // Fondo Pensione
  pf_employee_contributions: yup
    .array()
    .of(
      yup
        .number()
        .typeError(NUM_TYPE_ERROR_MSG)
        .transform((value, originalValue) =>
          originalValue === "" || originalValue === undefined
            ? undefined
            : value,
        )
        .min(0, POSITIVE_ERROR_MSG)
        .max(1_000_000, ONE_MILLION_ERROR_MSG)
        .optional(),
    )
    .max(
      MAX_PENSION_SCENARIOS,
      `Possono essere inseriti al massimo ${MAX_PENSION_SCENARIOS} contributi!`,
    )
    .default([0]),
  pf_company_contribution: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(1_000_000, ONE_MILLION_ERROR_MSG)
    .default(0)
    .required(MANDATORY_FIELD_ERROR_MSG),

  // Buoni Pasto
  bp_daily_amount: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(20, TWENTY_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),
  bp_num_days: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(365, THREE_SIXTY_FIVE_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),
  bp_electronic: yup
    .boolean()
    .typeError(STR_TYPE_ERROR_MSG)
    .required(MANDATORY_FIELD_ERROR_MSG),

  // Bonus
  bonus_gross_amount: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(10_000_000, TEN_MILLION_ERROR_MSG)
    .default(0),
  bonus_ral_previous_year: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(10_000_000, TEN_MILLION_ERROR_MSG)
    .default(0),
  bonus_inps_tax_rate: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(50, FIFTY_ERROR_MSG)
    .default(9.19),
  bonus_substitute_tax_rate: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(50, FIFTY_ERROR_MSG)
    .default(1),
  bonus_max_substitute_tax_amount: yup
    .number()
    .typeError(NUM_TYPE_ERROR_MSG)
    .min(0, POSITIVE_ERROR_MSG)
    .max(100_000, "Questo campo deve essere al massimo 100.000!")
    .default(5_000),
});
