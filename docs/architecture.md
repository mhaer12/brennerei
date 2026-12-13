# Architecture

A static site: HTML pages, one stylesheet set, native ES modules, two JSON data files. No build step (see `docs/decisions/0001-static-site-without-build-tool.md`).

## Layout

```
site/
  *.html                      pages (header and footer repeated in each)
  data/products.json          products  ─┐ generated from the Google Sheet (task 8)
  data/offers.json            offers, seasonal notice ─┘
  assets/css/                 fonts.css, tokens.css (design tokens), site.css
  assets/fonts/               self-hosted WOFF2 (OFL)
  assets/img/                 product and workshop photos
  src/main.js                 entry point on every page
  src/shared/                 shared kernel: data loading, features, formatting, product types, escaping
  src/modules/catalog/        product list and filters
  src/modules/inquiry/        inquiry list, inquiry page, mail composition
  src/modules/offers/         gift offers and seasonal notice
tests/                        node --test for the pure logic
```

## Modules and boundaries

```mermaid
flowchart LR
  main[main.js] --> features[shared/features.js]
  main --> catalog[catalog]
  main --> offers[offers]
  main -. dynamic import if 'inquiry' on .-> inquiry[inquiry]
  catalog --> shared[shared kernel]
  offers --> shared
  inquiry --> shared
  catalog -- "renders empty data-inquiry-slot" --> DOM[(page DOM)]
  offers -- "renders empty data-inquiry-slot" --> DOM
  inquiry -- "fills slots, listens to catalog:rendered / offers:rendered" --> DOM
```

- Modules never import each other. Catalog and offers mark where an inquiry control belongs (`data-inquiry-slot` with `data-item-id` and `data-item-name`) and fire `catalog:rendered` / `offers:rendered`. The inquiry module fills those slots. Without the inquiry module the slots stay empty.
- Feature switches live only in `src/shared/features.js`. Markup that belongs to a feature carries `data-feature="<key>"` and is removed by `main.js` when the feature is off.
- Shared kernel (`src/shared/`): `data.js` (loads both JSON files once), `features.js`, `format.js` (German number formats), `product-types.js` (type keys and labels, part of the data contract), `html.js` (escaping).

## Data flow of an inquiry

1. A visitor clicks "In die Anfrage" on a card. `inquiry/store.js` updates the list in `localStorage` and fires `inquiry:change`.
2. The header count, the card steppers and, on `anfrage.html`, the list re-render from the stored list.
3. On submit, `inquiry/inquiry.js` resolves the list against the catalog and composes subject and body. `inquiry/send.js` posts them with the contact fields as JSON to Formhook.
4. Formhook stores the inquiry (Hetzner, Germany) and mails a notification to the account address (see `docs/decisions/0004-inquiry-via-formhook.md`). On success the list is cleared; on failure list and form stay, and the page offers "copy text" plus the mail address.

## Data contract

`products.json`: `{ products: [{ id, name, type: "edelbrand"|"geist"|"likoer", abv, volumeLitres, priceEuro, image|null, available }] }`. Invalid records are skipped on the page (`validateProduct`), and the sheet import will reject them.

`offers.json`: `{ offers: [{ id, name, summary, image|null }], season: { title, text } }`. Offers have no price ("Preis auf Anfrage").

## Design

Direction "Etikett-Laden": product cards framed like the bottle label. Tokens in `site/assets/css/tokens.css`; direction contract in `.impeccable/surfaces/index-html.md`; chosen sketch `docs/design/sketch-etikett-laden.html`.
