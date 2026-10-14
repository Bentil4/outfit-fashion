---
title: 'Admin Shell Navigation, Role-Hidden Items and Access Screen'
type: 'feature'
created: '2026-10-14'
status: 'done'
baseline_commit: '48cfc384a7f114d2a1f939646b466aadb6605800'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/EXPERIENCE.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/DESIGN.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-1-5b-sign-in-pages-and-route-guard.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A signed-in user lands on a bare "Admin" heading with no navigation, no sign-out and no sense of what their role can reach. Unknown admin URLs show "Page not found", and a staff member typing an admin-only URL gets nothing sensible.

**Approach:** Add the admin shell (Story 1.5 part B, UX-DR27, UX-DR82, UX-DR83): a bottom tab bar on mobile (Orders, Products, Today, More) and a left rail on larger screens, role-hidden items driven by `auth/me`, one shared permission matrix, a "You do not have access to this page." screen, lazy placeholder routes for every admin route, and a sign-out control. No business behavior lives in the placeholders.

## Boundaries & Constraints

**Always:** Navigation is a semantic `<nav>` with a label; items are 44px minimum with an icon and a visible text label; the active item uses `primary-fixed` and `aria-current="page"`. Items the role may not use are not rendered at all (hidden, not disabled). Staff see Orders, Products, Stock, Today; admin also sees Settings (the hub for homepage, lookbook, discounts, delivery areas, stockrooms, newsletter, users). One permission matrix in one shared place maps each admin route to the roles allowed, is marked [OPEN] pending owner confirmation, and drives both the navigation and a route guard; the server remains the real enforcement. A direct URL the role may not open stays on that URL and shows "You do not have access to this page." with the heading and a link home; it does not redirect. Every admin route in UX-DR83 exists as a lazy placeholder (page title and `h1` only): `/admin/orders`, `/admin/orders/:id`, `/admin/daily`, `/admin/products`, `/admin/products/new`, `/admin/products/:id`, `/admin/stock`, `/admin/homepage`, `/admin/lookbook`, `/admin/lookbook/:id`, `/admin/discounts`, `/admin/delivery-areas`, `/admin/stockrooms`, `/admin/newsletter`, `/admin/users`, `/admin/settings`. The shell wraps only authenticated admin routes, not the login pages. A sign-out control calls the logout endpoint, clears client auth state and returns to `/admin/login`. The existing route-focus, titles, skip link and live regions keep working inside the shell. Components follow CLAUDE.md (standalone, OnPush, signals, separate `.html`, interfaces in model files, Spartan first, semantic HTML) and the Story 1.2 base components; axe clean at 320px, 768px and 1280px; keyboard-operable; focus ring on every item.

**Decisions:** Two stacked PRs, each branched from the one below and passing on its own: (1) `feat/admin-shell-1-routes-and-access`, base `develop`: the shared permission matrix, a role guard, the access-denied page and the lazy placeholder routes, with tests; (2) `feat/admin-shell-2-navigation`, base 1: the shell layout (tab bar, left rail, More sheet), role-hidden items, active state, sign-out, Playwright with axe, sprint-status and deferred-work updates (only here). The bottom tab bar becomes the left rail at 768px (the UX behavior contract, UX-DR49); tablets get the rail. The "More" tab opens a Spartan sheet (not a new route) listing the destinations that do not fit the tab bar and Sign out. Spartan components are used where one fits (sheet, sidebar, tooltip); plain semantic `<nav>` otherwise.

**Never:** Business behavior inside placeholders; client-side permission rules as the only protection; disabled-but-visible nav items; the forced "Choose a new password" screen; idle timeout (Story 1.7); staff management (Story 1.8); new backend endpoints.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Staff nav | role `staff` | Orders, Products, Today, More (with Stock); no Settings | N/A |
| Admin nav | role `admin` | the staff items plus Settings | N/A |
| Hidden item | staff | admin-only items are not in the DOM | N/A |
| Admin-only URL | staff opens `/admin/users` | stays on the URL; "You do not have access to this page." and a link home | N/A |
| Allowed URL | admin opens `/admin/users` | placeholder page with its title and `h1` | N/A |
| Active item | on `/admin/orders/123` | Orders marked active with `aria-current="page"` | N/A |
| Sign out | user activates Sign out | logout called, state cleared, lands on `/admin/login` | Logout failure still clears local state and returns to sign-in |
| Unknown route | `/admin/nope` | existing guarded "Page not found" inside the shell | N/A |
| Login pages | `/admin/login` | no shell chrome | N/A |
| Breakpoint | below and at the rail breakpoint | tab bar below, left rail from the breakpoint | N/A |

</frozen-after-approval>

## Code Map

- `Frontend/src/app/admin/admin.routes.ts` -- guarded group with `Overview` and a guarded `**` not-found child; login routes unguarded
- `Frontend/src/app/admin/auth/auth.service.ts` -- `user` signal (`id`, `name`, `role`), `restoreSession`, `signOut`; `auth.guard.ts`
- `Frontend/src/app/admin/overview/`, `not-found/` -- placeholder and page-not-found patterns to reuse
- `Frontend/src/app/core/` -- announcer, live regions, route focus (focuses `main h1`), title strategy
- `Frontend/src/app/app.ts`, `app.html` -- root shell with skip link, `<main id="main-content">`, live regions
- `Frontend/src/app/shared/components/` -- `button`, `icon`, `icon-button`; `shared/models/icon.model.ts` (icon names: add the nav icons); `shared/ui/` Spartan sources (add sheet)
- `Frontend/src/styles/tokens.css` -- `primary-fixed`, tap-target and focus tokens; safe-area padding and sticky-bar rules in `base.css`
- `Frontend/e2e/sign-in.spec.ts`, `e2e/axe.ts` -- Playwright patterns with a mocked API
- UX: EXPERIENCE.md admin route table and navigation paragraph; DESIGN.md admin nav component

## Tasks & Acceptance

**Execution:**
- [ ] `Frontend/src/app/admin/access/` -- permission matrix (route to allowed roles, marked [OPEN]), role guard that renders the access-denied page in place, typed models
- [ ] `Frontend/src/app/admin/access-denied/` -- "You do not have access to this page." page
- [ ] `Frontend/src/app/admin/` -- lazy placeholder pages and routes for every UX-DR83 admin route, each with title and `h1`, guarded by role
- [ ] Tests (slice 1) -- matrix lookups, guard for staff and admin, each route resolves, titles
- [ ] `Frontend/src/app/admin/shell/` -- shell layout wrapping the authenticated admin routes: bottom tab bar, left rail, More sheet, active state, role-hidden items from the matrix, user name and sign-out
- [ ] `Frontend/src/app/shared/` -- nav icons added to the icon model and component
- [ ] Tests (slice 2) -- items per role, hidden items absent from the DOM, active item, sign-out, breakpoint behavior; Playwright with axe at 320px, 768px and 1280px, keyboard-only navigation, staff cannot reach admin-only URLs

**Acceptance Criteria:**
- Given a staff user, when the shell renders, then admin-only destinations are not in the DOM, and opening an admin-only URL shows "You do not have access to this page."
- Given any signed-in user, when they activate Sign out, then they land on `/admin/login` and cannot reach `/admin` without signing in again
- Given axe at 320px, 768px and 1280px, when the shell and an access-denied page are audited, then there are no violations

## Implementation Notes

Build the two stack slices in order, committing as you go: one logical change per commit in dependency order, each slice building and passing lint and its tests on its own, Conventional Commits, no AI attribution. Create the branch for slice 2 from the tip of slice 1. Never push.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|---------|---------|-------|----------|
| Role check runs once inside `loadComponent`; Angular caches the loaded component per route, so a role switch in one tab (sign out, sign in as another role) reuses the first role's page or access-denied screen, and the title resolver disagrees with it | high | patch | `access/role-access.ts` `loadPageForRole` reads `auth.user()` only when the loader first runs |
| `AuthService.signOut` awaits `logout` before clearing state; a network failure that throws leaves the user signed in and on the page | medium | patch | `auth.service.ts` `signOut`; matrix row "Logout failure still clears local state" |
| More-sheet links have no active state or `aria-current` for Stock and Settings on mobile | medium | patch | `more-sheet.html` links have no `routerLinkActive`; spec requires `aria-current="page"` on the active item |
| Keyboard e2e test uses `.focus()` and never presses Tab | medium | patch | `e2e/admin-shell.spec.ts` keyboard test |
| No test that a More-sheet link click or Sign out closes the sheet | low | patch | `more-sheet.spec.ts` and the e2e More test never assert the dialog is gone |
| `sign-out` icon added but unused | low | patch | only `icon.model.ts` and `icon-paths.ts` mention it |
| Skip link lands before the navigation because the shell sits inside the root `<main>` | medium | defer | already recorded in `deferred-work.md`; the fix is a root layout change |
| 1.6 status flip in `sprint-status.yaml` | false | rejected | uncommitted working-tree change that predates this work; no commit in the stack touches it |
| Sheet stays open when the viewport grows past 768px; double sign-out; hard-coded route count 16; nav paths not linked to the matrix at compile time; sheet has no description; nav landmark holds account text; two icon systems; redundant `data-state` effect | low | rejected | unlikely in everyday use and the fix adds branches, or lives in vendored Spartan code |
| Placeholder `h1` empty without `data.heading` | false | rejected | every route in `admin-page.routes.ts` sets `data.heading` from the matrix |
| Vendored sheet mixed into feature commits | false | rejected | vendored in its own commits `chore(frontend): vendor the Spartan sheet component` and `add ng-icons` |

## Verification

**Commands:**
- `cd Frontend && npm run lint && npm run lint:size && npm test -- --no-watch && npm run build && npm run verify:no-dev-chunks && npx playwright test` -- expected: all pass
