---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief: home / product overview

Scope: landing page with product overview and inquiry list. Mode: persuade. Audience and job: see PRODUCT.md.
Build path: code-led. Chosen sketch: docs/design/sketch-etikett-laden.html

## Direction contract

- **THESIS:** A calm, legible shop where every product sits inside its own bottle label: double ruled frame, small caps type line, facts line like the lot line. Refuses both the dark premium-spirits look and the generic white card shop with a stock hero.
- **OWN-WORLD:** Warm paper ground (#fbf8f1), label cream cards (#f3ecdc), iron-gall ink (#2a2118), one label red (#a8382c) only for type labels and the inquiry count. Blackletter only in the wordmark. Alegreya for headings and prices, Atkinson Hyperlegible for everything read. Hairline and double rules instead of shadows.
- **STORY:** The visitor sees at once that this is a small farm distillery that hand-labels its bottles, finds a variety with type, ABV, price and price per litre, adds it to the inquiry, sends name and pickup wish, and gets a reply from Wolfgang.
- **FIRST VIEWPORT:** Header with wordmark left, three nav links, inquiry button with count right. One-sentence promise as headline, one line explaining ask-then-pickup. Category filter chips. First row of four label cards with working "In die Anfrage" buttons, visible above the fold at 1440x900; on 375 px the headline, chips and first card show.
- **FORM:** grounded candidate "Etikett-Laden", list position 1 of the safer lineup; seed:7cdcfa3a9e69acda
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Decided

- Inquiry via mailto (docs/decisions/0002-inquiry-via-mailto.md).
- Content from a Google Sheet (docs/decisions/0003-content-from-google-sheet.md).
- Logo: blackletter wordmark set as type for launch; redesign after launch.
