# 0002: Inquiries are sent through the visitor's mail program

Date: 2026-12-13 · Status: superseded by 0004 (form service Formhook)

## Context
Visitors collect products into an inquiry list and send it to info@hofbrennerei-leisteneck.de. Constraints: no running costs, GDPR-compliant, pickup only, no payment. The old site used formsubmit.co, a US service without a data processing agreement.

## Decision
The inquiry form builds a `mailto:` link with subject and body (items, quantities, prices, name, phone, pickup wish, message) and opens the visitor's mail program. A "copy text" button is the fallback for computers without a mail program.

Options rejected for now: free form services (US processors, changing free limits); Cloudflare Worker plus Brevo (best experience, but accounts and an API key to maintain).

## Consequences
- No third party processes inquiry data; the privacy policy stays short.
- The visitor keeps a copy in their sent folder, which replaces a confirmation mail.
- Visitors without a configured mail program need the copy fallback.
- Upgrading to the Worker option later only replaces the send step of the inquiry module.
