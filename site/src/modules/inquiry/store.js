/**
 * Keeps the inquiry list in localStorage and announces changes.
 * localStorage is used instead of a cookie: the list never leaves the browser until the visitor
 * sends the mail, and it survives page changes. No consent is needed because it only stores
 * what the visitor asked for (§ 25 Abs. 2 Nr. 2 TDDDG).
 */

import { addItem, removeItem, sanitizeItems, setQuantity } from "./inquiry.js";

const KEY = "hofbrennerei.inquiry.v1";

/** Event fired on `window` after every change; detail is `{ items, added? }`. */
export const CHANGE_EVENT = "inquiry:change";

/**
 * Copy of the list in memory. It is the fallback when the browser blocks localStorage
 * (e.g. cookies disabled): the list then works until the page is left.
 * @type {Array<{id: string, quantity: number}>|null}
 */
let memory = null;

/**
 * Reads the current list. Broken or foreign data is cleaned instead of crashing the page.
 * @returns {Array<{id: string, quantity: number}>} Valid stored items.
 */
export function readItems() {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored !== null) return sanitizeItems(JSON.parse(stored));
  } catch {
    // Blocked storage or invalid JSON: fall back to the in-memory copy.
  }
  return memory ?? [];
}

/**
 * Stores the list, keeps the memory copy in sync and tells all listeners.
 * @param {Array<{id: string, quantity: number}>} items New list.
 * @param {{added?: string}} [cause] Optional hint for announcements (id that was added).
 */
function write(items, cause = {}) {
  memory = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Storage blocked or full: `memory` keeps the list for this page view.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { items, ...cause } }));
}

/**
 * Adds one unit of a product or offer.
 * @param {string} id Item id.
 */
export function add(id) {
  write(addItem(readItems(), id), { added: id });
}

/**
 * Sets the quantity of an item.
 * @param {string} id Item id.
 * @param {number} quantity New quantity; 0 removes it.
 */
export function change(id, quantity) {
  write(setQuantity(readItems(), id, quantity));
}

/**
 * Removes an item completely.
 * @param {string} id Item id.
 */
export function remove(id) {
  write(removeItem(readItems(), id));
}

/**
 * Replaces the whole list, used to drop items that no longer exist in the catalog.
 * Does nothing when the list is unchanged, so no needless re-render happens.
 * @param {Array<{id: string, quantity: number}>} items New list.
 */
export function replace(items) {
  if (JSON.stringify(items) !== JSON.stringify(readItems())) write(items);
}

/** Empties the list (after sending, or on request). */
export function clear() {
  write([]);
}

// Keep several open tabs in sync.
window.addEventListener("storage", (event) => {
  if (event.key === KEY) window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { items: readItems() } }));
});
