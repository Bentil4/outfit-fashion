# Spine Pair Review — Outfit Fashion (rubric walker)

Reviewed: `DESIGN.md`, `EXPERIENCE.md` (both status: draft), against `prd.md` (FR-1..38, NFR-1..8) and `.memlog.md`. Nothing was edited. Calibrated to a small Ghanaian boutique launch. Contrast values were recomputed with a script (WCAG 2.1 relative luminance), 46 pairs in total.

## Overall verdict

The pair is strong on DESIGN.md mechanics. The YAML is valid, every `{token}` reference resolves, and every contrast ratio in the table recomputes correctly to two decimals. EXPERIENCE.md is thorough for the order, stock and checkout flows, but the "Decisions Applied After Review of Gaps" block was appended and never merged back. As a result, FR-35 to FR-38 have no surface, the closure table stops at FR-34, and several earlier sections still carry the superseded wording (refund channel, delivery-area list, reservation timing, session handling). Fix the high findings before handing off to architecture or stories. The remaining items are small edits.

Verdicts: Flow coverage adequate. Token completeness strong, with two small factual errors in the contrast prose. Component coverage thin. State coverage adequate, with specific gaps. Visual reference coverage thin. Bloat adequate. Inheritance discipline adequate. Shape fit strong.

Counts: critical 0, high 4, medium 8, low 8.

## 1. Flow coverage — adequate

Checked UJ-1, UJ-2 and UJ-3 against Key Flows 1 to 5. Each has a named protagonist, numbered steps, a climax beat and a failure path. UJ names match the PRD. Flows 4 and 5 are supporting flows, and Flow 5 is tagged as an assumption. There is no flow for admin login, password reset or session expiry, even though FR-37 and FR-38 are launch-critical.

### Findings
- **[high]** No flow or surface for FR-37 (password reset by WhatsApp code, 30-minute inactivity sign-out) (Flows, IA Admin). The first forgotten password at launch has no designed path. *Fix:* add a short "Esi forgets her password" flow or state rows. Add `/admin/login/reset` and `/admin/login/reset/verify` to the IA.
- **[medium]** Flow 3 closes with "money totals show only for the admin", but PRD UJ-3 step 6 has Esi (staff) checking "money collected" at the end of the day (Flow 3, last paragraph; IA admin nav). This traces to the PRD's own "Admin only for money totals [ASSUMPTION]", but the flow quietly drops Esi's end-of-day task. *Fix:* surface it as an explicit open decision, or give staff a "collected by me today" figure.
- **[medium]** Flow 3 step 5 computes the deposit as 30% of the item total: 30% of GH₵ 620 is 186. Step 4 has already added the GH₵ 25 delivery fee, and the balance is computed on the full total (620 + 25 − 186 = 459). FR-34 says 30% "of the order total", which includes delivery once set. The numbers (186 deposit, 459 balance) are inconsistent with that, and the flow's intro and step 5 also say "order total is GH₵ 620 or more" where the rule is on the item total after discount, before delivery. *Fix:* pick one basis. Reword the flow, "Request deposit" copy and the State "part-paid" example to match the PRD.
- **[medium]** Flow 4 treats the paid amount as "item total GH₵ 420" and refunds 399. FR-15 says the Paystack link is for the total including delivery, so an online-paid order includes the delivery fee. The refund dialog never shows a delivery line, and it is unclear whether the 5% covers delivery or whether delivery is also refunded (Flow 4 steps 1 and 2; voice table). The PRD is ambiguous here too. *Fix:* show "Paid GH₵ X (items Y + delivery Z)" in the dialog and state the rule for the delivery portion.

## 2. Token completeness — strong

YAML frontmatter parses (the unquoted `created` date is valid). All 8 colour groups have hex values. Every `{path}` reference in DESIGN.md and every component `{…}` reference resolves, including `{spacing.5}`, `{spacing.1}` and `{spacing.3}` in padding. EXPERIENCE.md has no unresolved references; the only hit is the literal `{path.to.token}` in the header note, which is documentation. Unused colour tokens: `on-background`, `surface-dim`, `on-primary-container`, `on-primary-fixed`, `inverse-primary`, `on-secondary`, `on-secondary-container`, `on-tertiary-container`. This is harmless Stitch carry-over, though a few of them could be dropped.

### Contrast recomputation (all 16 table rows plus 30 extra pairs)
Every figure in the table matches my recomputation to two decimals. Examples: on-surface/background 16.28; on-surface-variant/background 8.87, /container-high 7.59, /highest 7.23; primary/background 6.19, /white 6.50, /container-highest 5.05; on-primary/primary-hover 9.31; on-secondary-fixed-variant/secondary-fixed 7.24; on-tertiary/tertiary 6.52; error/background 6.15; inverse-on-surface/inverse-surface 11.67; focus-ring-on-dark/inverse-surface 7.76; outline/background 4.29; outline-variant/background 1.62; on-primary/primary-container 4.51.

### Findings
- **[low]** `on-primary` on `tertiary-container` is 4.498, which is below 4.5. The prose says "exactly 4.50" and the table says "Bare pass" (Colors, Contrast table). The token is unused, so the impact is nil, but the claim is wrong. *Fix:* say "4.498, fails AA for small text; not used".
- **[low]** `outline` on white is 4.5006, so it technically passes 4.5:1 there. "Fails 4.5:1 as text" holds only on cream and the sand tiers (Colors, outline bullet). The rule "never text" still stands. *Fix:* reword to "borderline on white, fails on cream".
- **[medium]** Load-bearing pairs are missing from the table. `highlight-unopened` and `banner-notice` use on-secondary-fixed on secondary-fixed (13.27, passes). The `outline` control borders sit on sand tiers: on surface-container 3.87 (product-card, size-option-unavailable), on container-high 3.67, on container-low 4.07. All pass 3:1, but they sit close to the line and a design-system change could break them. Links in `primary` on sand tiers are 5.60 and 5.89. *Fix:* add these rows, with an explicit note that `outline` must not be used on surface-container-highest or darker (it falls to about 3.5 or lower).
- **[medium]** Brand & Style says "two weights of Plus Jakarta Sans" for performance. The typography tokens use four (400, 500, 600, 700) plus two Playfair weights (Brand & Style vs Typography frontmatter). This undermines the NFR-1 payload promise. *Fix:* collapse to two or three weights (for example 400 and 600), or correct the sentence.
- **[low]** Component property names (`background`, `foreground`, `radius`, `border`, `rule`, `decoration`) are non-spec free-form keys, and `spacing` holds non-spacing tokens (`tap-target-min`, `focus-ring-width`, `text-min`). They are legal under the loose spec, but anything that consumes tokens by spec key names needs an explicit mapping. *Fix:* add a one-line note on the property vocabulary.

## 3. Component coverage — thin

The DESIGN.md Components section lists buttons, icon button, inputs, chips and size options, product card, badges, unopened highlight, bottom action bar, drawer, toast, banners, admin nav and focus. EXPERIENCE.md Component Patterns adds about 22 more components. These have a behavioural row but no visual spec in DESIGN.md.

### Findings
- **[medium]** There is no DESIGN.md visual spec or token for the following, all of which EXPERIENCE.md names: quantity stepper, radio and payment choice, colour swatch, gallery and thumbnails, filter sheet and removable filter chips, skeleton, modal dialog (only `drawer` exists), order card or table row, status stepper, stockroom stock grid, transfer dialog, photo manager, and the admin tables used at 1024px and up. Without these, two developers will style them differently. *Fix:* add rows (a short line each is enough) for dialog, quantity-stepper, radio, swatch, skeleton, order-card, table, stock-grid and status-stepper.
- **[low]** The sticky Add-to-cart bar on the product page (Responsive table, 360px) is not listed under `bottom-action-bar`, which is documented only for cart, checkout and admin order detail. Also, `button-whatsapp` exists but there is no Call button variant, while the "Call Ama" button is specified in Component Patterns.
- **[low]** Names are consistent across the two files. Slight drift: "Order status stepper and badges" (EXPERIENCE) vs "Status badges" (DESIGN), "Cart drawer" vs "bottom-sheet cart" (Responsive table, 360px), and "Highlight for unopened orders" vs `highlight-unopened`.

## 4. State coverage — adequate

State Patterns covers loading, empty, error, offline (storefront and admin), sold out, stock conflict, unopened, new order, unreachable, payment states, failed delivery, validation, rate-limit, permission and 404. Gaps follow.

### Findings
- **[high]** The session inactivity timeout (FR-37, 30 minutes) is not designed anywhere. There is no "Your session ended" screen, no warning before sign-out, and no promise that unsaved work in a product or stock form survives re-login. Accessibility Floor says "shoppers face no timed steps" but ignores that admin staff do (WCAG 2.2.1 applies). On a shop-floor phone, losing a half-entered product with 8 photos is a real launch risk. *Fix:* add a state row (warn at 28 minutes, extend on activity, restore the draft after re-login) and add admin-side timed steps to the Accessibility note.
- **[high]** The "held for re-delivery" state is undefined. FR-18 and the Decisions section say held goods return to stock after 7 days. The Failed delivery row only offers the dialog. There is no held badge or sub-status (the PRD status list has none), no countdown "returns to stock on…", no log text, and nothing on the admin home attention list (State Patterns "Failed delivery", Accessibility "Time-limited steps"). Held goods will be forgotten, and stock disappears from sale silently. *Fix:* add a "Held" state, a note under the failed badge, a countdown like the unreachable one, and an auto-return log line.
- **[medium]** Stock reservation is not visible to the admin. FR-22 and FR-36 reserve stock when the order is placed, but the stock grid and the Confirm dialog show only counts per stockroom. Availability is described as "the total across stockrooms" with no mention of net of reservations. The admin will see "Accra 4" and a shopper will see sold out, with no explanation. *Fix:* in the stock grid and Confirm dialog, show on-hand, reserved and available, and say that shoppers see the available total.
- **[medium]** The Stock conflict row (FR-36) disables the short stockroom and says "or transfers stock first", but the admin has to leave the dialog to do it. The decision says the admin is "prompted to transfer stock or choose another". *Fix:* add an inline "Transfer stock to Kumasi" action to the dialog that pre-fills the transfer dialog.
- **[medium]** No copy or state for cancelling a part-paid order (deposit refund with the same 5%), though this was decided. Confirmation dialog and Voice table cover only the paid case. *Fix:* add dialog text such as "Deposit GH₵ 186. We keep 5% (GH₵ 9). Refund GH₵ 177".
- **[low]** The Refund flow does not have a "record refund" form that matches FR-19 (amount, number, date). State "refunded" shows the result, but the dialog fields are not specified.

## 5. Visual reference coverage — thin

`imports/stitch_outfit_fashion_web_app/` holds 19 Stitch screen folders plus `afro_chic_terracotta`. `.working/stitch-extract.md` exists. There is no `mockups/` or `wireframes/` folder, and no key-screen mocks were rendered (the memlog does not record a mock-coverage decision).

### Findings
- **[medium]** Neither spine links to any import inline at the relevant section. EXPERIENCE.md mentions `imports/` once in the header note, and "Inspiration & Anti-patterns" refers to the Stitch export in general terms. Spines-win-on-conflict is stated in EXPERIENCE.md only; DESIGN.md states it for the colours only. *Fix:* link each Stitch screen at its IA row (for example home, catalog, cart, checkout, confirmation, lookbook, about, and the admin login, OTP, orders, order detail, products, daily, discounts and settings screens), and state precedence once in both files. Note the orphans: the PIN login screen (`outfit_fashion_admin_login_pin_mobile`) is superseded and should be marked so.
- **[low]** Many surfaces have no mock at all: desktop storefront (acknowledged), stock and transfer, lookbook manager, homepage manager, newsletter export, users, password reset, and all state and dialog patterns. The memlog does not log the "spine-only" choice the skill asks for.

## 6. Bloat & overspecification — adequate

Mostly lean and decision-bearing. Small points follow.

### Findings
- **[low]** The Colors section restates Stitch history in detail (dropped hex values, "Adjustments made to Stitch"). It is useful once, but it will date quickly. Consider moving the history to the memlog. The prose already repeats the table ratios inline.
- **[low]** Admin desktop shortcuts (`/`, `g o`, `g p`, `g d`) and pull-to-refresh are speculative for a small boutique. The spec says none are required, so keep or cut them freely.

## 7. Inheritance discipline — adequate

`sources` resolve (PRD and brief exist). UJ names are verbatim. FR ids are used consistently. Glossary terms are consistent (GH₵, pay on delivery, stockroom).

### Findings
- **[high]** The closure table and Decisions section are out of step. The table covers FR-1 to FR-34 only (heading "every FR has a surface"; memlog says "FR-1..34"). It has no rows for FR-35, FR-36, FR-37, FR-38. FR-35 (admin-defined delivery areas) is partly served by `/admin/delivery-guidance` but the screen is described as "Rough delivery cost range by area" with no area create, rename or remove. FR-36 has no IA row and `/admin/stock` serves "FR-22, FR-32" only. FR-37 and FR-38 appear only in the login rows as "FR-25, NFR-3", and FR-38's two-step login has no FR tag. Also unaccounted for: FR-30's row is fine, but FR-25's "Serves" lists no reset. Otherwise the existing 34 rows are accurate: I checked each against the IA tables and flows and found no wrong mapping. Minor: FR-24 and FR-25 rows are fine; FR-21 and FR-20 are listed under both Products and the editor. *Fix:* extend the table to FR-38 and the IA "Serves" columns accordingly (reset routes, FR-35 on delivery-guidance or a renamed "Delivery areas" screen, FR-36 on Stock and the Confirm dialog, FR-38 on login/verify).
- **[high]** Stale wording that contradicts the "Decisions Applied After Review of Gaps" section:
  - Flow 4 step 2: "The refund is sent through the payment channel and she records it [OPEN: Paystack refund API or manual MoMo…]". Decided: manual MoMo, recorded by the admin (FR-19).
  - "Open items and assumptions summary", second [OPEN] bullet: refund mechanism, part-paid cancellation and whether 5% applies to the deposit are all decided. The third bullet's "list of delivery areas" is decided (admin-defined). The [ASSUMPTION] bullet still lists "delivery-area pick remembered in the browser", which is now decided (FR-35), and "unreachable cancel after 7 days with stock restored" (FR-17 is a requirement now, not an assumption). The 30-minute highlight and 24-hour link expiry are PRD assumptions and may stay.
  - Component Patterns, Delivery guidance block: "Remembers the pick in the browser only [ASSUMPTION]". Decided in FR-35.
  - IA Admin, `/admin/settings`: "the five admin-only configuration screens" but seven are listed (homepage, lookbook, discounts, delivery guidance, stockrooms, newsletter, users). "[ASSUMPTION: admin-editable]" for the deposit threshold is fine but should say the PRD fixes GH₵ 500.
  - Flow 4 step 1: on cancel, "Stock for the 2 items returns to Accra". Under the reservation rule, stock is deducted only at confirm, so a cancel before confirmation releases the reservation and does not return anything to a stockroom. The text is right only for confirmed orders. State that distinction.
  - Flow 2 step 5 and the Unreachable state say "stock is restored" with no stockroom, which also needs the confirmed-or-not distinction.
  - Payment-choice note: "For your first order of GH₵ 500 or more" does not say it applies to the item total after discount, and it assumes the system knows the shopper is new before they have typed a phone number. *Fix:* show it only after the phone is entered and the discounted item total is known, or soften it to "Large first orders may need a deposit."
  - Login wording is current (email or phone plus password plus WhatsApp code; PINs rejected). No stale PIN wording found.
  - Naming: DESIGN.md and EXPERIENCE.md say "Outfit Fashion". The PRD title and the UX folder say "Outfits Fashion", and the PRD still lists the brand name under Open Questions. The memlog says Outfit Fashion was user-provided. Align the PRD, or say which is authoritative.

## 8. Shape fit — strong

DESIGN.md sections are in canonical order, with nothing out of place. EXPERIENCE.md has all required defaults (Foundation, IA, Voice and Tone, Component Patterns, State Patterns, Interaction Primitives, Accessibility Floor, Key Flows). Responsive & Platform and Inspiration & Anti-patterns are present and justified. The "Surface closure" subsection earns its place. The final "Open items" and "Decisions" blocks should be merged into the body, not left as an appendix.

### Findings
- **[medium]** `status: draft` on both files while the memlog says finalization decisions were applied. Merge the Decisions section into the body, then flip to final.

## Invented business facts

Checked for facts the PRD, brief or memlog do not support.

- **[medium]** Login lockout and code timings: "Too many tries. Wait 15 minutes or call the owner." and "Resend after 30 seconds" (State Patterns, Rate-limited). The PRD says only "rate-limited login". The 15 minutes, 30 seconds and "call the owner" are invented. Tag them as [ASSUMPTION] or leave them for the architecture spec.
- **[low]** Illustrative delivery ranges "GH₵ 20 to 35 to Accra" (Voice table, not tagged) and "GH₵ 25 to 45" for Kumasi (Flow 1, tagged [OPEN]). The owner has not supplied ranges; the Voice example should carry the same tag.
- **[low]** Product decision not in the PRD or memlog: sizes are free text per product, "no fixed scale" (Size selector, Flow 5). FR-20 says "size and colour variants" and does not say this. It is a sensible reading, but record it as a decision or assumption. Likewise, colour swatch values (where does the swatch colour come from?) are unspecified.
- **[low]** Order reference format "OF-1042" and the "Ships from Accra" copy are illustrative. Fine, but tag the reference format as an assumption since it is the key the shopper quotes by phone.
- No invented addresses, hours, phone numbers or sustainability claims were found. All are [OPEN] placeholders as required. The sample phone `054 000 0000` is marked as a placeholder.

## Mechanical notes

- YAML and references: valid (see section 2). No Mermaid in either file.
- The "Surface closure" table is missing FR-35 to FR-38 (section 7).
- The EXPERIENCE.md frontmatter has no `title` or `description` (not required by the skill).
- IA: staff see "Stock" per the nav note, but the mobile tab bar is Orders, Products, Today, More. State where Stock lives on mobile (inside More?).
- Responsive: "Offline: browsing works with what is already loaded" is compatible with the Instagram in-app-browser rule (no service-worker-only features) only if it means in-memory data. Say so.
- Dates are consistent: 9 Oct 2026 is a Friday, so "cancels on Fri 16 Oct" is 7 days out, correct. Arithmetic in Flow 4 (399, 21, Accra 2 and Kumasi 2) is correct. Flow 3 arithmetic is correct on its own terms (see section 1 for the basis issue).
- Contrast script: 46 pairs recomputed. Table values all agree. Two prose claims are off (section 2).
