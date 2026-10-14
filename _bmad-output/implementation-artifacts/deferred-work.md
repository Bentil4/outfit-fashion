## Deferred from: code review of story 1.1 scaffold, commit 3ecbaa7 (2026-10-12)

- `pgboss` schema exclusion from Prisma drift checks is only stated in Backend/README.md, not configured. Unverified, medium if true. Settle in Story 1.4 when the pgboss schema exists: run `prisma migrate diff` against a DB containing it.
- Angular SSR has no `**` route, so an unknown URL may throw NG04002 during SSR and return 500 instead of a 404 page. Unverified, medium if true. Settle by requesting `/nope` against the built SSR server. Belongs with the error pages in Story 1.2 or 1.5.
- Frontend/angular.json `security.allowedHosts` is `["localhost"]`. Any staging or production host will be rejected by SSR. Add the real hosts in the deployment story.
- Backend/eslint.boundaries.js: no rules for `src/openapi/**`, `cli/**`, `test/**`; no fixture for a bare `'../catalog'` or `'../catalog/data'` specifier. Unverified, medium if true. Settle by adding those fixtures to Backend/test/boundaries/boundaries.spec.ts.
- No test pins the Frontend storefront/admin `no-restricted-imports` rules or `RenderMode.Client` for `/admin`. The CI bundle grep only partly covers this. Add a lint fixture spec and a server-route assertion.

## Deferred from: build of story 1.3 (2026-10-13)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-identity-sessions-first-admin.md`
  summary: Public state-changing routes skip the CSRF header check, which would allow login CSRF once a public login POST exists.
  evidence: The guard returns early for `@Public()`. No public POST route exists until Story 1.5; decide the login CSRF approach there (for example an Origin check).
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-identity-sessions-first-admin.md`
  summary: No maximum password length, so very long passwords go straight to argon2.
  evidence: Only the CLIs set passwords today. Add the bound to the shared password-rule validator when Stories 1.5 to 1.8 expose HTTP password endpoints.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-identity-sessions-first-admin.md`
  summary: `users.email` uniqueness is case-sensitive in the database; only application code lowercases emails.
  evidence: All writers lowercase today. Add a `lower(email)` unique index with Story 1.8, which adds staff creation.

## Deferred from: build of story 1.4 (2026-10-13)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-4-notification-delivery-foundation.md`
  summary: `shared/health` imports `NotificationsService` from `modules/notifications`, inverting the shared-kernel layering.
  evidence: Verified in `HealthService`/`HealthModule`. Move the pg-boss owner into a shared infrastructure module when a second module (orders, payments) needs its own jobs.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-4-notification-delivery-foundation.md`
  summary: No unit tests for the email channel in the adapter registry or the `QueueService` lazy-restart path.
  evidence: Verification-gap review. Add a registry and handler spec for email and a `QueueService` spec with a fake pg-boss with the first real consumer (Story 1.5).
- source_spec: `_bmad-output/implementation-artifacts/spec-1-4-notification-delivery-foundation.md`
  summary: `NotificationsService.send` has no per-recipient throttle or de-duplication window, so a buggy or abusive caller can enqueue unbounded paid messages.
  evidence: Edge-case review. Add abuse control with the login-code endpoint and its rate limiter in Story 1.5.

- source_spec: none
  summary: Story 1.5 frontend: `/admin/login` and `/admin/login/verify` pages (UX-DR27, 77, 78, 87), sessionStorage pending-login state, resend countdown, admin route guard with redirect-after-login, HttpContext `X-User-Activity` flag.
  evidence: Split from Story 1.5 on 2026-10-13 so the backend auth API can ship and be reviewed first; the pages need the generated client from that API.
- source_spec: none
  summary: Story 1.5 forced-password-change screen ("Choose a new password") for users with `mustChangePassword`.
  evidence: Split from Story 1.5 on 2026-10-13; the backend restricted-session enforcement ships first, the screen follows with the login pages.

## Deferred from: build of story 1.5 backend (2026-10-14)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-auth-api-password-and-code.md`
  summary: The per-IP rate limiter keys on `request.ip` with no `trust proxy` setting, so behind a reverse proxy all clients share one bucket.
  evidence: `RateLimitGuard` uses `request.ip`. Set `trust proxy` for the chosen host at deployment and add a test of the forwarded-address behaviour. The same in-memory limits (IP limiter and the unknown-identifier lockout counters) reset on restart and are not shared across instances; move them to the database if more than one API instance runs.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-auth-api-password-and-code.md`
  summary: Public state-changing routes now require the `X-Requested-With` header, so the future Paystack webhook would be rejected.
  evidence: `AccessGuard` applies the CSRF check to `@Public()` writes. Exempt the webhook route explicitly when it is added (Epic 4) and test it.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-auth-api-password-and-code.md`
  summary: Consumed and expired `auth_codes` rows are never purged, and the user foreign key is `ON DELETE RESTRICT`.
  evidence: No cleanup exists. Add a scheduled purge when job ownership moves to a shared infrastructure module (see the Story 1.4 health-layering item).

## Deferred from: build of story 1.5b (2026-10-14)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-5b-sign-in-pages-and-route-guard.md`
  summary: The "Forgot password?" link on `/admin/login` points at `/admin/login/forgot`, which has no route until Story 1.6.
  evidence: The login page renders the link as specified; following it before 1.6 lands does not reach a page. Add the forgot and reset routes in Story 1.6.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5b-sign-in-pages-and-route-guard.md`
  summary: The resend countdown restarts at 30 seconds on every visit to the code step, including after a reload.
  evidence: Pending state stores only the token and masked phone, so the sent time is unknown. The API's 429 `retryAfterSeconds` corrects the countdown on the first early resend.

## Deferred from: build of story 1.6 (2026-10-14)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-reset-password-by-whatsapp-code.md`
  summary: The user is not told, on WhatsApp or SMS, that their password was changed and their sessions were ended.
  evidence: Not in the story. Add an `auth.password-changed` message template and send it from the reset (and change-password) transaction path when message templates are next extended.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-reset-password-by-whatsapp-code.md`
  summary: `forgot` pads every response to a 400 ms minimum, so a slow send for a known account could exceed it and show a timing difference.
  evidence: The send only enqueues a job today, so it stays well under the floor. If it ever approaches it, queue the send without awaiting it or pad to a higher ceiling.

## Deferred from: build of admin shell navigation (2026-10-14)

- source_spec: `_bmad-output/implementation-artifacts/spec-admin-shell-navigation.md`
  summary: The shell sits inside `<main id="main-content">`, so the skip link lands before the navigation instead of after it.
  evidence: The root `app.html` owns `<main>`. Moving the shell outside it needs the root layout to hand `<main>` to the routed page.
- source_spec: `_bmad-output/implementation-artifacts/spec-admin-shell-navigation.md`
  summary: Epic 1 context says the left rail starts at 1024px, the spec and UX behavior table say 768px; the shell follows the spec.
  evidence: Rail breakpoint is the Tailwind `md` (768px). Reconcile the epic context text.
- source_spec: `_bmad-output/implementation-artifacts/spec-admin-shell-navigation.md`
  summary: Staff see the Today page; the owner has not confirmed whether it hides money totals from staff.
  evidence: The permission matrix in `admin/access/access-matrix.ts` is marked [OPEN]. Revisit when the Daily review story builds the page.
