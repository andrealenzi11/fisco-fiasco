/**
 * Utility functions for formatting numbers and currency values
 * Uses Italian locale (it-IT) for consistent formatting throughout the app
 */

/**
 * Formats a number as Euro currency
 *
 * Uses Italian number formatting with:
 * - Euro symbol (€)
 * - Thousands separator (dot)
 * - No decimal places
 * - Italian locale (it-IT)
 *
 * This is the only rounding applied to the amounts shown to the user (the
 * engines are run unrounded by the app, see `services/container.ts`).
 *
 * Example: 1234.56 → "1.235 €"
 *
 * @param value - Numeric value to format
 * @returns Formatted currency string
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    // Unrounded amounts may be tiny negative numbers: show "0 €", never "-0 €".
    signDisplay: "negative",
  }).format(value);
};
