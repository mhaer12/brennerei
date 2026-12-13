/**
 * Renders gift offers (`data-offers`) and the seasonal notice (`data-season`).
 * The seasonal notice is shown only when the feature `seasonal-offers` is on.
 */

import { loadCatalog } from "../../shared/data.js";
import { isEnabled } from "../../shared/features.js";
import { esc } from "../../shared/html.js";

/**
 * Mounts offers and season notice. Safe to call on pages without them.
 * @returns {Promise<void>} Resolves when rendered.
 */
export async function mountOffers() {
  const list = document.querySelector("[data-offers]");
  const seasonEls = document.querySelectorAll("[data-season]");
  if (!list && seasonEls.length === 0) return;

  let data;
  try {
    data = await loadCatalog();
  } catch {
    if (list) list.outerHTML = `<p class="catalog-error">Die Angebote konnten gerade nicht geladen werden. Schreiben Sie uns gern direkt an <a href="mailto:info@hofbrennerei-leisteneck.de">info@hofbrennerei-leisteneck.de</a>.</p>`;
    return;
  }

  for (const el of seasonEls) {
    if (isEnabled("seasonal-offers") && data.season) {
      el.innerHTML = `<h2>${esc(data.season.title)}</h2><p>${esc(data.season.text)}</p>`;
      el.hidden = false;
    } else {
      el.remove();
    }
  }

  if (list) {
    list.innerHTML = data.offers
      .map(
        (o) => `<li><article class="offer">
          <h3>${esc(o.name)}</h3>
          <p>${esc(o.summary)}</p>
          <div class="buy">
            <p class="price">Preis auf Anfrage</p>
            <div data-inquiry-slot data-item-id="${esc(o.id)}" data-item-name="${esc(o.name)}"></div>
          </div>
        </article></li>`,
      )
      .join("");
    document.dispatchEvent(new CustomEvent("offers:rendered"));
  }
}
