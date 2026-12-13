/**
 * Product types shared by all modules. Part of the data contract of data/products.json.
 */

/**
 * Known product types with their display labels.
 * The keys are stable identifiers used in data files and filter URLs.
 * @type {Record<string, {singular: string, plural: string}>}
 */
export const PRODUCT_TYPES = Object.freeze({
  edelbrand: { singular: "Edelbrand", plural: "Edelbrände" },
  geist: { singular: "Geist", plural: "Geiste" },
  likoer: { singular: "Likör", plural: "Liköre" },
});
