# Hofbrennerei Leisteneck – Website

Static website of Hofbrennerei Leisteneck (Kröning): product overview, gift offers, inquiry list sent by e-mail, legal pages.

The new site lives in `site/`. The repository root still holds the old site and the temporary "Update im Gange" page, which stay live on `main` until the cutover (task 10 in `docs/plan.md`).

## Run locally

No installation needed. Any static file server works:

```sh
python -m http.server 8765 --directory site
```

Then open http://127.0.0.1:8765/. Opening the HTML files directly from disk does not work, because the pages load `data/*.json` with `fetch`.

## Test

Business logic (prices, inquiry list, mail text) is covered by Node's built-in test runner. Node 22 or newer:

```sh
npm test
```

## Edit content

- Products: `site/data/products.json`; gift offers and the seasonal notice: `site/data/offers.json`. These files will be generated from a Google Sheet (see `docs/decisions/0003-content-from-google-sheet.md`, task 8).
- Product photos: `site/assets/img/sorten/<id>.jpg` (portrait 3:4). Without a photo, the card shows a typeset label instead.
- Switch features on or off in `site/src/shared/features.js` (e.g. `seasonal-offers` after Christmas).

## Deploy

GitHub Pages via `.github/workflows/static.yml`, domain from `CNAME`. Today the workflow publishes the repository root of `main`. At cutover it will publish `site/` instead.

## Documentation

- `docs/spec.md`: requirements, decisions, open points
- `docs/architecture.md`: modules and data flow
- `docs/plan.md`: tasks
- `docs/decisions/`: decision records
- `site/src/modules/*/README.md`: one per feature module
