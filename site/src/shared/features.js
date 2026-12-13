/**
 * The one place that decides which features are switched on.
 * Feature code asks `isEnabled(key)` and never checks dates, plans or prices itself.
 * Keys are stable; see each module's README for the keys it uses.
 */

/** @type {Record<string, boolean>} */
const FEATURES = {
  // Christmas notice on the home and gift pages. Switch off after the season.
  "seasonal-offers": true,
  // Inquiry list with mail composition. Off hides all inquiry controls; pages still work.
  inquiry: true,
};

/**
 * @param {string} key Feature key.
 * @returns {boolean} Whether the feature is on. Unknown keys are off.
 */
export function isEnabled(key) {
  return FEATURES[key] === true;
}
