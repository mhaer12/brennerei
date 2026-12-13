/**
 * Entry point for every page. Removes markup of switched-off features, then mounts the modules.
 * Each module checks for its own markup and does nothing on pages without it.
 */

import { isEnabled } from "./shared/features.js";
import { mountCatalog } from "./modules/catalog/view.js";
import { mountOffers } from "./modules/offers/view.js";

// Markup that belongs to a feature carries data-feature="<key>" and disappears when the feature is off.
for (const el of document.querySelectorAll("[data-feature]")) {
  if (!isEnabled(el.dataset.feature)) el.remove();
}

const tasks = [mountCatalog(), mountOffers()];

if (isEnabled("inquiry")) {
  // Loaded on demand so the site keeps working if the inquiry module is removed entirely.
  tasks.push(import("./modules/inquiry/view.js").then((m) => m.mountInquiry()));
} else {
  // Without the inquiry feature the cards keep their prices; CSS hides the add controls,
  // including those rendered later by the catalog and offers modules.
  document.documentElement.dataset.noInquiry = "";
  // The inquiry page has no purpose without the feature; send visitors of old links home.
  if (document.querySelector("[data-inquiry-page]")) location.replace("./");
}

await Promise.allSettled(tasks);
