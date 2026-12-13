# offers

Gift offers (personalised bottle, engraved cask, gift packaging) and the seasonal notice.

- Public interface: `mountOffers()` in `view.js`; renders into `[data-offers]` and `[data-season]`.
- Emits: `offers:rendered` on `document`.
- Leaves an empty `[data-inquiry-slot]` per offer for the inquiry module.
- Feature key: `seasonal-offers` (the seasonal notice on the home and gift pages).
