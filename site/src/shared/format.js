/**
 * German number formatting shared by all modules.
 */

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
const decimal = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });

/**
 * Formats an amount as German euro currency, e.g. "45,45 €" (with a non-breaking space).
 * @param {number} amount Amount in euro.
 * @returns {string} Formatted amount.
 */
export function formatEuro(amount) {
  return euro.format(amount);
}

/**
 * Formats alcohol by volume, e.g. "41 % vol".
 * @param {number} abv Alcohol by volume in percent.
 * @returns {string} Formatted value.
 */
export function formatAbv(abv) {
  return `${decimal.format(abv)} % vol`;
}

/**
 * Formats a volume in litres, e.g. "0,33 l".
 * @param {number} litres Volume in litres.
 * @returns {string} Formatted value.
 */
export function formatVolume(litres) {
  return `${decimal.format(litres)} l`;
}
