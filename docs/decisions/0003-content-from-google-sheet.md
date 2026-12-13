# 0003: Products and offers are maintained in a Google Sheet

Date: 2026-12-13 · Status: accepted (Martin)

## Context
Products, prices and seasonal offers must be editable by people without programming skills, without running costs.

## Decision
A Google Sheet (published as CSV) is the source of truth for products and offers. A GitHub Actions workflow fetches it at deploy time, validates it, and writes `data/products.json`, which the site reads. Visitors never contact Google. Publishing happens with a button in GitHub ("Run workflow") and on a daily schedule.

## Consequences
- Editors only touch a spreadsheet.
- Invalid rows (missing price, wrong ABV) fail the workflow and keep the last good version online.
- Changes the deploy workflow (CI change, done in its own task).
- Product photos still need a place: either an image URL column pointing at files in the repository or an upload step (decided in that task).
