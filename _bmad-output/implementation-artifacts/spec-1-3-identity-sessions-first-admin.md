---
title: "1-3 Identity Module, Sessions and First Admin"
type: "feature"
created: "2026-10-13"
status: "in-progress"
route: "dispatch"
review_loop_iteration: 0
baseline_commit: "6fec5f6b6b46e5db4bc47f6ad425a24db83f05c1"
context:
  - "{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md"
  - "{project-root}/_bmad-output/planning-artifacts/architecture/architecture-outfits-fashion-2026-10-09/ARCHITECTURE-SPINE.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The API has no users, sessions, authorisation or audit trail, so every route is open and no admin can exist. Later stories (sign-in, staff, orders) need these foundations.

**Approach:** Add the `users`, `sessions` and `audit_logs` tables (hand-written SQL for the append-only trigger), a Ghana phone normaliser, the `create-admin` and `reset-admin` CLIs, a global default-deny `@Roles`/`@Public` guard, a database session service with an HTTP-only cookie and CSRF header check, DB-backed lockout, and a transactional audit helper. Covers Story 1.3 ACs in `epics.md`.

## Boundaries & Constraints

**Always:** Tables only `users`, `sessions`, `audit_logs`. UUID v7 ids, `timestamptz`, E.164 phones, argon2id hashes. Session role and user are read from the database on every request. Cookie is HTTP-only, SameSite, Secure except local HTTP. No JWT. Lockout threshold and rate limits come from the config service (no `process.env` elsewhere). Logs carry user id and outcome only. `passwordHash`, codes and tokens never enter audit `before`/`after`. Module boundaries: `identity` owns users and sessions, `shared/audit` owns audit logs, other modules use `index.ts` only.

**Decisions:** The full story ships as one spec. Per-IP login rate limiting is deferred to Story 1.5 (which adds the login endpoint and may add a table); this story ships per-identifier lockout from `users.failedLoginCount` and `lockedUntil` plus a configurable limiter interface, so AC1's three-table rule holds. Lockout threshold defaults to 5 failures, set in config.

**Never:** An HTTP route that creates an account or self-registers. Password, code, phone or email in logs. Editing or deleting audit rows from application code. Idle enforcement (Story 1.7), login endpoints and auth codes (Story 1.5), password reset (Story 1.6), staff management (Story 1.8).

## I/O & Edge-Case Matrix

| Scenario            | Input / State                                                    | Expected Output / Behavior                                                                          | Error Handling                     |
| ------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Phone forms         | `024 123 4567`, `0241234567`, `+233241234567`, `233 24 123 4567` | each returns `+233241234567`                                                                        | N/A                                |
| Phone invalid       | wrong length, letters, non-Ghana prefix                          | rejected                                                                                            | Typed validation error             |
| No declaration      | controller route without `@Roles` or `@Public`                   | rejected                                                                                            | 403 envelope                       |
| Wrong role          | `staff` session on `@Roles('admin')`                             | rejected                                                                                            | 403 envelope                       |
| No session          | no cookie on `@Roles(...)` route                                 | rejected                                                                                            | 401 envelope                       |
| CSRF                | POST/PUT/PATCH/DELETE with a session, no custom header           | rejected                                                                                            | 403 envelope; accepted with header |
| Bad session         | revoked, expired or deactivated-user session                     | rejected                                                                                            | 401 envelope                       |
| Lockout             | failures reach threshold                                         | `lockedUntil` = now + 15 min; later attempts return the generic error without checking the password | Same generic error                 |
| Lock expiry         | 15 minutes pass                                                  | lock clears                                                                                         | N/A                                |
| Audit rollback      | helper used in a transaction that rolls back                     | no audit row remains                                                                                | N/A                                |
| Audit immutability  | UPDATE or DELETE on `audit_logs`                                 | blocked                                                                                             | DB error                           |
| create-admin twice  | an admin exists                                                  | refuses                                                                                             | Explicit flag overrides            |
| reset-admin unknown | unknown identifier                                               | fails with a clear message                                                                          | Non-zero exit                      |

</frozen-after-approval>

## Code Map

- `Backend/prisma/schema.prisma` -- empty baseline (generator and datasource only); add models
- `Backend/prisma/migrations/20261012000000_baseline/` -- baseline; new migration follows, with hand-written trigger SQL
- `Backend/src/modules/identity/` -- scaffold: `identity.module.ts`, `identity.service.ts`, `index.ts`, empty `api/ data/ domain/`
- `Backend/src/shared/audit/` -- empty (`.gitkeep`); audit helper lives here
- `Backend/src/shared/config/{app-config.ts,load-config.ts}` -- add lockout, rate-limit and cookie settings; fail-fast pattern
- `Backend/src/shared/database/prisma.service.ts` -- Prisma client with pg adapter; transaction client type for the helper
- `Backend/src/shared/errors/` -- `AppException` and envelope for 401/403
- `Backend/src/shared/ids/uuid-v7.ts` -- id generator; reuse
- `Backend/src/app.module.ts`, `app.setup.ts` -- register global guard, cookie parsing, CSRF check
- `Backend/src/shared/health/health.controller.ts` -- must be marked `@Public()`
- `Backend/eslint.boundaries.js` -- boundaries; `identity` and `shared/audit` follow existing patterns
- `Backend/cli/` -- empty with README; `create-admin` and `reset-admin` go here
- `Backend/test/support/` and `jest.config.integration.js` -- throwaway-database harness for integration tests

## Tasks & Acceptance

**Execution:**

- [x] `Backend/prisma/schema.prisma` + new migration -- `User`, `Session`, `AuditLog` models and enums; hand-written SQL trigger blocking UPDATE and DELETE on `audit_logs` -- AC1
- [x] `Backend/src/shared/phone/` -- Ghana phone normaliser and typed error with table tests -- AC2
- [x] `Backend/src/shared/audit/` -- audit helper taking the transaction client; strips secret keys from `before`/`after`; commit and rollback tests -- AC9
- [x] `Backend/src/modules/identity/` -- user repository, password hashing (argon2id), session service (create, validate from DB, revoke), lockout state in `users` -- AC6 to AC8
- [x] `Backend/src/shared/http/` (or identity api) -- global guard with `@Roles`, `@Public`, route-enumeration test; cookie handling; CSRF header check -- AC5, AC6
- [x] `Backend/cli/create-admin.ts`, `reset-admin.ts` + package scripts -- prompts or env, refuse when an admin exists, audit rows, no secrets printed -- AC3, AC4
- [x] `Backend/src/shared/config/` -- lockout threshold, lock duration, per-identifier rate limit, session lifetime, cookie settings -- config rule
- [x] Tests -- matrix rows; integration test proving the trigger blocks UPDATE; no-signup-route test; login logging check -- AC1 to AC10

**Acceptance Criteria:**

- Given a fresh database, when migrations run, then exactly the three tables exist and an UPDATE on `audit_logs` fails
- Given a controller route with no declaration, when the route-enumeration test runs, then it fails the build
- Given a valid session, when a state-changing request omits the CSRF header, then it is rejected with 403

## Implementation Notes

- Session cookie `outfits_session` (HTTP-only, SameSite `lax` by default, Secure when `SITE_URL` is https). The token is 32 random bytes; only its SHA-256 is stored in `sessions.tokenHash`.
- CSRF header: `X-Requested-With` (any non-empty value) on POST, PUT, PATCH and DELETE routes that need a session. Public routes are exempt.
- Password hashing: `argon2` (node-argon2, argon2id defaults). `cookie` parses and writes the cookie.
- Guard: `AccessGuard` is registered as `APP_GUARD` by `IdentityModule`; `@Public()` and `@Roles()` live in `shared/http` so controllers never import identity code. A route with neither returns 403 `route_not_declared`.
- Config added: `LOGIN_LOCKOUT_THRESHOLD`, `LOGIN_LOCKOUT_MINUTES`, `LOGIN_RATE_LIMIT_ATTEMPTS`, `LOGIN_RATE_LIMIT_WINDOW_SECONDS`, `SESSION_LIFETIME_MINUTES`, `PASSWORD_MIN_LENGTH`, `COOKIE_SAME_SITE`. The limiter interface and an in-memory fixed-window implementation sit in `shared/rate-limit`; nothing consumes them until Story 1.5.
- CLIs run under `tsx`, which emits no decorator metadata, so `cli/support/open-admin-accounts.ts` builds the services by hand instead of using Nest DI. Input comes from prompts, flags or `ADMIN_*` variables; `--force` overrides the existing-admin refusal.
- `sessions.lastSeenAt` is stored but not enforced (idle timeout is Story 1.7).

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| Class-level `@Public()` wins over a handler `@Roles()` (getAllAndOverride) | medium | patch | a role-restricted handler on a public class is silently open |
| `stripSecrets` skips null-prototype objects (`constructor === Object`) | medium | patch | secrets inside such an object reach `audit_logs` |
| reset-admin on a deactivated admin reports success but login still fails | medium | patch | `resetAdminPassword` only checks role; refuse with a clear message |
| create-admin accepts an email without `@` or a blank name | medium | patch | an `owner` email is parsed as a phone at login, so it can never sign in |
| Production with an http `SITE_URL` gives a non-Secure cookie | medium | patch | AC allows non-Secure only for local development; config should refuse in production |
| CLI asks for the new password once | low | patch | a typo locks out the only admin; prompt twice and compare |
| Audit trigger can be bypassed by replica mode or owner DISABLE | low | patch | add `ENABLE ALWAYS` to both triggers |
| `identity/index.ts` exports repositories | low | patch | opens the identity data layer to every module (AD-1); CLI and tests use deep imports |
| Missing tests: reset-admin vs staff user, short password, duplicate contact, email lowercasing, rate-limit config defaults | medium | patch | verification-gap evidence; each guard can be deleted with no test failing |
| "No sign-up route" test inspects `router.stack` and matches its own fixture | low | patch | replace with HTTP probes that expect 404 or 403 |
| `.env.example` omits `ADMIN_*` names | low | patch | direct addition |
| Public POST routes skip the CSRF header check | medium | defer | no public POST route exists until Story 1.5 (login); settle with a login CSRF decision there |
| No maximum password length | low | defer | no HTTP password endpoint until Stories 1.5 to 1.8; add the bound with the shared validator |
| `users.email` uniqueness is case-sensitive in the database | low | defer | all writers lowercase today; Story 1.8 adds staff creation, add `lower(email)` unique index there |
| Locked-account path skips password verification (timing) | low | rejected | the spec requires no password check while locked; the error is identical |
| `lastSeenAt` never updated, `mustChangePassword` never enforced | low | rejected | spec assigns idle enforcement to 1.7 and the flag to 1.5/1.8 |
| Lockout counter read-then-update race, create-admin check-then-act race | low | rejected | developer-run CLI and tiny overshoot; fix adds locks |
| Rate limiter dead code and unbounded map | low | rejected | the spec asks for the configurable limiter interface; consumer lands in 1.5 |
| CSRF accepts any non-empty header, no Origin check | low | rejected | custom-header check is what AD-13 specifies |
| Overbroad `stripSecrets` key pattern | low | rejected | fails safe; a field dropped from audit is better than a secret kept |
| `decoyHash` floating promise, config integer upper bounds, role enum duplication, UTF-16 length, inherited handlers in enumeration test, actorUserId index, CLI error wording, test path | low | rejected | speculative or cosmetic; fix adds branches |

## Design Notes

Session cookie name, CSRF header name and the argon2 library are implementation choices recorded in Implementation Notes; they are not part of the frozen intent.

## Verification

**Commands:**

- `cd Backend && npm run lint && npm run lint:size && npm run build && npm run test:unit && npm run test:integration` -- expected: all pass
- `cd Backend && npm run openapi:generate` -- expected: spec unchanged or committed regeneration
