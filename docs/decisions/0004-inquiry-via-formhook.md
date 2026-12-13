# 0004: Inquiries are sent through the form service Formhook

Date: 2026-12-13 · Status: accepted (Martin) · Supersedes 0002

## Context
ADR 0002 sent inquiries through the visitor's mail program (`mailto:`). In testing on Martin's Windows PC nothing opened: Windows still pointed `mailto:` at the retired "Mail und Kalender" app although Outlook was installed. Many desktop visitors use webmail only and have the same problem, so inquiries would get lost silently. Constraints stay: no running costs, GDPR, static site without a server.

Options considered:
- Better copy fallback, keep `mailto:`: free, no third party, but visitors without a mail program must copy and paste.
- FormSubmit (used by the old site): free, no account, but no data processing agreement and no named operator found.
- Web3Forms, Formspree: established, but US hosting and no DPA found.
- EU form services (Formward, Fakturus Formular, Formhook): DPA, EU hosting, young providers.

## Decision
The form posts the inquiry as JSON to Formhook (`https://formhook.app/f/<key>`, free plan: 250 submissions per rolling 30 days, soft cap). Formhook stores it on Hetzner servers in Germany and sends a notification mail to the account address. A hidden `_gotcha` field is the spam protection; no CAPTCHA, because the only supported one (Cloudflare Turnstile) adds another processor. If sending fails, list and form stay filled and the visitor gets a "copy text" button and the mail address.

## Consequences
- Visitors no longer need a mail program; the confirmation is shown on the page instead of a sent-folder copy.
- Formhook is a processor: its DPA (https://formhook.app/dpa) applies on account creation. It is operated from Serbia (SCCs) and uses Cloudflare (USA) in transit. The privacy policy names this.
- Browser requests are accepted only from the origins listed in the form's "Allowed origins" setting.
- Formhook does not document a Reply-To header: replies go to the address in the submission, not via "Reply".
- Notifications go to the Formhook account address; it must be info@hofbrennerei-leisteneck.de or forward there.
- Switching providers changes only `FORM_ENDPOINT` and `buildSubmission` in `site/src/modules/inquiry/send.js`.
