# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- CI, unified `npm run check` and documentation for development with agents.

- **Admin login.** Set `ADMIN_USER`, `ADMIN_PASSWORD_HASH` and `AUTH_SECRET` (`npm run create-admin`) or the admin stays closed.
- Security headers and `IMAGE_HOSTS`.
- A warning before leaving a page with unpublished changes.

### Changed

- Decorative animations end within 5 seconds and the Hero highlight has enough contrast.
- A 404 page in Portuguese.
- **External images are no longer optimized unless their host is in `IMAGE_HOSTS`.**
- Next 15.5.31, sharp 0.35 and Mongoose 8.24.
- One Dockerfile that builds the app once instead of on every start; MongoDB pinned to 8.2 and bound to localhost.
- Fonts are served from the repository; the build no longer needs Google Fonts.

- **Docker publishes the site on `127.0.0.1`: a proxy in front of it is required, see `docs/DEPLOY.md` (`NEXT_BIND` changes the address).**
- Node 24 in Docker and CI; Node 22 is the minimum.
- The public page loads 139 KB of JavaScript instead of 595 KB, and its texts are visible before it runs.
- Animations respect `prefers-reduced-motion`; the primary button is darker, for contrast.
- The initial database content moved from `db/dump.gz` to `db/seed.gz`; `dump_restore.sh` accepts a file.
- Uploads accept JPEG, PNG, WebP, AVIF and GIF up to 10 MB; the file's content is checked. SVG is refused.
- `/admin` and `/api` are no longer accepted as page routes.
- The `api` mode fails with a clear message instead of returning sample data.

### Removed

- The unfinished Typography menu, unused assets and the `swr` dependency.

### Fixed

- Returning visitors see a published change at once, not on the second visit.
- Coming back to a page no longer brings old nested blocks, which publishing would have saved over the new ones. Delete `.next/cache` after updating, or an existing checkout keeps the old Puck code.
- A slow save no longer changes the page or image opened in the meantime.
- Database passwords with special characters work in the separate `MONGO_*` variables; an unknown `TYPE` stops the server with a clear error.
- Keyboard focus is visible, and the editor's inputs and buttons have accessible names and states.
- Buttons can be dropped into an empty Hero, and its glow is centered.
- The canonical address and the absolute Open Graph image reach the page.
- Uploading an image or publishing no longer discards the draft, and undo no longer brings back another page.
- Editing an image keeps its alternative text and title.
- Field validators, `color` labels and non-text `select` values reach the custom fields.
- Images picked from the gallery are previewed instead of being treated as dynamic fields.
- Pages that no longer pass validation can be deleted.
- Replacing an image in the gallery shows up on the site within a minute.
- The sitemap reports the real date of each page.
- Lists of pages and images no longer load page contents and image files.
- The `api` compose profile starts again.
- A failed backup no longer destroys the previous one.
