# inquiry

The inquiry list ("Anfrage"): add/quantity controls on cards, the count in the header, and the inquiry page with form and mail composition.

- Public interface: `mountInquiry()` in `view.js`; pure functions in `inquiry.js` (`addItem`, `setQuantity`, `removeItem`, `countItems`, `resolveLines`, `totalPrice`, `composeMail`, `buildMailto`); storage in `store.js` (`readItems`, `add`, `change`, `remove`, `clear`, event `inquiry:change`).
- Listens to: `catalog:rendered`, `offers:rendered`; fills every `[data-inquiry-slot]`.
- Feature key: `inquiry`. When off, `main.js` does not load this module and CSS hides the slots; markup with `data-feature="inquiry"` is removed.
- Sending: `mailto:` link, see `docs/decisions/0002-inquiry-via-mailto.md`. To switch to a server-side sender later, replace only the submit handler in `view.js`.
