# Spec: Hofbrennerei Leisteneck website relaunch

Status: confirmed in project interview on 2026-12-13. Open points are listed at the end and must not be filled in by assumption.

## Goal

Replace the hobby website (built on the "Tea House" template by HTML Codex) with a serious, informative website for a small farm distillery. Visitors learn what is offered, collect products into an inquiry list and send it as an e-mail inquiry. Payment and handover happen in person at the farm.

## Operator (for legal notice)

- Wolfgang Hartshauser, Leisteneck 1a, 84178 Kröning
- E-mail: info@hofbrennerei-leisteneck.de
- Distillery started by Wolfgang in 2016. There is little history beyond that.
- The developer (Martin) is a friend, not the operator.

## Users

- Private customers from the region who want to buy spirits or gifts and pick them up at the farm.
- Typical situations: a gift (birthday, Christmas, a farewell), restocking a favourite, a personalised bottle for an occasion.

## Scope

In scope:
- Landing page with an introduction, values (regional fruit, handcraft, natural taste) and a call to action
- Product overview (spirits, liqueurs, "Geiste") with type, ABV, bottle size 0.33 l, price and price per litre
- Offers: personalised bottles (own label) and gift sets
- Glossary: Edelbrand, Geist, Likör, Schnaps, Spirituose (content from the old site, corrected spelling)
- About page (short: Wolfgang, since 2016, own and nearby meadow orchards)
- Inquiry list ("Anfragekorb") plus inquiry form with contact details → e-mail to info@
- Legal pages: Impressum, Datenschutzerklärung
- Seasonal offer area (e.g. Christmas posters from `img/tempOffer`) that can be switched off outside the season

Out of scope:
- Testimonials (removed; they were a joke)
- Shipping, online payment, customer accounts
- Lohnbrennen, tastings, tours, farm shop opening hours
- Maps embeds (no Google Maps or similar), social media
- Languages other than German

## Business rules

- Pickup only. The inquiry is non-binding; purchase, payment and age check happen at pickup. Intention: no distance contract, so no withdrawal notice. (Inferred, not legal advice.)
- Prices are gross end prices. Every price shows the price per litre (PAngV). 15 € / 0.33 l = 45.45 €/l.
- Spirits are sold only to adults: the inquiry form requires an "I am at least 18" confirmation; the ID check is done at pickup.
- The product list is not current and will be maintained by the operator side.

## Constraints

- No running costs (only the existing Strato domain package).
- Hosting: GitHub Pages (static), domain at Strato via CNAME.
- Content (products, prices, seasonal offers) must be maintainable by a person without programming skills.
- The current "Update im Gange" page stays live on `main` until the new site is approved. All new work happens on branch `redesign`.
- Design is free to change, including a redesigned logo.

## Decisions

- Design direction "Etikett-Laden": calm, legible shop; product cards framed like the bottle label; blackletter only in the wordmark. Contract in `.impeccable/surfaces/index-html.md`, chosen sketch `docs/design/sketch-etikett-laden.html`.
- Inquiry is sent through the form service Formhook (EU hosting, DPA), see `docs/decisions/0004-inquiry-via-formhook.md`. Replaces the `mailto:` approach of ADR 0002.
- Products and offers come from a Google Sheet, see `docs/decisions/0003-content-from-google-sheet.md`.
- Logo: blackletter wordmark set as type for launch; a logo redesign is a separate task after launch.

## Success criteria

1. All pages exist and are linked: home, products, offers, about, inquiry, Impressum, Datenschutz.
2. An inquiry sent from the site arrives at info@hofbrennerei-leisteneck.de with contact details and the selected items.
3. The site works and reads well on a phone (375 px) and on desktop.
4. Legal texts are present (to be checked by the operator or a professional before go-live).
5. Design direction approved by Martin before the build starts.

## Open points

- VAT status: Is Wolfgang a small business (§ 19 UStG), a flat-rate farmer (§ 24 UStG), or does he charge regular VAT? Decides whether "inkl. MwSt." may be shown. Until clarified: "Endpreis, ab Hof".
- VAT ID: unknown.
- Phone number for the legal notice (the Christmas poster shows a WhatsApp number; confirm whether it may be published).
- Product list: taken from the poster "Unsere Spezialitäten" (Dec 2026), not from the old `products.js`. Unverified: price 15 € for every variety, 25 % vol for all liqueurs, availability. Photos missing for Himbeere, Rote Johannisbeere, Schwarze Johannisbeere (Likör).
- Engraved cask: the poster says "mit dem Brand aus deinem Obst oder als Fass einzeln". The site says only Wappen/Logo/Widmung, because Lohnbrennen is out of scope. Confirm wording.
- Glossary corrected against the old site: Edelbrand min. 37.5 % vol (old: 38 %), Spirituose redefined (old text was wrong), Schnaps described as an unprotected term. Confirm with Wolfgang.
- Distilling steps on the about page: the expanded texts contain inferred details (fermenting "for several weeks", column with several stages, cutting heads and tails, resting and diluting before bottling). Confirm with Wolfgang.
- Form of address: the site uses "Sie" (the old contact page did; the posters use "du"). Confirm.
- Better photos (farm, orchard, distilling) may be supplied later.
