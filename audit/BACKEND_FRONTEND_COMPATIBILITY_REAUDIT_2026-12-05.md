# Backend–Frontend Compatibility Re-Audit

**Prepared:** 5 December 2026 (Asia/Dhaka)  
**Scope:** Current local checkout at `F:\totthobox-fontend` compared with GitHub repository [`mariamsara77/totthobox`](https://github.com/mariamsara77/totthobox), branch `main`.  
**Purpose:** A new technical snapshot following the earlier audit. This report is not legal advice and does not determine liability, ownership, breach, or damages.

## Snapshot and verification record

| Item | Current observation |
|---|---|
| Backend `main` commit reviewed | [`e0fde2c869a06edfd75deaa9b3447bf5925bcf9c`](https://github.com/mariamsara77/totthobox/commit/e0fde2c869a06edfd75deaa9b3447bf5925bcf9c) |
| Backend commit timestamp | 2026-12-05 09:30:34 UTC (15:30:34 Asia/Dhaka) |
| Local frontend branch / HEAD | `main` / `6d4acae88c64578edda573bd88a25c08a0b049bd` |
| Local frontend HEAD timestamp | 2026-11-28 02:51:11 Asia/Dhaka |
| Local frontend remote | `https://github.com/mariamsara77/totthobox-fontend.git` |
| Local tracked diff | 169 files; 3,431 additions and 5,363 deletions, excluding line-ending-only differences |
| Deleted tracked files | 13 |
| Untracked files | 68 |
| Validation | `npx tsc --noEmit` passed; `npm run lint` passed |

No secret from `.env.local` was read or copied. This is a source and route-contract review, not a production penetration test or a test against live user data.

## Change since the previous snapshot

The prior backend snapshot was commit `1047993…`. Current backend `main` is now one commit ahead. The new commit adds an AI-content-detection subsystem, including its controller, API route file, provider, job, and database migration.

**Result:** the earlier AI-checker route mismatch is now resolved in backend source. Frontend calls in [`lib/ai-check.ts`](../lib/ai-check.ts) match these current backend routes in [`routes/ai_api.php`](https://github.com/mariamsara77/totthobox/blob/e0fde2c869a06edfd75deaa9b3447bf5925bcf9c/routes/ai_api.php):

* `GET /api/v1/ai-check/info`
* `POST /api/v1/ai-check`
* `GET /api/v1/creator/ai-risk`
* `GET /api/v1/creator/ai-risk/{type}/{id}`
* `POST /api/v1/creator/ai-risk/{type}/{id}/rescan`

The current [`AiCheckController`](https://github.com/mariamsara77/totthobox/blob/e0fde2c869a06edfd75deaa9b3447bf5925bcf9c/app/Http/Controllers/Api/AiCheckController.php) also returns the fields expected by the frontend: score, verdict, risk, risk label, language, word count, layer results, tips, and disclaimer.

## Confirmed remaining incompatibilities

### R-01 — Web-push subscription is still sent to the wrong backend route and false success is returned

**Severity:** High.

The local frontend handler [`app/api/push/subscribe/route.ts`](../app/api/push/subscribe/route.ts) sends:

```
POST https://admin.totthobox.com/api/push/subscribe
```

It does not forward an authenticated user session/token and it does not inspect the backend response. It then returns `success: true` to the browser regardless of the backend HTTP result.

The current backend implements the subscription endpoint as [`POST /push-subscribe` in `routes/web.php`](https://github.com/mariamsara77/totthobox/blob/e0fde2c869a06edfd75deaa9b3447bf5925bcf9c/routes/web.php), protected by Laravel `auth` middleware. [`routes/api.php`](https://github.com/mariamsara77/totthobox/blob/e0fde2c869a06edfd75deaa9b3447bf5925bcf9c/routes/api.php) has no `/api/push/subscribe` endpoint.

**Expected effect:** the attempted backend save will fail, but the user can still see “Push subscription registered.” Notification subscriptions may therefore not be stored or deliverable.

### R-02 — Local frontend News UI has been deleted while backend News APIs remain active

**Severity:** Medium; intent is unknown.

The current local working copy deletes these frontend route files:

* `app/(main)/news/page.tsx`
* `app/(main)/news/headlines/page.tsx`
* `app/(main)/news/headlines/[slug]/page.tsx`
* `app/(main)/news/headlines/story/[slug]/page.tsx`
* related loading files and `components/news/NewsHeadlines.tsx`

The backend still provides `GET /api/news`, `GET /api/news/sources`, and `GET /api/news/{slug}` in [`routes/api.php`](https://github.com/mariamsara77/totthobox/blob/e0fde2c869a06edfd75deaa9b3447bf5925bcf9c/routes/api.php).

**Expected effect if deployed:** the backend can serve News data while the corresponding frontend paths can return 404. This confirms a source-tree divergence; it does not establish whether the deletion was authorized or intentional.

## Release and deployment risks

### R-03 — The local frontend is not a reproducible release snapshot

**Severity:** High for evidence and release control.

The frontend repository remains on a 28 November commit while the backend is on a 5 December commit, and the local checkout has a large uncommitted change set. Because the local changes are neither committed nor packaged as a versioned release, a third party cannot recreate this exact frontend state from Git history alone.

This is not proof of misconduct. It is, however, a material auditability risk: further edits, cleanup, commits, or resets can alter the observed evidence.

### R-04 — The new AI backend feature has an unverified deployment prerequisite

**Severity:** Medium deployment risk; not a confirmed frontend mismatch.

The current backend commit adds the `ai_content_reports` database migration and AI-detection provider. The new API routes require that migration to have run and the configured queue worker to process scans. [`config/ai_detection.php`](https://github.com/mariamsara77/totthobox/blob/e0fde2c869a06edfd75deaa9b3447bf5925bcf9c/config/ai_detection.php) also enables several behaviours by default.

The repository source proves that the feature is implemented. It does **not** prove that the deployed backend has run the migration, restarted the application, or is running the required queue worker. Those deployment facts require authorized server logs or controlled endpoint tests.

## Interfaces rechecked and aligned

The following local frontend contracts have corresponding routes in the current backend source:

* AI chat and the newly added AI-content-checker API.
* Versioned authentication and social login.
* Content lists/details/reactions, global search, comments, community, notifications, creators, views, and broadcasting authorization.

Route correspondence does not establish successful production execution: credentials, migrations, deployment configuration, third-party dependencies, and data state were outside this review.

## Evidence-preservation recommendation

Before any repair, save a read-only archive of the current frontend directory, record its SHA-256 hash, retain this report with its hash, and preserve the backend commit URL above. For a formal legal matter, obtain advice from a qualified lawyer and maintain a chain-of-custody record for every exported file and captured response.

## Bottom line

The AI-checker mismatch identified in the earlier snapshot has been resolved in backend `main`. Two concrete cross-system defects remain: the web-push subscription hand-off and the deleted local News UI routes. The unreleased, heavily modified frontend working copy remains the main evidence-preservation and release-control concern.
