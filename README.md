<h1 align="center">
  <br>
     <img src="./src/app/icon.svg" alt="Blocari CMS" width="20%">
  <br>
    Blocari CMS
  <br>
</h1>

<h4 align="center">An open-source, block-based CMS for visually building and editing pages, built with <a href="https://nextjs.org/" target="_blank">Next</a> and the <a href="https://puckeditor.com/" target="_blank">Puck</a> visual editor.</h4>

<p align="center">
  <a href="#about">About</a> •
  <a href="#setup">Setup</a> •
  <a href="#production">Production</a> •
  <a href="#backup--restore">Backup & Restore</a> •
  <a href="#tools">Tools</a> •
  <a href="#author">Author</a>
</p>

## About

- A drag-and-drop, block-based editor (powered by Puck) to compose and manage page content visually.
- Self-hosted with a single admin account and MongoDB (`TYPE=standalone`).
- Experimental: `TYPE=api` starts without a database, for a future external API. It has no backend yet, so reading and saving fail with a clear message.
- Images are uploaded straight from the editor and persisted, with a built-in gallery.
- Structured following the Atomic Design methodology.
- Unit tested with Vitest.

## Setup

You need Node 20.9 or above (24 is what Docker and CI use), Docker and Docker Compose.

```bash
npm install
cp .env.example .env     # then set MONGO_INITDB_ROOT_PASSWORD
npm run create-admin     # prints the three lines for the admin access: paste them in .env
./run-dev.sh             # starts MongoDB and the dev server
./dump_restore.sh db/seed.gz   # optional: a first Home page
```

The site is at `http://localhost:3000` and the editor at `/admin`. Without the admin variables nobody can log in.

Every variable is explained in [`.env.example`](./.env.example) and [`docs/DEPLOY.md`](./docs/DEPLOY.md). External images are only optimized when their host is listed in `IMAGE_HOSTS`.

Before sending a change, run `npm run check` (lint, format, types and tests). The project documentation, also used by coding agents, starts at [`AGENTS.md`](./AGENTS.md).

## Production

```bash
docker compose --profile standalone up -d --build
```

Set `NEXT_PUBLIC_SITE_URL` to the public `https://` address before building. The site listens on `127.0.0.1`: put a proxy with TLS in front of it, as described in [`docs/DEPLOY.md`](./docs/DEPLOY.md).

## Backup & Restore

> Backup and restore only work while the MongoDB service is running (`TYPE=standalone`). Credentials are read automatically from `.env`, and dump files are saved/read from the `./db/` folder. Make sure the scripts are executable: `chmod +x dump_*.sh`.

```bash
# Create a database dump
./dump_create.sh

# Restore an existing dump
./dump_restore.sh
```

Dumps are ignored by git: they hold your content.

## Tools

This application uses the following open-source packages:

##### Core ones.

- [Next](https://nextjs.org/) (Framework)
- [TypeScript](https://www.typescriptlang.org/) (Strongly typed programming language that builds on JavaScript)
- [Puck](https://puckeditor.com/) (Visual, block-based editor)

##### Stylization.

- [Styled Components](https://styled-components.com/) (CSS in JS / TS styling)
- [HeroUI](https://www.heroui.com/) (React UI component library)

##### Data & Forms

- [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) (Database and ODM)
- [React Hook Form](https://react-hook-form.com/) (Form state management)
- [Zod](https://zod.dev/) (Schema validation)

##### Testing

- [Vitest](https://vitest.dev/) (Blazing fast unit test framework)

##### Code formatter, and other environment development tools.

- [ESLint](https://eslint.org/) (Javascript [linter](https://sourcelevel.io/blog/what-is-a-linter-and-why-your-team-should-use-it))
- [Prettier](https://prettier.io/) (Opinionated code formatter)
- [Husky](https://www.npmjs.com/package/husky) (Runs all the checks before each commit)
- [Docker](https://www.docker.com/) (Database and production image)

## Author

**made by niloodev | Ezequiel Nilo**

Distributed under the **MIT** license. See [`LICENSE`](./LICENSE) for more details.

**ANY TIPS OR FEEDBACK IS HIGHLY APPRECIATED! 🐸**

---
