/**
 * Inquiry logic: the list of requested items and the e-mail built from it.
 * Pure functions on plain data; persistence and DOM live in store.js and view.js.
 * See docs/decisions/0002-inquiry-via-mailto.md for why the inquiry is sent as a mailto link.
 */

import { PRODUCT_TYPES } from "../../shared/product-types.js";
import { formatEuro, formatVolume } from "../../shared/format.js";

/** Highest quantity per line; protects the mail from absurd inputs. */
export const MAX_QUANTITY = 99;

/**
 * Length up to which a mailto link opens reliably in common mail programs.
 * Some clients (older Outlook versions) truncate around 2,000 characters.
 */
export const MAILTO_SAFE_LENGTH = 1800;

/**
 * @typedef {{id: string, quantity: number}} InquiryItem
 * @typedef {{id: string, name: string, detail: string, quantity: number, unitPrice: number|null, lineTotal: number|null}} InquiryLine
 */

/**
 * Adds one unit of an item. Returns a new list; the input stays unchanged.
 * @param {InquiryItem[]} list Current items.
 * @param {string} id Product or offer id.
 * @returns {InquiryItem[]} Updated items.
 */
export function addItem(list, id) {
  const existing = list.find((item) => item.id === id);
  if (!existing) return [...list, { id, quantity: 1 }];
  return setQuantity(list, id, existing.quantity + 1);
}

/**
 * Sets the quantity of an item. Zero or less removes it; values above MAX_QUANTITY are capped.
 * @param {InquiryItem[]} list Current items.
 * @param {string} id Product or offer id.
 * @param {number} quantity Requested quantity.
 * @returns {InquiryItem[]} Updated items.
 */
export function setQuantity(list, id, quantity) {
  const q = Math.min(Math.floor(quantity), MAX_QUANTITY);
  if (!(q > 0)) return removeItem(list, id);
  return list.map((item) => (item.id === id ? { ...item, quantity: q } : item));
}

/**
 * Removes an item completely.
 * @param {InquiryItem[]} list Current items.
 * @param {string} id Product or offer id.
 * @returns {InquiryItem[]} Updated items.
 */
export function removeItem(list, id) {
  return list.filter((item) => item.id !== id);
}

/**
 * Total number of units, shown in the header.
 * @param {InquiryItem[]} list Current items.
 * @returns {number} Sum of quantities.
 */
export function countItems(list) {
  return list.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Joins items with catalog data. Unknown ids (e.g. a product removed from the sheet
 * while it was still in someone's stored list) are dropped silently.
 * @param {InquiryItem[]} list Current items.
 * @param {{products: object[], offers: object[]}} catalog Products and offers.
 * @returns {InquiryLine[]} Display lines; offers have no price ("Preis auf Anfrage").
 */
export function resolveLines(list, catalog) {
  const lines = [];
  for (const item of list) {
    const product = catalog.products.find((p) => p.id === item.id);
    if (product) {
      lines.push({
        id: item.id,
        name: product.name,
        detail: `${PRODUCT_TYPES[product.type]?.singular ?? ""}, ${formatVolume(product.volumeLitres)}`,
        quantity: item.quantity,
        unitPrice: product.priceEuro,
        lineTotal: Math.round(product.priceEuro * item.quantity * 100) / 100,
      });
      continue;
    }
    const offer = catalog.offers.find((o) => o.id === item.id);
    if (offer) {
      lines.push({ id: item.id, name: offer.name, detail: "", quantity: item.quantity, unitPrice: null, lineTotal: null });
    }
  }
  return lines;
}

/**
 * Sum of all priced lines (offers priced on request are excluded).
 * @param {InquiryLine[]} lines Resolved lines.
 * @returns {number} Total in euro.
 */
export function totalPrice(lines) {
  return lines.reduce((sum, line) => sum + (line.lineTotal ?? 0), 0);
}

/**
 * Builds subject and plain-text body of the inquiry mail.
 * @param {InquiryLine[]} lines Resolved lines.
 * @param {{name: string, email: string, phone?: string, pickup?: string, message?: string}} customer Form values.
 * @returns {{subject: string, body: string}} Mail content.
 */
export function composeMail(lines, customer) {
  const out = ["Grüß Gott,", "", "ich möchte gerne Folgendes anfragen:", ""];
  if (lines.length === 0) {
    out.push("Keine Artikel ausgewählt.");
  } else {
    for (const line of lines) {
      out.push(
        line.unitPrice === null
          ? `${line.quantity} × ${line.name}: Preis auf Anfrage`
          : `${line.quantity} × ${line.name} (${line.detail}) je ${formatEuro(line.unitPrice)} = ${formatEuro(line.lineTotal)}`,
      );
    }
    const total = totalPrice(lines);
    if (total > 0) out.push("", `Summe der Flaschen: ${formatEuro(total)}`);
  }
  if (customer.message?.trim()) out.push("", "Nachricht:", customer.message.trim());
  out.push("", `Name: ${customer.name}`, `E-Mail: ${customer.email}`);
  if (customer.phone?.trim()) out.push(`Telefon: ${customer.phone.trim()}`);
  if (customer.pickup?.trim()) out.push(`Abholung: ${customer.pickup.trim()}`);
  out.push("", "Ich bin mindestens 18 Jahre alt.", "", "Viele Grüße", customer.name);
  return { subject: `Anfrage über die Website: ${customer.name}`, body: out.join("\n") };
}

/**
 * Builds a mailto link. Line breaks become CRLF, which mail programs expect.
 * @param {string} to Recipient address.
 * @param {string} subject Mail subject.
 * @param {string} body Plain-text body with \n line breaks.
 * @returns {string} The mailto URL.
 */
export function buildMailto(to, subject, body) {
  const encode = (text) => encodeURIComponent(text.replace(/\r?\n/g, "\r\n"));
  return `mailto:${to}?subject=${encode(subject)}&body=${encode(body)}`;
}

/**
 * Cleans a list read from storage. Storage can hold data from older versions or edited by hand,
 * so only entries with a string id and a positive whole quantity survive; quantities are capped.
 * @param {unknown} raw Parsed storage value.
 * @returns {InquiryItem[]} Valid items.
 */
export function sanitizeItems(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((i) => typeof i?.id === "string" && Number.isInteger(i.quantity) && i.quantity > 0)
    .map((i) => ({ id: i.id, quantity: Math.min(i.quantity, MAX_QUANTITY) }));
}

/**
 * Removes items whose id is no longer a product or offer, e.g. after a variety was taken off the list.
 * @param {InquiryItem[]} list Current items.
 * @param {{products: object[], offers: object[]}} catalog Products and offers.
 * @returns {InquiryItem[]} Items that still exist.
 */
export function pruneItems(list, catalog) {
  const known = new Set([...catalog.products, ...catalog.offers].map((x) => x.id));
  return list.filter((item) => known.has(item.id));
}
