# Surprise Recurring Cleaning — Microsite

Static HTML microsite for a commercial recurring-cleaning contractor serving Surprise, AZ and the West Valley. No build step, no framework — plain HTML/CSS plus one Vercel serverless function for lead submission.

## Structure

- Every page is `<folder>/index.html` so it serves at a clean trailing-slash URL (e.g. `/services/` → `services/index.html`).
- `styles.css` is shared site-wide and must always be referenced as `/styles.css` (absolute path) regardless of page depth — a relative `styles.css` or `../styles.css` will 404 on any non-root page.
- `js/forms.js` is the shared client-side handler for both lead forms (homepage hero + `/request-a-quote/`). It captures UTM params from the URL into `sessionStorage`, intercepts submit on any `<form data-lead-form>`, and POSTs JSON to `/api/submit-lead`.
- `api/submit-lead.js` is a Vercel serverless function that proxies form submissions to the CRM-QM API (`thequotemasters.com/crm_api`). It holds the Bearer token server-side via `CRM_API_TOKEN` — never expose that token in client-side code.
- `sitemap.xml` must stay in sync with the page set — every `index.html` should have a corresponding `<loc>` entry and vice versa.

## Contact / Quote Forms

- Two forms exist: the homepage hero quote form and the full form on `/request-a-quote/`. Both must use matching field `name` attributes (`name`, `company`, `phone`, `email`, `city`, `zip`, `sqft`, `frequency`, `notes`) since `api/submit-lead.js` maps these directly into the CRM payload.
- Do not point form `action` at Formspree, a `mailto:`, or any third-party form service — submissions go through `/api/submit-lead` only.

## Environment

- `CRM_API_TOKEN` must be set in Vercel Project Settings → Environment Variables (Production + Preview). See `.env.example`. Never commit the real token.

## Known gaps (see HANDSOFF.md for detail)

- The `/resources/*` articles are not linked from nav, homepage, or footer — only reachable via sitemap or direct URL, and `/resources/` itself has no index page.
