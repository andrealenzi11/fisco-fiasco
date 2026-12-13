/**
 * Rounds `value` to `digits` decimal places with the same semantics as
 * Python's built-in `round()` on floats, which the original backend used:
 *  - the decision is taken on the exact binary value (so 2.675 -> 2.67,
 *    because 2.675 is stored as 2.67499999...);
 *  - exact ties are rounded half-to-even (so 0.25 -> 0.2, 0.75 -> 0.8).
 *
 * `Number.prototype.toFixed` already decides on the exact binary value but
 * resolves exact ties upwards, so ties are detected and handled separately.
 * A value is an exact tie at `digits` decimals iff value * 2^(digits + 1) is an
 * odd integer (multiplying by a power of two is lossless).
 */
export function roundHalfEven(value: number, digits = 0): number {
  if (!Number.isFinite(value)) {
    return value;
  }
  if (!Number.isInteger(digits) || digits < 0 || digits > 15) {
    throw new RangeError(`Unsupported number of digits: ${digits}`);
  }

  const doubled = value * 2 ** (digits + 1);
  const isExactTie = Number.isInteger(doubled) && Math.abs(doubled % 2) === 1;
  if (isExactTie) {
    const factor = 10 ** digits;
    const lower = Math.floor(value * factor); // exact: value * factor is k + 0.5
    const even = lower % 2 === 0 ? lower : lower + 1;
    return even / factor + 0; // `+ 0` turns -0 into 0
  }

  // `+ 0` turns -0 into 0: Intl.NumberFormat would render it as "-0".
  return Number(value.toFixed(digits)) + 0;
}
