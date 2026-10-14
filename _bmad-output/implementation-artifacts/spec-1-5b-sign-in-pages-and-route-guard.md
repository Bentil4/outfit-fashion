---
title: '1-5b Sign-in Pages, Route Guard and Client Plumbing'
type: 'feature'
created: '2026-10-14'
status: 'in-review'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '64deb01c179b77067ceb34149df84b621da56e83'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/EXPERIENCE.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-1-5-auth-api-password-and-code.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The sign-in API exists but the browser has no way to use it: there is no `/admin/login` page, no code step, no guard on `/admin/**`, and the API client cannot send the CSRF and activity headers. Nobody can sign in end to end.

**Approach:** Add the login and verify pages, an auth state service, a route guard with redirect-after-login, and Angular `HttpClient` plumbing (regenerate the API client with the Angular client, add CSRF and `X-User-Activity` interceptors driven by an `HttpContext` flag). This is the frontend half of Story 1.5, scope A only: admin shell navigation (B) and the forced "Choose a new password" screen (C) stay deferred (see `deferred-work.md`).

## Boundaries & Constraints

**Always:** Angular `HttpClient` through the regenerated client (`@hey-api/client-angular`); never edit generated files. State-changing requests carry the CSRF header; requests the user initiates set the `HttpContext` activity flag, which adds `X-User-Activity`; background requests never set it. `/admin/login` shows "Email or phone" (`autocomplete="username"`), "Password" (`autocomplete="current-password"`, show/hide text button, paste allowed), a "Forgot password?" link and one primary "Sign in" button. A failed login shows the alert banner with the API message, keeps the typed identifier, and moves focus to the error summary; a locked account shows the API's lockout message. `/admin/login/verify` shows one numeric field "WhatsApp code" (`type="text"`, `inputmode="numeric"`, `autocomplete="one-time-code"`, `pattern="[0-9]*"`, paste allowed, not six boxes) and "Sent to WhatsApp on 024 *** 4567"; a wrong code shows an inline `role="alert"` "That code is not right." and returns focus to the field; "Send a new code" is disabled 30 seconds with a countdown announced once through the polite region, then "You can ask for a new code now." Pending login state (pending token and masked phone) lives in `sessionStorage` inside try/catch with an in-memory fallback so reload, Back or switching apps resumes at the code step; passwords are never stored. A guard sends an unauthenticated visitor of any `/admin/**` route except the login routes to `/admin/login`, keeping the intended route; the redirect target is accepted only if it is an `/admin/` path (no open redirect). Components follow CLAUDE.md (standalone, OnPush, signals, separate `.html`, reactive forms, interfaces in model files, Spartan first, semantic HTML) and the Story 1.2 base components and live regions. Axe reports no violations; fully keyboard-operable; no cognitive test (paste allowed).

**Decisions:** Scope A only. The activity flag uses Angular `HttpContext`, which required switching the client generator from `@hey-api/client-fetch` to `@hey-api/client-angular`. Dev server proxies `/api` to the API so cookies are same-origin.

**Stack (human-approved 2026-10-14):** The story ships as three stacked PRs, each branched from the one below and independently building and passing tests: (1) `feat/story-1-5b-1-http-client-plumbing`, base `develop`: generator switch, regenerated client, CSRF and activity interceptors, `provideHttpClient`, dev `/api` proxy, with tests; (2) `feat/story-1-5b-2-sign-in-pages`, base 1: auth service, pending-login storage, microcopy, login and verify pages and their routes, with tests; (3) `feat/story-1-5b-3-route-guard`, base 2: auth guard with safe redirect-after-login, route wiring, Playwright flow with axe, README notes, and the sprint-status update (only here).

**Never:** Admin shell navigation, role-hidden items, placeholder admin routes (B); the forced password-change screen (C); idle timeout behavior (Story 1.7); a password-reset flow (Story 1.6); storing a password or session token in browser storage; client-side business or permission rules.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Login ok | correct credentials | navigates to `/admin/login/verify` with masked phone shown; pending state saved | N/A |
| Login bad | API 401 | alert banner with the message; identifier kept; focus on error summary | N/A |
| Login locked | API lockout reply | alert banner with the lockout message | N/A |
| Verify ok | correct code | session cookie set by API; navigates to the intended route or `/admin` | N/A |
| Verify bad | API 401 | inline alert "That code is not right."; focus returns to the field | At attempt limit the API requires a fresh login; return to the login page |
| Resend | within 30 s | button disabled with countdown, announced once | API 429 `retryAfterSeconds` honoured |
| Reload on verify | pending state present | stays on the code step | Missing or expired state: back to login |
| Guarded route | no session | redirect to `/admin/login`, intended route kept | N/A |
| Unsafe redirect | `redirect=https://evil.example` | ignored; goes to `/admin` | N/A |
| sessionStorage blocked | storage throws | in-memory fallback, flow still works | No error shown |
| Activity flag | user-initiated call vs background call | header on the first only | N/A |

</frozen-after-approval>

## Code Map

- `Frontend/src/app/admin/admin.routes.ts`, `app.routes.ts` -- lazy admin group with one placeholder `Overview`; add `login` routes and the guard
- `Frontend/src/app/app.config.ts` -- providers; add `provideHttpClient` with interceptors
- `Frontend/src/app/api-client/` -- generated; regenerate with the Angular client. `package.json` script `api:generate` selects the client
- `Frontend/src/app/core/` -- announcer, live regions, route focus, title strategy; new auth and http code goes here or in `admin/auth/`
- `Frontend/src/app/shared/components/` -- `button`, `text-input`, `error-summary`, `banner`, `icon-button`; reuse them
- `Frontend/src/app/shared/constants/microcopy.ts` -- shared strings; add the sign-in messages
- `Frontend/e2e/` -- Playwright with axe (`axe.ts`); API calls mocked by route interception
- `Frontend/angular.json` -- dev server options; add the `/api` proxy
- `Backend/openapi/openapi.json` -- contract: `auth/login`, `verify`, `resend-code`, `logout`, `me`, `keepalive`, `change-password`
- `Frontend/eslint.config.js` -- storefront and admin import boundaries

## Tasks & Acceptance

**Execution:**
- [x] `Frontend/package.json` + `src/app/api-client/` -- switch `api:generate` to `@hey-api/client-angular`, regenerate, commit generated code separately
- [x] `Frontend/src/app/core/http/` -- CSRF interceptor, `HttpContext` activity token and interceptor, providers in `app.config.ts`, dev proxy for `/api`
- [x] `Frontend/src/app/admin/auth/` -- auth service (signals, `me`, login, verify, resend, logout), pending-login storage with in-memory fallback, models
- [x] `Frontend/src/app/admin/auth/login/` and `verify/` -- pages, forms, banners, error summary, countdown, focus handling
- [x] `Frontend/src/app/admin/` -- auth guard with safe redirect-after-login; routes wired, login routes unguarded
- [x] `Frontend/src/app/shared/constants/microcopy.ts` -- sign-in strings
- [x] Tests -- unit tests for guard, interceptors, auth service and pending storage; page tests with a fake service; Playwright with mocked API and axe on both pages at 320px; matrix rows
- [x] `README.md` / `Frontend/README.md` -- note the `/api` proxy and the regenerated client

**Acceptance Criteria:**
- Given an unauthenticated visitor, when they open `/admin`, then they land on `/admin/login` and return to `/admin` after signing in
- Given the code step, when the page reloads, then it resumes at the code step with the masked phone shown
- Given a user-initiated API call, when it is sent, then it carries `X-Requested-With` (for writes) and `X-User-Activity`, and a background call carries neither activity nor a forged one

## Implementation Notes

Build the three stack slices in order. Create the branch for slice 2 from the tip of slice 1, and slice 3 from the tip of slice 2, committing each slice before starting the next. Each slice must build and pass lint and its tests on its own. Never push.

Commit as you go, one logical change per commit in dependency order (generator switch and regenerated client, http plumbing, auth service and storage, pages, guard and routes, microcopy, tests, docs), each passing lint and the build on its own, Conventional Commits, no AI attribution. Do not leave all changes for one final commit. Never push.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| Guard covers only the `''` child, so an unknown `/admin/**` URL never reaches it | medium | patch | `admin.routes.ts` attaches `authGuard` to one group with one child; an unmatched URL falls out of the router instead of redirecting to sign in |
| Resend failing with `login_expired` or `restartRequired` leaves the user on a dead code step | medium | patch | `handleVerifyFailure` restarts sign-in, `resend()` only shows a banner |
| Double click on "Send a new code" sends two resend calls | low | patch | no in-flight guard in `resend()` |
| Wrong-code message is not linked to the field and stays after editing | medium | patch | the story requires errors linked through `aria-describedby`; the alert `<p>` has no id reference |
| Tests: successful resend (component and service), `login_expired` and restart paths, sign-in notice banner, navigate options, odd redirect inputs | medium | patch | verification-gap evidence; each branch can be deleted with no test failing |
| `SdkOutcome` declared in `auth-result.ts` instead of a model file | low | patch | CLAUDE.md folder rule |
| `signOut` is untested and leaves the remembered identifier in memory | low | patch | the singleton keeps an email or phone after sign-out |
| `submitting` stuck after a rejected call | low | rejected | the generated client returns an error outcome for HTTP failures; a rejection is a programming error |
| A failed `/me` (offline or 5xx) is treated as signed out | low | rejected | redirecting to sign in is the safe failure |
| SSR and hydration problems with the cooldown timer and guard | false | rejected | the admin group is `RenderMode.Client`, so neither runs on the server |
| Signed-in users can reach the login pages | low | rejected | harmless; the spec does not ask for a redirect |
| Countdown drift in background tabs, 30s restarts on reload | low | rejected | reload restart is logged in `deferred-work.md`; API 429 corrects early resends |
| "Forgot password?" link has no route yet | low | rejected | the story requires the link; Story 1.6 adds the page (logged in `deferred-work.md`) |
| Banner and summary repeat the message, title and heading differ, password toggle label swap, no busy state, duplicate `/me` calls | low | rejected | required by the story's acceptance criteria or cosmetic |
| Generated client and dependency change missing from the diff | false | rejected | the diff excludes `*.gen.ts` and the lockfile by design; `api:generate` leaves no diff |

## Verification

**Commands:**
- `cd Frontend && npm run lint && npm run lint:size && npm test -- --no-watch && npm run build && npm run verify:no-dev-chunks` -- expected: all pass
- `cd Frontend && npx playwright test` -- expected: smoke, components and sign-in tests pass
- `npm run api:generate` (from `Frontend/`) -- expected: no uncommitted diff afterwards
