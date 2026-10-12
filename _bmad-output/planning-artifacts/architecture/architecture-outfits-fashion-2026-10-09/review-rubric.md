# Rubric review: ARCHITECTURE-SPINE.md (Outfits Fashion Boutique)

Reviewer: rubric walker (reviewer-gate.md). Spine not edited. `lint_spine.py` not run (`uv` not installed here). Paystack facts below follow the brief given to the reviewer (not re-fetched). Items marked "from memory" are unverified and should be checked against current Paystack docs before they are written into the spine.

## Verdict

Sound shape and the right core instincts (guarded atomic stock updates, append-only ledger, pure money functions, one state machine). It is NOT ready to hand to builders. Four things would make two implementers diverge or lose money: (a) the refund formula contradicts itself and the UX, (b) stock `reserved` is written by `stock` but lives on a `catalog` table, and `adjust`/`transfer` have no guard against `reserved > sum(onHand)`, (c) the webhook design omits the specifics that make it safe and fast (raw body, SHA512 with the secret key, async inbox, late/duplicate handling), (d) several PRD/UX behaviours have no architectural home (checkout idempotency key, unreachable on confirmed orders, session idle semantics vs SSE/polling). Fix criticals and highs, then it is buildable.

---

## CRITICAL

### C1. Refund formula is self-contradictory and differs from the UX (AD-7 `refundAmount`, AD-9; PRD FR-19; UX Flow 4)
- AD-7 says "5% of amountPaid is deducted" AND "the delivery part is refunded in full when the rider did not go out". Both cannot be true when the amount paid includes delivery: 5% of delivery is either kept or it is not.
- UX Flow 4 example takes 5% of the whole GH₵ 445 (including the GH₵ 25 delivery), i.e. delivery is NOT refunded in full. When the admin keeps delivery, UX takes 5% of "the amount refunded" (items only), but AD-7 says 5% of amountPaid. Three formulas in play.
- Rounding order changes cash: paid GH₵ 450, 5% = 22.50. Round the deduction half-up: keep 23, refund 427. Round the final refund half-up: refund 428 (keep 22). Money differs by one cedi depending on which an implementer picks.
- `deliveryPaid` is an input, but nothing defines how a ledger of mixed payments (deposit + Paystack, or a deposit alone) is allocated between items and delivery. A deposit is 30% of the total and has no item/delivery split.
- Fix (and get owner sign-off, since it is real money): define in AD-7, with a table of worked cases:
  - `refund = (itemsPaid - round(5% x itemsPaid)) + (deliveryRefunded ? deliveryPaid : 0)`, OR the UX variant (5% of whole amount paid, delivery included). Pick one, state it, and amend UX Flow 4 or the PRD.
  - State the rounding target explicitly (round the deduction, half-up, so the store never under-keeps; or round the refund).
  - Allocation rule: delivery paid = `min(deliveryFee, onlinePaidSum)` (delivery-first or proportional, choose one). For a deposit (part-paid cancel) say: no item/delivery split, refund = deposit - round(5% x deposit).
  - Server computes the expected refund; `refund` ledger entries are rejected if the amount differs, or if cumulative refunds would exceed `paid - kept`. The admin does not free-type the amount.

### C2. `Variant.reserved` is owned by `stock` but lives on `catalog`'s table; adjust/transfer can break `reserved <= total` (AD-1 vs AD-3; ER diagram)
- AD-1: every model has exactly one owning module, only that module writes it. AD-3: `stock` writes `Variant.reserved`; ownership list says `catalog` owns Variant. Direct contradiction, and the raw-SQL exemption makes it easy to violate silently.
- The DB CHECK (`onHand >= 0`, `reserved >= 0`) does not enforce the real invariant `reserved <= sum(onHand)` (cross-row, cannot be a CHECK). Listed guards cover reserve, deduct, release only. `adjust` (admin decreases a count after a stock-take) and `transfer_out` have no guard against dropping `sum(onHand)` below `reserved`.
- Race: `reserve` locks only the Variant row and reads `sum(onHand)` through a subquery. A concurrent `adjust` locks only a StockLevel row. In READ COMMITTED both succeed, so `reserved > sum(onHand)`, i.e. an oversell, which NFR-2 forbids.
- `reserved` is a bare counter: nothing reconciles it with the order lines that hold reservations, so any bug drifts it permanently and silently.
- Fix:
  - Move the counter to a stock-owned table (`VariantStock(variantId PK, reserved)`) or a per-reservation table; remove it from `Variant`.
  - Rule: every stock write (reserve, release, deduct, restore, adjust, transfer) first takes the `VariantStock` row lock (`UPDATE ... SET updatedAt = now()` or `SELECT ... FOR UPDATE`) so all writers to one variant serialise; the guard `sum(onHand) - qty >= reserved` is added to `adjust` and `transfer_out` (transfer is neutral on the sum but still locks). Lock variants in ascending id order within an order to avoid deadlocks between multi-line orders.
  - Add a nightly drift check: `reserved == sum(qty of OrderLines in state 'reserved')`, alert on mismatch.
  - Keep the required concurrency test and add: reserve vs adjust race, and two multi-line orders with crossed line order.

---

## HIGH

### H1. Paystack webhook design is incomplete versus current docs (AD-5, AD-11, AD-17, AD-18)
What the spine has right: signature check on the raw body, re-verify via API, idempotency, 200 on replay, no session auth. What is missing or wrong:
1. No statement that NestJS must be created with `rawBody: true` and the handler must use `req.rawBody` (Buffer), not the parsed body. Without it an implementer HMACs `JSON.stringify(body)` and fails intermittently. Add to AD-5 Rule and the Structural Seed.
2. Algorithm unspecified. State: header `x-paystack-signature`, HMAC-SHA512, key = the Paystack SECRET key, hex digest, constant-time compare (`crypto.timingSafeEqual`), reject before any JSON parse or DB write. AD-17 lists a separate "Paystack webhook secret"; Paystack signs with the secret key, there is no separate webhook secret. Correct the secrets list (keep separate test/live key sets per environment).
3. "Respond 200 quickly, process async" is not reflected. AD-5 puts the re-verify API call in the request path, and AD-11 has no webhook job. Design: handler verifies the signature, inserts a `WebhookEvent` row (raw payload, event type, reference, provider transaction id, receivedAt, processedAt) with a unique key, enqueues `payment.process-webhook`, returns 200. The job calls Paystack verify and writes the ledger entry. Add `WebhookEvent` (and `PaymentLink`) to the ER diagram and ownership list (payments) and the job table.
4. Duplicates: Paystack can send `charge.success` more than once, and retries on non-2xx (from memory: live mode retries every 3 minutes for the first 4 tries, then hourly for up to 72 hours; verify). "Unique on provider event/reference" is vague: Paystack events carry no stable event id header. Specify the unique key = `(provider, reference)` for `online_payment`/`deposit` entries (plus the inbox unique on `(event, reference, data.id)`), the insert uses `ON CONFLICT DO NOTHING`, and a replay returns 200 with no side effect. Process only `charge.success`; log and 200 every other event type.
5. Money arriving for a link that is no longer "valid": AD-5 only credits when the reference "matches an issued link", and AD-11 `payment.link-expire` marks links expired at 24h. The Paystack URL stays payable after the app marks it expired, and an order can be cancelled while a link is outstanding. Real money would be dropped or ignored. Rule: any verified successful charge for a known reference is ALWAYS recorded in the ledger regardless of link expiry or order status; if the order is cancelled, already paid, or the amount differs from the link's issued amount, record it and raise an admin alert (so a refund can be done manually). Never silently discard.
6. Amount check: compare against the amount stored on the `PaymentLink` at issue time (snapshot), plus currency GHS. Changing the delivery fee after a link is issued must invalidate open links (see M3).
7. The shopper redirect/callback page must never mark an order paid from query params; it reads the ledger (optionally calls verify and lets the same idempotent path record it).
8. Reconciliation backstop for a solo operator: a daily job that calls verify for every link in `sent` state older than N minutes, using the same idempotent path. This makes a missed webhook self-healing and is cheaper than a human checking Paystack (FR-15 manual mark-paid stays as last resort).
9. Local dev needs a tunnel or a signed-payload replay script for the webhook; mention in AD-17/AD-20 test list (signature valid/invalid, duplicate, expired-link payment, amount mismatch, cancelled-order payment).

### H2. Checkout idempotency has no architectural home (UX State Patterns "Checkout: offline or duplicate order"; AD-6 placement; AD-14; ER)
UX requires an idempotency key per form render, "Check my order" lookup by key, and "Try again (safe, same key)". The spine has no key on `Order`, no unique constraint, no lookup endpoint, and a pure "reserve per line" at placement. Two implementers: one double-reserves on retry. Fix: `Order.placementKey` unique (client-generated UUID); `POST /orders` is idempotent on it (returns the existing order and does not reserve again); `GET /orders/by-key/:key` for the recovery path. Add to AD-6 placement row, AD-14, AD-20.

### H3. "Unreachable" on a confirmed order is never cancelled (AD-6 table; AD-11 `order.unreachable-cancel`; PRD FR-17; UX "Unreachable, 7-day countdown")
PRD FR-17 and UX: after 7 days "the order is cancelled automatically and its stock restored", and UX copy explicitly covers "restored to the origin stockroom if it was [confirmed]". Spine: only `new (unreachable flag) -> cancelled`, and the job says "cancel only if ... status still `new`". A confirmed (stock deducted) order flagged unreachable would sit forever. Fix: define which statuses can carry the flag (new, confirmed; not dispatched), add a `confirmed (unreachable flag, 7 days) -> cancelled | system | restore` row, and let the job branch on status. Also: the job must carry the `unreachableAt` it was scheduled for and no-op if the flag was cleared or re-set later ("Reached the customer" then re-mark within the week would otherwise let the OLD job fire at the old time). Same for `order.held-return`: carry `heldAt` and require `now >= heldAt + 7d` and `heldAt` unchanged, otherwise a re-delivery that fails again and is re-held gets cancelled early by the stale job. AD-11's "re-checked against current state" is not enough without these tokens.

### H4. Stock-effect double-application guard is hand-waved (AD-6 last paragraph; table rows `failed -> cancelled`, `failed + disposition return`, `failed + hold`)
"Guard on movement history per order line" can be built several incompatible ways (scan movements, count, flag). The table also has overlapping rows: `failed + return` restores stock then "order then cancelled" (two steps? one transaction?), and `failed -> cancelled` restores "unless already restored". The mermaid shows `failed -> cancelled` for return and hold-expiry only, not for the admin's direct cancel. Fix: add `OrderLine.stockState` enum owned by `stock` semantics (`reserved | deducted | released | restored`), changed only by the stock module in the same transaction as the movement; every release/deduct/restore is a guarded transition on that column (`WHERE stockState = 'deducted'`), so a second call is a rejected no-op. Collapse `failed + return` into one atomic transition `failed -> cancelled (reason: return)` with restore. State that `hold` is `heldAt` set on a `failed` order, not a separate transition. Add the failed-delivery paths to AD-20's transition tests.

### H5. Session idle semantics conflict with SSE and polling (AD-13, AD-12; PRD FR-37; UX "Session about to expire")
AD-13 refreshes `lastSeenAt` "on each request". The admin client holds an SSE stream and polls `events-since`, so the session would never idle out. UX states "activity is user input, not background requests". Also SSE auth is checked only on connect, so a stream outlives the session. Fix: only user-initiated requests (writes and navigations, marked with a header such as `X-User-Activity`) and an explicit `POST /auth/keepalive` ("Stay signed in") advance `lastSeenAt`; SSE and polling endpoints do not, and the stream is closed server-side at session expiry (re-check on a timer).

### H6. Auth codes depend on a WhatsApp account that does not exist yet; no recovery path (AD-13, AD-10; PRD FR-37/38; Open Questions)
Login step 2 and password reset both need WhatsApp delivery. Business-initiated WhatsApp messages need approved templates, and an "authentication" template category and a Meta Business account that the owner does not yet have. Click-to-chat (`wa.me`) cannot deliver a login code to the user. If WhatsApp is down, unapproved or the number changes, the owner is locked out of her own shop, with no documented bootstrap. Fix in AD-13: (a) SMS is the configured fallback channel for auth codes (not only for order messages), (b) specify bootstrap: first admin created by a seed/CLI script from env, plus a documented break-glass `reset-admin` script run by the developer, (c) `stub` adapter must not be enabled in production (boot check), (d) say what happens in dev/staging (code printed to log).

### H7. Hosting is "Deferred" but constrains the design; at least the hard requirements must be fixed now (Deferred, AD-17, AD-12, AD-11, AD-15, AD-21; NFR-1, NFR-7)
Checklist: nothing under Deferred may let units diverge. Hosting choice decides: whether a long-running Node process is available (pg-boss workers, SSE and the SSR Node server fail on serverless or request-scoped hosts); same-site origin for the SameSite cookie and CSRF design (AD-13 assumes storefront, admin and API share a site); proxy buffering for SSE; where the Angular SSR server runs (it is a second Node process, contradicting the "one deployment" paradigm wording); Postgres point-in-time recovery; latency from Ghana (NFR-1 LCP < 2.5 s on 4G) and CDN. Fix: add to AD-17 a "hosting must provide" list: long-running containers (API + SSR server), managed PostgreSQL with PITR, single public origin with `/api` routed to NestJS and everything else to the SSR server (reverse proxy), SSE-safe proxy settings, a region close to Ghana or a CDN in front of static assets and images, outbound IP stable enough for Paystack/WhatsApp if needed. Keep the actual provider deferred. Fix the paradigm text: "one codebase and one database; two processes (API, SSR server)".

### H8. `isNewCustomer` cannot be computed under the declared dependency graph (AD-7, module diagram, `customers`)
`customers` is described as "returning-customer lookup" but a delivered-order lookup needs Order data owned by `orders`, and the diagram forbids `customers -> orders` (cycle). Two implementers: one raw-joins Order in `customers` (violates AD-1), one adds the edge. Fix: `orders` owns it. On `delivered`, `orders` calls `customers.recordDelivered(phone)` in the same transaction (sets `Customer.firstDeliveredAt`); `isNewCustomer = customer.firstDeliveredAt is null`. Or fold `customers` into `orders` (see O1). Also define WHEN `depositRequired` is evaluated (see M2).

---

## MEDIUM

### M1. Payment status / total ownership across `payments` and `orders` (AD-5, AD-6, module diagram)
`payments` may not call `orders`, yet derived payment status needs the order total, and "a cached column allowed if recomputed in the same transaction" implies a cross-module write. Fix: no cached column. `payments.getSummary(orderId, orderTotalPesewas)` is a pure derivation; `orders` calls it with the total when it needs to display, gate (AD-8), or audit. After the webhook job records an entry, it enqueues `payment.recorded` (pg-boss) which `orders` consumes for the SSE alert and the AuditLog row. State this so the audit "payment status changed" row has a single writer. Also define status precedence: refunded when cancelled and net paid after refunds is below paid; net of `refund` entries; overpayment (sum > total) is `paid`; `unpaid` means net 0.

### M2. Deposit rule evaluation edge cases (AD-7, AD-8)
- Evaluate at dispatch with live data, or snapshot at confirmation? "New customer" and the discount-adjusted item total can change between (customer's earlier order delivers; admin edits the delivery price; discount removed). Pick one: snapshot `depositRequired` and `depositAmountPesewas` on the order when the admin sends the deposit link (the amount actually requested), and gate dispatch on `sum(deposit entries) >= depositAmountPesewas`.
- AD-8 says "part-paid or paid satisfies it". Any partial payment (for example a manual entry) would pass. Require the deposit sum, not the status.
- 30% of "order total incl. delivery" is computed when the link is sent; if the delivery price is later changed the deposit already paid stands; say so and say the balance is recomputed.
- Concurrent orders from the same new phone are both flagged new; acceptable (conservative), say so.
- Deposit is for pay-on-delivery only; confirm that an online-pay order of any size never needs one (the pure function says so, the UX note matches).

### M3. Delivery fee edits after money is involved (FR-14, AD-6/AD-7/AD-19)
`Order.deliveryFee` is null at placement and set later, then can be edited. Define: editable only while no payment entry or open link exists, otherwise admin-only with link invalidation and a compensating ledger rule; audit-logged (AD-19 already lists price changes). The order total must be one function of stored fields (`items - discount + fee`), never stored twice.

### M4. Discount rounding and snapshots (AD-9, AD-4; FR-9, FR-23)
"Percent results are rounded to the nearest whole cedi ... No other module rounds money" but `DiscountCode` is owned by `orders`. Is a percent discount rounded to a whole cedi, or kept in pesewas? Is a fixed discount capped at the item total? Store on the order the applied discount amount and the code at placement (do not recompute later), and store `OrderLine.unitPricePesewas` at placement (prices may change). Make `discountAmount()` a pure function in the same `shared/money` or `payments/domain` file, with table tests including percent on odd-pesewa prices. Decide whether `shared/` or `payments/domain` hosts rounding (AD-1 puts money in `shared/`; AD-9 puts rounding in `payments/domain/`; the diagram forbids `orders -> payments` for pure math only if it is via service). Move money and rounding functions to `shared/money` and say so.

### M5. Late or oversize stock holds: no expiry for unconfirmed orders (AD-3, AD-6; FR-36)
Reservation lasts until confirm or cancel. A fake or never-reached order that nobody flags holds stock indefinitely (UJ-2 flags fake orders as a counter-metric). Not a defect against the PRD, but a design gap. Fix: surface "new orders older than N hours" on admin home using the existing 30-minute flag mechanism, or an optional job; at minimum record it in Open Questions.

### M6. Availability freshness: "or" in AD-15 is two designs, and cards need availability (AD-15; FR-2, FR-3; UX Product card)
"Renders sizes as 'checking' or from a no-store call" lets implementers diverge (SEO, CLS, JSON-LD). Also "availability fields are excluded from product detail responses", but the UX requires a "Sold out" tag on every catalog card and a size filter, so the list responses cannot exclude availability. Fix: define two tiers. (1) Display tier (cards, filters, "Sold out" tag): `inStock` boolean and per-size flags come from a no-store query with at most 30-60 s staleness tolerated, because (2) the transactional tier (add to cart quantity cap, place order) is always the AD-3 server check. SSR should fetch the product with availability server-side per request (no shared cache of the HTML) so first paint matches reality and no "checking" flash or layout shift occurs; JSON-LD `availability` uses the same value. State: no response with availability carries `Cache-Control: public`. Size filter with free-text sizes needs a normalised `sizeKey` (trim, case-fold) or filters split "M"/"m"/"Medium".

### M7. SSR host, caching layer and public order page (AD-15, UX `/order/:ref`)
- "Product detail responses may be cached briefly": by what? No cache or CDN exists (CDN deferred). Name the mechanism or drop the sentence (at ~300 orders/month, uncached is fine).
- `/order/:ref` is unauthenticated and the confirmation page shows order data and a "Pay now" button. The UX reference format `OF-1042` is sequential and enumerable (also leaks volume). AD notes only "short human-readable code". Fix: public order page requires an unguessable `publicToken` (random, in the URL or cookie) in addition to the ref, and shows only minimal data (ref, item total, status), no name, phone or address. Rate-limit the endpoint.

### M8. Backups vs "orders and payments are never lost" (AD-21, NFR-7)
Daily dump means up to 24 h of orders and ledger entries can be lost, with real money moving. Webhook inbox plus reconciliation (H1.8) recovers Paystack payments, but not COD orders or cash records. Fix: managed Postgres with PITR (see H7), or WAL archiving; the daily dump stays as the second layer. Record RPO/RTO targets (for example RPO <= 15 minutes, RTO <= 4 hours) and the restore test in the launch checklist.

### M9. Daily money view definitions (FR-24, AD-5)
`PaymentEntry.method` values are unspecified. Define the enum (`cash`, `momo`, `paystack`), which method `manual_paid` and `deposit` get (paystack), whether refunds are shown as negative lines or subtracted, the day boundary (Africa/Accra, equals UTC), and which timestamp (`recordedAt`). Also state who composes the view (AD-1 mentions "orders or a read-only reporting service"; pick one, so two implementers do not build two).

### M10. Order data snapshot and customer identity (ER; FR-7)
ER shows only `Customer ||--o{ Order`. Name, address, landmark and phone differ per order (UX: landmark is "per-delivery free text, not a stored profile value"). State that `Order` snapshots contact and delivery details, and `Customer` is a phone identity (unique canonical E.164) plus `firstDeliveredAt`. Two people sharing a phone (a family) share the "returning" status; accept and document.

### M11. Idempotent processing and who may cancel (AD-6 table, PRD roles)
Table: `confirmed -> cancelled` and `new -> cancelled` are admin/staff. UX Flow 4 and the PRD only restrict refunds to admin. `failed -> cancelled` is admin only, but a customer cancel arriving while the order is `dispatched` has no transition (rider on the road): the only path is `dispatched -> failed -> cancelled`. State that explicitly, since support will hit it.

---

## LOW

- L1. AD-18 / Stack: SMS provider and email provider (FR-12 order copy) are neither named nor in Deferred/Open Questions. Add to Open Questions so the `email` adapter is not blocked at build time.
- L2. AD-2: Prisma cannot declare CHECK constraints; say they are added as hand-written SQL inside a committed migration (AD-17 says "no manual schema edits", clarify that migration SQL is allowed). Exclude the `pgboss` schema from Prisma drift.
- L3. AD-12: define "opened" (admin `GET order detail` sets `firstOpenedAt`) for `order.unopened-flag`.
- L4. AD-13: login lockout counters and OTP attempts: stored per account in the DB (survives restart) versus in-memory throttler; one process makes either work, state which.
- L5. AD-14: "Lists are paginated" while UX uses "Load 24 more": choose cursor or offset once.
- L6. NFR-5/NFR-6 are mapped to "UX EXPERIENCE.md" with no AD. Add an automated accessibility check (axe in the Playwright flows) to AD-20 so WCAG 2.1 AA is enforceable.
- L7. AD-3: `StockMovement` type `deduct` carries the stockroom; `release`/`reserve` have no stockroom. State nullable stockroom for those, and sign convention for qty.
- L8. Conventions: "domain events in-process after commit for non-critical reactions" and "pg-boss for anything that must survive a crash": list which events are which (SSE alert is in-process; audit/notification are not), otherwise an implementer picks per event.
- L9. UX shows "Pay now with Paystack" on the shopper's confirmation page, while PRD FR-15 has the admin send the link after confirming the delivery price. Decide whether shoppers can self-initiate online payment before the fee is set; if yes, the order total is unknown at that time (payment of items only?). Recommend: shopper-side button only appears once a link exists (re-opens the same `PaymentLink`), so the amount is always admin-confirmed.

---

## FR/NFR ownership check (item 1)

All FR-1..38 and NFR-1..8 appear in the Capability map. Weak or thin mappings:
- FR-9 and FR-23 (discount code validation and administration): mapped only to AD-1 with `orders` owning `DiscountCode`; no rule on expiry timezone, usage limits, or checkout validation endpoint. Add a short rule (M4).
- FR-24: three modules named, no single owner (M9).
- FR-30 mapped to AD-13 only; fine.
- FR-35 (areas remembered in the browser): content/Frontend, fine.
- FR-37/38: WhatsApp dependency (H6).
- NFR-1: mapped to Frontend only; hosting and CDN also decide it (H7, M7).
- NFR-5/6: no AD (L6).
- NFR-7: AD-5/AD-21 but see M8 and H1.

Contradictions between the PRD/UX and ADs: refund base and delivery handling (C1), unreachable on confirmed orders (H3), session activity (H5), checkout idempotency (H2), availability on catalog cards (M6), paradigm "one deployment" versus an SSR server (H7). None of the ADs contradicts a PRD requirement in the stock reserve/deduct/restore semantics (FR-22/33/36), which match.

## State machine versus FR-16..19, 33, 36 (item 3)

- Reserve at placement, release plus deduct at confirm (net availability unchanged), release on pre-confirm cancel, restore after confirm: consistent with FR-22/33/36 and UX.
- Gaps: unreachable on confirmed (H3); stale timers (H3); double restore guard (H4); `failed` paths overlap (H4); `dispatched` cancel path (M11); confirm "if short, reject" (FR-36) is fine but the dialog's per-stockroom shortage and transfer-in-confirm flow needs the transfer and confirm to be separate transactions (so the reservation stays), say so.
- Hold: payment of held order is unchanged; if held order expires and is cancelled the refund flow applies (C1). Return-to-stock for a pay-on-delivery order with a deposit: deposit refund with 5% (FR-19) is a manual admin action after the system cancel, make sure the UI offers it.

## Items that need no change

Append-only ledger with compensating entries, derived status, `PaymentProvider` interface, pure money functions, one state machine with audit in the same transaction, Postgres-only infrastructure, pg-boss for jobs, server-side sessions, generated OpenAPI client, testing priorities (stock, ledger/webhook, state machine) are the right calls for the stakes.

## Over-engineering for a solo developer (item 8)

- O1. Ten modules with a 16-edge lint-enforced dependency graph and `api/domain/data` folders per module is heavy for one developer and ~300 orders/month. Keep `stock`, `payments`, `orders` as hard boundaries (that is where the risk is). Merge `customers` into `orders` (also fixes H8), merge `settings` into a shared typed `config`/`Setting` access in `shared/`, and merge `content` + `media` or keep `media` alone. Use the boundary lint rule only for those three.
- O2. SSE (AD-12): the polling fallback is already required. At about 10 orders a day, with a WhatsApp message and email already sent per order (FR-12), polling `events-since` every 15-30 s covers the in-app bell. Dropping SSE removes a long-lived-connection problem (proxies, session expiry, H5, H7). Keep it as a later enhancement. Savings: one endpoint, one failure mode.
- O3. Photo pipeline (AD-16, `media.process-photo` job): presigned upload plus a queued crop job for about 150 products. The client already resizes. A single admin-only upload endpoint that crops with `sharp` synchronously and writes to S3 is simpler, retry-safe by key, and needs no job state (UX needs "Retry never creates a duplicate": use a client upload id as the object key).
- O4. `Variant.reserved` counter plus movement ledger plus `OrderLine.stockState`: keep the ledger (audit is required), but derive `reserved` as `sum(qty where OrderLine.stockState='reserved')` per variant, and drop the separate counter if lock contention is not a concern (at this scale it is not): one source of truth, no drift (alternative to C2; choose either that or the counter with a drift check, not both).
- O5. Webhook re-verify via the API (AD-5): worth keeping at this stake, and cheap in the async job. Not over-engineering.
- O6. Turnstile, OpenAPI generation with CI-stale checks, UUID v7 and two timers per order are all small; leave.
