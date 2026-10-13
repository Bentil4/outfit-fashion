---
title: '1-4 Notification Delivery Foundation'
type: 'feature'
created: '2026-10-13'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '0ce9c169128f38557de3fe97d7395ca468bbd56c'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-outfits-fashion-2026-10-09/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Nothing can send a message. Sign-in codes (Story 1.5), password resets (1.6) and later order messages need a queued, retried, auditable delivery path with WhatsApp first and SMS as fallback, and no provider calls scattered across modules.

**Approach:** Add pg-boss on the app PostgreSQL (own `pgboss` schema, excluded from Prisma), a `notification_logs` table, `NotificationsService.send(templateKey, recipient, params)` that validates and enqueues a `notification.send` job, a `ChannelAdapter` interface with `whatsapp`, `sms`, `email` and `stub` adapters selected and ordered by config, a retrying idempotent job handler with fallback, a `wa.me` link helper, and a real queue health check. Covers Story 1.4 ACs in `epics.md`.

## Boundaries & Constraints

**Always:** Only `notification_logs` is added to Prisma; pg-boss owns the `pgboss` schema, excluded from drift checks. `send` returns without calling a provider and never throws into the caller's request. One `NotificationLog` row per attempt with masked `recipientRef`; message bodies and codes are never persisted or logged outside the stub marker. Provider credentials and template names come from the config service only, names added to `.env.example`. Channel order is config; WhatsApp first, SMS fallback. Production boot refuses `stub`. Workers run inside the API process. Handlers are idempotent (a redelivered job sends no second code). Logs mask recipients through the shared redactor. Only `notifications` imports provider code (boundaries lint).

**Decisions:** The full story ships as one spec. Email uses SMTP through `nodemailer` (provider-agnostic). WhatsApp uses the Cloud API over `fetch` with an injectable HTTP client for tests. The `sms` adapter targets Arkesel's SMS HTTP API with an API key and sender id from config. Adapters are tested against fakes; no test calls a real provider.

**Never:** Real provider calls in tests or CI, auth-code storage and login endpoints (Story 1.5), order or payment messages, storing a code anywhere but the job payload needed to send it, an HTTP endpoint that sends messages.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Enqueue | valid template key and params | job enqueued, caller returns, no provider called | N/A |
| Invalid send | unknown template key or missing params | rejected before enqueue | Typed validation error |
| WhatsApp ok | adapter succeeds | one log row `sent` on `whatsapp` | N/A |
| WhatsApp fails | adapter error or timeout | retries with backoff, then SMS; one log row per attempt | N/A |
| All channels fail | every configured channel fails | final row `failed`, never dropped | Logged, no throw into the request |
| Redelivery | same job delivered twice | second delivery sends nothing | Idempotent |
| Stub, non-production | code message via stub | marker line printed to the console and outbox entry added | N/A |
| Stub, production | `NODE_ENV=production` with `stub` enabled | boot fails | ConfigurationError |
| wa.me link | `+233241234567`, text with spaces and `&` | `https://wa.me/233241234567?text=...` encoded, no `+` | N/A |
| Queue down | queue unreachable | health returns 503 | Error envelope |

</frozen-after-approval>

## Code Map

- `Backend/src/modules/notifications/` -- scaffold (`notifications.module.ts`, `notifications.service.ts`, `index.ts`, empty `api/ data/ domain/`)
- `Backend/prisma/schema.prisma`, `prisma/migrations/` -- add `NotificationLog`; `prisma.config.ts` -- exclude the `pgboss` schema
- `Backend/src/shared/config/` -- add provider credentials, template names, channel order; production `stub` refusal already exists in `load-config.ts`
- `Backend/src/shared/health/health.service.ts`, `health.dto.ts` -- `queue` is hard-coded `'not configured'`; becomes a real check
- `Backend/src/shared/redaction/` -- redactor to mask recipients
- `Backend/src/shared/phone/` -- phone normaliser (Story 1.3) for recipients
- `Backend/src/shared/ids/` -- UUID v7
- `Backend/eslint.boundaries.js` -- provider SDK restricted to `notifications`
- `Backend/test/support/` -- throwaway DB harness for the integration test
- `.env.example` -- add names

## Tasks & Acceptance

**Execution:**
- [x] `Backend/package.json` -- add `pg-boss` (current major pinned) and `nodemailer` -- queue and email
- [x] `Backend/prisma/schema.prisma` + migration -- `NotificationLog`; `prisma.config.ts` excludes `pgboss` -- AC2
- [x] `Backend/src/shared/config/` -- provider credentials, template names, channel order, queue settings; `.env.example` names -- AC4
- [x] `Backend/src/modules/notifications/` -- queue service starting pg-boss, `NotificationsService.send`, template registry and validation, `ChannelAdapter` interface -- AC1, AC3
- [x] `Backend/src/modules/notifications/` -- adapters `whatsapp`, `sms` (per decision), `email`, `stub` with outbox and console marker -- AC4, AC6
- [x] `Backend/src/modules/notifications/` -- `notification.send` handler: retry with backoff, fallback to the next channel, one log row per attempt, idempotency -- AC5
- [x] `Backend/src/shared/health/` -- queue reachability, 503 when unreachable -- AC1
- [x] `Backend/src/modules/notifications/` -- `wa.me` link helper with Ghana and special-character tests -- AC7
- [x] `Backend/eslint.boundaries.js` + README -- provider SDK boundary; README notes the WhatsApp template dependency -- AC3, AC4
- [x] Tests -- matrix rows; integration test using the stub outbox to assert a sent code is received; recipient and code never appear in logs -- AC5 to AC8

**Acceptance Criteria:**
- Given the API starts, when the module initialises, then pg-boss runs in its own `pgboss` schema and `/health` reports the queue reachable
- Given WhatsApp fails, when the handler runs, then it retries, falls back to SMS and writes one log row per attempt
- Given `NODE_ENV=production` with `stub` enabled, when the app boots, then it refuses to start

## Implementation Notes

Commit as you go, one logical change per commit in dependency order (dependencies, migration, config, queue and service, adapters, handler, health, helper, tests and docs), each passing lint and `tsc` on its own, Conventional Commits, no AI attribution. Do not leave all changes for one final commit. Never push.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| Missing template yields an empty message that is logged `sent` | medium | patch | `buildMessage` falls back to `''`; the attempt is marked sent and blocks fallback |
| `/health` awaits `ensureStarted()` outside the 2s timeout | medium | patch | `isReachable` can wait up to the 5s connection timeout before answering 503 |
| Failed queue start leaves a half-started pg-boss and an unclosed pool | low | patch | `ensureStarted` clears `starting` but never stops the boss |
| `retryDelayMax` fixed at 300 while the delay is configurable | low | patch | a delay above 300 makes pg-boss reject every send |
| `NOTIFICATION_ADAPTER=","` boots with zero channels | medium | patch | every send then fails at runtime |
| `SMTP_USER` without `SMTP_PASSWORD` boots | low | patch | auth attempted with an undefined password |
| SMS counts a 2xx with no or unknown body as delivered | medium | patch | `assertProviderSuccess` only fails on a non-success string, so a failed SMS blocks fallback |
| Tests: reset-code WhatsApp template mapping and payload; real-DB repository idempotency; job options; `recipient` redaction key; missing template; new config validation | medium | patch | verification-gap evidence: each guard can be deleted with no test failing |
| `shared/health` imports `NotificationsService` from `modules/` | low | defer | layering inversion; move the queue to a shared infrastructure module when a second job-owning module arrives |
| No tests for the email channel in the registry or the `QueueService` restart path | low | defer | secondary channel and recovery path; add with the first real consumer (Story 1.5) |
| No throttle or de-duplication on `send` | medium | defer | abuse control belongs with the login-code endpoint in Story 1.5 |
| Retried send after `markSent` failure can duplicate a code | low | rejected | at-least-once delivery is documented in the README |
| Same-attempt redelivery sends nothing | low | rejected | the idempotency the spec requires |
| Health returns 503 when only the queue is down | low | rejected | the spec requires it |
| No standalone worker entry or worker-disabled warning | low | rejected | the spec places workers in the API process; the flag is a test setting |
| Code and recipient stay in the job payload for retention | low | rejected | the spec allows it and the README states it |
| `pg-boss` import not restricted, `@types/nodemailer` pairing, surrogate-pair trim, non-string param guard, retention of `notification_logs`, pool sizing, migration_lock comment | low | rejected | speculative or cosmetic; tsc passes |
| `prisma.config.ts` does not exclude `pgboss` | false | rejected | Prisma manages only `public`; `migrate diff` with the pgboss schema reports no drift |

## Verification

**Commands:**
- `cd Backend && npm run lint && npm run lint:size && npm run build && npm run test:unit && npm run test:integration` -- expected: all pass
- `cd Backend && npm run openapi:generate` -- expected: spec unchanged or committed regeneration
