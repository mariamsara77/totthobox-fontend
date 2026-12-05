# Backend–Frontend Compatibility Audit

**Prepared:** 5 December 2026 (Asia/Dhaka)  
**Scope:** Current local checkout at `F:\totthobox-fontend` compared with GitHub repository [`mariamsara77/totthobox`](https://github.com/mariamsara77/totthobox), branch `main`.  
**Purpose:** Technical evidence of interface and release-state divergence. This is not legal advice and does not determine liability, ownership, breach, or damages.

## 1. Evidence baseline

| Item | Observed value |
|---|---|
| Backend repository / branch | `mariamsara77/totthobox` / `main` |
| Backend `main` commit examined | [`1047993154e41139d08d9c828e179f92a57821fa`](https://github.com/mariamsara77/totthobox/commit/1047993154e41139d08d9c828e179f92a57821fa) — “Merge branch 'audit-fixes'” |
| Backend commit timestamp | 2026-12-05 07:38:02 UTC (13:38:02 Asia/Dhaka) |
| Local frontend Git branch / HEAD | `main` / `6d4acae88c64578edda573bd88a25c08a0b049bd` |
| Local frontend HEAD timestamp | 2026-11-28 02:51:11 Asia/Dhaka |
| Local frontend remote | `https://github.com/mariamsara77/totthobox-fontend.git` |
| Working-copy state at inspection | 156 modified tracked files, 13 deleted tracked files, 34 untracked status entries (67 untracked files); 3,431 insertions and 5,363 deletions in the tracked diff, ignoring line-ending-only changes |
| Checks run | `npx tsc --noEmit` — passed; `npm run lint` — passed |

The backend source was inspected at the immutable commit URL above. The local frontend is **not a clean committed release**; therefore findings about newly added or deleted local files describe the present working copy, not necessarily the state of the frontend repository’s published `main` branch.

## 2. Confirmed incompatibilities

### F-01 — AI content checker calls backend routes that do not exist

**Severity:** High — the feature cannot operate against the examined backend `main`.

Frontend code in [`lib/ai-check.ts`](../lib/ai-check.ts) calls all of the following endpoints:

* `GET /api/v1/ai-check/info`
* `POST /api/v1/ai-check`
* `GET /api/v1/creator/ai-risk`
* `GET /api/v1/creator/ai-risk/{type}/{id}`
* `POST /api/v1/creator/ai-risk/{type}/{id}/rescan`

Those client calls are used by the local AI checker and creator-risk components. The examined backend route file, [`routes/api.php` at commit 1047993](https://github.com/mariamsara77/totthobox/blob/1047993154e41139d08d9c828e179f92a57821fa/routes/api.php), defines `/api/ai/*` chat routes and `/api/v1` profile routes, but contains no `ai-check` or `creator/ai-risk` route. A GitHub code search of that commit also returned no matching controller or route implementation.

**Observable result:** requests from this frontend feature will receive a route-not-found response (normally HTTP 404) unless an unexamined deployment differs from backend `main`.

**Important qualification:** the AI-checker files are untracked in this local working copy. This proves a current frontend/backend integration gap, but does not by itself prove who introduced it or whether it was intended for a future backend release.

### F-02 — Web-push subscription integration targets the wrong backend route and reports success even after failure

**Severity:** High — users can be told that notifications are enabled when the backend has not saved a subscription.

The local frontend route [`app/api/push/subscribe/route.ts`](../app/api/push/subscribe/route.ts) forwards subscription data to:

```
POST https://admin.totthobox.com/api/push/subscribe
```

It neither forwards a user credential to that backend request nor checks the backend response before returning `{"success":true}` to the browser.

At the examined backend commit, the implemented subscription route is instead [`POST /push-subscribe` in routes/web.php](https://github.com/mariamsara77/totthobox/blob/1047993154e41139d08d9c828e179f92a57821fa/routes/web.php), behind Laravel’s `auth` middleware. There is no `/api/push/subscribe` route in [`routes/api.php`](https://github.com/mariamsara77/totthobox/blob/1047993154e41139d08d9c828e179f92a57821fa/routes/api.php).

**Observable result:** the backend call is expected to fail (wrong path; also no authenticated backend session/token is forwarded), while the frontend still returns “Push subscription registered.” This can cause loss of notification delivery and misleading user feedback.

### F-03 — Local frontend has removed all News UI routes while the backend still exposes News APIs

**Severity:** Medium — feature availability divergence; intent cannot be established from source alone.

The local Git working copy marks these frontend files as deleted:

* `app/(main)/news/page.tsx`
* `app/(main)/news/headlines/page.tsx`
* `app/(main)/news/headlines/[slug]/page.tsx`
* `app/(main)/news/headlines/story/[slug]/page.tsx`
* the related loading files and `components/news/NewsHeadlines.tsx`

The backend still exposes `GET /api/news`, `GET /api/news/sources`, and `GET /api/news/{slug}` in [`routes/api.php`](https://github.com/mariamsara77/totthobox/blob/1047993154e41139d08d9c828e179f92a57821fa/routes/api.php). If these local deletions are deployed, direct News-page requests can return 404 even though the backend content APIs remain active.

This is a confirmed source-tree divergence, **not** proof that removing News was unauthorized or erroneous.

## 3. Release-integrity and evidence risks

### R-01 — The local frontend cannot presently be treated as a reproducible release

**Severity:** High for auditability; not a functional API error by itself.

The frontend checkout is 7 days older than the backend `main` commit and has 203 non-clean Git-status entries. Its uncommitted tracked changes are substantial; the deleted files include user-facing News routes, cron logic, consent UI, and editorial components. Consequently, no reviewer can reproduce “the local frontend version” from its repository history alone.

**Why this matters:** a later commit, restore, or cleanup can change the evidence. Technical findings should be tied to the exact files and hashes preserved at the time of review.

### R-02 — Environment-variable contract is inconsistent across frontend modules

**Severity:** Medium — deployment-dependent failure risk.

The frontend uses several related variables with different expected formats:

* `.env.example` documents `NEXT_PUBLIC_API_URL=https://admin.totthobox.com/api`.
* [`lib/server/laravel.ts`](../lib/server/laravel.ts) accepts `NEXT_PUBLIC_API_URL`, `LARAVEL_API_URL`, or `NEXT_PUBLIC_API_BASE_URL` and normalizes a trailing `/api`.
* Several other modules use `NEXT_PUBLIC_API_BASE_URL` as an origin (without `/api`), while others use `NEXT_PUBLIC_API_URL` as an API root (with `/api`).

This is not a confirmed current production failure because `.env.local` was intentionally not copied or disclosed during the review. It is a material configuration risk: setting a value in the wrong format can produce duplicated or missing `/api` path segments.

## 4. Interfaces verified as aligned

The following frontend-to-backend contracts were checked against [`routes/api.php`](https://github.com/mariamsara77/totthobox/blob/1047993154e41139d08d9c828e179f92a57821fa/routes/api.php) and found to have corresponding backend routes:

* Versioned authentication (`/api/v1/login`, Google/social login, OTP registration, password reset, refresh, current user, logout).
* AI chat (`/api/ai/guest-usage`, `ask`, sessions, regeneration).
* Content lists/details/reactions for holidays, Bangladesh topics, Islam, signs, contacts, and applications.
* Search, comments, community posts/answers/votes, notifications, creators, views, and broadcasting authorization.

This is a route-contract review, not an end-to-end production test. It does not prove that credentials, data, third-party services, database migrations, or deployed environment settings are correct.

## 5. Recommended evidence-preservation steps

1. Do not overwrite, reset, or clean this working copy before a copy is preserved.
2. Make a read-only archive of the frontend directory and record SHA-256 hashes for the archive and this report. Keep the original storage media unchanged.
3. Preserve the backend commit URL `1047993…` and, if formal evidence is needed, obtain a Git bundle/clone pinned to that commit and record its SHA-256.
4. Capture HTTP responses (including timestamp, full URL, method, headers with secrets redacted, and response body) for F-01 and F-02 from an authorized test account. Do not use real user tokens in an evidence package.
5. Keep a chain-of-custody log: who collected each file, device/location, local time, cryptographic hash, and every transfer.
6. Ask a qualified lawyer to assess the applicable contract, intellectual-property, employment, and evidentiary requirements before making a legal allegation or filing.

## 6. Bottom line

Three concrete frontend/backend divergences were confirmed: the unimplemented AI-checker API contract, the broken/misleading web-push subscription hand-off, and locally deleted News UI routes with backend News APIs still active. The largest immediate technical risk is that the current frontend workspace is heavily uncommitted, so preserving it before any repair is essential if it may be used as evidence.
