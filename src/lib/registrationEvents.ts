// How far people get in the masterclass sign-up form, sent to Google Analytics. The CRM reads these events
// back by name, so the names are a contract with it: don't rename one without changing the CRM too.
// The tag sends its last events as the page closes, sometimes twice: count people, not events.
// Only names are ever sent, never what the person typed. None is a key event or an Ads conversion.

const GA4_ID = 'G-KZ2WRL8TF0'; // loaded by the GTM container in Base.astro

// The CRM's refusal codes, plus `network` when the request itself failed. Anything else is `other`.
const CODES = ['missing_fields', 'invalid_email', 'undeliverable_email', 'rate_limited', 'not_found', 'network'];

// The queue gtag reads: an event sent before the tag has loaded waits there. It must be the `arguments`
// object itself, not an array, or the tag ignores it. `send_to` keeps it out of Google Ads.
function gtag(..._args: unknown[]): void {
  const w = window as unknown as { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push(arguments);
}

// Local work stays out of the real numbers: `npm run dev` only logs the name.
const send = (name: string) => {
  if (import.meta.env.DEV) console.info('[dev] Not sent to Google:', name);
  else gtag('event', name, { send_to: GA4_ID });
};

// Sent by the confirmation page, once per sign-up: that page stays open, so the event isn't lost the way
// one sent while the form's page is closing can be.
export const registrationDone = () => send('registration_done');

// Watches one form's visible fields and returns what the submit handler reports.
export function measureRegistration(form: HTMLFormElement) {
  const sent = new Set<string>();
  const once = (name: string) => {
    if (sent.has(name)) return;
    sent.add(name);
    send(name);
  };
  const fields = [...form.querySelectorAll<HTMLInputElement>('input:not([type="hidden"]):not(.hp)')];
  const started = () => once('registration_started');
  const reached = (field: HTMLInputElement) => {
    if (field.value.trim()) once(`registration_field_${field.name}`);
  };

  fields.forEach((field) => {
    field.addEventListener('input', started);
    // `change` too: some browsers' autofill fires only that.
    field.addEventListener('change', () => { started(); reached(field); });
    field.addEventListener('blur', () => reached(field));
  });

  return {
    submitted: () => {
      // Enter sends the form without leaving the last field.
      started();
      fields.forEach(reached);
      once('registration_submitted');
    },
    error: (code?: string) => send(`registration_error_${code && CODES.includes(code) ? code : 'other'}`),
  };
}
