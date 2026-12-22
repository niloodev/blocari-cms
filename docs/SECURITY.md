# Security

## Controls

| Area | Control | Where |
|---|---|---|
| Admin access | single user, scrypt hash and secret from env; closed when not configured | `src/core/services/auth/auth.ts` |
| Session | signed cookie, `HttpOnly`, `SameSite=Lax`, path `/admin`, 12 h, `Secure` on HTTPS sites; changing the password or secret ends every session | `src/core/services/auth/session.ts` |
| Login | failures limited per client and in total, input size capped | `loginLimiter.ts`, `controllers/auth` |
| Authorization | `isAdmin()` in every server action and admin page; a test walks through every controller export | `src/core/controllers/controllers.test.ts` |
| Input | Zod with limits in every action; only known fields are stored; search text is escaped | `src/core/models/**/*.schemas.ts` |
| Uploads | type checked by the file's bytes, 10 MB, no SVG; served with `nosniff` and a sandbox CSP | `images.schemas.ts`, `api/images/[id]/route.ts` |
| Image optimizer | external hosts from an allowlist, HTTPS only, no SVG | `next.config.ts` |
| Headers | `nosniff`, `frame-ancestors`, `object-src 'none'`, referrer and permissions policies | `next.config.ts` |
| Containers | non-root runtime, `.env` and `.git` out of the image, database on localhost | `Dockerfile`, `.dockerignore`, `docker-compose.yml` |
| Secrets and backups | `.env` and dumps never committed | `.gitignore` |

## Known points (accepted)

| Point | Why accepted | Revisit when |
|---|---|---|
| `mongodb` 6 driver advisory on SRV records | only affects `mongodb+srv://` in `MONGO_URL`; the fix needs Mongoose 9 | using Atlas or upgrading Mongoose |
| `zod` 3 advisory on size-constrained collections | no schema constrains a collection by size | upgrading to Zod 4 or adding one |
| Login limit in memory | one process; resets on restart | running more than one instance |
| The app uses the Mongo root user | existing volumes were created that way; the database is not reachable from outside | multi-tenant hosting |
| No `script-src` in the CSP | Next injects inline scripts; needs nonces, which disable ISR | the public site gets forms or third-party code |

## Checklist for changes

1. New server action: `isAdmin()` in the first line, then schema validation; add it to `docs/API.md`.
2. New admin page: `if (!(await isAdmin())) redirect('/admin/login')`. The admin layout forces dynamic rendering; keep it.
3. New input: schema with limits. TypeScript types do not exist at runtime: an `id` can arrive as an object.
4. Persist the parsed data, never the original object.
5. Content served from our origin (`/api/*`): content type from an allowlist, `nosniff`.
6. New env var: `.env.example`, `docs/DEPLOY.md`, and `docker-compose.yml`. Never prefix a secret with `NEXT_PUBLIC_`.
7. `src/adapters` is bundled into the browser: no secrets there.
8. Dependencies changed: `npm audit --omit=dev`.
