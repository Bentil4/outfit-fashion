---
name: 'Outfits Fashion Boutique'
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: 'modular monolith (single NestJS app, strict module boundaries, one PostgreSQL database; one repo and one release, may run as two processes: API and Angular SSR server)'
scope: 'Storefront + admin (one Angular app) and REST API (NestJS) for PRD FR-1..38, NFR-1..8'
status: final
created: '2026-10-09'
updated: '2026-10-09'
binds: [FR-1..FR-38, NFR-1..NFR-8]
sources:
  - _bmad-output/planning-artifacts/prds/prd-outfits-fashion-2026-10-09/prd.md
  - _bmad-output/planning-artifacts/ux-designs/ux-outfits-fashion-2026-10-09/EXPERIENCE.md
companions: []
---

# Architecture Spine — Outfits Fashion Boutique

## Design Paradigm

**Modular monolith.** One NestJS app, one database, one repo, one release. "One deployment" means one release unit; it may run as two processes (NestJS API with its pg-boss workers, and the Angular SSR server). Each module owns its tables and exposes a service interface; nothing else touches those tables. Solo developer, ~150 products, ~300 orders/month: no microservices, no Redis, no separate queue broker.

Backend layout: `Backend/src/modules/<module>/` with `api/` (controllers, DTOs), `domain/` (pure logic, state machines, money rules), `data/` (Prisma access, only this module's tables), `<module>.service.ts` (public interface). Cross-cutting code lives in `Backend/src/shared/` (money, ids, errors, config, audit helper, phone normaliser, redactor, rate-limit mechanism).

Modules: `catalog`, `stock`, `orders`, `payments`, `notifications`, `customers` (customer-by-phone and returning-customer lookup), `identity` (admin-auth, users, sessions, roles), `content` (lookbook, homepage, delivery areas, newsletter), `media`, `settings`.

```mermaid
graph TD
  orders --> catalog
  orders --> stock
  orders --> payments
  orders --> customers
  orders --> notifications
  orders --> settings
  orders --> content
  payments --> notifications
  payments --> settings
  orders --> identity
  stock --> notifications
  stock --> identity
  catalog --> stock
  content --> catalog
  content --> media
  content --> settings
  catalog --> media
  notifications --> settings
  identity --> notifications
  identity --> settings
```

Edges mean "may call the target's service interface". Anything not drawn is forbidden. `catalog -> stock` (availability for display, `VariantStock` row on variant create) replaces the former `stock -> catalog`: `stock` takes variant ids as arguments and never calls `catalog` (no cycle). `orders` and `stock` reach alert recipients (active admin and staff with a phone, plus optional `ORDER_ALERT_EMAIL`) through an `identity` service method, because `identity` already depends on `notifications`. `shared/` is importable by all. No cycles: `payments` and `stock` never call `orders`; they return results or emit domain events that `orders` consumes. `identity` guards are applied by every controller via a shared guard that reads session and role, not by importing module code.

## Invariants & Rules

### AD-1 — Modular monolith with table ownership [ADOPTED]

- **Binds:** all modules, Prisma schema
- **Prevents:** tangled cross-module data access; a module's schema change breaking others silently
- **Rule:** Every Prisma model is owned by exactly one module (map in Structural Seed). A module reads or writes another module's data only through that module's service interface. Imports follow the dependency diagram; a lint rule (eslint boundaries or equivalent) fails CI on a forbidden import. Reports spanning modules (daily view, FR-24) are composed in `orders` calling module interfaces, never joining foreign tables by raw SQL. One column-level exception: `OrderLine.stockState` is written only by `stock` (AD-3). A database foreign key to another module's table is allowed for integrity only (for example `orders.originStockroomId`); reads still go through the owner's service. `AuditLog` is owned by the `shared/audit` helper (shared kernel, [ASSUMPTION: stories name no single owner]): every module writes it only through the helper inside its own transaction, and `orders` reads order history by entity through it, returning summaries, never raw before/after JSON. Other modules publish to the admin feed only via `AdminEvents.publish(type, refs)` on `notifications`, never by writing `admin_events`. Cross-module facts a pure rule needs (for example `isNewCustomer`) are computed by the owning module and passed in as arguments.

### AD-2 — PostgreSQL + Prisma, raw SQL only in stock [ADOPTED]

- **Binds:** all persistence
- **Prevents:** mixed ORMs, ad hoc raw SQL drift
- **Rule:** PostgreSQL is the only datastore (including queue, sessions, search). Access is via Prisma only. Raw SQL is permitted only inside the `stock` module for guarded updates (AD-3), plus hand-written SQL inside committed Prisma migrations (CHECK constraints, which Prisma cannot declare). The `pgboss` schema is excluded from Prisma drift checks. Prisma is pinned to 7.x (Prisma 8 CLI drops `schema.prisma`/migrate); migrating is a deliberate decision, not a dependency bump.

### AD-3 — Stock invariant, locking and movement ledger [ADOPTED]

- **Binds:** stock, orders, catalog; FR-10, FR-20, FR-22, FR-32, FR-33, FR-36, NFR-2
- **Prevents:** overselling under concurrency; negative stock; untraceable stock changes; a restore applied twice
- **Rule:**
  - Quantities: `StockLevel.onHand` per (variant, stockroom); the reserved count lives in `VariantStock(variantId PK, reserved)`, owned by `stock` (not on catalog's `Variant`). Available to shoppers = sum(onHand over stockrooms) - reserved (FR-22). Invariant: `reserved <= sum(onHand)`.
  - Every stock write (reserve, release, deduct, restore, adjust, transfer) first takes the `VariantStock` row lock (`SELECT ... FOR UPDATE`) so all writers of one variant serialise; an order locks its variants in ascending id order (no deadlocks between multi-line orders). Then one guarded atomic `UPDATE ... WHERE <guard>` in the same transaction, checked by affected-row count; never read-then-write in application code.
  - Guards: reserve requires `sum(onHand) - reserved >= qty`; deduct requires `onHand >= qty` at the chosen stockroom (and releases the same qty of `reserved`); release requires `reserved >= qty`; `adjust` and `transfer_out` require `sum(onHand) after the change >= reserved` (a transfer is neutral on the sum but still locks).
  - `OrderLine.stockState` enum (`none`, `reserved`, `deducted`, `restored`), written only by `stock` in the same transaction as the movement. Transitions are guarded updates: placement `none -> reserved`; release `reserved -> none`; confirm `reserved -> deducted`; restore `deducted -> restored`. Each is `WHERE stockState = <from>`; zero rows affected is a rejected no-op, so a restore or release can never happen twice. `restored` is terminal. The column is created with `OrderLine` (Story 4.3, `orders` migration) following the contract written in Story 2.5; `stock` exposes order-level methods `reserve`/`releaseOrder`/`deductOrder`/`restoreOrder`, each running in the caller's transaction over lines in ascending `variantId`. `deductOrder` fails the whole order with a typed shortage if any line fails; `restoreOrder` returns each line to the stockroom named by that line's `deduct` movement (the origin), so a later stockroom deactivation does not matter.
  - Only the `stock` module writes `StockLevel`, `VariantStock`, `StockMovement`. Every change writes an append-only `StockMovement` (type, variant, stockroom (null for reserve/release), qty (always positive; type gives direction, and for `adjust` the direction is carried by `onHandBefore`/`onHandAfter`, both nullable and null for `reserve`/`release`), order id if any, actor, reason, timestamp) in the same transaction. Movements are never updated or deleted (a DB trigger or revoked privilege blocks UPDATE/DELETE, proven by a test). Every variant has a `VariantStock` row: backfilled, and created by `stock` when `catalog` creates a variant. A manual adjust is an all-or-nothing change set with an `expectedOnHand` check per pair (stale value is a 409) and a required reason. A stockroom with `onHand > 0` cannot be deactivated, and a variant holding `onHand` or `reserved` cannot be removed.
  - Movement types: `reserve`, `release`, `deduct`, `restore`, `transfer_out`, `transfer_in`, `adjust` (admin/staff manual edit, reason required).
  - A transfer is two movements in one transaction (FR-32); a transfer started from the confirm-shortage dialog is a separate transaction from the confirm, so the reservation stays. A DB CHECK (hand-written in the migration) enforces `onHand >= 0` and `reserved >= 0`.
  - Drift check: job `stock.drift-check` nightly (02:00 Africa/Accra, `singletonKey`) verifies per variant `reserved == sum(qty of OrderLines with stockState 'reserved')` and per (variant, stockroom) `onHand` against the sum of its `StockMovement` rows, in one read-only repeatable-read transaction with no locks. A mismatch publishes a `stock.drift` admin event (ids only), one `notifications` message per alert recipient and a Sentry event, at most once a day per mismatch set; a clean run writes one log line. The same invariant is a shared test helper asserted after every stock/order concurrency test.
  - Required tests: N concurrent orders for the last unit yield exactly one success; reserve versus adjust race; two multi-line orders with crossed line order; double restore is a no-op.

### AD-4 — Money in integer pesewas [ADOPTED]

- **Binds:** all modules, API, frontend; FR-9, FR-19, FR-34
- **Prevents:** float rounding errors; currency formatting divergence
- **Rule:** All money is an integer count of pesewas (GHS minor unit) in database columns (`Int`/`BigInt` named `*Pesewas`), domain code, and API JSON (`amountPesewas`). No decimals, no floats. Only the Angular presentation layer formats GH₵ (en-GH). Conversion to Paystack amounts needs no scaling (Paystack GHS uses pesewas). Cedi rounding (AD-9) is the only place amounts are rounded, and it rounds to a whole multiple of 100 pesewas.

### AD-5 — Payments ledger and webhook rules [ADOPTED]

- **Binds:** payments, orders; FR-8, FR-15, FR-19, FR-26, FR-34, NFR-3, NFR-7
- **Prevents:** orders marked paid on a forged or replayed event; payment status drifting from the money actually received; real money dropped
- **Rule:**
  - `PaymentEntry` is an append-only ledger: kinds `online_payment`, `deposit`, `manual_paid`, `cash_collected`, `momo_collected`, `refund`; fields: orderId, kind, `amountPesewas` (> 0), `method` (`cash`, `momo`, `paystack`; `cash_collected` needs cash, `momo_collected` needs momo), `providerReference`, `recordedByUserId` (null for system), `note`, `createdAt`, plus nullable `msisdn` (E.164, the number that paid or was paid back), `purpose` (`full`/`deposit`, manual entries) and `occurredOn` (date, refunds). Entries are never edited (a DB trigger blocks UPDATE and DELETE); a correction is a new compensating entry. Partial unique indexes: one `online_payment`/`deposit` entry per `providerReference` for method `paystack`, and one `refund` entry per order. Delivery collections are recorded by `orders` through `payments.recordCollections(orderId, items, actor, tx)` (one cash and/or one momo entry).
  - Payment status (unpaid, part-paid, paid, refunded) is derived, never stored: `payments.getSummary(orderId, orderTotalPesewas)` is a pure derivation over ledger sums (net of `refund` entries; overpayment is `paid`; `unpaid` means net 0; `refunded` when any `refund` entry exists) that `orders` calls when it displays, gates (AD-8) or audits; lists use one batch `getSummaries`, never a call per row. `payments.hasLedgerEntries(orderId)` is true when any entry exists or a non-invalidated link exists (AD-23). After the webhook job records an entry it enqueues `payment.recorded`, consumed by `orders` for the AuditLog row and admin alert (single writer).
  - `PaymentLink` (payments): order id, opaque unique reference, `purpose` (`full`/`deposit`), `amountPesewas` snapshot taken at issue, currency GHS, status (`issued`, `sent`, `expired`, `invalidated`), `authorizationUrl`, `expiresAt`, `sentAt`, `paidAt`, `invalidatedReason`, creator. Lifecycle rules are AD-23. Only an admin- or staff-issued link exists; the shopper's confirmation page shows "Pay now" only once a link exists and never marks anything paid from query params (it reads the ledger).
  - Webhook intake: NestJS is created with `rawBody: true`; the handler uses `req.rawBody`. Header `x-paystack-signature` must equal the hex HMAC-SHA512 of the raw body keyed with the Paystack secret key (no separate webhook secret; test and live key sets per environment), compared with `crypto.timingSafeEqual`, and is checked before any JSON parse or DB write; failure is 401 with no side effect. The handler inserts a `WebhookEvent` row (raw payload, event type, reference, receivedAt, processedAt) with unique `(provider, reference, event type)`, `ON CONFLICT DO NOTHING` (key falls back to `data.id`, then a SHA-256 of the raw body), enqueues `payment.process-webhook` (singleton on the event id) and returns 200 immediately; a replay is a 200 no-op, a replay of an unprocessed event re-enqueues, and an enqueue failure after insert returns 500 so Paystack retries. Only `charge.success` is processed; other events are stored, marked processed and 200. The route is also exempt from the CSRF header check and rate-limited at about 300/min/IP.
  - The job re-verifies via the Paystack API (status, currency GHS, reference matches an issued link, amount equals the link's snapshot). The ledger gets at most one `online_payment`/`deposit` entry per `(provider, reference)` (unique, `ON CONFLICT DO NOTHING`). Only this job (or the reconciliation job, same path) may create those entries; `method` is `paystack`, `msisdn` is the payer number when Paystack returns one, the link's `paidAt` is set in the same transaction, `recordedByUserId` is null. Paystack call failure throws so pg-boss retries (5 attempts, backoff); after the last, an attention event `verify_failed` is raised and the event stays unprocessed for reconciliation. A non-success status adds no entry.
  - A verified successful charge for a known reference is always ledgered, even after link expiry or on a cancelled or already-paid order or on an amount mismatch; such cases carry a `flag:` text in the entry note (`amount_mismatch`, `link_expired`, `already_paid`) and raise an admin alert so a manual refund can follow. Money is never dropped. Two cases are not ledgerable and only alert: a non-GHS currency and a reference that matches no link. After recording, the job enqueues `payment.recorded` (order id, entry id, flags); `payments` never calls `orders`.
  - Reconciliation: daily job `payment.reconcile` (03:00 Africa/Accra, registered once at boot) verifies every link in `sent` state older than 30 minutes with `paidAt` null, links `expired`/`invalidated` in the last 7 days with no ledger entry for their reference, and any unprocessed `charge.success` event, through the same idempotent record path, so a missed webhook self-heals; one failing reference never stops the run, and a recovery raises an attention event. Manual mark-paid stays as last resort.
  - Manual mark-paid (deposit or full) is a recorded `manual_paid` entry (who, when, required note, `purpose`); the server computes the amount (full: outstanding balance; deposit: deposit amount less deposit received), never the client; `method` is `paystack` [ASSUMPTION: it records money that arrived through Paystack]; it invalidates every open link and enqueues `payment.recorded`; refused on a cancelled order or a zero balance; admin-only (enforced server-side, hidden from staff UI) and audit-logged.
  - Paystack is called only behind a `PaymentProvider` interface inside `payments` (exactly `createLink`, `verify`, `resolve`; 10 s timeout, no in-call retry; a `FakePaymentProvider` for tests; no test calls Paystack by default). Paystack needs an email and guests have none, so the link is created with a synthetic address built from the customer's number and the shop domain, and no name, phone or address goes into Paystack metadata ([OPEN] whether Paystack accepts it for MoMo). A failed or abandoned payment adds no entry and leaves the order unpaid, not cancelled.
  - Webhook endpoint is excluded from session auth, rate-limited generously, and never trusts query/body amounts.
  - Refunds are manual MoMo in v1: the refund is a recorded `refund` entry (method `momo`, `msisdn` = payout number, `occurredOn` = date paid, amount), not an API call, recorded only on a `cancelled` order and only by the admin. The amount is the server-computed `refundAmount` (AD-7); the client sends no amount, an entry that differs is rejected, and the one-refund-per-order index rejects a second (partial refund and correction are not supported in v1, [OPEN]). A cancelled order that later receives a payment is refundable the same way. In the daily money view a refund is a negative line under `momo` (the method it was paid back with) on the day it was recorded.

### AD-6 — Order and payment state machines [ADOPTED]

- **Binds:** orders, payments, stock; FR-16..19, FR-22, FR-26, FR-33, FR-34, FR-36, NFR-8
- **Prevents:** invalid status jumps; stock effects scattered across modules; unaudited changes
- **Rule:** Order status and payment status are separate. Order status changes only through the `orders` state machine (a pure transition table in `orders/domain/`), which rejects any pair not listed, applies the stock effect by calling `stock` in the same DB transaction, and writes an `AuditLog` row (actor, from, to, reason, timestamp). The service takes a row lock on `Order` (`SELECT ... FOR UPDATE`), checks the table, role and an optional `expectedStatus` (mismatch: 409 `order_state_changed`; unlisted pair: 409 `invalid_transition`), runs the registered stock effect and writes the audit row in one transaction; a transition with no registered effect rejects (501) so no route can move an order before its stock logic exists. A guard registry runs before a transition (the deposit gate, AD-8, registers there). `unreachable` is a timestamp flag on the order (`unreachableAt`, set by admin/staff, FR-17), not a status. `held` is a disposition on a failed order (`heldAt`). A `failed` order with no `heldAt` is shown as "awaiting admin decision" until the admin holds or returns it; staff can mark an order failed but only the admin decides hold versus return to stock (and re-delivery).

  | From | To | Who | Stock effect (`OrderLine.stockState`) |
  | --- | --- | --- | --- |
  | (placement) | new | shopper | `reserve` per line against total (`none -> reserved`); fails the whole order if any line fails (FR-10); idempotent on `placementKey` (AD-22) |
  | new | confirmed | admin/staff | choose origin stockroom (FR-33); `release` + `deduct` per line (`reserved -> deducted`); if short, reject with prompt to transfer or choose another (FR-36) |
  | new | cancelled | admin/staff | `release` (`reserved -> none`) |
  | new (unreachable flag, 7 days) | cancelled | system job | `release` (FR-17) |
  | confirmed | dispatched | admin/staff | none; deposit gate first when it applies (AD-8); allowed with no delivery price set ([OPEN]) |
  | dispatched | confirmed | same user who dispatched, within 30 s, reason `undo` | none; [OPEN] provisional row, see below |
  | confirmed | cancelled | admin/staff | `restore` to origin (`deducted -> restored`) |
  | confirmed (unreachable flag, 7 days) | cancelled | system job | `restore` to origin (FR-17) |
  | dispatched | delivered | admin/staff | none; records collected amount for pay-on-delivery (FR-26) |
  | dispatched | failed | admin/staff | none (goods with the rider) |
  | failed | dispatched | admin | none (re-delivery; allowed only when `heldAt` is set; clears `heldAt` and `failedAt`; the guard registry, so the deposit gate, runs again) |
  | failed | cancelled | admin (refund is admin only) or system job | `restore` to origin, one atomic transition with reason `return`, `refused-to-pay`, `admin`, or `hold-expiry` (system, 7 days after `heldAt`, FR-18) |

  `hold` is `heldAt` set on a `failed` order by admin only (no status change, no stock effect); it is not a transition. `delivered` and `cancelled` are terminal. The `dispatched -> confirmed` undo row is provisional [OPEN]: the stories add it (one-time, same actor, 30 s, no stock or money effect) to satisfy UX-DR44, and `delivered` is deliberately not undoable because the ledger has no cash reversal; keep or drop on the owner's answer (Open Questions). Order columns the machine reads or writes: `originStockroomId` (set at confirm, FK to stockrooms), `unreachableAt`, `failedAt`, `failureReason` (`refused_to_pay`, `not_available`, `other`), `heldAt` (timestamps truncated to milliseconds so job tokens compare exactly). Any transition out of `new`/`confirmed` other than the 7-day job clears `unreachableAt`; `new -> confirmed` keeps it. A customer cancel while `dispatched` has no transition: it goes `dispatched -> failed -> cancelled`. The unreachable flag can be set only on `new` and `confirmed` orders. Restore and release cannot repeat because each is a guarded `stockState` transition (AD-3).

  Payment status: `unpaid` (net ledger sum = 0), `part-paid` (0 < sum < total, deposit), `paid` (sum >= total), `refunded` (any `refund` entry exists; refunds are only recorded on cancelled orders). It is derived (AD-5); every change is audit-logged by `orders` on `payment.recorded`.

```mermaid
stateDiagram-v2
  [*] --> new: place order (reserve)
  new --> confirmed: confirm (release + deduct)
  new --> cancelled: cancel or 7d unreachable (release)
  confirmed --> dispatched
  dispatched --> confirmed: undo within 30 s, same user [OPEN]
  confirmed --> cancelled: cancel or 7d unreachable (restore)
  dispatched --> delivered
  dispatched --> failed
  failed --> dispatched: re-deliver
  failed --> cancelled: return, refused, admin cancel or 7d hold expiry (restore)
  delivered --> [*]
  cancelled --> [*]
```

### AD-7 — Pure money rules: deposit and refund [ADOPTED]

- **Binds:** payments, orders; FR-19, FR-34
- **Prevents:** deposit or refund amounts computed differently in admin UI, API and jobs
- **Rule:** Deposit and refund are pure functions in `payments/domain/` (no I/O, no clock beyond arguments), unit-tested with table cases, and used by every caller; the frontend displays API-provided amounts and never recomputes. Rounding comes from `shared/money` (AD-9).
  - `depositRequired(itemTotalAfterDiscount, isNewCustomer, paymentChoice, { thresholdPesewas })`: true only for pay-on-delivery, new customer, and item total after discount (before delivery) >= GH₵500 (50000 pesewas). Threshold and percent are read from `settings` by the caller (keys `deposit.thresholdPesewas`, `deposit.percent`; defaults 50000 and 30) and passed in, which keeps the functions pure. `isNewCustomer` is computed by `orders` (the customer, same phone, has no `delivered` order other than the one assessed, via a query exposed by `orders`) and passed in; `customers` never reads order tables. Concurrent orders from one new phone are both new (conservative, accepted). An online-pay order never needs a deposit.
  - `depositAmount(orderTotal, { percent }) = roundCedi(percent% x orderTotal)`, order total = items - discount + delivery fee (the fee is known when the link is sent).
  - `refundAmount({ netPaidPesewas, itemsTotalPesewas, riderWentOut })` is one pure function returning the breakdown (`itemsPaid`, `deliveryPaid`, `deduction`, `deliveryRefunded`, `deliveryKept`, `refund`). Amounts paid are allocated to items first, then delivery: `itemsPaid = min(netPaid, itemsTotal)` (items total after discount, before delivery), `deliveryPaid = netPaid - itemsPaid`. `deduction = roundCedi(5% x itemsPaid)`. `refund = itemsPaid - deduction + (riderWentOut ? 0 : deliveryPaid)`; delivery is refunded in full when the rider did not go out and kept when the rider did. Rounding applies to the deduction only; the refund is the exact remainder. A deposit on a cancelled part-paid order uses the same function (the deposit counts against items first). Worked example: items 420, delivery 25, paid 445: deduction 21; refund 424 if the rider did not go out, 399 if the rider went out.
  - The server computes the expected refund and the admin never free-types it (AD-5 rejects a different amount); a refund preview endpoint returns the same breakdown, defaulting `riderWentOut` to true when the order has `failedAt`. Only the admin role may preview or record a refund.
  - The deposit amount and the `depositRequired` result are snapshotted on the order once, when admin/staff request the deposit (`depositRequired`, `depositAmountPesewas`, `depositRequestedAt`; a guarded `WHERE depositRequestedAt IS NULL`), which also issues the `deposit` link for the amount less any deposit already received; later changes to customer status, discount, delivery fee or settings do not alter the snapshot. The deposit amount needs a delivery fee, so a request without one is refused. Delivery fee (`deliveryFeePesewas`, null = unknown, 0 to 1,000,000 pesewas [ASSUMPTION: sanity cap]): the order total is shown as "before delivery" while null. Edits: allowed to admin/staff while no ledger entry and no open link exist; afterwards only through the admin-only adjust route (AD-23). A deposit or payment already received stands and the balance is recomputed from the new total; a new total below the net paid triggers no automatic refund ([OPEN]). A `POST /orders/deposit-note` endpoint tells checkout whether to show the deposit note from the cart alone and never looks up the phone, so it cannot reveal returning-customer status.
  - Order total is one function of stored fields (`items - discount + fee`), never stored twice; `OrderLine.unitPricePesewas` and the applied discount amount and code are stored at placement and never recomputed.

### AD-8 — Deposit gate on dispatch [ADOPTED]

- **Binds:** orders, payments; FR-34
- **Prevents:** dispatching a deposit-required order without the deposit
- **Rule:** The `confirmed -> dispatched` transition (and the `failed -> dispatched` re-delivery) requires, when the order's snapshotted `depositRequired` is true, that the sum of its `deposit` entries plus `manual_paid` entries with purpose `deposit`, less refunds, is `>= depositAmountPesewas`. When no snapshot exists yet the gate evaluates `depositRequired` live from current settings, so a qualifying order cannot be dispatched merely because nobody requested the deposit; if the amount cannot be computed because the delivery fee is unset, dispatch is refused. Part-paid status alone, and a full `online_payment` on a pay-on-delivery order, do not satisfy it. No waiver exists ([OPEN]). Violations are rejected by the state machine (a registered guard, AD-6), not the UI.

### AD-9 — Rounding

- **Binds:** all money code; FR-19, FR-34
- **Prevents:** off-by-pesewa totals across callers
- **Rule:** One function `roundCedi` in `shared/money` rounds to the nearest whole cedi (multiple of 100 pesewas), half rounds up. It is applied only to the refund deduction (AD-7) and the deposit amount, never to a final refund or to totals. Percent discount rounding is open (Open Questions). The deposit uses the same whole-cedi rounding (user decided, epics step 1).

### AD-10 — Notification module with channel adapters [ADOPTED]

- **Binds:** notifications and every module that sends messages; FR-12, FR-15, FR-37, FR-38
- **Prevents:** provider calls scattered across modules; lost messages; dev sending real messages
- **Rule:** Other modules call `NotificationsService.send(templateKey, recipient, params)` only; none imports a provider SDK. Channels are adapters behind one `ChannelAdapter` interface: `whatsapp` (Cloud API, approved templates; business-initiated messages need templates), `sms` (Ghana provider), `email` (order copy, FR-12), `stub` (dev/test, writes to a log and an in-memory outbox; boot check fails if `stub` is enabled in production). Channel selection and fallback order are configured in `settings`/env; adapter in use per environment is env config. Delivery is queued (AD-11) with retry and a `NotificationLog` row per attempt (`templateKey`, `channel`, masked `recipientRef`, `status` queued/sent/failed, `attempt`, `errorSummary`; message bodies and codes are never persisted). WhatsApp goes first, SMS is the fallback (trimmed to one 160-character message), and the email copy is sent as its own copy regardless. A failure after the last channel is logged and sent to Sentry, never thrown into the caller's request. `notifications` also owns the `AdminEvent` table behind the admin feed (AD-12) and a read-only method exposing send attempts for an order (channel used, failures). Templates seen so far: `order.new`, `payment.link`, `stock.drift`, auth codes; WhatsApp template wording needs approval ([OPEN] lead time). Click-to-chat `wa.me` links are the manual fallback shown in the admin UI, generated by `notifications`. Auth codes (login, reset) go through the same module over WhatsApp or SMS (AD-13). Callers never let a notification failure fail or delay their own transaction (the order is stored first).

### AD-11 — pg-boss for background jobs [ADOPTED]

- **Binds:** all modules needing async or timed work; FR-12, FR-15, FR-17, FR-18, FR-29
- **Prevents:** a second infrastructure dependency; jobs running outside transactions or twice
- **Rule:** pg-boss on the app's PostgreSQL, no Redis; workers run in the long-running API process. Handlers are idempotent, live in the owning module, and call other modules only via service interfaces. Jobs:

  | Job | Owner | Behaviour |
  | --- | --- | --- |
  | `order.unreachable-cancel` | orders | 7 days after the unreachable flag: cancel a `new` order (release) or a `confirmed` order (restore). Carries the `unreachableAt` it was scheduled for; no-op if the flag is cleared, changed, or status is no longer `new`/`confirmed` |
  | `order.held-return` | orders | 7 days after `heldAt`: cancel the `failed` order and restore. Carries `heldAt`; no-op if `heldAt` changed or was cleared (re-delivery) |
  | `payment.link-expire` | payments | 24 hours after link issue, payload `{ linkId, expiresAt }`: mark link expired only if still `issued`/`sent`, unpaid and `expiresAt` matches; admin can resend (a later payment is still ledgered, AD-5) |
  | `payment.process-webhook` | payments | verify with Paystack and ledger the entry (AD-5) |
  | `payment.recorded` | payments | enqueued after a ledger entry is recorded; consumed by `orders` (audit row, admin events, attention alerts) |
  | `payment.reconcile` | payments | daily 03:00 Africa/Accra: verify open and recently expired links and unprocessed events against Paystack (AD-5) |
  | `order.unopened-flag` | orders | 30 minutes after placement (`singletonKey` = order id): if `firstOpenedAt` is null (set once by the admin order-detail read) and `unopenedFlaggedAt` is null, set `unopenedFlaggedAt` and publish `order.unopened`; the 24-hour stale-`new` flag is computed from `createdAt` at read time, not a job |
  | `stock.drift-check` | stock | nightly 02:00 Africa/Accra: reserved-versus-lines and onHand-versus-movements check (AD-3) |
  | `customer.purge` | customers | not built; added only if the owner's retention decision chooses an automated purge (anonymise, not delete) |
  | `media.process-photo` | media | 3:4 crop and compress, write variants to S3 |
  | `notification.send` | notifications | send with retry and backoff, record attempts |

  Schedules are in Africa/Accra (UTC+0, no DST). Timers are scheduled at the triggering event, carry the state token they were scheduled for (`unreachableAt`, `heldAt`), and re-check current state on execution, so a changed or re-set order is a no-op.

### AD-12 — Admin alerts by polling [AMENDED: SSE removed]

- **Binds:** orders, notifications, admin frontend; FR-12
- **Prevents:** long-lived connection infrastructure; alerts that keep sessions alive
- **Rule:** No SSE or websockets. The admin client polls an authenticated `GET /admin/events?since=<cursor>` (admin and staff, `no-store`) every 15 seconds, pausing while the tab is hidden and backing off to 60 seconds after consecutive failures, never stacking requests. Events live in `admin_events` (`AdminEvent`, owned by `notifications`; UUID v7 `id` is the time-ordered cursor, `type`, nullable `orderId`, `createdAt`; no name, phone, address or amount column), written only through `AdminEvents.publish`. Types: `order.new`, `order.unopened`, `payment.received`, `payment.attention`, `stock.drift`; a later type is a migration and clients ignore unknown types. The response is ascending, at most 50 per call, with `nextCursor`, `hasMore` and `unopenedCount`; a call without `since` returns no events and the head cursor, so a page load never replays history. The client fetches a new order's card data from a separate read that does not mark the order opened. The WhatsApp message to the owner (FR-12) and the in-app badge carry urgent notice. Polling requests do not advance the session idle timer (AD-13).

### AD-13 — Auth, sessions and roles [ADOPTED]

- **Binds:** identity, every controller; FR-25, FR-37, FR-38, NFR-3
- **Prevents:** unprotected endpoints; client-trusted roles; sessions that outlive idle time; owner lockout
- **Rule:**
  - Server-side sessions stored in PostgreSQL (`Session`), carried by an HTTP-only, Secure, SameSite cookie. No JWT.
  - Login = email or phone + password (hashed with argon2id or bcrypt), then a one-time code as second step sent by notifications over WhatsApp, with SMS as the configured fallback channel (also selectable when WhatsApp is down or unapproved). Password reset by the same code channels (FR-37). Dev/staging print the code to the log (stub adapter). Codes live in `auth_codes` (`AuthCode`, owned by `identity`: `userId`, `purpose` login|reset, `codeHash`, `expiresAt`, `attempts`, `consumedAt`, `createdAt`; stored hashed, single use, at most one active code per user and purpose, a new code invalidates the previous one, attempt limit invalidates it). Password verification issues no session: it returns a short-lived, single-purpose, server-side pending-login token plus the masked phone; only a correct code creates the `Session`. Login failures return one identical 401 for unknown identifier, wrong password or deactivated user. Resend is throttled (30 s).
  - Staff accounts are created by the admin with an initial password shared in person; `users.mustChangePassword` (boolean, default false, set only by staff creation in the identity user-management flow) puts the session in a restricted state at first sign-in: every other route and API call is refused until a new password is chosen. All password setting (reset, forced change, staff creation) goes through one shared `identity` password-rule validator (minimum length from config, not equal to the current password). Users are never hard-deleted; deactivation revokes the user's sessions at once, and the last active admin cannot be demoted or deactivated.
  - No public sign-up. The first admin is created by a one-time CLI command (`create-admin`, credentials from prompt/env). Documented emergency reset: a developer-run `reset-admin` CLI on the server, audit-logged.
  - Idle timeout 30 minutes, enforced server-side. Only user-initiated requests (marked with an `X-User-Activity` header) and `POST /auth/keepalive` ("Stay signed in") advance sliding `lastSeenAt`; polling (AD-12) does not. The client shows the 2-minute warning from the same expiry value. Login lockout 15 minutes after repeated failures [ASSUMPTION from UX]; lockout and code-attempt counters are stored in the DB.
  - Roles `admin` and `staff`, enforced server-side on every route by a default-deny guard plus a per-route `@Roles` declaration; routes with no declaration are rejected. Hiding UI items is cosmetic only. Admin-only (decided in the stories): money totals in the daily view (the `money` key is omitted from a staff response, not zeroed, and a test compares keys), refund preview and refund, manual mark-paid, delivery-fee adjust after a payment or link, the failed-delivery decision (hold, return, re-deliver), and the settings-hub screens (users, settings, stockrooms, delivery areas, discount codes, homepage, lookbook, newsletter list and export). Admin and staff: orders inbox and detail, delivery price (first set), confirm, cancel, dispatch, deliver, fail, unreachable, payment link send and resend, deposit request, products, stock adjust and transfer; the paid/unpaid badge and one order's own collection entries are not money totals and staff see them. The full matrix stays [OPEN] and lives in one shared place; routes are declared `@Roles` per this list until confirmed.
  - CSRF: SameSite cookie plus a custom-header check on state-changing requests (requires storefront, admin and API on one site, AD-17).
  - Shoppers are anonymous; storefront checkout uses no session.

### AD-14 — REST, OpenAPI, generated client [ADOPTED]

- **Binds:** backend controllers, frontend data access
- **Prevents:** hand-written, drifting API clients and types
- **Rule:** REST over JSON under `/api/v1`. The backend is the source of truth: `@nestjs/swagger` generates OpenAPI committed to the repo; the Angular API client and types are generated from it into `Frontend/src/app/api-client/` and never hand-edited. CI fails if the committed spec or client is stale. Errors use one envelope `{ code, message, details? }`. Lists use cursor pagination ("load more").

### AD-15 — One Angular app, two lazy route groups, SSR on storefront only [ADOPTED]

- **Binds:** Frontend; FR-1..6, NFR-1
- **Prevents:** admin code in the storefront bundle; SSR leaking admin or stale stock data
- **Rule:**
  - One Angular app. Route groups `''` (storefront) and `/admin` (admin) are separate lazy-loaded routes; admin code is not in the storefront initial bundle (NFR-1: initial JS under 200 KB gzipped).
  - SSR (or prerender) runs on storefront routes only; `/admin/**` is client-rendered (render mode `Client`). The SSR server is part of the Angular deployment (a second Node process).
  - SSR renders per-route title, description and Open Graph tags (FR-6) and emits a sitemap.
  - **Stock availability freshness, two tiers.** Display tier (cards, size filter, "Sold out" tag, product page sizes, JSON-LD `availability`): `inStock` and per-size flags come from a no-store query, at most 60 s stale; the SSR server fetches them per request, so the HTML is never shared-cached and first paint matches reality. No response carrying availability has `Cache-Control: public`; until the CDN decision (hosting) every storefront HTML response and every catalog, content and order API response is `no-store`. SSR calls the API at `API_INTERNAL_URL` and forwards no cookies, authorization or shopper-identifying headers; the HTTP transfer cache only dedupes hydration requests. The public share and sitemap origin is `SITE_URL`; the storefront also serves a `/privacy` page (owner text, linked from footer, checkout and newsletter forms, included in the sitemap). Transactional tier (cart quantity cap, place order): always the AD-3 server check. Sizes carry a normalised `sizeKey` (trim, case-fold) for filtering.
  - Spartan.ng + Tailwind for UI (user-fixed).

### AD-16 — Media in S3-compatible storage [ADOPTED]

- **Binds:** media, catalog, content; FR-21, FR-27, FR-28, FR-29
- **Prevents:** provider lock-in; heavy images blocking requests; inconsistent aspect ratios
- **Rule:** Photos live in S3-compatible object storage behind a `MediaStorage` interface in `media` (MinIO locally; provider chosen with hosting). The client resizes before upload; upload goes via presigned URL, then `media.process-photo` produces the 3:4 crop and compressed variants. Other modules store media ids and ask `media` for URLs. DB holds metadata only. The bucket is private for originals; served variants are public-read or signed, per provider.

### AD-17 — Environments, config, migrations, secrets [ADOPTED]

- **Binds:** Backend, Frontend, ops
- **Prevents:** config drift between environments; secrets in git; unreviewed schema changes
- **Rule:** Local run is Docker Compose (PostgreSQL + MinIO). Production is the same containers; the hosting provider is undecided and the design stays cloud-agnostic, but the choice must meet these hard requirements: (1) long-running Node processes for the API with pg-boss workers and the Angular SSR server (no serverless or request-scoped hosts); (2) one same-site origin for storefront, admin and API (reverse proxy: `/api` to NestJS, the rest to SSR) so SameSite cookies and CSRF (AD-13) hold; (3) PostgreSQL with point-in-time recovery (AD-21); (4) a region or CDN with acceptable latency from Ghana for NFR-1; (5) stable outbound access to Paystack, WhatsApp and SMS. Configuration is env-var-only, validated at boot (fail fast on missing or invalid values), through one typed config service; no `process.env` outside it. Prisma migrations (including hand-written SQL inside them) are committed, reviewed, and run at deploy before the new version serves traffic; no manual schema edits. Secrets (Paystack secret key, which also signs webhooks, per environment; WhatsApp token, SMS key, S3 keys, session secret, Sentry DSN) never enter the repo; `.env.example` lists names only. Names the stories added: `SHOP_NAME`, `SITE_URL`, `API_INTERNAL_URL`, `ADMIN_BASE_URL`, `ORDER_ALERT_EMAIL` (optional), `TURNSTILE_SITE_KEY`/`TURNSTILE_SECRET_KEY`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_BASE_URL`, `PAYSTACK_SANDBOX_TESTS`, plus WhatsApp/SMS/email credentials and template names; boot fails when `NODE_ENV=production` and the Paystack key is not `sk_live_`, or outside production and it is. A missing Sentry DSN is a boot error only in production. `Backend/cli/` holds `create-admin`, `reset-admin` and `replay-paystack-webhook` (signs with the test key, refuses a live key). Runbooks, audits and decision records live under `docs/` (`runbook/`, `audits/`, `decisions/`). Staging is optional pending hosting.

### AD-18 — Security controls [ADOPTED]

- **Binds:** all API modules; FR-39, NFR-3, NFR-4
- **Prevents:** unvalidated input; abuse of public endpoints; PII in logs
- **Rule:** Global DTO validation (`class-validator`, whitelist, forbid unknown) on every endpoint; Ghanaian phone numbers normalised to one canonical form at the edge (FR-7). Rate limits on login, OTP/code send and verify, checkout, order lookup, public order page, newsletter sign-up. Cloudflare Turnstile token verified server-side on checkout (FR-39), after the placement-idempotency check so a retry is never blocked; if the challenge cannot load or fails, the fallback is stricter rate limiting plus phone confirmation by the boutique, never a silent block of a real shopper, and the order records `orders.botCheck` (`passed` or `fallback`). HTTPS only, secure headers. PII (name, phone, address, landmark) and secrets (`publicToken`, discount code, session id, codes, payer numbers) are masked in logs and Sentry events by a shared redactor (also run in Sentry `beforeSend`); notification recipients are stored masked; the data-retention period is [OPEN] (Open Questions). No card data is stored or touched. Authorisation is by AD-13 only.

### AD-19 — Audit log [ADOPTED]

- **Binds:** orders, payments, stock, identity, settings; NFR-8
- **Prevents:** unattributable status, price, refund, or role changes
- **Rule:** An append-only `AuditLog` (actor, action, entity, entity id, before/after summary, reason, timestamp) is written in the same transaction as the change for: order status changes, delivery price changes, discounts applied, refunds, manual mark-paid, stock adjustments and transfers, user and role changes, settings changes. Written through one shared helper; never updated or deleted by application code (a DB trigger blocks UPDATE and DELETE). `before`/`after` never carry password hashes, codes or tokens. Order history is read from it by entity as plain-language summaries.

### AD-20 — Testing priorities [ADOPTED]

- **Binds:** all
- **Prevents:** effort on low-risk code while money and stock paths break
- **Rule:** Highest priority, in order: (1) stock, including the concurrent tests in AD-3; (2) payment ledger and webhook (valid and invalid signature, duplicate, expired-link payment, cancelled-order payment, amount mismatch, derived status; local dev uses a signed-payload replay script or tunnel); (3) order state machine (every allowed and a sample of forbidden transitions with stock effects, including the failed, held and unreachable-confirmed paths) and the pure deposit/refund/rounding functions (table cases incl. the 445 example). Then a few Playwright flows (UJ-1 order, admin confirm and dispatch, admin refund) with an axe accessibility check (NFR-5/6). Tests run against a real PostgreSQL (Compose), not mocks, for stock and ledger.

### AD-21 — Observability, backups [ADOPTED]

- **Binds:** Backend ops; NFR-7
- **Prevents:** silent failures; unrecoverable data loss
- **Rule:** Structured JSON logs with request id and PII masking; Sentry (free tier) on frontend and backend; `GET /health` (DB and queue reachable). Managed PostgreSQL with point-in-time recovery is the primary layer (hosting requirement, AD-17); daily PostgreSQL backups stored off the database host are the second layer, with a restore test run and recorded before launch and periodically after. Targets [ASSUMPTION]: RPO <= 15 minutes, RTO <= 4 hours. NFR-7 "never lost" means recoverable within the RPO, with Paystack payments also recovered by webhook inbox and reconciliation (AD-5).

### AD-22 — Checkout idempotency and order lookup [ADOPTED]

- **Binds:** orders, frontend checkout; FR-8, FR-11, UX checkout duplicate pattern
- **Prevents:** a retry or double tap creating two orders and double reservation; order data leaking through enumeration
- **Rule:** The client generates a UUID `placementKey` when the checkout form first renders (unique per submit attempt cycle); `Order.placementKey` is unique and `POST /orders` is idempotent on it: a repeat returns the existing order and reserves nothing again. After a checkout timeout the browser keeps the `placementKey`; resubmitting returns the existing order and the shopper sees its confirmation (no lookup by key or by phone alone). "Check my order" is a lookup by order reference plus phone number only (`POST /orders/lookup`, rate-limited, one identical generic response for not found or mismatch, so it is non-enumerable) returning minimal data (ref, status, item total). The public order page `/order/:ref` also requires an unguessable `publicToken` (random, issued at placement), shows no name, phone or address, and is rate-limited. The public reference stays a short code, distinct from the id: `OF-` plus a database sequence starting at 1001 (`OF-1042`, [ASSUMPTION: format and start from the UX examples]); being guessable, the reference alone never unlocks anything. `publicToken` is 32 random bytes (base64url) from a cryptographic source, unique, never derived from the id or reference, never logged; the public order response is `GET /orders/:reference?token=`, and an unknown reference or wrong token returns the identical 404. The idempotency check runs before any other validation that can fail on a retry; two concurrent requests with one key create one order (unique constraint decides); a repeat with a different cart returns the existing order unchanged. `Customer` holds only phone and `createdAt`; name and address live on the order snapshot. Placement is rate-limited per IP (repeats of an existing key do not count) with a stricter fallback tied to the bot check (AD-18).

### AD-23 — Payment link lifecycle and delivery-fee lock [ADOPTED]

- **Binds:** payments, orders; FR-15, FR-34
- **Prevents:** two payable links for one order; a link paying a stale total; the fee changing silently under a link or payment
- **Rule:** At most one open link (`issued` or `sent`, unexpired, unpaid) per order: issuing replaces the old one (`invalidated`, reason `replaced`) in the same transaction. A link is issued only for `new` or `confirmed` orders with a delivery fee, for the outstanding balance (`max(total - net paid, 0)`) snapshotted at issue; `purpose` is `full` or `deposit`; expiry is 24 hours and the expiry check also compares `expiresAt` with the clock, so a late job never leaves an expired link usable. Resend re-sends an open link unchanged or issues a new one for the current balance. `payments.invalidateOpenLinks(orderId, reason)` is called by `orders` (reasons `delivery_fee_changed`) and by manual mark-paid (`marked_paid`). Any non-invalidated link locks the delivery fee (`hasLedgerEntries`, AD-5); the only way to change the fee afterwards is `POST /admin/orders/:id/delivery-fee/adjust` (admin only, required reason, orders in `new`/`confirmed`/`dispatched`/`failed`, audit-logged, invalidates open links, not on `delivered`/`cancelled`). The shopper's "Pay now" and `POST /orders/:reference/pay?token=` exist only while an open link exists and return its snapshot amount; the return page `?payment=return` ignores the query string, re-reads the ledger-derived status every 3 s for up to 30 s, and never cancels the order.

### AD-24 — Personal data stays out of server drafts [ADOPTED]

- **Binds:** Frontend (checkout, admin editors, login); NFR-4
- **Prevents:** unsaved typing lost at session expiry; shopper or admin form data kept server-side without a retention rule
- **Rule:** Form drafts live in browser storage only, always wrapped in try/catch with an in-memory fallback. Checkout form data (not the discount result) and `placementKey` live in `sessionStorage`, cleared when an order is placed; the pending-login step state lives in `sessionStorage` (never passwords); admin editor drafts (product, photos, stock grid) are restored with the captured `version`/`expectedOnHand` so a stale draft is rejected with the normal 409, never applied blindly. No draft table exists.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming | Prisma models PascalCase singular, columns camelCase, tables mapped to snake_case plural; money columns suffixed `Pesewas`; modules kebab-case dirs; DTOs `XxxDto`; job names `module.action` |
| Data and formats | IDs are UUID v7 strings; public order reference is a short human-readable code, distinct from the id, with a separate unguessable `publicToken` (AD-22); timestamps UTC ISO-8601 (`timestamptz`); API field names camelCase; phones stored canonical E.164 (+233...); errors use the AD-14 envelope |
| State and cross-cutting | State changes only through the owning module service; transactions opened at the service use-case, passed to collaborators; domain events in-process after commit for non-critical reactions, pg-boss for anything that must survive a crash; logging via shared logger; config via config service; auth via guards |
| Frontend | Standalone components, signals for state, generated API client only, routes lazy per group; no business rules (money, deposit, refund, stock) computed in the client |
| Concurrency and settings | Admin editors of shared records (products, lookbook, homepage) carry an integer `version` or `updatedAt` token; a stale write is 409. Settings are a code-defined key registry (unknown key rejected), written only through the `settings` service with a `setting.changed` audit row. Shop-day boundaries are Africa/Accra calendar days |
| Errors and routes | Domain conflicts use stable 409 codes in the AD-14 envelope (`invalid_transition`, `order_state_changed`, `stock_conflict`, `deposit_required`, `delivery_fee_locked`, `refund_already_recorded`...); public routes are `@Public()`, admin routes `@Roles`; all admin and availability responses `no-store` |

## Stack

| Name | Version |
| --- | --- |
| Angular | 22.x (22.0.6 verified 2026-10) |
| NestJS | 11.x (11.1.x verified; v12 to be rechecked before scaffold) |
| Prisma | 7.x, pinned (not 8) |
| PostgreSQL | current supported major, pinned in Docker Compose at scaffold |
| pg-boss | current major at scaffold, pinned in lockfile |
| Spartan.ng + Tailwind CSS | current at scaffold, pinned in lockfile |
| Node.js | current LTS at scaffold |
| Docker Compose | PostgreSQL + MinIO for local |
| Paystack, WhatsApp Cloud API, Cloudflare Turnstile, Sentry | external services (HTTP APIs) |

## Structural Seed

```text
outfits-fashion/
  Frontend/                # Angular app: src/app/{storefront,admin,shared,api-client}
  Backend/
    prisma/                # schema.prisma, migrations
    src/modules/           # catalog stock orders payments notifications customers identity content media settings
    src/shared/            # money, ids, errors, config, audit, redaction
    openapi/               # committed generated spec
    cli/                   # create-admin, reset-admin, replay-paystack-webhook (+ sample payloads)
  docs/                    # runbook, audits (go-live checklist), decisions (hosting, retention)
  docker-compose.yml       # PostgreSQL + MinIO
  .env.example
```

Component and boundary view:

```mermaid
graph LR
  Shopper[Shopper browser] -->|SSR pages + API| Web[Angular app: storefront routes SSR]
  Staff[Admin / staff browser] -->|client-rendered /admin| Web
  Web -->|REST /api/v1, polling| API[NestJS modular monolith]
  API --> DB[(PostgreSQL: data, sessions, pg-boss queue)]
  API --> S3[(S3-compatible storage)]
  API -->|links, verify| Paystack[Paystack]
  Paystack -->|signed webhook| API
  API -->|templates| WA[WhatsApp Cloud API]
  API --> SMS[SMS provider]
  Web -->|token| Turnstile[Cloudflare Turnstile]
  API --> Sentry[Sentry]
```

Core data model (entities and key relations only; owning module in the table below):

```mermaid
erDiagram
  Product ||--o{ Variant : has
  Variant ||--|| VariantStock : "reserved count"
  Variant ||--o{ StockLevel : "per stockroom"
  Stockroom ||--o{ StockLevel : holds
  Variant ||--o{ StockMovement : logs
  Stockroom ||--o{ StockMovement : at
  Customer ||--o{ Order : places
  Order ||--|{ OrderLine : contains
  Variant ||--o{ OrderLine : sold_as
  Order ||--o{ PaymentEntry : ledger
  Order ||--o{ PaymentLink : issues
  PaymentLink ||--o{ WebhookEvent : "by reference"
  Order }o--o| DeliveryArea : "delivery guidance"
  Order }o--o| DiscountCode : uses
  Order }o--o| Stockroom : "origin stockroom"
  User ||--o{ Session : has
  User ||--o{ AuthCode : receives
  User ||--o{ AuditLog : acts
  Order |o--o{ AdminEvent : announces
  LookbookPage }o--o{ Product : tags
  LookbookPage ||--o{ LookbookPhoto : shows
  Media ||--o{ LookbookPhoto : file
  Product ||--o{ ProductPhoto : shows
  Media ||--o{ ProductPhoto : file
```

`NewsletterSignup`, `Setting` and `NotificationLog` stand alone (no relations; `AdminEvent.orderId` is nullable). `Order` snapshots contact and delivery details and carries: `reference`, `publicToken`, `placementKey`, `paymentChoice` (`pay_on_delivery`|`online`), discount snapshot (`discountCode`, `discountPesewas`), `deliveryFeePesewas` (nullable), `botCheck`, `firstOpenedAt`/`firstOpenedByUserId`/`unopenedFlaggedAt`, `originStockroomId`, `unreachableAt`/`unreachableMarkedByUserId`, `failedAt`/`failureReason`/`heldAt`, deposit snapshot (`depositRequired`, `depositAmountPesewas`, `depositRequestedAt`);  `Customer` is a phone identity (unique E.164; family sharing a phone shares returning status, accepted). Ownership: `catalog` Product, Variant, ProductPhoto reference; `stock` Stockroom, StockLevel, VariantStock, StockMovement, and the `OrderLine.stockState` column; `orders` Order, OrderLine (the `stockState` column excepted), discount-code logic and `AuditLog` reads via the shared helper (the table is the shared kernel's, AD-1); `payments` PaymentEntry, PaymentLink, WebhookEvent; `customers` Customer (unique phone, no name or address); `content` DeliveryArea, LookbookPage, LookbookPhoto, LookbookPageProduct, NewsletterSignup, homepage logic (its data stored as `settings` keys); `identity` User (incl. `mustChangePassword`), Session, AuthCode; `settings` Setting; `orders` also owns DiscountCode [ASSUMPTION: the PRD names no owner; it is pricing applied to orders]; `media` Media, upload metadata; `notifications` NotificationLog, AdminEvent.

## Capability → Architecture Map

| FR / NFR | Owning module(s) | Governed by |
| --- | --- | --- |
| FR-1, FR-5, FR-28 | content, catalog, Frontend storefront | AD-15 |
| FR-2, FR-3, FR-20, FR-21 | catalog, stock (availability) | AD-3, AD-15 |
| FR-4, FR-7, FR-8, FR-9, FR-10, FR-11, FR-39 | orders, customers, catalog, stock | AD-3, AD-6, AD-18, AD-22, AD-24 |
| FR-6 | Frontend (SSR) | AD-15 |
| FR-12, FR-13, FR-14 | orders, notifications (incl. `AdminEvent`), identity (alert recipients) | AD-7, AD-10, AD-11, AD-12 |
| FR-15, FR-26 | payments, orders, notifications | AD-5, AD-11, AD-23 |
| FR-16, FR-17, FR-18 | orders, stock, payments (summary, collections) | AD-6, AD-11, AD-19 |
| FR-19 | payments, orders | AD-5, AD-7 |
| FR-34 | payments, orders, customers, settings | AD-7, AD-8, AD-23 |
| FR-22, FR-31, FR-32, FR-33, FR-36 | stock, orders | AD-3, AD-6 |
| FR-23, FR-35 | content (delivery areas), orders (discount codes), settings | AD-1 |
| FR-24 | orders (reporting service composes), payments, stock | AD-1, AD-13 |
| FR-25, FR-37, FR-38 | identity (users, AuthCode, password rules), notifications | AD-13 |
| FR-27, FR-29 | content, media, catalog | AD-16, AD-11 |
| FR-30 | content | AD-13 |
| NFR-1 | Frontend | AD-15 |
| NFR-2 | stock | AD-3, AD-20 |
| NFR-3 | identity, payments, shared | AD-5, AD-13, AD-18 |
| NFR-4 | all (PII), settings, Frontend `/privacy` | AD-15, AD-18, AD-24; retention open |
| NFR-5, NFR-6 | Frontend | UX EXPERIENCE.md |
| NFR-7 | payments, stock (drift check), ops | AD-3, AD-5, AD-21 |
| NFR-8 | all | AD-19 |

## Deferred

- Hosting provider and production topology (decided after development; design stays containerised and env-configured; the choice must satisfy the hard requirements in AD-17).
- Staging environment (optional pending hosting).
- CDN and image delivery/caching layer (depends on hosting and S3 provider).
- Search engine beyond PostgreSQL (full-text and filters suffice at ~150 products).
- Multi-currency (GHS only).
- Customer accounts (out of scope v1; customers are keyed by phone only).
- Paystack refund API (refunds are manual MoMo in v1).
- Automated customer purge job `customer.purge` (only if the retention decision asks for one) and an admin screen to edit alert recipients (v1 uses active admin/staff plus `ORDER_ALERT_EMAIL`).
- CDN caching of storefront HTML (all HTML is `no-store` until the hosting decision, AD-15).

## Decided After Review (user, 2026-10-09)

- Percent discounts round to the nearest cedi; a fixed discount is capped at the item total (FR-9/FR-23).
- Daily money view (FR-24) shows `cash`, `momo` and `paystack` separately, with refunds as negative lines.
- Stale `new` orders: the admin home flags orders older than 24 hours; nothing auto-cancels.
- Shopper "Pay now" is offered only once the admin has set the delivery fee and sent a payment link (matches PRD FR-15).
- RPO 15 minutes and RTO 4 hours are the backup targets (AD-21).

## Decided in Story Breakdown (user, 2026-10-09)

- Staff accounts are created with an initial password and forced to change it at first sign-in (`mustChangePassword`, AD-13).
- Failed-delivery decision and manual mark-paid are admin-only; whole-cedi rounding applies to the deposit; Turnstile stays with its fallback; checkout idempotency key is kept in the browser (AD-6, AD-9, AD-13, AD-18, AD-22).
- Launch is possible after Epic 6 (cash and MoMo on delivery) with an Epic 7 re-check; storefront HTML stays `no-store` until the hosting/CDN story.

## Open Questions

- Data-retention period for customer name, phone and address (NFR-4, Act 843); until set, no purge job exists and AD-18 masks PII in logs.
- Exact staff versus admin permission matrix (PRD Roles are assumptions); AD-13 enforces what is listed there until confirmed.
- Deposit percent: 30% of order total is assumed; confirm with the owner (stored in `settings`, so a change is data, not code).
- WhatsApp Business account and message-template approval lead time (outside the build; `stub` and click-to-chat cover until approved).
- NestJS 12 (ESM, Vitest): recheck stability and decide whether to scaffold on 11.x or 12 before starting.
- Unreachable is modelled as a flag on `new` and `confirmed` orders, not a status (PRD lists no such status): confirm with the owner and UX.
- SMS and email providers (not yet named); hosting provider (deferred until the build is done).
- Cart `maxQty` is `min(available, 10)`, so stock counts up to 10 reach the shopper, against the rule that counts are never exposed (Story 4.1 vs 3.4); the alternative is a boolean-only cap checked at order time. Owner decides.
- One-time `dispatched -> confirmed` undo (same user, 30 s) is in the transition table provisionally (AD-6); `delivered` is not undoable and a wrongly recorded collection has no correction screen. Owner decides whether to keep the undo and how a wrong amount is corrected.
- Dispatch with no delivery price set is allowed (non-blocking notice); owner decides whether to require a price first.
- Staff versus admin matrix: besides the existing question, confirm that staff may send payment links and request deposits (FR-15 says "the admin sends"), set and confirm orders, and that the settings-hub screens are admin-only (AD-13 lists the calls the stories made).
- Deposit: no waiver or override for dispatch, and whether a first order's deposit note ("first order of GH₵ 500 or more") may show to every qualifying cart.
- Refunds: one refund entry per order with no partial refund or later correction; no automatic refund when a delivery-fee adjust drops the total below what was paid; refunds shown as negative lines on the `momo` method rather than the method that paid.
- Payment links: SMS-only send is not built (WhatsApp first, SMS fallback); Paystack acceptance of the synthetic guest email for MoMo and whether Paystack returns the payer number (needed for the refund prefill) are unconfirmed until the sandbox check.
- After a lost checkout response the shopper has no order reference (v1 sends the customer no message); owner decides whether to add a customer message.
- Alert recipients (active admin/staff with a phone plus `ORDER_ALERT_EMAIL`) are assumed; WhatsApp template wording needs approval.
- Architecture, to confirm at build: dependency edges changed by the stories (`catalog -> stock` replacing `stock -> catalog`; `orders`/`stock -> identity`; `stock -> notifications`; `content -> settings`) and `AuditLog` owned by the shared audit helper.
