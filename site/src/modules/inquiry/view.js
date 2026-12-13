/**
 * Inquiry UI: add/quantity controls in every `data-inquiry-slot`, the count in the header,
 * and the inquiry page (`data-inquiry-page`) with list, form and sending.
 */

import { loadCatalog } from "../../shared/data.js";
import { formatEuro } from "../../shared/format.js";
import { esc } from "../../shared/html.js";
import { composeMail, countItems, pruneItems, resolveLines, totalPrice } from "./inquiry.js";
import { FORM_ENDPOINT, buildSubmission, sendInquiry } from "./send.js";
import { CHANGE_EVENT, add, change, clear, readItems, remove, replace } from "./store.js";

const RECIPIENT = "info@hofbrennerei-leisteneck.de";

/**
 * Mounts header count, slot controls and, on the inquiry page, the full page.
 * @returns {Promise<void>} Resolves when mounted.
 */
export async function mountInquiry() {
  updateCount(readItems(), false);
  renderSlots();
  document.addEventListener("catalog:rendered", renderSlots);
  document.addEventListener("offers:rendered", renderSlots);
  document.addEventListener("click", onSlotClick);
  window.addEventListener(CHANGE_EVENT, (event) => {
    updateCount(event.detail.items, Boolean(event.detail.added));
    renderSlots();
  });
  const page = document.querySelector("[data-inquiry-page]");
  if (page) await mountPage(page);
}

/* ---------- Slots on product and offer cards ---------- */

/**
 * Fills every slot with an add button or a quantity stepper, matching the stored list.
 * Slots whose quantity did not change are left alone, so focus inside them survives.
 * Side effect: rewrites the innerHTML of changed slots.
 */
function renderSlots() {
  const items = readItems();
  for (const slot of document.querySelectorAll("[data-inquiry-slot]")) {
    const id = slot.dataset.itemId;
    const name = esc(slot.dataset.itemName);
    const quantity = items.find((i) => i.id === id)?.quantity ?? 0;
    if (slot.dataset.quantity === String(quantity)) continue;
    slot.dataset.quantity = String(quantity);
    slot.innerHTML =
      quantity === 0
        ? `<button type="button" class="btn" data-action="add">In die Anfrage<span class="visually-hidden">: ${name}</span></button>`
        : `<div class="stepper" role="group" aria-label="Menge ${name} in der Anfrage">
             <button type="button" data-action="dec" aria-label="Eine Flasche ${name} weniger">−</button>
             <output>${quantity}</output>
             <button type="button" data-action="inc" aria-label="Eine Flasche ${name} mehr">+</button>
           </div>
           <a class="in-inquiry" href="anfrage.html">In der Anfrage</a>`;
  }
}

/**
 * Handles clicks on slot buttons and keeps keyboard focus on the matching control,
 * because the button that was pressed is replaced by the re-render.
 * @param {MouseEvent} event Click anywhere in the document.
 */
function onSlotClick(event) {
  const button = event.target.closest("[data-inquiry-slot] [data-action]");
  if (!button) return;
  const slot = button.closest("[data-inquiry-slot]");
  const id = slot.dataset.itemId;
  const name = slot.dataset.itemName;
  const current = readItems().find((i) => i.id === id)?.quantity ?? 0;
  const action = button.dataset.action;
  if (action === "add") add(id);
  if (action === "inc") change(id, current + 1);
  if (action === "dec") change(id, current - 1);

  const next = readItems().find((i) => i.id === id)?.quantity ?? 0;
  announce(next === 0 ? `${name} aus der Anfrage entfernt.` : `${name}: ${next} in der Anfrage.`);
  const focusTarget = next === 0 ? "add" : action === "dec" ? "dec" : "inc";
  slot.querySelector(`[data-action="${focusTarget}"]`)?.focus();
}

/**
 * Updates the inquiry count in the header and its accessible label.
 * @param {Array} items Current items.
 * @param {boolean} bump Whether to play the count animation (only when something was added).
 */
function updateCount(items, bump) {
  const count = countItems(items);
  for (const el of document.querySelectorAll("[data-inquiry-count]")) {
    el.textContent = String(count);
    el.toggleAttribute("data-empty", count === 0);
    el.closest("a")?.setAttribute("aria-label", `Anfrage, ${count} Artikel`);
    if (bump) {
      el.classList.remove("bump");
      void el.offsetWidth; // restart the animation on repeated adds
      el.classList.add("bump");
    }
  }
}

/**
 * Puts a short message into the polite live region so screen readers hear what changed.
 * @param {string} text Message to read.
 */
function announce(text) {
  const live = document.querySelector("[data-inquiry-live]");
  if (live) live.textContent = text;
}

/* ---------- Inquiry page ---------- */

/**
 * Wires up the inquiry page: list with quantity controls, text preview, validation and sending.
 * @param {HTMLElement} page Root of the inquiry page.
 * @returns {Promise<void>} Resolves after the first render.
 */
async function mountPage(page) {
  const linesEl = page.querySelector("[data-inquiry-lines]");
  const form = page.querySelector("#inquiry-form");
  const status = page.querySelector("[data-inquiry-status]");
  const preview = page.querySelector("[data-inquiry-preview]");

  let catalog;
  try {
    catalog = await loadCatalog();
    // Varieties removed from the sheet must not linger as invisible items.
    replace(pruneItems(readItems(), catalog));
  } catch {
    // Without the catalog the stored items cannot be shown; say so instead of pretending the list is empty.
    linesEl.innerHTML = `<p class="catalog-error">Ihre Auswahl kann gerade nicht angezeigt werden. Bitte laden Sie die Seite neu oder schreiben Sie uns direkt an <a href="mailto:${RECIPIENT}">${RECIPIENT}</a>.</p>`;
    form.querySelector("[type=submit]").disabled = true;
    return;
  }

  /** @returns {{subject: string, body: string}} Mail built from the current list and form values. */
  const currentMail = () => composeMail(resolveLines(readItems(), catalog), readCustomer(form));

  /** Re-renders list, total and mail preview from the stored list. */
  const renderList = () => {
    const lines = resolveLines(readItems(), catalog);
    if (lines.length === 0) {
      linesEl.innerHTML = `<div class="inquiry-empty">
          <p>Ihre Anfrage ist noch leer. Sie können Sorten auswählen oder uns einfach eine Nachricht schreiben.</p>
          <a class="btn btn-quiet" href="./#sorten">Zu den Sorten</a>
        </div>`;
    } else {
      const total = totalPrice(lines);
      const hasOnRequest = lines.some((l) => l.unitPrice === null);
      linesEl.innerHTML = `
        <ul class="inquiry-list">${lines.map(lineHtml).join("")}</ul>
        ${total > 0 ? `<p class="inquiry-total"><span>Summe der Flaschen</span><span>${formatEuro(total)}</span></p>` : ""}
        <p class="inquiry-note">Endpreise ab Hof. Bezahlt wird bei der Abholung.${hasOnRequest ? " Angebote mit Gestaltung kalkulieren wir nach Ihrer Anfrage." : ""}</p>
        <p class="clear-wrap"><button type="button" class="remove" data-action="clear">Ganze Anfrage leeren</button></p>`;
    }
    preview.textContent = mailText(currentMail());
  };

  linesEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "clear") {
      if (!confirm("Alle Artikel aus der Anfrage entfernen?")) return;
      clear();
      announce("Die Anfrage ist leer.");
      linesEl.querySelector("a, button")?.focus();
      return;
    }
    const line = button.closest("[data-id]");
    const id = line.dataset.id;
    const name = line.querySelector(".name").textContent;
    const nextLineId = line.nextElementSibling?.dataset.id ?? line.previousElementSibling?.dataset.id;
    const current = readItems().find((i) => i.id === id)?.quantity ?? 0;
    if (action === "inc") change(id, current + 1);
    if (action === "dec") change(id, current - 1);
    if (action === "remove") remove(id);

    const quantity = readItems().find((i) => i.id === id)?.quantity ?? 0;
    announce(quantity === 0 ? `${name} aus der Anfrage entfernt.` : `${name}: ${quantity} in der Anfrage.`);
    // Keep focus where the visitor was: the same control, else the neighbouring line, else the list start.
    const same = linesEl.querySelector(`[data-id="${CSS.escape(id)}"] [data-action="${action}"]`);
    const neighbour = nextLineId && linesEl.querySelector(`[data-id="${CSS.escape(nextLineId)}"] [data-action="remove"]`);
    (same ?? neighbour ?? linesEl.querySelector("a, button"))?.focus();
  });

  window.addEventListener(CHANGE_EVENT, renderList);
  form.addEventListener("input", () => { preview.textContent = mailText(currentMail()); });

  const submit = form.querySelector("[type=submit]");
  const copyButton = page.querySelector("[data-action='copy']");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return; // a second click while sending must not send twice
    if (!validate(form, resolveLines(readItems(), catalog).length > 0)) return;
    submit.disabled = true;
    submit.textContent = "Wird gesendet …";
    const submission = buildSubmission(currentMail(), readCustomer(form), form.elements._gotcha.value);
    const ok = await sendInquiry(FORM_ENDPOINT, submission);
    submit.disabled = false;
    submit.textContent = "Anfrage senden";
    status.hidden = false;
    if (ok) {
      form.reset();
      clear();
      copyButton.hidden = true;
      status.innerHTML = `<p><strong>Danke, Ihre Anfrage ist bei uns angekommen.</strong> Wir antworten Ihnen per E-Mail und stimmen die Abholung mit Ihnen ab.</p>`;
    } else {
      // Keep list and form filled, so the visitor can retry or copy the text without losing anything.
      copyButton.hidden = false;
      status.innerHTML = `<p><strong>Ihre Anfrage konnte gerade nicht gesendet werden.</strong> Bitte versuchen Sie es in ein paar Minuten noch einmal. Oder kopieren Sie den Text und senden ihn per E-Mail an <a href="mailto:${RECIPIENT}">${RECIPIENT}</a>.</p>`;
    }
    status.focus();
  });

  copyButton.addEventListener("click", async () => {
    const text = mailText(currentMail());
    const note = page.querySelector("[data-copy-note]");
    try {
      await navigator.clipboard.writeText(text);
      note.textContent = `Text kopiert. Bitte in eine E-Mail an ${RECIPIENT} einfügen.`;
    } catch {
      page.querySelector(".mail-preview").open = true;
      note.textContent = "Kopieren war nicht möglich. Bitte markieren Sie den Text in der Vorschau und kopieren Sie ihn selbst.";
    }
  });

  renderList();
}

/**
 * Markup of one line on the inquiry page.
 * @param {import("./inquiry.js").InquiryLine} line Resolved line.
 * @returns {string} List item markup.
 */
function lineHtml(line) {
  const name = esc(line.name);
  return `<li class="inquiry-line" data-id="${esc(line.id)}">
    <div><p class="name">${name}</p>${line.detail ? `<p class="detail">${esc(line.detail)} · je ${formatEuro(line.unitPrice)}</p>` : `<p class="detail">Preis auf Anfrage</p>`}</div>
    <p class="line-total">${line.lineTotal === null ? "" : formatEuro(line.lineTotal)}</p>
    <div class="controls">
      <div class="stepper" role="group" aria-label="Menge ${name}">
        <button type="button" data-action="dec" aria-label="Eine weniger: ${name}">−</button>
        <output>${line.quantity}</output>
        <button type="button" data-action="inc" aria-label="Eine mehr: ${name}">+</button>
      </div>
      <button type="button" class="remove" data-action="remove">Entfernen<span class="visually-hidden">: ${name}</span></button>
    </div>
  </li>`;
}

/**
 * Reads the form fields used in the mail.
 * @param {HTMLFormElement} form Inquiry form.
 * @returns {{name: string, email: string, phone: string, pickup: string, message: string}} Trimmed values.
 */
function readCustomer(form) {
  const v = (name) => (form.elements[name]?.value ?? "").trim();
  return { name: v("name"), email: v("email"), phone: v("phone"), pickup: v("pickup"), message: v("message") };
}

/**
 * Plain text of the inquiry including recipient and subject, for the preview and the copy fallback.
 * @param {{subject: string, body: string}} mail Composed mail.
 * @returns {string} Text to show or copy.
 */
function mailText({ subject, body }) {
  return `An: ${RECIPIENT}\nBetreff: ${subject}\n\n${body}`;
}

/**
 * Validates the form, shows errors next to fields and in a summary, and moves focus to the summary.
 * @param {HTMLFormElement} form Inquiry form.
 * @param {boolean} hasItems Whether the list has items; without items a message is required.
 * @returns {boolean} True when the form can be sent.
 */
function validate(form, hasItems) {
  const errors = [];
  const check = (name, ok, text) => {
    const field = form.elements[name];
    const errorEl = form.querySelector(`#${name}-error`);
    field.setAttribute("aria-invalid", String(!ok));
    errorEl.textContent = ok ? "" : text;
    if (!ok) errors.push({ name, text });
  };
  const email = form.elements.email;
  check("name", form.elements.name.value.trim() !== "", "Bitte geben Sie Ihren Namen an.");
  check("email", email.value.trim() !== "" && email.checkValidity(), "Bitte geben Sie eine gültige E-Mail-Adresse an, zum Beispiel name@beispiel.de.");
  check("message", hasItems || form.elements.message.value.trim() !== "", "Bitte wählen Sie Sorten aus oder schreiben Sie uns eine Nachricht.");
  check("age", form.elements.age.checked, "Spirituosen geben wir nur an Personen ab 18 Jahren ab. Bitte bestätigen Sie Ihr Alter.");
  check("privacy", form.elements.privacy.checked, "Bitte bestätigen Sie, dass Sie die Datenschutzhinweise gelesen haben.");

  const summary = form.querySelector("[data-error-summary]");
  if (errors.length === 0) {
    summary.hidden = true;
    return true;
  }
  summary.hidden = false;
  summary.innerHTML = `<p><strong>Bitte prüfen Sie ${errors.length === 1 ? "eine Angabe" : `${errors.length} Angaben`}:</strong></p>
    <ul>${errors.map((e) => `<li><a href="#${e.name}">${esc(e.text)}</a></li>`).join("")}</ul>`;
  summary.focus();
  return false;
}
