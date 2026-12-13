import { test } from "node:test";
import assert from "node:assert/strict";
import {
  pricePerLitre,
  filterByType,
  countByType,
  validateProduct,
  PRODUCT_TYPES,
} from "../site/src/modules/catalog/catalog.js";
import { formatEuro, formatAbv, formatVolume } from "../site/src/shared/format.js";

const product = (overrides = {}) => ({
  id: "quitte",
  name: "Quitte",
  type: "edelbrand",
  abv: 41,
  volumeLitres: 0.33,
  priceEuro: 15,
  image: null,
  available: true,
  ...overrides,
});

test("price per litre for 15 EUR / 0.33 l is 45.45", () => {
  assert.equal(pricePerLitre(15, 0.33), 45.45);
});

test("price per litre rounds to cents", () => {
  assert.equal(pricePerLitre(10, 0.7), 14.29);
});

test("price per litre rejects a zero volume", () => {
  assert.throws(() => pricePerLitre(15, 0), RangeError);
});

test("euro amounts use German formatting", () => {
  // Intl inserts a non-breaking space before the euro sign.
  assert.equal(formatEuro(45.45), "45,45 €");
  assert.equal(formatEuro(15), "15,00 €");
  assert.equal(formatEuro(1234.5), "1.234,50 €");
});

test("abv and volume use German formatting", () => {
  assert.equal(formatAbv(41), "41 % vol");
  assert.equal(formatVolume(0.33), "0,33 l");
});

test("filter by type returns all products for 'alle'", () => {
  const list = [product(), product({ id: "walnuss", type: "likoer" })];
  assert.equal(filterByType(list, "alle").length, 2);
  assert.deepEqual(filterByType(list, "likoer").map((p) => p.id), ["walnuss"]);
});

test("count by type covers every known type", () => {
  const list = [product(), product({ id: "b" }), product({ id: "w", type: "likoer" })];
  const counts = countByType(list);
  assert.equal(counts.alle, 3);
  assert.equal(counts.edelbrand, 2);
  assert.equal(counts.likoer, 1);
  assert.equal(counts.geist, 0);
});

test("every product type has a singular and plural label", () => {
  for (const type of Object.values(PRODUCT_TYPES)) {
    assert.ok(type.singular && type.plural);
  }
});

test("validate accepts a complete product", () => {
  assert.deepEqual(validateProduct(product()), []);
});

test("validate reports missing price, unknown type and bad abv", () => {
  const errors = validateProduct(product({ priceEuro: undefined, type: "korn", abv: 120 }));
  assert.equal(errors.length, 3);
});
