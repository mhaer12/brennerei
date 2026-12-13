/**
 * Catalog logic: price per litre, filtering and validation of products.
 * Pure functions without DOM access, so they run in the browser and under `node --test`.
 */

import { PRODUCT_TYPES } from "../../shared/product-types.js";

export { PRODUCT_TYPES };

/**
 * Price per litre, required next to every price by the German price indication ordinance (PAngV).
 * @param {number} priceEuro Bottle price in euro.
 * @param {number} volumeLitres Bottle volume in litres.
 * @returns {number} Price per litre, rounded to cents.
 * @throws {RangeError} When the volume is not positive.
 */
export function pricePerLitre(priceEuro, volumeLitres) {
  if (!(volumeLitres > 0)) throw new RangeError("volumeLitres must be positive");
  return Math.round((priceEuro / volumeLitres) * 100) / 100;
}

/**
 * Filters products by type.
 * @param {Array<{type: string}>} products Product list.
 * @param {string} type A key of PRODUCT_TYPES, or "alle" for no filter.
 * @returns {Array} Matching products in their original order.
 */
export function filterByType(products, type) {
  return type === "alle" ? products : products.filter((p) => p.type === type);
}

/**
 * Counts products per type, used for the filter chip labels.
 * @param {Array<{type: string}>} products Product list.
 * @returns {Record<string, number>} Count per type key plus "alle".
 */
export function countByType(products) {
  const counts = { alle: products.length };
  for (const key of Object.keys(PRODUCT_TYPES)) counts[key] = 0;
  for (const p of products) if (p.type in counts) counts[p.type] += 1;
  return counts;
}

/**
 * Checks a product record before it is shown. Used by the page (to skip broken rows)
 * and later by the Google Sheet import (to fail the build on bad data).
 * @param {object} product Product record from data/products.json.
 * @returns {string[]} Human-readable problems; empty when the product is valid.
 */
export function validateProduct(product) {
  const errors = [];
  if (!product.id) errors.push("id fehlt");
  if (!product.name) errors.push(`${product.id}: Name fehlt`);
  if (!(product.type in PRODUCT_TYPES)) errors.push(`${product.id}: unbekannte Sorte "${product.type}"`);
  if (!(typeof product.priceEuro === "number" && product.priceEuro > 0)) errors.push(`${product.id}: Preis fehlt`);
  if (!(typeof product.abv === "number" && product.abv > 0 && product.abv <= 100)) errors.push(`${product.id}: % vol ungültig`);
  if (!(product.volumeLitres > 0)) errors.push(`${product.id}: Flaschengröße fehlt`);
  return errors;
}
