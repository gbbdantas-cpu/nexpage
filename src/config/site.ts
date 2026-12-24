/**
 * Contact settings. Both are optional, set at build time (see .env.example and README) and public in the finished site.
 * - VITE_FORM_ENDPOINT: a URL that accepts a JSON POST, such as https://formspree.io/f/your-form-id. The form sends directly to it.
 * - VITE_CONTACT_EMAIL: the public address. Shown on the page, and used by the form when there is no endpoint.
 */
export const site = {
  name: 'NexPage',
  email: (import.meta.env.VITE_CONTACT_EMAIL ?? '').trim(),
  endpoint: (import.meta.env.VITE_FORM_ENDPOINT ?? '').trim(),
}

/** What the form can do with the current settings. */
export const formMode: 'send' | 'mail' | 'none' = site.endpoint ? 'send' : site.email ? 'mail' : 'none'
