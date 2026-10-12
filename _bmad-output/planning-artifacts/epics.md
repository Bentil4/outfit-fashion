---
status: final
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-outfits-fashion-2026-10-09/prd.md
  - _bmad-output/planning-artifacts/architecture/architecture-outfits-fashion-2026-10-09/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/EXPERIENCE.md
---

# outfits-fashion - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for outfits-fashion, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Home page with hero, category showcase (Women, Men, Accessories, Lookbook) and featured products.
FR2: Catalog of products with search, filters (category, size, colour, price) and sorting. Each card shows a 3:4 photo, name, price and short description.
FR3: Product page with an image gallery, a size selector that shows sold-out sizes as unavailable, price and a rough delivery cost range for the shopper's area (guidance only; the real fee is quoted after ordering).
FR4: Cart drawer with quantity edit, remove and subtotal.
FR5: About, contact (store address, opening hours, customer-care links) and newsletter sign-up.
FR6: Shared links preview correctly on Instagram and WhatsApp, and pages are indexable by Google.
FR7: Guest checkout capturing name, phone number, delivery address and landmark. No account required. The phone number is mandatory and validated as a Ghanaian number, because the admin confirms every order by phone.
FR8: The shopper chooses to pay on delivery (cash or mobile money) or to pay online with Paystack.
FR9: The shopper can enter a discount code and sees the discounted price. Order total = item total - discount + delivery fee. Checkout and confirmation show the item total, the discount and "Delivery fee: confirmed by phone after you order".
FR10: Orders cannot include a size that is out of stock, including when it sells while the shopper is checking out.
FR11: After ordering, the shopper sees a confirmation with the order reference, the item total, a note that the delivery fee will be confirmed by phone, and the boutique's contact details for changes or cancellation.
FR12: The admin receives an in-app notification and a WhatsApp message when an order arrives. Orders also go to an email address. [ASSUMPTION] Any order not opened within 30 minutes is highlighted in the admin until someone opens it. Orders still in new after 24 hours are flagged on the admin home; nothing is cancelled automatically.
FR13: Order detail shows items, sizes, customer details and payment choice, with one-tap call and WhatsApp to the customer.
FR14: The admin records the delivery price on each order after getting it from the rider.
FR15: For online-pay orders the admin sends a Paystack payment link for the total including delivery, by WhatsApp or SMS. [ASSUMPTION] The link expires after 24 hours and the admin can resend it. Payment confirmation updates the order automatically; a failed or abandoned payment leaves the order unpaid, not cancelled. If the confirmation does not arrive, the admin can check Paystack and mark the order paid manually (admin only, deposit or full).
FR16: Order statuses: new, confirmed, dispatched, delivered, failed, cancelled. Payment status is separate: unpaid, part-paid (deposit received), paid, refunded. Changes are recorded with who made them and when.
FR17: The admin or staff can mark an order "unreachable" after failing to reach the customer. One week after that the order is cancelled automatically, and its stock is restored.
FR18: Admin or staff can mark an order failed after a failed delivery. Only the admin decides whether to hold the goods for re-delivery or return them to stock; until then the order shows "awaiting admin decision". Held goods are returned to stock after 7 days without re-delivery [ASSUMPTION]. Refusal to pay returns them to stock.
FR19: Only the admin can refund a cancelled paid order. 5% of the items part of what was paid is deducted (rounded to the nearest cedi), and the rest is refunded to the same number that made the payment. Payments are counted against items first, then delivery. The delivery part is refunded in full when the rider did not go out; if the rider already went out, the boutique keeps it. Amounts are rounded to the nearest whole cedi (decided). Refunds are paid manually by mobile money in v1, and the admin records the refund (amount, number, date) on the order. A deposit on a cancelled part-paid order is refunded with the same 5% deduction.
FR20: Products have size and colour variants. Each variant has its own stock count in each stockroom.
FR21: Adding or editing a product, with photo upload, works on a phone and a laptop. Fast entry for about 150 products, with search.
FR22: Availability shown to shoppers is the total across all stockrooms. [ASSUMPTION] Stock is reserved against that total when an order is placed, deducted from the stockroom the admin picks when confirming the order, and restored to it when the order is cancelled or goods are returned.
FR23: The admin manages discount codes (percentage or fixed, optional expiry) and the rough delivery cost range by area.
FR24: A daily view of orders by status, stock levels, and money collected split by payment method (cash, mobile money, Paystack). Each order shows paid or unpaid. Admin only for money totals [ASSUMPTION].
FR25: Secure login for admin and staff, with the roles above, usable on phone and laptop.
FR26: When a pay-on-delivery order is delivered, the admin or staff records the amount collected and how (cash or mobile money), with who recorded it and when. This feeds the daily money view (FR24).
FR27: The admin uploads and manages lookbook pages: a title and a set of styled photos, optionally linked to products. The storefront Lookbook shows them.
FR28: The admin chooses the hero image and the featured products shown on the home page.
FR29: Each product can have several photos, one marked primary, reorderable. Uploads are resized to a 3:4 crop and compressed automatically.
FR30: The admin can see and export the newsletter sign-up list.
FR31: The admin manages stockrooms (initially Accra and Kumasi) and can add more later without developer help.
FR32: The admin can transfer stock of a variant between stockrooms, with the movement recorded (who, when, quantity).
FR33: When confirming an order, the admin chooses the stockroom it ships from. The order records the origin stockroom, which the admin uses when asking the rider for the delivery price.
FR34: Deposit rule: for a new customer (a phone number with no previously delivered order) placing a pay-on-delivery order whose item total (after discount, before delivery) is GH₵500 or more, the admin requests a deposit by Paystack link before dispatch. [ASSUMPTION] The deposit is 30% of the order total including the delivery fee, which the admin knows when sending the link. The deposit is rounded to the nearest whole cedi (decided). The order shows as part-paid and the balance is collected on delivery. Returning customers and smaller orders are not asked for a deposit.
FR35: The admin defines delivery areas in settings, each with a rough delivery cost range. On the product page the shopper picks an area from a drop-down, and the choice is remembered in the browser.
FR36: Stock reserved by an order stays reserved until the order is confirmed or cancelled. If the stockroom the admin picks is short, the admin is prompted to transfer stock or choose another stockroom.
FR37: Admin and staff can reset a password with a WhatsApp code, and sessions end automatically after 30 minutes of inactivity.
FR38: Login uses email or phone plus a password, with a WhatsApp code as a second step.
FR39: The checkout is protected by a Cloudflare Turnstile bot check that works inside Instagram's in-app browser and needs no puzzle or other cognitive test. If the check cannot load or fails repeatedly, the order is still accepted under stricter rate limiting and the boutique confirms it by phone; a real shopper is never blocked silently.

### NonFunctional Requirements

NFR1: Performance - storefront loads fast on mobile data. Targets [ASSUMPTION]: LCP under 2.5 s on 4G, CLS under 0.1, initial JS under 200 KB gzipped.
NFR2: Stock integrity - two simultaneous orders for the last item never both succeed, and stock per stockroom never goes below zero.
NFR3: Security - HTTPS everywhere, hashed passwords, rate-limited login, Paystack webhooks verified by signature, a Cloudflare Turnstile bot check on checkout (FR39). No card details are stored.
NFR4: Data protection - customer name, phone and address are collected and kept in line with Ghana's Data Protection Act, 2012 (Act 843); retention period to be set [OPEN].
NFR5: Accessibility - WCAG 2.1 AA for the storefront and admin.
NFR6: Responsive - usable from 320 px wide to large desktop, admin included.
NFR7: Reliability - orders and payments are never lost. Daily database backups [ASSUMPTION].
NFR8: Auditability - order status, price and refund changes are logged with user and time.

### Additional Requirements

**Starter / scaffold and repository (Epic 1 Story 1 candidates)**

- No third-party starter template is mandated. Scaffold greenfield with the Angular CLI (Angular 22.x) for `Frontend/` and the Nest CLI (NestJS 11.x; recheck v12 before scaffolding) for `Backend/` (AD-15, Stack, Open Questions).
- Repo layout: `Frontend/` (Angular app: `src/app/{storefront,admin,shared,api-client}`), `Backend/` (`prisma/`, `src/modules/`, `src/shared/`, `openapi/`, `cli/`), root `docker-compose.yml` and `.env.example` (Structural Seed, AD-17).
- Backend module layout `Backend/src/modules/<module>/{api,domain,data,<module>.service.ts}`; modules: catalog, stock, orders, payments, notifications, customers, identity, content, media, settings; cross-cutting code in `Backend/src/shared/` (money, ids, errors, config, audit, redaction) (AD-1).
- Modular monolith: every Prisma model owned by exactly one module; cross-module access only via service interfaces; an eslint-boundaries (or equivalent) rule fails CI on a forbidden import per the dependency diagram; no cycles (`payments` and `stock` never call `orders`) (AD-1).
- Cross-module reports (daily view, FR24) are composed in `orders` via module interfaces, never by raw-SQL joins on foreign tables; facts like `isNewCustomer` are computed by the owning module and passed in as arguments (AD-1, AD-7).
- Frontend: standalone components, signals for state, lazy routes per group, generated API client only; no business rules (money, deposit, refund, stock) computed in the client (Consistency Conventions, AD-14).
- Naming and data conventions: Prisma models PascalCase singular, camelCase columns, snake_case plural tables, money columns suffixed `Pesewas`, DTOs `XxxDto`, job names `module.action`, UUID v7 ids, UTC `timestamptz`, camelCase API fields, phones stored as E.164 (+233...) (Consistency Conventions).
- Spartan.ng + Tailwind CSS for UI (user-fixed), versions pinned in lockfile (AD-15, Stack).

**Local environment, config, deployment**

- Local environment via Docker Compose: PostgreSQL (major pinned at scaffold) + MinIO (AD-17, Stack).
- Configuration is env-var-only, validated at boot (fail fast), through one typed config service; no `process.env` outside it; `.env.example` lists names only; secrets never in the repo (AD-17).
- Prisma migrations (including hand-written SQL such as CHECK constraints) are committed, reviewed, and run at deploy before the new version serves traffic; no manual schema edits (AD-17, AD-2).
- Production hosting must provide: long-running Node processes (API with pg-boss workers, Angular SSR server); one same-site origin for storefront, admin and API via reverse proxy (`/api` to NestJS, rest to SSR); PostgreSQL with point-in-time recovery; acceptable latency from Ghana; stable outbound access to Paystack, WhatsApp and SMS. Hosting provider and staging are deferred (AD-17).
- Node.js current LTS, pg-boss current major pinned in lockfile (Stack).

**Data layer**

- PostgreSQL is the only datastore (data, queue, sessions, search); access via Prisma only; raw SQL permitted only inside `stock` for guarded updates and in hand-written SQL inside committed migrations (AD-2).
- Prisma pinned to 7.x (not 8, which drops `schema.prisma`/migrate); the `pgboss` schema is excluded from Prisma drift checks; migrating is a deliberate decision (AD-2).
- All money is integer pesewas (`*Pesewas` columns, `amountPesewas` in API JSON); no decimals or floats; only the Angular presentation layer formats GH₵ (en-GH) (AD-4).
- `roundCedi` in `shared/money` rounds half up to a multiple of 100 pesewas and is applied only to the refund deduction and deposit amount, never to final refunds or totals; percent-discount rounds to the nearest cedi and a fixed discount is capped at the item total (AD-9, Decided After Review).
- Core entities and ownership per the Structural Seed data model (Product, Variant, VariantStock, StockLevel, Stockroom, StockMovement, Customer, Order, OrderLine, PaymentEntry, PaymentLink, WebhookEvent, DeliveryArea, DiscountCode, User, Session, AuditLog, LookbookPage, ProductPhoto, NewsletterSignup, Setting, Media, NotificationLog); DiscountCode owned by `orders` (AD-1).
- `Customer` is a phone identity (unique E.164); `Order` snapshots contact and delivery details, `placementKey`, `publicToken` and the deposit snapshot (Structural Seed, AD-22, AD-7).
- Order total is one function of stored fields (items - discount + fee), never stored twice; `OrderLine.unitPricePesewas` and the applied discount amount and code are stored at placement and never recomputed (AD-7).
- Sizes carry a normalised `sizeKey` (trim, case-fold) for filtering (AD-15).

**Stock**

- `StockLevel.onHand` per (variant, stockroom); reserved count in `VariantStock(variantId PK, reserved)` owned by `stock`; available = sum(onHand) - reserved; invariant `reserved <= sum(onHand)` (AD-3).
- Every stock write first takes the `VariantStock` row lock (`SELECT ... FOR UPDATE`), locking variants in ascending id order, then one guarded atomic `UPDATE ... WHERE <guard>` checked by affected-row count; never read-then-write in app code (AD-3).
- Guards: reserve needs `sum(onHand) - reserved >= qty`; deduct needs `onHand >= qty` at the chosen stockroom and releases the same `reserved`; release needs `reserved >= qty`; `adjust`/`transfer_out` need `sum(onHand) after >= reserved` (AD-3).
- `OrderLine.stockState` enum (none, reserved, deducted, restored) written only by `stock` in the same transaction as the movement; guarded transitions (`WHERE stockState = from`) so release/restore can never apply twice; `restored` is terminal (AD-3, AD-1).
- Append-only `StockMovement` (types reserve, release, deduct, restore, transfer_out, transfer_in, adjust with reason required); only `stock` writes StockLevel, VariantStock, StockMovement; transfer is two movements in one transaction, and a transfer from the confirm-shortage dialog is a separate transaction from the confirm (AD-3).
- DB CHECK constraints (hand-written in migration) enforce `onHand >= 0` and `reserved >= 0` (AD-3, AD-2).
- Nightly job `stock.drift-check` verifies `reserved == sum(qty of OrderLines with stockState 'reserved')` per variant and alerts the admin on mismatch (AD-3, AD-11).

**Payments and webhooks**

- `PaymentEntry` append-only ledger (kinds online_payment, deposit, manual_paid, cash_collected, momo_collected, refund); corrections are compensating entries; payment status (unpaid, part-paid, paid, refunded) is derived via `payments.getSummary(orderId, orderTotalPesewas)`, never stored (AD-5).
- `PaymentLink` with `amountPesewas` snapshot at issue, statuses issued/sent/expired/invalidated; the shopper's confirmation page shows "Pay now" only once a link exists and never marks anything paid from query params (AD-5, Decided After Review).
- Paystack calls only behind a `PaymentProvider` interface inside `payments` (create link, verify, resolve) (AD-5).
- Webhook inbox: NestJS `rawBody: true`; verify `x-paystack-signature` as hex HMAC-SHA512 of the raw body with the Paystack secret key using `crypto.timingSafeEqual` before any JSON parse or DB write; failure is 401 with no side effect; insert `WebhookEvent` with unique `(provider, reference, event type)` `ON CONFLICT DO NOTHING`, enqueue `payment.process-webhook`, return 200 immediately; replay is a 200 no-op; only `charge.success` processed (AD-5).
- Webhook job re-verifies with the Paystack API (status, currency GHS, reference matches issued link, amount equals link snapshot); at most one `online_payment`/`deposit` entry per `(provider, reference)`; a verified charge for a known reference is always ledgered (even after expiry, on a cancelled/paid order or amount mismatch) with an admin alert (AD-5).
- Daily `payment.reconcile` job verifies `sent` links older than 30 minutes against Paystack via the same idempotent path; manual mark-paid (deposit or full) is a recorded `manual_paid` entry (who, when, note), admin-only (hidden from staff UI), audit-logged (AD-5, AD-11).
- Webhook endpoint excluded from session auth, rate-limited generously, never trusts query/body amounts; Paystack secret key per environment (test and live) (AD-5, AD-17).
- Refunds are manual MoMo recorded as a `refund` entry; the server-computed `refundAmount` is the only accepted amount; entries that differ or exceed the computed total are rejected; admin only (AD-5, AD-7).

**Order logic**

- Order state machine as a pure transition table in `orders/domain/` rejecting unlisted transitions, applying the stock effect in the same DB transaction and writing an `AuditLog` row; transition table per AD-6 (new->confirmed, new->cancelled, confirmed->dispatched, confirmed->cancelled, dispatched->delivered, dispatched->failed, failed->dispatched, failed->cancelled, system-job cancels) (AD-6).
- `unreachable` is a timestamp flag settable only on `new`/`confirmed` orders; `held` is `heldAt` on a `failed` order, not a transition; admin or staff can mark an order failed, only the admin decides hold vs return to stock (and re-delivery), and a failed order with no decision shows "awaiting admin decision" (AD-6).
- Placement is idempotent on a client-generated UUID `placementKey` (unique on `Order`); a repeat `POST /orders` returns the existing order and reserves nothing again (the browser keeps the key after a timeout, so resubmitting shows the existing order's confirmation); placement fails the whole order if any line fails to reserve (AD-22, AD-6).
- Order lookup `POST /orders/lookup` by reference + phone only (no lookup by key or phone alone), rate-limited, one generic response for not-found or mismatch; public order page `/order/:ref` requires an unguessable `publicToken`, shows no name/phone/address, is rate-limited; public reference is a short code distinct from the id (AD-22).
- Deposit and refund are pure functions in `payments/domain/` (`depositRequired`, `depositAmount`, `refundAmount`) unit-tested with table cases (incl. items 420, delivery 25, paid 445: deduction 21, refund 424 or 399); threshold (50000 pesewas) and percent (30) read from `settings`; frontend displays API amounts only (AD-7).
- `depositRequired` and `depositAmountPesewas` are snapshotted on the order when the deposit link is sent; delivery-fee edits are free while no payment entry or open link exists, afterwards admin-only, audit-logged, open links invalidated, paid deposit stands (AD-7).
- `confirmed -> dispatched` requires, when `depositRequired` is true, that the net `deposit` ledger entries >= `depositAmountPesewas`; enforced by the state machine, not the UI (AD-8).
- `isNewCustomer` is computed by `orders` (phone has no previously delivered order) and passed in (AD-7, AD-1).

**Jobs (pg-boss)**

- pg-boss on the app's PostgreSQL, no Redis; workers in the long-running API process; handlers idempotent, owned by their module (AD-11).
- Jobs: `order.unreachable-cancel` (7 days, carries `unreachableAt`), `order.held-return` (7 days after `heldAt`), `payment.link-expire` (24 h), `payment.process-webhook`, `payment.reconcile` (daily), `order.unopened-flag` (30 min), `stock.drift-check` (nightly), `media.process-photo`, `notification.send` (retry/backoff) (AD-11).
- Timers are scheduled at the triggering event, carry the state token they were scheduled for, and re-check current state on execution so a changed or re-set order is a no-op (AD-11).

**Notifications**

- `NotificationsService.send(templateKey, recipient, params)` is the only entry point; channel adapters behind `ChannelAdapter`: whatsapp (Cloud API, approved templates), sms (Ghana provider), email, stub (dev/test; boot check fails if enabled in production) (AD-10).
- Delivery queued with retry and a `NotificationLog` row per attempt; channel selection and fallback order configured in settings/env; click-to-chat `wa.me` links generated by `notifications` as manual fallback (AD-10).
- Auth codes (login, reset) go through the same module over WhatsApp with SMS fallback; dev/staging print codes to the log via the stub adapter (AD-10, AD-13).
- Admin alerts by polling: authenticated `GET /admin/events?since=<cursor>` every 15 s (new order, unopened order, payment received, payment needing attention, drift alert); no SSE/websockets; events carry ids, not PII (AD-12).

**Auth and security**

- Server-side sessions in PostgreSQL (`Session`) via HTTP-only, Secure, SameSite cookie; no JWT; password hashed with argon2id or bcrypt; one-time code second step (AD-13, NFR3).
- No public sign-up: first admin created by one-time CLI `create-admin` (credentials from prompt/env); developer-run `reset-admin` CLI as audit-logged emergency reset (AD-13, Structural Seed).
- Idle timeout 30 minutes enforced server-side; only requests with `X-User-Activity` header and `POST /auth/keepalive` advance `lastSeenAt`; polling does not; client warning computed from the same expiry value (AD-13, AD-12).
- Login lockout 15 minutes after repeated failures and code-attempt counters stored in the DB [ASSUMPTION from UX] (AD-13).
- Roles `admin` and `staff` enforced server-side by a default-deny guard plus a per-route `@Roles` declaration (undeclared routes rejected); money totals and refunds admin-only; CSRF via SameSite cookie plus custom-header check on state-changing requests (AD-13).
- Global DTO validation (`class-validator`, whitelist, forbid unknown) on every endpoint; Ghanaian phone numbers normalised to one canonical form at the edge (AD-18, FR7).
- Rate limits on login, OTP/code send and verify, checkout, order lookup, public order page, newsletter sign-up; Cloudflare Turnstile token verified server-side on checkout (FR39; fallback when the challenge fails is stricter rate limiting plus phone confirmation, never a silent block); HTTPS only with secure headers (AD-18).
- PII (name, phone, address) masked in logs and Sentry by a shared redactor; no card data stored or touched (AD-18, NFR4).
- Append-only `AuditLog` written in the same transaction via one shared helper for order status changes, delivery price changes, discounts applied, refunds, manual mark-paid, stock adjustments/transfers, user and role changes, settings changes (AD-19, NFR8).

**API and frontend delivery**

- REST/JSON under `/api/v1`; `@nestjs/swagger` generates OpenAPI committed to the repo; Angular client and types generated into `Frontend/src/app/api-client/` and never hand-edited; CI fails if committed spec or client is stale (AD-14).
- One error envelope `{ code, message, details? }`; cursor pagination ("load more") for lists (AD-14).
- One Angular app with lazy-loaded route groups `''` (storefront) and `/admin`; admin code excluded from the storefront initial bundle (initial JS under 200 KB gzipped) (AD-15, NFR1).
- SSR/prerender on storefront routes only; `/admin/**` client-rendered; SSR renders per-route title, description and Open Graph tags and emits a sitemap (AD-15, FR6).
- Stock availability freshness: display tier (cards, size filter, Sold out tag, product sizes, JSON-LD availability) from a no-store query at most 60 s stale, fetched per request by SSR, never `Cache-Control: public`; transactional tier (cart cap, place order) always uses the AD-3 server check (AD-15).

**Media**

- Photos in S3-compatible storage (MinIO locally) behind a `MediaStorage` interface in `media`; client resizes before upload; presigned-URL upload then `media.process-photo` produces 3:4 crop and compressed variants; other modules store media ids and request URLs from `media`; originals bucket private, variants public-read or signed (AD-16).

**Observability, backups, testing**

- Structured JSON logs with request id and PII masking; Sentry (free tier) on frontend and backend; `GET /health` checks DB and queue (AD-21).
- Managed PostgreSQL with point-in-time recovery plus daily off-host PostgreSQL backups; restore test run and recorded before launch and periodically; targets RPO <= 15 minutes, RTO <= 4 hours (AD-21, NFR7).
- Testing priorities in order: (1) stock incl. concurrency tests (N concurrent orders for last unit yield exactly one success; reserve vs adjust race; crossed-line-order multi-line orders; double restore no-op); (2) payment ledger and webhook (valid/invalid signature, duplicate, expired-link payment, cancelled-order payment, amount mismatch, derived status) with a signed-payload replay script in `Backend/cli/`; (3) order state machine and pure deposit/refund/rounding functions (table cases); then Playwright flows (UJ-1 order, admin confirm and dispatch, admin refund) with axe checks; stock and ledger tests run against real PostgreSQL via Compose (AD-20, AD-3, AD-5).
- Decided after review: daily money view shows cash, momo and paystack separately with refunds as negative lines; admin home flags `new` orders older than 24 h (nothing auto-cancels) (Decided After Review).

### UX Design Requirements

**Design tokens**

UX-DR1: Implement colour tokens exactly as in DESIGN.md (primary #994522, primary-hover #7b2f0d, secondary #7f5700, tertiary #2c6947, error #ba1a1a, background #fff8f5, on-surface #1f1b18, surface container tiers, outline #88726b, outline-variant #dbc1b8, focus-ring #994522, focus-ring-on-dark #ffb59a, scrim #1e1a17) as Tailwind/Spartan theme variables; light theme only (no dark mode in v1).
UX-DR2: Enforce colour-use rules: `outline` and `outline-variant` are never used for text; `primary-container` (#b85d38) and `tertiary-container` are never behind small text (tertiary-container unused); every new text colour pair is verified at 4.5:1 (3:1 for large text and UI boundaries).
UX-DR3: Implement typography tokens: Playfair Display (display-hero 48/56 700 and mobile 32/40, headline-lg 36/44 and mobile 26/34, headline-md 24/32, headline-sm 20/28) and Plus Jakarta Sans (title-md 18/26/700, body-lg 16/26, body-md 14/22, caption 12/18/500, label-lg 14/20/600, label-md 12/16/600, label-currency 16/22/700); use `-mobile` headline variants under 768px; sizes in rem.
UX-DR4: Font loading limited to Plus Jakarta Sans weights 400/500/600/700 and Playfair Display 600/700, all with `font-display: swap`; no other web fonts.
UX-DR5: Type rules: body text never below 14px (16px default for body copy, form inputs and checkout so iOS does not zoom); 12px only for caption and label-md (timestamps, SKU, legal, badge labels); prices, sizes, status, errors and instructions never below 14px; body line height at least 1.4; no fixed-height text containers (WCAG 1.4.12).
UX-DR6: All prices rendered in `label-currency` with the `GH₵` prefix (for example `GH₵ 420`); admin money inputs show `GH₵` as a visible prefix, not in the value.
UX-DR7: Spacing and layout tokens: 8pt scale (4, 8, 12, 16, 24, 40; space-xs..xl), gutter/margin 16px mobile, 24px margins at 768px, 40px margin and 24px gutter at 1024px+, container max 1280px, dialog max 480px.
UX-DR8: Radius tokens: 4px buttons/inputs, 8px cards, 12px drawers/sheets/modals, full for chips/badges/icon buttons; elevation by tonal layers and 1px borders, with only one Layer-2 shadow (`0 8px 24px -4px rgba(30,26,23,0.08)`) and a 40% scrim for modals; no heavier shadows or gradients.
UX-DR9: Accessibility tokens: tap-target-min 44px and comfortable 48px, 8px minimum clearance between adjacent targets, focus ring 2px with 2px offset, and sticky bottom bars reserve their height as page padding and respect device safe area.

**Components (DESIGN.md + EXPERIENCE.md)**

UX-DR10: Buttons: `button-primary` (one main action per view, 48px high, min 44px wide), `button-secondary` (1.5px on-surface outline), `button-whatsapp` (forest green, WhatsApp glyph plus the word "WhatsApp", only for WhatsApp contact), `button-destructive` (only inside confirmation dialogs for cancel and refund); disabled buttons keep their label at 60% opacity and show the reason in adjacent text.
UX-DR11: Icon buttons: 44px square round, always with an accessible name and a desktop tooltip; visible text label wherever space allows (for example "Open cart, 2 items", "Close", "Search", "Call Ama").
UX-DR12: Inputs: 48px high, white fill, 1px outline border, 2px focus-ring on focus, 2px error border plus error icon and message on error; visible label above every field; placeholders are examples only; required fields marked with the word "required"; errors linked via `aria-describedby`.
UX-DR13: Filter chips and size options: 44px high; selected = primary fill with check icon; unavailable size = dashed border, strikethrough, muted colour and visible "Sold out" text included in the accessible name ("Size M, sold out, unavailable"), focusable but not selectable.
UX-DR14: Product card: single link to the product page; 3:4 photo, name, 2-line description, price in label-currency; sold-out product keeps its place, greys the photo and shows a "Sold out" tag with icon; optional gold "Featured" tag; no quick-add and no wishlist heart.
UX-DR15: Status badges: pill with icon plus text label (never colour alone): success (in stock, paid, delivered), warning (part-paid, unreachable, not opened), danger (failed, cancelled, error), neutral (new, unpaid), info (confirmed, dispatched, refunded, held for re-delivery); order status and payment status shown as two separate badges.
UX-DR16: `highlight-unopened` for orders not opened in 30 minutes: gold wash, 4px gold start border and the visible text "Not opened yet" with elapsed time; clears when anyone opens the order; applies to both order card and list row.
UX-DR17: Bottom action bar (min 72px, top border, Layer-2 shadow) docked on cart, checkout and admin order detail on mobile: summary left, one primary action right.
UX-DR18: Cart drawer and sheets: surface-container-lowest, 12px radius, 40% scrim, focus trapped, close button at least 44px at top end; right-side drawer on 1024px+, bottom sheet at 360px.
UX-DR19: Toast: inverse-surface, min 48px high, auto-dismiss after at least 6 s and pausable, placed above bottom bars with 8px clearance and never covering a focused element; optional `toast-action` (for example "Undo") in inverse-primary at 44px; toast text is duplicated to the polite live region; errors are also written into the page, never toast-only.
UX-DR20: Banners: `banner-alert` (error container, 4px error start border) and `banner-notice` (gold, 4px start border), inline, persistent, with icon and text.
UX-DR21: Dialog (max 480px, 12px radius, centred on desktop, bottom-anchored on mobile, headline-sm title, actions right-aligned or stacked full-width on mobile with the safe action first) and `alertdialog` (adds 4px gold top border and icon) used for session expiry and interruptions.
UX-DR22: Quantity stepper: separate 44px minus and plus buttons with 8px clearance in a 1px outline frame; accessible names "Decrease quantity, <product>" and "Increase quantity"; min 1; plus is disabled at the available maximum with text "That is all we have in this size." beneath.
UX-DR23: Radio options (min 48px; selected = primary-fixed fill, 2px primary border, filled dot, text; size options add a check icon).
UX-DR24: Skeleton loaders matching final layouts (3:4 image blocks, order cards), no shimmer under `prefers-reduced-motion`, `aria-hidden` blocks with one polite "Loading" announced by the container.
UX-DR25: Admin order card (under 640px): reference, customer, area, total, both badges, time since placed, separate 44px Call and WhatsApp buttons; the reference/customer name is the single real link stretched over the card via `::after` with the Call/WhatsApp buttons stacked above it (no nested interactive elements); desktop `list-row` (min 48px, sticky header in label-md, selected row = primary-fixed plus a text marker) uses the same pattern.
UX-DR26: Tabs: 44px, label-lg, selected = primary text plus 3px underline.
UX-DR27: Admin navigation: bottom tab bar on mobile (Orders, Products, Today, More) and left rail on desktop; 44px items with icon plus visible label, active item primary-fixed; hidden items for staff are not shown disabled.
UX-DR28: Product gallery: primary photo first; 44px "Previous photo"/"Next photo" buttons and a thumbnail strip on every breakpoint (swipe is only a convenience, WCAG 2.5.1); visible "Photo 2 of 5" text; arrow keys navigate when focused; pinch zoom allowed; alt text from name, colour and view.
UX-DR29: Size selector: free-text sizes per product, none preselected, one at a time, arrow-key navigation; shows only total availability, never stockroom names or counts; colour selector (swatch plus colour name text) only when the product has colours and updates photos and size availability.
UX-DR30: Delivery guidance block on the product page: native `select` labelled "Delivery area"; after a pick shows "Roughly GH₵ X to Y. A guide only. The real fee is confirmed by phone."; "Delivery cost is confirmed by phone after you order." when the area has no range; choice remembered in the browser and reset to "Choose your area" if the remembered area was removed.
UX-DR31: Cart drawer behaviour: opens after Add to cart (no navigation) and from the cart icon; lines show photo, name, size, colour, stepper, text "Remove" button; subtotal and "Delivery fee: confirmed by phone after you order"; "Checkout" button; Esc closes; cart persists in localStorage with try/catch fallback to in-memory state.
UX-DR32: Catalog filter sheet: category, size, colour, price; full-screen sheet applying on a "Show N results" button on mobile, live sidebar on desktop; active filters as removable chips; sort newest / price low to high / price high to low; "Load 24 more" button (no infinite scroll) moving focus to the first new product.
UX-DR33: Header search: field with visible label on focus, submit by Enter or search button, results use the catalog grid at `/search?q=`.
UX-DR34: Discount code field at checkout: text field (`autocapitalize="characters"`, `spellcheck="false"`) with "Apply"; valid shows the discount line and new total; invalid/expired shows inline "This code is not valid or has expired."; code removable.
UX-DR35: Payment choice at checkout: radios "Pay on delivery (cash or mobile money)" and "Pay now online with Paystack"; when the deposit rule applies a note under pay-on-delivery reads "For your first order of GH₵ 500 or more, we will ask for a deposit before dispatch."
UX-DR36: Phone field accepts 0XX XXX XXXX and +233 forms, normalised on save, with the error "Enter a Ghana phone number, for example 024 123 4567." that keeps other entered data (checkout and admin).
UX-DR37: Newsletter form (Home, About, footer): single email field and "Join the list" button; success "Thanks. You are on the list."; duplicate email shows the same success message.
UX-DR38: Admin Call and WhatsApp buttons: `tel:` and `https://wa.me/` links, 44px, labelled "Call <first name>" / "WhatsApp <first name>"; accessible name starts with the visible words (WCAG 2.5.3); WhatsApp link prefilled with a greeting including the order reference.
UX-DR39: Confirm order dialog: required stockroom choice listing each stockroom with whether it covers every line; shortage text "Only 1 in Kumasi, need 2. Transfer stock to Kumasi or choose another stockroom." with a "Transfer stock" button that opens the Transfer dialog and returns to Confirm; Confirm disabled until one stockroom covers every line; afterwards the order shows "Ships from <stockroom>".
UX-DR40: Stockroom stock grid (product editor, Stock): variants by stockroom with numeric steppers and one save for the change set; no value below 0 with inline error; under 640px and at 400% zoom reflows to one card per variant with labelled steppers and no horizontal scroll.
UX-DR41: Transfer dialog: variant, from, to, quantity (max = from-stockroom count, error "Accra has 4."), confirm button reads "Move 3 of Red / M from Accra to Kumasi"; movement recorded with who, when, quantity.
UX-DR42: Photo manager: multi-upload (camera or gallery), drag handles plus "Move earlier"/"Move later" buttons, one "Main photo", 3:4 crop preview with movable focus, client-side resize (long edge about 1600px) before upload, per-photo progress text ("Uploading 2 of 4, 60%"), failed upload shows "Photo 3 did not upload." with Retry and Remove without affecting others, and retry never duplicates.
UX-DR43: Confirmation dialog for cancel, refund, mark unreachable, hold, restock, manual mark-paid and transfer: states amounts and stock effect; destructive button repeats the action ("Cancel order"), safe button ("Keep order") is first in reading order and initially focused.
UX-DR44: Undo for simple status steps (dispatch, delivered): focusable "Undo (28s)" button placed above the bottom action bar for at least 30 s, countdown pauses on focus/hover and when the tab is hidden, announced once ("Undo available for 30 seconds"); not applicable to Confirm order or steps that trigger messages or stock changes.
UX-DR45: Newsletter export button downloads a CSV and confirms "Downloaded 128 sign-ups."
UX-DR46: Order status stepper and badges on admin order detail showing order status and payment status separately with icon and text.

**Responsive behavior**

UX-DR47: Mobile-first layouts designed at 360px and working to 320px, reflowing to a single column at 320px and at 400% zoom without two-direction scrolling; viewport never disables zoom (no `user-scalable=no` or `maximum-scale=1`).
UX-DR48: Storefront breakpoints: 360px = 2-column catalog, sticky Add to cart bar, full-screen filter sheet, bottom-sheet cart; 768px = 3-column catalog, photo above details; 1024px+ = 3-4 column catalog with filter sidebar, split product page (gallery left, details right), right-side cart drawer, inline header nav, 12 columns capped at 1280px.
UX-DR49: Admin breakpoints: 360px = bottom tab bar, cards for lists, bottom action bar on order detail; 768px = two-column cards and left rail; 1024px+ = left rail, orders table with side panel, product table with size columns and per-stockroom split, multi-column Daily review; below 640px the stock grid, product table and Daily review become stacked cards with labelled values.
UX-DR50: Storefront works inside Instagram and WhatsApp in-app browsers: no popups, `window.open`, downloads, service-worker-only features or clipboard permissions; plain `https://wa.me/` and `tel:` links; Paystack opens in the same view and returns to the confirmation page; the first screen from an Instagram link is the product page with a visible logo link to Home.
UX-DR51: Performance guardrails: responsive width-appropriate image sources, lazy loading below the fold, hero and first product photo eager, image boxes reserve 3:4 ratio (CLS under 0.1), no autoplay video, no decorative photography weight.
UX-DR52: Motion: drawers and sheets slide 200 ms; no auto-playing media, no carousel auto-advance (hero is a single image); under `prefers-reduced-motion` drawers appear without sliding, skeletons do not shimmer, no parallax.

**Accessibility**

UX-DR53: Meet WCAG 2.1 AA plus 2.2 criteria 2.2.1 (timing adjustable), 2.4.11 (focus not obscured, via `scroll-padding-bottom` for sticky bars), 2.5.1 (pointer gestures), 2.5.3 (label in name), 3.3.7 (redundant entry) and 3.3.8 (accessible authentication: paste allowed, no cognitive test) on storefront and admin.
UX-DR54: Every interactive element shows the 2px focus ring with offset (focus-ring-on-dark on dark surfaces); `outline: none` never used without replacement; targets at least 44x44px.
UX-DR55: Focus management: focus moves into drawers, sheets and dialogs on open (title for informational dialogs, first field for forms, safe button for confirmations, "Stay signed in" for the session alertdialog), is trapped, returns to the opener on close (or nearest logical heading/list container if removed); browser Back closes the topmost sheet or drawer (history entry pushed on open) and Esc does the same; after route change focus moves to the page heading and the title is announced; overlays stack at most one level deep.
UX-DR56: Skip link to main content on every page; unique page titles; `lang="en-GH"`; product photo alt text from name, colour and view; decorative images `alt=""`.
UX-DR57: Colour is never the only signal for sold-out, status, payment state, unopened highlight or form errors; each always has icon and text.
UX-DR58: Keyboard support: Tab follows reading order; Esc closes the topmost overlay; Enter submits forms; arrow keys within size selectors, radio groups and tabs; every action (including photo reordering and stock transfers) operable without a pointer; admin desktop shortcuts `/` (focus search) and `g o`/`g p`/`g d` (optional).
UX-DR59: Form error handling: inline message at the field plus a summary at the top that receives focus (summary not live); entered data never cleared; checkout never asks twice for the same information.
UX-DR60: Screen-reader strings: "Size M, sold out, unavailable"; cart count announced on change; admin order rows read "Order OF-1042, Ama Mensah, Kumasi, GH₵ 420, New, Unpaid, not opened yet."

**Live regions**

UX-DR61: Mount exactly one polite (`role="status"`) and one assertive (`role="alert"`) live region, empty, in the app shell on storefront and admin at page load, never removed or re-created on route change; all components write to these two regions; identical consecutive text is not repeated and bursts collapse to the latest message.
UX-DR62: Implement the announcement strings: cart ("Cart: 3 items, subtotal GH₵ 840."), checkout stock conflict (assertive), new order ("New order OF-1042 from Ama."), unopened count ("2 orders not opened yet."), status changes ("Order OF-1042 is now Confirmed." / "Order OF-1042 payment is now Part-paid."), result counts ("24 results."), load more ("24 more products loaded. Showing 48 of 96."), loading ("Loading." then "Loaded."), undo available, resend-code countdown (once, then "You can ask for a new code now."), save result ("Saved." / assertive "Could not save. Your changes are kept.").

**States**

UX-DR63: Empty states with next action: catalog/search ("We found nothing for 'kente shirt'." plus clear-filters and category links), cart ("Your cart is empty." + "Browse the shop"), lookbook ("New looks are coming soon."), admin lists ("No orders yet. New orders will appear here and in WhatsApp." / "No products yet. Add your first product.").
UX-DR64: Page-load error banner "We could not load this page. Check your connection and try again." with Try again button, keeping last good data visible; not-found page "We could not find that page." with links to Shop and Home; removed product shows "This item is no longer available" with similar products from the same category.
UX-DR65: Offline states: storefront persistent notice ("You are offline. Browsing works with what is already loaded. Reconnect to place your order.") with Place order disabled and the reason shown and cart kept; admin banner (read-only, write actions disabled with reason, nothing queued silently).
UX-DR66: Sold-out states: size struck through/dashed/labelled; if all sizes sold out the Add to cart button is replaced by "Sold out" text and the page stays indexable; sold-out while shopping at checkout: order not placed, assertive banner "Size M of the Ankara dress just sold out.", line flagged with Remove and "Choose another size", rest of form kept; all sizes gone offers "Browse similar shirts".
UX-DR67: Checkout duplicate/offline state: idempotency key generated when the form first renders; on timeout banner "We may have received your order. Check before trying again." with "Check my order" and "Try again" (same key; the browser remembers the key, so resubmitting returns the existing order and shows its confirmation; the lookup page stays reference plus phone only); form and cart kept; Place order shows "Placing order..." with spinner and cannot be re-submitted.
UX-DR68: Paystack abandoned-return state on confirmation: "Your payment was not completed. Your order is saved as unpaid. We will contact you, or you can pay again." with "Pay now with Paystack" (only once an admin-issued payment link exists) and boutique contact buttons; the order is not cancelled.
UX-DR69: Admin payment states on order detail: Unpaid (neutral), link sent ("Link sent by WhatsApp at 14:05. Expires in 24 hours." with Resend; expired shows "Link expired" and Resend), Part-paid ("Deposit GH₵ 150 paid. Balance GH₵ 350 to collect on delivery."), Paid (method and time; manual "Mark as paid" is admin only, hidden from staff, requires confirmation and records who), Refunded (amount, 5% deduction, MoMo number, who and when).
UX-DR70: Unreachable state: "Mark unreachable" shows a warning banner with the cancel date and 7 days left, days left on the card, a "Reached the customer" button to clear it, and the automatic-cancel log text "Cancelled automatically: customer unreachable for 7 days."
UX-DR71: Failed state: staff or admin can mark an order Failed, which shows a warning badge "Awaiting admin decision" (staff see "Waiting for the admin to decide what happens to the goods." and no actions) until the admin decides. Admin-only failed-delivery dialog "What should happen to the goods?" with "Hold for re-delivery" (preselected when paid) and "Return to stock" (preselected when customer refused to pay); Held state shows an info badge "Held for re-delivery", a banner with date and days left (updated daily, not live), an Orders-list filter "Held for re-delivery", and admin-only actions "Re-deliver" and "Return to stock now" (with confirmation); automatic return log "Returned to stock automatically: held 7 days without re-delivery."
UX-DR72: Cancel dialogs: unconfirmed order ("The reserved stock is released. Cancel this order?"), confirmed order (stock returns to the origin stockroom), part-paid order (states the deposit refund with 5% deduction; buttons "Cancel and refund deposit" and "Keep order").
UX-DR73: Refund dialog (admin only): shows paid amount split into items and delivery, 5% deduction, delivery-refund explanation, and the server-computed refund to the paying number (for example "Refund GH₵ 424 ... 054 000 0000"); "Refund delivery" tick when the rider went out (refund GH₵ 399); admin records amount, number, date after paying manually by MoMo; staff never see Refund.
UX-DR74: New order arrival state: bell badge with count, toast "New order OF-1042 from Ama", in-app notification list on admin home; admin home counts unopened orders and flags `new` orders older than 24 h ("New for over 24 hours", cleared when the order leaves New; nothing auto-cancels).
UX-DR75: Deposit request flow: banner "New customer, GH₵ 500 or more: ask for a deposit before dispatch." with "Request deposit"; dialog shows percentage, order total and rounded deposit and "Send Paystack link by WhatsApp or SMS"; order shows "Deposit link sent, expires in 24 hours"; "Mark deposit as paid" (admin only) with confirmation as manual fallback.
UX-DR76: Delivered dialog records "Amount collected and how" (cash or mobile money) prefilled with the balance, logged with who and when; delivery price entry via "Set delivery price" updating the order total and the audit log.

**Admin sign-in and session**

UX-DR77: Login step 1 (`/admin/login`): "Email or phone" (`autocomplete="username"`), "Password" (`autocomplete="current-password"`, show/hide text button, paste allowed), "Forgot password?" link; failure message "That email, phone or password did not match." never saying which part is wrong; after repeated failures "Too many tries. Wait 15 minutes or call the owner."
UX-DR78: Verify step (`/admin/login/verify`): one numeric field "WhatsApp code" (`type="text"`, `inputmode="numeric"`, `autocomplete="one-time-code"`, `pattern="[0-9]*"`, paste allowed, not six boxes); shows "Sent to WhatsApp on 024 *** 4567"; wrong code is an inline `role="alert"` "That code is not right." with focus returned to the field; "Send a new code" disabled for 30 s with once-announced countdown; pending login state kept in sessionStorage so reload/Back/WhatsApp switch resumes at the code step, and Back to step 1 keeps typed values.
UX-DR79: Password reset: `/admin/login/forgot` (identical response for known or unknown accounts) then `/admin/login/reset` (code field, "New password" and "Confirm new password" with `autocomplete="new-password"`, rules stated in text before typing); success returns to login with "Your password was changed. Sign in with the new password."
UX-DR80: Session expiry: after 28 minutes without user input an `alertdialog` ("You will be signed out in 2 minutes because this page has been idle. Stay signed in?") with "Stay signed in" (initial focus) and "Sign out now", announced once, minutes-left text updating about every 15 s in a non-live element; session checked before the next write after returning from WhatsApp with a clear message if expired.
UX-DR81: Draft autosave and restore: product, stock and photo-editor edits autosave to a local draft every few seconds; after re-login the admin returns to the same route with "We restored your unsaved changes." (photos not uploaded must be re-added and the message says so); autosave failure shows "Changes could not be saved on this device."; typed data never silently discarded.
UX-DR82: Permission-denied handling: staff never see Refund, Mark as paid, the failed-delivery decision, money totals, Settings hub, discounts, delivery areas, stockrooms, homepage, lookbook, newsletter or users (hidden, not disabled); a direct URL shows "You do not have access to this page."

**Information architecture and content**

UX-DR83: Implement the storefront routes (`/`, `/shop`, `/shop/:category`, `/search`, `/product/:slug`, `/checkout`, `/order/:ref`, `/lookbook`, `/lookbook/:slug`, `/about`, `/contact`, `/404`) and admin routes (`/admin/login`, `/admin/login/verify`, `/admin/login/forgot`, `/admin/login/reset`, `/admin`, `/admin/orders`, `/admin/orders/:id`, `/admin/daily`, `/admin/products`, `/admin/products/new`, `/admin/products/:id`, `/admin/stock`, `/admin/homepage`, `/admin/lookbook`, `/admin/lookbook/:id`, `/admin/discounts`, `/admin/delivery-areas`, `/admin/stockrooms`, `/admin/newsletter`, `/admin/users`, `/admin/settings`) per the EXPERIENCE.md IA tables.
UX-DR84: Every storefront route has a unique title, description and Open Graph image (product pages use primary photo, name and price), clean slugs and a sitemap.
UX-DR85: Settings hub (`/admin/settings`) links the seven admin-only configuration screens and displays the deposit rule (GH₵ 500 threshold on item total after discount before delivery; percent, admin-editable [ASSUMPTION]); delivery areas screen supports add, rename, reorder, remove (with confirmation) and a low/high GH₵ range or "no range".
UX-DR86: Microcopy rules: plain English, no exclamation marks, emoji or urgency language; exact delivery wording "Delivery fee: confirmed by phone after you order" on cart, checkout and confirmation; contact details, address, hours and story shown as `[OPEN: ...]` placeholders until the owner supplies them; banned: wishlist, urgency/scarcity badges, shopper-facing countdowns, free-delivery bars, popups, newsletter popups, PINs, shared staff terminals.
UX-DR87: Form field attributes per the Forms table (types, `inputmode`, `autocomplete`, `autocapitalize`, `enterkeyhint`) for name, phone, street address, town/area, landmark (`autocomplete="off"`, required, not stored on a profile), email, discount code, search, quantities, price/range/amount, login fields and WhatsApp code.
UX-DR88: Product editor and quick-entry flow works on phone and laptop: name, description, category, price, free-text sizes and colours per product, per-stockroom stock and photos on one save; saved products appear in the storefront catalog with correct total availability.
UX-DR89: Checkout bot-check state (Cloudflare Turnstile): loading ("Checking that you are not a robot..." in a polite status, Place order waits); failed ("We could not verify this. Try again." with Try again, form and cart kept); repeated failure or cannot load ("We could not run the security check. You can still place your order; we will confirm it by phone." with stricter rate limiting, never a silent block); works inside Instagram's in-app browser (no popups); accessible per WCAG 3.3.8 (no puzzle, transcription or other cognitive-function test).

### FR Coverage Map

FR1: Epic 3 - Home page with hero, category showcase, featured products
FR2: Epic 3 - Catalog with search, filters, sort and 3:4 cards
FR3: Epic 3 - Product page, gallery, size selector, delivery-area guide
FR4: Epic 4 - Cart drawer
FR5: Epic 3 - About, Contact, footer and newsletter sign-up
FR6: Epic 3 - Share previews and search indexing
FR7: Epic 4 - Guest checkout with required phone number
FR8: Epic 4 (pay on delivery) and Epic 7 (online with Paystack) - Payment choice
FR9: Epic 4 - Discount code and order total
FR10: Epic 4 - No ordering of out-of-stock sizes
FR11: Epic 4 - Order confirmation page
FR12: Epic 5 - New-order alerts and 24-hour flag
FR13: Epic 5 - Order detail with call and WhatsApp
FR14: Epic 5 - Delivery price on the order
FR15: Epic 7 - Paystack payment link, resend, mark paid
FR16: Epic 5 - Order and payment statuses with history
FR17: Epic 5 - Unreachable flag and 7-day auto-cancel
FR18: Epic 5 - Failed delivery, hold or return to stock
FR19: Epic 7 - Refunds with the 5% deduction
FR20: Epic 2 - Size and colour variants with stock per stockroom
FR21: Epic 2 - Product add and edit on phone and laptop
FR22: Epic 4 - Total availability and stock reservation
FR23: Epic 4 (discount codes) and Epic 2 (delivery cost ranges by area) - Admin settings
FR24: Epic 5 - Daily review: orders, stock, money collected
FR25: Epic 1 - Secure login for admin and staff with roles
FR26: Epic 5 - Record cash or mobile money collected at delivery
FR27: Epic 3 - Lookbook pages
FR28: Epic 3 - Hero and featured products control
FR29: Epic 2 - Multiple product photos, primary, reorder, 3:4 crop
FR30: Epic 3 - Newsletter list view and export
FR31: Epic 2 - Stockrooms management
FR32: Epic 2 - Stock transfers between stockrooms
FR33: Epic 5 - Choose origin stockroom when confirming
FR34: Epic 7 - Deposit rule for new customers
FR35: Epic 2 (admin defines areas) and Epic 3 (shopper picks an area) - Delivery areas
FR36: Epic 4 - Reservation until confirmed or cancelled, with the shortage prompt in Epic 5
FR37: Epic 1 - Password reset by WhatsApp code and 30-minute timeout
FR38: Epic 1 - Email or phone plus password with WhatsApp code
FR39: Epic 4 - Turnstile bot check on checkout
NFR1-NFR8: addressed within each epic and verified in Epic 6 (go-live readiness)

## Epic List

### Epic 1: Foundation and Secure Admin Access
The project is scaffolded (repo, local environment, database, API, Angular shell) and the owner and staff can sign in securely, reset a password and be signed out safely.
**FRs covered:** FR25, FR37, FR38

### Epic 2: Catalog, Stock and Delivery Areas
The admin can add and edit about 150 products with sizes, colours and photos, manage stockrooms (Accra, Kumasi and more), transfer stock, and set delivery areas with rough cost ranges.
**FRs covered:** FR20, FR21, FR23 (delivery ranges), FR29, FR31, FR32, FR35 (admin side)

### Epic 3: Browsing the Boutique
Shoppers can browse the home page, catalog, product pages, lookbook, About and Contact, pick their delivery area, sign up to the newsletter and share links that preview well. The admin controls the hero, featured items and lookbook, and can see and export the newsletter list.
**FRs covered:** FR1, FR2, FR3, FR5, FR6, FR27, FR28, FR30, FR35 (shopper side)

### Epic 4: Placing an Order
Shoppers can fill a cart, check out as a guest, apply a discount code and place a pay-on-delivery order, with stock held for them, a bot check and a clear confirmation. The admin can create discount codes.
**FRs covered:** FR4, FR7, FR8 (pay on delivery), FR9, FR10, FR11, FR22, FR23 (discount codes), FR36, FR39

### Epic 5: Fulfilling Orders and the Daily Review
The admin and staff are alerted to new orders, confirm them by call or WhatsApp, record the delivery price, choose the stockroom, move orders through delivery, handle unreachable, failed and cancelled orders, record cash and mobile money collected, and review the day's orders, stock and money.
**FRs covered:** FR12, FR13, FR14, FR16, FR17, FR18, FR24, FR26, FR33

### Epic 6: Go-Live Readiness
The owner's data is safe and the shop is ready to launch: backups with a tested restore, error tracking, performance and accessibility checks, and end-to-end tests of the main flows.
**FRs covered:** none new; verifies NFR1-NFR8

### Epic 7: Online Payment, Deposits and Refunds
Customers can pay online with Paystack, new customers with large orders pay a deposit before dispatch, and the admin can refund cancelled paid orders. The daily money view includes Paystack.
**FRs covered:** FR8 (online option), FR15, FR19, FR34

## Epic 1: Foundation and Secure Admin Access

The project is scaffolded and verified end to end (repo, local environment, database, API, generated client, Angular shell, CI), the brand theme and accessible app shell exist, and the owner and staff can sign in with a password plus a WhatsApp code (SMS fallback), reset a password, be signed out safely after 30 idle minutes, and have staff accounts managed by the admin. No public sign-up exists. Delivers FR25, FR37, FR38.

### Story 1.1: Greenfield Scaffold, Local Environment and CI

As a developer,
I want the repository scaffolded and verified end to end,
So that every later story builds on a running, tested and boundary-enforced base.

**Needs from earlier stories:** none (first story). **Creates tables:** none (empty baseline Prisma migration only).

**Covers:** infrastructure; AD-1, AD-2, AD-4, AD-14, AD-15, AD-17, AD-20, AD-21 (health and logs).

**Acceptance Criteria:**

**Given** an empty repository
**When** the scaffold is created
**Then** `Frontend/` is an Angular 22.x app (standalone components, signals, SSR enabled, Spartan.ng + Tailwind CSS installed) with `src/app/{storefront,admin,shared,api-client}` and two lazy-loaded route groups, `''` (storefront) and `/admin`
**And** `Backend/` is a NestJS app created with the Nest CLI 11.x, with the Nest 11 versus 12 question rechecked at the start of the story and the chosen major recorded in the README
**And** `Backend/src/modules/` contains empty `catalog`, `stock`, `orders`, `payments`, `notifications`, `customers`, `identity`, `content`, `media`, `settings` folders (each `api`, `domain`, `data`, `<module>.service.ts`) and `Backend/src/shared/{money,ids,errors,config,audit,redaction}` exist, plus `Backend/{prisma,openapi,cli}`
**And** all dependency versions are pinned through the lockfiles.

**Given** the repository root
**When** a developer runs `docker compose up`
**Then** PostgreSQL (major version pinned in the compose file) and MinIO start with healthy health checks
**And** `.env.example` lists variable names only, with no secrets, and the repo contains no real secret values.

**Given** the typed config service in `shared/config`
**When** the API boots with a missing or invalid required variable
**Then** it exits immediately with a message naming the variable (fail fast)
**And** no code outside the config service reads `process.env` (enforced by an ESLint rule)
**And** a boot check is in place that refuses to start in `NODE_ENV=production` when the `stub` notification adapter is enabled (check wired now, adapter arrives in Story 1.4).

**Given** Prisma
**When** the database layer is set up
**Then** Prisma is pinned to 7.x (not 8) with `schema.prisma` and `prisma migrate`
**And** one empty baseline migration is committed and applies cleanly to a fresh database
**And** the `pgboss` schema is excluded from Prisma drift checks
**And** the README states that raw SQL is allowed only in `stock` guarded updates and in hand-written SQL inside committed migrations, and that no manual schema edits are permitted.

**Given** the shared building blocks
**When** unit tests run
**Then** `shared/ids` produces UUID v7 values, `shared/money` exposes integer-pesewas helpers (no floats or decimals) with a placeholder-free `roundCedi` (half up to a multiple of 100 pesewas) covered by table tests, and `shared/errors` defines the error envelope `{ code, message, details? }` returned by a global exception filter
**And** a global validation pipe (`class-validator`, whitelist, forbid unknown properties) is registered for every endpoint
**And** `shared/redaction` masks name, phone and address fields and is applied in the logger (AD-18).

**Given** the running API
**When** a client calls `GET /api/v1/health`
**Then** it returns 200 with the database reachable, and the queue field reports `not configured` until Story 1.4 adds pg-boss
**And** it returns 503 with the error envelope when the database is unreachable
**And** every request is logged as structured JSON with a request id and no PII (AD-21).

**Given** `@nestjs/swagger` is configured
**When** the spec generation script runs
**Then** the OpenAPI document is written to `Backend/openapi/` and a typed Angular client is generated into `Frontend/src/app/api-client/` that includes the health endpoint
**And** the generated client is marked as generated and never hand-edited
**And** CI fails when the committed spec or client differs from freshly generated output (stale check).

**Given** ESLint with `eslint-boundaries` (or equivalent) configured from the module dependency diagram
**When** a file in `payments` or `stock` imports from `orders`, or any module imports another module's `data` layer
**Then** lint fails with a boundary violation
**And** a deliberate-violation fixture test proves the rule triggers.

**Given** the test setup
**When** `npm test` runs in `Backend/`
**Then** Jest runs unit tests and an integration test suite against the real PostgreSQL from Compose (migrations applied to a throwaway database per run), and a sample integration test passes
**And** `Frontend/` runs unit tests and one Playwright smoke test that loads `/` and `/admin` and asserts a 200 response and a visible heading.

**Given** a pull request
**When** the CI pipeline runs
**Then** it executes install, lint (including boundaries), type-check, migration apply on a fresh Postgres service, unit and integration tests, the stale OpenAPI/client check, the Angular production build and the Playwright smoke test
**And** the pipeline fails if any step fails
**And** the admin route group is a separate lazy chunk that is not part of the storefront initial bundle (verified by build output).

### Story 1.2: Brand Theme, Base Components and Accessible App Shell

As a shopper or admin,
I want a consistent, readable and accessible interface,
So that every screen is usable on a phone and by keyboard and screen reader.

**Needs from earlier stories:** Story 1.1 (Angular app, Tailwind and Spartan.ng, route groups). **Creates tables:** none.

**Covers:** UX-DR1 to UX-DR12, UX-DR20, UX-DR47, UX-DR52 to UX-DR59, UX-DR61, UX-DR62 (live-region mechanism and announcement helper), UX-DR86 (microcopy rules); AD-15, AD-4.

**Acceptance Criteria:**

**Given** DESIGN.md colour tokens
**When** the Tailwind/Spartan theme is configured
**Then** every colour token (primary #994522, primary-hover #7b2f0d, secondary #7f5700, tertiary #2c6947, error #ba1a1a, background #fff8f5, on-surface #1f1b18, surface container tiers, outline #88726b, outline-variant #dbc1b8, focus-ring #994522, focus-ring-on-dark #ffb59a, scrim #1e1a17) is defined as a theme variable and only the light theme exists
**And** `tertiary-container` is defined but not used by any component, and `primary-container` is never placed behind small text
**And** a unit/lint check fails when `outline` or `outline-variant` is applied as a text colour (UX-DR1, UX-DR2)
**And** every text and UI-boundary colour pair used by the base components is recorded with its contrast ratio and meets 4.5:1 (3:1 for large text and UI boundaries).

**Given** the typography tokens
**When** a page renders at 767px and at 768px width
**Then** the `-mobile` headline variants apply below 768px and the desktop variants from 768px, using Playfair Display for display and headlines and Plus Jakarta Sans for body and labels, with sizes in rem
**And** only Plus Jakarta Sans 400/500/600/700 and Playfair Display 600/700 load, all with `font-display: swap`, and no other web font is requested
**And** body copy and form inputs render at 16px, no text is below 14px except caption and label-md at 12px, body line height is at least 1.4 and no text container has a fixed height (UX-DR3, UX-DR4, UX-DR5).

**Given** spacing, radius, elevation and accessibility tokens
**When** the base components render
**Then** the 8pt spacing scale, gutters (16px mobile, 24px margins at 768px, 40px margin and 24px gutter at 1024px+), 1280px container cap, 480px dialog max, radius tokens (4px, 8px, 12px, full), the single Layer-2 shadow and 40% scrim are available as tokens and no other shadow or gradient is defined
**And** the 44px minimum and 48px comfortable tap-target tokens, 8px target clearance and a 2px focus ring with 2px offset exist, and sticky bottom bars reserve their height as page padding and respect the device safe area (UX-DR7, UX-DR8, UX-DR9).

**Given** the base components
**When** each is rendered in a component test page
**Then** `button-primary` (48px high), `button-secondary`, `button-whatsapp` (WhatsApp glyph plus the word "WhatsApp") and `button-destructive` exist, and a disabled button keeps its label at 60% opacity with an `aria-describedby` reason slot
**And** icon buttons are 44px round and require an accessible name input (build fails or a dev-mode error is thrown when it is missing) and show a tooltip on desktop hover and focus
**And** text inputs are 48px high with a visible label above, example-only placeholders, the word "required" for required fields, a 2px error border plus error icon and message on error, and the message linked through `aria-describedby`
**And** `banner-alert` and `banner-notice` render inline with icon, text and 4px start border (UX-DR10, UX-DR11, UX-DR12, UX-DR20).

**Given** the price helper
**When** a price in integer pesewas is displayed
**Then** the Angular pipe formats it as `GH₵ 420` (en-GH, prefix, `label-currency` style) and `GH₵ 420.50` only when pesewas are non-zero
**And** admin money inputs show `GH₵` as a visible prefix that is not part of the value and send integer pesewas
**And** no money, deposit, refund or stock rule is computed in the client (UX-DR6, AD-4).

**Given** the app shell on storefront and admin
**When** the page loads
**Then** exactly one empty `role="status"` (polite) region and one empty `role="alert"` (assertive) region are mounted in the shell and are never removed or re-created on route change
**And** an announcement service is the only writer to them, drops identical consecutive text and collapses bursts to the latest message
**And** the service exposes the announcement strings from UX-DR62 as typed helpers (cart, new order, status change, result counts, load more, loading and loaded, undo available, countdown, save result), unit-tested for de-duplication (UX-DR61, UX-DR62).

**Given** any route
**When** the page is loaded or the route changes
**Then** a skip link to main content is the first focusable element and is visible on focus
**And** `<html lang="en-GH">` is set, each route has a unique title announced through the polite region, and focus moves to the page heading after route change
**And** every interactive element shows the 2px focus ring with offset (the on-dark ring on dark surfaces), and `outline: none` is never used without a replacement (UX-DR54, UX-DR55 route-change part, UX-DR56).

**Given** the viewport meta and layout
**When** the app is viewed at 320px width and at 400% zoom
**Then** content reflows to one column with no two-direction scrolling
**And** the viewport meta never contains `user-scalable=no` or `maximum-scale=1`, enforced by a test (UX-DR47).

**Given** the motion rules
**When** `prefers-reduced-motion: reduce` is set
**Then** drawers/sheets (the shared overlay primitive) appear without sliding, skeletons do not shimmer and no parallax or auto-advance exists; otherwise drawers slide for 200 ms (UX-DR52).

**Given** the accessibility rules
**When** the base-component page is audited with axe and keyboard-only
**Then** there are zero axe violations at WCAG 2.1 AA, all components are operable with Tab, Enter, Space, Esc and arrow keys where applicable, colour is never the only signal for any state, and form errors render an inline message plus a top error summary that receives focus (summary not live) without clearing entered data
**And** the checklist for WCAG 2.2 items 2.2.1, 2.4.11 (`scroll-padding-bottom` for sticky bars), 2.5.1, 2.5.3, 3.3.7 and 3.3.8 is recorded in the repo as a PR checklist for later stories (UX-DR53, UX-DR57, UX-DR58, UX-DR59).

**Given** the microcopy rules
**When** shared strings are authored
**Then** they follow plain English with no exclamation marks, emoji or urgency language, and contact details, address, hours and the shop story remain `[OPEN: ...]` placeholders (UX-DR86)
**And** the exact string "Delivery fee: confirmed by phone after you order" is defined once as a shared constant for later stories.

### Story 1.3: Identity Module, Sessions and First Admin

As the owner,
I want a secure account created by a one-time command and a server that denies everything by default,
So that no one can self-register or reach admin data without permission.

**Needs from earlier stories:** Story 1.1 (Prisma baseline, config, error envelope, audit folder, boundaries, test harness). **Creates tables:** `users` (User), `sessions` (Session), `audit_logs` (AuditLog). Auth-code storage is created in Story 1.5. The `users` table includes `mustChangePassword` (boolean, default false).

**Covers:** FR25; NFR3, NFR8 (audit base); AD-1, AD-13, AD-18, AD-19.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `User` (UUID v7 id, `email` nullable unique, `phone` E.164 unique, `name`, `passwordHash`, `role` enum `admin|staff`, `active` boolean, `failedLoginCount`, `lockedUntil`, timestamps `timestamptz`), `Session` (id, `userId`, `createdAt`, `lastSeenAt`, `expiresAt`, `revokedAt`) and `AuditLog` (append-only: id, `actorUserId` nullable, `action`, `entityType`, `entityId`, `before`/`after` JSON, `createdAt`) exist, each owned by `identity` or `shared/audit` as in the data model
**And** a hand-written SQL statement in the migration prevents UPDATE and DELETE on `audit_logs` (trigger or revoked privilege) and an integration test proves an update attempt fails
**And** no other tables are created.

**Given** the phone normaliser in `shared`
**When** it receives `024 123 4567`, `0241234567`, `+233241234567` and `233 24 123 4567`
**Then** each returns `+233241234567`
**And** inputs that are not valid Ghana mobile numbers (wrong length, letters, non-Ghana prefix) are rejected with a typed validation error
**And** table tests cover every accepted and rejected form (FR7 reuse, AD-18).

**Given** the first deployment has no users
**When** the developer runs the `create-admin` CLI in `Backend/cli/` with credentials from prompts or environment variables
**Then** one `admin` user is created with an argon2id password hash and a normalised phone, and an AuditLog row `user.created` is written in the same transaction
**And** running it again when an admin exists refuses unless an explicit flag is passed, and passwords are never printed or logged
**And** there is no HTTP endpoint that creates the first account or allows self-registration (a test asserts 404 or 403 on any attempted sign-up route).

**Given** the developer runs the `reset-admin` CLI on the server
**When** it is given an existing admin identifier and a new password
**Then** the password is replaced, all that user's sessions are revoked, failed-login state is cleared and an AuditLog row `user.admin-reset` is written with the actor recorded as `cli`
**And** it fails with a clear message for an unknown identifier.

**Given** the default-deny authorisation guard registered globally
**When** a request reaches a controller route that has no `@Roles(...)` declaration (or an explicit `@Public()` marker)
**Then** the request is rejected with 403 and the error envelope, and a test enumerates all registered routes and fails if any lacks a declaration
**And** a route declared `@Roles('admin')` rejects an authenticated `staff` session with 403 and rejects no session with 401
**And** only `/health` and the auth endpoints added later are marked `@Public()`.

**Given** a valid session cookie
**When** a state-changing request (POST, PUT, PATCH, DELETE) is sent without the custom CSRF header
**Then** it is rejected with 403 and the error envelope, and the same request with the header is accepted
**And** the session cookie is HTTP-only, Secure (except local HTTP development), SameSite and not readable by script
**And** sessions are stored only in PostgreSQL via the `Session` table and no JWT is issued.

**Given** the session service
**When** a session is validated
**Then** it returns the user and role from the database on every request (roles are never trusted from the client)
**And** a revoked, expired or deactivated-user session is rejected with 401
**And** `lastSeenAt` and `expiresAt` columns exist and are populated at creation; idle enforcement is added in Story 1.7.

**Given** repeated failed password attempts for one account
**When** the configured failure threshold is reached [ASSUMPTION: threshold set in config; value to be confirmed]
**Then** `lockedUntil` is set 15 minutes ahead and further attempts during that time return the same generic error without checking the password
**And** attempts are also rate-limited per IP and per identifier on the login service, with limits configurable
**And** counters are stored in the database, not in memory
**And** the lock clears after 15 minutes and on a successful reset (Story 1.6).

**Given** the audit helper in `shared/audit`
**When** a module calls it inside a Prisma transaction
**Then** the AuditLog row is written in that same transaction, so rolling back the transaction removes the audit row
**And** a test proves rollback and commit behaviour
**And** `passwordHash`, codes and tokens are never written to `before`/`after` payloads.

**Given** a request that is logged
**When** the identity module logs login attempts
**Then** only user id and outcome are logged, never the password, code, phone or email in clear text (AD-18).

### Story 1.4: Notification Delivery Foundation

As the owner,
I want codes and alerts sent by WhatsApp with an SMS fallback,
So that sign-in and reset codes reach me and the staff reliably.

**Needs from earlier stories:** Story 1.1 (config, health endpoint, test harness), Story 1.3 (phone normaliser). **Creates tables:** `notification_logs` (NotificationLog) and the pg-boss `pgboss` schema (managed by pg-boss, excluded from Prisma).

**Covers:** FR38 (code delivery), FR12 groundwork only; AD-10, AD-11.

**Acceptance Criteria:**

**Given** the API process starts
**When** the notifications module initialises
**Then** pg-boss (current major pinned in the lockfile) starts on the application PostgreSQL in its own `pgboss` schema with no Redis, and workers run inside the long-running API process
**And** the `/health` queue field now reports reachable, and returns 503 when the queue cannot be reached.

**Given** a new migration
**When** it is applied
**Then** `NotificationLog` exists with id, `templateKey`, `channel`, `recipientRef` (masked/hashed, never the full phone), `status` (`queued|sent|failed`), `attempt`, `errorSummary`, `createdAt`, and nothing else is created
**And** no message body containing a code is persisted.

**Given** `NotificationsService.send(templateKey, recipient, params)`
**When** another module calls it
**Then** it validates the template key and params, enqueues a `notification.send` job and returns without calling any provider
**And** no other module imports a provider SDK (enforced by the boundaries rule).

**Given** the `ChannelAdapter` interface
**When** adapters are registered
**Then** `whatsapp` (Cloud API with approved templates), `sms` (Ghana provider), `email` and `stub` implement it, selected and ordered by settings/env, with WhatsApp first and SMS as the configured fallback
**And** the `stub` adapter writes to the log and an in-memory outbox, and the boot check from Story 1.1 now refuses to start in production when `stub` is enabled
**And** provider credentials and template names come from the typed config service only, with the names added to `.env.example`
**And** [OPEN] WhatsApp template approval is tracked as a dependency: until templates are approved the stub or SMS adapter must be configured and the README says so.

**Given** a `notification.send` job for an auth code
**When** the WhatsApp adapter returns a failure or times out
**Then** the job retries with backoff, then falls back to the next configured channel (SMS) and records one `NotificationLog` row per attempt with its channel and outcome
**And** a failure after all channels is logged as `failed`, never silently dropped, and does not throw into the caller's request
**And** the job handler is idempotent so a redelivered job does not send a second code.

**Given** the environment is local or staging
**When** a code message is sent through the stub adapter
**Then** the code is printed to the API console log with a clear marker, and never printed in production
**And** an integration test uses the stub outbox to assert that a sent code is received.

**Given** the `wa.me` link helper
**When** it is called with an E.164 phone and a message
**Then** it returns `https://wa.me/<digits-only>?text=<url-encoded>` with no `+`, spaces or unsafe characters
**And** unit tests cover Ghana numbers and special characters in the text.

**Given** logs and Sentry-bound errors from this module
**When** a send fails
**Then** the recipient is masked by the shared redactor and the code never appears (AD-18).

### Story 1.5: Sign In with Password and WhatsApp Code

As admin or staff,
I want to sign in with my email or phone, my password and a WhatsApp code,
So that only the boutique team can reach the admin.

**Needs from earlier stories:** Story 1.2 (theme, inputs, banners, live regions, shell), Story 1.3 (User, Session, guard, CSRF, lockout), Story 1.4 (NotificationsService, stub adapter). **Creates tables:** `auth_codes` (AuthCode: id, `userId`, `purpose` `login|reset`, `codeHash`, `expiresAt`, `attempts`, `consumedAt`, `createdAt`) used here and reused in Story 1.6.

**Covers:** FR25, FR38; UX-DR27, UX-DR77, UX-DR78, UX-DR82 (admin route and nav hiding), UX-DR83 (admin routes), UX-DR87 (login fields); AD-12 (keepalive contract stub), AD-13.

**Acceptance Criteria:**

**Given** a migration adding `AuthCode`
**When** it is applied
**Then** only `auth_codes` is created, codes are stored hashed, and a user has at most one active code per purpose (a new code invalidates the previous one).

**Given** `POST /api/v1/auth/login` with email or phone and password
**When** the credentials are correct for an active, unlocked user
**Then** no session is created yet, a 6-digit code (single use, expiry and attempt limit read from config [ASSUMPTION: 10 minutes, 5 attempts]) is generated and sent through `NotificationsService` (WhatsApp, SMS fallback), and the response returns a pending-login token and the masked phone (for example `024 *** 4567`)
**And** the pending token is short-lived, single purpose, stored server-side and not a session
**And** a phone given as `0241234567` or `+233241234567` finds the same user.

**Given** `POST /api/v1/auth/login` with an unknown identifier, wrong password or deactivated user
**When** the request is processed
**Then** it returns one identical 401 error `{ code, message }` with message "That email, phone or password did not match." and similar response timing, never revealing which part was wrong
**And** a failed attempt increments the counter from Story 1.3 and, once locked, returns an error whose message is "Too many tries. Wait 15 minutes or call the owner."
**And** login and code endpoints are rate-limited and return 429 with the envelope when exceeded.

**Given** `POST /api/v1/auth/verify` with the pending token and a code
**When** the code is correct, unexpired and unused
**Then** a `Session` row is created, the HTTP-only cookie is set, the code is consumed, the pending token is invalidated and an AuditLog row `auth.login` is written in the same transaction
**And** any previous session is left valid (no single-session rule is assumed).

**Given** `POST /api/v1/auth/verify` with a wrong or expired code
**When** it is processed
**Then** it returns 401 with message "That code is not right.", increments `attempts` and, at the attempt limit, invalidates the code and requires a fresh login
**And** a code cannot be reused after success.

**Given** `POST /api/v1/auth/resend-code` with a valid pending token
**When** called more than once within 30 seconds
**Then** the second call is rejected with 429 and a `retryAfterSeconds` detail, and after 30 seconds a new code is sent and replaces the previous one.

**Given** `POST /api/v1/auth/logout` and `GET /api/v1/auth/me`
**When** called with a valid session
**Then** logout revokes the session and clears the cookie, and `me` returns user id, name, role and nothing sensitive
**And** both are declared with `@Roles('admin','staff')`, login/verify/resend are `@Public()`, and all endpoints appear in the regenerated OpenAPI spec and client with the CI stale check passing.

**Given** `POST /api/v1/auth/keepalive`
**When** called by an authenticated user
**Then** the endpoint exists in the contract and returns 204, and the full idle behaviour is implemented in Story 1.7 (contract stub only here)
**And** the Angular HTTP client marks user-initiated requests with the `X-User-Activity` header through an `HttpContext` flag that background polling requests do not set (AD-12, AD-13).

**Given** the browser opens `/admin/login`
**When** the page renders
**Then** it shows "Email or phone" (`autocomplete="username"`), "Password" (`autocomplete="current-password"`, show/hide text button, paste allowed), a "Forgot password?" link and one primary "Sign in" button, using the field attributes of UX-DR87
**And** a failed login shows the alert banner with the exact message above, keeps the typed identifier and moves focus to the error summary
**And** a locked account shows "Too many tries. Wait 15 minutes or call the owner."

**Given** a correct first step
**When** the user is sent to `/admin/login/verify`
**Then** the page shows one numeric field "WhatsApp code" (`type="text"`, `inputmode="numeric"`, `autocomplete="one-time-code"`, `pattern="[0-9]*"`, paste allowed, not six boxes) and the text "Sent to WhatsApp on 024 *** 4567"
**And** a wrong code shows an inline `role="alert"` message "That code is not right." and returns focus to the field
**And** "Send a new code" is disabled for 30 seconds with a countdown announced once through the polite live region, then "You can ask for a new code now."
**And** the pending login state is kept in `sessionStorage` (wrapped in try/catch with in-memory fallback) so a reload, Back or switching to WhatsApp and returning resumes at the code step, and Back to step 1 keeps typed values (passwords are not stored).

**Given** a signed-in user
**When** the admin route group loads
**Then** a route guard redirects an unauthenticated visitor of any `/admin/**` route (except the login routes) to `/admin/login` and keeps the intended route for redirect after sign-in
**And** the admin shell shows a bottom tab bar on mobile (Orders, Products, Today, More) and a left rail at 1024px+, with 44px items, icon plus visible label and the active item in primary-fixed
**And** items the role may not use are not rendered at all for `staff` (hidden, not disabled), driven by the role from `auth/me`
**And** a direct URL to a page the role may not open shows "You do not have access to this page." and server calls return 403, with the permission matrix kept in one shared place and noted [OPEN] pending owner confirmation of staff versus admin permissions.

**Given** the admin routes in UX-DR83
**When** the router is configured
**Then** the admin route names exist as lazy placeholders (title and heading only) for routes owned by later stories, so navigation does not 404, and no business behaviour is implemented in them.

**Given** accessibility checks
**When** the login and verify pages are audited
**Then** axe reports no violations, the pages are fully keyboard-operable, there is no cognitive test (paste allowed, no puzzle) per WCAG 3.3.8, and errors are linked to fields through `aria-describedby`.

**Given** a staff member whose user record has `mustChangePassword` set (Story 1.8)
**When** they complete password and WhatsApp-code sign-in
**Then** the session is created in a restricted state and they are sent to a "Choose a new password" screen
**And** every other admin route and API call returns the permission error until the password is changed (`mustChangePassword` is a boolean column, default false, on the `users` table created in Story 1.3; Story 1.8 is the only place that sets it)
**And** the new password must differ from the initial one and meet the password rules (minimum length from config, not equal to the current password, enforced by one shared `identity` password-rule validator created in this story and reused by Story 1.6 and Story 1.8), then the flag is cleared and the normal home screen opens.

---

### Story 1.6: Reset Password by WhatsApp Code

As admin or staff,
I want to reset my password with a WhatsApp code,
So that I can recover access without calling a developer.

**Needs from earlier stories:** Story 1.3 (users, audit helper, lockout), Story 1.4 (notifications), Story 1.5 (`AuthCode` table, login pages, resend countdown component). **Creates tables:** none.

**Covers:** FR37 (password reset); UX-DR79; AD-13, AD-19.

**Acceptance Criteria:**

**Given** `POST /api/v1/auth/forgot` with an email or phone
**When** the identifier belongs to an active user
**Then** a `reset` code is generated and sent through `NotificationsService` (WhatsApp, SMS fallback), previous reset codes are invalidated, and the response is 202 with a generic body
**And** for an unknown, deactivated or malformed identifier the response status, body and approximate timing are identical and nothing is sent
**And** the endpoint is rate-limited per IP and per identifier and returns 429 with the envelope when exceeded.

**Given** `POST /api/v1/auth/reset` with identifier, code and new password
**When** the code is correct, unexpired, unused and the password meets the stated rules
**Then** the password hash is replaced (argon2id), the code is consumed, **all** of the user's sessions are revoked, `failedLoginCount` and `lockedUntil` are cleared and an AuditLog row `user.password-reset` is written in the same transaction
**And** the user is not signed in automatically.

**Given** a wrong or expired reset code
**When** the attempt is processed
**Then** it returns 401 "That code is not right.", increments the code's attempt counter in the database and, at the limit, invalidates the code and requires a new request
**And** the same limit applies regardless of which device sends the attempts.

**Given** the new password
**When** it is shorter than the stated minimum or equals the current password
**Then** the server returns a validation error naming the rule, and the form keeps the entered code and does not clear fields [ASSUMPTION: password rules limited to minimum length and not equal to the current password; exact length to be set in config].

**Given** `/admin/login/forgot`
**When** the user submits an email or phone
**Then** the page shows the same confirmation message ("If that account exists, we sent a code on WhatsApp.") whether or not the account exists, then links to `/admin/login/reset`
**And** the identifier field uses `autocomplete="username"` and errors follow the form pattern with the top summary.

**Given** `/admin/login/reset`
**When** the page renders
**Then** it shows the code field (same attributes as the login verify step), "New password" and "Confirm new password" with `autocomplete="new-password"` and show/hide text buttons, the password rules stated in text before typing, paste allowed, and a "Send a new code" control with the same 30 second announced countdown
**And** mismatched confirmation shows an inline error and keeps all entered data.

**Given** a successful reset
**When** the server responds
**Then** the browser goes to `/admin/login` showing "Your password was changed. Sign in with the new password." in the polite live region and visibly on the page
**And** an integration test covers request, wrong code, correct code, session revocation and old password rejection.

**Given** accessibility checks
**When** both pages are audited with axe and keyboard-only
**Then** there are no violations and no cognitive-function test is introduced (WCAG 3.3.8).

### Story 1.7: Idle Timeout and Session Expiry Warning

As admin or staff,
I want to be signed out after 30 idle minutes with a clear warning before it happens,
So that a lost or shared phone cannot be misused and I do not lose work unexpectedly.

**Needs from earlier stories:** Story 1.3 (`Session.lastSeenAt`, `expiresAt`), Story 1.5 (login flow, `POST /auth/keepalive` stub, `X-User-Activity` HTTP context flag, admin shell), Story 1.2 (dialog and live-region primitives). **Creates tables:** none.

**Covers:** FR37 (30-minute timeout); UX-DR21 (alertdialog), UX-DR55 (alertdialog focus), UX-DR80; AD-12, AD-13.

**Acceptance Criteria:**

**Given** an authenticated request carrying the `X-User-Activity` header
**When** the session is within 30 minutes of its `lastSeenAt`
**Then** `lastSeenAt` is advanced to now (sliding) and the response includes the new idle expiry time (header or body field) computed once on the server
**And** a request without the header (for example polling) never advances `lastSeenAt`, even when the user is active in the browser.

**Given** `POST /api/v1/auth/keepalive`
**When** called by an authenticated user within the idle window
**Then** it advances `lastSeenAt`, returns the new expiry and is declared with `@Roles('admin','staff')`
**And** it is the only non-header request that advances the timer.

**Given** a session whose `lastSeenAt` is 30 minutes or older
**When** any authenticated request arrives, with or without the activity header
**Then** it is rejected with 401 and error code `session_expired`, the session is marked revoked, an AuditLog row `auth.session-expired` is written, and the cookie is cleared
**And** a request at 29 minutes 59 seconds is accepted and one at 30 minutes 1 second is rejected (boundary tests with a controllable clock).

**Given** the admin app is open and the user has made no user-initiated request or input for 28 minutes
**When** the warning time is reached (computed from the server expiry value, not a separate client timer)
**Then** an `alertdialog` appears reading "You will be signed out in 2 minutes because this page has been idle. Stay signed in?" with "Stay signed in" (initially focused) and "Sign out now", a 4px gold top border and an icon
**And** the dialog is announced once through the assertive live region, focus is trapped inside it, and a visible "minutes left" text updates about every 15 seconds in a non-live element.

**Given** the warning dialog is open
**When** the user chooses "Stay signed in" (or presses Enter on it)
**Then** the client calls `POST /auth/keepalive`, the dialog closes, focus returns to the element that had it before, and the timer restarts from the new expiry
**And** if the keepalive call fails with `session_expired` the sign-in page is shown with the message below.

**Given** the warning dialog is open
**When** the user chooses "Sign out now" or the countdown reaches zero
**Then** the session is revoked server-side through `POST /auth/logout` (or already expired), the user is taken to `/admin/login` and sees "You were signed out because the page was idle. Sign in again."
**And** the intended route is remembered for redirect after sign-in (consumed by Story 2.7 for draft restore).

**Given** background polling (the admin events feed arrives in Epic 5) or any request without the activity header
**When** it runs during the idle period
**Then** it does not reset the 28-minute client timer or the server idle time, proven by a test that fires polling-flagged requests and still reaches the warning
**And** user input events (click, key, touch) and user-initiated API calls restart the client timer.

**Given** the user returns to the tab after switching to WhatsApp or another app for longer than the idle window
**When** the tab becomes visible or the next write is attempted
**Then** the client checks the session first, and if it is expired shows "Your session ended while you were away. Sign in again." and does not send the write
**And** no data is lost silently: the message states that unsaved changes are kept on this device when available (restore is delivered in Story 2.7).

**Given** the warning dialog and expiry message
**When** audited with axe, keyboard and screen reader
**Then** there are no violations, WCAG 2.2.1 (timing adjustable) is met through the "Stay signed in" extension, and the dialog never closes on Esc without a choice being applied (Esc maps to "Stay signed in").

### Story 1.8: Manage Staff Accounts

As the admin,
I want to add staff, set their role and deactivate them,
So that the right people have the right access and a leaver loses access at once.

**Needs from earlier stories:** Story 1.3 (User, audit helper, role guard, phone normaliser), Story 1.5 (admin shell, role-hidden nav, access-denied page), Story 1.2 (inputs, dialogs, toast announcements). **Creates tables:** none (uses `users`; the toast component arrives in Story 2.1, so confirmation is shown through the live region and inline text here).

**Covers:** FR25; UX-DR36, UX-DR82, UX-DR43 (confirmation dialog pattern); AD-13, AD-19.

**Acceptance Criteria:**

**Given** `GET /api/v1/admin/users`
**When** called by an `admin` session
**Then** it returns users (name, email, phone, role, active, last sign-in) with cursor pagination in the error-envelope/cursor format, and never returns `passwordHash`
**And** a `staff` session receives 403 and an unauthenticated call 401, declared by `@Roles('admin')`.

**Given** `POST /api/v1/admin/users` with name, email (optional), Ghana phone and role
**When** the admin submits valid data
**Then** the user is created active, the phone is normalised to E.164, duplicate phone or email returns 409 with a field-level `details` entry, and an AuditLog row `user.created` is written in the same transaction
**And** the initial password is set by the admin in the form (minimum rules as in Story 1.6) and the page tells the admin to share it with the staff member in person; the staff member is forced to set a new password at first sign-in (a `mustChangePassword` flag on the user, cleared after the change; the session cannot reach any other admin screen until it is cleared; the new password must differ from the initial one and meet the rules in Story 1.6) (decided by the user, 2026-10-09).
**And** an invalid phone shows "Enter a Ghana phone number, for example 024 123 4567." and keeps other entries.

**Given** `PATCH /api/v1/admin/users/:id` changing the role
**When** the admin changes `staff` to `admin` or back
**Then** the new role applies on the user's next request (role read from the database), an AuditLog row `user.role-changed` with before and after is written, and the admin cannot demote or deactivate themselves
**And** the system never allows the last active admin to be demoted or deactivated (409 with an explanatory code).

**Given** `PATCH /api/v1/admin/users/:id` deactivating a user
**When** the admin confirms
**Then** `active` becomes false, all of that user's sessions are revoked immediately, further sign-in attempts get the generic failed-login message, and an AuditLog row `user.deactivated` is written
**And** reactivation is possible and writes `user.reactivated`
**And** nothing is hard-deleted.

**Given** `/admin/users` on the Angular admin
**When** an admin opens it
**Then** it lists users as cards under 640px and a table from 1024px, each with name, role badge, active badge (icon plus text) and Edit and Deactivate actions
**And** an empty state is not needed because at least one admin exists, and a load failure shows the page-load error banner with "Try again" keeping the last good data.

**Given** the add and edit forms
**When** the admin fills them
**Then** fields have visible labels, "required" text, correct `autocomplete`/`inputmode` attributes (phone `type="tel"`), errors inline with a top summary that receives focus, and nothing typed is cleared on error
**And** deactivation and role change use the confirmation dialog pattern: the safe button ("Keep access") is first and initially focused and the destructive button repeats the action ("Deactivate"), with the effect stated ("Ama will be signed out now and cannot sign in.")
**And** results are announced through the live region ("Saved." / "Could not save. Your changes are kept.").

**Given** a `staff` user
**When** they look at the navigation or open `/admin/users` directly
**Then** the Users item is not rendered and the direct URL shows "You do not have access to this page." with a 403 from the API (UX-DR82)
**And** the permission matrix for this feature remains [OPEN] pending owner confirmation of staff versus admin rights.

**Given** an integration test suite
**When** it runs
**Then** it covers create, duplicate phone, role change, last-admin protection, deactivation with session revocation and audit rows, and a staff 403 on every route in this story.

## Epic 2: Catalog, Stock and Delivery Areas

The admin can manage stockrooms (Accra and Kumasi, with more addable later), define delivery areas with a rough cost range, add and edit about 150 products with free-text sizes and colours on a phone or a laptop, upload and arrange 3:4 product photos, set stock per variant per stockroom with an auditable movement ledger, transfer stock between stockrooms, and never lose unsaved typing across a session expiry. Delivers FR20, FR21, FR23 (delivery ranges), FR29, FR31, FR32 and FR35 (admin side). Roles follow the PRD Roles assumption (admin: everything; staff: product edits and stock including transfers, no settings screens); the exact staff versus admin permission matrix remains [OPEN].

### Story 2.1: Settings Hub and Stockrooms

As the admin,
I want a settings hub and a screen to add, rename and deactivate stockrooms,
So that I can open a new location later without a developer.

**Needs from earlier stories:** Story 1.1 (Prisma, boundaries, test harness), Story 1.2 (inputs, banners, overlay primitive, live regions), Story 1.3 (role guard, audit helper, `audit_logs`), Story 1.5 (admin shell, role-hidden navigation, access-denied page). **Creates tables:** `settings` (Setting, owned by `settings`), `stockrooms` (Stockroom, owned by `stock`). No stock quantities exist yet (stock tables arrive in Story 2.5).

**Covers:** FR31; UX-DR19 (toast), UX-DR85 (settings hub, deposit rule display), UX-DR83 (`/admin/settings`, `/admin/stockrooms`), UX-DR82 (admin-only hiding), UX-DR43 (confirmation dialog pattern); AD-1 (settings and stock modules), AD-2, AD-19.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `Setting` (`key` primary key, `value` JSON, `updatedByUserId`, `updatedAt`) and `Stockroom` (UUID v7 id, `name`, `active` boolean default true, `sortOrder`, timestamps `timestamptz`) exist, owned by `settings` and `stock` respectively
**And** a hand-written SQL statement in the same migration makes `name` unique case-insensitively (trimmed) and inserts the two initial stockrooms "Accra" and "Kumasi" and the settings `deposit.thresholdPesewas` = 50000 and `deposit.percent` = 30 ([ASSUMPTION] percent, as in the PRD), idempotently
**And** no other tables are created.

**Given** the `settings` module service
**When** another module or the API reads or writes a setting
**Then** only keys registered in a typed registry (with a validator per key) are accepted and an unknown key is rejected
**And** every write goes through the audit helper in the same transaction, writing an AuditLog row `setting.changed` with the key, before and after (AD-19)
**And** no module outside `settings` reads the `settings` table directly (boundary lint).

**Given** `GET /api/v1/admin/stock/stockrooms`
**When** called by an `admin` or `staff` session
**Then** it returns all stockrooms (id, name, active) ordered by `sortOrder` then name, declared `@Roles('admin','staff')`
**And** `POST`, `PATCH` and reactivate routes under `/api/v1/admin/stockrooms` are declared `@Roles('admin')` and return 403 to staff and 401 without a session.

**Given** `POST /api/v1/admin/stockrooms` with a name
**When** the admin submits a valid name (1 to 60 characters after trimming)
**Then** the stockroom is created active and an AuditLog row `stockroom.created` is written in the same transaction
**And** a duplicate name (ignoring case and surrounding spaces) returns 409 with a field-level `details` entry and the message "A stockroom with this name already exists."
**And** an empty name returns the inline error "Enter a name for the stockroom."

**Given** `PATCH /api/v1/admin/stockrooms/:id`
**When** the admin renames a stockroom, or deactivates or reactivates it
**Then** the change is saved with an AuditLog row (`stockroom.renamed`, `stockroom.deactivated` or `stockroom.reactivated`) written in the same transaction
**And** the last active stockroom cannot be deactivated (409 with an explanatory code and the message "At least one stockroom must stay active.")
**And** nothing is ever hard-deleted, so later stock and order history keeps its stockroom
**And** the check that a stockroom holding stock cannot be deactivated is added in Story 2.5 when stock quantities exist.

**Given** `/admin/stockrooms` on the Angular admin
**When** an admin opens it
**Then** it lists stockrooms with name, an active or inactive badge (icon plus text) and Rename and Deactivate (or Reactivate) actions, as cards under 640px and a table from 1024px
**And** the add and rename forms have a visible label, "required" text, errors inline with a top summary that receives focus, and keep typed data on error (UX-DR12, UX-DR59)
**And** deactivation uses the confirmation dialog pattern: the safe button "Keep stockroom" is first and initially focused, the destructive button repeats the action "Deactivate", and the text states the effect ("Kumasi will no longer be offered when confirming orders or moving stock.") (UX-DR43)
**And** if the shared confirmation dialog component does not yet exist from Story 1.8 it is created here on top of the Story 1.2 overlay primitive, otherwise it is reused.

**Given** the toast component (UX-DR19)
**When** a save succeeds anywhere in the admin
**Then** a toast on the inverse-surface colour, at least 48px high, auto-dismisses after at least 6 s, pauses while hovered or focused, and is placed above any bottom bar with 8px clearance without covering the focused element
**And** an optional `toast-action` (for example "Undo") renders at 44px in inverse-primary
**And** the toast text is also written to the polite live region ("Saved.") and errors are always shown in the page as well, never toast-only (UX-DR61, UX-DR62)
**And** reduced-motion users get no slide animation.

**Given** `/admin/settings`
**When** an admin opens it (reached from the More item of the navigation)
**Then** it shows a hub of link cards built from a registry in which each configuration screen registers its title, description and route; this story registers Stockrooms and Users, and later stories register the rest (delivery areas in Story 2.2, other screens in the stories that create them)
**And** it displays the deposit rule: "Threshold GH₵ 500 on the item total after discount, before delivery" and "Deposit 30% of the order total including delivery", both read from the settings, with an Edit action for each value ([ASSUMPTION: admin-editable]; the percent is [OPEN] with the owner)
**And** editing validates the threshold as a whole-cedi amount of at least 0 (stored as integer pesewas) and the percent as a whole number from 1 to 100, shows inline errors, saves with the `setting.changed` audit row, and confirms through toast and live region ("Saved.")
**And** the deposit rule is only displayed and stored here; applying it happens in a later epic.

**Given** a `staff` user
**When** they look at the navigation or open `/admin/settings` or `/admin/stockrooms` directly
**Then** the Settings and Stockrooms items are not rendered (hidden, not disabled), and the direct URL shows "You do not have access to this page." with a 403 from the API (UX-DR82)
**And** the permission matrix for these screens remains [OPEN] pending owner confirmation.

**Given** an integration and component test suite
**When** it runs
**Then** it covers stockroom create, duplicate name, rename, deactivate, last-active protection, audit rows, settings validation and registry rejection, staff 403 on every admin-only route in this story, and axe checks with keyboard-only operation on `/admin/settings` and `/admin/stockrooms` at 320px and 400% zoom.

### Story 2.2: Delivery Areas with Cost Ranges

As the admin,
I want to define delivery areas, each with a rough cost range,
So that shoppers later get delivery guidance for their area.

**Needs from earlier stories:** Story 1.3 (role guard, audit helper), Story 1.5 (admin shell), Story 2.1 (settings hub registry, toast, confirmation dialog, GH₵ input from Story 1.2). **Creates tables:** `delivery_areas` (DeliveryArea, owned by `content`).

**Covers:** FR23 (delivery cost ranges), FR35 (admin side); UX-DR85 (delivery areas screen), UX-DR83 (`/admin/delivery-areas`), UX-DR82, UX-DR43; AD-1 (content), AD-4, AD-19.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `DeliveryArea` (UUID v7 id, `name`, `lowPesewas` nullable integer, `highPesewas` nullable integer, `sortOrder`, `removedAt` nullable `timestamptz`, timestamps) exists, owned by `content`
**And** a hand-written SQL statement adds a CHECK that `lowPesewas` and `highPesewas` are either both null or both set with `0 <= lowPesewas <= highPesewas`, and a partial unique index on lower-cased trimmed `name` where `removedAt` is null
**And** no other tables are created.

**Given** `POST /api/v1/admin/delivery-areas`
**When** the admin submits a name and either both a low and a high amount or neither ("no range")
**Then** the area is created at the end of the list with the amounts stored as integer pesewas, and an AuditLog row `delivery-area.created` is written in the same transaction
**And** only one of the two amounts returns the inline error "Enter both a low and a high amount, or leave both empty."
**And** a high amount below the low amount returns "The high amount must be at least the low amount."
**And** a duplicate name among active areas returns 409 with a field-level `details` entry.

**Given** `PATCH /api/v1/admin/delivery-areas/:id`
**When** the admin renames the area or changes or clears its range
**Then** the change is saved with an AuditLog row `delivery-area.updated` holding before and after
**And** the same validation as on create applies.

**Given** `PUT /api/v1/admin/delivery-areas/order` with the full ordered list of ids
**When** the admin moves an area earlier or later
**Then** `sortOrder` is rewritten in one transaction and an audit row is written
**And** an id list that does not match the current active areas returns 409 so a stale screen cannot overwrite a newer order.

**Given** `DELETE /api/v1/admin/delivery-areas/:id`
**When** the admin confirms removal
**Then** the area is soft-removed (`removedAt` set) with an AuditLog row `delivery-area.removed`, so records that already reference it keep working and a name can be reused after removal
**And** removal is only offered through the confirmation dialog: the safe button "Keep area" is first and initially focused, the destructive button reads "Remove area", and the text states the effect ("Shoppers will no longer see Osu. Past records are not affected.") (UX-DR43).

**Given** `GET /api/v1/delivery-areas` (public)
**When** a shopper client calls it
**Then** it returns only non-removed areas in `sortOrder` with `id`, `name`, `lowPesewas` and `highPesewas` (null when there is no range) and no admin or audit fields
**And** it is declared `@Public()` and covered by the route-declaration test from Story 1.3
**And** the shopper drop-down that consumes it is delivered in Epic 3 and is not needed here.

**Given** `/admin/delivery-areas` on the Angular admin
**When** an admin opens it
**Then** it lists areas in order, each showing the name and "GH₵ 15 to 30" or "No range" (amounts through the price helper, input with the visible `GH₵` prefix and numeric `inputmode`, whole cedis or up to two decimals converted to integer pesewas by the shared helper, never computed in the client) as cards under 640px and a table from 1024px
**And** each row has Rename or Edit, "Move earlier", "Move later" (boundary buttons disabled with the reason in adjacent text) and Remove, all 44px and operable by keyboard, and a move is announced ("Osu moved to position 2 of 6.")
**And** an empty list shows "No delivery areas yet. Add your first area." with an Add area button (UX-DR63 admin-list pattern)
**And** the rough cost ranges themselves are entered by the owner at set-up and the real values are [OPEN]; none are seeded.

**Given** the settings hub from Story 2.1
**When** an admin opens `/admin/settings`
**Then** a "Delivery areas" card linking to `/admin/delivery-areas` is present through the registry
**And** a `staff` user sees no link, and opening the URL directly shows "You do not have access to this page." with 403 from the API (UX-DR82).

**Given** forms and results on this screen
**When** an admin saves, fails to save or removes an area
**Then** errors appear inline with a top summary that receives focus and typed data is kept, saves show a toast and the polite live region "Saved.", and failures use the assertive "Could not save. Your changes are kept."
**And** the page passes axe at 320px and 400% zoom with no two-direction scrolling and every action works with keyboard only.

**Given** an integration test suite
**When** it runs
**Then** it covers create with and without a range, the CHECK constraint rejecting a half or inverted range at the database, duplicate names, reorder with a stale list, soft-remove and name reuse, the public endpoint omitting removed areas, audit rows, and staff 403 on every admin route.

### Story 2.3: Add and Edit Products with Sizes and Colours

As the admin (or staff),
I want to add and edit products with free-text sizes and colours on my phone or laptop,
So that I can enter about 150 items quickly in one sitting.

**Needs from earlier stories:** Story 1.2 (inputs, tabs primitives, banners), Story 1.3 (role guard), Story 1.5 (admin shell, nav), Story 2.1 (toast, confirmation dialog). **Creates tables:** `products` (Product), `variants` (Variant), both owned by `catalog`. Stock quantities (`VariantStock`, `StockLevel`) are not created here, so a new variant has no stock until Story 2.5; photos arrive in Story 2.4.

**Covers:** FR20 (variants), FR21; UX-DR26 (tabs), UX-DR6 (admin money input), UX-DR49 (product table and cards), UX-DR63 (admin empty list), UX-DR83 (`/admin/products`, `/admin/products/new`, `/admin/products/:id`), UX-DR88 (product editor and quick entry); AD-1 (catalog), AD-4, AD-15 (`sizeKey`).

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `Product` (UUID v7 id, `name`, `slug`, `description`, `category` enum `women|men|accessories`, `pricePesewas` integer, `status` enum `active|archived`, `version` integer, timestamps) and `Variant` (UUID v7 id, `productId`, `sizeLabel`, `sizeKey`, `colourLabel` nullable, `colourKey` (empty string when there is no colour), `removedAt` nullable, timestamps) exist, owned by `catalog`
**And** hand-written SQL adds a unique index on `slug`, a partial unique index on (`productId`, `sizeKey`, `colourKey`) where `removedAt` is null, and a CHECK that `pricePesewas > 0`
**And** `sizeKey` and `colourKey` are produced by one shared normaliser (trim, collapse spaces, case-fold) with table tests, so "m", " M " and "M" are the same key (AD-15)
**And** no other tables are created.

**Given** the three categories
**When** the product form offers a category
**Then** the choices are Women, Men and Accessories ([ASSUMPTION] taken from the home page categories in the PRD; Lookbook is not a category) and category is required.

**Given** `POST /api/v1/admin/products` with name, description, category, price in pesewas, a list of sizes and an optional list of colours
**When** the data is valid
**Then** one transaction creates the product and one variant for every size and colour combination (sizes only when there are no colours), returns the product with its variants, and a clean `slug` is generated from the name (lower case, hyphens, accents folded, `-2`, `-3` on collision)
**And** the slug stays stable when the name is later edited so shared links keep working ([ASSUMPTION])
**And** at least one size is required, sizes and colours are free text of 1 to 30 characters, and duplicates by key are merged
**And** the new product is `active` immediately; with no stock it will show as sold out once the storefront exists.

**Given** `GET /api/v1/admin/products`
**When** called by an `admin` or `staff` session with `search`, `status` and `cursor`
**Then** it returns products with name, category, price, status and variant count in cursor-paginated pages, searching name case-insensitively by substring, and archived products only when asked
**And** it is declared `@Roles('admin','staff')` ([OPEN] matrix; PRD Roles assumption lets staff edit products), 401 without a session.

**Given** `PATCH /api/v1/admin/products/:id` carrying the `version` the editor loaded
**When** the product is saved
**Then** name, description, category, price and the variant set are updated in one transaction and `version` increments
**And** a stale `version` returns 409 with the message "This product was changed on another device. Reload to see the latest." and nothing is overwritten
**And** adding a size or colour creates the missing variants, renaming a size or colour keeps the variant id (so stock added later stays attached), and removing a size or colour soft-removes its variants (`removedAt`); a rename that collides with an existing key is rejected with a field-level error
**And** the rule that a variant holding stock cannot be removed is added in Story 2.5.

**Given** `POST /api/v1/admin/products/:id/archive` and `.../restore`
**When** the admin or staff member confirms archiving
**Then** `status` becomes `archived`, the product is hidden from the default list, and restore reverses it; nothing is hard-deleted
**And** archiving uses the confirmation dialog with the safe button "Keep product" first and initially focused, the destructive button "Archive product", and the text "It will no longer show in the shop. You can restore it later." (UX-DR43)
**And** a later story that builds the storefront reads `status` and `removedAt`; no storefront behaviour is needed here.

**Given** `/admin/products`
**When** a user opens it
**Then** under 640px each product is a card (name, category, price, variant count, status badge with icon plus text), from 1024px a table with a sticky label-md header and a column per size, and between them a two-column card grid (UX-DR49)
**And** a labelled search field filters as the user types (debounced) and keeps focus, the `/` key focuses it on desktop, results are announced ("12 results.") through the live region, and "Load more" fetches the next page moving focus to the first new row
**And** an empty list shows "No products yet. Add your first product." with an "Add product" button, and an empty search result offers "Clear search" (UX-DR63)
**And** a load failure shows the page-load error banner with "Try again" keeping the last good list.

**Given** `/admin/products/new` and `/admin/products/:id` at 360px, 768px and 1280px
**When** the editor renders
**Then** it uses 44px tabs (UX-DR26) with "Details" and "Sizes and colours" in this story, each tab operable by arrow keys with the selected tab shown by primary text plus a 3px underline, and Stock and Photos tabs added by Stories 2.5 and 2.4
**And** Details has name, description (16px text, no fixed-height container), category and price (visible `GH₵` prefix not in the value, integer pesewas sent) with visible labels, "required" text and example-only placeholders
**And** Sizes and colours has a "Sizes" field and a "Colours" field that accept a typed list ("S, M, L" or "36, 38, 40", Enter or comma adds), show each entry as a removable chip with a text "Remove" accessible name, and a generated variant list ("Red / M") from which an individual combination can be removed
**And** one "Save product" button saves Details and variants together, the page shows the saved state and a toast, and a successful create keeps the user on the editor (so Stories 2.4 and 2.5 tabs can be used straight away) with "Add another product" offered
**And** the sticky save area reserves its height as page padding and never obscures the focused field (UX-DR9, WCAG 2.4.11).

**Given** a validation failure on save
**When** the server or the form rejects the data
**Then** inline errors appear at the fields with a summary at the top that receives focus, linked by `aria-describedby`, and nothing typed is cleared (UX-DR12, UX-DR59)
**And** results are announced ("Saved." or assertive "Could not save. Your changes are kept.").

**Given** a staff user and an admin user
**When** each opens the product screens
**Then** both can create, edit, archive and restore products, an unauthenticated call returns 401, and the permission matrix stays [OPEN].

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers variant generation from sizes and colours, key normalisation merges, duplicate-variant rejection at the database, stale-version 409, slug collision, archive and restore, search, role access, and a Playwright flow that adds a product on a 360px phone viewport and a 1280px laptop viewport with axe checks and keyboard-only operation.

### Story 2.4: Product Photos

As the admin (or staff),
I want to upload several photos for a product, choose the main one and reorder them,
So that every product looks consistent in the shop on any phone.

**Needs from earlier stories:** Story 1.1 (config, MinIO in Compose, boundaries), Story 1.4 (pg-boss queue and worker), Story 1.2 (overlay and live-region primitives), Story 2.1 (toast), Story 2.3 (Product, Variant, product editor with tabs). **Creates tables:** `media` (Media, owned by `media`), `product_photos` (ProductPhoto, owned by `catalog`, referencing media ids only).

**Covers:** FR29; UX-DR42 (photo manager), UX-DR51 (3:4 image variants); UX-DR58 (keyboard operation of reordering), UX-DR62 (announcements); AD-1, AD-11 (`media.process-photo`), AD-16.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `Media` (UUID v7 id, `clientUploadId` UUID unique, `status` enum `pending|uploaded|processing|ready|failed`, `originalKey`, `contentType`, `sizeBytes`, `focusX`, `focusY` as 0 to 1 decimals defaulting to 0.5, variant metadata JSON, `createdByUserId`, timestamps) and `ProductPhoto` (UUID v7 id, `productId`, `mediaId`, `position`, `isPrimary`, `colourKey` nullable, timestamps) exist
**And** hand-written SQL adds a partial unique index allowing one `isPrimary` photo per product and a unique (`productId`, `position`) constraint deferrable within a transaction
**And** `ProductPhoto.colourKey` ([ASSUMPTION], so a colour choice can later show matching photos) is optional and, when set, must match a colour key of the product
**And** no other tables are created.

**Given** the `media` module
**When** it is wired
**Then** a `MediaStorage` interface (create presigned upload, head object, read, delete, public variant URL) has a MinIO/S3 implementation, a private originals bucket and a public-read variants bucket created idempotently locally by a script or Compose init, and the bucket names and endpoint come only from the typed config service
**And** other modules store media ids and ask `media` for URLs; no module outside `media` talks to storage (boundary lint) (AD-16).

**Given** `POST /api/v1/admin/media/uploads` with file type, size and a client-generated `clientUploadId`
**When** the type is JPEG, PNG or WebP and the size is within the documented limit (recorded in the README, enforced on the presigned URL)
**Then** it returns the Media id and a short-lived presigned upload URL, declared `@Roles('admin','staff')`
**And** repeating the call with the same `clientUploadId` returns the same Media and a fresh URL without creating a second row (retry never duplicates)
**And** another type or an oversized file returns 400 with the error envelope.

**Given** the client finished uploading to the presigned URL
**When** it calls `POST /api/v1/admin/media/:id/complete` with the product id
**Then** the server verifies the object exists and its size, sets `uploaded`, enqueues job `media.process-photo`, and creates the `ProductPhoto` at the end of the list (primary when it is the product's first photo)
**And** completing twice does not create a second `ProductPhoto` or a second job.

**Given** the job `media.process-photo`
**When** the worker runs it
**Then** it crops the original to 3:4 around the `focusX`/`focusY` point (centre by default), writes a responsive set of compressed variants at several widths (the widths and quality are recorded in the README) to the variants bucket, stores their keys in the Media metadata and sets `ready`
**And** the handler is idempotent (a second run overwrites the same keys) and a corrupt image sets `failed` with a reason instead of retrying forever
**And** changing the focus point re-enqueues the job against the original (the previous variants are replaced), while the originals are never publicly readable.

**Given** `/admin/products/:id` and the new "Photos" tab
**When** the user picks files (camera or gallery on a phone, file picker on a laptop, `accept="image/*"`, multiple)
**Then** each image is resized in the browser to a long edge of about 1600px and compressed before upload ([ASSUMPTION: size]) and the original full-size file is never sent
**And** each photo shows its own progress bar with text such as "Uploading 2 of 4, 60%" (the text updates in a non-live element and one polite announcement is made per batch, not per percentage step)
**And** a failed upload shows "Photo 3 did not upload." with Retry and Remove buttons, the other photos continue unaffected, and Retry reuses the same `clientUploadId` so no duplicate appears
**And** an unsupported file or one the browser cannot decode shows "That file could not be used. Choose a JPEG, PNG or WebP photo." for that file only.

**Given** a product with several photos in the Photos tab
**When** the user arranges them
**Then** each photo has "Move earlier" and "Move later" buttons (44px, disabled at the ends with the reason in text) as well as a drag handle, and arrow-key movement works on the focused handle, so every reorder works without a pointer (WCAG 2.5.1)
**And** each move is announced ("Photo 2 moved to position 1 of 4.") and focus stays on the moved photo's control
**And** one photo is marked "Main photo" with a text badge (not colour alone) and a "Make main photo" action on the others, and removing the main photo promotes the next one
**And** each photo can optionally be tagged with one of the product's colours, and a 3:4 crop preview lets the user move the focus point with a draggable marker and with arrow-key buttons ("Move focus left", and so on)
**And** reorder, main photo, colour tag, focus and remove are staged on the screen and persisted by one "Save photos" button via `PUT /api/v1/admin/products/:id/photos` (full ordered list), which validates that the ids belong to the product and returns 409 on a stale list; uploads themselves persist as they complete.

**Given** a photo that has been uploaded but is still processing
**When** the Photos tab shows it
**Then** it shows the client-side preview with the text "Processing" and swaps to the 3:4 variant when `ready`, with the image box reserving a 3:4 ratio so the layout does not shift (UX-DR51)
**And** a `failed` photo shows "This photo could not be processed." with Retry (re-enqueue) and Remove.

**Given** `/admin/products/:id` at 360px and 1280px
**When** audited with axe and keyboard only
**Then** the tab has no violations, the photo grid reflows to one column at 320px and at 400% zoom with no two-direction scroll, the sticky "Save photos" bar does not obscure a focused control, and every action (upload, retry, remove, reorder, main photo, focus) works by keyboard
**And** photos carry editor alt text from the product name and position ("Ankara dress, photo 2 of 4").

**Given** an integration test suite against real PostgreSQL and MinIO
**When** it runs
**Then** it covers presigned upload, duplicate `clientUploadId`, double complete, the processing job producing 3:4 variants of the expected ratio, idempotent re-run, failed processing, the one-primary constraint, a stale reorder list, and a staff session being allowed while an unauthenticated call is 401.

### Story 2.5: Stock per Stockroom

As the admin (or staff),
I want to set the stock of each variant in each stockroom,
So that availability is accurate and every change is traceable.

**Needs from earlier stories:** Story 1.1 (hand-written migration SQL, real-Postgres test harness), Story 1.3 (audit helper), Story 2.1 (Stockroom, toast), Story 2.3 (Variant, product editor with tabs), Story 1.2 (inputs, banners). **Creates tables:** `stock_levels` (StockLevel), `variant_stocks` (VariantStock), `stock_movements` (StockMovement), all owned by `stock`. It also backfills one `VariantStock` row for every existing variant. `OrderLine.stockState` is not created here (there is no OrderLine table until Story 4.3).

**Covers:** FR20 (stock per variant per stockroom), NFR2 (stock integrity, verified from the stock side); UX-DR40 (stock grid), UX-DR49 (stacked cards below 640px), UX-DR83; AD-2, AD-3, AD-19.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `StockLevel` (`variantId`, `stockroomId`, `onHand` integer, primary key on the pair), `VariantStock` (`variantId` primary key, `reserved` integer) and `StockMovement` (UUID v7 id, `type` enum `reserve|release|deduct|restore|transfer_out|transfer_in|adjust`, `variantId`, `stockroomId` nullable (null for reserve and release), `qty` always positive, `orderId` nullable, `actorUserId` nullable, `reason` nullable, `onHandBefore` and `onHandAfter` nullable for stockroom-level types, `createdAt` `timestamptz`) exist, owned by `stock`
**And** hand-written SQL adds CHECK constraints `onHand >= 0` and `reserved >= 0`, and revokes or blocks UPDATE and DELETE on `stock_movements` (append-only), proven by an integration test
**And** a `VariantStock` row (reserved 0) is backfilled for every existing variant and every new variant gets one through a `stock` service method called by `catalog` when it creates variants (a small modification to Story 2.3's create path, allowed by the dependency diagram)
**And** because `qty` is always positive, the direction of an `adjust` is carried by `onHandBefore` and `onHandAfter`
**And** no other tables are created.

**Given** the stock write protocol from AD-3
**When** any stock write is implemented
**Then** it first takes the `VariantStock` row lock with `SELECT ... FOR UPDATE`, locking variants in ascending id order when several are involved, then performs one guarded atomic `UPDATE ... WHERE <guard>` in the same transaction and checks the affected-row count, never reading then writing in application code
**And** raw SQL exists only inside `stock` for these guarded updates and in the migration, and the README of `stock` records the protocol, the guards (reserve: `sum(onHand) - reserved >= qty`; release: `reserved >= qty`; adjust and transfer_out: `sum(onHand)` after the change `>= reserved`; deduct: `onHand >= qty` at the chosen stockroom, releasing the same `reserved`) and the contract that `OrderLine.stockState` (`none`, `reserved`, `deducted`, `restored`) is written only by `stock` in the same transaction as the movement with guarded `WHERE stockState = <from>` transitions and `restored` terminal; Story 4.3 creates that column.

**Given** `POST /api/v1/admin/stock/adjustments` with a change set (a list of variant, stockroom, `expectedOnHand`, `newOnHand`) and a reason
**When** an `admin` or `staff` session submits it
**Then** the whole change set is applied in one transaction (all or nothing), each changed pair writes a movement of type `adjust` with actor, reason and before and after values, and a single AuditLog row `stock.adjusted` summarising the change set and reason is written in the same transaction (AD-19)
**And** the reason is required and is chosen from "Initial count", "Recount", "Damaged or lost" or "Other" with typed text ([ASSUMPTION: preset list]); an empty reason returns 400
**And** the route is declared `@Roles('admin','staff')` ([OPEN] matrix; PRD Roles lets staff do stock), 401 without a session.

**Given** an adjustment
**When** the guard fails
**Then** `newOnHand < 0` is rejected with a field-level error, an `expectedOnHand` that no longer matches returns 409 "Stock changed on another device. Reload to see the latest.", and lowering the sum below `reserved` is rejected with "2 are held for open orders, so the total cannot go below 2." and nothing in the change set is applied
**And** a new pair with no row yet is treated as 0 and created by the guarded statement.

**Given** internal `stock` service methods `reserve(variantId, qty)` and `release(variantId, qty)` (no HTTP route; used by Story 4.3 and Epic 5)
**When** they are called inside a transaction
**Then** reserve succeeds only when `sum(onHand) - reserved >= qty` and writes a `reserve` movement; release succeeds only when `reserved >= qty` and writes a `release` movement; a failed guard changes nothing
**And** `deduct` and `restore` methods are added by the stories that first use them, following the same protocol.

**Given** concurrency tests against real PostgreSQL
**When** they run
**Then** N concurrent `reserve` calls for the last unit yield exactly one success and the rest are rejected, with `reserved` never exceeding `sum(onHand)`
**And** a concurrent `adjust` lowering the total and a `reserve` never leave `reserved > sum(onHand)` (the reserve versus adjust race)
**And** two concurrent multi-variant change sets that list the same variants in opposite order both complete or fail cleanly without deadlock
**And** the crossed multi-line order and double-restore tests required by AD-3 are written in Stories 4.3 and Epic 5 where the order lines exist.

**Given** a variant whose stockroom is being deactivated or a variant being removed
**When** the admin tries
**Then** deactivating a stockroom whose total `onHand` is above 0 is rejected with "Move or adjust the stock in Kumasi to 0 first." (the rule deferred from Story 2.1)
**And** removing a size or colour whose variants hold stock (`onHand` above 0 anywhere, or `reserved` above 0) is rejected with a message naming the variant (the rule deferred from Story 2.3).

**Given** the product editor "Stock" tab
**When** the user opens it
**Then** it shows a grid of the product's variants by active stockroom with a numeric stepper (separate 44px minus and plus, `inputmode="numeric"`, typed entry allowed, minimum 0 stated in text) per cell, read-only columns "Held for orders" and "Available", and one "Save stock" button that sends the change set with a reason picker
**And** a value below 0 shows the inline error "Stock cannot be below 0." at the cell, keeps the entered value and disables Save with the reason in adjacent text
**And** under 640px and at 400% zoom the grid reflows to one card per variant with the variant name as heading and a labelled stepper per stockroom, with no horizontal scroll (UX-DR40, UX-DR49)
**And** save results are announced ("Saved." or assertive "Could not save. Your changes are kept.") and the grid shows the new values.

**Given** the product list from Story 2.3
**When** stock exists
**Then** each product shows total on hand and available (from the `stock` service interface, never a cross-module table join) and a link "Stock" that opens the editor on the Stock tab; inline stock editing in the list is not part of this story.

**Given** the Stock tab at 360px and 1280px
**When** audited with axe and keyboard only
**Then** there are no violations, every stepper and the reason picker work with the keyboard, the sticky Save bar reserves its height and does not hide the focused cell, and error text is not colour alone.

**Given** an integration suite
**When** it runs
**Then** it also covers the CHECK constraints rejecting negative values at the database, the movement ledger being append-only, change-set atomicity, stale `expectedOnHand`, audit rows with reasons, backfill of `VariantStock`, and a staff session being allowed.

### Story 2.6: Transfer Stock Between Stockrooms

As the admin (or staff),
I want to move stock of a variant from one stockroom to another and see the history,
So that each location can fill the orders it ships.

**Needs from earlier stories:** Story 2.1 (Stockrooms, confirmation dialog, toast), Story 2.3 (Variants), Story 2.5 (`StockLevel`, `VariantStock`, `StockMovement`, the locking protocol, Stock tab). **Creates tables:** none (writes movements of type `transfer_out` and `transfer_in` into `stock_movements`).

**Covers:** FR32; UX-DR41 (Transfer dialog), UX-DR43 (consequence confirmation), UX-DR49, UX-DR83 (`/admin/stock`), UX-DR58 (keyboard); AD-3, AD-19.

**Acceptance Criteria:**

**Given** `POST /api/v1/admin/stock/transfers` with variant, from stockroom, to stockroom and quantity
**When** an `admin` or `staff` session submits a valid transfer
**Then** in one transaction it takes the `VariantStock` lock, runs the guarded decrement at the source (`onHand >= qty`), increments the destination, writes one `transfer_out` and one `transfer_in` movement with the actor, reason null and before and after values, and writes an AuditLog row `stock.transferred` (AD-19)
**And** the total `sum(onHand)` is unchanged so `reserved <= sum(onHand)` still holds, and shoppers' availability does not change
**And** the route is declared `@Roles('admin','staff')` ([OPEN] matrix; PRD Roles lets staff transfer), 401 without a session.

**Given** invalid transfers
**When** the request is rejected
**Then** same source and destination, an inactive stockroom, a quantity that is not a whole number of at least 1, or a quantity above the source count returns 400 or 409 with the error envelope and a field-level detail, and nothing changes
**And** the quantity error text reads "Accra has 4." naming the source stockroom and its current count.

**Given** concurrency tests against real PostgreSQL
**When** they run
**Then** two simultaneous transfers of the last units out of the same stockroom yield one success and one rejection with the count never below 0, a transfer racing an `adjust` or a `reserve` of the same variant never breaks the invariants, and opposite transfers between the same two stockrooms complete without deadlock
**And** a transfer that fails part-way leaves no partial movement (rolled back).

**Given** `GET /api/v1/admin/stock/movements` with optional `variantId`, `productId` and `cursor`
**When** it is called by an `admin` or `staff` session
**Then** it returns movements newest first in cursor pages with type, variant label, stockroom(s), quantity, reason, actor name and time, and never exposes anything beyond those fields
**And** it is declared `@Roles('admin','staff')`.

**Given** the shared Transfer dialog component
**When** it opens (from `/admin/stock` or from the product editor Stock tab with the variant preselected)
**Then** it has fields Variant, From, To and Quantity with visible labels, "required" text, `inputmode="numeric"`, the quantity capped at the From count with the live helper text "Accra has 4." and the error shown inline when exceeded, and focus moves to the first field on open (a form dialog, UX-DR55)
**And** a consequence line states the effect ("Accra will have 1. Kumasi will have 5.") and the confirm button reads exactly "Move 3 of Red / M from Accra to Kumasi", updating as the fields change and disabled with the reason in adjacent text until the data is valid (UX-DR41, UX-DR43)
**And** the actions are Cancel first in reading order and the confirm button, and Esc or browser Back closes the dialog and returns focus to the opener
**And** the component takes optional preset variant, from and to values and emits a `transferred` event, so other screens can open it later and return to where they were.

**Given** a successful transfer
**When** the dialog closes
**Then** both stockroom counts on the screen update at once, a toast and the polite live region say "Moved 3 of Red / M from Accra to Kumasi.", and focus returns to the opener
**And** a failure keeps the dialog open with the typed values and an assertive "Could not move stock. Your entries are kept."

**Given** `/admin/stock`
**When** an admin or staff user opens it
**Then** it shows stock by stockroom: a table from 1024px (product, variant, a column per active stockroom, total, held for orders, available, a Transfer action) and under 640px one card per variant with labelled values (UX-DR49), with a search field for product name, cursor pagination ("Load more", focus to the first new row) and a Movement history section (or tab) listing recent movements with who, when and quantity
**And** an empty state reads "No stock recorded yet. Add stock from a product's Stock tab." with a link to Products, and a load failure shows the page-load error banner with "Try again" keeping the last good data
**And** the Stock item appears in the admin navigation for admin and staff (under More on mobile and in the left rail on desktop).

**Given** `/admin/stock` and the Transfer dialog at 360px and 1280px and 400% zoom
**When** audited with axe and keyboard only
**Then** there are no violations, no two-direction scrolling, the Transfer action's accessible name starts with its visible text and names the variant ("Transfer Red / M"), and every step including opening, filling and confirming works without a pointer (UX-DR58)
**And** a transfer started in the Transfer dialog is a transaction of its own, so it can be reused later from a confirm dialog without touching any order reservation (note for Epic 5, not required here).

**Given** an integration suite
**When** it runs
**Then** it covers a successful transfer's two movements and audit row, each rejection above, history ordering and pagination, and the staff session allowed on every route in this story.

### Story 2.7: Draft Autosave and Restore for Admin Editors

As the admin (or staff),
I want my unsaved edits kept on this device and restored after I sign in again,
So that an expired session or a switch to WhatsApp never costs me my typing.

**Needs from earlier stories:** Story 1.7 (session expiry handling, remembered route for redirect after sign-in, "unsaved changes are kept" message), Story 1.5 (login redirect), Story 2.3 (product editor), Story 2.4 (photo manager), Story 2.5 (stock grid), Story 1.2 (banners, live regions). **Creates tables:** none (browser storage only).

**Covers:** FR21 (fast, safe entry); UX-DR81; UX-DR62 (save result strings); AD-13 (re-login redirect).

**Acceptance Criteria:**

**Given** a shared `DraftStore` service in the admin
**When** it is used by an editor
**Then** drafts are stored on the device under a key made of the signed-in user id, the route and the entity id (`new` for an unsaved product), in browser storage wrapped in try/catch, and are never readable by another user on the same device because the key includes the user id
**And** drafts hold form values and photo-layout staging only (no passwords, no customer data, no image bytes), each with the loaded entity `version` and a timestamp.

**Given** the product editor (Details, Sizes and colours), the Stock grid and the Photos tab
**When** the user changes any field and then pauses
**Then** the draft is saved automatically about every few seconds after a change ([ASSUMPTION: interval, 3 s, recorded as one constant]) and also immediately on tab hide, on `pagehide` and before a request that fails with `session_expired`
**And** nothing is written while the form is unchanged, and a successful save of that editor clears its draft.

**Given** the session expires while an editor has unsaved changes
**When** the user signs in again and is redirected to the same route (Story 1.7 remembered route)
**Then** the editor loads the saved server data, applies the draft over it and shows a banner "We restored your unsaved changes." (persistent, with icon and text, announced through the polite live region once)
**And** when the draft staged photos that had not finished uploading, the banner adds "Photos that were not uploaded must be added again." and lists how many
**And** the restored fields are visibly marked as unsaved until saved, and a "Discard my changes" button with a confirmation dialog (safe button "Keep my changes" first and initially focused) is the only way to remove the draft deliberately.

**Given** the saved product changed after the draft's base `version` (for example edited on another device)
**When** the draft is restored
**Then** the editor does not silently overwrite either side: it shows a notice "This product changed since you started editing." with "Use my changes" and "Use the saved version" buttons, and the draft is kept until one is chosen
**And** choosing "Use my changes" still sends the current `version` and may therefore be rejected with 409, which then shows the stale-version message from Story 2.3 with the draft kept.

**Given** the stock grid
**When** a draft of unsaved stock edits is restored
**Then** the edited cells are repopulated with their draft values and each carries the `expectedOnHand` captured when editing started, so a restored change that no longer matches the database is rejected with the stale-stock message from Story 2.5 rather than applied blindly.

**Given** device storage that is full, blocked or throws
**When** an autosave fails
**Then** a persistent `banner-alert` reads "Changes could not be saved on this device." with the assertive live region announcing it once, the form keeps working with its in-memory values and the user can still save to the server
**And** autosave retries on the next change and the banner clears after a later successful write.

**Given** the user returns to the tab after switching to WhatsApp for longer than the session allowed and presses Save
**When** the client checks the session first (Story 1.7)
**Then** the write is not sent, the draft is flushed to the device, and the existing message "Your session ended while you were away. Sign in again." appears with the addition "Your changes are kept on this device."
**And** no typed data is discarded silently in any of the paths above.

**Given** a user who opens an editor with no draft
**When** the page loads
**Then** no restore banner appears and no draft key is created until a change is made.

**Given** the draft banners, notices and dialogs
**When** audited with axe, keyboard and screen reader at 320px and 400% zoom
**Then** there are no violations, focus is not moved from the user's place by the restore banner, the Use my changes and Use the saved version buttons are 44px and keyboard operable, and the messages are announced exactly once through the two shell live regions (UX-DR61)
**And** the Playwright flow expires a session mid-edit on a product with a changed field and staged photo order, signs in again, and asserts the restored values and both messages.

## Epic 3: Browsing the Boutique

Shoppers can open the boutique on a phone (including from an Instagram or WhatsApp link), browse the home page, catalog, categories and search, open a product page with a photo gallery, available sizes and a rough delivery cost for their area, read the lookbook, About and Contact pages, join the newsletter, and share links that preview well and are indexable. The admin chooses the hero image and featured products, publishes lookbook pages, and can see and export the newsletter list. All storefront routes are server-rendered; everything under `/admin` stays client-rendered. Availability shown to shoppers is always the display tier of AD-15 (no-store, fetched per request by the SSR server, at most 60 s stale, never `Cache-Control: public`); the cart cap and order placement use the transactional AD-3 check in Epic 4. Delivers FR1, FR2, FR3, FR5, FR6, FR27, FR28, FR30 and FR35 (shopper side). Contact details, address, opening hours, phone numbers and the shop story are `[OPEN]` placeholders until the owner supplies them; none is invented here.

### Story 3.1: Storefront Shell, SSR and Error/Offline States

As a shopper,
I want a fast header, footer and navigation that work on a phone, including inside Instagram and WhatsApp,
So that I can always find my way around the shop and know what is happening when something fails.

**Needs from earlier stories:** Story 1.1 (Angular SSR app, lazy route groups, generated client, Playwright, CI), Story 1.2 (theme, banners, buttons, overlay primitive, live regions, skip link, route-change focus and titles). **Creates tables:** none.

**Covers:** FR6 (server-rendering base); UX-DR47, UX-DR48, UX-DR50, UX-DR56 (storefront titles), UX-DR64, UX-DR65 (storefront), UX-DR83 (storefront route registration); AD-15, AD-17 (same-origin dev proxy), NFR1 (initial JS budget).

**Acceptance Criteria:**

**Given** the Angular app from Story 1.1
**When** the server route configuration is set
**Then** every storefront route renders on the server (render mode `Server`) and `/admin/**` is configured as render mode `Client`, so a request to `/admin` returns the static shell with no storefront data and no server-side API call
**And** an integration test fetches `/` with JavaScript disabled and finds the page `<h1>` and the main landmark in the returned HTML, and fetches `/admin` and finds no storefront content
**And** a storefront route that throws on the server does not crash the SSR process (the error is caught, logged as JSON with no PII and the process keeps serving).

**Given** the SSR server and the browser
**When** the app calls the public API
**Then** the browser uses the same-origin relative base `/api/v1` through the generated client, and the SSR server uses a server-only variable `API_INTERNAL_URL` read through the typed config of the SSR server (listed by name in `.env.example`, validated at boot, fail fast) so no hard-coded host exists
**And** the Angular dev server proxies `/api` to the Nest API so the browser always sees one origin (AD-17)
**And** the SSR server forwards no cookies, authorisation header or shopper IP-identifying header to the API for storefront rendering, and the HTTP transfer cache is used only to avoid a duplicate request during hydration, never as a store that outlives the request
**And** every storefront HTML response carries `Cache-Control: no-store` in this story ([ASSUMPTION]: CDN caching of static storefront pages is deferred to Story 6.1; availability-bearing pages must never be public-cached either way).

**Given** the storefront layout
**When** any storefront page renders
**Then** a header shows a visible logo link to Home (a text wordmark from one `SHOP_NAME` constant, defaulting to "outfits-fashion" with `[OPEN: brand name and logo]`, never an image that cannot load), the primary navigation and, on pages that need them, header action buttons registered by later stories (search in Story 3.3, cart in Story 4.1)
**And** the navigation and footer links are built from a registry in which each story registers its own links, so no link to a route that does not exist yet is ever rendered; this story registers none beyond Home, Story 3.2 registers Shop and the categories, Story 3.7 Lookbook and Story 3.8 About and Contact
**And** the footer renders the same registered links, the shop name and a copyright line, and leaves slots for the contact block and newsletter form added by Story 3.8
**And** the page shell has one `<main id="main">` landmark (the skip-link target from Story 1.2), a `<header>`, `<nav aria-label="Main">` and `<footer>`.

**Given** the header at 360px and at 1024px
**When** the viewport is under 1024px
**Then** the navigation is behind a 44px "Open menu" button (accessible name "Open menu", expanded state exposed) that opens a sheet using the overlay primitive from Story 1.2 with focus moved to the sheet title, focus trapped, Esc and browser Back closing it (a history entry is pushed on open) and focus returned to the button (UX-DR55)
**And** from 1024px the links appear inline in the header with no menu button
**And** the logo link stays visible and first in reading order at every width, so a shopper arriving from an Instagram link on a product page can always reach Home (UX-DR50).

**Given** the storefront breakpoints
**When** a page is viewed at 320px, 360px, 768px, 1024px and 1280px and at 400% zoom
**Then** gutters and container width follow the Story 1.2 tokens (16px, 24px margins at 768px, 40px margin and 24px gutter at 1024px, container capped at 1280px), the layout reflows to one column at 320px and 400% zoom with no two-direction scrolling, and the viewport meta still allows zoom (UX-DR47, UX-DR48)
**And** the shared layout exposes the grid helpers later stories use (2 columns from 360px, 3 from 768px, 3 to 4 from 1024px), without any catalog content in this story.

**Given** an unknown URL, or a storefront page that decides the item does not exist
**When** the server renders it
**Then** the not-found page shows "We could not find that page." with links to Shop (only once registered) and Home, the response status is 404 (not 200), the title is unique, and the page is the same at `/404`
**And** the not-found page is reusable through a `NotFound` result that route components and resolvers raise, which also sets the 404 status on the server.

**Given** a storefront page whose data request fails (network error, 5xx) in the browser
**When** the failure happens
**Then** the inline page-load banner appears with "We could not load this page. Check your connection and try again." and a "Try again" button that repeats the request, while any data already shown stays visible (UX-DR64)
**And** if the failure happens during server rendering the response status is 503 with the same banner and a "Try again" link to the same URL, `Cache-Control: no-store`, so crawlers and shared-link previews retry later ([ASSUMPTION]).

**Given** the browser goes offline or comes back online
**When** the connection state changes
**Then** a persistent notice appears under the header reading "You are offline. Browsing works with what is already loaded. Reconnect to place your order." with an icon and text, and it disappears when the connection returns ([ASSUMPTION: the polite region says "You are back online."])
**And** a shared `OnlineStatus` signal exposes the state so Story 4.6 can disable Place order with the reason shown, and the notice never sits in a toast or covers a focused element (UX-DR65).

**Given** shoppers opening links from Instagram and WhatsApp in their in-app browsers
**When** storefront code is linted and tested
**Then** an ESLint rule scoped to `src/app/storefront` and `src/app/shared` fails the build on `window.open`, `navigator.clipboard`, `<a download>`, `target="_blank"` popups used for core actions, and service-worker registration (UX-DR50)
**And** a Playwright test loads `/` with an Instagram in-app-browser user-agent and a WhatsApp user-agent and asserts the page renders, no popup or download event fires, and the console has no errors
**And** plain `https://wa.me/` and `tel:` links are the only external contact mechanisms (used from Story 3.8).

**Given** the page meta service
**When** a route sets its page data
**Then** one `PageMeta` service sets the document title as "<page> | <SHOP_NAME>", the description and a `robots` value (default `index,follow`) on the server and the browser, and every storefront route in this and later stories sets its own unique title and description through it (UX-DR56)
**And** Story 3.9 extends this service with Open Graph tags, canonical URLs and JSON-LD rather than replacing it.

**Given** the production build
**When** CI builds the storefront
**Then** a script measures the gzipped size of the JavaScript the storefront entry route loads (initial chunks only) and fails the build above 200 KB, printing the largest contributors (NFR1)
**And** the admin route group remains a separate lazy chunk that is not part of the storefront initial bundle (build output check from Story 1.1 kept green)
**And** fonts and images added by this story do not block render (fonts keep `font-display: swap` from Story 1.2).

**Given** the shell with one stub Home page (heading only, replaced by Story 3.6)
**When** audited with axe and keyboard only at 320px and 400% zoom
**Then** there are zero WCAG 2.1 AA violations, the skip link, menu button, sheet and logo link work with Tab, Enter, Esc and Back, the 2px focus ring is visible, and no tap target is under 44px
**And** tests cover the render-mode split, the 404 status, the 503 status on API failure, the offline notice and the registry (an unregistered route is never linked).

### Story 3.2: Catalog and Category Pages

As a shopper,
I want to browse products and filter and sort them by category, size, colour and price,
So that I can find something that fits and is available.

**Needs from earlier stories:** Story 3.1 (storefront shell, `PageMeta`, nav registry, error and not-found states), Story 1.2 (chips, banners, skeletons primitives, live-region helpers, price pipe, overlay primitive), Story 2.3 (`products`, `variants`, categories, `sizeKey` and `colourKey`), Story 2.4 (primary photo and ready 3:4 variants via `media`), Story 2.5 (availability inputs in `stock`). **Creates tables:** none.

**Covers:** FR2 (catalog, filters, sort, 3:4 cards); UX-DR13, UX-DR14, UX-DR24, UX-DR32, UX-DR51, UX-DR62 (result counts, load more, loading), UX-DR63 (catalog empty), UX-DR48 (catalog columns); AD-14, AD-15 (display tier, `sizeKey`), AD-1.

**Acceptance Criteria:**

**Given** the `stock` module
**When** `catalog` needs availability
**Then** `stock` exposes a read-only service method `getAvailability(variantIds)` returning for each variant `available = sum(onHand) - reserved` (never below 0), added here without any schema change and without a cross-module table join (a small addition to the Story 2.5 service interface)
**And** `catalog` is the only caller for storefront display and the method reads current committed values on every call, with no in-process or shared cache.

**Given** `GET /api/v1/catalog/products`
**When** a shopper client calls it with optional `category` (`women|men|accessories`), `size` (a `sizeKey`), `colour` (a `colourKey`), `priceMin` and `priceMax` (integer pesewas), `sort` (`newest|price_asc|price_desc`, default `newest`), `cursor` and `limit` (1 to 24, default 24, or 0 to return only the count)
**Then** it returns active products only (never archived), each with `id`, `slug`, `name`, `description`, `pricePesewas`, `category`, `inStock` (true when any non-removed variant has `available > 0`), `photo` (primary photo `srcset` entries and 3:4 dimensions, or null) and `featured` (false until Story 3.6), plus `total` (matching products) and `nextCursor`
**And** the route is declared `@Public()`, covered by the route-declaration test from Story 1.3, and validated by a DTO that rejects unknown parameters with the error envelope (AD-14, AD-18)
**And** every response carries `Cache-Control: no-store` and never `public`, asserted by a test on every availability-bearing route in this epic (AD-15).

**Given** the filters
**When** they are combined
**Then** category matches the product category, price matches `pricePesewas` between the bounds inclusive, and size and colour match a non-removed variant of the product that is available now, with size plus colour matching the same variant ([ASSUMPTION]: "size" and "colour" filters show products you can buy in that size or colour, so a sold-out size does not match)
**And** `sizeKey` and `colourKey` are the Story 2.3 normalised keys, so "m" and " M " filter identically
**And** `priceMin` above `priceMax` returns 400 with a field-level detail.

**Given** `GET /api/v1/catalog/filters`
**When** the filter UI loads
**Then** it returns the categories with counts, the size options (label and `sizeKey`, labelled from the first-created variant of that key and ordered by first appearance, [ASSUMPTION]), the colour options, and the lowest and highest price of active products, all computed from active products and non-removed variants
**And** it carries `Cache-Control: no-store` and is `@Public()`.

**Given** sorting and paging
**When** products are sorted by newest, price low to high or price high to low
**Then** the order is deterministic with the product id as the tie-break, a sold-out product keeps its place in the order, and the opaque cursor encodes the sort position so "Load 24 more" returns the next page with no duplicates and no gaps (AD-14)
**And** `catalog` loads the candidate products and variants through its own data layer, asks `stock` for availability for those variants in one call, then filters, sorts and pages, with no raw-SQL join onto stock tables ([ASSUMPTION]: acceptable at about 150 products; revisit if the catalog grows past a few hundred)
**And** integration tests cover each filter, combined filters, sort order, cursor continuity, an archived product being absent, a sold-out size not matching, and the keys normalisation.

**Given** the product card component (UX-DR14)
**When** a card renders in a grid
**Then** the whole card is one link to `/product/:slug` and shows a 3:4 photo box (aspect ratio reserved before the image loads), the name, the description clamped to two lines (CSS clamp, not a fixed-height container) and the price in `label-currency` via the price pipe, with no quick-add and no wishlist heart
**And** a product with `inStock` false keeps its place, greys the photo and shows a "Sold out" tag with an icon and text, and the link accessible name includes "Sold out"
**And** a product with `featured` true shows the gold "Featured" tag with text (the tag becomes visible once Story 3.6 sets featured products)
**And** a product with no ready photo shows a neutral 3:4 placeholder instead of a broken image, and images use the `srcset` and a `sizes` value matching the column count so no oversized file loads on a phone, with `alt` built from the product name (and colour when the photo is tagged)
**And** the first card photo is eager with high fetch priority and all others `loading="lazy"` (UX-DR51).

**Given** `/shop` and `/shop/:category`
**When** the server renders them
**Then** the HTML already contains the heading ("All products" or "Women", "Men", "Accessories"), the result count text ("96 products") and the first 24 cards, with a unique title and description set through `PageMeta`
**And** an unknown category returns the 404 page with status 404
**And** filter, sort and category state live in the URL query (`?size=m&colour=red&priceMin=...&sort=price_asc`), so the server renders the same results, Back and Forward work, and a link can be shared
**And** unknown query parameters such as `utm_source`, `fbclid` or `igshid` are ignored by the page and never forwarded to the API, so links from Instagram do not break.

**Given** the filter controls at 360px and at 1024px
**When** the shopper opens them
**Then** under 1024px a "Filter" button opens a full-screen sheet (overlay primitive, focus into the sheet title, Esc and Back close it) with category, size, colour and price fields (two labelled whole-cedi inputs "Lowest price" and "Highest price", `inputmode="numeric"`, converted to pesewas by the shared helper) and a primary button "Show 37 results" whose number is fetched with `limit=0` as the draft changes, and the filters apply only when that button is pressed
**And** from 1024px the same controls are a live sidebar that applies on change
**And** size and colour options are 44px chips, selected = primary fill with a check icon, one value per group
**And** the sort is a native `select` labelled "Sort by" with "Newest", "Price: low to high" and "Price: high to low".

**Given** active filters
**When** at least one filter is set
**Then** each shows as a removable chip with the text "Size M" and an accessible name "Remove filter Size M", plus a "Clear all" button, and removing one restores focus to the next chip or to the filter button
**And** the polite live region announces the new result count after every change ("24 results."), written once through the announcement helper (UX-DR62).

**Given** a list with more products than shown
**When** the shopper presses "Load 24 more"
**Then** the next page is appended, focus moves to the first new product link, and the polite region announces "24 more products loaded. Showing 48 of 96."
**And** the button is hidden when there is nothing more, shows a busy state while loading and is a real button (no infinite scroll), so the footer stays reachable (UX-DR32).

**Given** loading, empty and error states
**When** a request is in flight, returns nothing or fails
**Then** skeleton cards matching the 3:4 layout are shown as `aria-hidden` blocks with one polite "Loading." then "Loaded." announcement, and without shimmer under `prefers-reduced-motion` (UX-DR24)
**And** zero results show "We found nothing for these filters." (or "We found nothing for 'kente shirt'." when a search term exists) with a "Clear filters" button and links to the categories (UX-DR63)
**And** a failed load or load-more shows the page-load banner with "Try again" and keeps the products already shown.

**Given** this story registers its links
**When** the shell renders
**Then** the nav and footer show Shop, Women, Men and Accessories, and the current category is marked with `aria-current="page"`.

**Given** the catalog pages
**When** audited at 320px, 360px, 768px and 1280px with axe and keyboard only
**Then** the grid is 2 columns from 360px (one column below 360px, [ASSUMPTION], to honour the 320px single-column reflow), 3 from 768px and 3 to 4 from 1024px with the sidebar, there are zero WCAG 2.1 AA violations, sold-out state is never colour alone, every filter and the sheet work by keyboard, and nothing is horizontally clipped at 400% zoom
**And** a Playwright flow filters by size and sorts by price on a 360px phone and a 1280px laptop and checks the count announcement.

### Story 3.3: Search

As a shopper,
I want to search the shop by product name,
So that I can jump straight to what I have in mind.

**Needs from earlier stories:** Story 3.1 (header action slot, `PageMeta`), Story 3.2 (catalog API, grid, filters, sort, cards, empty and loading states), Story 1.2 (inputs, icon buttons). **Creates tables:** none.

**Covers:** FR2 (search); UX-DR33; UX-DR63 (search empty state); AD-15.

**Acceptance Criteria:**

**Given** the catalog API from Story 3.2
**When** it receives `q`
**Then** it returns active products whose name contains every whitespace-separated word of `q`, case-insensitively and ignoring surrounding spaces ([ASSUMPTION]: name only, all words must match), combined with the same filters, sort and cursor as the catalog
**And** `q` is limited to 80 characters (longer returns 400 with a field-level detail), is bound as a query parameter (never concatenated into SQL) and is covered by an integration test with quotes, percent signs and underscores treated as literal text
**And** the response keeps `Cache-Control: no-store`.

**Given** the header
**When** it renders on any storefront page
**Then** a 44px "Search" icon button (visible text label where there is room, accessible name "Search") opens a search field row with a visible label "Search products" on focus, an `input type="search"` with `enterkeyhint="search"` and `autocomplete="off"`, and a submit button, and the field takes focus on open and Esc closes it and returns focus to the button (UX-DR33, UX-DR87)
**And** pressing Enter or the search button navigates to `/search?q=<term>` and the header search keeps working without JavaScript-dependent popups.

**Given** `/search?q=<term>`
**When** the server renders it
**Then** the page heading is "Results for '<term>'" (the term escaped, so markup in `q` renders as text), the result count and first 24 cards are in the HTML, and the page reuses the Story 3.2 grid, filter sheet or sidebar, sort, chips and "Load 24 more" with the same announcements
**And** the title is unique ("Search: <term> | <SHOP_NAME>") and the page sets `robots` to `noindex,follow` through `PageMeta` so search result pages never enter the index (UX-DR84 detail completed in Story 3.9)
**And** a blank or missing `q` shows the heading "Search" with the text "Type a product name to search." and no request to the catalog.

**Given** a search with no matches
**When** the results return empty
**Then** the page shows "We found nothing for 'kente shirt'." with a "Clear filters" button when filters are set, links to the category pages and a "Browse the shop" link (UX-DR63).

**Given** the search is used at 360px and with a keyboard
**When** audited with axe at 320px and 400% zoom
**Then** the field, button and results have no violations, the label is visible and programmatically associated, focus is never lost on submit, the new result count is announced once ("12 results."), and the search row does not obscure the focused element
**And** tests cover multi-word matching, case-insensitivity, literal special characters, an over-long term, the escaped heading and the `noindex` robots value.

### Story 3.4: Product Page with Gallery and Sizes

As a shopper,
I want to see a product's photos, price and which sizes are available,
So that I can decide whether to order it.

**Needs from earlier stories:** Story 3.1 (shell, not-found, error banner, `PageMeta`), Story 3.2 (catalog data access, `stock.getAvailability`, cards for similar products), Story 2.3 (products, variants, keys), Story 2.4 (ordered `ProductPhoto` with colour tags and ready variants), Story 1.2 (radio and chip styles, live regions, price pipe). **Creates tables:** none.

**Covers:** FR3 (gallery, size selector, price); UX-DR28, UX-DR29, UX-DR13 (size options), UX-DR57, UX-DR66 (product-page part), UX-DR64 (removed product), UX-DR50 (entry screen), UX-DR51; AD-15, AD-3 (display tier only).

**Acceptance Criteria:**

**Given** `GET /api/v1/catalog/products/:slug`
**When** a shopper client requests an active product
**Then** it returns `name`, `description`, `pricePesewas`, `category`, the photos in order with the primary first (each with `srcset` entries, 3:4 dimensions, `colourKey` and a position), the colours (`colourKey`, label, in first-created order) and the sizes (`sizeKey`, label, in first-created order), and for every non-removed (size, colour) combination a boolean `available`
**And** it never returns stock counts, reserved counts or stockroom names, only booleans, so a shopper cannot see inventory (UX-DR29)
**And** it is `@Public()`, carries `Cache-Control: no-store`, and computes `available` from `stock.getAvailability` on every request (display tier of AD-15, at most 60 s stale).

**Given** a slug that does not exist
**When** the route resolves it
**Then** the generic not-found page is returned with status 404 (Story 3.1)
**And** for an archived product the API returns 404 with code `product_unavailable` and the product's category, and the page shows "This item is no longer available" with up to 4 similar products from the same category (available first, found through the Story 3.2 list), with status 404 and `robots` `noindex` ([ASSUMPTION]: 404 rather than 410) (UX-DR64).

**Given** `/product/:slug` rendered on the server
**When** the page loads, including as the first screen from an Instagram or WhatsApp link
**Then** the HTML already contains the product name as the `<h1>`, the price in `label-currency`, the description, the first photo and the size list, with a unique title and description through `PageMeta`
**And** the header's logo link to Home is visible and first in reading order (UX-DR50)
**And** unknown query parameters (`utm_source`, `fbclid`, `igshid`) are ignored.

**Given** the gallery
**When** a product has several photos
**Then** the primary photo is shown first in a 3:4 box with its ratio reserved, with 44px "Previous photo" and "Next photo" buttons and a thumbnail strip of 44px (minimum) buttons on every breakpoint, each thumbnail with the accessible name "Show photo 2 of 5", so swiping is only a convenience and every photo is reachable without a gesture (WCAG 2.5.1, UX-DR28)
**And** visible text "Photo 2 of 5" shows the position, the selected thumbnail is marked by a border and `aria-current="true"` (not colour alone), and the previous and next buttons are disabled at the ends with the reason in adjacent text ("This is the first photo.")
**And** when the gallery has focus, ArrowLeft and ArrowRight change the photo, the change is announced through the polite region once ("Photo 3 of 5."), and pinch zoom is never blocked (no `touch-action` that disables zoom)
**And** alt text is built from the product name, the colour tag when set and the position ("Ankara dress, red, photo 2 of 5"), and the first photo is eager with high fetch priority while all other photos and thumbnails are lazy
**And** a product with one photo hides the buttons and strip, and a product with none shows a neutral 3:4 placeholder.

**Given** a product with sizes
**When** the size selector renders
**Then** it is a `radiogroup` labelled "Size" with no size preselected, one selectable at a time, 44px options, the selected option shown with a primary fill and a check icon, and ArrowLeft, ArrowRight, ArrowUp and ArrowDown moving between options with roving focus (UX-DR29, UX-DR13)
**And** a sold-out size has a dashed border, strikethrough text, a muted colour and the visible words "Sold out", exposes the accessible name "Size M, sold out, unavailable", is focusable but cannot be selected (`aria-disabled`, activation ignored), so colour is never the only signal (UX-DR57)
**And** the selector shows only whether a size is available, never counts and never stockroom names.

**Given** a product that has colours
**When** the colour selector renders
**Then** it is a `radiogroup` labelled "Colour" whose options show the colour name as text (a 44px chip), with a colour option that has no available size marked "Sold out" in the same way as sizes
**And** colour swatches are not drawn because the data model holds only a free-text colour name ([OPEN]: swatch colour values would need a new product field; text chips are used until the owner asks for swatches)
**And** choosing a colour shows the photos tagged with that colour first followed by untagged photos and hides photos tagged with other colours (all photos when none is tagged, [ASSUMPTION]), and updates every size's availability for that colour
**And** if the selected size is unavailable in the newly chosen colour, the size selection is cleared and the polite region says "Size M is sold out in Green."
**And** a product without colours shows no colour selector.

**Given** the selected size and colour state
**When** the shopper has chosen an available combination
**Then** the page records the choice in a signal that Story 4.1 uses for Add to cart, and this story shows no Add to cart button (a reserved slot exists on the page for it, with the sticky bottom area reserving its height as padding)
**And** the sold-out check shown here is the display tier only: the server check at ordering time is Epic 4.

**Given** every size and colour of the product is sold out
**When** the page renders
**Then** all options show the sold-out state, the slot reserved for Add to cart shows the text "Sold out" with an icon instead of a button, the page still returns status 200 and stays indexable, and similar products from the same category are offered ("Browse similar shirts" style link to the category) (UX-DR66)
**And** the page makes no claim of when stock returns.

**Given** the page at 360px, 768px and 1280px
**When** it renders
**Then** under 768px the order is gallery, name, price, sizes, description, at 768px the photo is above details, and from 1024px the page splits with the gallery on the left and details on the right (UX-DR48)
**And** a slot for the delivery area guidance (Story 3.5) is reserved with a minimum height so late content does not shift the layout, and CLS stays under 0.1 (NFR1).

**Given** a seeded product page on a throttled mobile profile
**When** a Lighthouse mobile run with 4G throttling is made
**Then** LCP, CLS and the initial JavaScript size are recorded in the pull request (gating audit is Story 6.4), and the hero photo is the LCP element with a width-appropriate `srcset` source
**And** axe reports zero WCAG 2.1 AA violations at 320px and 400% zoom, with gallery, thumbnails, size and colour selectors all operable by keyboard only.

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers the API never leaking counts or stockroom names, availability following a stock change on the next request, the `no-store` header, archived and unknown slugs, the colour-then-size clearing rule, primary-first ordering, and a Playwright flow on a 360px viewport that views photos with buttons only (no swipe), picks a size, and sees a sold-out size announced as "sold out, unavailable".

### Story 3.5: Delivery Area Guidance

As a shopper,
I want to pick my delivery area and see a rough delivery cost,
So that I know roughly what delivery will cost before I order.

**Needs from earlier stories:** Story 3.4 (product page and its reserved guidance slot), Story 2.2 (`GET /api/v1/delivery-areas` public endpoint, soft-removed areas), Story 1.2 (price pipe, announcement helpers). **Creates tables:** none.

**Covers:** FR3 (delivery cost range), FR35 (shopper side); UX-DR30, UX-DR86 (wording); AD-15, AD-4.

**Acceptance Criteria:**

**Given** the product page
**When** it renders
**Then** the guidance block in the reserved slot has a native `select` with the visible label "Delivery area", the first option "Choose your area" and one option per area from `GET /api/v1/delivery-areas` in the admin's order, rendered on the server so the options exist in the HTML
**And** the block reserves its height so choosing an area or restoring a saved one causes no layout shift.

**Given** a shopper picks an area that has a range
**When** the choice changes
**Then** the text "Roughly GH₵ 15 to 30. A guide only. The real fee is confirmed by phone." appears under the select, with amounts formatted by the price pipe from integer pesewas (no money maths in the client beyond display), and the same text is written once to the polite region ("Delivery to Osu: roughly GH₵ 15 to 30. A guide only. The real fee is confirmed by phone.")
**And** when the low and high amounts are equal the text reads "Roughly GH₵ 20. A guide only. The real fee is confirmed by phone." ([ASSUMPTION] wording for that edge case).

**Given** a shopper picks an area that has no range
**When** the choice changes
**Then** the text "Delivery cost is confirmed by phone after you order." appears
**And** the same text is shown, with no select, when the shop has no delivery areas yet (the real ranges are [OPEN] and set by the owner), so the product page never shows an empty drop-down.

**Given** a shopper has chosen an area
**When** they open another product, reload or return later in the same browser
**Then** the choice is remembered in `localStorage` under one key and applied after hydration, shared across all product pages through one signal service
**And** every storage read and write is in try/catch, falling back to in-memory state for the session, with the page fully working when storage is unavailable (private window, blocked data, in-app browsers)
**And** the server never receives or stores the choice and no personal data is kept.

**Given** a remembered area that the admin has since removed (Story 2.2) or renamed
**When** the product page loads
**Then** a removed area resets the select to "Choose your area", clears the stored value and shows the text "Your saved delivery area is no longer offered. Choose your area." in the guidance block ([ASSUMPTION]), while a renamed area simply shows its new name and current range because the stored value is the area id
**And** a stored value that is not a valid id is ignored.

**Given** the select is used
**When** audited with axe and keyboard only at 320px and 400% zoom
**Then** the label is visible and associated, the select is at least 44px high with 16px text so iOS does not zoom, the range text is not colour alone and not below 14px, and there are no violations
**And** tests cover range, no range, equal range, no areas, remembered choice across two product pages, removed-area reset, storage throwing, and the guidance text matching the API amounts exactly.

### Story 3.6: Home Page and Admin Hero/Featured Control

As the admin,
I want to choose the home page hero image and featured products,
So that the shop front always shows my best items.

**Needs from earlier stories:** Story 3.1 (shell, stub Home), Story 3.2 (product cards, catalog data access, category pages), Story 2.1 (Setting registry, settings hub registry, toast, confirmation dialog), Story 2.3 (admin product search endpoint), Story 2.4 (media upload endpoints, client-side resize and progress components, `media.process-photo`), Story 1.3 (role guard, audit). **Creates tables:** none (stored in `settings` through the `settings` module's registry, with `content` owning the homepage logic).

**Covers:** FR1 (home page), FR28 (hero and featured control); UX-DR14 (Featured tag), UX-DR51, UX-DR52 (single-image hero), UX-DR82 (homepage hidden from staff), UX-DR83 (`/`, `/admin/homepage`); AD-1 (content, settings), AD-15, AD-16, AD-19.

**Acceptance Criteria:**

**Given** the `settings` registry from Story 2.1
**When** this story registers keys
**Then** `homepage.heroMediaId` (nullable media id), `homepage.heroAlt` (string, 1 to 200 characters, required when a hero is set) and `homepage.featuredProductIds` (ordered array of up to 8 product ids, [ASSUMPTION] cap of 8) each have a validator, and an unknown key is still rejected
**And** every write goes through the settings service and the audit helper in the same transaction, producing `setting.changed` rows for the keys changed (AD-19).

**Given** the `media` upload endpoints from Story 2.4
**When** a hero image is uploaded
**Then** `POST /api/v1/admin/media/:id/complete` accepts the product id as optional (a small modification to the Story 2.4 route): without it the Media is verified, set `uploaded` and processed by `media.process-photo`, and no `ProductPhoto` is created
**And** product-photo behaviour is unchanged and a regression test proves completing with a product id still creates exactly one `ProductPhoto`
**And** the hero is shown through the same 3:4 variants ([ASSUMPTION]: a separate hero aspect ratio is not specified, so the 3:4 crop is displayed with a wide crop box via CSS `object-fit` and the focus point; [OPEN] with the owner if a different crop is wanted).

**Given** `GET /api/v1/admin/homepage` and `PUT /api/v1/admin/homepage`
**When** an `admin` session calls them
**Then** GET returns the hero (media id, alt, preview variants), the featured product ids with name and photo, and a version token (the settings `updatedAt`), and PUT validates the whole payload and saves it in one transaction
**And** a stale version token returns 409 "The home page was changed on another device. Reload to see the latest."
**And** featured ids must be active products (archived or unknown ids return 400 with a field-level detail) and duplicates are rejected
**And** both routes are declared `@Roles('admin')` so staff get 403 and no session gets 401.

**Given** `/admin/homepage`
**When** the admin opens it
**Then** the page has a "Hero image" section that reuses the photo upload component (camera or gallery, client resize, progress text, retry and remove for a failed file, no duplicates on retry) with a required "Describe the photo for people who cannot see it" alt text field, a 3:4 preview, and a "Remove hero" action behind the confirmation dialog
**And** a "Featured products" section where the admin searches products by name (the Story 2.3 admin search), adds up to 8, and orders them with "Move earlier" and "Move later" buttons (disabled at the ends with the reason in text, no drag required), each row with a text "Remove" button, and the announcement "Osu Dress moved to position 2 of 4." after a move
**And** one "Save home page" button saves both sections, shows a toast and the polite "Saved.", and failures show the assertive "Could not save. Your changes are kept." with the page values kept
**And** under 640px the sections stack as cards, the sticky save area reserves its height, and the page passes axe at 320px and 400% zoom with keyboard-only operation (UX-DR49, UX-DR58).

**Given** the settings hub
**When** an admin opens `/admin/settings`
**Then** a "Homepage" card linking to `/admin/homepage` appears through the registry
**And** a staff user sees no link and the direct URL shows "You do not have access to this page." with 403 from the API (UX-DR82).

**Given** `GET /api/v1/content/homepage`
**When** the storefront requests it
**Then** it returns the hero (variants, alt) or null, the featured products as the same card objects as the catalog in the admin's order (sold-out ones kept in place with `inStock` false, archived or removed ones silently skipped), `featured` true on each, the three category entries (Women, Men, Accessories) each with a cover taken from the newest active product in that category that has a ready photo, or null, and a `lookbook` entry that is null in this story
**And** the route is `@Public()`, carries `Cache-Control: no-store` (it contains availability) and the catalog list from Story 3.2 now returns `featured` true for products in the featured list, so the Featured tag shows on cards in the catalog too, still computed by `content` and passed into `catalog` through a service method, never a table join.

**Given** the storefront home page `/`
**When** the server renders it
**Then** the `<h1>` is the shop name (`SHOP_NAME`; no tagline until the owner supplies one, `[OPEN: tagline]`), followed by the hero as a single image (no carousel, no autoplay, eager and high priority, width-appropriate `srcset`, the admin's alt text, a reserved box so CLS stays under 0.1), a "Shop now" link to `/shop`, the category showcase and the featured products grid
**And** the showcase tiles for Women, Men and Accessories link to `/shop/women`, `/shop/men` and `/shop/accessories`, each with the category name as visible text and a 3:4 cover (neutral placeholder when none), and a Lookbook tile appears only when the API returns a `lookbook` entry, which Story 3.7 adds ([ASSUMPTION]: no Lookbook tile until at least one look is published, so no tile points at an empty page)
**And** with no hero set the hero section is omitted, with no featured products the featured section is omitted (no empty-state box), and the page still renders a complete heading and showcase
**And** the title and description are unique through `PageMeta`, motion follows the reduced-motion rules, and the newsletter form is added by Story 3.8.

**Given** the home page at 360px, 768px and 1280px
**When** audited with axe and keyboard only
**Then** there are zero WCAG 2.1 AA violations, all tiles and cards are single links of at least 44px, the featured tag has text and an icon, and the layout reflows to one column at 320px and 400% zoom
**And** integration and end-to-end tests cover save and reload of hero and featured, the 8 cap, an archived featured product being skipped, a sold-out featured product keeping its place with the tag, the `no-store` header, the stale-version 409, and staff 403 on every admin route in this story.

### Story 3.7: Lookbook

As a shopper,
I want to browse lookbook pages with products linked from them,
So that I get outfit ideas and can go straight to the items.

As the admin,
I want to create, order and publish lookbook pages,
So that the boutique's styled photos are shown on the shop.

**Needs from earlier stories:** Story 3.1 (shell, nav registry), Story 3.2 (cards and grid), Story 3.4 (`stock.getAvailability` use through catalog), Story 3.6 (media completion without a product, homepage endpoint with a null `lookbook` entry, admin product search, upload and ordering components), Story 2.1 (settings hub registry, toast, confirmation dialog), Story 2.4 (media, 3:4 variants, upload components). **Creates tables:** `lookbook_pages` (LookbookPage), `lookbook_photos` (LookbookPhoto), `lookbook_page_products` (LookbookPageProduct), all owned by `content`.

**Covers:** FR27; UX-DR63 (lookbook empty state), UX-DR14 (cards), UX-DR82 (hidden from staff), UX-DR83 (`/lookbook`, `/lookbook/:slug`, `/admin/lookbook`, `/admin/lookbook/:id`), UX-DR58 (no-pointer ordering); AD-1 (content), AD-16.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `LookbookPage` (UUID v7 id, `title`, `slug`, `status` enum `draft|published`, `publishedAt` nullable, `version` integer, timestamps), `LookbookPhoto` (UUID v7 id, `pageId`, `mediaId`, `position`, `alt`, `caption` nullable) and `LookbookPageProduct` (`pageId`, `productId`, `position`, primary key on `pageId` and `productId`) exist, owned by `content`
**And** hand-written SQL adds a unique index on `slug`, a unique deferrable (`pageId`, `position`) on both ordered tables and cascading deletes from a page to its photo and product rows
**And** `content` stores media ids and product ids only and reads names, prices and photo URLs through the `media` and `catalog` service interfaces (the boundary lint is updated for `content` to `catalog` and `media`, [ASSUMPTION]: allowed by the module dependency diagram, otherwise settle the allowed direction at story start)
**And** no other tables are created.

**Given** `/api/v1/admin/lookbook` routes
**When** an `admin` session uses them
**Then** `POST` creates a draft with a title (1 to 120 characters) and a clean slug generated like product slugs (lower case, hyphens, accents folded, numeric suffix on collision, stable once created), `GET` lists pages (title, status, photo count, updated time) in cursor pages, `GET /:id` returns the page with photos and linked products, `PUT /:id` saves title, the full ordered photo list (media id, alt text, optional caption) and the full ordered product id list in one transaction with the `version`, and `DELETE /:id` removes a page
**And** a stale `version` returns 409 "This look was changed on another device. Reload to see the latest.", photo ids must be completed media (a media id that is not `uploaded` or beyond returns 400), product ids must be active products and at most 24 products are linked ([ASSUMPTION] cap)
**And** every route is declared `@Roles('admin')`, so staff get 403 and no session gets 401, and the media uploaded for photos reuses the Story 2.4 and 3.6 upload and completion endpoints.

**Given** publishing
**When** the admin presses "Publish"
**Then** a page needs a title and at least one photo with alt text, otherwise 400 with field-level details naming what is missing, and publishing sets `status` `published` and `publishedAt`
**And** "Unpublish" returns it to `draft` and the page disappears from the storefront immediately, and deleting a page uses the confirmation dialog with "Keep look" first and initially focused and the destructive button "Delete look" with the text "The look and its links will be removed. Your photos stay in storage." (nothing else is affected)
**And** media that was uploaded but never attached to a page is left in storage and cleanup is out of scope ([ASSUMPTION]).

**Given** `/admin/lookbook` and `/admin/lookbook/:id`
**When** the admin uses them at 360px and 1280px
**Then** the list shows cards under 640px and a table from 1024px with the status as an icon plus text badge, and the empty list shows "No looks yet. Add your first look." with an "Add look" button (UX-DR63)
**And** the editor has Title, a photo section reusing the upload component with a required alt text field per photo and an optional caption, "Move earlier" and "Move later" buttons per photo (no drag required, announced "Photo 2 moved to position 1 of 4."), a "Linked products" section with name search, add, remove and ordering buttons, and "Save look", "Publish" or "Unpublish" and "Delete look" actions
**And** errors appear inline with a top summary that receives focus, typed data is kept, saves show a toast and "Saved.", and failures use the assertive "Could not save. Your changes are kept."
**And** the screens pass axe at 320px and 400% zoom with keyboard-only operation, and the sticky save area never hides the focused field.

**Given** the settings hub
**When** an admin opens `/admin/settings`
**Then** a "Lookbook" card linking to `/admin/lookbook` appears through the registry, hidden from staff, and a direct URL for staff shows "You do not have access to this page." (UX-DR82).

**Given** `GET /api/v1/content/lookbook` and `GET /api/v1/content/lookbook/:slug`
**When** the storefront calls them
**Then** the list returns published pages only, newest `publishedAt` first, in cursor pages, each with title, slug and the first photo as the cover with 3:4 variants, and the single page returns the title, the photos in order with alt text, caption and variants, and the linked products as catalog card objects in order (sold-out ones keep their place with the "Sold out" tag, archived ones skipped), with `featured` unchanged
**And** a draft, unpublished or unknown slug returns 404, both routes are `@Public()` and the single-page route carries `Cache-Control: no-store` because it contains availability, and the list carries `no-store` too for simplicity ([ASSUMPTION])
**And** the homepage endpoint from Story 3.6 now fills its `lookbook` entry with the newest published page's title, slug and cover, so the Lookbook tile appears on Home from then on.

**Given** `/lookbook` and `/lookbook/:slug` rendered on the server
**When** a shopper opens them
**Then** the list page shows an `<h1>` "Lookbook" and a grid of cover cards (each a single link with the title as visible text and a 3:4 cover), with a unique title and description, and "Load more" if more than one page exists
**And** with no published looks it shows "New looks are coming soon." with a button back to the shop (UX-DR63)
**And** a single look shows the `<h1>` title, the photos stacked in order at 3:4 with alt text and optional captions (first photo eager, others lazy, ratio reserved), then the linked products in the standard card grid, and an unknown slug shows the 404 page with status 404
**And** this story registers "Lookbook" in the storefront navigation and footer registry.

**Given** the lookbook pages
**When** audited with axe and keyboard only at 320px and 400% zoom
**Then** there are zero WCAG 2.1 AA violations and every alt text comes from the admin's field (never empty for a content photo)
**And** integration and end-to-end tests cover the migration constraints, create and slug stability, publish validation, a draft being invisible and 404 on the storefront, ordering, the product cap, an archived linked product being skipped, the `no-store` header, the Home tile appearing and disappearing with publication, and staff 403 on every admin route.

### Story 3.8: About, Contact and Newsletter

As a shopper,
I want to read about the boutique, find its contact details and join the newsletter,
So that I can get in touch or hear about new arrivals.

As the admin,
I want to see and export the newsletter sign-up list,
So that I can use it to tell customers about new arrivals.

**Needs from earlier stories:** Story 3.1 (shell, footer slots, nav registry, `PageMeta`), Story 3.6 (home page to receive the form), Story 1.2 (inputs, banners, `button-whatsapp`, live regions, microcopy rules), Story 1.1 (redaction helper), Story 1.3 (role guard, audit helper, rate-limit mechanism), Story 2.1 (toast, settings hub registry). **Creates tables:** `newsletter_signups` (NewsletterSignup, owned by `content`).

**Covers:** FR5 (About, Contact, newsletter), FR30 (list view and export); UX-DR37, UX-DR45, UX-DR86 (placeholders), UX-DR83 (`/about`, `/contact`, `/admin/newsletter`), UX-DR82, UX-DR63 (newsletter empty list); AD-18, AD-1 (content), AD-19, NFR4 (data minimisation).

**Acceptance Criteria:**

**Given** the contact details
**When** the storefront needs the address, opening hours, phone number, WhatsApp number, email and shop story
**Then** one typed `contact-details` constant in the Angular shared code holds them, each defaulting to its placeholder (`[OPEN: address]`, `[OPEN: opening hours]`, `[OPEN: phone]`, `[OPEN: WhatsApp number]`, `[OPEN: email]`, `[OPEN: story]`), with no invented value
**And** a Call link (`tel:`), a WhatsApp link (`https://wa.me/<digits>`, the `button-whatsapp` style) and an email link (`mailto:`) are rendered as links only when their value is a valid number or address, and while a value is still a placeholder the text is shown without a link, so no broken or fake link ships
**And** the phone and WhatsApp values are stored in E.164 form and the `wa.me` digits are derived from them by one helper, and the same constant and block are reused by Story 4.4 for the confirmation page
**And** a script `check-open-placeholders` lists the placeholders still present and exits non-zero only with `--strict` (used by Epic 6 go-live), and whether these details should instead become admin-editable settings is [OPEN] (assumed constant for v1).

**Given** `/about` and `/contact` rendered on the server
**When** a shopper opens them
**Then** `/about` shows an `<h1>` "About", the story block (`[OPEN: story]` text until supplied, with no sustainability, craft or heritage claim of any kind), the contact block with address, opening hours and the Call, WhatsApp and email links, and the newsletter form
**And** `/contact` shows an `<h1>` "Contact" with the same contact block only ([ASSUMPTION]: same block as About, separate URL)
**And** both pages have unique titles and descriptions through `PageMeta`, the About and Contact links are registered in the header and footer, the footer also shows the contact block summary, and the pages are plain, reflow to one column at 320px and 400% zoom and keep tap targets at 44px.

**Given** a new Prisma migration
**When** it is applied
**Then** `NewsletterSignup` (UUID v7 id, `email`, `emailKey`, `createdAt` `timestamptz`) exists, owned by `content`, with hand-written SQL adding a unique index on `emailKey` (trimmed, lower-cased email)
**And** no other tables are created.

**Given** `POST /api/v1/newsletter` with an email
**When** a shopper client submits it
**Then** the email is validated (valid format, at most 254 characters) by the DTO, stored once per `emailKey` with `ON CONFLICT DO NOTHING`, and the same 200 response `{ "status": "ok" }` is returned for a new address and for a duplicate, so the response never reveals whether an address was already on the list
**And** an invalid address returns 400 with the error envelope and the message "Enter an email address, for example ama@example.com."
**And** the route is `@Public()`, rate-limited per client IP through the Story 1.3 mechanism ([ASSUMPTION]: 10 requests per hour per IP) and returns 429 with the message "Too many tries. Try again later." when exceeded
**And** the shared redactor masks `email` in logs and Sentry events, and a test proves a submitted address never appears in logs (AD-18, NFR4).

**Given** the newsletter form component in Home, About and the footer (UX-DR37)
**When** a shopper uses it
**Then** it has one email field with a visible label "Email", `type="email"`, `inputmode="email"`, `autocomplete="email"`, a "Join the list" button and a short purpose line "We use your email only to send boutique news. [OPEN: privacy notice wording, Act 843]", with no phone field and no popup anywhere on the site
**And** success shows "Thanks. You are on the list." inline and in the polite region, for a new or duplicate address alike
**And** an invalid email shows the inline error linked by `aria-describedby`, returns focus to the field and keeps the typed value, and a 429 or network error shows the message inline, never toast-only
**And** the form is placed in the Home page (below the featured products), About and the footer without duplicate element ids.

**Given** `GET /api/v1/admin/newsletter`
**When** an `admin` session calls it
**Then** it returns sign-ups newest first in cursor pages (email and signed-up time only) and the total count, and `@Roles('admin')` makes staff get 403 and no session 401 (UX-DR82)
**And** `/admin/newsletter` shows the list as cards under 640px and a table from 1024px with the heading "128 sign-ups" style count, "Load more" moving focus to the first new row, and, when empty, "No sign-ups yet. People who join the list on the shop will appear here." (UX-DR63).

**Given** `GET /api/v1/admin/newsletter/export`
**When** the admin presses "Export CSV"
**Then** the server streams `text/csv; charset=utf-8` with `Content-Disposition: attachment; filename="newsletter-signups-YYYY-MM-DD.csv"`, a header row `email,signed_up_at`, ISO 8601 UTC timestamps, a UTF-8 byte-order mark for spreadsheet apps ([ASSUMPTION]: CSV, as in UX) and values that begin with `=`, `+`, `-` or `@` neutralised by a leading apostrophe so a spreadsheet never runs a formula
**And** the admin client downloads it through an authenticated request and a Blob (admin code only; the storefront lint rule against downloads is not affected), then confirms with "Downloaded 128 sign-ups." in a toast and the polite region (UX-DR45)
**And** the button is disabled with the reason "There are no sign-ups to export." when the list is empty, an `AuditLog` row `newsletter.exported` with the row count is written in the same request ([ASSUMPTION]: audited because the export holds personal data), and the route is admin-only.

**Given** the settings hub
**When** an admin opens `/admin/settings`
**Then** a "Newsletter" card linking to `/admin/newsletter` appears through the registry and staff do not see it, with the direct URL showing "You do not have access to this page."
**And** the screens pass axe at 320px and 400% zoom with keyboard-only operation.

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers the unique `emailKey` (case and spaces), the identical response for duplicates, invalid email, the 429, redaction in logs, the CSV header, BOM, encoding and formula neutralisation (a row starting with `=` is escaped), the count in the confirmation message, the audit row, staff 403 and 401, and a Playwright flow that joins from the footer on a 360px viewport and exports from the admin on a 1280px viewport with axe checks.

### Story 3.9: Share Previews and Search Indexing

As the owner,
I want shared links to preview well and pages to be indexed by Google,
So that Instagram, WhatsApp and Google traffic arrives and converts.

**Needs from earlier stories:** Story 3.1 (SSR, `PageMeta`, `no-store` rule, `API_INTERNAL_URL`), Story 3.2 and 3.3 (catalog and search routes with noindex rule for search), Story 3.4 (product API), Story 3.6 (home and hero), Story 3.7 (lookbook), Story 3.8 (About and Contact), Story 2.4 (public-read 3:4 variants). **Creates tables:** none.

**Covers:** FR6 (previews and indexability); UX-DR84; UX-DR50 (works in in-app browsers); AD-15, AD-16, NFR1 (no extra render cost).

**Acceptance Criteria:**

**Given** a typed server-only variable `SITE_URL` (the public origin, for example the production domain, [OPEN] until the hosting decision of Story 6.1)
**When** the SSR server boots
**Then** it is read through the typed config, listed by name in `.env.example`, validated as an absolute `https` URL in production (http allowed for local) and fail-fast when missing
**And** every canonical and Open Graph URL is built from `SITE_URL`, never from the request `Host` header, so a forged header cannot poison links.

**Given** `PageMeta` from Story 3.1
**When** a storefront route renders on the server
**Then** the HTML `<head>` contains a unique `<title>` and `<meta name="description">`, `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name` (`SHOP_NAME`), `og:image` (absolute), `og:image:width`, `og:image:height`, `og:image:alt`, `twitter:card` set to `summary_large_image`, and `<link rel="canonical">`
**And** these tags are present in the HTML returned with JavaScript disabled and are identical regardless of user agent, tested with `facebookexternalhit`, `WhatsApp` and `Instagram` user agents (crawlers do not run scripts)
**And** values are HTML-escaped and descriptions are plain text of at most 160 characters cut at a word boundary.

**Given** a product page
**When** it is shared
**Then** `og:type` is `product`, `og:title` is the product name, `og:description` starts with the price ("GH₵ 420. " then the start of the product description), `og:image` is the largest 3:4 variant of the primary photo (an absolute URL on the public-read variants bucket, no signed URL that could expire) with its real width and height and alt text from the name, and `product:price:amount` and `product:price:currency` (`GHS`) are included
**And** a product with no ready photo uses the default share image, and an archived or unknown product gets no share tags beyond the 404 page defaults.

**Given** the other storefront routes
**When** they render
**Then** Home uses the hero (largest variant and its alt text) or the default share image, a category page and `/shop` use the default share image with their title and a short description, a lookbook page uses its cover photo, a lookbook list, About and Contact use the default share image, and the default share image is one static brand-neutral asset in the repo ([OPEN: brand logo and image], replaced when supplied)
**And** every storefront route in Stories 3.1 to 3.8 has a unique title and description (a test crawls the registered routes and fails on a duplicate or empty one) (UX-DR84).

**Given** a product page
**When** it renders on the server
**Then** it includes one `application/ld+json` block of type `Product` with `name`, `description`, `image` (absolute variant URLs), `url` and an `offers` object of type `Offer` with `price` (a decimal string derived from the integer pesewas at presentation, for example "420.00"), `priceCurrency` `GHS` and `availability` `https://schema.org/InStock` when any size is available now, otherwise `https://schema.org/OutOfStock`, taken from the same no-store availability query as the page (at most 60 s stale)
**And** the JSON is serialised so `<`, `>` and `&` are escaped (a product name containing `</script>` cannot break out), and a sold-out product stays HTTP 200 and indexable (`robots` `index,follow`) with `OutOfStock`
**And** no response that carries availability is `Cache-Control: public`, re-asserted by a test over the product, catalog, home and lookbook routes (AD-15).

**Given** canonical and robots rules
**When** a catalog, search or error page renders
**Then** `/shop`, `/shop/:category`, `/product/:slug`, `/lookbook`, `/lookbook/:slug`, `/about`, `/contact` and `/` are `index,follow` with a self canonical built from the path alone (tracking parameters such as `utm_source`, `fbclid` and `igshid` are stripped from the canonical)
**And** a catalog or category URL with filter, sort or search parameters sets `noindex,follow` and a canonical to the unparametrised path, `/search` is `noindex,follow`, and the 404 and 503 pages are `noindex`
**And** `/admin/**` responses carry `X-Robots-Tag: noindex, nofollow` and the admin shell sets `<meta name="robots" content="noindex, nofollow">`.

**Given** `GET /sitemap.xml` on the SSR server
**When** a crawler requests it
**Then** it returns valid XML (`application/xml`) listing the absolute URLs of Home, `/shop`, the three category pages, `/about`, `/contact`, `/lookbook` and every published lookbook page, and every active product page including sold-out ones, with `lastmod` from each item's updated time, and none of `/search`, `/checkout`, `/order/*`, `/admin/*` or archived products
**And** the data comes from two public routes, `GET /api/v1/catalog/sitemap` (active product slugs and updated times) and `GET /api/v1/content/lookbook/sitemap` (published slugs and times), which carry no availability, are `@Public()` and may be cached (`Cache-Control: public, max-age=3600`), while the sitemap response itself is cached at most one hour
**And** a test confirms a newly published product appears and an archived one disappears after the cache window.

**Given** `GET /robots.txt`
**When** a crawler requests it
**Then** it allows `/` and disallows `/admin`, `/api/`, `/checkout` and `/order/` (the Epic 4 order and checkout pages must also set `noindex` through `PageMeta`), does not disallow `/search` so its `noindex` can be read, and ends with `Sitemap: <SITE_URL>/sitemap.xml`
**And** the file is served with `text/plain` and covered by a test.

**Given** the whole storefront
**When** a previewed link or indexed page is checked
**Then** a documented manual checklist (Facebook Sharing Debugger, WhatsApp and Instagram share of a product link, Google Rich Results test and Search Console sitemap submission) is added to the README and run on the first staging or production deployment of Story 6.1 ([ASSUMPTION]: not possible against localhost)
**And** SSR of the new head tags adds no extra API request (they use data the page already fetched), and the Story 3.1 initial JavaScript budget stays green.

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers product, home, lookbook and fallback share tags in no-script HTML, escaping of hostile names and descriptions in tags and JSON-LD, `InStock` and `OutOfStock` following a stock change, canonical stripping of tracking parameters, `noindex` on search, filtered, 404, 503 and admin responses, the sitemap contents and cache window, `robots.txt`, `SITE_URL` validation, and the duplicate-title crawl across all registered storefront routes.

## Epic 4: Placing an Order

Shoppers can add sizes to a cart, review and change it, check out as a guest with a mandatory validated Ghana phone number, apply a discount code and place a pay-on-delivery order. Their sizes are held for them (atomically, so two shoppers can never both get the last item), a retry or double tap can never create two orders, a size that sells out mid-checkout is explained clearly, a Cloudflare Turnstile bot check protects the checkout without ever blocking a real shopper, and a confirmation page shows the order reference and the boutique's contact details. The admin can create discount codes. Orders are created with status `new` and payment status `unpaid` (derived, never stored). Admin alerts and order handling are Epic 5 and online payment is Epic 7; nothing in this epic requires them, and the payment-choice contract is left ready for Epic 7 without showing a Paystack option. Delivers FR4, FR7, FR8 (pay on delivery), FR9, FR10, FR11, FR22, FR23 (discount codes), FR36 (reservation), FR39.

### Story 4.1: Cart Drawer

As a shopper,
I want to add a size to a cart and review, change and remove items in a drawer,
So that I stay in control of what I am about to order.

**Needs from earlier stories:** Story 3.4 (product page, size and colour selection signal, the reserved Add to cart slot and sticky bottom area), Story 3.1 (header action slot registry, nav registry, offline signal, error banner, `PageMeta`), Story 3.2 (catalog data access, `stock.getAvailability`), Story 2.4 (3:4 photo variants through `media`), Story 1.2 (overlay primitive, quantity-style inputs, buttons, banners, live regions, price pipe, reduced-motion rules). **Creates tables:** none. It adds `variantId` to each (size, colour) combination returned by `GET /api/v1/catalog/products/:slug` (a small, additive change to Story 3.4's response).

**Covers:** FR4; UX-DR17 (bottom bar on mobile cart), UX-DR18 (drawer and sheet), UX-DR22 (stepper), UX-DR31 (cart behaviour), UX-DR52 (motion), UX-DR55 (overlay focus, Esc, Back), UX-DR62 (cart announcements), UX-DR63 (empty cart), UX-DR86 (delivery fee wording); AD-15, AD-14.

**Acceptance Criteria:**

**Given** `POST /api/v1/cart/quote` with `lines` (`variantId`, `qty`), at most 20 lines ([ASSUMPTION]: limit)
**When** a shopper client calls it
**Then** it returns, for each line, the current `pricePesewas` from `catalog` (never a client-supplied price), product name, slug, category slug, size label, colour label (or null), a width-appropriate 3:4 photo URL, `lineTotalPesewas`, a `status` of `ok`, `sold_out` or `unavailable` (variant removed or product archived), and `maxQty`, plus `itemTotalPesewas` summed over `ok` lines
**And** `maxQty` is `min(available, 10)` using `stock.getAvailability` and a per-line cap of 10 ([ASSUMPTION]: cap of 10 per line), so the exact stock is never revealed above 10 and the cap is stated as a deliberate leak limit (Story 3.4 forbids exposing counts; counts are exposed here only up to the cap, [OPEN] whether the owner accepts that, the alternative is a boolean-only cap checked when ordering)
**And** the route is `@Public()`, carries `Cache-Control: no-store`, is rate-limited per client IP through the Story 1.3 mechanism ([ASSUMPTION]: 120 per 15 minutes), validates with the global DTO rules (whitelist, UUIDs, `qty` an integer from 1 to 10), and returns the AD-14 error envelope on 400 or 429
**And** this endpoint is read-only: it never reserves stock (reservation happens only in Story 4.3).

**Given** the product page from Story 3.4
**When** the shopper has not chosen an available size (and colour when the product has colours)
**Then** the reserved slot shows a `button-primary` "Add to cart" that is `aria-disabled` (label kept at 60% opacity) with the adjacent text "Choose a size." (or "Choose a size and colour."), activating it moves focus to the size selector
**And** with a valid combination chosen, activating it adds one unit of that `variantId` to the cart, the drawer opens, and the polite region says "Added Ankara dress, size M. Cart: 1 item, subtotal GH₵ 420." (UX-DR62)
**And** adding a variant already in the cart increases its quantity (up to `maxQty`) instead of adding a second line; when it is already at the maximum the drawer opens and shows "That is all we have in this size." for that line
**And** on 360px the slot is a sticky bottom bar that reserves its height as page padding and respects the device safe area, and the sold-out text state from Story 3.4 is unchanged (UX-DR17, UX-DR66).

**Given** the cart service in the Angular storefront
**When** the cart changes
**Then** state lives in one signals-based service holding only `variantId` and `qty` per line (no prices or names), persisted to `localStorage` under one versioned key, with every read and write in try/catch and an in-memory fallback so the cart works for the session when storage is unavailable (private window, blocked data, in-app browsers) (UX-DR31)
**And** a stored value that is not valid JSON or fails the line schema is discarded without an error screen, and lines are validated against the next quote so a stale or tampered line shows as unavailable rather than breaking the page
**And** the cart is not shared across tabs live, but a `storage` event refreshes it so two tabs do not silently overwrite each other ([ASSUMPTION]).

**Given** the cart icon
**When** the header renders on any storefront page
**Then** Story 3.1's header action slot shows a 44px icon button "Open cart, 2 items" (the visible count is text, not colour), registered through the header registry by this story
**And** changing the cart announces once ("Cart: 3 items, subtotal GH₵ 840.") and identical consecutive announcements are not repeated (UX-DR61, UX-DR62).

**Given** the cart drawer
**When** it opens from Add to cart or from the cart icon
**Then** it is the shared overlay primitive: a right-side drawer from 1024px and a bottom sheet under 1024px, `surface-container-lowest`, 12px radius, 40% scrim, focus moved to the drawer title "Your cart" and trapped, a close button of at least 44px at the top end, 200 ms slide that is removed under `prefers-reduced-motion` (UX-DR18, UX-DR52)
**And** opening pushes one history entry so browser Back closes it, Esc closes it, and focus returns to the opener (the cart icon or the Add to cart button), or to the nearest logical heading if the opener was removed (UX-DR55)
**And** the background is inert while it is open, and no other overlay can stack on it.

**Given** the cart has lines
**When** the drawer renders (data from the quote endpoint, with 3:4 skeletons while loading and the last good data kept on a failed refresh with the page-load error banner "We could not load this page. Check your connection and try again." and Try again)
**Then** each line shows photo, name, size, colour (when present), unit price in `label-currency`, a quantity stepper and a text "Remove" button, in the order added
**And** the stepper has separate 44px minus and plus buttons with 8px clearance in a 1px outline frame, a typed numeric entry (`inputmode="numeric"`, `pattern="[0-9]*"`, `autocomplete="off"`, minimum 1 stated in text), the accessible names "Decrease quantity, Ankara dress" and "Increase quantity, Ankara dress", and the plus button is disabled at `maxQty` with the text "That is all we have in this size." beneath (UX-DR22)
**And** minus at 1 does nothing (removal is the explicit "Remove" button), and typed values outside 1 to `maxQty` are corrected to the nearest bound with the same text
**And** "Remove" removes the line, announces "Removed Ankara dress, size M. Cart: 1 item, subtotal GH₵ 420.", and moves focus to the next line's Remove button or to the drawer title when none remains.

**Given** a line whose status is `sold_out` or `unavailable`
**When** the drawer renders it
**Then** the line is greyed with an icon and the text "Sold out. Remove it to continue." (or "No longer available. Remove it to continue."), has no stepper, is excluded from the subtotal, and does not block removing it or editing other lines
**And** a line whose price changed since it was added shows "Price is now GH₵ 450." (no scarcity or urgency wording, UX-DR86) and the subtotal uses the new price.

**Given** the footer of the drawer
**When** the cart has at least one `ok` line
**Then** it shows the subtotal "Subtotal GH₵ 840" from the quote's `itemTotalPesewas` (no money arithmetic in the client beyond display) and the exact line "Delivery fee: confirmed by phone after you order" (UX-DR86), and on mobile the action area is the docked bottom bar of at least 72px with the summary left and the primary action right (UX-DR17)
**And** the "Checkout" primary button is rendered through a registry slot that Story 4.5 fills when `/checkout` is registered; until then the drawer shows no Checkout button and no link to a route that does not exist, and a secondary "Continue shopping" button closes the drawer.

**Given** the cart is empty
**When** the drawer opens
**Then** it shows "Your cart is empty." with a "Browse the shop" button linking to `/shop` and no subtotal or checkout action (UX-DR63)
**And** the cart icon reads "Open cart, empty".

**Given** the drawer at 320px, 360px, 768px and 1280px and 400% zoom
**When** audited with axe and keyboard only
**Then** there are no violations, there is no two-direction scrolling, the sticky bar reserves its height so focused controls are not obscured (WCAG 2.4.11), tap targets are at least 44px, and every action (add, step, type, remove, close) works without a pointer
**And** the sold-out and price-changed states use icon plus text, never colour alone (UX-DR57).

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers the quote endpoint (price from the server, the cap of 10, sold-out and archived lines, no stock above the cap in the response, no reservation side effect, 429), the `localStorage` failure fallback, a corrupted stored cart, merge of a repeated add, the announcements, focus return and Back/Esc closing, and a Playwright flow at 360px that picks a size, adds to cart, steps to the maximum and sees "That is all we have in this size."

### Story 4.2: Discount Codes

As the admin,
I want to create discount codes with a type, a value and an optional expiry,
So that I can run offers, and shoppers see the discounted price in their cart and at checkout.

**Needs from earlier stories:** Story 1.3 (role guard, audit helper), Story 1.5 (admin shell), Story 2.1 (settings hub registry, toast, confirmation dialog), Story 1.2 (inputs, radio options, badges, GH₵ input, banners, price pipe), Story 1.1 (`shared/money` with `roundCedi`, error envelope), Story 4.1 (`POST /api/v1/cart/quote`, the line pricing lookup through `catalog`). **Creates tables:** `discount_codes` (DiscountCode, owned by `orders`).

**Covers:** FR23 (discount codes), FR9 (pricing function, discount rules); UX-DR85 (settings hub link), UX-DR83 (`/admin/discounts`), UX-DR82 (admin-only), UX-DR49 (cards below 640px), UX-DR12; AD-1 (DiscountCode owned by `orders`), AD-7, AD-9, AD-19.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `DiscountCode` (UUID v7 id, `code` as displayed, `codeKey` unique (trimmed, upper-cased), `type` enum `percent|fixed`, `percent` smallint nullable, `amountPesewas` integer nullable, `expiresAt` `timestamptz` nullable, `active` boolean default true, `createdByUserId`, timestamps) exists, owned by `orders`
**And** hand-written SQL adds CHECK constraints: `percent` is set only for `percent` and between 1 and 100, `amountPesewas` is set only for `fixed` and above 0, and exactly one of the two is set
**And** no other tables are created, and there is no usage counter or per-customer limit because the PRD requires none ([ASSUMPTION]: unlimited use until the owner asks otherwise).

**Given** the pure `priceOrder` function in `orders/domain/`
**When** it receives lines (`unitPricePesewas`, `qty`), an optional discount (type and value) and a delivery fee that is a number or null
**Then** it returns `itemTotalPesewas`, `discountPesewas`, `deliveryFeePesewas` (null when unknown) and `totalPesewas = itemTotal - discount + (deliveryFee ?? 0)` as integer pesewas, using only integer arithmetic (AD-4, AD-7)
**And** a percent discount is `roundCedi(itemTotal x percent / 100)` (the nearest whole cedi, half up, decided in Decided After Review), a fixed discount is `min(amountPesewas, itemTotal)`, so the discount never exceeds the item total and the total is never negative
**And** table tests cover 10% of GH₵ 85 (8.50 rounds up to GH₵ 9), 15% of GH₵ 420 (GH₵ 63), 10% of GH₵ 84 (8.40 rounds down to GH₵ 8), 100% (total equals the fee), a fixed GH₵ 50 on an item total of GH₵ 30 (capped at GH₵ 30), no discount, an unknown fee, and a known fee of GH₵ 25.

**Given** `POST /api/v1/admin/discounts` with `code`, `type`, a value and an optional `expiresOn` date
**When** an `admin` session submits valid data
**Then** the code is stored active, and the code must be 3 to 20 characters of letters, digits and hyphens ([ASSUMPTION]: charset), upper-cased for display and key, with a duplicate `codeKey` returning 409 "A code with that name already exists."
**And** a percent value must be a whole number from 1 to 100 and a fixed value a whole number of cedi of at least 1 (sent as pesewas), with field-level 400 errors otherwise
**And** an expiry is a calendar date stored as the end of that day in Ghana time (23:59:59.999, UTC+0) so the code works for the whole of the chosen day ([ASSUMPTION]), must not be in the past, and may be empty for no expiry
**And** an AuditLog row `discount.created` (code, type, value, expiry, actor) is written in the same transaction (AD-19).

**Given** `GET /api/v1/admin/discounts` and `PATCH /api/v1/admin/discounts/:id`
**When** an `admin` session calls them
**Then** the list returns every code with a derived state (`active`, `expired` when `expiresAt` has passed, `inactive`) in cursor pages newest first
**And** the PATCH can deactivate or reactivate a code and change or clear its expiry, each writing a `discount.updated` AuditLog row with before and after, while type and value cannot be edited (create a new code instead) and codes cannot be deleted because orders will reference them
**And** all three routes are declared `@Roles('admin')`, so staff get 403 and no session gets 401 (UX-DR82).

**Given** `POST /api/v1/discounts/validate` with `code` and `lines` (`variantId`, `qty`)
**When** a shopper client calls it
**Then** the item total is priced on the server from `catalog` (never client-supplied) and, for a code that exists, is active and is not expired, it returns `{ valid: true, code, discountPesewas, itemTotalPesewas, totalPesewas }` computed by `priceOrder` with an unknown fee
**And** an unknown, inactive or expired code returns the identical `{ valid: false }` with status 200, so a shopper cannot learn which codes exist or why one failed
**And** the route is `@Public()`, `Cache-Control: no-store`, rate-limited per client IP ([ASSUMPTION]: 20 attempts per 15 minutes, 429 with "Too many tries. Try again later."), and the submitted code is not written to logs in clear text (a test checks the redactor).

**Given** an expiry boundary
**When** a code is validated one millisecond before and after its `expiresAt`
**Then** it is valid before and invalid after, using the server clock only
**And** the same `isDiscountUsable(code, now)` function is used here and by order placement in Story 4.3, so the two never disagree.

**Given** the settings hub from Story 2.1
**When** an admin opens `/admin/settings`
**Then** a "Discount codes" card linking to `/admin/discounts` appears through the registry and is hidden from staff, and a direct URL for staff shows "You do not have access to this page." (UX-DR85, UX-DR82)
**And** the card carries no deposit or delivery content.

**Given** `/admin/discounts`
**When** the admin opens it
**Then** the list shows as cards under 640px and a table from 1024px (code, type and value such as "10% off" or "GH₵ 50 off", expiry, state badge with icon plus text "Active", "Expired" or "Inactive"), with a "Load more" button that moves focus to the first new row and a "Create code" primary button
**And** an empty list reads "No discount codes yet. Create your first code." and a load failure shows the page-load error banner with Try again keeping the last good data
**And** the create form (a dialog under 640px or a section above the list) has visible labels and "required" text for Code (`autocapitalize="characters"`, `spellcheck="false"`, `autocomplete="off"`), a radio group "Type" with "Percent off" and "Amount off", a Value field (whole percent with `inputmode="numeric"` or a GH₵-prefixed amount with `inputmode="decimal"`, `autocomplete="off"`), and an optional "Expires on" native date field with the helper text "Leave empty for no expiry. The code works until the end of that day."
**And** errors show inline at the field plus a summary at the top that receives focus, entered values are kept, and success shows a toast and the polite message "Discount code SAVE10 created." with focus returned to the list (UX-DR59, UX-DR19).

**Given** deactivate and reactivate actions
**When** the admin presses "Deactivate" on a code
**Then** a confirmation dialog states "Shoppers will no longer be able to use SAVE10. Orders already placed keep their discount." with "Keep code" first and initially focused (UX-DR43), and reactivation is a single action with a toast
**And** the Deactivate and Reactivate buttons have accessible names starting with their visible text and naming the code.

**Given** the admin screens at 360px and 1280px and 400% zoom
**When** audited with axe and keyboard only
**Then** there are no violations and no horizontal scroll, and every control works without a pointer
**And** an integration suite covers the CHECK constraints, duplicate codes (case and spaces), percent and fixed validation, the expiry end-of-day rule, derived states, the identical `valid: false` responses, the 429, audit rows, staff 403 and no-session 401 on every admin route, and the pure pricing table tests above.

### Story 4.3: Place Order API with Atomic Stock Reservation

As a shopper,
I want my order accepted and my sizes held for me in one step,
So that I am never oversold and never charged twice for one tap.

**Needs from earlier stories:** Story 1.1 (hand-written migration SQL, real-Postgres test harness, config, error envelope, redaction helper), Story 1.3 (phone normaliser, rate-limit mechanism, audit helper), Story 2.5 (`VariantStock`, `StockMovement`, the AD-3 lock protocol, `reserve` and `release` methods, the documented `OrderLine.stockState` contract), Story 2.3 (variants, slugs, categories), Story 4.1 (cart quote lookups through `catalog`), Story 4.2 (`priceOrder`, `DiscountCode`, `isDiscountUsable`). **Creates tables:** `customers` (Customer, owned by `customers`), `orders` (Order, owned by `orders`) and `order_lines` (OrderLine, owned by `orders`), including the `stockState` column (written only by `stock`).

**Covers:** FR7 (server side: required, validated phone), FR10, FR22 (reservation against the total across stockrooms), FR36 (stock stays reserved until confirmed or cancelled; the shortage prompt is Epic 5), FR9 (stored total fields); NFR2 (verified here by concurrency tests), NFR4 (data minimisation); AD-2, AD-3, AD-6, AD-7, AD-18, AD-19, AD-22.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `Customer` (UUID v7 id, `phone` E.164 unique, `createdAt`) exists with no name or address (data minimisation, [ASSUMPTION]: the name and address live on the order snapshot only)
**And** `Order` exists with UUID v7 id, `reference` unique, `publicToken` unique, `placementKey` UUID unique, `status` enum `new|confirmed|dispatched|delivered|failed|cancelled` default `new`, `customerId`, snapshot fields `contactName`, `contactPhone` (E.164), `addressStreet`, `addressTown`, `landmark`, `paymentChoice` enum `pay_on_delivery|online`, `discountCodeId` nullable, `discountCode` text snapshot, `discountPesewas` default 0, `deliveryFeePesewas` nullable (null means unknown; Epic 5 sets it), and `createdAt` `timestamptz`
**And** `OrderLine` exists with id, `orderId`, `variantId`, `qty`, `unitPricePesewas`, snapshots `productName`, `sizeLabel`, `colourLabel`, and `stockState` enum `none|reserved|deducted|restored` default `none` (the column documented in Story 2.5, created here)
**And** hand-written SQL adds CHECK constraints (`qty` between 1 and 10, `unitPricePesewas` and `discountPesewas` at least 0, `deliveryFeePesewas` null or at least 0), a database sequence behind `reference`, and an index on `(contactPhone)` for lookup and on `createdAt`
**And** no payment, status-history or notification tables are created (the payment status is derived by `payments` in Epic 5 and 7, so none is stored here).

**Given** the order reference
**When** an order is placed
**Then** `reference` is `OF-` followed by a number from a database sequence starting at 1001, formatted like "OF-1042" ([ASSUMPTION]: format and start value, taken from the UX examples; the PRD fixes none), distinct from the id
**And** because a sequential reference can be guessed, the reference alone never unlocks any data: the confirmation page needs the `publicToken` and lookup needs the phone number (Story 4.4)
**And** `publicToken` is 32 random bytes (base64url) from a cryptographic source, never derived from the id or reference, and never logged (the redactor masks it).

**Given** `POST /api/v1/orders` with `placementKey`, `lines` (`variantId`, `qty`), `contactName`, `contactPhone`, `addressStreet`, `addressTown`, `landmark`, `paymentChoice` and an optional `discountCode`
**When** a shopper client submits it
**Then** the global DTO validation (whitelist, forbid unknown) applies, `placementKey` must be a UUID, lines are 1 to 20 with `qty` 1 to 10 ([ASSUMPTION]: limits, matching Story 4.1) and duplicate variants are merged, and the route is `@Public()` with `Cache-Control: no-store`
**And** `contactPhone` is mandatory and normalised by the Story 1.3 normaliser to E.164, and an invalid number returns 400 with a field-level error and the message "Enter a Ghana phone number, for example 024 123 4567." (FR7, UX-DR36)
**And** name, street, town and landmark are required after trimming with plain messages ("We need your name so we can call you.", "We need your street address so the rider can find you.", "We need your town or area.", "We need a landmark so the rider can find you."), each at most 200 characters ([ASSUMPTION]: limit), and every error is returned in the AD-14 envelope with a `details` entry per field so the form can show all of them at once.

**Given** the payment choice contract
**When** `paymentChoice` is `pay_on_delivery`
**Then** the order is accepted and stored as `pay_on_delivery`
**And** `online` is a valid enum value that this epic rejects with 400 `payment_choice_unavailable` and "Online payment is not available yet.", and the enabled choices live in one `enabledPaymentChoices` constant in `orders/domain/` that `GET /api/v1/orders/payment-options` returns (this epic: `["pay_on_delivery"]`), so Epic 7 enables the option by changing that one place without a schema change
**And** nothing in this epic creates a payment link, ledger entry or Paystack call.

**Given** a valid, new request
**When** the order is placed
**Then** in one database transaction: `Customer` is found or created by phone (through the `customers` service, never a cross-module table read), each line is priced on the server from `catalog` (client prices are never accepted), a discount code (when sent) is checked with `isDiscountUsable` and priced with `priceOrder` and stored as `discountCode`, `discountCodeId` and `discountPesewas` (never recomputed later, AD-7), the order and lines are inserted with status `new`, and `stock` reserves every line
**And** the reservation is a `stock` service method that, for lines in ascending `variantId` order, takes the `VariantStock` row lock, runs the guarded `UPDATE ... WHERE sum(onHand) - reserved >= qty`, writes a `reserve` movement carrying the `orderId`, and sets `OrderLine.stockState` from `none` to `reserved` with a guarded `WHERE stockState = 'none'`, all in the same transaction (AD-3)
**And** an AuditLog row `order.placed` (order id, reference, line count, item total, discount code and amount, payment choice, actor null for a shopper) is written in the same transaction, containing no name, phone or address (AD-19, AD-18)
**And** it responds 201 with `reference`, `publicToken`, `itemTotalPesewas`, `discountPesewas`, `deliveryFeePesewas: null` and `totalPesewas` from `priceOrder` (total without delivery while the fee is unknown).

**Given** any line cannot be reserved (sold out, fewer left than requested, or the variant or product is removed or archived)
**When** the order is placed
**Then** the whole transaction rolls back (no order, no customer created by this request, no movement, `reserved` unchanged, all-or-nothing, FR10) and the response is 409 `stock_conflict` with `details` listing every failing line as `variantId`, `productName`, `sizeLabel`, `colourLabel`, `productSlug`, `categorySlug`, `problem` (`sold_out`, `not_enough` or `unavailable`) and `otherSizesAvailable` (a boolean for that product), and never a stock count
**And** a discount code that is not usable at placement time returns 422 `discount_invalid` with "This code is not valid or has expired." and nothing is reserved
**And** an unknown `variantId` returns 400 and not a 409.

**Given** placement idempotency (AD-22)
**When** a request arrives with a `placementKey` that already has an order
**Then** the existing order's `reference`, `publicToken` and totals are returned with status 200, nothing is reserved again and nothing else changes, and this check happens before any other validation that can fail on a retry (including the bot check added in Story 4.7)
**And** two concurrent requests with the same key create exactly one order (the unique constraint decides, the loser rolls back and returns the winner's order)
**And** a repeat with the same key but a different cart or contact details still returns the existing order unchanged ([ASSUMPTION]: the key identifies the attempt, as in AD-22).

**Given** checkout abuse limits
**When** requests arrive from one client
**Then** `POST /orders` is rate-limited per client IP through the Story 1.3 mechanism ([ASSUMPTION]: 10 orders per hour per IP), returns 429 with "Too many tries. Try again later." when exceeded, and idempotent repeats of an existing key do not count against the limit
**And** Story 4.7 adds the stricter fallback limit.

**Given** the release path
**When** `stock` is asked to release an order's reservation (a service method `releaseOrder(orderId)` used by Epic 5, no HTTP route)
**Then** each `reserved` line is moved to `none` with a guarded `WHERE stockState = 'reserved'`, a `release` movement is written and `reserved` decreases by the line quantity, all in the caller's transaction
**And** calling it twice (or concurrently) releases once and the second call is a no-op, so release can never apply twice (AD-3), and a line already `deducted` or `restored` is left alone.

**Given** concurrency tests against real PostgreSQL (AD-20 priority 1)
**When** they run
**Then** 20 concurrent orders for the last unit of one variant yield exactly one 201 and 19 409 responses, `reserved` equals 1 and never exceeds `sum(onHand)`, and exactly one order exists
**And** two concurrent multi-line orders that list the same two variants in opposite order both complete or fail cleanly, with no deadlock and no partial reservation (the crossed-line-order test required by Story 2.5)
**And** an order whose second line fails leaves the first line's variant with unchanged `reserved` (rollback proof), and an `adjust` that lowers the total racing a `reserve` never leaves `reserved > sum(onHand)`
**And** after every scenario `reserved` per variant equals the sum of `qty` of `OrderLine` rows with `stockState = 'reserved'` (the `stock.drift-check` invariant, AD-3), asserted by a shared test helper.

**Given** logs and error reports from this module
**When** an order is placed or fails
**Then** the shared redactor masks `contactName`, `contactPhone`, `addressStreet`, `addressTown`, `landmark`, `publicToken` and the submitted discount code, and a test proves none appears in the captured logs of a successful, failed and rejected placement (AD-18, NFR4)
**And** the retention period for these details is [OPEN] (NFR4) and is not decided here.

**Given** an integration suite
**When** it runs
**Then** it also covers phone normalisation of every accepted form (024 123 4567, 0241234567, +233241234567), an invalid phone, each required-field message, the discount stored and never recomputed after the code changes, the percent and fixed totals on stored fields, the `payment_choice_unavailable` rejection, repeat-key behaviour, the 429 and the unique `reference` sequence under concurrency.

### Story 4.4: Order Confirmation and Lookup

As a shopper,
I want a confirmation with my order reference and the boutique's contact details, and a way to check an order,
So that I know the order exists and can change or cancel it by phone.

**Needs from earlier stories:** Story 4.3 (orders, references, `publicToken`), Story 3.1 (shell, `PageMeta`, error banner, nav and footer registry, offline signal), Story 3.8 (the `contact-details` constant, block and links with `[OPEN]` placeholders), Story 1.2 (badges, banners, buttons, price pipe, live regions, overlay primitive, microcopy rules), Story 1.3 (rate-limit mechanism). **Creates tables:** none.

**Covers:** FR11, FR9 (display of item total, discount, fee wording); UX-DR86 (delivery fee wording and `[OPEN]` placeholders), UX-DR15 (status badges), UX-DR83 (`/order/:ref`), UX-DR50 (Instagram and WhatsApp browser rules), UX-DR55, UX-DR56; AD-22, AD-18.

**Acceptance Criteria:**

**Given** `GET /api/v1/orders/:reference?token=<publicToken>`
**When** a shopper client requests it with a matching reference and token
**Then** it returns the reference, status, derived `paymentStatus` (always `unpaid` until the payments module exists in Epic 7; the API shape already carries the field, the value is a constant here and is not stored), payment choice, placement time, lines (product name, size, colour, quantity, unit price, line total), `itemTotalPesewas`, `discountPesewas`, the discount code text when used, `deliveryFeePesewas` (null) and `totalPesewas`
**And** it never returns name, phone, address or landmark (AD-22), the token is compared in constant time, and a wrong or missing token and an unknown reference return the same 404 `order_not_found` with "We could not find that order." so references cannot be enumerated
**And** the route is `@Public()`, rate-limited per client IP ([ASSUMPTION]: 60 per 15 minutes) and per reference ([ASSUMPTION]: 20 per 15 minutes), returns 429 with the envelope, and carries `Cache-Control: no-store` and `Referrer-Policy: no-referrer`.

**Given** `POST /api/v1/orders/lookup` with `reference` and `phone`
**When** a shopper client submits both
**Then** the reference is matched case-insensitively and accepts "of-1042" or "OF-1042" ([ASSUMPTION]: also "1042"), the phone is normalised with the Story 1.3 normaliser and compared with the order's `contactPhone`, and a match returns only `reference`, `status` and `itemTotalPesewas` (AD-22), never the token, the name or the address
**And** an unknown reference, a phone mismatch and an invalid phone all return one identical response, 404 `order_not_found` with "We could not find an order with that reference and phone number.", with the same work done in each case so response timing does not reveal which case it was
**And** there is no lookup by key, by phone alone, or by name
**And** the route is `@Public()`, `no-store`, rate-limited per client IP ([ASSUMPTION]: 10 per 15 minutes) and per reference ([ASSUMPTION]: 5 per hour, so a known reference cannot be used to guess phone numbers), with 429 "Too many tries. Try again later."

**Given** `/order/:ref` with the token in the `t` query parameter
**When** a shopper opens it (rendered on the server with `robots` `noindex,nofollow` through `PageMeta`, a unique title "Order OF-1042 | <SHOP_NAME>")
**Then** the page heading says "Order received", focus moves to it on route change, and it shows the reference in `label-currency`-weight text, the order status badge and the payment status badge as two separate badges with icon plus text (UX-DR15: "New" neutral, "Unpaid" neutral), and the lines with photo-free rows of name, size, colour, quantity and price
**And** it shows "Items GH₵ 420", "Discount (SAVE10) minus GH₵ 42" only when a discount applies, the exact line "Delivery fee: confirmed by phone after you order" and "Total before delivery GH₵ 378" ([ASSUMPTION]: this label), all amounts displayed from the API without client maths
**And** the payment choice is stated in text as "Pay on delivery (cash or mobile money)", and the page states "We will call or WhatsApp you to confirm and tell you the delivery fee." (UX flow UJ-1)
**And** a missing or wrong token, an unknown reference and a 429 show the not-found or error states from Story 3.1 with a button to reach the lookup form, with no hint which of them occurred.

**Given** the contact block on the confirmation page
**When** the page renders
**Then** it shows the heading "To change or cancel your order, contact us" and reuses the Story 3.8 `contact-details` block: address, opening hours, a `tel:` Call link and an `https://wa.me/` WhatsApp link (`button-whatsapp`, glyph plus the word "WhatsApp"), each rendered as a link only when its value is a valid number (while still `[OPEN: phone]` or `[OPEN: WhatsApp number]` the text is shown with no link, so no broken link ships)
**And** the WhatsApp link is prefilled with a short greeting that includes the order reference ([ASSUMPTION]: wording "Hello, I have a question about order OF-1042.")
**And** no timer, countdown, scarcity or urgency wording and no exclamation marks appear (UX-DR86).

**Given** the "Check my order" lookup form
**When** a shopper opens it from the footer link "Check my order" (registered through the footer registry by this story) or from a later state that offers it
**Then** it is a form dialog on the shared overlay primitive (pushes a history entry, Esc and Back close it, focus starts on the first field and returns to the opener) with the fields "Order reference" (`autocomplete="off"`, `autocapitalize="characters"`, `spellcheck="false"`, example "OF-1042") and "Phone number" (`type="tel"`, `inputmode="tel"`, `autocomplete="tel"`), visible labels and "required" text
**And** the dialog explains in text where the reference comes from ("Your reference is on the confirmation page after you order.") and offers the Call and WhatsApp contact links under the same placeholder rule
**And** a match shows in the dialog "Order OF-1042: New. Items GH₵ 420." (status label and item total only, announced in the polite region) with no link to the confirmation page, and a miss shows the generic message inline with `role="alert"`, keeps the typed values and returns focus to the field
**And** a 429 or a network failure shows an inline message ("Too many tries. Try again later." or the page-load error text), never toast-only, and the form is disabled with the reason shown when offline.

**Given** a shopper arrives inside the Instagram or WhatsApp in-app browser
**When** the confirmation page loads
**Then** it uses no popup, `window.open`, download, clipboard permission or service-worker-only feature, and its contact actions are plain `tel:` and `https://wa.me/` links (UX-DR50)
**And** the token is not copied into logs, analytics or other URLs, and the page reads fully when the shopper reloads it or opens it later from browser history.

**Given** the pages at 320px, 360px and 1280px and 400% zoom
**When** audited with axe and keyboard only
**Then** there are no violations, no two-direction scrolling, tap targets are 44px, error and status text is never colour alone and is at least 14px
**And** an integration and end-to-end suite covers: no PII in either response, the identical 404 for unknown reference, wrong token, wrong phone and invalid phone, constant response shape, both rate limits including the per-reference one, the `Referrer-Policy` and `no-store` headers, `noindex`, the exact delivery wording, discount and no-discount totals, the placeholder-link rule, and a Playwright flow that opens a seeded confirmation URL at 360px and looks the same order up by reference plus phone.

### Story 4.5: Guest Checkout Form (Pay on Delivery)

As a shopper,
I want to check out as a guest with my name, phone number and delivery details,
So that I can order quickly without making an account.

**Needs from earlier stories:** Story 4.1 (cart service, `POST /cart/quote`, the registry slot for the Checkout button, the bottom action bar pattern), Story 4.2 (`POST /discounts/validate`, `priceOrder`), Story 4.3 (`POST /orders`, `GET /orders/payment-options`, the 409, 422 and 400 shapes), Story 4.4 (confirmation page at `/order/:ref`), Story 3.1 (shell, route registration, `PageMeta`, error banner), Story 1.2 (inputs, radio options, banners, error summary pattern, live regions, bottom bar). **Creates tables:** none.

**Covers:** FR7, FR8 (pay on delivery), FR9; UX-DR17 (bottom action bar), UX-DR23 (radio options), UX-DR34 (discount field), UX-DR35 (payment radio, pay-on-delivery part), UX-DR36 (phone field), UX-DR59 (error handling, redundant entry), UX-DR87 (form attributes), UX-DR83 (`/checkout`), UX-DR86, UX-DR12; AD-14, AD-22, AD-18.

**Acceptance Criteria:**

**Given** the storefront route registry
**When** this story is added
**Then** `/checkout` is registered in the storefront route group (client-rendered content, `noindex`, `Cache-Control: no-store`, unique title "Checkout | <SHOP_NAME>"), and the cart drawer's Checkout button from Story 4.1 now appears and navigates to it, closing the drawer
**And** no navigation or footer link to `/checkout` is registered (the entry is the cart only).

**Given** an empty cart or a cart whose lines are all unavailable
**When** a shopper opens `/checkout`
**Then** the page shows "Your cart is empty." with a "Browse the shop" button and no form
**And** with at least one available line the form renders, and lines that are `sold_out` or `unavailable` in the fresh quote are shown flagged "Sold out. Remove it to continue." and Place order is disabled with that reason in adjacent text until they are removed (the full conflict flow is Story 4.6).

**Given** the form fields
**When** the form renders
**Then** it has visible labels above every field, the word "required" on required fields and examples as placeholders only, 48px high inputs with 16px text so iOS does not zoom, and these attributes exactly as in the UX Forms table (UX-DR87): Full name (`type="text"`, `autocomplete="name"`), Phone number (`type="tel"`, `inputmode="tel"`, `autocomplete="tel"`, example "024 123 4567"), Street address (textarea or text, `autocomplete="street-address"`), Town or area (`type="text"`, `autocomplete="address-level2"`), Landmark (`type="text"`, `autocomplete="off"`, example "near the Total filling station") and the Discount code field below
**And** name, phone, street address, town or area and landmark are all required, the landmark and the phone are never optional, and no email, password or account field exists (FR7: guest checkout)
**And** the phone field accepts 0XX XXX XXXX and +233 forms, shows the entered text unchanged, and the server normalises it (Story 4.3), with the error "Enter a Ghana phone number, for example 024 123 4567." that keeps every other entered value (UX-DR36)
**And** nothing in the form is stored on a profile or sent anywhere before Place order.

**Given** the payment choice
**When** the form renders
**Then** a radio group "How will you pay?" is built from `GET /api/v1/orders/payment-options` (Story 4.3) and shows only "Pay on delivery (cash or mobile money)", preselected, as a 48px radio option with a 2px primary border, filled dot, `primary-fixed` fill and text (UX-DR23)
**And** no Paystack or online option, label or placeholder is rendered anywhere, and the component renders any option the endpoint later returns by id and label (Epic 7 only adds the option and its handling), so the contract is ready without showing it now
**And** the deposit note of UX-DR35 is not rendered in this epic (Epic 7 adds it).

**Given** the discount code field
**When** the shopper types a code and presses "Apply"
**Then** the field has `autocapitalize="characters"`, `spellcheck="false"` and `autocomplete="off"`, Enter in the field applies the code rather than submitting the order, and the code is checked with `POST /discounts/validate` over the current cart lines (UX-DR34)
**And** a valid code shows the line "Discount (SAVE10) minus GH₵ 42" and the new total from the response, a "Remove code" text button, and the polite message "Discount applied. Total before delivery GH₵ 378."
**And** `valid: false` and a 429 show the inline message "This code is not valid or has expired." (or "Too many tries. Try again later.") linked by `aria-describedby`, keep the typed code, and never use colour alone
**And** changing the cart revalidates an applied code, and a code that stops being valid is removed with the polite message "Your code is no longer valid and was removed."

**Given** the order summary
**When** the form renders (also inside the bottom action bar's expandable summary on mobile)
**Then** it lists each line (name, size, colour, quantity, line total), "Items GH₵ 420", the discount line when applied, the exact line "Delivery fee: confirmed by phone after you order" (UX-DR86) and "Total before delivery GH₵ 378", all taken from the quote and validate responses with no client money arithmetic
**And** a "Back to cart" link opens the cart drawer, and the line prices re-fetch when the page regains focus so a changed price is shown before ordering with "Price is now GH₵ 450." (the quote returns it).

**Given** the "Place order" action
**When** the form is complete and the shopper presses it (a 48px `button-primary` in the bottom action bar on mobile, with the total on the left, and a normal button after the summary on desktop, UX-DR17)
**Then** the client sends `POST /orders` with a `placementKey` UUID generated when the form first rendered and kept in `sessionStorage` (try/catch, in-memory fallback), the cart lines, the form values, the payment choice and the applied code
**And** while the request is in flight the button reads "Placing order..." with a spinner, is `aria-disabled` and cannot be activated again, and the polite region says "Placing order."
**And** on 201 (or 200 for a repeat) the cart, the stored key and the stored form draft are cleared, the polite region says "Order OF-1042 placed.", and the browser goes to `/order/OF-1042?t=<publicToken>` with focus on the confirmation heading, replacing the checkout history entry so Back does not return to a placed form.

**Given** validation errors
**When** Place order is pressed with missing or invalid fields, or the server returns 400 field errors
**Then** an error summary appears at the top of the form (a list of links to each field, receiving focus, not a live region) and each field shows its inline message and error icon with a 2px error border, linked with `aria-describedby`, with the plain-English messages from Story 4.3 ("We need a landmark so the rider can find you.")
**And** entered data is never cleared, and the same information is never asked for twice (WCAG 3.3.7, UX-DR59)
**And** the form data (not the discount result) is saved to `sessionStorage` as the shopper types ([ASSUMPTION]: kept only for the browser tab session so a trip to the product page or a reload does not lose it, cleared on a placed order, and an `[OPEN]` Act 843 note records that personal data is held on the device only) so returning from another page restores it.

**Given** an unexpected server failure other than the cases handled in Story 4.6 (for example 400 for an unknown variant, 422 `discount_invalid`, 429, 500)
**When** the response arrives
**Then** an inline `banner-alert` states a plain message ("We could not place your order. Check your details and try again.", or for 429 "Too many tries. Try again later."), the form and cart are kept, and Place order is usable again with the same `placementKey`
**And** 422 `discount_invalid` removes the code with "This code is no longer valid. We removed it. Your total changed." and the shopper can place the order again.

**Given** the page at 320px, 360px, 768px and 1280px and 400% zoom
**When** it renders
**Then** it is a single column under 1024px with the bottom action bar reserving its height as padding (`scroll-padding-bottom`, so focused fields are never hidden, WCAG 2.4.11) and respecting the safe area, a two-column layout from 1024px (form left, summary right), no two-direction scrolling, tap targets of at least 44px, and body text of 16px
**And** focus moves to the page heading "Checkout" on route change, the title is announced, and Tab order follows reading order.

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers every field's attributes against the Forms table, the phone error keeping other values, the error summary focus and links, the discount apply, invalid, removed and revalidated paths, the absence of any online or Paystack option in the DOM, successful placement clearing cart and key and landing on the confirmation page, the form draft restore, and a Playwright flow at 360px that completes a pay-on-delivery order by keyboard only with axe checks on the form, the error state and the confirmation page.

### Story 4.6: Checkout Stock Conflict, Duplicate and Offline Handling

As a shopper,
I want clear messages when a size sells out or my connection drops while I order,
So that I never double-order, never lose my form and always know what to do next.

**Needs from earlier stories:** Story 4.3 (409 `stock_conflict` details, idempotent placement), Story 4.4 (the "Check my order" lookup dialog and the confirmation page), Story 4.5 (checkout form, `placementKey` in `sessionStorage`, form draft, error banner pattern), Story 4.1 (cart service, quote), Story 3.1 (offline signal and notice, error banner), Story 1.2 (banners, live regions). **Creates tables:** none.

**Covers:** FR10 (client side of out-of-stock handling), FR22 (display of conflicts); UX-DR62 (checkout stock conflict, assertive), UX-DR65 (storefront offline at checkout), UX-DR66 (checkout part), UX-DR67 (duplicate and timeout), UX-DR59 (data kept); AD-22, AD-3.

**Acceptance Criteria:**

**Given** Place order returns 409 `stock_conflict`
**When** the response arrives
**Then** the order was not placed, the cart quantities are untouched, and an assertive `banner-alert` at the top of the form (with the page heading above and focus moved to the banner) says for each failing line "Size M of the Ankara dress just sold out." (`sold_out` or `unavailable`) or "Only some of Size M of the Ankara dress are left. Lower the quantity." (`not_enough`), and the same text is written once to the assertive live region (UX-DR62)
**And** each flagged line in the summary has a "Remove" button and, when `otherSizesAvailable` is true, a "Choose another size" link to `/product/:slug`, while when it is false the line offers "Browse similar items" linking to the product's category page (the UX copy "Browse similar shirts" names a category noun, which the Women, Men and Accessories categories do not have, so the generic text is used, [ASSUMPTION])
**And** the rest of the form (name, phone, address, town, landmark, payment choice, discount code) is kept exactly as typed, with no field cleared and nothing asked twice (UX-DR59).

**Given** flagged lines after a conflict
**When** the shopper removes one, lowers a quantity, or returns from the product page after choosing another size
**Then** the cart and quote refresh, the banner clears for lines that are fixed (announced politely, "Your cart is updated."), a flagged line that is still flagged stays so, and Place order stays disabled with the reason "Remove or change the items marked sold out." until every line is fine
**And** when the cart becomes empty the page shows "Your cart is empty." with "Browse the shop", and the form draft is kept in `sessionStorage` for the session
**And** returning from the product page restores the form from the Story 4.5 draft, the discount code is revalidated, and focus lands on the page heading.

**Given** the same shopper presses Place order again after a conflict was fixed
**When** the request is sent
**Then** it reuses the same `placementKey` (no order exists under it, so the server treats it as new) and succeeds normally
**And** if the earlier attempt had in fact created an order (a response lost on the network), the server returns that order and the shopper sees its confirmation with no second reservation (Story 4.3).

**Given** the placement request times out or the connection drops after sending
**When** no response arrives within 20 seconds ([ASSUMPTION]: timeout) or the request fails with a network error
**Then** an assertive `banner-alert` says "We may have received your order. Check before trying again." with two buttons, "Check my order" and "Try again", the form and cart are kept, and Place order shows "Placing order..." only while a request is in flight (UX-DR67)
**And** "Try again" resends with the same `placementKey` (stored in `sessionStorage` since the form first rendered), so if the first request reached the server the response is the existing order and the browser goes to its confirmation, and if it did not, the order is placed once
**And** "Check my order" opens the Story 4.4 lookup dialog, which keeps the reference-plus-phone rule (no lookup by key or phone alone), with the added helper text "No reference yet? Choose Try again. It will not place a second order." ([OPEN]: the shopper does not have a reference after a lost response, because v1 sends the customer no message at order time; "Try again" with the same key is the safe path, and a customer message is out of scope until the owner asks).

**Given** the Place order button is pressed twice quickly, or the Enter key is held, or two tabs hold the same form
**When** requests reach the server
**Then** the button is disabled during the request so the client sends one, and the server's unique `placementKey` guarantees one order and one reservation even if two requests do arrive (tested with concurrent requests)
**And** a second tab that restores the same stored key and submits after the first succeeded gets the existing order's confirmation, not a second order.

**Given** the browser is offline when the form is shown or submitted
**When** the offline signal from Story 3.1 is active
**Then** Place order is `aria-disabled` with the reason in adjacent text, "You are offline. Reconnect to place your order.", the persistent offline notice from Story 3.1 is shown, the cart and form are kept, and nothing is queued or sent silently (UX-DR65)
**And** when the connection returns, the reason text clears, the polite region says "You are back online.", and the button is usable again without a reload
**And** the Apply code, quote refresh and lookup actions show their own inline offline message instead of failing silently.

**Given** a request that reaches the server but returns 5xx
**When** the response arrives
**Then** the same "We may have received your order. Check before trying again." banner is shown (because a 5xx after the transaction commits could still have created an order), not the generic Story 4.5 message
**And** a 4xx other than the 409 handled here keeps the Story 4.5 behaviour.

**Given** the states at 320px, 360px and 1280px and 400% zoom
**When** audited with axe and keyboard only
**Then** the banners are reachable and focusable, announced once each, never colour alone (icon plus text), buttons are 44px, the flagged lines' accessible names include "sold out" and the action ("Remove Ankara dress, size M"), and there are no violations
**And** the sticky bottom bar never hides the banner or a focused control.

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers the 409 for sold-out, not-enough and unavailable lines with kept form values, the "Choose another size" versus "Browse similar items" branch, removal clearing the banner, the same key succeeding after a fixed conflict, a simulated lost response followed by "Try again" returning the existing order and a single reservation, the double-submit race, the offline disable and recovery, the 5xx banner, and a Playwright flow at 360px in which the last unit sells to another shopper during checkout and this shopper picks another size and orders successfully.

### Story 4.7: Checkout Bot Check (Turnstile)

As the owner,
I want bots blocked at checkout without ever blocking a real shopper,
So that fake orders do not tie up stock or waste the team's time.

**Needs from earlier stories:** Story 1.1 (typed config, `.env.example`, boot validation), Story 1.3 (rate-limit mechanism), Story 4.3 (`POST /orders`, idempotency before other checks, the Order table), Story 4.5 (checkout form and Place order), Story 4.6 (banner and Try again patterns, offline handling), Story 1.2 (banners, live regions), Story 3.1 (offline signal). **Creates tables:** none. It adds one column `botCheck` (enum `passed|fallback`, not null, default `passed` only for orders created before this story) to `orders` in a new migration.

**Covers:** FR39; NFR3 (checkout bot check), NFR5 (WCAG 3.3.8); UX-DR89, UX-DR53 (3.3.8), UX-DR50 (Instagram in-app browser); AD-18, AD-22.

**Acceptance Criteria:**

**Given** the typed config
**When** the API and the SSR server boot
**Then** `TURNSTILE_SECRET_KEY` (API, secret, never sent to the browser) and `TURNSTILE_SITE_KEY` (public, delivered to the storefront through the SSR server's typed config, never hard-coded) are validated, listed by name in `.env.example` and the README, and development and CI use Cloudflare's published dummy keys so no real challenge is needed locally
**And** a production boot check fails when the dummy keys or empty values are used in production ([ASSUMPTION]: same pattern as the stub adapter guard in Story 1.4), and per-environment keys are a Story 6.1 deployment item
**And** the README lists the Cloudflare origins the widget needs so Story 6.1's security headers can allow them.

**Given** a new Prisma migration
**When** it is applied
**Then** `orders.botCheck` (enum `passed|fallback`) exists, set by the server for every new order and never taken from the client
**And** no other tables are created.

**Given** the checkout form
**When** it first renders on a browser that can run scripts
**Then** the Turnstile widget script loads once from Cloudflare, the widget renders inline in the form (no popup, no `window.open`, no new tab) in a mode that needs no puzzle, no transcription and no other cognitive-function test (WCAG 3.3.8), and the widget's frame has an accessible title
**And** while the token is being obtained the polite status says "Checking that you are not a robot..." and Place order is `aria-disabled` with that reason shown, then the status clears and the button becomes usable when the token arrives (UX-DR89)
**And** the widget and its text never cover the bottom action bar or a focused control, and the script is loaded only on `/checkout` (never in the initial bundle or other pages, NFR1).

**Given** Place order is pressed with a token
**When** the client sends `POST /orders`
**Then** the token goes in the request (`botCheckToken`), and the server, after the idempotency check of Story 4.3 (an existing `placementKey` is returned before any token check, so a retry with a spent token still returns the order), verifies it with Cloudflare's siteverify endpoint using the secret, with a 3-second timeout ([ASSUMPTION]: timeout), and accepts it only when siteverify succeeds
**And** a valid token creates the order with `botCheck = passed` through the normal rate limit of Story 4.3
**And** a token is single use, so every submit attempt obtains a fresh token, and the token is never logged (the redactor masks it).

**Given** verification fails (siteverify says invalid or expired, or the client sent no token and no fallback marker)
**When** the server responds
**Then** it returns 400 `bot_check_failed`, nothing is reserved, no order is created, and the response contains no hint useful to a bot beyond the message
**And** the client shows the assertive `banner-alert` "We could not verify this. Try again." with a "Try again" button that resets the widget and gets a fresh token, the form and cart kept, and the polite region repeats "Checking that you are not a robot..." while it runs (UX-DR89).

**Given** the check cannot load or keeps failing
**When** the widget script fails to load or render within 10 seconds ([ASSUMPTION]: timeout), the widget reports an error, or the server answered `bot_check_failed` 3 times in a row for this form ([ASSUMPTION]: threshold)
**Then** the client shows the notice "We could not run the security check. You can still place your order; we will confirm it by phone." as a persistent banner, enables Place order, and sends the order with `botCheckFallback: true` and no token (never a silent block, FR39)
**And** the server accepts such an order, sets `botCheck = fallback`, and applies a stricter rate limit to fallback orders ([ASSUMPTION]: 3 per hour per client IP and 2 per hour per normalised phone, 429 with "Too many tries. Try again later." when exceeded, and idempotent repeats do not count), and it validates, reserves and prices exactly as for a normal order
**And** because every order is confirmed by phone by the boutique anyway, no extra confirmation channel is created here, and surfacing `botCheck = fallback` to the admin is for Epic 5 (this story only stores it; Epic 5 does not depend on it)
**And** the same fallback is used when Cloudflare's siteverify itself is unreachable or times out on the server (the server then treats the request as a fallback order and applies the stricter limit, still never blocking).

**Given** the Instagram and WhatsApp in-app browsers
**When** the checkout is used inside them
**Then** the widget works inline without popups, new windows, downloads or clipboard permissions, and where the in-app browser cannot run it the fallback path above completes the order (UX-DR50)
**And** a test configuration emulates an in-app user agent with scripts to Cloudflare blocked and shows the order completing through the fallback, and a real-device check in the Instagram and WhatsApp apps is recorded in the pull request ([OPEN]: needs a physical device and a live site key).

**Given** the accessibility requirements
**When** the checkout is audited with axe and keyboard only at 360px and 1280px
**Then** the widget and the banners are reachable and operable by keyboard, announced once each, never colour alone, tap targets are at least 44px, and no puzzle or transcription test appears (WCAG 3.3.8)
**And** offline handling from Story 4.6 still disables Place order with its reason, and the bot-check status text does not repeat identical announcements.

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers a valid token (using Cloudflare's always-pass dummy keys), an invalid token returning `bot_check_failed` with nothing reserved, an idempotent repeat with a spent token returning the existing order, a fallback order stored with `botCheck = fallback` and limited by the stricter rate, siteverify timeout leading to fallback, no token ever logged, and an unchanged order total and reservation behaviour for both paths
**And** a Playwright flow covers the loading status, the failed-then-retry path, the load-failure fallback notice and completing an order by keyboard only, each with axe checks.

## Epic 5: Fulfilling Orders and the Daily Review

The admin and staff are told about every new order at once (in the admin by a 15-second poll, and by WhatsApp with SMS and email copies), open it, call or WhatsApp the customer with one tap and record the delivery price the rider quoted. They confirm the order from a chosen stockroom (with a clear prompt to transfer stock when that stockroom is short), dispatch it, mark it delivered and record the cash or mobile money collected. Every status change goes through one state machine that allows only valid moves, restores or releases stock exactly once and records who, when and why. Unreachable customers are flagged and the order cancels itself after a week, failed deliveries wait for the admin's hold-or-return decision, and the admin closes each day with a Daily review of orders by status, stock levels and money collected by method (cash and mobile money in this epic; Paystack and refund lines join in Epic 7). Staff and admin roles follow the PRD and spine; the exact permission matrix is still [OPEN], so every route states its roles and the admin-only ones are enforced on the server.

**FRs covered:** FR12, FR13, FR14, FR16, FR17, FR18, FR24 (cash and mobile money), FR26, FR33, FR36 (shortage prompt)

### Story 5.1: Admin Orders Inbox

As an admin or staff member,
I want a list of orders I can filter by status,
So that I can work through what needs doing on my phone or laptop.

**Needs from earlier stories:** Story 4.3 (`Order`, `OrderLine`, `Customer`), Story 4.4 (the `paymentStatus` constant in the public order response), Story 1.3 (`@Roles`, phone normaliser), Story 1.4 (`wa.me` helper), Story 1.5 (admin shell, role-hidden navigation, access-denied page), Story 1.2 (badges, banners, buttons, live regions, skeleton and empty-state patterns), Story 2.1 (toast). **Creates tables:** none. It creates the `payments` module skeleton with a `getSummary` method that always derives `unpaid` (no ledger table exists yet); Story 5.6 replaces the body with the real ledger derivation.

**Covers:** FR16 (display of order status and payment status as separate values); UX-DR15 (status badges), UX-DR25 (admin order card and list row, stretched link), UX-DR49 (admin breakpoints), UX-DR60 (row reading string), UX-DR63 (admin empty state), UX-DR65 (admin offline banner), UX-DR83 (`/admin/orders`, `/admin/orders/:id`), UX-DR82 (hidden, not disabled); AD-14, AD-5 (derived payment status), AD-1.

**Acceptance Criteria:**

**Given** `GET /api/v1/admin/orders` with optional `status` (`new|confirmed|dispatched|delivered|failed|cancelled`) and `cursor`
**When** an `admin` or `staff` session calls it
**Then** it returns orders newest first (`createdAt` descending, `id` as tiebreaker) in cursor pages of 25 in the AD-14 format, each with `id`, `reference`, `contactName`, `contactPhone`, `addressTown`, `itemTotalPesewas`, `discountPesewas`, `deliveryFeePesewas` (null when not set), `totalPesewas` (items minus discount plus fee, computed by the one total function, and the total before delivery while the fee is null), `status`, `paymentStatus`, `createdAt`
**And** the response also carries `statusCounts` for every status so the filter chips can show counts, an unknown `status` returns 400 in the error envelope, and the route is declared `@Roles('admin','staff')` ([OPEN] matrix; PRD Roles lets staff handle orders), 401 without a session
**And** contact name and phone appear only on this authenticated route and are masked in logs by the shared redactor (AD-18).

**Given** the `payments` module skeleton
**When** `payments.getSummary(orderId, orderTotalPesewas)` and a batch variant `getSummaries(orders[])` are called
**Then** both return `unpaid` for every order in this story (net ledger sum is 0 because no ledger exists yet), so the list makes one batch call and never one call per row
**And** the public order response from Story 4.4 now takes its `paymentStatus` from `getSummary` instead of the constant (a small modification of Story 4.4, allowed because `orders` may call `payments`; `payments` never calls `orders`)
**And** no payment status is stored on `Order` (AD-5).

**Given** `GET /api/v1/admin/orders/:id`
**When** an `admin` or `staff` session reads one order
**Then** it returns the same fields as a list row plus the lines (product name, size, colour, quantity, unit price), the discount code text, payment choice, address street and landmark, and an unknown id returns 404 `order_not_found`
**And** this minimal detail response is extended by Stories 5.2 to 5.8, and `/admin/orders/:id` is registered in this story as a page showing the reference as heading, the two badges and a Back to orders link, so the links from the list work from the first day.

**Given** `/admin/orders` under 640px
**When** a user opens it
**Then** each order is a card showing the reference, customer name, area, total in `label-currency` ("GH₵ 420", or "GH₵ 378 before delivery" while the fee is unset), the order status badge and the payment status badge as two separate pills each with icon plus text (UX-DR15: new neutral, confirmed and dispatched info, delivered success, failed and cancelled danger; unpaid neutral, paid success), the time since placed ("12 minutes ago", "2 days ago") and two separate 44px buttons "Call Ama" and "WhatsApp Ama"
**And** the reference/customer name is the one real link to `/admin/orders/:id`, stretched over the whole card with a `::after` pseudo-element, and the Call and WhatsApp buttons sit above it in stacking order, so a tap on a button never opens the order and no interactive element is nested inside another (UX-DR25), proven by an axe check and a test that clicking each button leaves the route unchanged
**And** the Call button is an `<a href="tel:+233...">` and the WhatsApp button an `<a href>` built by the Story 1.4 `wa.me` helper with the greeting "Hello Ama, this is <SHOP_NAME> about your order OF-1042." ([ASSUMPTION]: wording), opened in a new tab with `rel="noopener noreferrer"` (WhatsApp glyph plus the word "WhatsApp", UX-DR10), and both accessible names start with their visible text (WCAG 2.5.3)
**And** the "first name" in the labels is the first word of `contactName`.

**Given** `/admin/orders` at 1024px and wider
**When** a user opens it
**Then** orders are a table (reference, customer, area, total, order status, payment status, placed, Call and WhatsApp actions) with a sticky header in `label-md`, rows at least 48px high, and the same stretched-link pattern on the reference cell so the row link and the action buttons are siblings (UX-DR25)
**And** the selected row is primary-fixed with the text marker "Selected" and a summary side panel shows reference, customer, item count, total, both badges and an "Open order" link, with focus staying in the list and Esc closing the panel
**And** at 768px the cards form two columns and the left rail replaces the bottom tab bar (UX-DR49).

**Given** the status filter
**When** a user chooses a chip
**Then** the chips are All, New, Confirmed, Dispatched, Delivered, Failed and Cancelled at 44px height, selected = primary fill with check icon plus the text, each showing its count, and choosing one reloads the list from the first page, writes the choice to the URL query so Back and reload keep it, and announces "12 results." through the polite live region (UX-DR62)
**And** "Load more" fetches the next page and moves focus to the first new order, announcing "25 more orders loaded." and the default filter is All with New first in the chip row
**And** staff and admin see the same chips ("Held for re-delivery" is added by Story 5.8).

**Given** the admin states
**When** the list is loading, empty, failed or offline
**Then** loading shows skeleton cards matching the final layout with one polite "Loading." then "Loaded." (UX-DR24, UX-DR62), an empty list shows "No orders yet. New orders will appear here and in WhatsApp." and an empty filter shows "No orders with this status." (UX-DR63), a load failure shows the page-load error banner with "Try again" keeping the last good data, and offline shows the admin banner "You are offline. You can read what is loaded. Changes are paused." with write actions disabled and the reason shown (UX-DR65)
**And** nothing is queued silently while offline.

**Given** the reading string
**When** a screen reader reaches an order row or card
**Then** it reads "Order OF-1042, Ama Mensah, Kumasi, GH₵ 420, New, Unpaid." (UX-DR60, the "not opened yet" clause is added by Story 5.2) and the status is never colour alone (UX-DR57).

**Given** the admin navigation
**When** a `staff` session opens the admin
**Then** Orders is visible in the bottom tab bar and left rail for both roles and a direct URL to any admin-only page still returns the access-denied page (UX-DR82)
**And** the Orders screens work at 320px, 360px and 1280px and 400% zoom with no two-direction scrolling.

**Given** an integration and component suite
**When** it runs
**Then** it covers cursor pagination across more than 25 orders with equal timestamps, each status filter and the counts, the batch payment summary call count, the stretched-link behaviour for card and row, the `tel:` and `wa.me` hrefs, staff and admin access, the 401, the 400 on a bad filter and the redaction of contact fields in logs.

### Story 5.2: New Order Alerts and Unopened Flag

As an admin or staff member,
I want to be told the moment an order arrives and be reminded of any nobody has opened,
So that no customer waits without an answer.

**Needs from earlier stories:** Story 1.4 (`NotificationsService.send`, pg-boss and the worker, the channel adapters and their fallback order, `NotificationLog`, `wa.me` helper), Story 1.7 (the `X-User-Activity` header contract and idle timer), Story 4.3 (order placement), Story 5.1 (orders inbox, `GET /admin/orders/:id`), Story 1.5 (admin shell, `/admin` home route), Story 1.2 (live regions, banners), Story 2.1 (toast). **Creates tables:** `admin_events` (AdminEvent, owned by `notifications`). **Adds columns to `orders`:** `firstOpenedAt` (nullable `timestamptz`), `firstOpenedByUserId` (nullable), `unopenedFlaggedAt` (nullable `timestamptz`).

**Covers:** FR12 (in-app alert, WhatsApp, email copy, 30-minute highlight, 24-hour flag); UX-DR16 (unopened highlight), UX-DR62 (new order and unopened announcements), UX-DR74 (new order arrival, admin home); AD-10, AD-11, AD-12.

**Acceptance Criteria:**

**Given** a new migration
**When** it is applied
**Then** `AdminEvent` (UUID v7 id, which sorts by time and serves as the polling cursor, `type` enum `order.new|order.unopened`, `orderId` nullable, `createdAt` `timestamptz`) exists, owned by `notifications`, with no name, phone, address or amount column (AD-12: events carry ids, not PII), and the three new `orders` columns exist
**And** the type enum is extended by later epics (payment, drift alerts) and other modules publish only through an `AdminEvents.publish(type, refs)` method on the `notifications` service, never by writing the table ([ASSUMPTION]: this table is the event source behind `GET /admin/events`, which the spine names but does not model)
**And** no other tables are created.

**Given** an order is placed (Story 4.3, a small modification of its post-commit step)
**When** the placement transaction has committed
**Then** `orders` publishes an `order.new` event and calls `NotificationsService.send('order.new', recipient, params)` once per alert recipient, and a failure of either never fails or delays the order response (the order is already stored and the failure is logged and sent to Sentry)
**And** alert recipients are every active `admin` and `staff` user with a phone number, plus one email address from the `ORDER_ALERT_EMAIL` environment value, validated at boot as optional, and listed in `.env.example` ([ASSUMPTION]: recipients; a screen to edit the list is not in this epic [OPEN]).

**Given** the `order.new` templates
**When** the notifications module renders them
**Then** the WhatsApp template `order_new` has the body "New order {{reference}} from {{firstName}}. {{itemCount}} items, GH₵ {{totalBeforeDelivery}} before delivery. Open it: {{link}}" ([ASSUMPTION]: wording, to be submitted for WhatsApp template approval, [OPEN] approval lead time per Story 1.4)
**And** the SMS fallback is the same text trimmed to one 160-character message (the link is dropped before the order details are cut), and the email copy has the subject "New order OF-1042" and a body with the reference, time, each line (product, size, colour, quantity, price), the discount, the payment choice, the customer name, phone, address and landmark and the same link, as the order copy FR12 asks for
**And** the link is `<ADMIN_BASE_URL>/admin/orders/<id>` from the typed config (added to `.env.example`), message bodies are never persisted (only a `NotificationLog` row per attempt with a masked recipient), WhatsApp goes first and SMS is the fallback through the Story 1.4 order, email is sent as its own copy regardless, and the stub adapter is used in local and test runs.

**Given** `GET /api/v1/admin/events?since=<cursor>`
**When** an `admin` or `staff` session polls it
**Then** it returns events after the cursor in ascending order (at most 50 per call, with `nextCursor` and `hasMore`), each as `{ id, type, orderId, createdAt }`, plus `unopenedCount` (orders not yet opened and flagged) in the response, and a call without `since` returns no events and the current head cursor so a fresh page load never replays history
**And** the route is `@Roles('admin','staff')`, `Cache-Control: no-store`, and a request without the `X-User-Activity` header does not advance the session's `lastSeenAt`, proven by a test that polls past the idle limit and still gets 401 `session_expired` (AD-12, AD-13).

**Given** the admin client
**When** any admin page is open
**Then** it polls `GET /admin/events` every 15 seconds without sending `X-User-Activity`, pauses while the tab is hidden and polls at once when it becomes visible, backs off to 60 seconds after consecutive failures and shows the Story 5.1 offline banner when polling fails, and never stacks overlapping requests
**And** each `order.new` event fetches that order's card data through `GET /api/v1/admin/orders/:id/card`, which returns the Story 5.1 list-row fields and does not mark the order opened, then shows a toast "New order OF-1042 from Ama" (at least 6 seconds, pausable) and writes "New order OF-1042 from Ama." to the polite live region, with bursts collapsed to the latest message and identical text never repeated (UX-DR19, UX-DR61, UX-DR62)
**And** the bell icon button (accessible name "Notifications, 2 not opened") shows a count of unopened orders and opens `/admin` home, and the Orders list refreshes its first page when a new order event arrives and no filter or scroll position is lost.

**Given** the unopened flag
**When** an order is placed
**Then** a pg-boss job `order.unopened-flag` is enqueued right after the commit with `startAfter` 30 minutes and a `singletonKey` of the order id (a failed enqueue is logged and does not fail the order; the 24-hour flag below is computed from `createdAt` and is the backstop)
**And** the handler is idempotent: when `firstOpenedAt` is null and `unopenedFlaggedAt` is null it sets `unopenedFlaggedAt` and publishes an `order.unopened` event; otherwise it does nothing (30 minutes is an [ASSUMPTION] from FR12).

**Given** an `admin` or `staff` session reads `GET /api/v1/admin/orders/:id` (the detail read from Story 5.1)
**When** `firstOpenedAt` is null
**Then** one guarded `UPDATE ... WHERE firstOpenedAt IS NULL` sets `firstOpenedAt` and `firstOpenedByUserId` in that request, a second read or a concurrent read changes nothing, and the list-row and card data never open an order
**And** the list rows, cards and detail include `unopened` (true when `unopenedFlaggedAt` is set and `firstOpenedAt` is null) and `minutesSincePlaced`.

**Given** an order with `unopened` true
**When** it appears in the list or on the card
**Then** it uses `highlight-unopened`: a gold wash, a 4px gold start border and the visible text "Not opened yet, 42 minutes" with the elapsed time recomputed on each refresh, on both the card and the table row, and the screen reader string becomes "Order OF-1042, Ama Mensah, Kumasi, GH₵ 420, New, Unpaid, not opened yet." (UX-DR16, UX-DR60)
**And** the highlight and its text clear as soon as anyone opens the order (after the detail page is requested and the list refreshes), and a new unopened count "2 orders not opened yet." is announced politely when it changes (UX-DR62), never colour alone (UX-DR57).

**Given** `GET /api/v1/admin/home` and the `/admin` home
**When** an `admin` or `staff` user opens it
**Then** it shows the unopened count with a link to the Orders list, a list of orders still in status `new` more than 24 hours after `createdAt` each flagged "New for over 24 hours" (the flag clears on its own when the order leaves `new`; nothing is cancelled automatically, FR12), and the latest 20 notifications (new order and unopened events with the order reference and a link) in a labelled list
**And** the 24-hour list is computed from `createdAt` at read time, not from a job, the home route is declared `@Roles('admin','staff')`, and the empty state reads "Nothing needs your attention right now."
**And** the home reads at 320px and 1280px with no two-direction scrolling.

**Given** an integration suite
**When** it runs
**Then** it covers an order placement that stores the order when the notification module fails, one alert per recipient with the right templates in the stub outbox including the SMS length rule, the cursor and `hasMore` behaviour, polling that does not extend the session, the first-read guarded update under concurrent reads, the idempotent job (flagged once, no-op after opening, no-op when run twice), the 24-hour list at a faked clock, and a Playwright flow in which a new order raises the toast, the bell count and the highlight, with an axe check.

### Story 5.3: Order Detail, Contact Buttons and Delivery Price

As an admin or staff member,
I want to see everything about an order, call or WhatsApp the customer in one tap and record the delivery price the rider gave me,
So that I can confirm the order and the customer knows the full total.

**Needs from earlier stories:** Story 5.1 (`GET /admin/orders/:id`, the detail page and badges, the contact buttons), Story 5.2 (opened-on-read), Story 4.3 (`deliveryFeePesewas` and the total function), Story 1.3 (audit helper), Story 1.2 (inputs, banners, bottom action bar patterns), Story 1.4 (`wa.me` helper). **Creates tables:** none. It adds `payments.hasLedgerEntries(orderId)` to the Story 5.1 skeleton, returning false until Story 5.6 creates the ledger.

**Covers:** FR13, FR14, FR9 (total display); UX-DR17 (admin order detail bottom bar), UX-DR38 (Call and WhatsApp buttons), UX-DR76 (delivery price entry), UX-DR87 (money input attributes), UX-DR36 (phone display); AD-7 (fee rule, this epic's part), AD-19, AD-4.

**Acceptance Criteria:**

**Given** `/admin/orders/:id`
**When** an `admin` or `staff` session opens it
**Then** it shows the reference as the page heading (focus moves to it on route change), the placed time, the order status and payment status badges, the customer name, phone (grouped as "024 123 4567") and the delivery address with street, town and landmark, the payment choice in words ("Pay on delivery (cash or mobile money)"), the lines (product, size, colour, quantity, unit price, line total), and the totals block "Items GH₵ 420", "Discount (SAVE10) minus GH₵ 42" only when a discount applies, "Delivery price" and "Total"
**And** while `deliveryFeePesewas` is null the delivery row reads "Not set yet" with the total labelled "Total before delivery", and once set the total is `items - discount + fee` from the API with no client maths (AD-4, AD-7)
**And** the page works at 320px with no two-direction scrolling and an unknown or removed id shows the not-found state.

**Given** the contact area on the detail page
**When** it renders
**Then** it shows the same two buttons as the list, "Call Ama" (`tel:`) and "WhatsApp Ama" (`https://wa.me/<digits>?text=...` through the Story 1.4 helper with the greeting naming the reference), 44px high, as separate links with no link or button nested inside another (the detail page has no stretched-link container), with accessible names that start with their visible text (UX-DR38, WCAG 2.5.3)
**And** the WhatsApp link uses the `button-whatsapp` style with the glyph plus the word "WhatsApp" and opens in a new tab with `rel="noopener noreferrer"`, and the phone number is also shown as plain text so it can be read out or copied.

**Given** a 360px viewport
**When** the detail page renders
**Then** a bottom action bar of at least 72px with a top border and the Layer-2 shadow is docked with a summary on the left (the total, or "Total before delivery" with the amount) and one primary action on the right, the page reserves the bar's height as padding and respects the device safe area, and `scroll-padding-bottom` keeps a focused field from being hidden by the bar (UX-DR17, WCAG 2.4.11)
**And** the primary action comes from one `primaryAction(order, role)` function in the detail feature that this story defines with a single rule (the "Set delivery price" action when the fee is unset or editable; Stories 5.5, 5.6 and 5.8 extend that function with their own steps) so no later story rewrites the bar
**And** from 1024px the same actions sit in a header of the right column instead of a docked bar.

**Given** `PUT /api/v1/admin/orders/:id/delivery-fee` with `deliveryFeePesewas`
**When** an `admin` or `staff` session sets the delivery price on an order with status `new`, `confirmed`, `dispatched` or `failed` and no payment entry
**Then** the value (an integer from 0 to 1,000,000 pesewas, GH₵ 0 to 10,000, [ASSUMPTION]: a sanity cap) is stored, the response returns the updated total, and an AuditLog row `order.delivery-fee-set` with before and after values (null for the first time), the actor and the time is written in the same transaction (AD-19, NFR8)
**And** the same value sent again changes nothing and writes no audit row, a non-integer, negative or over-cap value returns 400 with a field-level detail, and the route is declared `@Roles('admin','staff')` ([OPEN] matrix; PRD lets staff handle orders), 401 without a session
**And** a `delivered` or `cancelled` order returns 409 `order_closed` with "This order is closed, so the delivery price cannot be changed."

**Given** the delivery price edit rule
**When** `payments.hasLedgerEntries(orderId)` is true
**Then** the route returns 409 `delivery_fee_locked` with "A payment has been recorded for this order, so the delivery price cannot be changed here." and the price is left as it was, and the editor is not offered
**And** until Story 5.6 creates the ledger this is always false, so the price stays editable; the fuller rule (an admin-only, audited edit after a payment or link exists, with open payment links invalidated and the balance recomputed) is added in Epic 7 and is not built here (AD-7).

**Given** the "Set delivery price" dialog
**When** the user opens it from the bar
**Then** it is a form dialog (max 480px, bottom-anchored on mobile) with a labelled field "Delivery price" showing `GH₵` as a visible prefix outside the value, `inputmode="decimal"`, `autocomplete="off"`, "required" text, helper text "The price the rider quoted. Whole cedi or with pesewas." and focus on the field (UX-DR76, UX-DR87, UX-DR12)
**And** the client converts the entered cedi amount to integer pesewas (up to two decimals, no other formatting) and sends the integer only, an invalid entry shows the inline error "Enter an amount in cedi, for example 25." with a summary at the top that receives focus and keeps the typed value (UX-DR59)
**And** a save closes the dialog, updates the total on screen, shows the toast "Delivery price saved. Total GH₵ 445." and writes the same text to the polite live region, and a failure keeps the dialog open with an assertive "Could not save. Your changes are kept."
**And** once the order is confirmed the helper text adds "Ships from Kumasi." (supplied by Story 5.5, shown only when an origin stockroom exists, so the admin knows which stockroom to quote from, FR33).

**Given** access and privacy
**When** the detail page and routes are used
**Then** customer details are returned only to `admin` and `staff` sessions, never logged (AD-18), and the detail read keeps opening the order (Story 5.2)
**And** a Playwright check at 360px and 1280px, with axe and keyboard only, covers reaching the Call and WhatsApp links, setting and changing the delivery price and the 400, 409 and offline states.

**Given** an integration suite
**When** it runs
**Then** it covers first set, change, no-change and the audit rows with before and after, each validation error, the closed-order and locked-fee rejections (the lock simulated through the `payments` test double until Story 5.6), the total function with and without a fee and a discount, and staff and admin access.

### Story 5.4: Order Status Workflow and Cancel

As an admin or staff member,
I want order statuses to move only in valid ways and every change recorded,
So that stock and history can always be trusted.

**Needs from earlier stories:** Story 4.3 (`Order`, `OrderLine.stockState`, `stock.releaseOrder`), Story 5.3 (detail page and `primaryAction`), Story 1.3 (audit helper, `@Roles`), Story 2.1 (confirmation dialog pattern, toast), Story 1.2 (live regions, badges). **Creates tables:** none (the status history is the existing append-only `audit_logs`, queried by entity).

**Covers:** FR16 (statuses, separate payment status, who and when), FR36 (reserved until confirmed or cancelled), NFR8 (auditability); UX-DR43 (consequence confirmation), UX-DR46 (status stepper and badges), UX-DR72 (cancel dialog, unconfirmed order), UX-DR62 (status announcements), AD-6, AD-3, AD-19.

**Acceptance Criteria:**

**Given** the transition table
**When** `orders/domain/order-transitions.ts` is implemented as a pure module (no I/O, no clock)
**Then** it lists exactly the AD-6 pairs: new to confirmed, new to cancelled, confirmed to dispatched, confirmed to cancelled, dispatched to delivered, dispatched to failed, failed to dispatched, failed to cancelled, each with its allowed actors (`admin`, `staff` or `system`) and its stock effect (release, deduct, restore, none), and `canTransition(from, to, actor)` rejects every other pair
**And** table tests cover every pair of the six statuses (valid and invalid, each actor), proving `delivered` and `cancelled` are terminal, `failed` to `dispatched` is admin only, `failed` to `cancelled` is admin or system only, and a `dispatched` order cannot go straight to `cancelled`
**And** the table has one time-boxed row added in Story 5.6 for the dispatch Undo (noted there), and `unreachable` and `held` are not statuses (they are an order timestamp flag and a disposition, added in Stories 5.7 and 5.8).

**Given** the state service in `orders`
**When** `transition({ orderId, to, actor, reason, params })` is called by a controller or a job
**Then** in one database transaction it takes a row lock on the `Order` (`SELECT ... FOR UPDATE`), checks the table against the order's current status and the actor's role, runs the stock effect through the `stock` service, updates `status`, and writes one AuditLog row `order.status-changed` with `before` `{ status }`, `after` `{ status, reason, ... }`, the actor (a user id, or the text `system` for jobs) and the time, using the Story 1.3 helper (AD-6, AD-19)
**And** if the stock effect or the audit write fails the transaction rolls back and the order keeps its status with no audit row and no stock change
**And** an invalid pair returns 409 `invalid_transition` with "This order cannot move from Delivered to Confirmed.", and a caller whose `expectedStatus` no longer matches returns 409 `order_state_changed` with "This order was just changed by someone else. Reload to see its current status."
**And** the stock effect is registered per transition in one place, so a later story adds its effect without editing the machine, and a transition with no registered effect yet rejects with 501 `transition_not_available` (so no route can move an order before its stock logic exists).

**Given** `POST /api/v1/admin/orders/:id/cancel` with a required `reason`
**When** an `admin` or `staff` session cancels an order in status `new`
**Then** the order moves to `cancelled`, `stock.releaseOrder` runs in the same transaction (every `reserved` line moves to `none`, reserved falls, a `release` movement is written), and the audit row records the reason text (1 to 200 characters after trimming, [ASSUMPTION]: free text, because FR16 requires "who, when and why")
**And** a missing or empty reason returns 400 with the field message "Say why the order is cancelled.", and the route is declared `@Roles('admin','staff')`, 401 without a session
**And** a confirmed order cannot exist before Story 5.5, so this story's cancel handles `new` orders only and Story 5.5 adds the confirmed branch, and a call for any other status returns 409 `invalid_transition`
**And** the customer is not messaged (the PRD asks for no customer message).

**Given** two cancels, or a cancel and another transition, for the same order at the same moment
**When** they run concurrently against real PostgreSQL
**Then** exactly one wins, the other gets 409 `order_state_changed`, the reservation is released once (a second `releaseOrder` call is a no-op because each line's `stockState` guard is `WHERE stockState = 'reserved'`) and `reserved` per variant equals the sum of `qty` of lines still `reserved` after the run (the drift invariant, via the shared helper)
**And** a cancel racing a `stock.adjust` on the same variant never leaves `reserved > sum(onHand)`.

**Given** `GET /api/v1/admin/orders/:id/history`
**When** an `admin` or `staff` session reads it
**Then** it returns the order's audit rows oldest first (status changes, delivery price changes, and the later flag, hold and payment-collection entries) with `action`, a plain-language `summary` ("Order confirmed", "Delivery price set to GH₵ 25"), the reason when present, the actor's name (or "System" for jobs) and the time, and never returns the raw `before` and `after` JSON or any customer detail
**And** it is declared `@Roles('admin','staff')`, and a read of the history never modifies it.

**Given** the order detail page
**When** it shows an order
**Then** an Activity section lists the history as a labelled list ("Cancelled by Esi, 14:05, Customer asked to cancel") and a status stepper shows the path New, Confirmed, Dispatched, Delivered as an ordered list with the current step marked `aria-current="step"` and the text "Step 1 of 4: New", completed steps with a check icon plus text, and `failed` or `cancelled` shown as a separate end-state badge with icon plus text (UX-DR46, UX-DR57)
**And** the order status and payment status stay two separate badges, each with icon plus text, and a status change updates both the badges and the stepper and announces "Order OF-1042 is now Cancelled." through the polite region (UX-DR62).

**Given** the cancel dialog
**When** the user chooses "Cancel order" on a `new` order
**Then** it is a confirmation dialog (UX-DR43, UX-DR72) with the text "The reserved stock is released. Cancel this order?", a required field "Why is it being cancelled?" with visible label and "required" text, the safe button "Keep order" first in reading order and initially focused, and a destructive button "Cancel order"
**And** the dialog traps focus, closes with Esc or browser Back and returns focus to the opener, a failure shows an assertive message inline and keeps the typed reason, and a 409 shows "This order was just changed by someone else. Reload to see its current status." with a Reload button
**And** the bottom bar's primary action for `new` stays "Set delivery price" until Story 5.5 supplies Confirm, with Cancel in a secondary menu.

**Given** an integration suite
**When** it runs
**Then** it covers the transition table, the rollback on a failing stock effect, the cancel with and without a reason, the concurrency cases above, the history response and its ordering, the 401 and staff access, and a Playwright flow cancelling an order and finding the "Activity" entry with who, when and why, with an axe check.

### Story 5.5: Confirm Order with Stockroom Choice

As an admin or staff member,
I want to confirm an order from a stockroom that has the items,
So that the right stock is deducted and I know where the order ships from.

**Needs from earlier stories:** Story 5.4 (state service, transition table, cancel), Story 5.3 (detail page, `primaryAction`), Story 4.3 (`OrderLine.stockState`, reservation and release), Story 2.5 (`StockLevel`, `VariantStock`, `StockMovement`, the lock protocol, `deduct` and `restore` to be added "by the stories that first use them"), Story 2.6 (Transfer dialog component with presets and its `transferred` event), Story 2.1 (Stockroom). **Creates tables:** none. **Adds a column to `orders`:** `originStockroomId` (nullable UUID, a database foreign key to `stockrooms`; names are read through the `stock` service).

**Covers:** FR33 (origin stockroom), FR36 (shortage prompt: transfer or choose another), FR22 (deduct from the chosen stockroom, restore to it); UX-DR39 (confirm dialog), UX-DR72 (confirmed-order cancel dialog), UX-DR43, UX-DR55; AD-3, AD-6, AD-19.

**Acceptance Criteria:**

**Given** the `stock` service methods `deductOrder(orderId, stockroomId, actor)` and `restoreOrder(orderId, actor)` (no HTTP routes)
**When** `deductOrder` runs inside the caller's transaction
**Then** for the order's lines in ascending `variantId` order it takes the `VariantStock` lock, runs one guarded `UPDATE` that needs `onHand >= qty` at the chosen stockroom and reduces `onHand` and `reserved` by the line quantity together, writes one `deduct` movement (stockroom, quantity, order id, actor), and moves the line `reserved` to `deducted` with `WHERE stockState = 'reserved'` (AD-3)
**And** if any line fails its guard the whole call fails with a typed shortage listing every short line (variant, needed, on hand at that stockroom) and nothing changes, and `sum(onHand)` stays at least `reserved` throughout so the invariant holds
**And** a line not in `reserved` state (already `deducted`) makes the call a rejected no-op for the whole order, so deduction can never apply twice.

**Given** `restoreOrder`
**When** it runs inside the caller's transaction for an order
**Then** each `deducted` line returns its quantity to the stockroom named by that line's `deduct` movement (the origin), increases `onHand` there, writes one `restore` movement and moves the line to `restored` with `WHERE stockState = 'deducted'`; lines in any other state are left alone
**And** calling it twice or concurrently restores once and the second call is a no-op (it changes nothing and reports `restoredLines: 0`), `restored` is terminal, and restoring into a stockroom that was later deactivated still works (nothing is hard-deleted)
**And** only `stock` writes these rows, and `orders` never touches `StockLevel`, `VariantStock` or `OrderLine.stockState`.

**Given** `GET /api/v1/admin/orders/:id/stockroom-coverage`
**When** an `admin` or `staff` session calls it for a `new` order
**Then** it returns every active stockroom with `coversAll` (true when each line's quantity is at most that stockroom's `onHand`) and, for each short line, the product, size, colour, the quantity needed and the quantity on hand there, and it is declared `@Roles('admin','staff')`
**And** stock counts appear only on this authenticated route, never in a shopper response, and a call for an order that is not `new` returns 409 `invalid_transition`.

**Given** `POST /api/v1/admin/orders/:id/confirm` with `stockroomId`
**When** an `admin` or `staff` session confirms a `new` order and the stockroom covers every line
**Then** through the state service, in one transaction, `deductOrder` runs, `originStockroomId` is set, the status becomes `confirmed` and an AuditLog row `order.status-changed` records the stockroom id and name in `after` (who, when, and the reason `confirmed`), and the response returns the updated order
**And** an unknown or inactive stockroom returns 400, an order not in `new` returns 409 `invalid_transition`, and the route is declared `@Roles('admin','staff')` ([OPEN] matrix)
**And** an order that is flagged unreachable can still be confirmed (Story 5.7 keeps the flag and its timer for confirmed orders).

**Given** the chosen stockroom is short
**When** the confirm is submitted anyway (stock changed since the dialog loaded)
**Then** the response is 409 `stockroom_short` with the short lines, the status stays `new`, every line stays `reserved` and no movement is written, so the reservation is untouched (FR36)
**And** a concurrent stock adjustment or transfer out of that stockroom is handled by the same guard (it either completes before the confirm, which then reports the shortage, or after, never leaving a negative count).

**Given** the Confirm order dialog
**When** the user chooses "Confirm order" on a `new` order (the bottom bar's primary action for `new` from this story, with "Set delivery price" moving to the secondary actions)
**Then** it is a form dialog with a required radio group "Ship from" listing every active stockroom, each with the text "Covers every item" or "Not enough stock", the Confirm button disabled with the reason in adjacent text until one covering stockroom is chosen, nothing preselected, and focus moving to the first radio on open (UX-DR39, UX-DR23, UX-DR55)
**And** for a short stockroom the text reads "Only 1 in Kumasi, need 2. Transfer stock to Kumasi or choose another stockroom." naming each short item, with a "Transfer stock" button
**And** the Confirm button's label repeats the choice ("Confirm from Kumasi"), the safe button "Back" is first in reading order, and Esc or browser Back closes the dialog and returns focus to the opener.

**Given** the shortage prompt
**When** the user chooses "Transfer stock"
**Then** the shared Transfer dialog from Story 2.6 opens on top (one overlay deep at a time: the Confirm dialog is hidden and restored) with the variant, the short stockroom as To and, when exactly one other stockroom has enough, that stockroom as From, and the transfer is its own transaction that touches no order reservation (FR36, AD-3)
**And** on the `transferred` event the Transfer dialog closes, the Confirm dialog returns with the coverage re-fetched and focus on the stockroom radio, and the text now reads that stockroom covers every item
**And** when no stockroom can cover the order even after a transfer, the dialog says "No stockroom has enough stock for every item. Transfer stock between stockrooms or cancel the order." with a Cancel order link, and Confirm stays disabled.

**Given** a confirmed order
**When** the detail page and the list show it
**Then** both show "Ships from Kumasi" in text next to the status (the delivery price dialog helper from Story 5.3 now shows it too), the order status badge reads "Confirmed", and the audit-based Activity entry reads "Order confirmed from Kumasi by Esi, 14:05" (UX-DR39)
**And** a successful confirm announces "Order OF-1042 is now Confirmed." through the polite region and shows the toast "Order confirmed. Ships from Kumasi."

**Given** the cancel dialog for a confirmed order
**When** the user chooses "Cancel order" on a `confirmed` order
**Then** the dialog reads "The stock returns to Kumasi. Cancel this order?" with a required reason, "Keep order" first and initially focused and the destructive "Cancel order" (UX-DR72, UX-DR43)
**And** `POST /admin/orders/:id/cancel` now also handles `confirmed` orders: through the state service it calls `restoreOrder` in the same transaction, the status becomes `cancelled`, every `deducted` line becomes `restored` at the origin stockroom, and the audit row records the reason and that the stock returned to that stockroom
**And** `onHand` at the origin stockroom rises by the line quantities, available stock to shoppers rises accordingly, and a second cancel attempt returns 409 without a second restore.

**Given** concurrency and invariant tests against real PostgreSQL (AD-20 priority 1)
**When** they run
**Then** two confirms of the same order yield one success and one 409 with stock deducted once, a confirm racing a cancel yields one winner and a consistent stock state, a confirm racing a transfer out or an `adjust` of the stockroom never produces a negative `onHand` and never leaves `reserved > sum(onHand)`, two multi-line confirms listing the same variants in opposite order complete without deadlock, and a double restore (cancel twice, or cancel plus a repeated job) restores once
**And** after every scenario `reserved` per variant equals the sum of `qty` of lines still `reserved`, and the movements for each variant explain the change in `onHand` exactly (a shared test helper, the `stock.drift-check` invariant)
**And** a Playwright flow confirms an order from a short stockroom through the transfer prompt and cancels a confirmed order, with axe checks and keyboard only.

### Story 5.6: Dispatch, Delivered and Cash or MoMo Collection

As an admin or staff member,
I want to mark an order dispatched, then delivered with the money I collected,
So that the order's story and the day's money are recorded without paper.

**Needs from earlier stories:** Story 5.4 (state service and transition table), Story 5.5 (confirmed orders), Story 5.3 (`primaryAction`, `payments.hasLedgerEntries` stub), Story 5.1 (`payments.getSummary` stub), Story 1.3 (audit helper), Story 1.2 (inputs, dialogs, toast, live regions). **Creates tables:** `payment_entries` (PaymentEntry, the append-only ledger, owned by `payments`).

**Covers:** FR26 (record amount and method at delivery), FR16 (dispatched and delivered); UX-DR44 (Undo), UX-DR76 (Delivered dialog), UX-DR17 (bottom bar), UX-DR43; AD-5 (ledger base), AD-6, AD-19, AD-4.

**Acceptance Criteria:**

**Given** a new Prisma migration
**When** it is applied
**Then** `PaymentEntry` (UUID v7 id, `orderId`, `kind` enum `online_payment|deposit|manual_paid|cash_collected|momo_collected|refund`, `amountPesewas` integer greater than 0, `method` enum `cash|momo|paystack`, `providerReference` nullable, `recordedByUserId` nullable, `note` nullable, `createdAt` `timestamptz`) exists, owned by `payments`, with all six AD-5 kinds in the enum so Epic 7 adds no enum migration, and no other table is created
**And** hand-written SQL adds CHECK constraints (`amountPesewas > 0`, `cash_collected` needs `method = 'cash'`, `momo_collected` needs `method = 'momo'`) and blocks UPDATE and DELETE on `payment_entries` (append-only, a correction is a new compensating entry), proven by an integration test
**And** no uniqueness on `providerReference` is added here (Epic 7 adds it with the webhook).

**Given** `payments.getSummary(orderId, orderTotalPesewas)`
**When** the real derivation replaces the Story 5.1 skeleton
**Then** it is a pure function over ledger sums: net paid is every entry of kind `online_payment`, `deposit`, `manual_paid`, `cash_collected` or `momo_collected` minus `refund` entries, and the status is `refunded` when any `refund` entry exists, `unpaid` when net is 0, `part-paid` when 0 < net < total and `paid` when net >= total (overpayment is `paid`), as the spine defines (AD-5)
**And** table tests cover the cases (no entries, partial, exact, over, refund present), `payments.hasLedgerEntries(orderId)` now returns true when any entry exists (so the Story 5.3 delivery-price lock takes effect), and `getSummaries` stays one batch query
**And** the balance still to collect is `max(total - net, 0)` and is returned by the order detail as `balancePesewas`, with `total` taken from the order total function (before delivery while the fee is unset).

**Given** `POST /api/v1/admin/orders/:id/dispatch`
**When** an `admin` or `staff` session dispatches a `confirmed` order
**Then** through the state service the status becomes `dispatched` with no stock effect, an AuditLog row `order.status-changed` is written, and the response returns the order
**And** the state service now has a guard registry that runs before a transition, empty in this epic, where Story 7.5 registers the deposit gate (AD-8), so the guard cannot be bypassed by the UI
**And** an order not in `confirmed` returns 409 `invalid_transition`, the route is declared `@Roles('admin','staff')`, and dispatching with no delivery price set is allowed ([ASSUMPTION]: the price is normally set before dispatch but nothing in the PRD requires it) with the detail page showing the non-blocking notice "Delivery price is not set. The customer's total will be GH₵ 378 before delivery." [OPEN] whether to require it.

**Given** the dispatch Undo
**When** an `admin` or `staff` session undoes a dispatch within 30 seconds, by the same user, while the order is still `dispatched` and no later audit row exists for it
**Then** `POST /admin/orders/:id/dispatch/undo` moves the order back to `confirmed` with the reason `undo` and an audit row, with no stock effect, and anything else returns 409 `undo_not_available`
**And** this adds one time-boxed row to the transition table (`dispatched` to `confirmed`, same actor, within 30 seconds, reason `undo`); this is an amendment of AD-6's table made to satisfy UX-DR44 and is [OPEN] until the owner confirms it
**And** the UI shows a focusable "Undo (28s)" button above the bottom bar for at least 30 seconds after dispatch, its countdown pausing on focus or hover and while the tab is hidden, announced once as "Undo available for 30 seconds" (UX-DR44, UX-DR62, WCAG 2.2.1)
**And** delivered is not undoable, because recording money cannot be reversed by a status step (the ledger has no cash reversal kind, and UX-DR44 excludes steps that change money or stock); this narrows UX-DR44, which lists delivered, and is noted as [OPEN] together with the missing correction screen for a wrongly recorded amount.

**Given** `POST /api/v1/admin/orders/:id/deliver` with `collections` (an array of one or two items, each `method` `cash|momo` and `amountPesewas` a positive integer, methods distinct)
**When** an `admin` or `staff` session marks a `dispatched` order delivered
**Then** in one transaction the status becomes `delivered`, one `PaymentEntry` per collection is inserted (`cash_collected` for cash, `momo_collected` for momo) with the actor, the time and the order id, through a `payments.recordCollections(orderId, items, actor, tx)` method called by `orders`, and one AuditLog row `order.delivered` lists the status change and the amounts and methods
**And** if the balance is 0 (nothing left to collect) `collections` may be empty and the order is delivered with no entry; otherwise at least one collection is required and an empty or zero amount returns 400 with "Enter the amount you collected."
**And** two collections let the cash and the mobile money parts of one payment be recorded separately ([ASSUMPTION]: at most two entries, one per method), a duplicate method returns 400, and no route edits or deletes an entry.

**Given** the Delivered dialog
**When** the user chooses "Mark delivered" on a `dispatched` order (the bottom bar's primary action for that status)
**Then** it is a form dialog titled "Amount collected and how" with a required choice of Cash or Mobile money (radios, nothing preselected), an amount field with the `GH₵` prefix outside the value prefilled with the balance, a "+ Add the other method" control for a second row, and the helper text "Balance to collect: GH₵ 378" (UX-DR76, UX-DR23, UX-DR87)
**And** when the delivery price is not set the helper adds "Delivery price is not set, so the balance may be higher." and when an amount is above the balance a non-blocking notice says "That is more than the balance of GH₵ 378." and the confirm button states the amount ("Record GH₵ 378 cash and mark delivered") so a mistyped figure is visible before it is saved
**And** the order then shows who recorded the money and when ("Collected GH₵ 378 cash by Esi on 12 Oct, 14:30") and the payment badge changes (Paid when the balance is covered, Part-paid when not), with "Order OF-1042 is now Delivered." and "Order OF-1042 payment is now Paid." announced politely (UX-DR62).

**Given** a `delivered` order's money
**When** the order is read or the daily view is built
**Then** `GET /api/v1/admin/orders/:id` includes the collection entries (method, amount, recorded by name, time) for `admin` and `staff` on that one order, which is not a money total, and the entries are never editable
**And** a delivery price can no longer be changed because an entry now exists (Story 5.3 lock), and the same lock applies after a dispatch only once an entry exists.

**Given** concurrency
**When** two clients try to mark the same order delivered, or dispatch and cancel it, at the same moment
**Then** exactly one succeeds, the other gets 409 `order_state_changed`, and only one set of ledger entries exists (the row lock on `Order` and the status check decide)
**And** a failure inserting an entry rolls back the status change.

**Given** an integration and end-to-end suite
**When** it runs
**Then** it covers the append-only ledger, each derived payment status case, dispatch with and without a price, the Undo window (inside, outside, by another user, after another change), delivery with cash, with MoMo, split in two, over and under the balance and with a zero balance, validation errors, the race above, staff and admin access, and a Playwright flow dispatching and delivering with money recorded, with axe checks, keyboard only and at 360px.

### Story 5.7: Unreachable Orders and Auto-Cancel

As an admin or staff member,
I want to flag a customer I cannot reach and have the order cancel itself after a week,
So that stale orders do not hold stock forever.

**Needs from earlier stories:** Story 5.4 (state service, `system` actor), Story 5.5 (`restoreOrder`, confirmed orders), Story 4.3 (`releaseOrder`), Story 1.4 (pg-boss), Story 5.3 and 5.1 (detail page, cards), Story 1.3 (audit helper). **Creates tables:** none. **Adds columns to `orders`:** `unreachableAt` (nullable `timestamptz`, truncated to milliseconds before it is stored so the job token compares exactly) and `unreachableMarkedByUserId` (nullable).

**Covers:** FR17; UX-DR70 (unreachable state), UX-DR43, UX-DR57, UX-DR62; AD-11 (token-carrying timers), AD-6, AD-19.

**Acceptance Criteria:**

**Given** `POST /api/v1/admin/orders/:id/unreachable`
**When** an `admin` or `staff` session marks an order with status `new` or `confirmed`
**Then** `unreachableAt` is set to now, an AuditLog row `order.unreachable-marked` is written in the same transaction, and a pg-boss job `order.unreachable-cancel` with `{ orderId, unreachableAt }` as its payload is enqueued with `startAfter` of 7 days (it is a timestamp flag, not a status, AD-6)
**And** marking an order that is already flagged is a no-op that keeps the first timestamp (so repeated taps cannot extend the week), an order in any other status returns 409 `unreachable_not_allowed` with "Only new or confirmed orders can be marked unreachable.", and the route is declared `@Roles('admin','staff')`
**And** the job is enqueued with the caller's transaction when pg-boss allows it so the flag and the timer commit together; otherwise it is enqueued right after the commit and a failed enqueue is logged and sent to Sentry [ASSUMPTION]: decided when this is implemented, and the flag is still visible to staff.

**Given** `POST /api/v1/admin/orders/:id/reached`
**When** an `admin` or `staff` session clears the flag
**Then** `unreachableAt` becomes null, an AuditLog row `order.unreachable-cleared` is written, and the scheduled job stays in the queue but will do nothing because its token no longer matches
**And** clearing an unflagged order is a no-op, and marking the order again later sets a new `unreachableAt` and enqueues a new job, so the old job stays a no-op.

**Given** the job `order.unreachable-cancel` runs
**When** it executes at or after 7 days
**Then** in one transaction it locks the order and cancels it only if `unreachableAt` still equals the token in the payload and the status is `new` or `confirmed`, through the state service with the actor `system` and the reason `unreachable-7-days`: a `new` order releases its reservation, a `confirmed` order restores its stock to the origin stockroom (AD-6, FR17), and the audit row carries the log text "Cancelled automatically: customer unreachable for 7 days."
**And** a cleared or re-set flag, a status that is no longer `new` or `confirmed`, a missing order, or a run for an already cancelled order is a clean no-op with no audit row and no stock change, and running the same job twice cancels once (the second sees `cancelled`)
**And** the handler is idempotent and lives in `orders`, calling `stock` and `payments` only through their service interfaces.

**Given** the unreachable flag and the other transitions
**When** an order leaves `new` or `confirmed` by any transition other than this job (dispatched or cancelled by a person)
**Then** the state service clears `unreachableAt` and writes an AuditLog row, so a stale flag never shows on a dispatched or closed order (a small modification of the Story 5.4 state service)
**And** moving from `new` to `confirmed` keeps the flag and its timer, because the job covers confirmed orders (FR17).

**Given** the order detail page, card and list
**When** an order is flagged
**Then** the detail page shows a warning banner "Customer unreachable. This order will be cancelled automatically on Fri 16 Oct (7 days left) and its stock restored." with a "Reached the customer" button, the card and row show a warning badge "Unreachable, 6 days left" with icon plus text, and the days left are computed on the server and refreshed with the list, not live (UX-DR70, UX-DR57)
**And** dates use the `Africa/Accra` calendar day (UTC+0 with no daylight saving, so no conversion is needed) and the date format of the storefront
**And** an automatic cancel shows in the Activity list as "Cancelled automatically: customer unreachable for 7 days." with the actor "System".

**Given** the "Mark unreachable" action
**When** the user chooses it from the order's secondary actions
**Then** a confirmation dialog states "If you cannot reach the customer, this order will be cancelled automatically on Fri 16 Oct and its stock restored. You can clear this any time with 'Reached the customer'.", with the safe button "Keep order as is" first and initially focused and the button "Mark unreachable" (UX-DR43)
**And** a success writes "Order OF-1042 marked unreachable." to the polite region and a toast, and "Reached the customer" confirms through a toast "Marked as reached."

**Given** tests using a faked clock and the job handler called directly
**When** they run against real PostgreSQL
**Then** they cover mark then cancel at day 7 for a `new` order (reservation released once) and for a `confirmed` order (stock restored to the origin once), mark then clear then the old job (no-op), mark then clear then mark again then both jobs (only the second cancels), a flag cleared by dispatch, a repeated mark keeping the first timestamp, the job run twice, a job for an order cancelled by hand, and the invariants `reserved == sum of reserved lines` and onHand explained by movements
**And** a Playwright check covers the banner, the dialog and "Reached the customer", with axe and keyboard only.

### Story 5.8: Failed Delivery, Hold or Return to Stock

As an admin or staff member,
I want to mark a delivery failed and let the admin decide whether to hold the goods or return them to stock,
So that stock and goods stay accounted for after a failed delivery.

**Needs from earlier stories:** Story 5.4 (state service), Story 5.5 (`restoreOrder`), Story 5.6 (dispatched orders, ledger summary), Story 5.7 (pg-boss timer pattern, Activity log texts), Story 5.1 (orders list), Story 1.3 (audit helper, `@Roles`), Story 1.4 (pg-boss). **Creates tables:** none. **Adds columns to `orders`:** `failedAt` (nullable `timestamptz`), `failureReason` (nullable enum `refused_to_pay|not_available|other`), `heldAt` (nullable `timestamptz`, truncated to milliseconds).

**Covers:** FR18; UX-DR71 (failed and held states), UX-DR43, UX-DR82 (staff see no decision actions), UX-DR15, UX-DR62; AD-6, AD-11, AD-19.

**Acceptance Criteria:**

**Given** `POST /api/v1/admin/orders/:id/fail` with `failureReason` and an optional `note`
**When** an `admin` or `staff` session marks a `dispatched` order failed
**Then** through the state service the status becomes `failed` with no stock effect (the goods are with the rider), `failedAt` is set, `heldAt` stays null, and an AuditLog row `order.status-changed` records the reason (`refused_to_pay`, `not_available` for "Customer was not available", or `other`, where `other` requires a note of 1 to 200 characters) ([ASSUMPTION]: the reason list; FR18 only requires that refusal to pay can be told apart)
**And** an order not in `dispatched` returns 409 `invalid_transition`, the route is declared `@Roles('admin','staff')`, and an unknown reason returns 400
**And** a failed order with `heldAt` null is "awaiting admin decision", exposed as `awaitingDecision: true` in the API.

**Given** the order list and detail for a `failed` order with no decision
**When** an `admin` session opens it
**Then** the order status badge reads "Failed" (danger) beside a warning badge "Awaiting admin decision" and the detail page shows the button "Decide what happens to the goods" (UX-DR71, UX-DR15)
**And** a `staff` session sees the same badges and the text "Waiting for the admin to decide what happens to the goods." with no decision actions rendered (hidden, not disabled), and every decision route below returns 403 to staff (UX-DR82).

**Given** the failed-delivery decision dialog
**When** an admin chooses "Decide what happens to the goods"
**Then** it is a form dialog titled "What should happen to the goods?" with required radios "Hold for re-delivery" and "Return to stock" and the safe button "Not now" first, where "Return to stock" is preselected when the failure reason is `refused_to_pay`, otherwise "Hold for re-delivery" is preselected when `payments.getSummary` shows any payment, and otherwise nothing is preselected and the confirm button stays disabled with the reason beside it (UX-DR71, FR18)
**And** when the order has recorded money the dialog adds "This order has a payment of GH₵ 150. Returning the goods does not refund it; the admin records refunds separately." (refunds themselves arrive in Epic 7), and the dialog states the effect of each option in text ("Goods stay reserved for this order and return to stock on Fri 16 Oct if not re-delivered." or "The order is cancelled and its stock returns to Kumasi.")
**And** the dialog follows UX-DR43 and UX-DR55 (focus on the first radio, trapped focus, Esc and Back close it and return focus to the opener).

**Given** `POST /api/v1/admin/orders/:id/failed-decision` with `decision` `hold` or `return`
**When** an `admin` session chooses `hold` on a `failed` order with no `heldAt`
**Then** `heldAt` is set to now (no status change, no stock effect, because hold is a disposition and not a transition, AD-6), an AuditLog row `order.held` is written in the same transaction, and a pg-boss job `order.held-return` with `{ orderId, heldAt }` as its payload is enqueued with `startAfter` of 7 days
**And** choosing `return` runs the transition `failed` to `cancelled` through the state service with the actor admin and the reason `refused-to-pay` when `failureReason` is `refused_to_pay` and `return` otherwise, calling `restoreOrder` in the same transaction so every `deducted` line returns to the origin stockroom, one atomic transition (AD-6)
**And** the route is declared `@Roles('admin')`, 403 to staff and 401 without a session, a second `hold` on a held order is a no-op that keeps the first `heldAt`, and a decision for an order that is not `failed` returns 409 `invalid_transition`.

**Given** a held order
**When** an admin opens it or the list
**Then** an info badge "Held for re-delivery" appears beside the order status, the detail page shows the banner "Goods are held. They return to stock on Fri 16 Oct (7 days left) unless you re-deliver." with the days left computed on the server and refreshed on load, not live (UX-DR71), and the card shows the days left
**And** the Story 5.1 filter chips gain "Held for re-delivery" (orders with status `failed` and `heldAt` set), shown to admin and staff, and the Failed chip still includes held and undecided failed orders
**And** staff see the held badge, banner and days left without actions.

**Given** the admin-only held actions
**When** an admin uses "Re-deliver"
**Then** `POST /admin/orders/:id/redeliver` moves the order `failed` to `dispatched` through the state service (allowed only when `heldAt` is set, [ASSUMPTION]: re-delivery follows a hold), clears `heldAt` and `failedAt`, writes an AuditLog row and leaves the held-return job in the queue where it becomes a no-op because `heldAt` no longer matches
**And** "Return to stock now" opens a confirmation dialog ("The order is cancelled and its stock returns to Kumasi. Return the goods to stock now?", safe button "Keep holding" first and initially focused, destructive button "Return to stock") and then runs the same `return` decision, and a later failed delivery of the same order sets a fresh `failedAt`, leaves `heldAt` null and asks for a new decision
**And** both routes are `@Roles('admin')`, and the dispatch guard registry from Story 5.6 runs for re-delivery too (Epic 7 may add the deposit gate there).

**Given** the job `order.held-return` runs
**When** it executes at or after 7 days
**Then** it cancels the order only if the status is still `failed` and `heldAt` equals the token in its payload, through the state service with the actor `system` and the reason `hold-expiry`, restoring stock to the origin stockroom and logging "Returned to stock automatically: held 7 days without re-delivery."
**And** a re-delivered, re-failed, returned or already cancelled order, or a `heldAt` that changed, is a clean no-op, running it twice cancels once, and the restore is guarded by `stockState` so stock can never return twice (AD-3).

**Given** the order detail Activity list
**When** a failed, held, returned or re-delivered order is read
**Then** it lists "Marked failed by Esi, Customer refused to pay", "Goods held for re-delivery by Efua", "Re-delivery by Efua", "Returned to stock by Efua" and the automatic return text, each with actor and time
**And** status changes are announced in the polite region ("Order OF-1042 is now Failed.").

**Given** tests against real PostgreSQL with a faked clock
**When** they run
**Then** they cover fail then hold then the job at day 7 (restored once), hold then re-deliver then the old job (no-op), return now, return on refusal with the reason `refused-to-pay`, a staff attempt at every decision route (403), a second hold keeping the first timestamp, re-failure after re-delivery, the concurrency of hold versus return, and the stock invariants after every scenario
**And** a Playwright flow covers fail, hold and re-deliver with staff and admin sessions, with axe checks and keyboard only.

### Story 5.9: Daily Review

As the admin,
I want a daily view of orders, stock and money collected,
So that I can close the day and see where every cedi came from.

**Needs from earlier stories:** Story 5.1 (order list components, badges, `payments.getSummaries`), Story 5.6 (`payment_entries`, `cash_collected` and `momo_collected`), Story 2.5 and 2.6 (`stock` data and `/admin/stock`), Story 1.5 (role-hidden navigation, access-denied page), Story 1.2 (live regions, skeletons, banners). **Creates tables:** none.

**Covers:** FR24 (orders by status, stock levels, money by method, paid or unpaid; admin only for money totals [ASSUMPTION]; Paystack arrives in Epic 7); UX-DR49 (admin breakpoints, stacked cards under 640px), UX-DR62 (result and load announcements), UX-DR82 (money hidden from staff), UX-DR83 (`/admin/daily`); AD-1 (composed in `orders` through module interfaces), AD-4, AD-5.

**Acceptance Criteria:**

**Given** `GET /api/v1/admin/daily?date=YYYY-MM-DD` (default today)
**When** an `admin` or `staff` session calls it
**Then** the day is the `Africa/Accra` calendar day (UTC+0, no daylight saving, [ASSUMPTION]: the shop's day), a malformed or future date returns 400, and the response is composed inside `orders` by calling `stock` and `payments` service interfaces only, never by a raw join on tables owned by other modules (AD-1)
**And** it contains `orders` (below), `stock` (below) and, for admin sessions only, `money` (below), and the route is declared `@Roles('admin','staff')` ([OPEN] matrix) with `Cache-Control: no-store`.

**Given** the orders part of the response
**When** the day is built
**Then** it returns the count of orders placed on that day by their current status for all six statuses (a count of 0 is included) plus a count of unreachable and of failed orders awaiting a decision, and a list of that day's orders (reference, customer first name, total, order status, `paymentStatus`) newest first in cursor pages of 25 ([ASSUMPTION]: "orders by status" means orders placed that day grouped by their current status)
**And** each order shows paid or unpaid through one `payments.getSummaries` call (no call per row), both badges are separate with icon plus text, and the paid or unpaid badge is visible to staff because it is not a money total.

**Given** the stock part of the response
**When** the day is built
**Then** it returns, per active stockroom, the units on hand, the units held for open orders (`reserved`) and the number of variants with 0 available, and the overall number of variants sold out, from a `stock` service method, with a link to `/admin/stock` for the full per-variant grid (Story 2.6)
**And** it shows the current stock at read time (it is not a historic snapshot for a past date, and the page says "Stock shown is current.") and carries no per-order data.

**Given** the money part of the response for an `admin` session
**When** the day is built
**Then** `money.methods` is a list with one entry per method for this epic, `cash` and `momo`, each with `totalPesewas` (sum of `cash_collected` or `momo_collected` entries recorded that day minus any `refund` entries recorded that day by that method, refunds shown as negative lines), `entries` (order reference, amount, kind, recorded by name, time) and `count`, and a `netTotalPesewas` across methods
**And** the shape is a list so Story 7.7 adds the `paystack` line and the negative refund lines of Epic 7 without changing the contract, and refund entries are summed correctly now (a test inserts one directly through the `payments` test helper) even though no refund route exists yet
**And** every amount is an integer in pesewas and no client maths is used for the totals.

**Given** a `staff` session
**When** it calls the daily route
**Then** the response has no `money` key at all (omitted, not zeroed), no amounts collected and no entry lists, enforced on the server and proven by a test that compares keys and by a check that no money field appears anywhere in the payload (FR24, UX-DR82)
**And** the Daily review page for staff shows the orders and stock sections only, with no empty money placeholder, and the Today item stays in the navigation for both roles ([OPEN] matrix).

**Given** `/admin/daily` at 1024px and wider
**When** an admin opens it
**Then** the page is a multi-column summary (status counts, money by method, stock by stockroom) with the day's orders below, a date field "Day" (native date input, default today, labelled, max today) and a Today button, and changing the day reloads every section and announces "Loaded." politely (UX-DR49, UX-DR62)
**And** each money method shows its total in `label-currency`, an expandable list of entries (order reference as a link to the order, amount, who, time) and a "Net collected" total.

**Given** `/admin/daily` under 640px
**When** it renders
**Then** each section becomes a stacked card with labelled values ("Cash: GH₵ 1,240", "New: 3"), the page reflows to one column at 320px and at 400% zoom with no two-direction scrolling, tap targets are at least 44px, and nothing relies on colour alone (UX-DR49, UX-DR57)
**And** loading shows skeleton cards with one polite "Loading." then "Loaded.", a load failure shows the page-load error banner with "Try again" keeping the last data, offline shows the admin offline banner, and a day with nothing recorded shows "Nothing recorded for this day yet." in each empty section.

**Given** reconciliation of the numbers
**When** orders are delivered on one day with cash, with mobile money and split between both
**Then** the day's `cash` and `momo` totals equal the sum of the entries recorded in Story 5.6 for that day, the orders section counts them as `delivered`, the paid badges follow the ledger, and an entry recorded at 23:59 and one at 00:01 land on different days
**And** a Playwright flow delivers three orders (cash, MoMo, split), opens the Daily review as admin and checks the totals and entry lists, then as staff checks that money is absent, with axe checks, keyboard only and at 360px.

**Given** an integration suite
**When** it runs
**Then** it covers the status counts including zeros, the day boundaries, the 400 cases, the admin and staff payload difference, the stock summary values after a deduct and a restore, the money by method with a directly inserted refund, the single batch payment summary call, and cursor paging of the day's orders.

## Epic 6: Go-Live Readiness

The owner can launch with confidence. The shop runs on a hosting provider chosen against the spine's hard requirements and recorded as a decision, with every secret and setting supplied by the environment, migrations applied before new code serves traffic, and a refusal to start with the development notification adapter. The database can be restored, and the restore has been tried and timed against the 15-minute and 4-hour targets. Errors, logs, stock drift and uptime are watched. The storefront meets its speed budgets and both the storefront and admin pass an accessibility audit, with every finding either fixed or logged with an owner. Finally the main cash and mobile money flows are proven end to end by browser tests, and the owner has a written data-protection review against Ghana's Data Protection Act, 2012 (Act 843) with the retention period and registration status recorded as decisions or kept [OPEN]. Online payment (Paystack) belongs to Epic 7 and is not part of the Epic 6 flows. This epic adds no customer-facing features and no FRs; it verifies NFR1 to NFR8.

**FRs covered:** none new; verifies NFR1-NFR8

### Story 6.1: Production Deployment and Configuration

As the owner,
I want the shop deployed securely on a host that meets the architecture's requirements,
So that customers can reach it over HTTPS and the admin and the orders are safe.

**Needs from earlier stories:** Story 1.1 (typed config, `.env.example`, health endpoint, CI pipeline, production-boot stub check, Compose containers), Story 1.4 (channel adapters, stub adapter), Story 1.3 (cookies, CSRF header check), Story 2.4 (S3-compatible `MediaStorage`), Story 3.9 (`SITE_URL`). **Creates tables:** none (no schema changes; this story applies existing migrations in production).

**Covers:** NFR3 (HTTPS everywhere, secrets handling), NFR7 (deploy never loses data); AD-17, AD-18 (HTTPS only, secure headers), AD-13 (same-site cookies); [OPEN] hosting provider and domain.

**Acceptance Criteria:**

**Given** the hosting provider is undecided (AD-17)
**When** this story starts
**Then** a decision record `docs/decisions/hosting.md` (or the repo's equivalent decision location) is written before any deployment work, listing at least two candidate providers and scoring each pass or fail against the AD-17 hard requirements: (1) long-running Node processes for the API with the pg-boss worker and the Angular SSR server (no serverless or request-scoped hosts), (2) one same-site origin for storefront, admin and API through a reverse proxy (`/api` to NestJS, everything else to SSR) so SameSite cookies and the CSRF header check hold, (3) PostgreSQL with point-in-time recovery, (4) a region or CDN with acceptable latency from Ghana for NFR1, (5) stable outbound access to Paystack, WhatsApp and SMS; plus the S3-compatible object storage requirement of AD-16 and the monthly cost
**And** the record names the chosen provider, the region, the date, who decided and the reasons, and the chosen provider must pass all five requirements, otherwise the story is blocked and the gap is raised to the owner; no provider is assumed in this document and the choice is [OPEN] until the record exists
**And** the record states the topology: which container runs the API plus worker, which runs SSR, where the reverse proxy lives, where Postgres and object storage live.

**Given** the chosen topology
**When** the production environment is provisioned
**Then** the storefront, admin and API are served from one site on the production domain over HTTPS only, HTTP redirects to HTTPS, and the proxy routes `/api` to the NestJS API and all other paths to the Angular SSR server
**And** a smoke script `scripts/smoke-prod.sh` (or equivalent) checks, against the deployed URL, that `/` returns 200 with server-rendered HTML, `/api/v1/health` returns 200 with DB and queue reachable, `/admin/login` loads, and a login request sets an HTTP-only, `Secure`, `SameSite` session cookie that is sent on a following `/api` call (cookie scope proven on the real domain, AD-13)
**And** a state-changing `/api` request without the custom CSRF header is rejected in production.

**Given** the production responses
**When** a security headers check runs against `/` and `/api/v1/health`
**Then** `Strict-Transport-Security` (at least 6 months, [ASSUMPTION]: includeSubDomains decided with the domain), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, a `Content-Security-Policy` that allows the app's own origin, the media origin, Turnstile and Sentry and nothing else it does not need, and `X-Frame-Options` or `frame-ancestors` are present
**And** the check is a script that exits non-zero when one is missing, is run in CI against the deployed preview or production URL, and any CSP relaxation needed (for example Paystack in Epic 7) is added only by the story that needs it.

**Given** production configuration
**When** the API and SSR server boot
**Then** every required variable is supplied by the environment through the typed config service (no `process.env` outside it), including `NODE_ENV=production`, `DATABASE_URL`, the session secret, S3 endpoint, bucket and keys, `SITE_URL` (an absolute `https` URL equal to the production origin, the value the Story 3.9 [OPEN] placeholder waits for), `ADMIN_BASE_URL`, WhatsApp token and template names, SMS key, email credentials, `ORDER_ALERT_EMAIL`, Turnstile site and secret keys and the Sentry DSN, and a missing or invalid value exits with a message naming only the variable
**And** `.env.example` lists the same names with no values and a test fails when the typed config and `.env.example` disagree, and production secrets are held in the provider's secret store, never in the repo, the image or CI logs (a secret scan runs in CI)
**And** the Paystack secret and webhook keys are named in `.env.example` and a separate `PAYSTACK_*` set exists per environment (test keys outside production, live keys only in production), recorded here as the contract Epic 7 uses; no Paystack code is added in this story.

**Given** `NODE_ENV=production`
**When** the API boots with the `stub` notification adapter enabled, with no configured WhatsApp or SMS adapter, or with the in-memory outbox
**Then** it exits non-zero with "stub notification adapter is not allowed in production" and a test proves the refusal in a production-mode boot (the check from Stories 1.1 and 1.4)
**And** production must have the WhatsApp adapter enabled with SMS as fallback, and until the WhatsApp templates are approved ([OPEN] per Story 1.4) the launch checklist in 6.5 stays unticked rather than the stub being allowed.

**Given** a deploy
**When** the pipeline releases a new version
**Then** `prisma migrate deploy` runs against the production database before the new containers receive traffic, a failed migration stops the release and leaves the old version serving, and no manual schema edits are made (AD-17, AD-2)
**And** the pg-boss schema is created by the worker on first start, the worker runs in exactly one place (or uses pg-boss locking if there are several instances), and the release can be rolled back to the previous image with the steps written in `docs/runbook/deploy.md` together with the rule that a rollback never reverses a migration without a written decision
**And** the first production admin is created by the `create-admin` CLI (Story 1.3) run once on the server, with the steps recorded in the runbook and no password stored in shell history or logs.

**Given** the deployed system
**When** the deployment story is reviewed
**Then** the runbook lists the environment variables by name, the domain and DNS setup, how to read logs, how to rotate the session secret and the Paystack keys, and who has access to the provider account, and the decision record and runbook are linked from the README
**And** the production host passes the five AD-17 checks again in a recorded verification (for example outbound requests to the WhatsApp and SMS endpoints from the running container succeed).

### Story 6.2: Backups and a Tested Restore

As the owner,
I want my orders, customers, stock and payments recoverable,
So that a mistake or an outage never loses the shop's data.

**Needs from earlier stories:** Story 6.1 (production database, provider, secrets, runbook folder), Story 1.1 (Prisma migrations, pg-boss schema). **Creates tables:** none.

**Covers:** NFR7 (orders and payments never lost; daily backups); AD-21; [ASSUMPTION] RPO 15 minutes and RTO 4 hours.

**Acceptance Criteria:**

**Given** the production PostgreSQL
**When** backups are configured
**Then** point-in-time recovery is enabled and its retention window (at least 7 days, [ASSUMPTION]: confirm against the owner's wishes and the provider's plan) is written in `docs/runbook/backup-restore.md`
**And** a daily logical backup (`pg_dump` or the provider's export, including the `public` and `pgboss` schemas) is written to storage on a different host or account from the database, encrypted at rest, with a retention of at least 14 daily copies ([ASSUMPTION]: confirm), and its credentials are separate from the application's credentials
**And** the job that makes the daily backup alerts (email to the owner and a Sentry event) when it fails or when the newest backup is older than 26 hours, proven by forcing a failure.

**Given** the backup settings
**When** they are compared with the targets
**Then** the runbook states, for the chosen provider, how the point-in-time recovery granularity and log shipping interval meet an RPO of 15 minutes or less, and where they do not the gap is recorded as a risk with the owner's acceptance or a change of plan
**And** the targets are labelled [ASSUMPTION] (RPO of 15 minutes, RTO of 4 hours) until the owner confirms them, and uploaded media are covered by a bucket versioning or replication setting recorded in the same runbook ([ASSUMPTION]: product photos can be re-uploaded, but orders cannot be recreated).

**Given** a restore procedure
**When** the restore drill is carried out
**Then** a restore is performed into a separate, empty database from (a) the latest daily backup and (b) a point-in-time target a stated number of minutes in the past, never over the production database
**And** the drill follows written steps, is timed from "decision to restore" to "the restored copy passes checks", and the checks are scripted: all migrations show as applied, row counts for `orders`, `order_lines`, `customers`, `stock_levels` and `audit_log` are within the expected figure of production, the stock drift invariant query returns no mismatch (reserved equals the sum of reserved lines), the newest order is no older than the chosen recovery point, and the application boots against the restored database and answers `/api/v1/health`
**And** the order reference counter or sequence continues correctly after restore (a new test order does not reuse a reference), proven in the drill.

**Given** the drill has been run
**When** the result is recorded
**Then** `docs/runbook/restore-drill-<date>.md` records the date, who ran it, the backup used, the recovery point reached, the data-loss window measured against the RPO target, the elapsed time measured against the RTO target, each check's result, problems found and fixes made, and an explicit pass or fail against RPO <= 15 minutes and RTO <= 4 hours
**And** a failed target blocks the go-live checklist (6.5) until the procedure is fixed and the drill repeated, and the record states the next scheduled drill date ([ASSUMPTION]: every 6 months and after any hosting change).

**Given** the restore environment
**When** a drill database has been created
**Then** it contains real customer data only if the owner has agreed and it is encrypted and deleted after the drill, otherwise the drill uses a production-shaped copy with PII masked, and the temporary database is removed and its removal noted in the record
**And** the restored database is never connected to the production WhatsApp, SMS or Paystack credentials, proven by the drill environment using the stub adapter and test keys.

### Story 6.3: Observability and Drift Alerts

As the developer and owner,
I want errors, slow or failing services and stock drift surfaced quickly,
So that problems are found by us before customers report them.

**Needs from earlier stories:** Story 1.1 (JSON request logging with request id, `GET /api/v1/health`), Story 1.3 (shared redactor), Story 1.4 (pg-boss, notifications, `/health` queue field), Story 4.3 and Story 5.5 (reservation and confirmation, the shared drift invariant helper), Story 5.2 (`AdminEvents.publish`, `GET /admin/events`, home page), Story 6.1 (production environment, Sentry DSN variable). **Creates tables:** none. It extends the `AdminEvent` type enum with `stock.drift` through a migration and adds no other tables.

**Covers:** NFR7, NFR8 (operational visibility), NFR4 (PII masking in logs and Sentry); AD-21, AD-3, AD-11, AD-12, AD-18.

**Acceptance Criteria:**

**Given** the API and worker
**When** any request or job runs
**Then** each log line is one JSON object with `timestamp`, `level`, `requestId` (or `jobId`), `route` or `job`, `status`, `durationMs`, and no name, phone, address, email, discount code, `publicToken`, session id, one-time code or token, because every log call goes through the shared redactor (AD-18)
**And** the request id is returned in an `X-Request-Id` header and shown in the error envelope's `requestId`, so a customer-reported error can be traced, and a test sends a request containing PII fields in the body, query and headers and asserts none appears in the captured logs.

**Given** Sentry's free tier
**When** it is wired for the backend and the Angular app
**Then** unhandled exceptions, failed jobs after their final retry and Angular errors are reported with release (git sha), environment and request id, using DSNs from the typed config, and a missing DSN disables Sentry in local and test but is a boot error in production
**And** a Sentry `beforeSend` hook runs the same redactor over event data (request body, query, headers, cookies, breadcrumbs, user fields), drops cookies and authorization headers, sends no user email or phone, and a test proves a thrown error carrying a phone number and an address reaches `beforeSend` with those values masked
**And** the free-tier quota is respected by a sample rate for non-error events ([ASSUMPTION]: errors at 100 percent, performance tracing off), source maps are uploaded in CI for the frontend without being publicly served, and a deliberate test error from each of backend, worker and frontend appears in Sentry, recorded in the story's verification note.

**Given** `GET /api/v1/health`
**When** an external uptime monitor polls it every minute ([ASSUMPTION]: a free-tier monitor; the provider is recorded with the hosting decision)
**Then** it returns 200 with `{ db: "ok", queue: "ok" }` and 503 naming the failing part when the database or the pg-boss queue cannot be reached, with no version strings, secrets or PII in the body, and a response time under 1 second under normal load
**And** the monitor is configured to check both `/api/v1/health` and the storefront home page `/` (so an SSR failure is noticed), to alert the owner and developer by email after 2 consecutive failures, and to alert on recovery, and the monitor setup and alert recipients are recorded in `docs/runbook/monitoring.md`
**And** stopping the database in a staging or drill environment makes the monitor alert within 5 minutes, recorded as a verification note.

**Given** a new pg-boss job `stock.drift-check`, scheduled nightly at a quiet hour in the shop's time zone ([ASSUMPTION]: 02:00 Africa/Accra)
**When** it runs
**Then** for every variant and stockroom it compares `reserved` with the sum of `qty` of `OrderLine` rows whose `stockState` is `reserved` for that variant, and `onHand` with the sum of its `StockMovement` rows (the invariants asserted by the Epic 2, 4 and 5 test helper), using read-only queries that take no row locks and never change data
**And** with no mismatch it writes one log line "stock drift check ok" with the number of variants checked and does nothing else, and with one or more mismatches it publishes a `stock.drift` admin event (ids only, no PII, extending the Story 5.2 enum), sends one `NotificationsService.send('stock.drift', ...)` message per alert recipient with the count and the first variant ids ("Stock check found 2 mismatches. See the log for details."), sends a Sentry event, and shows a "Stock check found a problem" item with a link on the admin home list
**And** the job is idempotent, one run per night through a `singletonKey`, a failure of the job itself is a Sentry event, and the drift alert is never repeated for the same mismatch set more than once per day.

**Given** the drift check
**When** an integration test creates a deliberate mismatch (for example by editing `reserved` directly in the test database)
**Then** the job detects exactly that variant, publishes one event and one notification in the stub outbox and leaves the data unchanged, and a clean database yields no event, no notification and one OK log line
**And** an order placed and cancelled concurrently never produces a false alarm because the check reads inside one repeatable-read transaction.

**Given** the operational set-up
**When** the story is finished
**Then** `docs/runbook/monitoring.md` records where logs are viewed and for how long they are kept ([ASSUMPTION]: at least 14 days, confirm with the provider's limit), who receives alerts, what each alert means and the first action to take for: health 503, drift alert, repeated job failures, Sentry spike
**And** a failed `notification.send` after its last retry is visible (logged and sent to Sentry, with a masked recipient) so a missed WhatsApp alert is not silent.

### Story 6.4: Performance and Accessibility Audit

As a shopper using a phone on mobile data, including with assistive technology,
I want the pages to load quickly and work with a keyboard and a screen reader,
So that I can browse and order without barriers.

**Needs from earlier stories:** all of Epics 1 to 5 (storefront, checkout, admin), in particular Story 1.2 (accessibility foundations), Story 3.1 (initial bundle size script), Story 6.1 (deployed environment to measure). **Creates tables:** none. It may modify earlier stories' code to fix findings.

**Covers:** NFR1 (LCP under 2.5 s on 4G, CLS under 0.1, initial JS under 200 KB gzipped, [ASSUMPTION] targets), NFR5 (WCAG 2.1 AA for the storefront and admin), NFR6 (320 px to desktop); UX-DR47, UX-DR51, UX-DR53 (verification); AD-15, AD-20.

**Acceptance Criteria:**

**Given** a deployed production-like environment (the 6.1 host, or staging with the same build)
**When** Lighthouse (or an equivalent lab tool such as WebPageTest) runs with a mobile profile and 4G throttling ([ASSUMPTION]: Lighthouse "Slow 4G, 4x CPU" preset) against the home page, a category page, the catalog with filters, a product page with a photo gallery, the cart drawer open and the checkout page
**Then** each page is recorded with LCP, CLS, total blocking time, transfer size and initial gzipped JavaScript, three runs each with the median kept, and the result table is committed as `docs/audits/performance-<date>.md`
**And** the targets LCP under 2.5 s, CLS under 0.1 and the storefront initial JavaScript under 200 KB gzipped (the same measure as the Story 3.1 build script) must pass on the home, category, product and checkout pages, and the admin bundle is confirmed not to appear in the storefront initial chunks.

**Given** a page that misses a target
**When** the audit finds it
**Then** the dominant cause is identified (for example hero image size, font loading, unoptimised variants, blocking script, layout shift from late content) and fixed in the same story where the fix is small and local, with the before and after numbers recorded
**And** a finding that is not fixed is logged as an issue with the page, metric, measured value, cause, a proposed fix, an owner and a severity, in `docs/audits/performance-<date>.md`, and any unfixed miss of LCP, CLS or the JavaScript budget on home, product or checkout needs the owner's written acceptance before go-live in 6.5.

**Given** the images and fonts
**When** the audit reviews them
**Then** the LCP image of home and product pages has explicit width and height, is not lazy-loaded and has high fetch priority, below-the-fold images use lazy loading with the 3:4 aspect-ratio reserve, served variants are no wider than needed for the viewport (`srcset`), fonts are preloaded with `font-display` set and no layout shift is caused by the swap (UX-DR47, UX-DR51)
**And** the Turnstile script loads only on `/checkout` and the Sentry browser SDK does not push the initial bundle over budget.

**Given** automated accessibility checks
**When** axe-core runs (through the Playwright axe helper) against the storefront pages (home, catalog, category, search with results and with none, product with sold-out size, lookbook, about, contact, 404, cart drawer, checkout with errors, order confirmation) and the admin pages (login, verify, orders list, order detail, daily review, products list and editor, stock, stockrooms, delivery areas, discounts, homepage, lookbook, newsletter, users)
**Then** zero serious or critical violations remain, and every moderate or minor violation is fixed or logged
**And** the run covers the default state and open overlays (cart drawer, filter sheet, dialogs, toasts, error banners), at 320 px, 768 px and 1280 px widths.

**Given** the manual keyboard pass
**When** a tester uses only the keyboard on the storefront (browse, filter, product page, add to cart, checkout, confirmation) and the admin (sign in with code, open an order, confirm, dispatch, mark delivered, edit a product, adjust stock)
**Then** every control is reachable and operable, the tab order matches the visual order, focus is always visible (UX-DR53 focus ring) and never trapped except inside modal dialogs where it is contained and returns to the opener on close, Esc closes overlays, and the skip link works on every page
**And** no keyboard timing is required, the idle-timeout warning dialog is reachable and answerable by keyboard, and results are recorded per flow as pass or finding.

**Given** the manual screen-reader pass
**When** a tester uses VoiceOver with Safari on iOS and, where available, NVDA with Firefox or Chrome on Windows ([ASSUMPTION]: these two as the minimum, record the versions used)
**Then** the storefront browse-to-order flow and the admin sign-in, confirm-and-dispatch flow are completed with the screen reader alone, headings and landmarks give a usable outline, product, price and size state ("sold out", "selected") are announced, form errors and the error summary are announced and focus moves to the summary, toasts and live-region messages are announced once, and status is never conveyed by colour alone
**And** each problem found is recorded with the page, step, expected and actual announcement.

**Given** reflow and zoom requirements
**When** each key page is viewed at 320 px width and at 400 percent zoom on a 1280 px window, and with text spacing and 200 percent text size applied
**Then** content reflows without horizontal scrolling for text (data tables may scroll within their own container), nothing is clipped or overlapped, touch targets are at least 44 px (24 px minimum for WCAG 2.2 is exceeded) and the viewport meta does not block zoom (NFR6)
**And** text contrast is at least 4.5:1 for body text and 3:1 for large text and interface components, checked for the gold, danger, info and success badge colours in light and any dark surfaces, and reduced-motion settings stop non-essential animation.

**Given** the findings from performance, axe, keyboard, screen reader and reflow checks
**When** the story is finished
**Then** every finding is either fixed (with a regression check added where it is cheap, such as an axe assertion in an existing Playwright flow) or logged as an issue with severity, WCAG criterion or metric, steps, owner and target date in `docs/audits/accessibility-<date>.md`
**And** no unfixed finding of critical severity (a user cannot complete browse, checkout or the admin order flow) is allowed, any remaining serious finding needs the owner's acceptance recorded in the audit file, and the file ends with a summary of counts fixed, logged and accepted, plus the statement "WCAG 2.1 AA: conforms / conforms with listed exceptions" as appropriate
**And** the audit and the CI check that fails the build on a new serious or critical axe violation in the Playwright flows are recorded for the next releases.

### Story 6.5: End-to-End Flows and Data-Protection Review

As the owner,
I want the main order flow proven end to end and my customers' data handling reviewed,
So that I can launch knowing orders work and that I am meeting my legal duties.

**Needs from earlier stories:** all of Epics 1 to 5, in particular Story 4.5 (guest checkout, pay on delivery), Story 5.5 and Story 5.6 (confirm, dispatch, delivered, cash and mobile money), Story 6.1 (deployed environment), Story 6.2 (restore drill), Story 6.3 (monitoring), Story 6.4 (audit), Story 3.8 (`check-open-placeholders`). **Creates tables:** none. It may add a purge job (see below) only after the owner records a retention decision.

**Covers:** NFR2, NFR3, NFR4 (verification and review), NFR5 (axe in the flows), NFR8; AD-20, AD-18, AD-19. Paystack flows are out of scope and are covered in Epic 7.

**Acceptance Criteria:**

**Given** the Playwright suite against a test environment with the stub notification adapter, seeded stockrooms, delivery areas and products
**When** the flow "UJ-1 order" runs on a 360 px viewport (the cash and mobile money path only)
**Then** a shopper browses the home page, opens a category, filters by size, opens a product, picks an available size, adds to cart, edits the quantity, applies a valid discount code, checks out as a guest with a Ghana phone number and chooses Pay on delivery, and reaches the confirmation page showing the reference, the totals (items, discount, "delivery fee confirmed when we call you") and the shop's contact buttons
**And** the stub outbox shows one `order.new` alert per recipient, the stock `reserved` quantity of that variant rose by the ordered quantity, and an axe check passes at the cart, checkout and confirmation steps with no serious or critical violations (NFR5).

**Given** the order from the previous flow
**When** the flow "admin confirm to delivered" runs
**Then** an admin signs in with email, password and the code read from the stub outbox, sees the new order unopened in the inbox with the bell count, opens it (the unopened highlight clears), sets the delivery price, confirms the order from a chosen stockroom (and, in a second scenario, handles a shortage by the transfer-and-return prompt), dispatches it, marks it delivered and records the cash collected, and the order shows Delivered with the correct payment status
**And** a second order runs the same path with mobile money collected, the status history lists each step with the actor and time, the daily review shows the day's orders by status, stock and money by cash and mobile money, and an `AuditLog` row exists for each status change and the delivery price (NFR8, AD-19)
**And** an axe check passes on the admin inbox, order detail and daily review, and the staff role cannot see admin-only pages in the same run.

**Given** the supporting scenarios
**When** the end-to-end suite runs
**Then** it also covers a cancel of an unconfirmed order that releases the stock, the sold-out-at-checkout banner when the last unit is taken by another session, a repeated submit returning the same order, a login with a wrong code and an idle timeout warning, each in its own short test, with total suite runtime under 10 minutes ([ASSUMPTION])
**And** after every test the stock drift invariant helper asserts no mismatch (NFR2, AD-20), the suite runs in CI on every merge to the main branch and against the deployed environment before launch through a flag, and failed runs keep a trace, screenshot and video as artifacts.

**Given** the security checks required before launch (NFR3)
**When** the verification script and tests run against the deployed environment
**Then** the Story 6.1 header check passes, passwords are stored as argon2id hashes (a database inspection test), login rate limiting and lockout trigger as specified, state-changing `/api` calls without the CSRF header are rejected, unauthenticated requests to `/admin` APIs return 401, the Turnstile check rejects an invalid token, and no card data field exists anywhere in the schema
**And** the results are recorded in `docs/audits/go-live-checklist.md`, the Paystack webhook signature verification is noted as "verified in Epic 7" and not tested here.

**Given** NFR4's retention period is [OPEN]
**When** this story is carried out
**Then** a data inventory table lists every personal data item collected (customer name, phone, address and landmark, order history, newsletter email, admin and staff accounts with phone and email, sessions, audit log actor references, notification log masked recipients, backups, Sentry events and logs), why it is collected, where it is stored, who can see it, and how long it is kept now
**And** the owner is asked to record a retention decision for each category (a number of months or years and the reason, aware that order and payment records may need to be kept for tax or accounting duties that the owner must confirm) in `docs/decisions/data-retention.md`, and until recorded the status stays [OPEN] and appears in the go-live checklist as "retention period: [OPEN]"; no figure is invented here and no figure is assumed in code.

**Given** the owner's retention decision
**When** it is recorded
**Then** a decision on the purge is also recorded: either (a) no automatic purge for v1 with a documented manual procedure and review date, or (b) an automated purge, in which case a pg-boss job `customer.purge` is added in this story that, after the retention period, anonymises (not deletes) customer name, phone, address and landmark on closed orders (delivered, cancelled) while keeping order totals, lines and ledger entries, writes one `AuditLog` row per run with counts only, never touches open orders, and has an integration test at a faked clock proving a closed order older than the period is anonymised and a newer or open one is not
**And** backups and logs are covered in the same decision (how long they hold personal data after a purge, [OPEN] until stated), and if the decision is not made by launch, the checklist records "go-live without retention decision" as a risk the owner has accepted in writing.

**Given** Ghana's Data Protection Act, 2012 (Act 843)
**When** the review is carried out
**Then** `docs/audits/data-protection-review.md` contains a checklist covering at minimum: lawful basis and consent or notice at collection (the checkout and newsletter forms show a short privacy notice linking to a privacy page), purpose limitation and data minimisation (only fields needed for delivery), security safeguards (HTTPS, hashing, access control by role, PII-masked logs and Sentry, backups encrypted), the data subject's rights (access, correction, deletion, objection) with the in-practice route ("message us on WhatsApp or email") and a written procedure for handling a request within a stated time ([ASSUMPTION]: 30 days), data breach response steps and who is notified, processors and cross-border transfers (the hosting provider, WhatsApp, SMS, email, Sentry, Cloudflare Turnstile) with the location of each, and retention (above)
**And** each item is marked met, not met or [OPEN] with the evidence (a page, a test, a document) and an owner for each gap, and the story does not claim legal compliance; the file states it is a checklist prepared for the owner and is to be reviewed by a qualified person.

**Given** registration with Ghana's Data Protection Commission
**When** the checklist is completed
**Then** a "Registration status" line records whether the shop is registered as a data controller, the registration number and the expiry date if so, and states [OPEN] when unknown, and the owner is told that confirming whether registration is required, and completing it if so, is their task before launch
**And** no registration fact, fee or deadline is stated in the repository unless the owner supplies it.

**Given** the privacy notice
**When** the storefront is reviewed
**Then** a `/privacy` page exists with the owner's text (placeholder text [OPEN] marked by the `check-open-placeholders` mechanism of Story 3.8 until the owner supplies the content), is linked from the footer, the checkout form and the newsletter form, and is included in the sitemap and axe checks
**And** the page lists what is collected, why, who it is shared with, retention (or [OPEN]) and how to ask for access or deletion, using the contact details from Story 3.8.

**Given** the go-live checklist
**When** the owner prepares to launch
**Then** `docs/audits/go-live-checklist.md` lists, with pass, fail or [OPEN] and a link to evidence: hosting decision recorded (6.1), production secrets set and stub adapter refused (6.1), WhatsApp templates approved or SMS fallback configured ([OPEN] per Story 1.4), backup and restore drill passed against RPO and RTO (6.2), monitoring and drift alert live (6.3), performance and accessibility audits with no unaccepted critical or serious finding (6.4), end-to-end flows green (6.5), retention decision recorded, Act 843 checklist reviewed, registration status recorded, `check-open-placeholders --strict` clean (contact details, privacy text), and the first admin account created
**And** `check-open-placeholders --strict` is run as part of the checklist and its output attached, and any item still failing or [OPEN] is reported to the owner as a launch blocker or as an accepted risk with their name and date.

## Epic 7: Online Payment, Deposits and Refunds

Customers can choose to pay online with Paystack, the admin and staff can send a payment link by WhatsApp or SMS and see the order become paid on its own, new customers with a large pay-on-delivery order pay a deposit before dispatch, and the admin can cancel and refund a paid order with the 5% deduction. Every payment is verified twice (signature, then Paystack's own API), recorded exactly once in the append-only ledger from Story 5.6, and never dropped, even when it arrives late or on a cancelled order. If a confirmation is lost, a daily reconciliation job or the admin's manual mark-paid recovers it. The derived payment status, the Daily review money view and the order screens all read the same ledger. Epic 7 builds on the `payments` module that Epic 5 created (`getSummary`, `getSummaries`, `hasLedgerEntries`, `recordCollections`, the `payment_entries` table with all six kinds, the dispatch guard registry) and changes none of those stories: it replaces or extends behaviour only behind the interfaces they already call. Delivers FR8 (online option), FR15, FR19, FR34 and the Paystack and refund lines of FR24.

**FRs covered:** FR8 (online option), FR15, FR19, FR34, FR24 (Paystack and refund lines)

### Story 7.1: Paystack Provider and Webhook Processing

As the owner,
I want every Paystack payment verified and recorded exactly once,
So that an order is never marked paid by a forged, replayed or duplicated message and real money is never lost.

**Needs from earlier stories:** Story 1.1 (hand-written migration SQL, real-Postgres test harness, typed config, error envelope), Story 1.3 (audit helper, redactor, rate-limit mechanism), Story 1.4 (pg-boss, `NotificationsService`), Story 5.2 (`AdminEvents.publish`, `GET /admin/events` and the poller), Story 5.6 (`payment_entries`, the append-only trigger, `getSummary`), Story 6.1 (the `PAYSTACK_*` per-environment names and the rule that test keys are used outside production). **Creates tables:** `payment_links` (PaymentLink) and `webhook_events` (WebhookEvent), both owned by `payments`. **Alters:** `payment_entries` (new nullable columns and a unique index, below) and the `admin_events` type enum (new values).

**Covers:** FR15 (payment confirmation updates the order automatically; failed or abandoned leaves it unpaid), NFR3 (webhooks verified by signature), NFR7 (payments never lost); AD-5, AD-11, AD-17, AD-20 (priority 2 tests), AD-1, AD-18.

**Acceptance Criteria:**

**Given** the `PaymentProvider` interface in `payments/domain/`
**When** it is implemented
**Then** it has exactly `createLink({ reference, amountPesewas, customerEmail, callbackUrl, metadata })` (returns `authorizationUrl`), `verify(reference)` and `resolve(reference)` (returns the normalised transaction: status, currency, amountPesewas, reference, paidAt, payer number when Paystack supplies one), and nothing outside `payments/` imports Paystack or `fetch`es it (AD-5, boundary lint)
**And** `PaystackProvider` calls the Paystack REST API (Initialize Transaction and Verify Transaction) with `PAYSTACK_SECRET_KEY` as the bearer key, a timeout of 10 seconds and no automatic retry inside the call (the jobs retry), and amounts need no scaling because Paystack GHS uses pesewas (AD-4)
**And** a `FakePaymentProvider` for tests records calls and returns scripted results, and the typed config adds `PAYSTACK_SECRET_KEY` (required whenever the provider is enabled) and `PAYSTACK_BASE_URL` (default `https://api.paystack.co`), both named in `.env.example` and covered by the Story 6.1 config test
**And** boot fails when `NODE_ENV=production` and the key does not start with `sk_live_`, or when `NODE_ENV` is not production and it starts with `sk_live_`, so test runs can never touch live money, and there is no separate webhook secret because Paystack signs with the secret key (AD-5; Story 6.1 mentions "webhook keys": there is one key per environment).

**Given** a new Prisma migration
**When** it is applied
**Then** `PaymentLink` exists (UUID v7 id, `orderId`, `reference` unique and opaque, `purpose` enum `full|deposit`, `amountPesewas` integer greater than 0, `currency` default `GHS`, `status` enum `issued|sent|expired|invalidated`, `authorizationUrl`, `expiresAt`, `sentAt`, `paidAt` nullable, `invalidatedReason` nullable, `createdByUserId`, `createdAt` `timestamptz`) with an index on `(orderId)` and on `(status, sentAt)`; `paidAt` is an addition to the AD-5 shape so a settled link is never treated as open ([ASSUMPTION])
**And** `WebhookEvent` exists (UUID v7 id, `provider` text, `eventType`, `reference`, `rawPayload` JSON, `receivedAt`, `processedAt` nullable, `attempts` integer default 0) with a unique constraint on `(provider, reference, eventType)`; an event with no `data.reference` uses `data.id` and, if that is missing too, a SHA-256 of the raw body, so exact replays still collapse ([ASSUMPTION])
**And** `payment_entries` gains nullable `msisdn` (E.164, the number that paid or was paid back), `purpose` (enum `full|deposit`, used by manual entries in Story 7.3) and `occurredOn` (date, used by refunds in Story 7.6), plus a partial unique index on `(providerReference)` where `kind` is `online_payment` or `deposit` and `method` is `paystack` (at most one entry per provider reference, AD-5); the append-only trigger from Story 5.6 still blocks UPDATE and DELETE, proven by the existing test
**And** the `admin_events` type enum gains `payment.received` and `payment.attention` through hand-written SQL (Story 5.2 anticipated this), and the admin shell's event handler maps them to the toast "Payment received for OF-1042." and the polite announcement "Order OF-1042 payment is now Part-paid." or "...Paid." from the order's derived status ([ASSUMPTION]: a small extension of the Story 5.2 handler switch, unknown types stay ignored).

**Given** `POST /api/v1/webhooks/paystack`
**When** Paystack posts an event
**Then** the route is excluded from session authentication and from the CSRF header check, is rate-limited generously ([ASSUMPTION]: 300 per minute per IP), and reads `req.rawBody` (Nest created with `rawBody: true`) without parsing it first
**And** it computes the hex HMAC-SHA512 of the raw body with `PAYSTACK_SECRET_KEY`, compares it with the `x-paystack-signature` header using `crypto.timingSafeEqual` on equal-length buffers (a missing header or length mismatch is a failure without calling `timingSafeEqual`), and does this before any JSON parse and before any database write
**And** a failed check returns 401 with the standard envelope and no side effect at all (no `WebhookEvent`, no job, no log of the body), and a valid signature over a body that is not valid JSON returns 400 with no side effect.

**Given** a correctly signed event
**When** it is accepted
**Then** one `WebhookEvent` row is inserted with `ON CONFLICT (provider, reference, eventType) DO NOTHING`, a `payment.process-webhook` pg-boss job carrying the event id is enqueued, and the response is 200 immediately, before any Paystack call (AD-5)
**And** a replay of an event that is already processed is a 200 no-op, a replay of an event that exists but has `processedAt` null re-enqueues the job (the job is idempotent, and the enqueue uses the event id as its singleton key), and if the enqueue fails after the insert the route returns 500 so that Paystack retries
**And** only `charge.success` is processed; every other event type is stored, marked processed and answered 200
**And** the raw payload is stored only in `webhook_events`, the redactor masks payer details in logs, and no card data is stored or logged because none reaches us (NFR3).

**Given** the job `payment.process-webhook`
**When** it processes a `charge.success` event whose reference belongs to a `PaymentLink`
**Then** it calls `provider.verify(reference)` and records an entry only when Paystack reports status `success`, currency `GHS` and the same reference, ignoring every amount in the webhook body (AD-5: never trusts the body)
**And** the entry is `online_payment` for a `full` link or `deposit` for a `deposit` link, `method` `paystack`, `providerReference` the reference, `amountPesewas` the amount Paystack verified, `msisdn` the payer number when Paystack returns one (mapping to be confirmed against the sandbox response, [OPEN] when Paystack does not return a number, the admin then enters it at refund time in Story 7.6), `recordedByUserId` null, inserted with `ON CONFLICT DO NOTHING` on the unique index so two jobs for one reference create one entry, and the link's `paidAt` is set in the same transaction
**And** a verified status other than `success` (abandoned, failed, ongoing) adds no entry, leaves the link and the order untouched and marks the event processed (a failed or abandoned payment leaves the order unpaid, not cancelled)
**And** when the Paystack call fails or times out the job throws so pg-boss retries with backoff (5 attempts, [ASSUMPTION]), `attempts` is incremented, and after the last failure a `payment.attention` event is published with reason `verify_failed` and the event stays unprocessed for the reconciliation job (Story 7.3) to pick up.

**Given** a verified successful charge
**When** the amount differs from the link's `amountPesewas` snapshot, or the link is `expired` or `invalidated`
**Then** the entry is still recorded, for the amount actually paid, with a `note` such as `flag: amount_mismatch expected 44500 paid 40000` or `flag: link_expired`, because a verified charge for a known reference is always ledgered (AD-5)
**And** a charge whose currency is not GHS is not ledgered (it cannot be summed with pesewas), a `payment.attention` event with reason `currency_mismatch` is published and the event is marked processed ([ASSUMPTION])
**And** a verified `charge.success` for a reference that matches no link is not ledgered (no order to attach it to), is stored, and publishes `payment.attention` with reason `unknown_reference` so the admin can look it up in Paystack.

**Given** an entry was recorded by the job
**When** the transaction commits
**Then** the job enqueues `payment.recorded` with `orderId`, `entryId` and the flags (the enqueue is retried with the job; the entry insert is idempotent), and `payments` never calls `orders` (AD-1)
**And** `orders` consumes `payment.recorded` and in one transaction writes an AuditLog row `payment.recorded` (actor `system`, entry id, kind, amount, reference, flags, no name, phone or address), publishes `payment.received`, and, when the order is `cancelled`, was already `paid` before this entry, or the flags are not empty, also publishes `payment.attention` and sends the admins a WhatsApp or SMS through `NotificationsService` ("Payment of GH₵ 445 for OF-1042 needs attention: <reason>. A refund may be needed.", [ASSUMPTION]: wording, template approval [OPEN] per Story 1.4)
**And** the order's derived payment status changes because `getSummary` reads the ledger, so nothing is stored on `Order`, and a late payment on a cancelled order changes the badge to Paid or Part-paid without reopening the order.

**Given** the signed-payload replay script
**When** a developer runs `Backend/cli/replay-paystack-webhook` with a payload file and a target URL
**Then** it signs the exact bytes with `PAYSTACK_SECRET_KEY` and posts them, prints the status and body, and refuses to run when the key starts with `sk_live_` (AD-20)
**And** `Backend/cli/` also holds three sample payloads (`charge.success`, a non-success event, an unknown reference) used by the tests and the Story 7.7 end-to-end flow.

**Given** an integration suite against real PostgreSQL with `FakePaymentProvider` (AD-20 priority 2)
**When** it runs
**Then** it covers a valid signature, an invalid signature, a missing header, a length-mismatched header, a body altered by one byte, a bad JSON body, a duplicate event (one `WebhookEvent`, one entry, 200 both times), two concurrent identical events (one entry), a replay of an unprocessed event, a non-`charge.success` event, an unknown reference, a payment after the link expired, a payment after the order was cancelled, an amount mismatch, a currency mismatch, a failed verification (no entry, order unpaid), a Paystack outage then recovery by retry, the derived status after each case (unpaid, part-paid, paid, over-paid) and the `payment.recorded` audit row and admin events
**And** a `PaystackProvider` test runs against recorded fixtures of the Initialize and Verify responses, an optional sandbox smoke test runs only when `PAYSTACK_SANDBOX_TESTS=1` with test keys, and no test ever calls Paystack by default.

### Story 7.2: Send and Resend a Payment Link

As an admin or staff member,
I want to send a customer a Paystack link for what they owe and resend it if it expires,
So that an online-pay order gets paid without anyone handling card or mobile money details.

**Needs from earlier stories:** Story 7.1 (`PaymentProvider`, `payment_links`, the webhook path), Story 5.3 (`PUT /admin/orders/:id/delivery-fee`, `payments.hasLedgerEntries`, `primaryAction`, the delivery price dialog), Story 5.4 and 5.5 (order states, Confirm), Story 5.6 (`getSummary`, `balancePesewas`), Story 5.1 (detail page, badges), Story 1.4 (`NotificationsService`, `NotificationLog`, `wa.me` helper, pg-boss), Story 1.3 (audit helper, `@Roles`), Story 1.2 (dialogs, toast, live regions). **Creates tables:** none. **Adds columns to `orders`:** none.

**Covers:** FR15 (link for the total including delivery, WhatsApp or SMS, 24-hour expiry, resend), AD-7 (delivery-fee edit rule after a link or payment), UX-DR69 (unpaid, link sent, link expired), UX-DR43, UX-DR62; AD-5, AD-7, AD-10, AD-11, AD-19.

**Acceptance Criteria:**

**Given** `POST /api/v1/admin/orders/:id/payment-links`
**When** an `admin` or `staff` session creates a link for an order in status `new` or `confirmed` ([ASSUMPTION]: no links once dispatched) whose `deliveryFeePesewas` is set
**Then** `orders` passes the order facts (total, status, contact phone, first name, reference, public token) to `payments`, which issues a `PaymentLink` for purpose `full` and `amountPesewas` equal to the outstanding balance, `max(total - net paid, 0)`, snapshotted at issue and never recomputed (AD-5), calls `provider.createLink` with a new opaque reference, a 24-hour `expiresAt` and `callbackUrl` of `<SITE_URL>/order/<reference>?t=<publicToken>&payment=return`, and stores the `authorizationUrl`
**And** Paystack requires an email address and a guest has none, so the provider is given a synthetic address built from the customer's number and the shop's domain ([ASSUMPTION], [OPEN] confirm that Paystack accepts it for mobile money), and no name, phone or address is put in the Paystack metadata beyond the order reference
**And** a missing delivery price returns 409 `delivery_fee_required` with "Set the delivery price first so the link covers the full total.", a zero balance returns 409 `nothing_to_pay`, an order in another status returns 409 `invalid_transition`, a Paystack failure returns 502 `payment_provider_unavailable` with "Could not create the payment link. Try again." and creates no row, and the route is `@Roles('admin','staff')` ([OPEN] matrix; FR15 says "the admin sends")
**And** creating a link when another is open invalidates the old one (`status` `invalidated`, `invalidatedReason` `replaced`) in the same transaction so at most one link per order is open, and an AuditLog row `payment.link-issued` records order, purpose, amount, expiry and actor.

**Given** a link was issued
**When** `payments` sends it
**Then** one `NotificationsService.send('payment.link', recipient, params)` is queued with the first name, reference, amount, link URL and expiry ("Your payment link for order OF-1042, GH₵ 445, is ready: {{link}}. It works for 24 hours.", [ASSUMPTION]: wording, WhatsApp template approval [OPEN] per Story 1.4), using the Story 1.4 order of WhatsApp first and SMS fallback, which is how FR15's "WhatsApp or SMS" is met (an admin-chosen SMS-only send is not built, [OPEN])
**And** the link becomes `sent` with `sentAt` once the notification is queued, and the order detail shows the channel actually used and any failed attempt by reading the notification attempts for that id through a read-only `notifications` method (added by this story if Story 1.4 exposes none), never message bodies
**And** a "Copy link" button and a `wa.me` link built by the Story 1.4 helper with the same text are offered as the manual fallback, and the manual path does not change the link state.

**Given** the job `payment.link-expire`
**When** a link is issued
**Then** a pg-boss job with `{ linkId, expiresAt }` as its payload is scheduled with `startAfter` of 24 hours (AD-11), and on execution it marks the link `expired` only when the link is still `issued` or `sent`, `paidAt` is null and `expiresAt` equals the token, so a replaced, invalidated or paid link makes it a no-op
**And** the shopper-facing and admin-facing checks also compare `expiresAt` with the clock, so a late job never leaves an expired link usable, and a payment that still arrives for an expired link is ledgered with the flag from Story 7.1.

**Given** `POST /api/v1/admin/orders/:id/payment-links/resend`
**When** an `admin` or `staff` session resends
**Then** when the current link is open (`issued` or `sent`, not expired) the same link is sent again and the expiry is unchanged, and when it is `expired` or `invalidated` a new link is issued for the current outstanding balance and sent (a new reference, a new 24 hours)
**And** a fully paid order returns 409 `nothing_to_pay`, and an AuditLog row `payment.link-resent` is written for each send.

**Given** the order detail page for an online-pay or deposit order
**When** a link exists
**Then** the payment area reads "Unpaid" (neutral) with no link, "Link sent by WhatsApp at 14:05. Expires in 24 hours." with a Resend button, or "Link expired" with a Resend button, the expiry shown as a clock time and relative text computed on the server and refreshed on load, not live (UX-DR69)
**And** "Send payment link" appears in the bottom bar's secondary actions for an online-pay order that has a delivery price (and as the primary action when the order is confirmed, unpaid and online-pay, through the `primaryAction(order, role)` function, so no earlier story is rewritten), with the dialog showing the amount and "Send by WhatsApp, with SMS if WhatsApp fails" before the send
**And** a send announces "Payment link sent." through the polite region and toast, a failure shows an assertive message inline and keeps the dialog open, and the page works at 320px with 44px targets.

**Given** the delivery price lock and the fuller AD-7 rule
**When** `payments.hasLedgerEntries(orderId)` is called by Story 5.3's route
**Then** it now also returns true while the order has a link that is `issued`, `sent` or `expired` and not invalidated ([ASSUMPTION]: any link locks the fee until an admin adjusts it), so Story 5.3's existing `delivery_fee_locked` response and hidden editor apply without changing that story (its message says "A payment has been recorded"; this is accepted for a link-only lock)
**And** `POST /api/v1/admin/orders/:id/delivery-fee/adjust` with `deliveryFeePesewas` and a required `reason` (1 to 200 characters) is `@Roles('admin')` only (staff get 403, the control is hidden), works on orders in `new`, `confirmed`, `dispatched` or `failed`, and in one transaction stores the new fee, writes an AuditLog row `order.delivery-fee-adjusted` with before, after, reason, actor and time, and invalidates every open link (`invalidatedReason` `delivery_fee_changed`) through `payments.invalidateOpenLinks`
**And** a deposit or payment already received stands, the balance is recomputed from the new total by the existing `balancePesewas`, the response and a banner say "Delivery price changed. The old payment link no longer works. Send a new link for GH₵ 451." and the same value sent again changes nothing, a `delivered` or `cancelled` order returns 409 `order_closed`, and a new total below the net paid shows the notice "Paid GH₵ 445 is more than the new total GH₵ 420." with no automatic refund of the difference ([OPEN]).

**Given** an integration and component suite
**When** it runs
**Then** it covers issuing with the right snapshot, a missing fee, a zero balance, a replaced link, send and fallback, the expiry job as a no-op after a replace or a payment, resend of an open and an expired link, the lock and the admin-only adjust with link invalidation, staff access, audit rows, and a component and axe check of the detail states at 360px and 1280px, keyboard only.

### Story 7.3: Manual Mark-Paid and Daily Reconciliation

As the admin,
I want to mark an order paid after checking Paystack, and have missed confirmations found automatically,
So that a lost webhook never leaves a paid order unpaid.

**Needs from earlier stories:** Story 7.1 (ledger entries, the shared idempotent record path, `payment.recorded`, `PaymentProvider.verify`), Story 7.2 (links, `invalidateOpenLinks`), Story 5.4 (state service, history), Story 5.1 and 5.3 (detail page, `primaryAction`), Story 1.3 (audit helper, `@Roles`), Story 1.4 (pg-boss schedule), Story 2.1 (confirmation dialog pattern), Story 1.2. **Creates tables:** none.

**Covers:** FR15 (manual mark-paid, admin only, deposit or full; confirmation by reconciliation); UX-DR69 (paid state), UX-DR43, UX-DR82 (hidden from staff); AD-5, AD-11, AD-19.

**Acceptance Criteria:**

**Given** `POST /api/v1/admin/orders/:id/mark-paid` with `purpose` (`full` or `deposit`) and a required `note`
**When** an `admin` session marks an order that is not `cancelled` as paid
**Then** the server computes the amount (for `full` the outstanding balance, for `deposit` the order's deposit amount minus deposit already received, from Story 7.5; before that story's data exists `deposit` is rejected with 409 `deposit_not_required`), never taking an amount from the client, and inserts one `manual_paid` entry with `method` `paystack` ([ASSUMPTION]: a manual mark-paid records that the money arrived through Paystack), `purpose`, `recordedByUserId`, the note and the time, with no `providerReference`
**And** an AuditLog row `payment.manual-paid` (order, purpose, amount, note, actor) is written in the same transaction, every open link is invalidated (`invalidatedReason` `marked_paid`) so the shopper cannot pay twice, and `payment.recorded` is enqueued so the admin event and the status announcement follow the same path as a webhook payment
**And** a note of 1 to 200 characters is required ("Say what you checked in Paystack."), an order with a zero balance returns 409 `nothing_to_pay`, a cancelled order returns 409 `order_closed` ("Cancelled orders are not marked paid. Record a refund if money was received."), and a double submit within the same moment records one entry (the order row lock and the zero-balance check decide).

**Given** a `staff` session
**When** it calls the route or opens the order
**Then** the route returns 403, the "Mark as paid" and "Mark deposit as paid" controls are not rendered (hidden, not disabled), and a direct request is rejected on the server (UX-DR82, AD-5)
**And** the `@Roles('admin')` declaration is present and a test fails if it is removed.

**Given** the confirmation dialog
**When** an admin chooses "Mark as paid" (or "Mark deposit as paid" on a deposit order)
**Then** it is a confirmation dialog (UX-DR43) stating "Record GH₵ 445 as paid in full. Only do this after you have checked Paystack." with a required field "What did you check?" (visible label, "required" text), the safe button "Keep as unpaid" first and initially focused, and a confirm button that repeats the action and amount ("Mark GH₵ 445 as paid")
**And** after the save the payment area shows the success badge "Paid" with the method and time ("Marked paid by Ama on 12 Oct, 14:05, Paystack"), the toast and polite region say "Order OF-1042 payment is now Paid.", and a failure keeps the dialog open with an assertive inline message and the typed note.

**Given** the job `payment.reconcile`
**When** the daily schedule fires (registered once at boot and idempotent, 03:00 Africa/Accra, [ASSUMPTION]: time) or an admin runs it from the command line
**Then** it selects every link that is `sent` with `sentAt` older than 30 minutes and `paidAt` null, and, as a widening of AD-5 so a payment after the 24-hour expiry is not missed, links that became `expired` or `invalidated` in the last 7 days with no ledger entry for their reference ([ASSUMPTION]), and also any `WebhookEvent` of type `charge.success` that is still unprocessed
**And** for each it calls `provider.verify(reference)` and, on a verified success, runs the same record path as Story 7.1 (one function, the unique index decides), so a payment already ledgered is a no-op and a recovered payment follows the same `payment.recorded` path and flags
**And** one failing reference is logged with its reference (not payer details) and the job carries on with the rest, the run writes a summary log line (checked, recovered, failed) and publishes `payment.attention` with reason `recovered_by_reconcile` when it recovered any payment so the admin knows the webhook path missed one, and the run is safe to execute twice at once.

**Given** an integration suite against real PostgreSQL
**When** it runs
**Then** it covers manual full and deposit marks, the server-computed amount, the rejection of a client amount, staff 403, the cancelled-order and zero-balance rejections, the double submit, link invalidation, the later webhook for an invalidated link being ledgered with the flag `already_paid` and an attention event, the reconcile job recovering a missed payment, ignoring a paid link, ignoring an abandoned payment, surviving a Paystack error on one reference and recovering an expired-link payment, and the audit rows
**And** a component check at 360px with axe and keyboard only covers the dialog.

### Story 7.4: Pay Online with Paystack

As a shopper,
I want to choose to pay online and, once the boutique has sent my link, pay and return to my order,
So that I can pay by mobile money without handing anyone my details.

**Needs from earlier stories:** Story 4.3 (`enabledPaymentChoices`, `payment_choice_unavailable`, `GET /orders/payment-options`), Story 4.4 (`/order/:ref`, `GET /orders/:reference?token=`), Story 4.5 (checkout payment radios built from the endpoint), Story 7.1 to 7.3 (links, ledger, derived status), Story 3.1 (shell, error banner), Story 1.2 (banners, buttons, live regions), Story 5.1 (`payments.getSummary` already feeding the public `paymentStatus`). **Creates tables:** none.

**Covers:** FR8 (the online option), FR15 (the shopper side: "Pay now" only once an admin-issued link exists, failed or abandoned leaves the order unpaid); UX-DR35 (online radio), UX-DR68 (abandoned return), UX-DR50 (Paystack opens in the same view), UX-DR86, UX-DR57, UX-DR62; AD-5, AD-22, AD-18.

**Acceptance Criteria:**

**Given** the checkout contract designed in Stories 4.3 and 4.5
**When** this story is added
**Then** `enabledPaymentChoices` becomes `["pay_on_delivery","online"]` in the one place Story 4.3 named, `GET /orders/payment-options` returns both with the labels "Pay on delivery (cash or mobile money)" and "Pay now online with Paystack", the checkout form renders the second radio from the endpoint with no new component (UX-DR35, UX-DR23), and Story 4.3's test for the `payment_choice_unavailable` rejection is changed to assert that `online` is accepted and that an unknown value is still rejected
**And** choosing online at checkout takes no payment and creates no link: the order is placed exactly as before, stored as `online`, with the same stock reservation and the same confirmation reference, and the choice is stated on the form as "We will call you to confirm your order and the delivery fee, then send a payment link by WhatsApp or SMS." (nothing is charged at checkout, FR15).

**Given** the order confirmation page for an `online` order with no admin-issued link
**When** a shopper opens it
**Then** it shows the payment choice as "Pay now online with Paystack", the status badges ("New", "Unpaid") and the text "We will send you a payment link once we have confirmed your order and the delivery fee.", and no "Pay now" button, no amount to pay and no Paystack reference, because the button exists only once an admin-issued link exists (AD-5)
**And** a pay-on-delivery order without a deposit link shows no payment action either.

**Given** an open link (status `issued` or `sent`, `paidAt` null, `expiresAt` in the future)
**When** the shopper opens the confirmation page
**Then** the public order response carries `payNow` with `available: true` and `amountPesewas` (the link snapshot, never a recomputed total), and the page shows a primary "Pay now with Paystack GH₵ 445" button with the line "You will leave this page to pay and come back here afterwards." and, for a deposit link, "Deposit to confirm your order. The balance is paid on delivery." ([ASSUMPTION]: wording)
**And** `POST /api/v1/orders/:reference/pay?token=<publicToken>` returns `{ authorizationUrl }` for that link; a wrong or missing token and an unknown reference return the identical 404 `order_not_found` of Story 4.4, no open link returns 409 `no_payment_link`, an expired link returns 409 `payment_link_expired` with "This payment link has expired. Contact us and we will send a new one.", the route is `@Public()`, `no-store`, rate-limited like the Story 4.4 page route and the link URL and reference appear in no other public response
**And** the page navigates the same view to the `authorizationUrl` (no popup, no `window.open`, no embedded Paystack script, no new tab), so it works inside the Instagram and WhatsApp in-app browsers (UX-DR50), and the security header script from Story 6.1 still passes, any CSP change being made here only if a navigation needs one (none is expected).

**Given** the shopper returns from Paystack to `/order/:ref?t=<token>&payment=return`
**When** the page loads
**Then** it never trusts the query string: it reads the order from the API and the derived `paymentStatus` from the ledger, ignoring `trxref` and `reference`, and shows "Checking your payment." in the polite region while it re-reads the order every 3 seconds for up to 30 seconds ([ASSUMPTION]: window, to cover a late webhook)
**And** when the status becomes Paid or Part-paid it shows "Payment received. Thank you." with the badge and, for a deposit, "Deposit GH₵ 194 received. The balance of GH₵ 451 is paid on delivery." (the amounts come from the API), and focus moves to that message
**And** when it is still unpaid after the window, or the shopper cancelled on Paystack, it shows the UX-DR68 state "Your payment was not completed. Your order is saved as unpaid. We will contact you, or you can pay again." with "Pay now with Paystack" (only while an open link exists) and the shop's Call and WhatsApp buttons from Story 4.4, the order is not cancelled, and the text adds "If money left your account, we will confirm it by phone." ([ASSUMPTION]).

**Given** a link that expired or was invalidated
**When** the shopper opens the page
**Then** it shows "Your payment link has expired. Contact us and we will send a new one." with the contact buttons and no Pay now button, and a fully paid order shows the Paid badge and no payment action
**And** nothing on the page uses colour alone for any payment state (UX-DR57) and every message is plain English without exclamation marks or urgency wording (UX-DR86).

**Given** a Playwright and integration suite
**When** it runs
**Then** it covers placing an online order, the page with no link (no button), with an open link (button, amount from the snapshot), with an expired link, the `pay` route's 404, 409 and 429 cases, a return with no payment (polling then the abandoned text), a return after a signed replayed webhook (Paid), a return query string that claims success while the ledger is empty (stays unpaid), and the same flow at 360px with axe and keyboard only
**And** a manual checklist item records one test with Paystack test keys inside the Instagram and WhatsApp in-app browsers on real devices in `docs/audits/go-live-checklist.md`.

### Story 7.5: Deposit Rule for New Customers

As an admin or staff member,
I want to ask a new customer with a large pay-on-delivery order for a deposit and be stopped from dispatching until it is paid,
So that big orders are not sent out without commitment.

**Needs from earlier stories:** Story 7.1 to 7.3 (links, ledger, mark-paid with purpose `deposit`), Story 2.1 (`deposit.thresholdPesewas` and `deposit.percent` settings and the settings service), Story 4.2 (`priceOrder`), Story 4.3 (`Order`, `Customer`, `paymentChoice`), Story 5.3 (delivery fee, `primaryAction`), Story 5.5, 5.6 (the dispatch guard registry, `balancePesewas`, Delivered dialog), Story 5.8 (re-delivery uses the same guard registry), Story 5.4 (state service), Story 1.3 (audit helper), Story 1.2. **Creates tables:** none. **Adds columns to `orders`:** `depositRequired` (nullable boolean), `depositAmountPesewas` (nullable integer), `depositRequestedAt` (nullable `timestamptz`).

**Covers:** FR34; UX-DR35 (deposit note), UX-DR69 (part-paid), UX-DR75 (deposit request flow), UX-DR43, UX-DR62; AD-7, AD-8, AD-9, AD-1, AD-19.

**Acceptance Criteria:**

**Given** the pure functions in `payments/domain/`
**When** they are implemented with no I/O and no clock
**Then** `depositRequired(itemTotalAfterDiscountPesewas, isNewCustomer, paymentChoice, { thresholdPesewas })` is true only for `pay_on_delivery`, a new customer and an item total after discount (before delivery) of at least the threshold, and an `online` order never needs a deposit (AD-7); the threshold is passed in as an argument by the caller, which reads it from the settings (a small change from the spine's three-argument signature that keeps the function pure)
**And** `depositAmount(orderTotalPesewas, { percent })` is `roundCedi(percent / 100 x orderTotalPesewas)` with the order total including the delivery fee, half rounding up to a multiple of 100 pesewas (AD-9)
**And** table tests include items 620 plus delivery 25 (total 64500, 30%, 19350 pesewas, deposit 19400, GH₵ 194, balance GH₵ 451), the threshold edge (49999 not required, 50000 required), a returning customer, an online order, a discounted order that falls below the threshold, a 1% and a 100% percent, and the half-up rounding of 19350.

**Given** `isNewCustomer`
**When** it is needed
**Then** `orders` computes it through a method on its own service, true when no order of the same customer (same phone) other than the one being assessed has status `delivered`, and passes the result to `payments`, because `payments` and `customers` never read order tables (AD-1, AD-7)
**And** two concurrent orders from one new phone are both new, which is accepted as in AD-7, and a returning customer's later order is not asked for a deposit.

**Given** `GET /api/v1/admin/orders/:id`
**When** an `admin` or `staff` session reads an order
**Then** it also returns `deposit` with `required` (live result, using the current settings), `thresholdPesewas`, `percent`, `amountPesewas` (null while the delivery price is not set), `requestedAt`, `paidPesewas` and `balancePesewas`, and once a deposit has been requested the snapshot values below win over any later change of customer status, discount or fee (AD-7)
**And** the detail page shows, while required and not requested, the banner "New customer, GH₵ 500 or more: ask for a deposit before dispatch." with a "Request deposit" button (the threshold text comes from the API), and with no delivery price the banner adds "Set the delivery price first." and the button is disabled with that reason in adjacent text (UX-DR75, UX-DR10)
**And** `POST /api/v1/admin/orders/:id/deposit-request` is declared `@Roles('admin','staff')` ([OPEN] matrix), is idempotent, and rejects an order that does not need a deposit with 409 `deposit_not_required`.

**Given** the "Request deposit" dialog
**When** the user opens it
**Then** it is a form dialog showing "Deposit 30% of the order total GH₵ 645 = GH₵ 194", the percent and the total coming from the API, with the sentence "Send Paystack link by WhatsApp or SMS." and a "Send deposit link" button, safe button "Not now" first, focus on the heading, trapped and returned to the opener (UX-DR75, UX-DR55)
**And** confirming snapshots `depositRequired` true, `depositAmountPesewas` and `depositRequestedAt` on the order once only (a guarded `WHERE depositRequestedAt IS NULL`, so two clicks or two users create one snapshot), issues a `deposit` link for the deposit amount minus any deposit already received through the Story 7.2 path (same 24-hour expiry, send and resend), and writes an AuditLog row `order.deposit-requested` with the percent, total, amount and actor
**And** the order then shows "Deposit link sent, expires in 24 hours" with Resend, and a later delivery-fee change, customer status change or settings change leaves the snapshot as it was, while the admin's fee adjustment (Story 7.2) invalidates the link and the balance is recomputed from the new total.

**Given** a deposit is paid by webhook or by "Mark deposit as paid" (admin only, Story 7.3)
**When** the entry is ledgered
**Then** the order shows the warning badge "Part-paid" and the text "Deposit GH₵ 194 paid. Balance GH₵ 451 to collect on delivery." (UX-DR69), the Delivered dialog from Story 5.6 is prefilled with that balance because `balancePesewas` already nets the ledger, and "Order OF-1042 payment is now Part-paid." is announced (UX-DR62)
**And** for a deposit-required order the payment area states which deposit link or entry exists and when.

**Given** the dispatch guard registry created by Story 5.6
**When** this story registers the deposit gate
**Then** the guard runs for `confirmed` to `dispatched` and for the re-delivery `failed` to `dispatched` (Story 5.8), and rejects with 409 `deposit_required` and "A deposit of GH₵ 194 is needed before this order can be dispatched." unless the net of the order's `deposit` entries plus `manual_paid` entries with purpose `deposit`, less refunds, is at least `depositAmountPesewas`, enforced by the state machine and not by the UI (AD-8)
**And** when no snapshot exists yet the guard evaluates the rule live with the current settings, so an order that qualifies cannot be dispatched just because nobody tapped "Request deposit" ([ASSUMPTION]: this tightens the spine's snapshot-only wording), and when the deposit amount cannot yet be computed because the delivery price is unset the rejection reads "Set the delivery price and request the deposit first."
**And** part-paid status alone never satisfies the gate (a full online payment recorded as `online_payment` on a pay-on-delivery order does not either, and the admin uses "Mark deposit as paid" if that case arises), there is no waiver ([OPEN] whether the owner wants an override), and the bottom bar's `primaryAction` shows Dispatch disabled with the reason "Deposit GH₵ 194 needed first" in adjacent text.

**Given** checkout
**When** a shopper with a pay-on-delivery cart worth at least the threshold after discount sees the payment choice
**Then** `POST /api/v1/orders/deposit-note` with the cart lines and discount code returns `{ show, thresholdPesewas }` computed by the server from the item total after discount (before delivery), and the checkout shows under the pay-on-delivery radio "For your first order of GH₵ 500 or more, we will ask for a deposit before dispatch." (UX-DR35)
**And** the note is shown to every qualifying cart because the endpoint never looks up the phone number, so it cannot reveal whether a number has ordered before ([ASSUMPTION]: the wording "first order" keeps it accurate), it is not shown for the online option, and the threshold and wording are not hard-coded in the client.

**Given** an integration and Playwright suite
**When** it runs
**Then** it covers the snapshot being taken once, the live-rule fallback, the guard on dispatch and on re-delivery with no deposit, a partial deposit, an exact deposit and an overpaid deposit, a manual deposit, a refunded deposit not counting, a returning customer, an online order, the settings change affecting only later requests, the deposit note, and a flow that places a GH₵ 620 order as a new customer, confirms, sets the price, requests the deposit, sees dispatch refused, replays a signed webhook with the CLI script, sees Part-paid, dispatches and delivers with the balance recorded, with axe, keyboard only and at 360px.

### Story 7.6: Cancel and Refund Paid Orders

As the admin,
I want to cancel a paid order and record the refund with the 5% deduction,
So that customers get back the right amount and the books show it.

**Needs from earlier stories:** Story 5.4 and 5.5 (cancel through the state service, with stock released or restored), Story 5.8 (`failedAt`, failed to cancelled), Story 5.6 (ledger, `getSummary`), Story 7.1 (`msisdn`, `occurredOn`, payer numbers), Story 7.5 (deposit entries), Story 2.1 (dialog pattern, toast), Story 1.3 (audit helper, `@Roles`, phone normaliser), Story 1.2. **Creates tables:** none.

**Covers:** FR19; UX-DR72 (part-paid cancel dialog), UX-DR73 (refund dialog), UX-DR69 (refunded state), UX-DR43, UX-DR82, UX-DR62; AD-5, AD-7, AD-9, AD-19, AD-20 (priority 3).

**Acceptance Criteria:**

**Given** the pure function `refundAmount` in `payments/domain/`
**When** it is implemented with no I/O
**Then** `refundAmount({ netPaidPesewas, itemsTotalPesewas, riderWentOut })` allocates payments to items first, then delivery: `itemsPaid = min(netPaid, itemsTotal)` (items total after discount, before delivery), `deliveryPaid = netPaid - itemsPaid`, `deduction = roundCedi(5% x itemsPaid)` and `refund = itemsPaid - deduction + (riderWentOut ? 0 : deliveryPaid)`, rounding only the deduction (AD-7, AD-9), and returns the breakdown `itemsPaid`, `deliveryPaid`, `deduction`, `deliveryRefunded`, `deliveryKept` and `refund`
**And** table tests include items 420 with delivery 25 and paid 445 giving deduction GH₵ 21 and refund GH₵ 424 when the rider did not go out and GH₵ 399 when the rider did, a deposit of GH₵ 194 on items 620 (deduction roundCedi of 970 pesewas is GH₵ 10, refund GH₵ 184, no delivery part), paid 300 on items 420 (deduction 15, refund 285), a deduction that lands on a half cedi (items paid 250: 1250 pesewas rounds up to GH₵ 13, refund GH₵ 237), an overpayment (paid 500 on items 420, delivery 25: delivery part 80), nothing paid (refund 0), and the 5% rule never rounding the refund itself.

**Given** `GET /api/v1/admin/orders/:id/refund-preview?riderWentOut=true|false`
**When** an `admin` session reads it for an order with a net paid amount above 0 (an order that is not yet cancelled returns the figures "if cancelled")
**Then** it returns `netPaidPesewas`, the `refundAmount` breakdown, the paying number (the `msisdn` of the latest Paystack entry, or null), the default for `riderWentOut` (true when the order has `failedAt`, which means the rider went out, otherwise false, [ASSUMPTION]) and `alreadyRefundedPesewas`
**And** it is `@Roles('admin')`, staff get 403 and see no figures, the server is the only place the amount is computed and the client never recomputes it (AD-4, AD-14).

**Given** `POST /api/v1/admin/orders/:id/refund` with `riderWentOut`, `payoutNumber`, `paidOn` and `confirm: true`
**When** an `admin` session records the refund for a `cancelled` order with money received
**Then** the server recomputes `refundAmount` from the ledger and the stored items total and inserts one `refund` entry with exactly that amount, `method` `momo`, `msisdn` the payout number normalised to E.164, `occurredOn` the date the admin paid it, `recordedByUserId` and a note holding the breakdown, plus an AuditLog row `payment.refund-recorded` with the breakdown, number (masked in logs), date and actor in the same transaction (AD-19, NFR8)
**And** the client sends no amount and a request that includes one is rejected with 400, so an amount that differs from the computed one is impossible, and a second refund that would take cumulative refunds above the computed total is rejected with 409 `refund_already_recorded` (a partial refund is not supported in v1, [ASSUMPTION], and a unique partial index allows one `refund` entry per order, so a wrong refund cannot be edited or corrected in this release, [OPEN] a correcting compensating entry)
**And** an order that is not `cancelled` returns 409 `order_not_cancelled` with "Cancel the order before recording a refund.", an order with nothing to refund returns 409 `nothing_to_refund`, a future `paidOn` or an invalid number returns 400 with a field message ("Enter the number you sent the refund to, for example 054 000 0000."), and the route is `@Roles('admin')` only, 403 for staff, 401 without a session
**And** two simultaneous submissions record one entry (the order row lock and the unique index decide), and after the entry `getSummary` returns `refunded`, with no stored payment status.

**Given** the Refund dialog on a cancelled paid order
**When** an admin chooses "Refund" (shown only to an admin, hidden from staff, UX-DR82)
**Then** it is a confirmation form dialog (UX-DR73, UX-DR43) reading "Paid GH₵ 445 (items 420, delivery 25). We keep 5% of the items paid (GH₵ 21). Delivery GH₵ 25 is refunded because the rider did not go out. Refund GH₵ 424 to 054 000 0000, the number that paid." with every amount from the preview endpoint, a "Refund delivery" tick that is ticked when the rider did not go out and unticked when the order has `failedAt` (unticking updates the preview to GH₵ 399 through the server, no client maths), and a required "Number you refunded to" field prefilled with the paying number and editable ([OPEN]: when Paystack gave no number the field starts empty), a "Date paid" field (default today, not in the future) and the instruction "Send the refund from your own mobile money account first, then record it here."
**And** the safe button "Not yet" is first and initially focused and the destructive-style confirm button repeats the amount ("Record refund of GH₵ 424"), a failure keeps the dialog open with the typed values and an assertive inline message, and a 409 shows "This order was just changed by someone else. Reload to see it."
**And** after the save the order shows the info badge "Refunded" with the refund amount, the deducted 5%, the number, who recorded it and when ("Refund GH₵ 424 recorded by Ama, 10 Oct, 15:12"), and "Order OF-1042 payment is now Refunded." is announced politely (UX-DR69, UX-DR62).

**Given** the Story 5.4 and 5.5 cancel dialogs
**When** an admin cancels a `new` or `confirmed` order that has money received
**Then** the dialog gains a payment section from the preview endpoint without removing its stock text, for a part-paid order "Deposit GH₵ 194 was paid. It will be refunded with a 5% deduction (GH₵ 10): GH₵ 184." with the buttons "Cancel and refund deposit" and "Keep order" (UX-DR72), and for a fully paid order the full Refund text, "Keep order" first and initially focused
**And** the cancel itself still runs through the Story 5.4 route unchanged (stock released or restored once), then the Refund dialog opens for the admin (two steps because the admin must pay by mobile money before recording), the order stays cancelled if the admin chooses "Not yet" and the Refund button remains on the order, and for a `staff` session the cancel text only adds "A payment was made. The admin will record the refund." with no figures
**And** a `failed` order the admin returns to stock (Story 5.8) or cancels reaches the same state, with the rider-went-out default described above, and a cancelled order that received a late payment (Story 7.1 flags) is refundable through the same dialog.

**Given** the order Activity and the money views
**When** a refund is recorded
**Then** the Activity list reads "Refund GH₵ 424 recorded by Ama" with the reason and number masked to "054 *** 0000", the Story 5.9 Daily review counts the refund as a negative line on the day it was recorded (Story 7.7 completes the Paystack line), and the entry is never editable or deletable (the append-only trigger)
**And** a deposit on a cancelled part-paid order is refunded with the same function and the same 5% deduction, with the deposit counted against items first.

**Given** an integration and component suite
**When** it runs
**Then** it covers the worked examples above through the API, a server-computed amount only, the rejected client amount, the second refund, the not-cancelled and nothing-to-refund cases, staff 403 on the route, the preview and the dialog, a deposit refund after a part-paid cancel, a late payment on a cancelled order, the rider-went-out default for a failed order, concurrent submissions, and audit rows, with axe, keyboard only and at 360px and 1280px.

### Story 7.7: Daily Money View with Paystack and the Refund End-to-End Flow

As the admin,
I want Paystack payments and refunds in the daily money view, and the whole refund path proven end to end,
So that the evening totals match what really moved and the refund journey is known to work.

**Needs from earlier stories:** Story 5.9 (`GET /admin/daily`, the `money.methods` list with `cash` and `momo`, the negative refund lines, the stacked-card layout), Story 7.1 (Paystack entries), Story 7.3 (manual entries), Story 7.6 (refunds), Story 5.1 (badges), Story 1.2, Story 6.5 (Playwright setup and axe helper), Story 1.1 (CI). **Creates tables:** none.

**Covers:** FR24 (money collected split by cash, mobile money and Paystack, refunds as negative lines, admin only); UX-DR49, UX-DR57, UX-DR62, UX-DR82; AD-5, AD-20 (priority 3 Playwright flow), AD-1.

**Acceptance Criteria:**

**Given** the Story 5.9 payload
**When** this story extends the `payments` method that Story 5.9 calls for money by method
**Then** `money.methods` gains a third entry `paystack` with `totalPesewas` (the sum of `online_payment`, `deposit` and `manual_paid` entries with `method` `paystack` recorded on the Africa/Accra day), `entries` (order reference, amount, kind label "Online payment", "Deposit" or "Marked paid manually", recorded by or "Paystack", time) and `count`, and `netTotalPesewas` still covers every method, so the contract is unchanged (a list) and no existing field is renamed
**And** refund entries (recorded with `method` `momo`, Story 7.6) appear as negative lines in the `momo` entries with kind "Refund" and reduce the `momo` total as Story 5.9 already sums them, and the page explains this in text under the line ("Refunds are paid by mobile money, so they reduce this line.", [ASSUMPTION]: refunds are shown on the method they were paid back with, not the method that paid)
**And** the day is the entry's `createdAt` in `Africa/Accra` (the time the refund was recorded, not `occurredOn`), every amount is integer pesewas, and the response still omits `money` entirely for a `staff` session (Story 5.9, UX-DR82), proven again by a key-comparison test that covers the new line.

**Given** `/admin/daily` for an admin
**When** the page renders at 1024px and wider
**Then** the money section shows three method cards (Cash, Mobile money, Paystack) each with its total in `label-currency`, an expandable entry list (order reference link, amount with refunds shown as "minus GH₵ 424", who, time) and one "Net collected" total, and under 640px each becomes a stacked card with labelled values ("Paystack: GH₵ 1,090", "Mobile money: minus GH₵ 424") with no horizontal scroll at 320px and at 400% zoom (UX-DR49)
**And** a negative amount is shown with the word "minus" and a sign, never colour alone (UX-DR57), a method with nothing recorded shows "Nothing recorded for this day yet.", and the polite region announces "Loaded." after a day change (UX-DR62).

**Given** reconciliation of the numbers
**When** a day contains a Paystack payment, a deposit, a manually marked order, cash and MoMo collections and a refund
**Then** the `paystack` total equals the sum of the three Paystack-method kinds recorded that day, the `momo` total equals the MoMo collections minus the refund, the `cash` total is unchanged, the net total equals the sum of the three, an entry at 23:59 and one at 00:01 land on different days, and a payment that arrived late for a cancelled order is counted on the day it was ledgered
**And** the orders section's paid and refunded badges follow the ledger through the same single batch `getSummaries` call.

**Given** the Playwright refund flow (AD-20, UX Flow 4)
**When** it runs at 1280px against the Compose stack with `FakePaymentProvider` and the signed replay payloads from Story 7.1
**Then** it places an online order of items GH₵ 420 with a delivery price of GH₵ 25, confirms it from Accra as an admin, sends the payment link, replays a signed `charge.success` for GH₵ 445 from a test number and sees the badge become "Paid"
**And** it cancels the order (the dialog says the stock returns to Accra), opens Refund as the admin, sees "Paid GH₵ 445 (items 420, delivery 25)", the deduction GH₵ 21 and "Refund GH₵ 424 to 054 000 0000", unticks "Refund delivery" and sees GH₵ 399, ticks it again, confirms, and sees "Refunded", the refund line in the Activity list and available stock restored to Accra
**And** it opens the Daily review as the admin and checks the Paystack line of GH₵ 445, the MoMo line of minus GH₵ 424 and the net of GH₵ 21, then signs in as staff and checks that no Refund button, no Mark as paid button and no money section exist and that the refund route returns 403.

**Given** the same suite
**When** it runs a second scenario
**Then** an online order is paid, cancelled after the rider went out (the order marked failed first) and refunded with delivery kept (GH₵ 399), and a replay of the same signed payload leaves a single ledger entry and the same totals
**And** both scenarios run an axe check on the order detail, the Refund dialog and the Daily review, are operable by keyboard only, repeat the order page and dialog at 360px, and run in CI with no call to Paystack.

**Given** an integration suite
**When** it runs
**Then** it covers the `paystack` line and its entry kinds, the negative refund line in `momo`, the net total, day boundaries, staff payload keys, the unchanged `cash` and `momo` totals for orders without Paystack, and the contract shape (still a list with one entry per method)
**And** an OpenAPI spec and generated-client regeneration is committed for every route added in Epic 7, and the CI staleness check passes.
