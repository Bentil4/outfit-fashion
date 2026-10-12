---
title: '1-2 Brand Theme, Base Components and Accessible App Shell'
type: 'feature'
created: '2026-10-12'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'fb6880592a42865b97638c680a35979e49c25648'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/DESIGN.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The Frontend still carries the neutral shadcn palette and placeholder `--brand-*` tokens, has no base components, and its shell is a bare `<router-outlet />`. Every later UI story needs the brand theme, accessible primitives and live regions.

**Approach:** Implement the DESIGN.md tokens as a Tailwind 4/Spartan light theme, add the base components and price pipe from Spartan `hlm` sources, and add an accessible shell (live regions, skip link, titles, route-change focus) shared by storefront and admin. Covers Story 1.2 ACs in `epics.md`.

## Boundaries & Constraints

**Always:** Light theme only. Tokens come from DESIGN.md hex values. Text and UI-boundary pairs meet 4.5:1 (3:1 large text and boundaries). Fonts are self-hosted, Plus Jakarta Sans 400/500/600/700 and Playfair Display 600/700, `font-display: swap`, plus a Noto Sans 400/500/600/700 latin-ext fallback limited by `unicode-range` to Ɛ, Ɔ, ɛ and ɔ (human-approved 2026-10-12). Money arrives as integer pesewas and the client never computes money rules. One persistent polite `role="status"` and one `role="alert"` region, written only by the announcement service. Components follow CLAUDE.md (OnPush, signals, separate `.html`, interfaces in model files, spartan.ng first).

**Decisions:** Base components are audited on a dev-only lazy route `/__components`, defined only when `isDevMode()` is true; CI asserts no `__components` chunk exists in the production `dist`. The full story ships as one spec. Standard: axe runs with the `wcag2a`, `wcag2aa`, `wcag21aa` and `wcag22aa` tags; the WCAG 2.2 criteria axe cannot detect (focus not obscured, target size) are covered by the PR checklist. Price format: decimals shown only when not whole, exact space character fixed and asserted in tests. This story ships the admin money input prefix only, no parsing; a later story must parse by string, never float multiplication. Breakpoints use range syntax, `(width < 768px)` and `(width >= 768px)`. Route changes never write to the live regions: focus on the heading is the announcement, and the title strategy only sets `document.title`.

**Never:** Dark theme, fonts or weights beyond those listed, extra shadows or gradients, `outline`/`outline-variant` as text colour, `outline: none` without a replacement, `user-scalable=no` or `maximum-scale=1`, a navigation bar or login UI (Stories 1.5+), toast component (Story 2.1), editing generated `api-client`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Price whole | `42000` pesewas | `GH₵ 420` | N/A |
| Price fraction | `42050` pesewas | `GH₵ 420.50` | N/A |
| Price zero | `0` pesewas | `GH₵ 0` | N/A |
| Price small | `5` pesewas | `GH₵ 0.05` | N/A |
| Price grouping | `1234500` pesewas | `GH₵ 12,345` | N/A |
| Price decimals | `50` pesewas | `GH₵ 0.50` | N/A |
| Price invalid | negative, non-integer, `null`, `undefined`, `NaN`, `Infinity`, string, `-0`, above `Number.MAX_SAFE_INTEGER` | renders nothing | Dev-mode error logged |
| Announce repeat | same text twice in a row within 1s | written once | N/A |
| Announce repeat later | same text after the region cleared or after 1s | cleared, then written again | N/A |
| Announce burst | several messages to one region within one animation frame | only the latest written | N/A |
| Announce both channels | status and alert in the same frame | each region gets its own message | N/A |
| Announce empty | empty or whitespace-only text | ignored | N/A |
| First load | initial page load | focus not moved; skip link is the first Tab stop | N/A |
| Query-only navigation | only query params or fragment change | focus not moved, nothing announced | N/A |
| Route without h1 | navigation to a view that still has no `h1` after the next render | focus falls back to `<main>` | Dev-mode error thrown |
| Icon button no name | missing, empty or whitespace-only accessible name | dev-mode error thrown | Fails loudly |
| Breakpoint | viewport 767px / 768px / 767.5px | `-mobile` headlines below 768 (767.5 included), desktop from 768 | N/A |

</frozen-after-approval>

## Code Map

- `Frontend/src/styles.css` -- neutral shadcn vars and placeholder `--brand-*` to replace with DESIGN.md tokens
- `Frontend/src/index.html` -- `lang="en"` becomes `en-GH`; viewport meta already safe
- `Frontend/src/app/app.ts`, `app.html` -- bare `RouterOutlet`; becomes the shell host
- `Frontend/src/app/app.config.ts` -- providers; add title strategy and focus handling
- `Frontend/src/app/{storefront,admin}/**` -- routes have `title`; h1 present; reuse, do not move
- `Frontend/src/app/shared/{components,pipes}`, `core/` -- empty; target locations for components, pipe, announcer
- `Frontend/src/test-setup.ts`, `eslint.config.js` -- `hlm-*` never upgrade in jsdom; selectors allow `app`/`hlm`
- `Frontend/e2e/smoke.spec.ts` -- axe pattern to extend
- DESIGN.md -- source of truth for tokens and component specs

## Tasks & Acceptance

**Execution:**
- [x] `Frontend/src/styles.css` + `src/styles/*.css` -- theme variables, typography, spacing, radius, single shadow, scrim, focus ring, safe-area padding, reduced-motion rules -- DESIGN.md tokens
- [x] Font glyph check -- confirm the installed `@fontsource` Latin subsets cover `₵` (U+20B5); if not, add a `unicode-range` or `latin-ext` for it, and `latin-ext` for names with Ɛ/Ɔ -- no fallback-font prices
- [x] `Frontend/package.json` -- self-hosted fonts (`@fontsource`, Latin subset only, body font preloaded, fallback metrics set to limit layout shift), Spartan `hlm` button/input/tooltip/alert sources via the CLI -- no CDN
- [x] `Frontend/src/app/shared/components/` -- button variants (primary, secondary, WhatsApp, destructive, disabled-with-reason), icon button (required trimmed name, tooltip), text input (required label, unique ids, error + hint `aria-describedby` removed when the error clears), banner alert/notice, error summary (nothing for zero errors, re-focused on each failed submit, links only to existing ids; focused, not live) -- UX-DR10 to 12, 20. Disabled-with-reason uses `aria-disabled="true"` plus `aria-describedby` for the reason and blocks the click in code, never native `disabled`. Long unbroken strings wrap (`overflow-wrap: anywhere`)
- [x] `Frontend/src/app/shared/pipes/price.pipe.ts` + admin money input prefix -- one shared pesewas formatter used by both, no client business rules
- [x] `Frontend/src/app/core/announcer.service.ts` + shell component -- persistent regions, de-duplication (about 1s window, clear-then-set re-announce), one-animation-frame burst collapse, text-only rendering (never `innerHTML`), typed UX-DR62 helpers
- [x] `Frontend/src/app/app.ts` / `app.html` / `src/index.html` -- skip link (focuses `<main>` directly, not swallowed by the router), `lang="en-GH"`, title via title strategy only, focus to h1 (`tabindex="-1"`) on path-changing client-side navigation: act only on `NavigationEnd`, wait for the next render before choosing the target, never on Cancel/Error, query/fragment-only changes, or first load
- [x] `Frontend/src/app/shared/constants/` + `docs/` -- microcopy constants (incl. "Delivery fee: confirmed by phone after you order"), contrast table, WCAG 2.2 PR checklist
- [x] Unit tests -- announcer, price pipe, viewport meta, no outline-as-text, token contrast, icon-button name; both live regions present in the DOM before any message (not inside control flow); focus-on-navigation with a fake router (first load, back/forward, same URL, query-only, cancelled, redirected, late-rendered h1, missing h1); price formatter exact strings for the full matrix; breakpoint range assertions at 767/767.5/768; text input `aria-describedby` and error-summary cases; contrast over composed component states (disabled, placeholder, error banner, WhatsApp button)
- [x] Playwright -- axe (tags per Decisions) on shell and the component page at 320px; keyboard behaviours: tooltip on focus and Escape, button activation, error-summary focus, disabled-with-reason reason reachable by keyboard; a `reducedMotion: 'reduce'` run on the component page (no slide or shimmer, no smooth scroll); a long-unbroken-string case with no horizontal overflow at 320px
- [x] `docs/` PR checklist -- manual NVDA and VoiceOver smoke steps for live regions and route change, since automation cannot cover them

**Acceptance Criteria:**
- Given any route, when it loads, then the skip link is the first Tab stop; when it changes by client-side navigation, then the title is set and focus moves to the heading
- Given prefers-reduced-motion, when overlays or skeletons appear, then no sliding or shimmer occurs
- Given the base-component page, when audited, then axe reports zero violations for the wcag2a/2aa/21aa/22aa tags and all controls work by keyboard

## Implementation Notes

Build order, one commit per layer so review stays tractable: (1) theme tokens and fonts, (2) announcer service and shell with focus handling, (3) base components and price pipe, (4) `/__components` page, docs and checklists, (5) Playwright and axe.

## Spec Change Log

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| ErrorSummary effect re-focuses on any `errors()` change after the first submit | medium | patch | effect reads `errors().length`, so it re-runs on every errors change while `focusRequest > 0` |
| Skip link `href="#main-content"` resolves to `/#main-content` under `<base href="/">` | medium | patch | pre-hydration or new-tab use on `/admin` navigates home |
| Reduced-motion rule not exercised by the e2e | medium | patch | skeleton is already `motion-safe:`; no stylesheet sets smooth scroll, so deleting the rule fails nothing |
| Route-change focus not tested through the real Router | medium | patch | unit tests fake `Router`; no e2e navigates client-side |
| MoneyInput cannot take an `inputId` | medium | patch | error summary cannot link to a money field |
| Module-global `uniqueId` counter | low | patch | SSR process counter keeps growing; ids differ from the client's. Use CDK `_IdGenerator` |
| `provideSpartanHlm()` vendored but not registered | low | patch | one-line provider; avoids overlay stacking bug under fixed bars |
| WCAG checklist misstates 2.5.8 (24px AA, not 44px) and 2.4.13 (AAA) | low | patch | doc correction |
| Duplicate `track error.fieldId` | low | patch | two errors on one field share a key; use `$index` |
| Stock-conflict helper asserted only non-empty | low | patch | exact string untested |
| Latin-ext faces cover only U+20B5, so Ɛ/Ɔ fall back to a system font | medium | intent_gap (escalated, see presentation) | the Font glyph task cannot be met with these fonts; reverting 3,600 lines for it would be disproportionate, so the human decides |
| IconButton renders a nameless button in production | low | rejected | dev-mode throw is what the matrix specifies; `label` is a required input |
| `playwright test` alone fails without `build:dev` | low | rejected | the documented `npm run e2e` builds both; plain playwright also needed a prior build |
| `loadMore` not pluralized, cart `subtotal .`, negative counts | low | rejected | UX-DR62 strings; inputs come from typed callers |
| Announcer rAF paused in hidden tabs | low | rejected | admin announcements matter to an active tab |
| Windows path compare, `includes('shared/ui')` over-match, `.map` not scanned | low | rejected | dev-tooling nits, fix adds branches |
| Unused vendored `alert` | low | rejected | the spec asks for the Spartan alert source |
| `autocomplete` guidance, whitespace-only error, `body overflow-wrap`, latin-ext preload | low | rejected | speculative or later-story concerns |
| Spec-text tests, `live-regions` timers, vacuous `theme.spec` assertions | low | rejected | covered by e2e computed-style tests; cleanup is cosmetic |
| `/admin` title assertion depends on code outside the diff | false | rejected | `admin.routes.ts` already sets `title: 'Admin \| Outfit Fashion'` |

## Verification

**Commands:**
- `cd Frontend && npm run lint && npm run lint:size && npm test -- --no-watch && npm run build` -- expected: all pass
- `cd Frontend && npx playwright test` -- expected: smoke and axe pass
