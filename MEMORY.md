# Project Memory — Outfits Fashion Boutique

Running log of conversations and decisions. Append a new entry after each session or major decision.

## Project facts
- Fashion boutique e-commerce site. Frontend: Angular (22+, Signals, SSR, Spartan.ng + Tailwind). Backend: NestJS.
- Working name: "Maison Outfits" (placeholder, unconfirmed). Style assumed: warm luxury; cream / sage / soft charcoal; Playfair Display + Inter.
- Payments: Stripe-ready (Payment Element behind a `PaymentGateway` interface; mock adapter until backend exists).
- Planning method: BMAD (brief → PRD → UX → architecture → epics/stories → sprint planning).

## Log

### 2026-10-08 — Frontend plan
- User supplied a frontend-developer task template and a boutique brief (hero, category grid, catalog, PDP, cart drawer, checkout, search/filter, About/Contact/footer/newsletter). Brief placeholders were unfilled.
- Decision: use the brief's example values as assumptions (see Project facts).
- Output: `TODO_frontend-developer.md` (frontend plan, code sketches, commands, QA checklist). Frontend first, backend afterwards.

### 2026-10-09 — BMAD whole-project planning (started)
- User asked to plan the whole project (frontend + backend) with the BMAD workflow, and to save all conversations to `MEMORY.md`.
- Started with `bmad-product-brief`. Planned order: product brief → PRD → UX → architecture → epics & stories → sprint planning.
- Planning artifacts go in the project; `TODO_frontend-developer.md` is the input for the frontend side.
- Config resolved manually (uv not installed): user_name=Bentil, planning_artifacts=_bmad-output/planning-artifacts. Existing repo dirs: `Frontend/`, `Backend/` (empty), `_bmad/`, `_bmad-output/`.
- Brief workspace: `_bmad-output/planning-artifacts/briefs/brief-outfits-fashion-2026-10-09/` (brief.md draft, .memlog.md). Awaiting user's discovery answers.
- User answers (brief discovery): real boutique w/ real owner; ships physically nationwide in Ghana; v1 needs guest checkout, inventory, discount codes, owner admin panel; v1 success = visitor browses and completes a purchase; brand details deferred; coaching path chosen.
- Flag raised: Stripe does not onboard Ghana merchants, so payment provider (Paystack/Flutterwave + MoMo, GHS) must be decided before PRD/architecture.
- Decision: owner has no payment provider; v1 = cash on delivery + mobile money on delivery. Online payment (Paystack) deferred, to be confirmed. Open (user 'don't know'): admin user profile, scope cut, success metrics, current sales channels, shipping fee model.
- Decisions: owner confirms orders by phone/WhatsApp; inventory = size/colour variants with per-variant stock; admin must work on phone and laptop for a non-technical owner. First full draft of brief.md written (open items tagged [OPEN]/[ASSUMPTION]).
- Decision: shipping fee depends on delivery location; owner-managed fee table by region/city. Brief updated. Open: fee list, courier, success target, catalog size.
- Decisions: ~150 products at launch; delivery by rider; success target 300 online orders (period TBC). Brief updated; remaining open: fee list, brand details, period of the 300 target.
- 2026-10-09: Product brief FINALIZED at `_bmad-output/planning-artifacts/briefs/brief-outfits-fashion-2026-10-09/brief.md` (status: final). Open: brand details, delivery locations/fees, period of 300-order target. Next BMAD step: bmad-prd.
- 2026-10-09: Started bmad-prd. Workspace: `_bmad-output/planning-artifacts/prds/prd-outfits-fashion-2026-10-09` (prd.md draft, .memlog.md). Input: finalized brief. Awaiting working-mode choice.
- PRD: coaching path, journey-led chosen. Next: user narrates shopper journey, then owner journey.
- PRD shopper journey so far: arrives via Instagram/Google/friend on desktop+mobile; needs sizes, photos, price, delivery cost; same-day delivery depending on distance. Open: checkout details, failure cases.
- PRD: UJ-1 and UJ-2 drafted in prd.md. CHANGE: delivery price is quoted per order by admin from rider (not a fee table); brief patched. Failure rules: unreachable=1 week then cancel; refused=restock; cancel via admin. No cutoff time. Open: how delivery cost is shown pre-order; 'already paid' meaning.
- PRD change: Paystack pre-delivery payment IS in v1 (alongside pay on delivery); delivery cost shown as owner-set rough range by area. Brief + UJ-1/2 patched. Open: Paystack optional vs required, payment timing, refunds, owner must get a Paystack account.
- PRD: Paystack optional; owner HAS a Paystack account; refunds on cancelled paid orders with a deduction (what: TBD). Owner journey next.
- PRD: UJ-3 admin journey drafted (notify via app+WhatsApp, confirm by call/WhatsApp, rider by phone, Paystack request, statuses, end-of-day review). Open: refund deduction rule; device split.
- PRD: refund deduction comes from item payment (assumed delivery cost); admin sees paid/unpaid + method + daily collected total. Next: feature grouping for user to confirm.
- PRD: FR-1..25 and NFR-1..8 drafted in prd.md from UJ-1..3. Roles: admin and staff (permission split assumed). Next: finalize steps (memlog audit, reviewer gate, open items, polish).
- PRD review done: review-rubric.md. High findings: Paystack flow gaps, order total undefined, notification failure, ambiguous order-handling FRs; medium: lookbook/image admin. Awaiting user decisions.
- PRD review fixes applied: Paystack link flow, order total, notifications, unreachable/hold decisions by admin, 5% refund to paying number, FR-26..30 added (collection recording, lookbook, hero/featured, multi-photo, newsletter list), Esi=staff. Remaining: memlog audit, reconcile, polish, close.
- 2026-10-09: PRD FINALIZED (status: final) at `_bmad-output/planning-artifacts/prds/prd-outfits-fashion-2026-10-09/prd.md`; brief reconciled with PRD. Next BMAD: bmad-ux (optional), bmad-architecture, bmad-create-epics-and-stories, bmad-sprint-planning. Open: staff/admin permissions, data retention, brand details, delivery ranges, 300-order period.
- 2026-10-09: Started bmad-ux. Workspace: `_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09` (DESIGN.md, EXPERIENCE.md drafts, .memlog.md). Sources: PRD + brief. Awaiting source confirmation and working mode.
- UX: design handoff chosen. Prompt: `_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/stitch-prompt.md` (BRAND block to fill in). Next: user runs Stitch, saves outputs into the UX folder, then we Update to build EXPERIENCE.md/DESIGN.md.
- UX: Stitch outputs imported (19 screens, terracotta/Playfair/Plus Jakarta direction). Extract: _bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/.working/stitch-extract.md. Conflicts + gaps vs PRD identified; awaiting user decisions on brand direction, admin login, scope trims.
- UX decisions: keep terracotta/Playfair/Plus Jakarta; admin login = password + WhatsApp code; brand name = Outfit Fashion. Open: which Stitch extras to keep (clarification requested).
- UX: more than one stockroom (per-location stock in scope, PRD FR-20/22 to amend); deposit rule kept (details TBD); other Stitch extras cut by default. Open: stockroom details, deposit numbers, newsletter voucher.
- PRD amended (still final): stockrooms Accra+Kumasi (expandable), shopper sees total, admin picks stockroom at confirmation, transfers allowed, delivery price depends on origin; deposit rule FR-34 (new customers, order >= GHS 500, 30% assumed, part-paid status). Open: deposit percent.
- UX: DESIGN.md + EXPERIENCE.md drafted (draft status). PRD gaps listed in memlog. Next: user decisions on gaps, review, finalize UX, then bmad-architecture.
- Gap suggestions accepted (refunds manual MoMo; deposit refunded w/5%; threshold on item total; admin delivery areas; reservation until confirm/cancel; WhatsApp reset + 30-min timeout; 7-day hold). PRD now FR-1..38. EXPERIENCE.md has applied-decisions section. Next: optional UX review, finalize UX, then bmad-architecture.
- UX reviews done; non-money fixes applied to EXPERIENCE.md/DESIGN.md. Open: deposit base, refund base/delivery portion (money arithmetic), deposit percent, 15-min lockout and 30s resend assumptions. Then finalize UX.
- 2026-10-09: UX FINALIZED: DESIGN.md + EXPERIENCE.md status final in `_bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09`. Money rules settled (deposit 30% of order total; refund 5% of amount paid; delivery refunded if rider didn't leave). PRD FR-19/34 updated. Next: bmad-architecture, then bmad-create-epics-and-stories, bmad-sprint-planning.
- 2026-10-09: Started bmad-architecture. Workspace: `_bmad-output/planning-artifacts/architecture/architecture-outfits-fashion-2026-10-09` (ARCHITECTURE-SPINE.md, .memlog.md). Awaiting mode (coaching/fast) and purpose/audience.
- Architecture: coaching path; solo developer. Open: purpose/audience beyond spine, hosting/budget, DB comfort. First topic: paradigm (modular monolith) and frontend app structure.
- Architecture decisions: modular monolith; one Angular app (storefront+admin lazy route groups, SSR storefront); hosting deferred (cloud-agnostic); user intermediate; owner needs a plain-language document at finalize. Next: database/ORM and stock-integrity pattern.
- Architecture decisions: PostgreSQL + Prisma (pin 7.x; Prisma 8 RC drops schema.prisma CLI); guarded atomic stock updates + movement log; S3-compatible storage for photos. Versions: Angular 22.0.6, NestJS 11.1.x (12 imminent, recheck), WhatsApp Ghana utility msg ~0.004 USD. Next: WhatsApp mechanism, background jobs, payments, auth.
- Architecture decisions: notification module (WhatsApp Cloud API primary, SMS secondary, stub in dev; owner will create WhatsApp Business account); pg-boss for jobs; SSE for admin live alerts. Next: payments/webhooks, auth/API contract, repo layout.
- Architecture decisions: money in integer pesewas; Paystack verified-webhook + idempotent + ledger; server-side cookie sessions + WhatsApp 2nd step; REST + OpenAPI generated Angular client. Next: state model, environments, security, testing/observability, then distill spine + owner doc.
- Architecture decisions 9-12 accepted (state machine, environments/Docker Compose, security incl. Turnstile, testing/ops). Next: distill ARCHITECTURE-SPINE.md, review, owner doc.
- Architecture: ARCHITECTURE-SPINE.md drafted (21 ADs, lint clean). Next: reviewer gate, Paystack docs check, owner plain-language doc.
- Architecture review done (review-rubric.md): not ready until fixes. Need user decisions: refund formula (proposed: 5% of items paid only; delivery refunded in full if rider didn't go out, kept otherwise; payments allocated items first), polling-only vs SSE, SMS fallback for codes + first-admin bootstrap. Technical fixes to apply after.
- Architecture decisions confirmed: refund = 5% of items paid, delivery refunded if rider didn't go out (PRD FR-19, UX Flow 4 updated; 445 paid -> 424/399); polling-only (no SSE); SMS fallback for login codes; first admin via CLI. Next: apply review fixes to spine, owner doc.
- Architecture: spine fixed per review (AD-1..22, polling only, refund formula, VariantStock, webhook inbox, SMS fallback, CLI admin), OWNER-OVERVIEW.md written. Remaining: triage open business questions, finalize spine, then bmad-create-epics-and-stories.
- 2026-10-09: ARCHITECTURE FINALIZED (status final): `_bmad-output/planning-artifacts/architecture/architecture-outfits-fashion-2026-10-09/ARCHITECTURE-SPINE.md` (AD-1..22) + OWNER-OVERVIEW.md. Open: retention, staff permissions, deposit percent, WhatsApp approval, NestJS 12 check, unreachable flag confirm, SMS/email providers, hosting. Next: bmad-create-epics-and-stories, then bmad-sprint-planning.
- Epics workflow step 1 complete: _bmad-output/planning-artifacts/epics.md (38 FR, 8 NFR, 70 additional reqs, 88 UX-DR). 8 cross-doc ambiguities pending user answers; awaiting [C] to continue to epic design.
- Cross-doc suggestions accepted and applied to PRD (now FR-1..39), UX, spine, epics.md (adds FR39, UX-DR89). Awaiting [C] to move to epic design.
- Epics step 2: 7 epics proposed (launch with COD after Epics 1-6; Paystack Epic 7). Awaiting user approval.
- 2026-10-09: Epic structure APPROVED (7 epics) and saved to epics.md (FR coverage map done, stepsCompleted [1,2]). Next: step 3 create stories per epic.
- Epics step 3: story outline drafted (53 stories, .working-story-outline.md), full coverage; awaiting user approval before generating full stories with acceptance criteria.
- Epics: Epic 1 full stories written (1.1-1.8) in epics.md. Pending: staff first-credential decision; continue Epics 2-7.
- Decision: forced password change at staff first sign-in (Story 1.8). Writing Epics 2-7 next.
- Epics: Epic 2 full stories written (2.1-2.7). Writing Epic 3 next, then 4-7.
- Epics: Epic 3 full stories written (3.1-3.9). Writing Epic 4 next.
- Epics: Epic 4 full stories written (4.1-4.7). OPEN: cart maxQty exposes counts up to 10 vs 'never counts'; lost-response reference. Writing Epic 5 next.
- Epics: Epic 5 full stories written (5.1-5.9). To validate: 4.4 references payments.getSummary before Epic 7; undo transition amends spine. Writing Epic 6 next.
- Epics: Epic 6 full stories written (6.1-6.5). Writing Epic 7 next.
- Epics: all 7 epics / 53 stories written in epics.md. Next: step 4 final validation (FR coverage, dependencies, UX-DR coverage), then sprint planning.
- Epics validation done (epics-validation-report.md): coverage passes; 52 stories (not 53). Awaiting user [C] to mark epics.md final; open: go-live gate vs Epic 7 re-check, 1.5/1.8 flag testing, no-store HTML until 6.1.
- 2026-10-09: epics.md FINAL (52 stories, 7 epics). Next: bmad-sprint-planning. Decisions: launch after Epic 6 (COD/MoMo), Epic 7 re-checks; open: cart maxQty vs counts, dispatched->confirmed undo.
- Sprint planning gate: CONCERNS (spine behind stories: admin_events, auth_codes, PaymentEntry cols, mustChangePassword, undo transition, drift job, /privacy; 69 OPEN/123 ASSUMPTION tags). Awaiting user: proceed or refresh spine first.
- 2026-10-09: sprint-status.yaml generated (7 epics, 52 stories backlog). Planning complete. Next: spine refresh (bmad-architecture Update) before Story 1.3; then bmad-build for Story 1.1. Script ran in temp venv (ruamel.yaml).
- 2026-10-09: Spine refreshed (AD-1..24; 16 amended, AD-23 payment link lifecycle/fee lock, AD-24 drafts browser-only); dependency graph fixed (catalog->stock, dropped stock->catalog); undo transition provisional [OPEN]; 11 open questions added; lint ok. Next: start Story 1.1 (bmad-build) or settle open questions; check stories that assume stock->catalog.
- 2026-10-09: bmad-build for Story 1.1 HALTED: its launcher requires uv (not installed). Options: install uv, or user approves running render_skill.py with python3.
- 2026-10-09: Generated .structure at project root (Frontend + Backend target layout, from spine/Story 1.1). Not scaffolded yet; bmad-build still halted pending uv decision.
- Story 1.1 scaffolding started directly (uv install via brew in progress; user chose direct scaffold). Versions: NestJS 12.1.2 (11.x legacy) -> chose 12; Prisma pin @prisma/client 7.10.0 + prisma 7.x (latest tag is 8 rc); Angular 22.2.2. No appwrite.
- Story 1.1: Backend and Frontend scaffolding agents launched in background (NestJS 12, Angular 22). Remaining for me after they finish: root README.md, .github/workflows CI, OpenAPI client generation, verify. uv install (brew) was running in background.
- 2026-10-12: Both scaffold agents died earlier on a network error (Frontend had only stock ng new output; Backend empty; uv brew install failed). Network back; relaunched Backend (NestJS 12) and Frontend agents in background. CLAUDE.md (project) now has strict rules: separate .ts/.html, interfaces in model files, lint:size 500 lines, max-lines-per-function 20/40, max-params 3, Vitest hlm-* stub note; its Dashboard/authGuard routing text is template text to ignore. uv retry via brew in background (/tmp/uv-install.log). No appwrite.
- 2026-10-12: Session interrupted; both scaffold agents had partial progress (Backend: node_modules, prisma, src, tests, docker-compose.yml; Frontend: eslint, e2e, playwright, route groups). Resumed both via SendMessage to finish and verify. uv still not confirmed installed.
- uv: brew install failed (Homebrew tier-3 macOS); system python is externally-managed. Installing uv into ~/.local/share/uv-venv and symlinking /usr/local/bin/uv (in progress). Scaffold agents still running.
- uv installed: uv 0.13.0 (4ecd0eff2 2026-10-09 x86_64-apple-darwin) at /usr/local/bin/uv (symlink to ~/.local/share/uv-venv). BMAD scripts can now use uv.
- Frontend agent reported Story 1.1 frontend done (lint, lint:size, 3 unit tests, build 242 kB raw/66 kB transfer, admin lazy chunk, Playwright 2/2 with axe); api:generate verified only on sample spec; npm audit 13 vulns untriaged; spot-checked by me next.
- 2026-10-12: Story 1.1 BUILT, status review in sprint-status.yaml (epic-1 in-progress). Frontend+Backend verified (spot-checked by me: lint, size, unit, integration 3/3, openapi client generated). CI at .github/workflows/ci.yml and root README written. Not verified: real CI run (no git repo), fresh npm ci, npm audit (13), alpine/minio community image. Docker containers (postgres, minio) left running.
- 2026-10-12: git initialised on master (2 commits: docs/planning, then Story 1.1 scaffold + CI), develop branch created from it; no remote yet, nothing pushed. Commits carry no Claude co-author line (CLAUDE.md preference). Frontend/.nx ignored.
