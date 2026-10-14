---
title: '1-5 Sign In with Password and WhatsApp Code (backend API)'
type: 'feature'
created: '2026-10-13'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '5dbc6b838e9981163b246977262b698f4a059d5d'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-outfits-fashion-2026-10-09/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Sessions, lockout, notifications and the guard exist, but nobody can sign in: no endpoint turns an email or phone plus password and a WhatsApp code into a session, and a staff member who must change their password is not restricted.

**Approach:** Add the `auth_codes` table and the auth endpoints (`login`, `verify`, `resend-code`, `logout`, `me`, `keepalive`, `change-password`) with a server-side pending-login token, hashed single-use codes sent through `NotificationsService`, rate limits, one shared password-rule validator, and a restricted session state for `mustChangePassword`. This spec is the backend half of Story 1.5; the login pages, route guard and admin shell are deferred (see `deferred-work.md`).

## Boundaries & Constraints

**Always:** Only `auth_codes` is added (columns per Story 1.5 plus a `pendingTokenHash` for the pending-login token). Codes are 6 digits, stored hashed, single use, one active code per user and purpose (a new code invalidates the previous one). Expiry (default 10 minutes) and attempt limit (default 5) come from config. A pending token is random, stored hashed server-side, short-lived, single purpose and never a session. A session is created only after a correct code, in the same transaction that consumes the code and writes the `auth.login` audit row. Wrong identifier, wrong password and deactivated user all return one identical 401 "That email, phone or password did not match." with similar timing; a locked account returns "Too many tries. Wait 15 minutes or call the owner.", and so does any identifier (real, unknown or deactivated) that has reached the same failure threshold within the lock window, so the reply never reveals whether an account exists (human decision 2026-10-14) Wrong or expired code returns 401 "That code is not right."; at the attempt limit the code is invalidated and a fresh login is required. Resend within 30 seconds returns 429 with `retryAfterSeconds`. Login, verify and resend are `@Public()`; logout, `me`, `keepalive` and `change-password` are `@Roles('admin','staff')`. The CSRF header is required on every state-changing request, public ones included. A user with `mustChangePassword` gets a restricted session: every route except `me`, `logout` and `change-password` returns 403 `password_change_required`. Codes, passwords and tokens never appear in logs or audit payloads. One shared `identity` password-rule validator (minimum length from config, not equal to the current password) serves change-password now and Stories 1.6 and 1.8 later. Per-IP and per-endpoint rate limits use the in-memory `FixedWindowRateLimiter` (decided: durable shared counters are not needed while one API instance runs; per-identifier lockout stays in the database).

**Decisions:** The full backend story ships as one spec; frontend pages, route guard and admin shell are deferred.

**Never:** Frontend pages, route guard or admin shell (deferred). Idle enforcement (Story 1.7); `keepalive` is a contract stub returning 204. Setting `mustChangePassword` (Story 1.8 only). A single-session rule (previous sessions stay valid). Returning anything sensitive from `me`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Login ok | correct credentials, active, unlocked | no session; code sent; pending token and masked phone (`024 *** 4567`) returned | N/A |
| Phone forms | `0241234567` or `+233241234567` | same user found | N/A |
| Login bad | unknown id, wrong password, deactivated | identical 401 and timing | Counter increments for a real user |
| Locked | account locked | "Too many tries..." without a password check | 401 |
| Verify ok | right, unexpired, unused code | session created, cookie set, code consumed, pending token invalid, `auth.login` audited | N/A |
| Verify bad | wrong or expired code | 401 "That code is not right."; attempts +1 | At limit: code invalid, fresh login required |
| Reuse | consumed code | rejected | 401 |
| Resend soon | second resend within 30 s | 429 with `retryAfterSeconds` | Envelope |
| Resend later | after 30 s | new code replaces the old one | N/A |
| Rate limit | limit exceeded | 429 with envelope | Envelope |
| Logout / me | valid session | session revoked and cookie cleared / id, name, role only | N/A |
| Restricted | `mustChangePassword` session calls another route | 403 `password_change_required` | Envelope |
| Change password | new equals current or too short | rejected | Typed validation error |
| Change ok | valid new password | flag cleared, normal access | Audit row |

</frozen-after-approval>

## Code Map

- `Backend/src/modules/identity/` -- `identity.module.ts`, `identity.service.ts`, `credentials.service.ts` (lockout, generic error, decoy hash), `session.service.ts`, `password.service.ts`, `api/access.guard.ts`, `api/session-cookie.ts`, `domain/lockout-policy.ts`, `domain/identifier.ts`
- `Backend/prisma/schema.prisma` -- `User` (has `mustChangePassword`), `Session`, `AuditLog`, `NotificationLog`; add `AuthCode`
- `Backend/src/modules/notifications/` -- `NotificationsService.send`; templates `auth.login-code` (and `auth.reset-code`); never call providers
- `Backend/src/shared/http/` -- `@Public`, `@Roles`, `csrf.ts` (public routes currently skip CSRF), `route-declarations.spec.ts`
- `Backend/src/shared/rate-limit/` -- `FixedWindowRateLimiter` (in-memory), `auth.loginRateLimit` config
- `Backend/src/shared/audit/` -- `writeAuditLog(tx, entry)`; `Backend/src/shared/phone/` -- normaliser; `Backend/src/shared/errors/` -- `AppException`
- `Backend/src/shared/config/` -- add code expiry, attempt limit, resend cooldown, pending-token lifetime
- `Backend/openapi/openapi.json`, `Frontend/src/app/api-client/` -- regenerate (CI stale check)
- `Backend/test/support/`, `test/integration/` -- harness, `createUser` factory

## Tasks & Acceptance

**Execution:**
- [x] `Backend/prisma/schema.prisma` + migration -- `AuthCode` with `pendingTokenHash`, one active code per user and purpose
- [x] `Backend/src/shared/config/` + `.env.example` -- code expiry, attempt limit, resend cooldown, pending-token lifetime
- [x] `Backend/src/modules/identity/` -- auth-code service: generate, hash, verify, consume, invalidate, attempts
- [x] `Backend/src/modules/identity/` -- shared password-rule validator, reused by change-password
- [x] `Backend/src/modules/identity/api/` -- `login`, `verify`, `resend-code`, `logout`, `me`, `keepalive`, `change-password` controllers and DTOs; masked phone helper
- [x] `Backend/src/shared/http/` + guard -- CSRF header on public state-changing requests; restricted-session rule for `mustChangePassword`
- [x] Rate limiting with the in-memory limiter per IP and endpoint, returning 429 with the envelope
- [x] `Backend/openapi/` + `Frontend/src/app/api-client/` -- regenerate spec and client
- [x] Tests -- matrix rows against real PostgreSQL with the stub outbox reading the code; route-declaration test; no secrets in logs or audit

**Acceptance Criteria:**
- Given correct credentials, when login then verify succeed, then exactly one session exists, the code is consumed and an `auth.login` audit row exists
- Given a wrong password for an unknown and a known user, when login is called, then both responses and timings are indistinguishable
- Given a `mustChangePassword` session, when any other route is called, then it returns 403 `password_change_required` until the password is changed

## Implementation Notes

Commit as you go, one logical change per commit in dependency order (migration, config, auth-code and password-rule services, endpoints, guard and CSRF changes, rate limiting, openapi and client, tests), each passing lint and `tsc` on its own, Conventional Commits, no AI attribution. Do not leave all changes for one final commit. Never push.

## Spec Change Log

- 2026-10-14, human decision after review: the lockout reply is now uniform. Before: only real, active accounts could return the "Too many tries" message, which let anyone confirm an account by locking it. After: unknown and deactivated identifiers are counted per normalised identifier (in memory, same threshold and window as real accounts) and return the same message once the threshold is reached, skipping the password and decoy hash work like a real locked account. KEEP: identical 401 and timing for wrong password, unknown and deactivated below the threshold; database-backed lockout for real accounts.

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| Resending a code restarts the pending-token lifetime, so the token can be kept alive indefinitely | medium | patch | `findPending` measures lifetime from the current row's `createdAt`, which each resend resets; the spec requires a short-lived token |
| Login returns success and a pending token when the code was not queued | medium | patch | `issueAndSend` returns `delivered: false` and the caller ignores it; the user is told a code was sent |
| Password change leaves the user's other sessions valid | medium | patch | `changePassword` never calls `revokeAllForUser`; a stolen session survives the change |
| Rate limiter map grows without bound | low | patch | `FixedWindowRateLimiter` never evicts expired counters and is now keyed by client IP on public endpoints |
| Tests: verify and resend rate limits, pending lifetime, deactivated user holding a pending token, parallel correct-code verify, parallel resend, logout and password-change audit rows, spaced code, conditional old-code assertion | medium | patch | verification-gap evidence; each guard can be deleted with no test failing |
| Locked account returns a distinct message, enabling account enumeration by locking | low | rejected | the spec requires the "Too many tries" message once locked; locking needs 5 failed tries per target |
| Expired code burns an attempt and says "not right" | low | rejected | the spec requires this message for a wrong or expired code |
| Stale user snapshot between `findPending` and verify | low | rejected | both happen within one request |
| `reset` purpose and template unused | low | rejected | the spec reuses `auth_codes` for Story 1.6 |
| Partial unique index missing from `schema.prisma` causes drift | false | rejected | `prisma migrate diff` against the migrated database reports an empty migration |
| `request.ip` behind a proxy needs `trust proxy` | medium | defer | a deployment setting; no proxy exists yet |
| Public state-changing routes now need the CSRF header (future Paystack webhook) | medium | defer | exempt the webhook route explicitly when it is added |
| `auth_codes` rows are never purged | low | defer | add a cleanup job when job ownership moves to a shared module |
| `me()` ignores `isActive`, malformed phone masking, OpenAPI error responses, config cross-validation, DTO length cap, `maxWorkers: 1`, timing from DB writes, import order | low | rejected | the guard already rejects inactive users; the rest are cosmetic or speculative |

## Verification

**Commands:**
- `cd Backend && npm run lint && npm run lint:size && npm run build && npm run test:unit && npm run test:integration` -- expected: all pass
- `cd Backend && npm run openapi:generate && cd ../Frontend && npm run api:generate` -- expected: no uncommitted diff afterwards
