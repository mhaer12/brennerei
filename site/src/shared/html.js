/**
 * Escapes text for use inside HTML templates. Sheet data is edited by people,
 * so every value goes through here before it reaches innerHTML.
 * @param {unknown} value Any value; null and undefined become "".
 * @returns {string} Escaped text.
 */
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
