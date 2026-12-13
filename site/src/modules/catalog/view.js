/**
 * Renders the product list with type filters into an element marked `data-catalog`.
 * Each card carries an empty `data-inquiry-slot`; the inquiry module fills it.
 * That slot is the only contact point between the two modules.
 */

import { loadCatalog } from "../../shared/data.js";
import { PRODUCT_TYPES } from "../../shared/product-types.js";
import { formatAbv, formatEuro, formatVolume } from "../../shared/format.js";
import { esc } from "../../shared/html.js";
import { countByType, filterByType, pricePerLitre, validateProduct } from "./catalog.js";

const PARAM = "sorte";

/**
 * Mounts the catalog. Safe to call on pages without a catalog element.
 * @returns {Promise<void>} Resolves when the first render is done.
 */
export async function mountCatalog() {
  const root = document.querySelector("[data-catalog]");
  if (!root) return;
  const grid = root.querySelector("[data-catalog-grid]");
  const filters = root.querySelector("[data-catalog-filters]");
  const status = root.querySelector("[data-catalog-status]");

  let products;
  try {
    ({ products } = await loadCatalog());
  } catch {
    grid.outerHTML = `<p class="catalog-error">Die Sorten konnten gerade nicht geladen werden. Bitte laden Sie die Seite neu oder schreiben Sie uns direkt an <a href="mailto:info@hofbrennerei-leisteneck.de">info@hofbrennerei-leisteneck.de</a>.</p>`;
    return;
  }
  products = products.filter((p) => p.available !== false && validateProduct(p).length === 0);

  const counts = countByType(products);
  const keys = ["alle", ...Object.keys(PRODUCT_TYPES).filter((k) => counts[k] > 0)];
  let current = new URLSearchParams(location.search).get(PARAM);
  if (!keys.includes(current)) current = "alle";

  filters.innerHTML = keys
    .map((key) => {
      const label = key === "alle" ? "Alle Sorten" : PRODUCT_TYPES[key].plural;
      return `<button type="button" class="chip" data-type="${key}" aria-pressed="${key === current}">${label}<span>${counts[key]}</span></button>`;
    })
    .join("");

  /** Renders the cards for the current filter and tells the inquiry module via an event. */
  const render = (announceCount = false) => {
    const visible = filterByType(products, current);
    grid.innerHTML = visible.map(cardHtml).join("");
    const label = current === "alle" ? "Alle Sorten" : PRODUCT_TYPES[current].plural;
    grid.setAttribute("aria-label", label);
    // A short status instead of a live grid, so screen readers do not read out every card.
    if (status && announceCount) status.textContent = `${label}: ${visible.length} angezeigt.`;
    document.dispatchEvent(new CustomEvent("catalog:rendered"));
  };

  filters.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    current = chip.dataset.type;
    for (const c of filters.querySelectorAll(".chip")) c.setAttribute("aria-pressed", String(c === chip));
    const url = new URL(location.href);
    if (current === "alle") url.searchParams.delete(PARAM);
    else url.searchParams.set(PARAM, current);
    history.replaceState(null, "", url);
    render(true);
  });

  render();
}

/**
 * Markup of one label card. All sheet values pass through esc().
 * @param {object} p Valid product.
 * @returns {string} Card markup.
 */
function cardHtml(p) {
  const type = PRODUCT_TYPES[p.type].singular;
  const photo = p.image
    ? `<img src="${esc(p.image)}" alt="Flasche ${esc(p.name)}, ${esc(type)}" width="960" height="1280" loading="lazy" decoding="async">`
    : `<div class="photo-label" role="img" aria-label="Etikett ${esc(p.name)}, ${esc(type)}, Foto folgt">
         <span class="pl-house">Hofbrennerei Leisteneck</span>
         <span class="pl-name">${esc(p.name)}</span>
         <span class="pl-type">${esc(type)}</span>
         <span class="pl-note">Foto folgt</span>
       </div>`;
  return `<li>
    <article class="label-card">
      <div class="photo">${photo}</div>
      <div class="body">
        <h3>${esc(p.name)}</h3>
        <p class="type">${esc(type)}</p>
        <p class="facts">${formatAbv(p.abv)} · ${formatVolume(p.volumeLitres)}</p>
        <div class="buy">
          <p class="price">${formatEuro(p.priceEuro)}<small>${formatEuro(pricePerLitre(p.priceEuro, p.volumeLitres))} pro Liter</small></p>
          <div data-inquiry-slot data-item-id="${esc(p.id)}" data-item-name="${esc(p.name)}"></div>
        </div>
      </div>
    </article>
  </li>`;
}
