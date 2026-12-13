import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addItem,
  setQuantity,
  removeItem,
  countItems,
  resolveLines,
  totalPrice,
  composeMail,
  MAX_QUANTITY,
  sanitizeItems,
  pruneItems,
} from "../site/src/modules/inquiry/inquiry.js";
import { buildSubmission, sendInquiry } from "../site/src/modules/inquiry/send.js";

const catalog = {
  products: [
    { id: "quitte", name: "Quitte", type: "edelbrand", abv: 41, volumeLitres: 0.33, priceEuro: 15 },
    { id: "walnuss", name: "Walnuss", type: "likoer", abv: 25, volumeLitres: 0.33, priceEuro: 15 },
  ],
  offers: [{ id: "flasche-eigenes-etikett", name: "Flasche mit eigenem Etikett" }],
};

const customer = {
  name: "Erika Muster",
  email: "erika@example.org",
  phone: "",
  pickup: "Samstag Vormittag",
  message: "",
};

test("adding a new item starts at quantity 1", () => {
  assert.deepEqual(addItem([], "quitte"), [{ id: "quitte", quantity: 1 }]);
});

test("adding an existing item increments it and keeps the list immutable", () => {
  const before = [{ id: "quitte", quantity: 1 }];
  const after = addItem(before, "quitte");
  assert.equal(after[0].quantity, 2);
  assert.equal(before[0].quantity, 1);
});

test("quantity is capped", () => {
  assert.equal(setQuantity([{ id: "quitte", quantity: 1 }], "quitte", 500)[0].quantity, MAX_QUANTITY);
});

test("quantity zero removes the item", () => {
  assert.deepEqual(setQuantity([{ id: "quitte", quantity: 2 }], "quitte", 0), []);
});

test("remove and count", () => {
  const list = [{ id: "quitte", quantity: 2 }, { id: "walnuss", quantity: 3 }];
  assert.equal(countItems(list), 5);
  assert.deepEqual(removeItem(list, "quitte"), [{ id: "walnuss", quantity: 3 }]);
});

test("lines resolve products and offers and drop unknown ids", () => {
  const lines = resolveLines(
    [{ id: "quitte", quantity: 2 }, { id: "flasche-eigenes-etikett", quantity: 1 }, { id: "korn", quantity: 1 }],
    catalog,
  );
  assert.equal(lines.length, 2);
  assert.equal(lines[0].lineTotal, 30);
  assert.equal(lines[1].lineTotal, null);
});

test("total sums only priced lines", () => {
  const lines = resolveLines([{ id: "quitte", quantity: 2 }, { id: "walnuss", quantity: 1 }, { id: "flasche-eigenes-etikett", quantity: 1 }], catalog);
  assert.equal(totalPrice(lines), 45);
});

test("mail contains items, prices, contact details and the pickup note", () => {
  const lines = resolveLines([{ id: "quitte", quantity: 2 }, { id: "flasche-eigenes-etikett", quantity: 1 }], catalog);
  const { subject, body } = composeMail(lines, customer);
  assert.equal(subject, "Anfrage über die Website: Erika Muster");
  assert.match(body, /2 × Quitte \(Edelbrand, 0,33 l\) je 15,00 € = 30,00 €/);
  assert.match(body, /1 × Flasche mit eigenem Etikett: Preis auf Anfrage/);
  assert.match(body, /Summe der Flaschen: 30,00 €/);
  assert.match(body, /E-Mail: erika@example.org/);
  assert.match(body, /Abholung: Samstag Vormittag/);
  assert.match(body, /mindestens 18 Jahre/);
  assert.doesNotMatch(body, /Telefon:/);
});

test("mail without items is a plain contact request", () => {
  const { body } = composeMail([], { ...customer, message: "Haben Sie auch Geschenkkörbe?" });
  assert.match(body, /Keine Artikel ausgewählt/);
  assert.match(body, /Haben Sie auch Geschenkkörbe\?/);
  assert.doesNotMatch(body, /Summe/);
});

test("submission carries the contact fields, the full inquiry text and the empty honeypot", () => {
  const mail = { subject: "Anfrage über die Website: Erika Muster", body: "Grüß Gott,\n..." };
  assert.deepEqual(buildSubmission(mail, { ...customer, phone: " 0871 123 " }, ""), {
    name: "Erika Muster",
    email: "erika@example.org",
    telefon: "0871 123",
    abholung: "Samstag Vormittag",
    betreff: "Anfrage über die Website: Erika Muster",
    anfrage: "Grüß Gott,\n...",
    _gotcha: "",
  });
});

test("send posts JSON to the endpoint and reports success", async () => {
  let call;
  const fakeFetch = async (url, init) => {
    call = { url, init };
    return { ok: true, status: 200 };
  };
  const ok = await sendInquiry("https://formhook.app/f/fh_test", { name: "Erika" }, fakeFetch);
  assert.equal(ok, true);
  assert.equal(call.url, "https://formhook.app/f/fh_test");
  assert.equal(call.init.method, "POST");
  assert.equal(call.init.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(call.init.body), { name: "Erika" });
});

test("send reports failure on an error status and on a network error", async () => {
  assert.equal(await sendInquiry("https://x", {}, async () => ({ ok: false, status: 403 })), false);
  assert.equal(await sendInquiry("https://x", {}, async () => { throw new TypeError("offline"); }), false);
});

// Regression: tampered or stale storage must not produce wrong counts or a "non-empty" empty list.
test("sanitize drops malformed entries and caps quantities", () => {
  const raw = [{ id: "quitte", quantity: "5" }, { id: "walnuss", quantity: 1.5 }, { id: "birne", quantity: 1e9 }, { id: 3, quantity: 1 }, null, { id: "kirsche", quantity: 2 }];
  assert.deepEqual(sanitizeItems(raw), [{ id: "birne", quantity: MAX_QUANTITY }, { id: "kirsche", quantity: 2 }]);
  assert.deepEqual(sanitizeItems("not a list"), []);
});

test("prune removes ids that are no longer in the catalog", () => {
  const list = [{ id: "quitte", quantity: 1 }, { id: "korn", quantity: 2 }];
  assert.deepEqual(pruneItems(list, catalog), [{ id: "quitte", quantity: 1 }]);
});
