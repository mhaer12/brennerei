# 0001: Static site without a build tool

Date: 2026-12-13 · Status: proposed (needs Martin's approval in task 1)

## Context
The site is hosted on GitHub Pages at no cost. It has about seven pages, a product list and an inquiry list. The old site was based on a commercial template (HTML Codex "Tea House") with Bootstrap, jQuery plugins and a licence that requires a footer credit.

## Decision
Plain HTML, one CSS file with design tokens, and small native ES modules. No framework, no bundler, no Bootstrap. Fonts are self-hosted (no Google Fonts requests from visitors). The shared header and footer are duplicated per page; there are few pages and the duplication is easy to check.

## Consequences
- Nothing to install to run the site; any static server works.
- A change to the header must be made in every page (mitigated by a check in task 8).
- If the page count grows a lot, a static site generator (e.g. Eleventy) becomes worth its dependency.
