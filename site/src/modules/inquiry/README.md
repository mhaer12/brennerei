# inquiry

The inquiry list ("Anfrage"): add/quantity controls on cards, the count in the header, and the inquiry page with form and sending.

- Public interface: `mountInquiry()` in `view.js`; pure functions in `inquiry.js` (`addItem`, `setQuantity`, `removeItem`, `countItems`, `resolveLines`, `totalPrice`, `composeMail`); sending in `send.js` (`FORM_ENDPOINT`, `buildSubmission`, `sendInquiry`); storage in `store.js` (`readItems`, `add`, `change`, `remove`, `clear`, event `inquiry:change`).
- Listens to: `catalog:rendered`, `offers:rendered`; fills every `[data-inquiry-slot]`.
- Feature key: `inquiry`. When off, `main.js` does not load this module and CSS hides the slots; markup with `data-feature="inquiry"` is removed.
- Sending: JSON post to Formhook, see `docs/decisions/0004-inquiry-via-formhook.md`. To switch providers, change only `send.js`.
