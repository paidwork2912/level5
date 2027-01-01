# Bajirao Patil Nagari Sahakari Pat-Sanstha Website

## Run locally

1. Install dependencies and create a local environment file:

```sh
npm install
cp .env.example .env
npm run admin:hash
npm run admin:totp-secret
```

Paste the bcrypt output from `admin:hash` into `ADMIN_PASSWORD_HASH` in `.env`. Use a unique password with at least 14 characters. Add the secret and provisioning URI from `admin:totp-secret` to an authenticator app, then store the secret in `ADMIN_TOTP_SECRET`. Set `ADMIN_USERNAME`, a cryptographically random `JWT_SECRET` of at least 32 characters, and `MONGODB_URI` to a local MongoDB URL or MongoDB Atlas connection string. Then seed the initial data and start both servers:

```sh
npm run db:seed
npm run dev
```

The API uses Mongoose and MongoDB; no SQL database or migration step is required. Seeding creates the initial eight deposit schemes, five loan products, and admin email record.

Admin sign-in requires a username, password, and authenticator-app TOTP code. State-changing requests are checked against `FRONTEND_ORIGINS`; admin APIs also retain server-side JWT authorization. Set `FRONTEND_ORIGINS` to the exact deployed website origin. Before production, set `NODE_ENV=production`, `PUBLIC_SITE_ORIGIN` to the canonical HTTPS origin, and `TRUST_PROXY=true` only when one trusted reverse proxy is directly in front of Express. Production startup fails without the HTTPS origin and TOTP secret. See [`docs/production-security.md`](docs/production-security.md) for deployment, backup, logging, WAF, and recovery controls.

The admin deposit editor has separate English and Marathi tabs and requires every field in both languages before saving. The home page shows only the three schemes marked with the star in **Deposit schemes**; the seed script selects three sample schemes on first setup and preserves later admin selections.

Create a production build with:

```sh
npm run build
```

The generated site is written to `dist/`. It is intentionally excluded from
Git; GitHub should contain the source files and build it when needed.

## Google Maps

If you configure a Google Maps key, copy `.env.example` to `.env.local` and set
`VITE_GOOGLE_MAPS_API_KEY` there. Restrict the key to the required API and
website origins. Local environment files are excluded from Git.

## Architecture

The app uses React Router for URLs and feature folders for page code. Shared
shell components live in `src/components`; feature-specific data and UI live
under `src/features/<feature>`. `src/config/env.js` is the only place that
reads public Vite settings. Use `src/services/api/client.js` for future HTTP
requests so headers, response parsing, and API errors stay consistent.

React Context currently owns app-wide language state. Keep short-lived view
state (filters, open panels, calculator inputs) inside the feature that uses
it; promote state to a provider only when multiple routes need to share it.
See [`docs/architecture.md`](docs/architecture.md) for implementation
conventions.

## Backend data

Express serves the public catalog and enquiry endpoints and protects admin APIs with a 30-minute HttpOnly JWT cookie after password and TOTP verification. MongoDB collections are managed by Mongoose models in `server/db.js`. JSON audit events are written to stdout for collection by the hosting log service.
# bajiraopatil-patsantha
# level2
# LEVEL3
# LEVEL4
