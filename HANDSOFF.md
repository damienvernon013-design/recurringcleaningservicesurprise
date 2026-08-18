# Handoff Notes — Surprise Recurring Cleaning Microsite

Status: **READY TO LAUNCH**

## What was done this session

1. **Removed stray junk directory** — a literal folder named `{about,contact,...}` existed at the project root (an unexpanded shell brace pattern, empty, not part of the site). Deleted with user confirmation.
2. **Fixed a site-wide broken stylesheet reference** — every page except the homepage referenced `styles.css` with a relative path, which 404s on any non-root page (e.g. `/services/` would look for `/services/styles.css`). All 43 pages now reference `/styles.css` (absolute path), confirmed correct at every folder depth (1, 2, and 3 levels).
3. **Removed dead `/privacy/` links** — all 43 pages linked to a `/privacy/` page that doesn't exist in the repo. Per user decision, the links were removed from the footer rather than creating a placeholder policy page.
4. **Built the contact/quote form API integration**:
   - `api/submit-lead.js` — Vercel serverless function that receives form POSTs and forwards them to the CRM-QM API (`https://thequotemasters.com/crm_api/api.php?action=push_lead`) using the documented request shape (customer object, industry code, notes, UTM source). The Bearer token is read from `process.env.CRM_API_TOKEN` and never appears in any committed file.
   - `js/forms.js` — shared client-side handler. Intercepts submit on any `<form data-lead-form>`, posts JSON to `/api/submit-lead`, shows an inline success/error message, and re-enables the submit button afterward.
   - Both forms (`index.html` hero form and `request-a-quote/index.html`) were switched from their placeholders (a GET-to-self and a Formspree placeholder URL respectively) to `data-lead-form action="/api/submit-lead" method="POST"`.
   - Normalized field names between the two forms (homepage form's `freq` renamed to `frequency`) so both map identically in the API handler.
5. **UTM tracking** — `js/forms.js` captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` from the landing URL's query string into `sessionStorage` on every page load, and attaches `utm_source` to the lead payload on submit (matches the CRM API's `utm_source` field). Persists across page navigation within the session even if the visitor lands on an interior page and later submits the form elsewhere.
6. **Security / secrets** — added `.env.example` (empty placeholder for `CRM_API_TOKEN`) and `.gitignore` (excludes `.env*`, `.vercel`, `node_modules`). Verified no API token or other credential is hardcoded anywhere in the committed source — confirmed via full-repo grep before commit.
7. **vercel.json** — added baseline security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`). No build step is configured or needed; this is a static site plus one serverless function, which Vercel detects automatically.

## Required manual step before the contact form works in production

**Set `CRM_API_TOKEN` in Vercel → Project Settings → Environment Variables** (Production and Preview), using the Bearer token from the CRM-QM API documentation. Without this, `/api/submit-lead` will return a 500 (it fails closed rather than submitting without auth).

## Verification performed

- Sitemap (`sitemap.xml`) cross-checked against the actual file tree: all 43 URLs match exactly, no missing or extra entries.
- Grepped for common placeholder markers (`TODO`, `lorem ipsum`, `example.com`, `555-0100`, Formspree) — only the Formspree URL was found, and it's now fixed.
- Confirmed no internal `<a href>` uses a relative path that could break at different folder depths — all internal links are root-anchored (`/services/...`).
- Confirmed no images exist anywhere in the repo — the site is intentionally text/CSS-only, so there's nothing broken there, just noting it's not an oversight.
- This session did **not** test the CRM API live (per instruction — no CRM testing), and did not run through Vercel CLI (per instruction — repo is already connected to Vercel for deploys).

## Known gaps / things the user may want to address next

- **`/resources/*` articles are orphaned.** Five pages exist under `/resources/` (cancellation-and-pause, contract-terms-to-check, frequency-selection, one-off-vs-recurring, recurring-cleaning-cost) and they link to each other, but nothing in the main nav, homepage, or footer links to them — they're only reachable via the sitemap or a direct URL. There's also no `/resources/` index page, so navigating to `/resources/` directly 404s. Left as-is since linking them into navigation is a content/IA decision, not a bug fix.
- **No `og:image`** on any page (no image assets exist in the repo at all). Purely optional for social share previews — not a blocker.
- **FAQ page content is static**, not pulled from the CRM's `GetFaq` endpoint. This was a deliberate simplification (the FAQ endpoint wasn't required for launch scope), but flagging in case the user wants it wired up later.
