/**
 * Sends an inquiry to the form service (Formhook), which mails it to the operator.
 * See docs/decisions/0004-inquiry-via-formhook.md for why a form service is used.
 */

/**
 * Formhook endpoint of the inquiry form. Not a secret: it is visible in every browser request.
 * Formhook only accepts browser requests from the origins allowed in the form's settings.
 */
export const FORM_ENDPOINT = "https://formhook.app/f/fh_AcI5YfyxRXS1NGBWQ0AwRyrZD1vUrh3d";

/**
 * Builds the fields that Formhook stores and shows in the notification mail.
 * Field names are German because Wolfgang reads them as labels in his mail.
 * @param {{subject: string, body: string}} mail Composed inquiry (see composeMail).
 * @param {{name: string, email: string, phone?: string, pickup?: string}} customer Form values.
 * @param {string} honeypot Value of the hidden `_gotcha` field; bots fill it, Formhook then drops the submission.
 * @returns {Record<string, string>} JSON-ready submission.
 */
export function buildSubmission(mail, customer, honeypot) {
  return {
    name: customer.name.trim(),
    email: customer.email.trim(),
    telefon: (customer.phone ?? "").trim(),
    abholung: (customer.pickup ?? "").trim(),
    betreff: mail.subject,
    anfrage: mail.body,
    _gotcha: honeypot,
  };
}

/**
 * Posts the submission as JSON. Never throws: the caller only needs to know whether to show
 * the thank-you or the fallback, and a network error is just another failure for the visitor.
 * @param {string} endpoint Formhook URL.
 * @param {Record<string, string>} submission Fields from buildSubmission.
 * @param {typeof fetch} [fetchImpl] Injected in tests; defaults to the browser's fetch.
 * @returns {Promise<boolean>} True when Formhook accepted the submission (HTTP 2xx).
 */
export async function sendInquiry(endpoint, submission, fetchImpl = fetch) {
  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submission),
    });
    return response.ok;
  } catch {
    return false;
  }
}
