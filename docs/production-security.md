# Production security operations

The server enforces several application controls, but a few protections require the production hosting and database providers. Complete this checklist before public launch.

## Required application configuration

Keep production values in the hosting provider's secret manager, not in Git or a client-side `VITE_` setting.

- Set `NODE_ENV=production`.
- Set `PUBLIC_SITE_ORIGIN` to the exact canonical HTTPS origin, without a path or trailing slash, such as `https://www.example.org`.
- Set `FRONTEND_ORIGINS` to the exact browser origin or origins that should call the API.
- Set `TRUST_PROXY=true` only when one trusted reverse proxy sits directly in front of Express and sanitizes forwarded headers. Adjust the trust configuration if the real proxy chain differs.
- Set `MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, and `ADMIN_TOTP_SECRET` through protected server environment settings.
- Use a unique administrator password of at least 14 characters. Generate a bcrypt hash with `npm run admin:hash`.
- Generate the authenticator secret with `npm run admin:totp-secret`. Add its provisioning URI to an authenticator app, store the secret in `ADMIN_TOTP_SECRET`, and keep a protected recovery copy. Never commit or share it.
- Generate `JWT_SECRET` from a cryptographically secure random source and use at least 32 random bytes. Do not reuse it between environments.

Production startup intentionally fails when the public HTTPS origin or TOTP secret is missing. The login requires both the password and a six-digit authenticator code.

## HTTPS, HSTS, and edge protection

- Configure the CDN or reverse proxy to serve HTTPS only and redirect HTTP to HTTPS. Express also redirects when its trusted proxy reports an insecure request.
- The production Express response enables one-year HSTS. Do not add `includeSubDomains` or preload until every subdomain is confirmed HTTPS-only.
- Put a maintained WAF/CDN in front of the app. Enable DDoS protection, bot/rate controls, and request-size limits there. Keep the origin inaccessible directly where the provider supports origin locking.
- Restrict inbound server ports to the edge proxy and required administration paths. Do not expose MongoDB to the public internet.

## MongoDB, data, and recovery

- Use a dedicated least-privilege MongoDB user for this app, TLS connections, and a provider IP/network allowlist. Do not use an Atlas project owner or database root credential as the application user.
- Enable encrypted automated backups with restricted access and a documented retention period.
- Run periodic restore drills into an isolated environment. Verify restored enquiries, catalog data, and uploaded notice files; a database-only restore does not restore local `server/uploads` files.
- Choose and document an enquiry retention period with the data owner before launch. Delete expired enquiry records and associated exports/backups according to that policy. The application does not guess a retention period or delete records automatically.
- Restrict production database and backup access to named operators, require MFA on provider accounts, and review access periodically.

## Logging and response

- The app writes newline-delimited JSON audit events to stdout for admin login success/failure, admin mutations, rejected request origins, enquiry creation, and server errors. It does not log passwords, TOTP codes, request bodies, enquiry contents, or email/phone fields.
- Route stdout/stderr to a centralized log service with restricted access, encryption, retention, and alerting. Alert on repeated login failures, origin rejections, elevated 5xx rates, and unusual enquiry volume.
- Keep request IDs when forwarding errors to operators. Do not expose internal logs in public error responses.
- Define an incident process for revoking/rotating admin credentials, TOTP secrets, JWT secrets, database credentials, and Maps API keys.

## Ongoing scanning

The GitHub `Security checks` workflow runs `npm audit` and CodeQL on pushes, pull requests, and weekly. Dependabot proposes weekly npm and GitHub Actions updates. Enable GitHub security alerts and protect the default branch so security workflow failures are reviewed before merge.

Run `npm run security:audit` locally before release. Review dependency updates and changelogs, then deploy the lockfile produced by the reviewed change.

## Maps key

The Google Maps browser key is public by design. Restrict it in Google Cloud by website referrer and the minimum required Maps API. Set billing alerts and rotate the key if it is exposed outside the intended website.
