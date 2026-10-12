# Accessibility and Mobile-Usability Review

Scope: `DESIGN.md` and `EXPERIENCE.md` (both draft, 2026-10-09), with the PRD for context. Reviewed against WCAG 2.1 AA (NFR-5). Where a 2.2 criterion is the better guide for the product, it is flagged as "2.2 guidance". Specs were not edited.

Short names: DS = DESIGN.md, EX = EXPERIENCE.md.

## Verdict

Conditional pass. The visual layer in DS is strong: the contrast table is computed, status never relies on colour alone, targets are 44px, zoom is not disabled, and there is a focus ring and a reduced-motion rule. The behaviour layer in EX states the right principles, but several areas are missing or contradict each other. The two gaps that would block real users are:

- the unwarned 30-minute admin timeout, and
- the underspecified WhatsApp-code login step.

Five more areas need concrete specs before build:

- live-region announcements
- autocomplete and input purpose
- the undo window
- gesture alternatives
- low-bandwidth order and upload recovery

Strengths worth keeping:

- Delivery wording and sold-out text are plain and never colour-only.
- Placeholders are examples only.
- The error pattern moves focus to a summary and keeps entered data.
- Photo reordering has button alternatives.
- The unopened highlight carries a text label.
- Shoppers face no timed steps.

---

## Critical

### C1. 30-minute inactivity sign-out has no warning, extension or work-preservation (WCAG 2.2.1)
- Location: EX "Decisions Applied After Review of Gaps" (last section; PRD FR-37). The Accessibility Floor line "Time-limited steps" lists only payment-link expiry and the 7-day countdown. The session timeout is not mentioned anywhere in the States table or Flows.
- Problem: WCAG 2.2.1 requires the user to be warned and given at least 20 seconds to extend, unless the limit is longer than 20 hours or essential. A session timeout is not exempt.
  - The riskiest screens are long forms: the product editor with several photos, the stock grid, and the order detail with a phone call in progress.
  - Staff phone customers for several minutes and the admin tab sits idle. They then return to find the session expired and unsaved edits lost.
  - On a phone, the browser may also be backgrounded while they use WhatsApp. Whether this counts as inactivity is undefined.
- Fix: add a State Pattern "Session about to expire".
  - Show a modal dialog (`role="alertdialog"`) 2 minutes before sign-out. Copy: "You will be signed out in 2 minutes because the page has been idle. Stay signed in?" Buttons are "Stay signed in" (primary, initial focus) and "Sign out now".
  - Announce the warning once. Do not announce a per-second countdown; update the visible number every 10 to 15 seconds in a non-live element.
  - Any pointer or key activity, or the dialog button, extends the session.
  - Define inactivity by user input, not by network calls.
  - Autosave admin editor drafts (product, stock grid, photo manager) to local storage every few seconds. After re-login, return to the same route with "We restored your unsaved changes." If the save fails, say so.
  - Never discard typed data on expiry. Re-authenticate with the password and the code, then retry the save.
  - Raise the idle limit while a form is dirty or an upload is in progress, or at least warn at the same threshold.
  - Pause the timer on a returning phone. Use a server-side idle clock, and on foreground check the session before the next write so a failed write shows a clear message.

### C2. WhatsApp-code step (login and password reset) is underspecified and is the highest lockout risk for non-technical staff
- Location: EX IA rows `/admin/login` and `/admin/login/verify`; State "Rate-limited or wrong login". DS has no spec for a code input.
- Problems:
  - No input spec: the field type, length, grouping, and whether it is one field or six boxes.
  - No `autocomplete="one-time-code"`, no `inputmode="numeric"`, and no paste allowance. Note that iOS and Android autofill and WebOTP read SMS, not WhatsApp. So do not rely on autofill; design for manual entry and paste.
  - Staff switch to WhatsApp to read the code. Mobile browsers and in-app browsers often reload or evict the page. The verify state is not required to survive a reload, the back button, or the user returning after the switch.
  - Wrong code: "That code is not right." has no `role="alert"` or focus behaviour, and no mention of the code expiry time or attempt limits.
  - The "Resend after 30 seconds" countdown has no accessible treatment.
  - Login and reset fields have no autocomplete or password-manager guidance. No show/hide password toggle is specified.
  - Rate-limit copy says "Wait 15 minutes" with no time reference.
- Fix: add a "Code entry" component pattern.
  - Use one text input with `inputmode="numeric"`, `autocomplete="one-time-code"` and `maxlength` equal to the code length. Do not use `type="number"`. Use `pattern="[0-9]*"`.
  - Show a visible label: "6-digit code from WhatsApp". Add helper text: "Check WhatsApp on the phone ending 67. It can take up to a minute." Use `letter-spacing` for readability, not separate boxes. Allow spaces on paste and strip them.
  - Preserve a pending-login token server-side with an expiry (for example 10 minutes). `/admin/login/verify` must survive reload and tab restore. Never drop the user back to a blank password form.
  - Wrong code: inline error under the field, linked with `aria-describedby`, `aria-invalid="true"`, and also in an `role="alert"`. Keep focus in the field and do not clear it.
  - Resend: the button reads "Resend code in 30 s". Do not live-announce each second. Announce once when it becomes available: "You can resend the code now." Use `aria-disabled` rather than `disabled`, so it stays focusable.
  - Password field: `autocomplete="current-password"` on login, `"new-password"` on reset, plus a labelled "Show password" toggle. The email-or-phone field is `type="text"` with `autocomplete="username"` and `inputmode="email"`. Allow paste into every field.
  - Rate-limit copy should state an exact time: "Try again at 14:35."
  - 2.2 guidance (3.3.8 Accessible Authentication): no cognitive tests, no paste blocking. Codes are fine if pasteable.

---

## High

### H1. No input-purpose tokens or mobile keyboard types anywhere (WCAG 1.3.5, 3.3.2)
- Location: EX Component Patterns "Phone field", "Newsletter form", "Discount code field"; Validation row "checkout"; Flow 1 step 5. DS Inputs has no attributes.
- Problem: autofill is the single biggest help for Ama typing on mobile data. Name, phone, email and address are all input-purpose fields under 1.3.5. Nothing is specified, and the landmark field is easy to mislabel.
- Fix: add a field table to EX.

| Field | Attributes |
|---|---|
| Name | `autocomplete="name"`, `autocapitalize="words"` |
| Phone | `type="tel"`, `inputmode="tel"`, `autocomplete="tel"` (or `tel-national` if the stored form is 0XX) |
| Address | `autocomplete="street-address"`, a textarea |
| Landmark | `autocomplete="off"` (no valid token; never `address-line2`), `autocapitalize="sentences"`. Label "Landmark, for example near the Total filling station". |
| Town/area | `autocomplete="address-level2"` |
| Newsletter email | `type="email"`, `autocomplete="email"`, `inputmode="email"` |
| Discount code | `autocomplete="off"`, `autocapitalize="characters"`, `spellcheck="false"` |
| Admin stock counts | `inputmode="numeric"` |

- Phone: do not use a rigid `pattern` that rejects spaces or `+233`. Normalise after the user leaves the field.
- Phone error text should be linked and say what is wrong. The Voice table already has good copy.
- Mark required with the word "required" in the label (already specified), not only in `aria-required`.

### H2. Live-region plan is incomplete: only the cart count is specified
- Location: EX Accessibility Floor ("cart count announced ... polite live region"); State Patterns; Component Patterns.
- Problem: "errors are announced" and "a screen reader hears a polite Loading" are all there is. These changes need announcements (WCAG 4.1.3):
  - cart subtotal and line changes
  - stepper quantity and the "That is all we have in this size." message
  - the stock-conflict banner at Place order
  - the admin new-order toast
  - the admin-home count "2 orders not opened yet." when it changes
  - the unopened highlight appearing after 30 minutes or clearing
  - order and payment status changes after an action
  - filter result count ("Show N results" and desktop live filtering)
  - "Load 24 more"
  - the offline and online notices
  - admin save success and failure
- Fix: define an announcement table, using these rules.
  - One persistent polite live region (`role="status"`) and one assertive (`role="alert"`), mounted at page load. Inject text after render.
  - Examples:
    - Add to cart: "Ankara dress, size M, added. Cart has 2 items."
    - Stepper: "Quantity 2. Subtotal GH₵ 840." Announce on commit, not each tap in a burst.
    - Stock conflict: `role="alert"` and move focus to the banner (it blocks the order). Flag the line with text and a link to the line.
    - Filters: "24 results" after the debounce.
    - Load more: "24 more items loaded. Showing 48 of 150." and move focus to the first new card.
    - Admin: "New order OF-1042 from Ama" (polite). Order status: "Order OF-1042 confirmed. Ships from Accra."
  - The time-based unopened highlight should not interrupt. Surface it through the polite count on admin home and the Orders list heading ("3 orders, 2 not opened yet"). Do not announce it per row.
  - Toast text must live in a `role="status"` container that is not inside an `inert` region. A toast rendered under an open dialog will be silenced, so errors in dialogs render inside the dialog.
  - Skeleton "Loading" announces once, not per skeleton.

### H3. Undo window contradicts the toast rule and is hard to use (WCAG 2.2.1, 3.3.4 intent)
- Location: EX Interaction Primitives ("toast and a link to undo within 10 seconds") vs Component Patterns "Toast" ("auto-dismiss after at least 6 seconds, pausable").
- Problem:
  - A 10s undo in a toast that dismisses at 6s is unreachable for the last 4s.
  - A time-limited action is a 2.2.1 concern: 10s is too short for screen-reader users, slow-motor users, and a phone user who looks away.
  - The bottom toast sits over the 72px bottom action bar and the tab bar on mobile.
  - After a status step the primary bar button morphs into the next action in the same spot, so a double tap can dispatch an order by accident.
- Fix:
  - Resolve the conflict: undo toasts stay for at least 30 seconds and pause on hover or focus. Also keep a persistent "Undo" or "Set back to Confirmed" action on the order detail (visible for the same time, or as a permanent "Correct status" action with a logged reason).
  - The undo control is a real button, keyboard reachable in logical order (place the toast after the action area in DOM), with `role="status"` text announcing "Order marked dispatched. Undo available for 30 seconds."
  - Position the toast above the bottom bars (`bottom: bar height + safe-area + 8px`).
  - Debounce or briefly disable the new primary action (about 400 ms) after a status step. Optional: keep an inline "Dispatched at 14:10. Undo" row on the order itself.
  - Confirm that undo is audit-logged (NFR-8).

### H4. Swipe and gesture-only interactions on touch (WCAG 2.5.1)
- Location: EX Component Patterns "Gallery" ("swipe on touch, arrows and thumbnails on desktop"); Interaction Primitives ("swipe in galleries and the cart drawer, pull-to-refresh").
- Problem: on touch, the gallery appears to have swipe only. Arrows and thumbnails are described for desktop. That fails 2.5.1 for switch, voice-control and screen-reader touch users on phones, who are the main audience. Drawer swipe-to-close has the Close button, which is fine. Pinch zoom is allowed (good).
- Fix:
  - Always render visible Previous and Next buttons (44px) and a position indicator on every viewport. Add "Photo 2 of 5" as visible text and use thumbnails or dots as buttons with names ("Show photo 3").
  - Use CSS scroll-snap so keyboard and AT users can scroll it. Alternatively use a carousel with `aria-roledescription="carousel"` and proper labels, with no auto-advance (already set).
  - Pull-to-refresh already has the Refresh button; keep that, and make sure pull-to-refresh does not trigger inside the Instagram browser and fight page scroll.
  - Any drag target (photo reorder, crop focus) needs a non-drag alternative. Reorder has one; see M5 for the crop.

### H5. Dialog, drawer and sheet focus management is stated at a high level only
- Location: EX Accessibility Floor ("focus moves into a drawer ... returns to the opener"); Component Patterns "Cart drawer", "Confirmation dialog", "Confirm order dialog", "Transfer dialog"; DS `drawer`.
- Gaps:
  - Initial focus target is not defined. For destructive dialogs, focus should land on the heading or the safe button ("Keep order"), not the destructive one.
  - Return-focus fallback: the opener often disappears or changes (Confirm order, Add to cart then drawer, Remove last cart line, Mark unreachable). Focus is then lost to `<body>`.
  - Modal semantics: `role="dialog"` or `alertdialog`, `aria-modal`, an `aria-labelledby` heading, background `inert`, page scroll lock.
  - Hardware and in-app browser Back button: the mobile bottom-sheet cart and the filter sheet should be closed by Back, not navigate away from the product page. Instagram's browser may exit entirely.
  - Bottom sheet on 360px vs right drawer on desktop is the same component and needs one focus contract.
  - After Add to cart the drawer steals focus from the product page, so the user loses place; this is acceptable only if the opener is restored on close.
  - The sticky bottom bars can hide focused elements (2.4.7 and 2.4.11 in 2.2).
- Fix:
  - Initial focus: the dialog heading (`tabindex="-1"`) for informational dialogs, the safe button for destructive ones, the first field for forms (transfer, deposit).
  - Return focus: the opener if it still exists, else the nearest logical heading ("Order OF-1042" `h1` or the cart icon). Never `<body>`.
  - Push a history entry when a sheet or drawer opens and pop it on close, so Back closes the overlay. Verify this in the Instagram and WhatsApp browsers.
  - After removing a cart line, move focus to the next line's Remove or to the drawer heading. When the cart empties, focus the "Browse the shop" button and announce "Your cart is empty."
  - Set `scroll-padding-bottom` on `html` equal to the sticky bar height plus safe-area, so focus never lands under a bar.
  - A Radio group inside a dialog needs a `fieldset` and `legend` ("Ship from which stockroom?"). Disabled stockrooms use `aria-disabled` with the reason in `aria-describedby`, so a screen-reader user hears "Kumasi, only 1 in Kumasi, need 2" and not a skipped item.

### H6. Order cards and rows: nested interactive content and an aria-label that overrides visible text
- Location: EX Component Patterns "Order card (mobile) / row (desktop)" ("Tap opens detail") together with "Call and WhatsApp buttons ... Shown in list rows and detail"; Accessibility Floor ("order list rows read 'Order OF-1042, Ama Mensah, Kumasi, GH₵ 420, New, Unpaid, not opened yet.'").
- Problem:
  - A whole-card link that also contains Call and WhatsApp links is nested interactive content, which is invalid and unreliable in screen readers and for tap targets.
  - If the read-out string is applied with `aria-label`, it replaces the visible text and breaks Label in Name (2.5.3) for voice control users, and it hides the badges.
  - A highlighted unopened order must also keep the visible "Not opened yet" text in the accessible name.
- Fix:
  - Use the stretched-link pattern. One primary link (the order reference or customer name) with `::after` covering the card, and Call and WhatsApp buttons raised above it with their own 44px target and an 8px gap. Never put them inside the same `<a>`.
  - Build the accessible name from the visible content order (reference, name, area, total, status, payment, not opened yet). Avoid `aria-label` on the link.
  - Render lists as `<ul>` or `<table>`. On desktop use a real `<table>` with `<caption>`, `scope`, and `aria-sort` on sortable columns.
  - Call and WhatsApp names should include the order or phone context ("Call Ama, order OF-1042") if several are on screen.

### H7. Reflow at 320px and 400% zoom is asserted but not designed for the dense admin screens
- Location: EX Accessibility Floor ("reflow to a single column at 320px and at 400% zoom"); Responsive table (admin tables become cards at 768px; "Stockroom stock grid", "Daily review").
- Problem:
  - 400% zoom on a 1280px laptop is a 320 CSS px viewport that is also about 200px tall. The 72px sticky bottom bar plus the header would consume most of the height. Media queries based on width only will do the right thing for columns, but fixed bars are the risk.
  - Several things have no narrow layout: the variant-by-stockroom grid with numeric steppers (FR-20), the Daily review summary, the photo manager, the transfer dialog, and the desktop Orders table with a side panel at 320px.
  - Two-dimensional data tables are the main exception allowed in 1.4.10, but only when needed. A card layout per variant is better on phone.
- Fix:
  - Add rules for short viewports: when `max-height` is under about 500px, sticky bars become static (scroll with content) and the header is not sticky.
  - Stock grid at narrow widths: one card per variant with a labelled row per stockroom ("Red / M, Accra: [ - ] 4 [ + ]"). Each count is a real labelled input with a stepper, not a grid cell.
  - Define 320px wireframes or written rules for Daily review, Photo manager, Transfer dialog, Confirm-order dialog (scrolls inside, close always visible).
  - Test list: 320px, 400% zoom, 200% text-only zoom, user text-spacing override, landscape on a phone.
  - Dialogs and drawers must scroll internally and never exceed the visual viewport; the primary action stays reachable (sticky within the dialog, not the page).

### H8. Order placement on slow or dropped mobile data has no timeout, duplicate-submit or recovery behaviour
- Location: EX State "Loading" ("Placing order..." not re-submittable); "Error (page load)"; "Offline"; Flow 1 step 6.
- Problem: on 3G or flaky 4G inside Instagram's browser, the request can take more than 20s or be lost after the server created the order.
  - The shopper does not know if the order exists. Retrying may create a duplicate order, and a duplicate also reserves stock twice (NFR-2).
  - No behaviour is defined for a timeout, a lost response, or a Paystack return that is abandoned or fails. Payment return handling in the in-app browser is a known failure point.
- Fix:
  - Use a client-generated idempotency key per checkout attempt. A retry returns the same order.
  - After about 15s, keep the button in its busy state and show an inline status: "This is taking a while. Please do not tap again. We are still sending your order." Announce it politely.
  - On timeout or failure, show: "We are not sure your order went through. Check before trying again" with a "Check my order" action that looks it up by phone and recent time or by the idempotency key. Preserve every field (already promised).
  - Define the Paystack return states: success, failed or abandoned. Abandoned must keep the cart and the form and say "Payment was not completed. Your cart is saved."
  - Use `aria-busy` and `aria-disabled` (not `disabled`) on the submit button so focus and the announcement are not lost.
  - Persist the checkout draft (non-sensitive fields) in `sessionStorage` with a try/catch fallback, like the cart.

### H9. Admin photo upload over mobile data
- Location: EX Component Patterns "Photo manager"; Flow 5 step 1; PRD FR-21, FR-29.
- Problem: staff upload multiple phone-camera photos (5 to 12 MB each) on mobile data. "Auto-cropped and compressed" reads as a server step, which means the full original goes over the network first. No progress, retry, partial failure, or resume behaviour is defined. Large uploads are also exposed to the 30-minute timeout (C1) and the offline banner.
- Fix:
  - Resize and compress client-side before upload (long edge about 2000 px, quality about 0.8, to WebP or JPEG).
  - Show per-photo status with text ("Uploading 2 of 5", "Failed. Retry"), not colour. Add a Retry button and Cancel per file.
  - Uploads continue if the user navigates within the admin. Warn before leaving with pending uploads.
  - Keep each completed photo; a failed batch never loses finished ones.
  - Exclude uploads from the inactivity timer.
  - Announce completion and failure through the live region.

---

## Medium

### M1. Image alt strategy is thin for gallery, lookbook, hero and admin-entered content
- Location: EX Component Patterns "Gallery" ("Alt text on every image"); Accessibility Floor ("name, colour and view"); DS Do's. FR-27, FR-28, FR-29.
- Problems:
  - The same name plus colour string on five photos produces five identical announcements.
  - Lookbook "styled photos" and the hero are editorial. There is no source for their alt text, and non-technical admins are never asked for any.
  - Card and cart-thumbnail images next to the product name would be redundant.
- Fix:
  - Gallery: "Ankara dress, red, front view, photo 1 of 5". The view comes from a required select in the photo manager (Front, Back, Side, Detail, On model). Fall back to "photo N".
  - Cards and cart lines: when the product name is in the same link, the image is `alt=""`.
  - Add an optional "Describe this photo" field in the photo manager, lookbook manager and homepage manager, with a "Decorative" checkbox. Pre-fill a suggestion from the product name or look title. Lookbook photos default to "[Look title], photo N" plus linked product names.
  - Hero: must have alt or be marked decorative. If text is baked into an image, repeat it in real text.
  - Alt text is not tied to the photo's crop focus; do not auto-generate from filenames.

### M2. Status badge text is 12px but the rules say status is never under 14px
- Location: DS Typography ("Prices, sizes, order status, errors and instructions are never smaller than 14px") vs DS `badge-status` using `label-md` (12px).
- Fix: either badge text is `label-lg` (14px) or the rule says "badge labels may be 12px if they repeat information shown at 14px+ elsewhere". Prefer 14px for order and payment badges; they are what Esi reads on a phone in the shop.

### M3. Links in body copy rely on colour alone
- Location: DS Colors. Primary `#994522` vs body text `#1f1b18` is about 2.6:1, below the 3:1 needed to distinguish links by colour.
- Fix: underline all links in running text (and in the footer and contact block), including on hover and focus. Add `text-decoration: underline` (with `text-underline-offset`) to the Components list. Inline links also need a larger tap area (padding or a minimum `min-height` of 44px in lists).

### M4. Sold-out size and disabled-control semantics
- Location: EX "Size selector" and State "Sold out size"; DS `size-option-unavailable`, Buttons ("Disabled ... 60% opacity").
- Problems:
  - "Focusable with an accessible name that says sold out" conflicts with "arrow keys move within size selectors" if native disabled radios are used (they are skipped).
  - Disabled Place order (offline) cannot take focus, so keyboard and screen-reader users never hear the reason.
- Fix:
  - Size selector is a `radiogroup` with `aria-disabled="true"` options. They stay in the arrow-key order and are announced "Size M, sold out, unavailable". Selecting one does nothing and announces "Size M is sold out."
  - Disabled primary actions use `aria-disabled="true"` plus `aria-describedby` pointing to the visible reason text. The reason text sits next to the button, not in a tooltip.

### M5. Photo manager crop and the stepper need keyboard and touch alternatives
- Location: EX "Photo manager" ("the admin can move the crop focus"); "Order status stepper".
- Fix:
  - Crop focus: add arrow buttons (up, down, left, right) and a "Reset" next to the preview, as with reorder. Announce the new position.
  - Reorder buttons: announce "Photo moved to position 2 of 5" in the live region and keep focus on the moved item's button.
  - Order status stepper: mark up as an ordered list, with `aria-current="step"` on the current status, visible text per step, and an off-screen summary "Step 2 of 5: Confirmed". Failed and cancelled are not steps in the sequence; render them as a separate badge.

### M6. Error summary and field messages need a concrete pattern
- Location: EX State "Error (form)"; Accessibility Floor.
- Fix:
  - The summary is a `role="alert"` heading and list at the top of the form ("2 things need fixing"). Each item is a link that focuses the field. The summary receives focus on submit, as specified.
  - Each field also shows its own message with an icon (DS), `aria-invalid="true"`, and `aria-describedby` that includes any helper text.
  - Do not validate on every keystroke; validate on blur or submit so screen-reader users are not interrupted while typing the phone number.
  - Inline errors outside a form (discount code "Apply", newsletter) announce through the polite live region and keep focus on the input.

### M7. Single-character keyboard shortcuts (WCAG 2.1.4, level A)
- Location: EX Interaction Primitives ("`/` to focus order search, `g o`, `g p`, `g d`").
- Problem: character-key shortcuts must be turnable off, remappable, or active only when the control has focus. Voice-dictation users and screen-reader users hit them by accident.
- Fix: drop the shortcuts for v1 (none is required), or add a "Keyboard shortcuts" toggle in More that is off by default, and ignore them while an input, textarea or select has focus.

### M8. Offline messaging promises something the architecture rules out
- Location: EX State "Offline" ("Browsing works with what is already loaded") vs Responsive & Platform ("no reliance on ... service-worker-only features"). Admin Offline row.
- Problem: without a service worker, a reload while offline shows the browser error page. `navigator.onLine` is also unreliable on flaky mobile data (it reports online with no real connectivity).
- Fix:
  - Detect failed requests, not only `online/offline` events.
  - Word the notice around the page in view: "You may be offline. What is on screen still works." Add "Try again".
  - Announce it politely (not assertive) and clear it when a request succeeds.
  - Do not disable Place order only on the `offline` event; let the request fail with the H8 recovery.
  - The admin banner is persistent, inline, and must also appear inside an open form, where a user is typing.

### M9. Skeletons and loading are heavy for low-bandwidth and lack degraded states
- Location: EX State "Loading", Performance guardrails; DS Brand & Style.
- Gaps: no Save-Data handling, no low-quality placeholder, no handling for image failure, no font-fallback metric matching (CLS under 0.1 with swapped web fonts).
- Fix:
  - Respect `Save-Data` and `prefers-reduced-data` where available: smaller image variants, no secondary gallery preloads, no hero video (already none).
  - Set the width and height or `aspect-ratio` on every image (already 3:4). Use a flat `surface-container` placeholder, not a shimmer.
  - Image failure: show the product name on the placeholder with a "Photo did not load. Retry" action. Alt text still reads.
  - Define fallback fonts with metric overrides (`size-adjust`, `ascent-override`) for Playfair Display and Plus Jakarta Sans so the swap does not shift the layout. Subset to Latin.
  - Prefer AVIF or WebP with a JPEG fallback; the first catalog row eager, the rest lazy. Keep the "Load 24 more" button (good: no infinite scroll).
  - A "Try again" button on every failed request, with the last good data kept (already specified).

### M10. Toast rules and error-in-toast
- Location: EX "Toast"; DS Toasts and banners.
- Fix: the rule "never for errors the user must act on" (DS) and "also written into the page for any error" (EX) overlap. Choose one: errors are never toasts. Success toasts use `role="status"`; they dismiss after at least 8 seconds, pause on hover and focus, and have a visible dismiss button. A toast that offers Undo follows H3.

### M11. Delivery-area drop-down and "remembered in browser" behaviour
- Location: EX "Delivery guidance block".
- Fix: use a native `<select>` (best on mobile, works in the Instagram browser) with a visible label "Where should we deliver?". Announce the resulting range in a polite live region. When a remembered area is pre-selected, say so ("Showing delivery guide for Kumasi. Change area.") so it does not look like the shopper chose it. Keep the page working if storage is blocked (try/catch, as with the cart).

---

## Low

- L1. Placeholder colour is not defined (DS says it is never `outline`). Set it to `on-surface-variant` (8.87:1) and keep placeholders as examples.
- L2. Tooltips on desktop icon buttons must satisfy 1.4.13: dismissible with Esc, hoverable, persistent until dismissed. Add this to DS Components "Icon buttons".
- L3. Reduced motion is stated for drawers, skeletons and parallax. Extend it to smooth scrolling, gallery transitions, toast entrances, pull-to-refresh and spinner pulsing. Implement it once with a global media query and a `no-preference` default for animation.
- L4. Admin `<table>` semantics on desktop (caption, `scope`, `aria-sort`, a labelled row-selection pattern for the side panel). The master-detail side panel needs focus handling when a row is chosen and a Close button that returns focus to the row.
- L5. Admin bottom tab bar: `<nav aria-label="Admin">`, `aria-current="page"` on the active tab, and a badge count in the accessible name ("Orders, 2 not opened"). Notification bell: "Notifications, 3 unread".
- L6. Skip link: add a second skip target on the desktop admin ("Skip to orders list") and make sure the skip link is not hidden under a sticky header when focused.
- L7. Filter chips need removal buttons named "Remove filter: Size M" and a defined focus target after removal (the next chip, or the filters button).
- L8. "Load 24 more" should be a button with the remaining count in its label ("Load 24 more, 102 left") and keep the footer reachable (already a goal).
- L9. Contrast values were not re-verified here. The claims in the table look plausible against the stated palette, and the restricted-use rules (outline, container colours) are sound. Add a CI check on tokens so a later change cannot silently break a pair.
- L10. Language: set `lang="en-GH"` on the document. If any Twi or Ga words appear in microcopy, mark them with `lang`.
- L11. Admin "Daily review" and money totals: when charts are added later, provide a table equivalent and non-colour encodings. Not needed for v1 as specified.
- L12. WCAG 3.3.4 (financial transactions): checkout shows a summary before Place order, which meets "checked", but add an explicit "Review your order" heading and make the summary reachable before the final button in reading order.

---

## Coverage map

| Area requested | Findings |
|---|---|
| Focus in drawers, sheets, dialogs, steppers, checkout | H5, M5, M6, L7 |
| Keyboard paths | H4, M5, M7, L4, L6 |
| Screen-reader announcements | H2, H3, H6, M6, M10 |
| Error messages and form labelling | H1, M6, C2 |
| Target sizes | M3 (inline links); the rest is fine as specified (44px, 8px gaps) |
| Reflow 320px and 400% zoom | H7, H5 (sticky bar occlusion) |
| Status not by colour alone | Pass as specified; M2 (badge size), M3 (links) |
| Motion and reduced motion | L3 |
| Image alt strategy | M1 |
| OTP, password, autofill | C2, H1 |
| Session timeout (2.2.1) | C1 |
| Undo window | H3 |
| Low bandwidth | H8, H9, M8, M9 |
