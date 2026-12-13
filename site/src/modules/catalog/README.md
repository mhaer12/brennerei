# catalog

Product list with type filters on the home page.

- Public interface: `mountCatalog()` in `view.js` (renders into `[data-catalog]`); pure functions in `catalog.js` (`pricePerLitre`, `filterByType`, `countByType`, `validateProduct`).
- Emits: `catalog:rendered` on `document` after each render.
- Leaves an empty `[data-inquiry-slot]` per card for the inquiry module.
- Feature keys: none of its own.
- Filter state is in the URL (`?sorte=likoer`), so filtered lists can be linked.
