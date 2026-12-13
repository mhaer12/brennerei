/**
 * Loads the site data (products and offers) once per page and shares the promise.
 * The JSON files are generated from the Google Sheet (docs/decisions/0003-content-from-google-sheet.md).
 */

let cache = null;

/**
 * Fetches products and offers. Repeated calls return the same promise, so modules
 * on one page do not download the files twice.
 * @returns {Promise<{products: object[], offers: object[], season: {title: string, text: string}|null}>} Site data.
 * @throws {Error} When a file cannot be loaded; callers show an error state.
 */
export function loadCatalog() {
  if (!cache) {
    cache = Promise.all([fetchJson("data/products.json"), fetchJson("data/offers.json")]).then(([p, o]) => ({
      products: p.products ?? [],
      offers: o.offers ?? [],
      season: o.season ?? null,
    }));
  }
  return cache;
}

/**
 * @param {string} url Path relative to the page.
 * @returns {Promise<object>} Parsed JSON.
 */
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}
