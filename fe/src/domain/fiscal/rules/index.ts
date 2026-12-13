import { TAX_RULES_2027 } from "./taxYear2027";
import type { TaxRules } from "./types";

export type * from "./types";
export { TAX_RULES_2027 };

/** Rules used by the application unless another set is injected. */
export const DEFAULT_TAX_RULES: TaxRules = TAX_RULES_2027;
