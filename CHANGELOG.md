# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- CI, unified `npm run check` and documentation for development with agents.

- **Admin login.** Set `ADMIN_USER`, `ADMIN_PASSWORD_HASH` and `AUTH_SECRET` (`npm run create-admin`) or the admin stays closed.
- Security headers and `IMAGE_HOSTS`.

### Changed

- **External images are no longer optimized unless their host is in `IMAGE_HOSTS`.**
- Next 15.5.31, sharp 0.35 and Mongoose 8.24.
- One Dockerfile that builds the app once instead of on every start; MongoDB pinned to 8.2 and bound to localhost.
- Fonts are served from the repository; the build no longer needs Google Fonts.

- The initial database content moved from `db/dump.gz` to `db/seed.gz`; `dump_restore.sh` accepts a file.
- Uploads accept JPEG, PNG, WebP, AVIF and GIF up to 10 MB; the file's content is checked. SVG is refused.
- `/admin` and `/api` are no longer accepted as page routes.
- The `api` mode fails with a clear message instead of returning sample data.

### Fixed

- Replacing an image in the gallery shows up on the site within a minute.
- The sitemap reports the real date of each page.
- Lists of pages and images no longer load page contents and image files.
- The `api` compose profile starts again.
- A failed backup no longer destroys the previous one.
