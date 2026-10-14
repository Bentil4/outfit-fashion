---
title: '1-6 Reset Password by WhatsApp Code'
type: 'feature'
created: '2026-10-14'
status: 'in-review'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '6bdd7e86df4d651f725f3c8c0cc56dcd1a632316'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/EXPERIENCE.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-1-5-auth-api-password-and-code.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-1-5b-sign-in-pages-and-route-guard.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A user who forgets their password has no way back in except a developer running `reset-admin` on the server. The "Forgot password?" link on the sign-in page leads nowhere.

**Approach:** Add `POST /auth/forgot` and `POST /auth/reset` (a `reset` code through `NotificationsService`, same `auth_codes` table, one shared password validator, all sessions revoked on success, no automatic sign-in), then the `/admin/login/forgot` and `/admin/login/reset` pages and the success notice on the sign-in page. Covers Story 1.6 ACs in `epics.md`.

## Boundaries & Constraints

**Always:** `forgot` answers 202 with one generic body, and for an unknown, deactivated or malformed identifier the status, body and approximate timing are identical and nothing is sent; it is rate-limited per IP and per identifier (429 envelope). A new reset code invalidates previous reset codes. `reset` takes identifier, code and new password; a correct, unexpired, unused code and a password meeting the shared rules replace the hash (argon2id), consume the code, revoke **all** of the user's sessions, clear `failedLoginCount`, `lockedUntil` and `mustChangePassword`, and write `user.password-reset` in the same transaction; the user is not signed in. A wrong or expired code returns 401 "That code is not right.", increments the database attempt counter and at the limit invalidates the code (the limit holds across devices because it lives in the database). A password that is too short or equals the current one returns a validation error naming the rule; the form keeps the entered code and fields. Codes, passwords and tokens never appear in logs or audit payloads. Pages: `/admin/login/forgot` (identifier, `autocomplete="username"`, error summary, the confirmation "If that account exists, we sent a code on WhatsApp." identical for known and unknown accounts, link to `/admin/login/reset`); `/admin/login/reset` (code field with the verify-step attributes, "New password" and "Confirm new password" with `autocomplete="new-password"` and show/hide buttons, the rules stated in text before typing, paste allowed, "Send a new code" with the same announced 30 second countdown, mismatched confirmation shows an inline error and keeps all data); success goes to `/admin/login` showing "Your password was changed. Sign in with the new password." visibly and in the polite live region. Components follow CLAUDE.md and the Story 1.2 base components. Axe clean, keyboard-operable, no cognitive test (WCAG 3.3.8).

**Decisions:** Reset codes have no client-held pending token to key their hash with, so they are keyed by the user id instead; this is weaker than the login flow if the table leaks, mitigated by the short expiry, the attempt limit and single use. `pendingTokenHash` stays unique and not null: reset rows store a hash of a random value. The identifier typed on the forgot page is kept in `sessionStorage` (in-memory fallback, cleared on success) so the reset page, a reload and the resend control can use it. Per-IP and per-identifier limits use the in-memory limiter, like Story 1.5.

**Stack (human-approved 2026-10-14; the full spec ships as one spec):** two PRs, each branched from the one below, each building and passing tests on its own: (1) `feat/story-1-6-1-reset-password-api`, base `develop`: `forgot` and `reset` endpoints, reset-code handling, rate limits, DTOs, regenerated OpenAPI and client (own commit), integration tests; (2) `feat/story-1-6-2-reset-password-pages`, base 1: forgot and reset pages and routes, reset state in the auth service, success notice on the sign-in page, microcopy, unit and Playwright tests with axe, sprint-status update (only here).

**Never:** Signing the user in after a reset; a password-reset flow for deactivated users; revealing whether an account exists; idle timeout (Story 1.7); staff management (Story 1.8); admin shell navigation.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Forgot active | active user's email or phone | 202 generic body; reset code sent; older reset codes invalid | N/A |
| Forgot unknown | unknown, deactivated or malformed identifier | identical 202, body and timing; nothing sent | N/A |
| Forgot limit | rate limit exceeded | 429 envelope | Envelope |
| Reset ok | right code, valid password | hash replaced, code consumed, all sessions revoked, lock and forced-change cleared, audit row; not signed in | N/A |
| Reset bad code | wrong or expired code | 401 "That code is not right."; attempts +1 | At limit: code invalid, request a new one |
| Reset reuse | consumed code | rejected | 401 |
| Weak password | too short or equals current | validation error naming the rule | Form keeps code and fields |
| Old password | after reset | old password rejected at login | Generic login error |
| Mismatch | confirmation differs | inline error, all data kept | N/A |
| Confirmation | forgot page submit | same message whether or not the account exists | N/A |
| Success | reset accepted | `/admin/login` with the success notice, also announced politely | N/A |

</frozen-after-approval>

## Code Map

- `Backend/src/modules/identity/` -- `auth-code.service.ts` (issue, replace, attempts, resend, uses `hashCode(code, pendingToken)`), `data/auth-code.repository.ts`, `login.service.ts`, `account.service.ts` (`changePassword`), `password.service.ts` and `domain/password-rules.ts` (shared validator), `api/auth.controller.ts`, `auth.dto.ts`, `rate-limit.guard.ts`, `domain/anonymous-lockout.ts`
- `Backend/prisma/schema.prisma` -- `AuthCode` (`purpose` login|reset, `pendingTokenHash` unique, `attempts`, `consumedAt`); partial unique index on one active code per user and purpose
- `Backend/src/modules/notifications/` -- `NotificationsService.send`; template `auth.reset-code` exists
- `Backend/src/modules/identity/data/session.repository.ts` -- `revokeAllForUser`; `user.repository.ts` `replacePassword`
- `Backend/src/shared/audit/`, `shared/rate-limit/`, `shared/errors/`, `shared/phone/`
- `Backend/openapi/openapi.json`, `Frontend/src/app/api-client/` -- regenerate
- `Frontend/src/app/admin/auth/` -- `auth.service.ts`, `pending-login-storage.ts`, `login/`, `verify/` (with `resend-cooldown.ts`), `models/auth.model.ts`, `safe-redirect.ts`; `admin/admin.routes.ts`; `shared/constants/microcopy.ts`; `shared/components/` text-input, button, banner, error-summary
- `Frontend/e2e/sign-in.spec.ts`, `e2e/axe.ts` -- Playwright pattern with a mocked API

## Tasks & Acceptance

**Execution:**
- [x] `Backend/src/modules/identity/` -- reset-code issue and verify keyed by user id, invalidating older reset codes, shared attempt limit
- [x] `Backend/src/modules/identity/` -- `forgot` and `reset` services with identical-response behavior and timing equalisation, password-rule check, transactional hash replace, session revocation, lock and forced-change clearing, audit row
- [x] `Backend/src/modules/identity/api/` -- endpoints, DTOs, `@Public`, per-IP and per-identifier limits
- [x] `Backend/openapi/` + `Frontend/src/app/api-client/` -- regenerate (own commit)
- [x] Backend tests -- matrix rows against real PostgreSQL with the stub outbox; request, wrong code, correct code, session revocation, old password rejected; no secrets in logs or audit
- [x] `Frontend/src/app/admin/auth/` -- forgot and reset pages, reset state in the auth service and storage, resend countdown reuse, success notice on login
- [x] `Frontend/src/app/admin/admin.routes.ts` + microcopy -- routes (unguarded), strings
- [x] Frontend tests -- unit tests per page and service; Playwright flow with axe at 320px and the matrix rows

**Acceptance Criteria:**
- Given an active user, when forgot then reset succeed with the emailed or messaged code, then all their sessions are revoked, the old password no longer works, the new one does, and they are not signed in
- Given an unknown identifier, when forgot is called, then the response is indistinguishable from the known case and nothing is sent
- Given the forgot page, when the identifier is known or unknown, then the same confirmation message is shown

## Implementation Notes

Build the two stack slices in order, committing as you go: one logical change per commit in dependency order, each slice building and passing lint and its tests on its own, Conventional Commits, no AI attribution. Create the branch for slice 2 from the tip of slice 1. Never push.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| `reset` reveals which identifiers have an active reset code | high | patch | an unknown or code-less identifier throws `invalidCode(true)` (restartRequired) while a known one with an active code returns restartRequired false until the attempt limit; an attacker who first calls `forgot` can tell accounts apart, defeating the uniform `forgot` reply |
| A correct code with a weak password burns an attempt | medium | patch | `assertCodeAccepted` records the attempt before the password rules run, so five weak tries invalidate a correct code; the story says the form keeps the code after a rule error |
| Stale field errors after a now-valid submit; whitespace-only identifier or code passes `required`; empty stored identifier posted; a failed request for another identifier leaves the old one stored | low | patch | `forgot.ts`, `reset.ts` and `auth.service.ts`; each shows a confusing error or posts an empty value |
| Resend can fire while the reset page cooldown runs | low | patch | the handler does not check the cooldown or an in-flight resend |
| Tests: per-identifier throttle on `forgot` (same phone in different spellings), `waitUntilElapsed`, attempt behaviour after a weak password and after a resend, uniform `reset` replies | medium | patch | verification-gap evidence; the throttle line can be deleted with no test failing and the timing test only asserts a floor |
| Reset code hash keyed by the user id is brute-forceable if the table leaks | medium | rejected | recorded decision in the spec: short expiry, attempt limit, single use |
| 429 answers faster than the 400 ms floor; per-identifier throttle lets an attacker block a victim's reset requests | low | rejected | inherent to the required per-identifier limit |
| Known-account timing can exceed the 400 ms floor on a slow send | low | defer | the send only enqueues; revisit by queueing without awaiting |
| No password-changed notification to the user | medium | defer | not in the story; add a notification template when message templates are next extended |
| Raw identifier keys in the in-memory limiter, show/hide label swap, index-selected buttons, duplicated message constant, DTO duplication, missing 429 OpenAPI entries, failed-send log detail, non-digit codes, no password history | low | rejected | speculative, cosmetic or out of scope |
| Deactivated between the lookup and the transaction | low | rejected | millisecond window |

## Verification

**Commands:**
- `cd Backend && npm run lint && npm run lint:size && npm run build && npm run test:unit && npm run test:integration` -- expected: all pass
- `cd Frontend && npm run lint && npm run lint:size && npm test -- --no-watch && npm run build && npm run verify:no-dev-chunks && npx playwright test` -- expected: all pass
- `cd Backend && npm run openapi:generate && cd ../Frontend && npm run api:generate` -- expected: no uncommitted diff afterwards
