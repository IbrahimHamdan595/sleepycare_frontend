# SleepyCare frontend

Next.js 16 shop and admin dashboard. It runs on Cloudflare Workers through
[OpenNext](https://opennext.js.org/cloudflare); the API is the
`sleepycare-backend-node` repository (on Render).

## Run locally

```bash
cp .env.example .env    # then fill in the values
npm install
npm run dev             # http://localhost:3000
```

`npm test` runs the unit tests, `npm run lint` the linter.
`npm run preview` builds for Workers and serves it locally in the Workers
runtime on http://localhost:8787 (runtime settings come from `.dev.vars`).

## Deploy to Cloudflare Workers

Once per machine: `npx wrangler login`.

Once per Worker, set the secrets and settings (Wrangler asks for each value):

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put INTERNAL_API_SECRET   # same value as the backend's
npx wrangler secret put RESEND_FROM_EMAIL     # e.g. SleepyCare <orders@your-domain>
npx wrangler secret put CONTACT_TO_EMAIL      # optional; defaults to the shop's address
```

Then build and deploy. The API address is built into the pages, so pass it:

```bash
NEXT_PUBLIC_API_URL=https://sleepycare-backend.onrender.com npm run deploy
```

Set the backend's `FRONTEND_URL` to the address Wrangler prints
(`https://sleepycare-frontend.<your-subdomain>.workers.dev`, or your domain).
