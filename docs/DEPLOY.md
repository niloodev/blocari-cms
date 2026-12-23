# Deploy

| Env | How it runs |
|---|---|
| dev | `./run-dev.sh`: Mongo in Docker, Next on the host |
| prod | `docker compose --profile standalone up -d --build` |

The `api` profile exists but has no backend to talk to (decision #9).

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `TYPE` | `standalone` | storage mode: `standalone` or `api` |
| `ENV` | `development` | informative |
| `NEXT_PORT` | `3000` | port published by Docker and used in dev |
| `NEXT_BIND` | `127.0.0.1` | address where Docker publishes the site; keep it behind a proxy: exposed directly, callers forge `X-Forwarded-For` and escape the login limit |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | absolute URLs; with `https://` the session cookie is `Secure`; read at build time |
| `IMAGE_HOSTS` | empty | external hosts the image optimizer may fetch, exact names, comma separated; read at build time |
| `ADMIN_USER`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET` | none | admin access; generate with `npm run create-admin`; without them nobody logs in |
| `MONGO_URL` | none | full connection string; wins over the variables below |
| `MONGO_HOST`, `MONGO_PORT`, `MONGO_DB` | see `.env.example` | connection parts |
| `MONGO_INITDB_ROOT_USERNAME`, `MONGO_INITDB_ROOT_PASSWORD` | none | database credentials |
| `API_URL` | none | reserved for `api` mode, not read yet |

## Docker

- One multi-stage `Dockerfile`: `patches/` is copied before `npm ci`, the build runs in its own stage and the runtime uses the `node` user with Next's standalone output.
- The database listens on `127.0.0.1` only and is pinned to `mongo:8.2`. Before changing the major version, test it with a copy of `data/db`.
- The ISR cache lives in the container and is rebuilt on demand after a deploy.
- Put a TLS proxy in front, on the same machine. It must **overwrite** `X-Forwarded-For` with the client's address (login limit), limit the body to 15 MB and set HSTS.

## Backup and restore

- Backup: `./dump_create.sh` writes `db/dump.gz` (ignored by git).
- Restore: `./dump_restore.sh [file]`. First content: `./dump_restore.sh db/seed.gz`.
- Restoring adds what is missing and keeps documents that already exist: to go back to a backup, restore into an empty database.
- Addresses already visited, including the ones that answered 404, stay in the ISR cache. After a restore, clear it: `docker compose --profile standalone up -d --force-recreate --no-deps web` (a restart is not enough).
