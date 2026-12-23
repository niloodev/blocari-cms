# Roadmap

A stage closes when checks and build are green, reviewers approve the diff, docs match and the change is committed. Items only a person can judge go to `docs/VALIDATE.md`.

## Stages

| # | Delivery | Acceptance criterion | Status |
|---|---|---|---|
| 0 | Green baseline and CI | `npm run check` green on a clean clone | ✅ |
| 1 | Agent docs and harness | core under 30 KB, five concept docs loading by path | ✅ |
| 2 | Dependencies and infrastructure | no applicable advisory open; both compose profiles valid | ✅ |
| 3 | Admin authentication | every server action refuses a request without a session | ✅ |
| 4 | Input validation and data layer | parsed data is what is stored; lists carry no content or bytes | ✅ |
| 5 | Editor fixes | uploading or publishing never discards a draft | ✅ |
| 6 | Public page performance | no editor code in the public bundle; first-load JS measured | ✅ |
| 7 | Layers, cleanup, accessibility | dependency rule enforced by lint; audits re-run | ✅ |

## History

| Date | Stage | Reviewer verdicts | Follow-ups |
|---|---|---|---|
| 2026-12-22 | audit | security, quality and performance: fix before finishing | stages 2 to 7 |
| 2026-12-22 | 2 to 4 | security and quality: fix before finishing; confirmed findings fixed in stage 5 | accepted points in `docs/SECURITY.md` |
| 2026-12-22 | 5 to 7 | security, quality and performance over the whole repository: fix before finishing; confirmed findings fixed in the same stage | accepted points in `docs/SECURITY.md`, checks in `docs/VALIDATE.md` |
