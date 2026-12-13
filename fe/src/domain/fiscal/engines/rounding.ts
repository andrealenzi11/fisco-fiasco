import { roundHalfEven } from "../../shared/rounding";

/** Reports are exposed with one decimal digit, like the former backend responses. */
export const REPORT_DECIMALS = 1;

export interface ReportOptions {
  /**
   * Decimal digits of the reported amounts (default: `REPORT_DECIMALS`, which
   * keeps parity with the Python backend). `null` returns the exact values, for
   * callers that round only once, at display time: rounding to one decimal and
   * then to whole euros would turn 1234.46 into 1235.
   */
  readonly decimals?: number | null;
}

type NumericRecord<T> = { [K in keyof T]: number | readonly number[] };

/**
 * Returns a copy of `record` with every number (and every array item) rounded.
 * With `digits === null` the values are returned unrounded.
 */
export function roundNumericFields<T extends NumericRecord<T>>(
  record: T,
  digits: number | null = REPORT_DECIMALS,
): T {
  if (digits === null) {
    return record;
  }
  const rounded: Record<string, number | number[]> = {};
  for (const [key, value] of Object.entries(record) as [
    string,
    number | readonly number[],
  ][]) {
    rounded[key] =
      typeof value === "number"
        ? roundHalfEven(value, digits)
        : value.map((item) => roundHalfEven(item, digits));
  }
  return rounded as T;
}
