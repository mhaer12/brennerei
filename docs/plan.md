# Plan: website relaunch

All work happens on branch `redesign`. `main` keeps the "Update im Gange" page live until task 10.
Each task is 30–90 minutes, runs in its own session and ends with its verification step, a review and a local commit.

Modules (one folder each under `site/src/modules/`, see `docs/architecture.md`):
- `catalog`: product list, filters, price per litre
- `inquiry`: inquiry list, form, mail composition
- `offers`: personalised bottles, gift sets, seasonal block (feature key `seasonal-offers`)
- shared kernel `src/shared/`: tokens, header, footer, data loading

Status 2026-12-13: tasks 1–7 done in one session on `site/` (Martin asked to implement the whole design). Tasks 8–10 need approval.

| # | Task | Verification |
|---|------|--------------|
| 1 | Scaffold: folder structure, `tokens.css`, self-hosted fonts (Alegreya, Alegreya SC, Atkinson Hyperlegible, UnifrakturMaguntia; all OFL), header with wordmark, footer with legal links, empty pages. Write `docs/architecture.md` and `README.md`. Confirm ADR 0001. | Every page opens from a local static server; header and footer are identical; no request leaves the domain (checked in browser dev tools). |
| 2 | Catalog logic, test-first: product schema, price per litre (`15 € / 0.33 l → 45,45 €/l`), German number formatting, filtering by type, availability. | `node --test` passes (built-in test runner, no dependency). |
| 3 | Catalog UI: label cards as in the chosen sketch, filter chips, sold-out state, responsive grid 1/2/4 columns. Home page first viewport as in the sketch. | Screenshots at 375 and 1440 px match the sketch's arrangement; keyboard can reach every button. |
| 4 | Inquiry logic, test-first: add/remove/change quantity, persistence in `localStorage`, total, mail subject and body composition, `mailto:` length limit with fallback. | `node --test` passes, including a test for a long inquiry. |
| 5 | Inquiry UI: inquiry panel, count in header, form (name, e-mail, phone optional, pickup wish, message, "at least 18" and privacy checkboxes), send button opens the mail program, "copy text" fallback, empty state. | Manual run on phone width: adding three products and sending opens a correct mail draft. |
| 6 | Offers and about: personalised bottles, gift sets, seasonal block behind feature key `seasonal-offers`, about page, glossary (Edelbrand, Geist, Likör, Schnaps, Spirituose). | Switching `seasonal-offers` off removes the block without errors. |
| 7 | Legal pages: Impressum and Datenschutzerklärung as drafts marked "zur Prüfung", age notice, price notice ("Endpreise ab Hof"). | All facts in the legal notice are taken from `docs/spec.md`; open points are visibly marked. |
| 8 | Google Sheet pipeline: sheet layout, GitHub Actions step that fetches the CSV, validates it and writes `data/products.json`; manual and daily trigger. Needs approval (CI change). | A test run with a sample sheet produces valid JSON; an invalid row fails the workflow. |
| 9 | Finish: Playwright smoke test for the main flow (needs approval: new dependency), accessibility and performance audit, impeccable finish review, `DESIGN.md`. | Smoke test green; audit has no critical findings. |
| 10 | Cutover: move `site/` to the root, replacing the "Update im Gange" page and its `css/` and `img/`; set `<base href="/">` in the root `404.html`; point the redirect stubs (`about.html`, `contact.html`, `product.html`, `store.html`, `home.html`, `thankYou.html`) at the new root paths. Old pages, scripts and template files were already removed on 2026-12-13. Needs approval (deletes files, goes live). | Live site at hofbrennerei-leisteneck.de shows the new home page; old URLs redirect or show the 404 page. |

Open before go-live (from `docs/spec.md`): VAT wording, phone number for the legal notice, current product list and photos, legal review.
