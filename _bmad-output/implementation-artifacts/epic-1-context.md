# Epic 1 Context: Foundation and Secure Admin Access

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Scaffold the whole product (Angular frontend, NestJS API, PostgreSQL, generated API client, CI), establish the brand theme and an accessible app shell, and deliver secure access for the boutique team. The owner and staff sign in with a password plus a WhatsApp code (SMS fallback), reset passwords, are signed out after 30 idle minutes, and the admin manages staff accounts. There is no public sign-up. Every later epic builds on this base.

## Stories

- Story 1.1: Greenfield Scaffold, Local Environment and CI
- Story 1.2: Brand Theme, Base Components and Accessible App Shell
- Story 1.3: Identity Module, Sessions and First Admin
- Story 1.4: Notification Delivery Foundation
- Story 1.5: Sign In with Password and WhatsApp Code
- Story 1.6: Reset Password by WhatsApp Code
- Story 1.7: Idle Timeout and Session Expiry Warning
- Story 1.8: Manage Staff Accounts

## Requirements & Constraints

- Login is email or phone plus password, then a one-time WhatsApp code as a second step; SMS is the configured fallback. Password reset uses the same code channels.
- Sessions end automatically after 30 minutes of inactivity. Login lockout is 15 minutes after repeated failures (threshold set in config).
- Roles are `admin` (full access) and `staff` (orders, stock, products; no users, settings, money totals, refunds). The staff versus admin permission matrix is still an open question: keep it in one shared place.
- Every state-changing action on users, roles and sessions is audit-logged with who and when.
- Failed logins return one identical generic error; reset requests give identical responses for known and unknown accounts.
- Security: HTTPS, hashed passwords, rate limits on login and code endpoints, no personal data or secrets in logs.
- Accessibility: WCAG 2.1 AA with zero axe violations. Layouts must work from 320px up. Admin must be usable on a phone.
- WhatsApp template approval is an open external dependency: use the stub or SMS adapter until approved.

## Technical Decisions

- Modular monolith: every Prisma model is owned by one module and cross-module access goes only through service interfaces. ESLint boundaries enforce this in CI. Modules: catalog, stock, orders, payments, notifications, customers, identity, content, media, settings, plus a shared kernel (money, ids, errors, config, audit, redaction).
- Stack: Angular 22.x (standalone, signals, Spartan.ng + Tailwind), NestJS 11.x (recheck 11 vs 12 at scaffold), Prisma pinned to 7.x, PostgreSQL as the only datastore, pg-boss for jobs (own `pgboss` schema, excluded from Prisma drift). Local run is Docker Compose with PostgreSQL and MinIO.
- Raw SQL is allowed only in guarded `stock` updates and in hand-written SQL inside committed migrations. No manual schema edits.
- Config is env-var only through one typed config service that fails fast at boot. No `process.env` outside it, and `.env.example` holds names only. Production boot must refuse the `stub` notification adapter.
- Conventions: UUID v7 ids, E.164 phones (Ghana normaliser in shared), `timestamptz`, money in integer pesewas (`*Pesewas`), camelCase API fields, tables snake_case plural. Errors use the envelope `{ code, message, details? }` from a global filter, and a global validation pipe whitelists and forbids unknown properties.
- REST under `/api/v1`, OpenAPI committed to the repo, and an Angular client generated into `Frontend/src/app/api-client/` that is never hand-edited. CI fails if the spec or client is stale.
- One Angular app with two lazy route groups: `''` (storefront, SSR) and `/admin` (client-rendered only). Admin code must stay out of the storefront initial bundle.
- Auth: server-side sessions in PostgreSQL via an HTTP-only, Secure, SameSite cookie, no JWT. Roles are read from the database on every request. Passwords use argon2id. A global default-deny guard rejects routes without `@Roles(...)` or `@Public()`. CSRF uses a custom header on state-changing requests. Password verification returns a pending-login token, and only a correct code creates the session. Codes are stored hashed, single use, with one active code per user and purpose, and attempt limits are stored in the DB.
- The first admin comes only from the `create-admin` CLI (`reset-admin` for emergencies). Users are never hard-deleted, deactivation revokes sessions at once, and the last active admin cannot be demoted or deactivated. `users.mustChangePassword` restricts a new staff session until the password is changed. One shared password-rule validator serves reset, forced change and staff creation.
- Idle timeout is enforced server-side. Only requests carrying the `X-User-Activity` header and `POST /auth/keepalive` advance `lastSeenAt`. Background polling does not. The client warning at 28 minutes is derived from the server expiry value.
- Notifications: other modules call `NotificationsService.send(templateKey, recipient, params)` only. It enqueues a job, and channel adapters (whatsapp, sms, email, stub) sit behind one interface with WhatsApp first and SMS as fallback. `NotificationLog` stores masked recipients and never message bodies or codes. Failures never throw into the caller. A `wa.me` link helper exists.
- Audit log is append-only (DB trigger blocks UPDATE and DELETE) and written through one shared helper in the same transaction as the change. It never carries password hashes, codes or tokens.
- Shared redactor masks name, phone, address and secrets in logs and Sentry. Logs are structured JSON with a request id. `GET /api/v1/health` reports database and queue status.
- Tables created in this epic: `users`, `sessions`, `audit_logs` (1.3), `notification_logs` (1.4), `auth_codes` (1.5).

## UX & Interaction Patterns

- Theme from the design tokens: terracotta primary, light theme only. Playfair Display for headlines and Plus Jakarta Sans for body. 16px minimum for body and inputs. 44px minimum tap targets (48px for primary buttons and inputs) and a 2px focus ring. Outline colours are never used as text colour.
- App shell has exactly one persistent polite `role="status"` region and one assertive `role="alert"` region, written only by an announcement service. It also has a skip link, `lang="en-GH"`, per-route titles and focus moved to the heading on route change.
- Money displays as `GH₵ 420` (pesewas converted only for display). The client computes no business rules.
- Forms have visible labels, the word "required", inline errors linked by `aria-describedby`, and a focused top error summary. Entered data is never cleared on error. No cognitive tests: paste is allowed and the code is one numeric field, not six boxes.
- The admin shell has a bottom tab bar on mobile (Orders, Products, Today, More) and a left rail at 1024px+. Items a role cannot use are hidden, not disabled, and a direct URL shows "You do not have access to this page."
- Idle warning is an `alertdialog` that offers "Stay signed in" (initial focus, Esc maps to it) and "Sign out now". Destructive confirmations put the safe button first.
- Microcopy is plain English with no exclamation marks, emoji or urgency language. The string "Delivery fee: confirmed by phone after you order" is defined once as a shared constant.

## Cross-Story Dependencies

- 1.1 comes first: scaffold, config, error envelope, boundaries, test harness, CI. All stories depend on it.
- 1.2 (theme, inputs, live regions, shell) is needed by every UI story (1.5 to 1.8).
- 1.3 provides users, sessions, guard, CSRF, lockout, audit helper and the phone normaliser, which 1.4 to 1.8 reuse.
- 1.4 provides notifications, which 1.5 and 1.6 need to send codes.
- 1.5 creates `auth_codes`, the login pages, the keepalive contract stub and the `X-User-Activity` flag. 1.6 and 1.7 extend them, and 1.6 and 1.8 reuse the 1.5 password-rule validator.
- 1.8 is the only place that sets `mustChangePassword`. 1.5 enforces it.
- Later epics: 1.7 remembers the intended route for Story 2.7 draft restore. The Epic 5 events polling must not advance the idle timer. Story 2.1 adds the toast component. Admin route placeholders created in 1.5 are filled by later epics.
