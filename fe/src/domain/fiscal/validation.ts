import { ValidationError } from "../shared/errors";
import {
  MAX_PENSION_SCENARIOS,
  type FiscalReportInput,
  type PerformanceBonusInput,
} from "./models";
import { isRegion } from "./region";

/*
 * Boundary validation of the engine inputs. Limits and messages are those of
 * the former backend (be/src/schemas.py @ 1122e6c); integer checks replace the implicit
 * coercion performed by Pydantic. The first violation found is thrown.
 */

const requireFinite = (
  value: unknown,
  label: string,
  field: string,
): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ValidationError(
      `Il campo '${label}' deve essere un numero finito!`,
      field,
    );
  }
  return value;
};

const requireInteger = (
  value: unknown,
  label: string,
  field: string,
): number => {
  const num = requireFinite(value, label, field);
  if (!Number.isInteger(num)) {
    throw new ValidationError(
      `Il campo '${label}' deve essere un numero intero!`,
      field,
    );
  }
  return num;
};

const requireBoolean = (value: unknown, field: string): void => {
  if (typeof value !== "boolean") {
    throw new ValidationError(
      `Il campo '${field}' deve essere un valore booleano!`,
      field,
    );
  }
};

const requireRange = (
  value: number,
  min: number,
  max: number,
  message: string,
  field: string,
): void => {
  if (value < min || value > max) {
    throw new ValidationError(message, field);
  }
};

export function validateFiscalReportInput(input: FiscalReportInput): void {
  // --- Income ---
  const ral = requireFinite(input.ral, "reddito annuo lordo", "ral");
  const months = requireInteger(
    input.num_months,
    "numero di mensilità",
    "num_months",
  );
  requireRange(
    ral,
    0,
    10_000_000,
    "Il Reddito Annuo Lordo deve essere compreso tra 0 € e 10 milioni €!",
    "ral",
  );
  requireRange(
    months,
    12,
    16,
    "Il numero di mensilità deve essere compreso tra 12 e 16!",
    "num_months",
  );

  // --- Meal vouchers ---
  const bpDaily = requireFinite(
    input.bp_daily_amount,
    "importo giornaliero buono pasto",
    "bp_daily_amount",
  );
  const bpDays = requireInteger(
    input.bp_num_days,
    "numero di giorni buoni pasto",
    "bp_num_days",
  );
  requireRange(
    bpDaily,
    0,
    20,
    "L'importo giornaliero del buono pasto deve essere compreso tra 0 € e 20 €!",
    "bp_daily_amount",
  );
  requireRange(
    bpDays,
    0,
    365,
    "Il numero di giorni in cui si ricevono i buoni pasto deve essere compreso tra 0 e 365!",
    "bp_num_days",
  );
  requireBoolean(input.bp_electronic, "bp_electronic");

  // --- Pension fund: employee scenarios ---
  const contributions = input.pf_employee_contributions;
  if (
    !Array.isArray(contributions) ||
    contributions.length > MAX_PENSION_SCENARIOS
  ) {
    throw new ValidationError(
      `La lista dei valori di contribuzione al fondo pensione può contenere al massimo ${MAX_PENSION_SCENARIOS} valori!`,
      "pf_employee_contributions",
    );
  }
  for (const raw of contributions) {
    const contribution = requireFinite(
      raw,
      "contributo personale al fondo pensione",
      "pf_employee_contributions",
    );
    requireRange(
      contribution,
      0,
      1_000_000,
      "I contributi extra personali al fondo pensione devono essere compresi tra 0 € e 1 milione €!",
      "pf_employee_contributions",
    );
    if (contribution > ral) {
      throw new ValidationError(
        "I contributi extra personali al fondo pensione non possono superare il Reddito Annuo Lordo!",
        "pf_employee_contributions",
      );
    }
  }

  // --- Pension fund: employer ---
  const pfCompany = requireFinite(
    input.pf_company_contribution,
    "contributo aziendale al fondo pensione",
    "pf_company_contribution",
  );
  requireRange(
    pfCompany,
    0,
    1_000_000,
    "Il contributo al fondo pensione dell'azienda deve essere compreso tra 0 € e 1 milione €!",
    "pf_company_contribution",
  );

  // --- INPS, municipal and regional surcharges ---
  const inpsRate = requireFinite(
    input.inps_tax_rate,
    "percentuale contributi previdenziali INPS",
    "inps_tax_rate",
  );
  const municipalRate = requireFinite(
    input.municipal_tax_rate,
    "percentuale addizionale comunale",
    "municipal_tax_rate",
  );
  requireRange(
    inpsRate,
    0,
    50,
    "La percentuale dei contributi previdenziali INPS deve essere compresa tra 0% e 50%!",
    "inps_tax_rate",
  );
  requireRange(
    municipalRate,
    0,
    2,
    "La percentuale dell'addizionale comunale deve essere compresa tra 0% e 2%!",
    "municipal_tax_rate",
  );
  if (!isRegion(input.region)) {
    throw new ValidationError("La regione specificata non è valida!", "region");
  }

  // --- Detractions ---
  const otherIncome = requireFinite(
    input.other_income,
    "altri redditi",
    "other_income",
  );
  const workDays = requireInteger(
    input.dependent_work_days,
    "numero di giorni lavorativi dipendenti",
    "dependent_work_days",
  );
  const children = requireInteger(
    input.num_suitable_dependent_children,
    "numero di figli a carico",
    "num_suitable_dependent_children",
  );
  requireRange(
    otherIncome,
    0,
    1_000_000,
    "Gli altri redditi devono essere compresi tra 0 € e 1 milione €!",
    "other_income",
  );
  requireRange(
    workDays,
    0,
    365,
    "Il numero di giorni lavorativi dipendenti deve essere compreso tra 0 e 365!",
    "dependent_work_days",
  );
  requireBoolean(
    input.has_suitable_dependent_spouse,
    "has_suitable_dependent_spouse",
  );
  requireRange(
    children,
    0,
    20,
    "Il numero di figli a carico deve essere compreso tra 0 e 20!",
    "num_suitable_dependent_children",
  );

  // --- Brain gain ---
  requireBoolean(input.brain_gain_case_flag, "brain_gain_case_flag");
  requireBoolean(input.has_minor_children, "has_minor_children");

  // --- Tax credits ---
  const taxCredits = requireFinite(
    input.tax_credits,
    "crediti d'imposta",
    "tax_credits",
  );
  requireRange(
    taxCredits,
    0,
    1_000_000,
    "I crediti d'imposta devono essere compresi tra 0 € e 1 milione €!",
    "tax_credits",
  );
  if (taxCredits > ral) {
    throw new ValidationError(
      "I crediti d'imposta non possono superare il Reddito Annuo Lordo!",
      "tax_credits",
    );
  }
}

export function validatePerformanceBonusInput(
  input: PerformanceBonusInput,
): void {
  const gross = requireFinite(
    input.gross_amount,
    "importo lordo del bonus di risultato",
    "gross_amount",
  );
  const previousRal = requireFinite(
    input.ral_previous_year,
    "ral dell'anno precedente",
    "ral_previous_year",
  );
  const inpsRate = requireFinite(
    input.inps_tax_rate,
    "percentuale contributi previdenziali INPS",
    "inps_tax_rate",
  );
  const substituteRate = requireFinite(
    input.substitute_tax_rate,
    "percentuale tassazione sostitutiva",
    "substitute_tax_rate",
  );
  const maxSubstitute = requireFinite(
    input.max_substitute_tax_amount,
    "importo massimo tassazione sostitutiva",
    "max_substitute_tax_amount",
  );

  requireRange(
    gross,
    0,
    10_000_000,
    "L'importo lordo del bonus di risultato deve essere compreso tra 0 € e 10 milioni €!",
    "gross_amount",
  );
  requireRange(
    previousRal,
    0,
    10_000_000,
    "Il Reddito Annuo Lordo dell'anno precedente deve essere compreso tra 0 € e 10 milioni €!",
    "ral_previous_year",
  );
  requireRange(
    inpsRate,
    0,
    50,
    "La percentuale dei contributi previdenziali INPS deve essere compresa tra 0% e 50%!",
    "inps_tax_rate",
  );
  requireRange(
    substituteRate,
    0,
    50,
    "La percentuale della tassazione sostitutiva deve essere compresa tra 0% e 50%!",
    "substitute_tax_rate",
  );
  requireRange(
    maxSubstitute,
    0,
    100_000,
    "L'importo massimo del bonus di risultato soggetto a tassazione sostitutiva deve essere compreso tra 0 € e 100 mila €!",
    "max_substitute_tax_amount",
  );
}
