# Autogalerie Jülich – Website

Next.js (App Router, Cache Components) + TypeScript + Tailwind CSS v4. Built for Vercel.

## Start locally

```bash
npm install
cp .env.example .env.local   # fill in what you have; everything is optional for a first look
npm run dev                  # http://localhost:3000
```

Without credentials the site still runs: it shows 14 sample cars, hides the Google reviews,
and the forms answer "gerade nicht verfügbar".

## Environment variables

All keys are server-only (never prefix them with `NEXT_PUBLIC_`). See `.env.example`.

| Variable | Used for |
| --- | --- |
| `SITE_URL` | Canonical URLs, sitemap, car links sent to Carvio |
| `MOBILE_DE_SELLER_ID`, `MOBILE_DE_USERNAME`, `MOBILE_DE_PASSWORD` | mobile.de Seller API (dealer API user). Without them: sample cars |
| `CARVIO_URL`, `CARVIO_API_KEY` | Anfrage / Kontakt and Ankauf submissions |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Ankauf photo uploads (folder `website/ankauf/`) |
| `GOOGLE_PLACES_API_KEY`, `GOOGLE_PLACE_ID` | Live Google reviews on the Startseite ("Places API (New)") |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Shared rate limit for forms (recommended on Vercel) |
| `CRON_SECRET` | Protects `/api/revalidate` (used by Vercel Cron) |

## How data flows

- **Cars:** `src/lib/cars/mobilede.ts` loads all ads from the Seller API and turns them into one `Car` format.
  `getStock()` in `src/lib/cars/index.ts` caches that for 15 minutes (`use cache`, tag `stock`).
  If mobile.de fails, the last good copy keeps being served. Filtering, sorting and pagination on `/fahrzeuge`
  run in the browser on the cached list, so the page stays static and fast.
  Photos are loaded straight from mobile.de's CDN (`images.unoptimized`), sized with `?rule=mo-640.jpg` etc.
- **Forms:** browser → `/api/anfrage` or `/api/ankauf` → Carvio. Checks: honeypot field, minimum fill time (3 s),
  zod validation, 5 submissions per IP per 10 minutes, origin check. Bots get a fake success.
- **Ankauf photos:** browser asks `/api/ankauf/upload` for a signed upload, then uploads each photo directly to
  Cloudinary (max 8, jpg/png/webp/heic, 10 MB, scaled to 2000 px by Cloudinary). Only Cloudinary links from our own
  folder are forwarded to Carvio; HEIC links are switched to `.jpg`.
- **Reviews:** `src/lib/reviews.ts`, cached 12 hours, author photos not loaded (privacy).
- **Map:** Google Maps iframe only after consent or a click. Consent is stored in localStorage.

## Things to check before going live

- mobile.de: the Seller API field names are mapped defensively; check one real response and adjust
  `normalizeAd()` if needed (consumption/CO₂ fields especially).
- Impressum and Datenschutz texts: have them reviewed (eRecht24 or a lawyer). Remove the Upstash paragraph if not used.
- Logo: `src/components/Logo.tsx` and `src/app/icon.svg` are placeholders.
- Business data (address, phone, hours): `src/lib/site.ts`.

## Deploy on Vercel

1. Push this folder to a GitHub repo and import it in Vercel.
2. Add the environment variables (Production + Preview).
3. `vercel.json` pins functions to Frankfurt (`fra1`) and adds a daily cron that refreshes the stock.
   The 15-minute cache works on every plan; on Pro you can change the cron to e.g. `*/15 * * * *`.
