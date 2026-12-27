# L9 Website (Cloudflare Workers + D1, free, no credit card)

Everything is in ONE folder with no sub-folders.

## Deploy (about 10 minutes, no coding)
1. Create a free GitHub account, then a New repository.
2. Click "uploading an existing file" and drag in ALL the files from this folder (21 files). Commit.
3. Create a free Cloudflare account (no card needed). Workers & Pages > Create > Import a repository > choose your repo > Deploy.
   Cloudflare reads `wrangler.jsonc` and creates the free D1 database and tables automatically.
4. Open `https://YOUR-SITE.workers.dev/admin` straight away and create your Admin ID, designated email and password.
5. Add content in the admin panel (Businesses, Projects, Partners, People, Insights, Locations, Settings).

## Password reset emails (free)
Sign up at resend.com, create an API key, then in Cloudflare: your Worker > Settings > Variables and Secrets > add secret `RESEND_API_KEY`.
Without your own domain, Resend only delivers to the email you registered with, so use that as your designated email.

## Files
- `worker.js` the server and database code. `wrangler.jsonc` the Cloudflare settings. Do not edit.
- `index.html`, `about.html`, `healthcare*.html`, `faq.html`, `privacy.html`, `cookies.html`, `terms.html` the pages.
- `admin.html` the admin panel. `app.css`, `app.js`, `i18n.js` design, motion and languages.
- `logo.png`, `favicon.png`, `og.png` (link-share image), `eddie.jpg`, `joseph.jpg` images.
