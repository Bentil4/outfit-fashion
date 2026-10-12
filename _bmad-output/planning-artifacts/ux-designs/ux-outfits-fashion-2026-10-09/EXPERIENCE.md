---
name: Outfit Fashion
status: final
created: 2026-10-09
updated: 2026-10-09
sources:
  - ../../prds/prd-outfits-fashion-2026-10-09/prd.md
  - ../../briefs/brief-outfits-fashion-2026-10-09/brief.md
---

# Outfit Fashion: Experience Spine

> Behavior contract for the storefront and admin. Paired with `DESIGN.md` (visual identity; tokens referenced as `{path.to.token}`). The PRD is authoritative for behavior (FR/NFR/UJ ids). This spine and DESIGN.md win over the Stitch mockups in `imports/` on any conflict (stated once here; mockup links below are visual references only). Items marked [ASSUMPTION] are inferred; [OPEN] items need the owner.

## Foundation

Responsive web, two surfaces in one Angular app family: the public **storefront** (anonymous shoppers, no accounts) and the **admin** (owner and staff, login required). Built with Angular, Spartan.ng components and Tailwind CSS, mobile first. Spartan.ng and Tailwind defaults are inherited; DESIGN.md supplies the brand layer (terracotta palette, Playfair Display and Plus Jakarta Sans, corner radii, 44px targets, focus ring), and this spine specifies only the behavioral delta. API is NestJS (out of UX scope). Currency is GHS, written `GH₵` with the amount, for example `GH₵ 420`.

Primary device: a mid-range Android phone on mobile data, often opened from Instagram's in-app browser or a WhatsApp link. Shoppers on desktop and laptop are fully supported (PRD UJ-1). Admin is used on a phone in the shop or on the move, and on a laptop at a desk.

Design baseline is 360px wide; layouts must still work at 320px (NFR-6). Language is English only (multi-language is out of scope).

## Information Architecture

### Storefront

| Route | Screen | Reached from | Serves |
|---|---|---|---|
| `/` | Home: hero, category showcase (Women, Men, Accessories, Lookbook), featured products, newsletter ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_home_mobile/)) | Logo, entry link | FR-1, FR-28 (display), FR-5 |
| `/shop` and `/shop/:category` | Catalog: grid, search, filter sheet, sort ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_catalog_filters_mobile/)) | Home, header nav | FR-2 |
| `/search?q=` | Same catalog view with a search term (search field in header opens it) | Header search | FR-2 |
| `/product/:slug` | Product page: gallery, size selector, delivery cost guidance, add to cart ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_product_detail_page_mobile/)) | Catalog, lookbook, shared links | FR-3, FR-10, FR-6 |
| Cart drawer (overlay, any page) | Quantity edit, remove, subtotal, go to checkout ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_cart_drawer_mobile/)) | Cart icon, after add to cart | FR-4, FR-9 (discount shown at checkout) |
| `/checkout` | Guest checkout: details, payment choice, discount code, summary ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_guest_checkout_mobile/)) | Cart drawer | FR-7, FR-8, FR-9, FR-10 |
| `/order/:ref` | Order confirmation ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_order_confirmation_mobile/)) | After placing order | FR-11 |
| `/lookbook` and `/lookbook/:slug` | Lookbook list and a single look with tagged products ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_editorial_lookbook_mobile/)) | Home, header nav | FR-27 (display) |
| `/about` | About, contact details, customer-care links, newsletter sign-up ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_about_contact_mobile/)) | Footer, header | FR-5 |
| `/contact` | Contact details only (address, hours, phone, WhatsApp, email) [ASSUMPTION: same content block as About, separate URL] | Footer | FR-5 |
| `/404`, error page | Not found and generic failure | Any bad link or failure | FR-6 (graceful sharing), states |

FR-6 is cross-cutting: every storefront route has a unique title, description and Open Graph image (product pages use the primary photo, name and price) so links preview on Instagram and WhatsApp; routes are server-rendered or prerendered for indexing [ASSUMPTION: Angular SSR]; a sitemap and clean slugs exist.

### Admin

| Route | Screen | Reached from | Serves |
|---|---|---|---|
| `/admin/login` | Email or phone plus password (Stitch PIN login [Stitch PIN login](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_login_pin_mobile/) is superseded: password plus WhatsApp code) | Direct, or after session expiry | FR-37, FR-38, NFR-3 |
| `/admin/login/verify` | WhatsApp code (second step) ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_whatsapp_otp_verification_mobile/)) | After password | FR-38, NFR-3 |
| `/admin/login/forgot` | Forgot password: enter email or phone, a WhatsApp code is sent | Login link "Forgot password?" | FR-37 |
| `/admin/login/reset` | Reset password: enter the WhatsApp code, then a new password twice | After forgot | FR-37 |
| `/admin` | Home: orders needing attention (unopened, new, unreachable and held countdowns), notification feed ([Stitch desktop](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_operations_dashboard_desktop/)) | After login | FR-12, FR-17, FR-18 |
| `/admin/orders` | Orders list: status, payment and "held for re-delivery" filters, search by name, phone, reference ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_orders_list_mobile/)) | Nav | FR-12, FR-16, FR-17 |
| `/admin/orders/:id` | Order detail and all order actions ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_order_detail_mobile/)) | List, notification | FR-13, FR-14, FR-15, FR-16, FR-17, FR-18, FR-19, FR-26, FR-33, FR-34, FR-36, FR-22, NFR-8 |
| `/admin/daily` | Daily review: orders by status, stock levels, money by method, paid or unpaid ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_daily_review_reconciliation_mobile/)) | Nav | FR-24 |
| `/admin/products` | Product list with search, quick stock change ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_products_inventory_mobile/)) | Nav | FR-21, FR-20 |
| `/admin/products/new`, `/admin/products/:id` | Product editor: details, per-product sizes and colours, per-stockroom stock, photos ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_add_new_sku_garment_mobile/)) | Products list | FR-20, FR-21, FR-29 |
| `/admin/stock` | Stock by stockroom, transfer between stockrooms (also offered from the order Confirm dialog when a stockroom is short), movement history ([Stitch desktop](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_inventory_sku_management_desktop/)) | Nav, product editor, order Confirm dialog | FR-20, FR-22, FR-32, FR-36 |
| `/admin/homepage` | Hero image and featured products | Settings (admin) | FR-28 |
| `/admin/lookbook`, `/admin/lookbook/:id` | Lookbook manager: pages with title, photos, linked products | Settings | FR-27 |
| `/admin/discounts` | Discount codes ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_discount_codes_mobile/)) | Settings (admin) | FR-23 |
| `/admin/delivery-areas` | Delivery areas: add, rename, reorder and remove areas, each with a rough cost range (low and high, GH₵) or "no range". These feed the product-page drop-down. Removing an area asks for confirmation | Settings (admin) | FR-35 |
| `/admin/stockrooms` | Add and rename stockrooms (Accra, Kumasi, more later) | Settings (admin) | FR-31 |
| `/admin/newsletter` | Sign-up list, export | Settings (admin) | FR-30 |
| `/admin/users` | Users and roles (admin and staff), invite, deactivate | Settings (admin) | FR-25 |
| `/admin/settings` | Hub linking the seven admin-only configuration screens above (homepage, lookbook, discounts, delivery areas, stockrooms, newsletter, users), plus the deposit rule display (threshold GH₵ 500 on item total after discount, before delivery; percent) [ASSUMPTION: admin-editable] ([Stitch](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_settings_hub_configuration_mobile/)) | Nav (More) | FR-23, FR-34, FR-35 |

Admin navigation: bottom tab bar on mobile (Orders, Products, Today, More), left rail on desktop. Staff see Orders, Products, Stock, Today (without money totals); the Settings hub, discounts, delivery areas, stockrooms, homepage, lookbook, newsletter, users, refunds and money totals show only for admin [ASSUMPTION per PRD Roles; exact permissions are [OPEN]]. Hidden surfaces are not shown disabled; a direct URL shows "You do not have access to this page."

### Surface closure (every FR has a surface)

| FR | Surface | FR | Surface |
|---|---|---|---|
| 1 | Home | 18 | Order detail (failed-delivery dialog, held-for-re-delivery state), Orders list filter, Admin home |
| 2 | Catalog, search | 19 | Order detail (refund, admin only) |
| 3 | Product page | 20 | Product editor, Stock |
| 4 | Cart drawer | 21 | Products list and editor |
| 5 | About, Contact, footer newsletter | 22 | Product page (total), Stock, Order detail (reserve, then deduct at confirmation) |
| 6 | All storefront routes (meta) | 23 | Discounts |
| 7 | Checkout | 24 | Daily review |
| 8 | Checkout | 25 | Users, Login |
| 9 | Cart (code entry at checkout), Checkout, Confirmation | 26 | Order detail (record collection) |
| 10 | Product page, Cart, Checkout | 27 | Lookbook manager, storefront Lookbook |
| 11 | Order confirmation | 28 | Homepage manager, Home |
| 12 | Admin home, notifications, Orders list | 29 | Product editor (photos) |
| 13 | Order detail | 30 | Newsletter |
| 14 | Order detail | 31 | Stockrooms |
| 15 | Order detail | 32 | Stock (transfer) |
| 16 | Order detail, Orders list | 33 | Order detail (confirm dialog) |
| 17 | Order detail, Orders list, Admin home | 34 | Order detail (deposit request) |
| 35 | Settings, Delivery areas (admin defines); Product page drop-down (remembered in browser) | 36 | Order detail (Confirm dialog shortage prompt with Transfer stock or choose another stockroom), Stock (transfer) |
| 37 | Login (Forgot password), Reset password, session-timeout alertdialog on every admin screen | 38 | Login, Verify (password, then WhatsApp code) |

UJ-1 lands on Home, Product, Cart, Checkout, Confirmation. UJ-2 lands on Product (sold out), Checkout (stock conflict), Confirmation (contact for cancel). UJ-3 lands on Admin home, Order detail, Daily review, Product editor.

## Voice and Tone

Microcopy only; brand voice is in DESIGN.md. Plain English, short sentences, warm and direct, as a boutique owner would speak to a customer. Ghana context: `GH₵`, mobile money (MoMo), landmarks, "call" and "WhatsApp" as the main contact verbs. No slang that needs explaining, no exclamation marks, no emoji in UI copy, no urgency language.

| Do | Don't |
|---|---|
| "Delivery fee: confirmed by phone after you order" (exact wording, at checkout, cart and confirmation) | "Free delivery" or "Delivery in 4 hours" or any tracking claim |
| "We will call or WhatsApp you to confirm your order." | "Your order is being processed by our system." |
| "Roughly GH₵ 20 to 35 to Accra. A guide only. The real fee is confirmed by phone." (product page, area-based) | "Delivery: GH₵ 25" (a fixed price) |
| "Size M is sold out." | "Oops! Gone forever!" or "Only 2 left!" |
| "Landmark, for example near the Total filling station" | "Address line 2" |
| "Enter a Ghana phone number, for example 024 123 4567." | "Invalid input" |
| "This code is not valid or has expired." | "Error 422" |
| "Pay on delivery (cash or mobile money)" / "Pay now online with Paystack" | "COD" |
| Admin: "Not opened yet." / "Cancels on Fri 16 Oct (6 days left)." | "ALERT: STALE ORDER" |
| Admin: "Refund GH₵ 424. We keep 5% of the items paid (GH₵ 21). Pay by mobile money to 024 123 4567, then record it." | "Refund the customer?" with no amounts |

Contact details, address, opening hours and phone numbers in copy are `[OPEN: address]`, `[OPEN: opening hours]`, `[OPEN: phone]`, `[OPEN: WhatsApp number]`, `[OPEN: email]` placeholders in specs and seed data; no sustainability or craft claims appear until supplied (`[OPEN: story]`).

## Component Patterns

Behavioral. Visual specs are in DESIGN.md Components.

| Component | Use | Behavioral rules |
|---|---|---|
| Product card | Home, catalog, lookbook | Whole card is one link to the product page. Shows 3:4 photo, name, 2-line description, price. Sold-out product keeps its place, shows "Sold out" tag. No quick-add, no wishlist heart. |
| Size selector | Product page | Sizes are free text per product, defined by the admin (decided; no fixed scale). One selected at a time, none preselected. Unavailable sizes are visible, marked "Sold out", and not selectable (focusable with an accessible name that says sold out). Availability is the total across stockrooms; the shopper never sees stockroom names or counts. |
| Colour selector | Product page | Only when the product has colour variants; swatch plus colour name text. Changing colour updates photos and size availability. |
| Delivery guidance block | Product page | Area drop-down (native select, labelled "Delivery area"). After a pick, shows "Roughly GH₵ X to Y. A guide only. The real fee is confirmed by phone." The areas are defined by the admin (FR-35) and shown in a drop-down. The pick is remembered in the browser only (decided); if the remembered area was later removed, the picker resets to "Choose your area". If the area has no range set: "Delivery cost is confirmed by phone after you order." |
| Gallery | Product page | Primary photo first. Swipe on touch is a convenience only: previous and next arrow buttons (44px, accessible names "Previous photo" and "Next photo") and a thumbnail strip are always available on every breakpoint (WCAG 2.5.1), plus a visible "Photo 2 of 5" text. Arrow keys move between photos when the gallery has focus. Pinch zoom allowed. Alt text on every image. |
| Cart drawer | Any page | Opens after Add to cart and from the cart icon. Lines: photo, name, size, colour, quantity stepper (min 1), Remove (text button). Subtotal. Note: "Delivery fee: confirmed by phone after you order". Button "Checkout". Focus trapped; Esc closes. Cart lives in the browser (localStorage), survives reload. |
| Quantity stepper | Cart | Plus and minus 44px; cannot exceed available total for that size. At max: message "That is all we have in this size." |
| Filter sheet | Catalog | Category, size, colour, price range. Applies on a "Show N results" button on mobile, live on desktop sidebar. Active filters shown as removable chips. Sort: newest, price low to high, price high to low. |
| Search | Header | Field with visible label on focus; submit with Enter or the search button; results use the catalog grid. |
| Discount code field | Checkout | Text field and "Apply" button. Valid: shows the discount line and new total. Invalid or expired: inline error. Removable. |
| Payment choice | Checkout | Two radio options: "Pay on delivery (cash or mobile money)" and "Pay now online with Paystack". If the order meets the deposit rule, a note appears under pay-on-delivery: "For your first order of GH₵ 500 or more, we will ask for a deposit before dispatch." (threshold basis: item total after discount, before delivery) [ASSUMPTION: shown to the shopper so the request is no surprise; the deposit is requested by the admin, not at checkout]. |
| Phone field | Checkout, admin | Validated as a Ghanaian number (accepts 0XX XXX XXXX and +233 forms), stored normalized. Error says what is wrong. |
| Newsletter form | Home, About, footer | Email (and optional phone is not requested). One field, "Join the list" button. Success inline: "Thanks. You are on the list." Duplicate email: same success message (no leak). |
| Order status stepper and badges | Admin | Order status (new, confirmed, dispatched, delivered, failed, cancelled) and payment status (unpaid, part-paid, paid, refunded) are two separate badges, each with an icon and text. |
| Call and WhatsApp buttons | Admin orders | `tel:` and `https://wa.me/` links, 44px, labeled "Call Ama" and "WhatsApp Ama" (customer first name). The accessible name always contains the visible text (WCAG 2.5.3): `aria-label` is either omitted or starts with the visible words, for example "Call Ama, 024 123 4567". Shown in list rows and detail. WhatsApp link prefilled with a short greeting that includes the order reference [ASSUMPTION]. |
| Order card (mobile) / row (desktop) | Admin list | Reference, customer name, area, total, status and payment badges, time since placed. Unopened for 30 minutes: highlight (see State Patterns). Tap opens detail. Not a whole-card link: the card is a container; the reference or customer name is the one real link to detail, extended over the card with a stretched-link pattern (`::after` overlay), and the Call and WhatsApp buttons sit above that overlay (higher stacking, own focus order) so no interactive element is nested inside another link. Desktop row: the same pattern. |
| Confirm order dialog | Order detail | Required: choose the stockroom the order ships from (list of stockrooms, each showing whether it has enough of every line). Shows the order's origin stockroom afterwards. Stock is reserved when the order is placed and deducted from the chosen stockroom only at confirmation (FR-36). If the chosen stockroom is short for any line, the dialog prompts: "Only 1 in Kumasi, need 2. Transfer stock to Kumasi or choose another stockroom." with a "Transfer stock" button (opens the Transfer dialog from here, then returns to Confirm) and the other stockrooms listed. Confirm stays disabled until one stockroom covers every line. |
| Stockroom stock grid | Product editor, Stock | Grid of variants by stockroom with numeric steppers; Save writes one change set. Stock cannot go below 0; error inline. Under 640px the grid reflows to one card per variant (variant name as heading, a labelled stepper per stockroom) with no horizontal scroll, and it reflows the same way at 400% zoom. |
| Transfer dialog | Stock | Variant, from stockroom, to stockroom, quantity (max = from-stockroom count). Confirm button shows "Move 3 of Red / M from Accra to Kumasi". Recorded with who, when, quantity. |
| Photo manager | Product editor | Upload multiple (camera or gallery). Drag handles and also Move earlier / Move later buttons (keyboard and touch alternative). One marked primary ("Main photo"). Uploads are auto-cropped to 3:4 and compressed; the crop is previewed and the admin can move the crop focus [ASSUMPTION]. Images are resized client-side before upload (long edge about 1600px, compressed) to suit mobile data [ASSUMPTION: size]. Each photo shows a progress bar with text ("Uploading 2 of 4, 60%"); a failed upload shows "Photo 3 did not upload." with Retry and Remove, and the other photos are unaffected. Retrying never creates a duplicate. |
| Confirmation dialog | Cancel, refund, mark unreachable, hold or restock | States the consequence with amounts and stock effect (before confirmation: "The reserved stock is released."; after confirmation: "Stock returns to Accra."); destructive confirm button repeats the action ("Cancel order"), the safe button is "Keep order". |
| Export button | Newsletter | Downloads CSV [ASSUMPTION: CSV]; confirms "Downloaded 128 sign-ups." |
| Toast | Admin and storefront | Auto-dismiss after at least 6 seconds, pausable, and also written into the page (not toast-only) for any error. A toast that carries an Undo button does not dismiss while undo is active (see Undo); its text is also sent to the polite live region. Toasts sit above bottom bars and never cover a focused element. |
| Undo | Admin status steps | For simple status steps only. A focusable "Undo" button with text "Undo (28s)" stays available for at least 30 seconds, placed above the bottom action bar (not inside a vanishing toast). The countdown pauses while the button or its container has focus or hover, and pauses when the tab is hidden. It is a button, reachable in tab order right after the action, and the remaining time is not announced every second (announce once: "Undo available for 30 seconds"). After the window closes the button is removed and the change stays. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Loading | Catalog, product, admin lists | Skeletons that match the final layout (3:4 image blocks, order cards). Image boxes reserve their 3:4 ratio so layout does not jump (CLS under 0.1). Buttons show "Placing order..." with a spinner and are not re-submittable. A screen reader hears a polite "Loading". |
| Empty catalog or search | Catalog | "We found nothing for 'kente shirt'." Below: clear-filters button and the category links. |
| Empty cart | Cart drawer | "Your cart is empty." Button "Browse the shop". |
| Empty lookbook | Lookbook | "New looks are coming soon." Button back to shop. |
| Empty admin lists | Orders, products, newsletter, lookbook | Plain sentence plus the next action, for example "No orders yet. New orders will appear here and in WhatsApp." / "No products yet. Add your first product." |
| Error (page load) | Any | Inline banner: "We could not load this page. Check your connection and try again." with a Try again button. Last good data stays visible when there is any. |
| Error (form) | Checkout, admin forms | Inline message at the field and a summary at top; focus moves to the summary; entered data is never cleared. |
| Offline | Storefront | A persistent notice: "You are offline. Browsing works with what is already loaded. Reconnect to place your order." Place order is disabled with that reason shown. Cart stays. |
| Offline | Admin | Banner: "You are offline. You can read what is loaded. Changes will not be saved until you reconnect." Write actions are disabled with the reason; nothing is queued silently [ASSUMPTION]. |
| Sold out size | Product page | Size shown struck through, dashed, labeled "Sold out", not selectable. If every size is sold out: the Add to cart button is replaced by "Sold out" text and the page stays indexable. |
| Sold out while shopping | Cart, checkout | On placing the order the server re-checks stock. If a size sold in the meantime (FR-10): the order is not placed; a banner states "Size M of the Ankara dress just sold out." the line is flagged, the shopper can remove it or pick another size, and the rest of the form is kept. |
| Stock conflict in admin | Confirm dialog | A stockroom without enough stock for a line is shown disabled with the text "Only 1 in Kumasi, need 2". The dialog prompts the admin to transfer stock or choose another stockroom (FR-36); the reservation stays in place until the order is confirmed or cancelled. |
| Order not opened for 30 min | Admin list, home | `highlight-unopened` with the label "Not opened yet" and the elapsed time. The highlight clears when anyone opens the order. Admin home counts them: "2 orders not opened yet." [ASSUMPTION: highlight only, no extra push in v1] |
| Order in New for over 24 hours | Admin home, list | Warning flag "New for over 24 hours" with the age on the card; the admin home counts them ("1 order waiting over 24 hours."). The flag clears when the order leaves New. Nothing is cancelled automatically. |
| New order arrives | Admin | Bell badge with number, toast "New order OF-1042 from Ama", a WhatsApp message and an email go out (FR-12). In-app notification list is on admin home. |
| Unreachable, 7-day countdown | Order detail, list, home | After "Mark unreachable": warning banner "Could not reach the customer. This order cancels on Fri 16 Oct, in 7 days. Stock is released if the order was not yet confirmed, or restored to the origin stockroom if it was." Days left shown on the card. "Reached the customer" button clears it. When the week passes the order is cancelled automatically, stock restored, and the log reads "Cancelled automatically: customer unreachable for 7 days." |
| Payment: unpaid | Order detail | Neutral badge "Unpaid" (pay on delivery, or online payment not yet made). |
| Payment: payment link sent | Order detail | Info note "Link sent by WhatsApp at 14:05. Expires in 24 hours." with Resend. Expired shows "Link expired" and Resend. Failed or abandoned: stays Unpaid (order not cancelled). |
| Payment: part-paid | Order detail, list | Warning badge "Part-paid", with the line "Deposit GH₵ 150 paid. Balance GH₵ 350 to collect on delivery." |
| Payment: paid | Order detail, list | Success badge "Paid" with method and time. Manual path (admin only; staff UI hides it): "Mark as paid" after checking Paystack requires a confirmation and notes who did it. |
| Payment: refunded | Order detail, list | Info badge "Refunded" with amount, deducted 5%, the mobile money number paid, who recorded it and when. The refund is paid manually by mobile money and recorded by the admin (amount, number, date); there is no automatic Paystack refund. |
| Failed delivery | Order detail | Admin-only dialog (staff or admin can mark the order Failed, but only the admin decides) "What should happen to the goods?" with "Hold for re-delivery" (pre-selected when the order is paid) and "Return to stock" (pre-selected when the customer refused to pay). Return to stock restores stock to the origin stockroom. |
| Failed: awaiting admin decision | Order detail, list, home | After staff or admin marks the order Failed and before the admin decides, a warning badge "Awaiting admin decision" shows next to the Failed status. Admin sees the goods dialog; staff see the badge and "Waiting for the admin to decide what happens to the goods." with no hold, return or re-deliver actions. |
| Held for re-delivery | Order detail, list, home | Info badge "Held for re-delivery" next to the order status and a banner "Goods are held. They return to stock on Fri 16 Oct (7 days left) unless you re-deliver." Days left show on the card and the countdown text updates daily, not live. Orders list has a filter "Held for re-delivery". Admin-only actions: "Re-deliver" (sets Dispatched again, clears the hold) and "Return to stock now" (confirmation dialog). After 7 days the goods return to the origin stockroom automatically and the log reads "Returned to stock automatically: held 7 days without re-delivery." |
| Cancel an unconfirmed order | Order detail | Dialog: "The reserved stock is released. Cancel this order?" No stock was deducted. |
| Cancel a part-paid order | Order detail | Dialog states that the deposit is refunded manually by mobile money with the same 5% deduction as any paid order (FR-19), shows the deposit paid and the refund line, and offers "Cancel and refund deposit" and "Keep order". After cancel the Refund action is available to the admin only, as for any paid order. |
| Session about to expire (admin) | Any admin screen | After 28 minutes without pointer, keyboard or touch input, an `alertdialog` opens: "You will be signed out in 2 minutes because this page has been idle. Stay signed in?" Buttons "Stay signed in" (initial focus) and "Sign out now". Announced once; the visible minutes-left text updates about every 15 seconds in a non-live element. Any button press extends the session; activity is user input, not background requests. On a phone returning from WhatsApp the session is checked before the next write and a clear message is shown if it expired (WCAG 2.2.1). |
| Session expired and draft restore | Admin forms | Product, stock and photo editor edits autosave as a local draft every few seconds [ASSUMPTION: interval]. At sign-out the draft stays on the device. After login the admin returns to the same route with "We restored your unsaved changes."; photos not yet uploaded must be added again and the message says so. If autosave fails the page says "Changes could not be saved on this device." Typed data is never discarded silently. |
| Login: pending code | Login verify | The pending verify state (which account, code sent time) is kept in session storage so a reload, a Back press or switching to WhatsApp and returning lands on the verify step, not the password step. |
| Checkout: offline or duplicate order | Checkout | Place order sends an idempotency key made when the form first renders, so a retry or double tap can never create two orders. If the request times out or the connection drops after sending: banner "We may have received your order. Check before trying again." with "Check my order" and "Try again" (safe, same key). The browser remembers the key, so resubmitting returns the existing order and shows its confirmation. The separate Check my order page stays reference plus phone only, with no lookup by key or by phone alone. The form and cart are kept. |
| Paystack: abandoned return | Confirmation | Shopper returns from Paystack without paying or cancels: the order page shows "Your payment was not completed. Your order is saved as unpaid. We will contact you, or you can pay again." with "Pay now with Paystack" (shown only once an admin-issued payment link exists) and the boutique contact buttons. The order is not cancelled. |
| Checkout: bot check (Turnstile) | Checkout | A Cloudflare Turnstile check runs before Place order. Loading: "Checking that you are not a robot..." in a polite status, Place order waits. Failed: "We could not verify this. Try again." with a Try again button and the form and cart kept. If it keeps failing or cannot load: "We could not run the security check. You can still place your order; we will confirm it by phone." (stricter rate limiting applies; a real shopper is never blocked silently). Works inside Instagram's in-app browser (no popups). Accessible per WCAG 3.3.8: no puzzle, transcription or other cognitive-function test. |
| Validation: checkout | Checkout | Name, phone, address, landmark are required; each has a plain-English message ("We need a landmark so the rider can find you."). |
| Rate-limited or wrong login | Login | "That email, phone or password did not match." (generic; never says which part is wrong). After repeated tries: "Too many tries. Wait 15 minutes or call the owner." [ASSUMPTION: 15-minute lockout]. Verify step: "That code is not right." in an inline `role="alert"` message with focus back on the code field, plus Resend available after 30 seconds [ASSUMPTION: 30-second resend]. |
| Permission denied | Admin | Hidden nav item; direct URL shows the access message. Staff never see Refund, Mark as paid, the failed-delivery decision, money totals or Settings. |
| Not found | Storefront | "We could not find that page." Links to Shop and Home. A removed product shows "This item is no longer available" with similar products from the same category. |

## Interaction Primitives

- Touch first: tap to act, swipe in galleries and the cart drawer, pull-to-refresh on admin Orders only (also a Refresh button).
- Add to cart does not navigate; it opens the cart drawer.
- Sticky bottom bar on mobile for Cart, Checkout and Order detail primary actions. It reserves its height as scroll padding (`scroll-padding-bottom`), so a focused field or button is never hidden behind it (WCAG 2.4.11).
- Keyboard: Tab order follows reading order; Esc closes the topmost overlay (drawer, sheet, dialog); Enter submits forms; arrow keys move within size selectors, radio groups and tabs. Admin desktop adds `/` to focus order search and `g o` / `g p` / `g d` to go to Orders, Products, Daily review [ASSUMPTION; none are required to complete a task].
- Overlays stack at most one level deep. Confirmation dialogs sit on a page, never on another dialog.
- Infinite scroll is not used; the catalog uses a "Load 24 more" button (keeps the footer reachable and counts visible). After loading, focus moves to the first new product and the polite live region announces the count (see Live Regions).
- Destructive or money actions (cancel, refund, mark paid manually, transfer stock, hold or restock) always use a confirmation dialog stating amounts and consequences. Non-destructive status steps (dispatch, delivered) are single-action with a toast and an Undo button for at least 30 seconds (see Undo in Component Patterns) [ASSUMPTION: undo only for status steps that do not trigger a message or stock change; Confirm order deducts stock, so it uses the Confirm dialog and is not undoable this way].
- Hover never carries essential actions. Tooltips are supplementary only.
- Motion: drawers and sheets slide 200ms; nothing auto-plays; no carousel auto-advance (hero is a single image).
- Banned: wishlist, urgency or scarcity badges, countdowns shown to shoppers, free-delivery progress bars, auto-opening popups, newsletter popups, fixed 4-digit PINs, shared staff terminals.

## Accessibility Floor

Behavioral. Visual contrast, sizes and focus ring are in DESIGN.md (tokens {colors.focus-ring}, {spacing.tap-target-min}, {spacing.body-min}).

- WCAG 2.1 AA on storefront and admin (NFR-5), with these 2.2 criteria also met: 2.2.1 timing adjustable (session warning), 2.4.11 focus not obscured, 2.5.1 pointer gestures (gallery, drawer), 2.5.3 label in name, 3.3.7 redundant entry, 3.3.8 accessible authentication (paste allowed, no cognitive test).
- Zoom and text scaling always allowed (no `user-scalable=no`); layouts reflow to a single column at 320px and at 400% zoom without two-direction scrolling.
- All interactive targets at least 44 by 44px ({spacing.tap-target-min}), with 8px between neighbours.
- Every icon-only button has an accessible name ("Open cart, 2 items", "Close", "Search", "Call Ama"); where there is room, a visible text label too.
- Every input has a visible label and an error message linked with `aria-describedby`; errors are announced; required fields marked with the word "required" as well as any asterisk.
- Colour is never the only signal: sold-out, status, payment state, unopened highlight, form errors always include text and an icon.
- Visible focus on every control; focus moves into a drawer, sheet or dialog on open (initial focus: the dialog title for informational dialogs, the first field for forms, the safe button for confirmation dialogs, "Stay signed in" for the session alertdialog), is trapped inside, and returns to the opener on close; if the opener was removed (for example a deleted line), focus goes to the nearest logical heading or the list container. On mobile, browser Back closes the topmost sheet or drawer instead of leaving the page (a history entry is pushed on open), and Esc does the same on desktop. After route change, focus moves to the page heading, and the title announces the page.
- Skip link to main content on every page.
- Screen reader texts: "Size M, sold out, unavailable"; cart count announced on change via polite live region; order list rows read "Order OF-1042, Ama Mensah, Kumasi, GH₵ 420, New, Unpaid, not opened yet."
- `prefers-reduced-motion`: drawers appear without sliding, skeletons do not shimmer, no parallax.
- Keyboard: every action reachable and operable without a pointer, including photo reordering (Move earlier and Move later buttons) and transfers.
- Images: product photos have alt text built from name, colour and view; decorative images are `alt=""`.
- Language set to `en-GH` [ASSUMPTION]; page titles unique.
- Time-limited steps: the payment link expiry, the 7-day unreachable and held countdowns and the 30-minute admin session timeout (with its 2-minute warning and Stay signed in) are shown in text and are admin-side only; shoppers face no timed steps.

## Admin Sign-in and Session

Applies FR-37 and FR-38. Stitch references: [login (PIN, superseded)](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_login_pin_mobile/) and [WhatsApp code](imports/stitch_outfit_fashion_web_app/outfit_fashion_admin_whatsapp_otp_verification_mobile/).

- Step 1 `/admin/login`: "Email or phone" (`autocomplete="username"`) and "Password" (`autocomplete="current-password"`, show/hide text button, paste allowed). Link "Forgot password?".
- Step 2 `/admin/login/verify`: one numeric field labelled "WhatsApp code" (not six boxes): `type="text"`, `inputmode="numeric"`, `autocomplete="one-time-code"`, `pattern="[0-9]*"`, paste allowed. WhatsApp codes are not read by SMS autofill, so manual entry and paste are the designed path. The page says where the code was sent ("Sent to WhatsApp on 024 *** 4567"). Wrong code: inline `role="alert"` "That code is not right." with focus back on the field.
- Pending-login state persists across reloads: the pending step and account are kept in session storage, so staff who switch to WhatsApp and return (even after the browser reloads the page) resume at the code step. Back goes to step 1 without losing the typed email or phone.
- Resend: "Send a new code" is disabled for 30 seconds [ASSUMPTION: 30 s]. The countdown is announced once ("You can ask for a new code in 30 seconds"), the visible number updates in a non-live element, and when it ends the live region says once "You can ask for a new code now."
- Lockout after repeated wrong tries is 15 minutes [ASSUMPTION: 15 min]; copy is in State Patterns.
- Password reset (FR-37): `/admin/login/forgot` (email or phone, then "We sent a code on WhatsApp") then `/admin/login/reset` (code field as above, "New password" and "Confirm new password", both `autocomplete="new-password"`, with the rules stated in text before typing). Success returns to login with "Your password was changed. Sign in with the new password." The response to an unknown account is the same as for a known one (no account leak).
- Session: 30 minutes of inactivity signs out (FR-37). The warning, extension, autosave and restore behaviour are the "Session about to expire" and "Session expired and draft restore" states.
- Fields use the tokens in Forms and Input Fields below.

## Forms and Input Fields

| Field | Where | `type` / `inputmode` | `autocomplete` | Notes |
|---|---|---|---|---|
| Full name | Checkout | text | `name` | Required. |
| Phone | Checkout, admin | `tel` / `inputmode="tel"` | `tel` | Accepts 0XX XXX XXXX and +233; normalized on save. |
| Street address | Checkout | textarea or text | `street-address` | Required. |
| Town or area | Checkout | text | `address-level2` | Required. |
| Landmark | Checkout | text | `off` | Required; per-delivery free text, not a stored profile value. |
| Email | Newsletter | `email` / `inputmode="email"` | `email` | One field. |
| Discount code | Checkout | text | `off` | `autocapitalize="characters"`, `spellcheck="false"`. |
| Search | Header, admin lists | `search` | `off` | `enterkeyhint="search"`. |
| Quantity, stock count, transfer quantity | Cart, admin | text with `pattern="[0-9]*"` / `inputmode="numeric"` | `off` | Steppers plus typed entry; min and max stated in text. |
| Price, delivery range, amount collected | Admin | text / `inputmode="decimal"` | `off` | `GH₵` shown as a visible prefix, not in the value. |
| Email or phone (admin login) | Login | text | `username` | |
| Password | Login | `password` | `current-password` | Show/hide button. |
| New password | Reset | `password` | `new-password` | Confirm field repeats it. |
| WhatsApp code | Verify, reset | text / `inputmode="numeric"` | `one-time-code` | Paste allowed. |

Checkout keeps entered values on error and never asks twice for the same information (3.3.7).

## Live Regions

One polite (`role="status"`, `aria-live="polite"`) and one assertive (`role="alert"`) region are mounted empty in the app shell at page load, on storefront and admin, and are never removed or re-created on route change (regions added late are not announced reliably). All announcements below write text into these two regions; components do not create their own live regions. Toasts duplicate their text into the polite region. The same text is not written twice in a row, and bursts are collapsed to the latest message.

| Event | Region | String |
|---|---|---|
| Item added or quantity changed | Polite | "Cart: 3 items, subtotal GH₵ 840." |
| Stock-conflict banner at checkout | Assertive | "Size M of the Ankara dress just sold out. Remove it or choose another size." |
| New order (admin) | Polite | "New order OF-1042 from Ama." |
| Unopened-order count changes | Polite | "2 orders not opened yet." |
| Order status or payment status change | Polite | "Order OF-1042 is now Confirmed." / "Order OF-1042 payment is now Part-paid." |
| Filter or search result count | Polite | "24 results." / "We found nothing for 'kente shirt'." |
| "Load 24 more" finished | Polite | "24 more products loaded. Showing 48 of 96." |
| Page or list loading | Polite | "Loading." then "Loaded." |
| Undo available | Polite | "Order OF-1042 marked Dispatched. Undo available for 30 seconds." |
| Resend code countdown (once) | Polite | "You can ask for a new code in 30 seconds." |
| Save result (admin) | Polite | "Saved." / assertive on failure: "Could not save. Your changes are kept." |

Form error summaries are not live: focus moves to the summary instead. The session-expiry `alertdialog` announces itself on open.

## Responsive & Platform

| Breakpoint | Storefront | Admin |
|---|---|---|
| 360px (baseline; works to 320px) | 2-column catalog, sticky Add to cart bar, full-screen filter sheet, bottom-sheet cart | Bottom tab bar, cards for lists, bottom action bar on order detail |
| 768px | 3-column catalog, product page photo above details | Cards in 2 columns; tab bar becomes left rail |
| 1024px and up | 3 to 4 column catalog with filter sidebar, product page split (gallery left, details right), cart as right-side drawer, header with inline nav | Left rail. Orders as a table with side panel for the selected order. Product list as a table with size columns and per-stockroom split. Daily review as a multi-column summary. Below 640px the dense admin stock grid, product table and Daily review become stacked cards (one per variant, order or day section) with labelled values; they reflow at 400% zoom without two-direction scrolling. |

Desktop storefront has no Stitch mockup; it follows DESIGN.md Layout & Spacing: 12 columns, max width {spacing.container-max}, serif headlines, larger photography.

**Instagram in-app browser and WhatsApp.** The storefront must work inside Instagram and WhatsApp in-app browsers: no reliance on popups, `window.open`, downloads, service-worker-only features or clipboard permissions; links to WhatsApp and phone use plain `https://wa.me/` and `tel:` links. The cart persists in `localStorage` with a try/catch fallback to in-memory state. External pages such as Paystack open in the same view and return to the confirmation page. Shared product links carry Open Graph tags (FR-6). The first screen shown from an Instagram link is the product page, with a visible logo link to Home.

Performance guardrails (NFR-1): responsive images with width-appropriate sources, lazy loading below the fold, hero and first product photo eager, fonts with swap, no autoplay video.

## Inspiration & Anti-patterns

- **Lifted from the Stitch export:** the tonal terracotta palette, serif plus sans pairing, docked bottom action bars, status step bar and call/WhatsApp quick actions on the admin order detail.
- **Rejected, not in the PRD:** wishlist hearts, quick-add, urgency or bestseller badges, free-delivery progress bar, worldwide or DHL, "4-hour" or tracking claims, 10% newsletter voucher, bespoke or custom-measure flows, rider assignment screens, cost and margin fields, low-stock thresholds, Meta catalog sync, extra payment methods (AT Money, bank transfer), "100% risk-free" guarantees.
- **Rejected, security:** four-digit PINs, Touch ID shortcuts, staff-name pickers on a shared terminal. Replaced by password plus WhatsApp code.
- **Rejected, accessibility:** text under 12px, `user-scalable=no`, unlabeled icon buttons, 36px chips.
- **Rejected, delivery wording:** any fixed delivery price. The shopper sees a rough cost range as guidance on the product page and the exact fee only after the phone call.

## Key Flows

### Flow 1: Ama orders a dress (UJ-1)

Ama, 27, Kumasi, on her phone, in Instagram's in-app browser on mobile data.

1. Ama taps the link under a boutique post and lands directly on the dress's product page (`/product/:slug`). The page loads with reserved 3:4 image space; the logo links to Home.
2. She swipes through the photos, reads the price and picks Size M. Size S shows "Sold out".
3. Under "Delivery" she picks "Kumasi" and sees "Roughly GH₵ 25 to 45. A guide only. The real fee is confirmed by phone." [rough range is an [OPEN] value set by the owner].
4. She taps Add to cart. The cart drawer opens with the dress, quantity 1, subtotal, and "Delivery fee: confirmed by phone after you order". She taps Checkout.
5. She enters her name, phone `024 123 4567`, address and the landmark "near the Total filling station". She chooses "Pay on delivery (cash or mobile money)". The summary shows item total and discount, if any, and "Delivery fee: confirmed by phone after you order".
6. She taps Place order.
7. **Climax:** the confirmation screen shows reference OF-1042, the item total, the line "We will call or WhatsApp you to confirm and tell you the delivery fee", and the boutique's contact details for changes or cancellation. Ama knows the order exists and what happens next, without making an account.

Behind the scenes (see Flow 3): the admin phones or WhatsApps her, confirms, gets the rider's price and tells her; she pays on delivery or, if she chose Paystack, receives a link. A rider delivers, usually the same day depending on distance.

Failure: the phone field rejects `0241234` with "Enter a Ghana phone number, for example 024 123 4567." and keeps everything else she typed.

### Flow 2: Yaw's order goes wrong (UJ-2)

Yaw, shopper (placeholder name), on a laptop.

1. Yaw opens a shirt in a size that shows "Sold out"; he cannot select it and picks Size L.
2. He adds it to the cart and fills in checkout. While he types, someone else buys the last Size L.
3. He taps Place order. The order is not placed; a banner says "Size L of the Kente shirt just sold out." The line is flagged, with Remove and "Choose another size". His details remain filled in.
4. He picks Size XL and places the order. Confirmation shown.
5. The admin cannot reach him on Monday. After repeated tries Esi marks the order unreachable. A week later it cancels itself and the stock returns.
6. Variation: Yaw answers on day 3 and asks to cancel; the admin cancels. If he had paid by Paystack, the admin refunds (Flow 4); a pay-on-delivery order is cancelled with no money moved.
7. Variation: Yaw is not home on delivery day or refuses to pay; the rider brings the goods back. If he already paid, the admin holds the goods for re-delivery. If he refused to pay, they go back into stock.
8. **Climax:** step 3, the sell-through moment. Yaw is told plainly what happened and can fix it in one tap without retyping, instead of discovering at the phone call that the shirt is gone. Nothing is ever oversold (NFR-2).

Failure: all sizes sold out while he is in checkout. The banner says so, the line is removed, and the page offers "Browse similar shirts".

### Flow 3: Esi processes an order (UJ-3, FR-12 to FR-16, FR-26, FR-33, FR-34)

Esi, staff, on a phone in the shop, 14:05. The order is a GH₵ 620 pay-on-delivery order from a number that has never had a delivered order.

1. Esi's phone shows a WhatsApp message and the admin bell shows "New order OF-1043". She opens the order from the notification; the highlight "Not opened yet" clears.
2. She reads items, sizes, name, phone, address and landmark. She taps "Call Efua" and confirms the order by phone.
3. She taps Confirm order. The dialog asks "Ship from which stockroom?" Accra has both items; Kumasi has one. She picks Accra. Stock is taken from Accra. The order now reads "Ships from Accra".
4. She phones the rider, mentions Accra as the origin, and is quoted GH₵ 25. She taps "Set delivery price", enters 25, saves. The order total becomes GH₵ 645 (items 620 plus delivery 25); the log shows who set it and when. She tells Efua the price.
5. The item total (after discount, before delivery) is GH₵ 500 or more and Efua is a new customer paying on delivery, so the order shows the banner "New customer, GH₵ 500 or more: ask for a deposit before dispatch." Esi taps "Request deposit". The dialog shows "Deposit 30% of the order total GH₵ 645 = GH₵ 194 [ASSUMPTION: 30%, rounded to the nearest cedi]. Send Paystack link by WhatsApp or SMS." She sends it by WhatsApp. The order shows "Deposit link sent, expires in 24 hours".
6. Efua pays on MoMo through Paystack. The webhook arrives and the order flips to Part-paid: "Deposit GH₵ 194 paid. Balance GH₵ 451 to collect on delivery." (Totals illustrative.) If the confirmation did not arrive, the admin can check Paystack and tap "Mark deposit as paid" (admin only) with a confirmation.
7. Esi hands the order to the rider and sets Dispatched. Later the rider delivers; she sets Delivered and a dialog asks "Amount collected and how", prefilled with the balance; she picks Mobile money and saves. Her name and the time are logged.
8. **Climax:** the order card turns to "Delivered" and "Paid", with the money recorded, and it appears correctly in that evening's Daily review totals by method (Cash, Mobile money, Paystack). The loop from "New order" to "money in the book" closed on one phone without paper.

Failure: the rider returns the goods and Esi marks the order Failed; it shows "Awaiting admin decision". The admin opens the Failed-delivery dialog (Hold for re-delivery or Return to stock) and picks Hold since the deposit is paid; the order stays Part-paid.

Closing the day: Esi opens Today and checks orders by status, stock levels and which orders are unpaid; money totals show only for the admin (FR-24).

### Flow 4: The admin refunds a cancelled order and moves stock (FR-19, FR-22, FR-32, NFR-8)

The admin (the owner), on a laptop.

1. A customer cancelled an online-paid order, OF-1031 (items GH₵ 420 plus delivery GH₵ 25, GH₵ 445 paid by Paystack from 054 000 0000 [placeholder]; the rider had not left). The admin opens the order and taps Cancel order. The dialog says "Stock for the 2 items returns to Accra, the stockroom it shipped from. Cancel this order?" (an order cancelled before confirmation would say "The reserved stock is released.") She confirms. Status: Cancelled; payment: Paid.
2. The Refund button is now visible (it is not shown to staff). She taps it. The dialog shows: "Paid GH₵ 445 (items 420, delivery 25). We keep 5% of the items paid (GH₵ 21). Delivery GH₵ 25 is refunded because the rider did not go out. Refund GH₵ 424 to 054 000 0000, the number that paid." If the rider already went out, the admin unticks "Refund delivery" and the refund is GH₵ 399. Payments are counted against items first, then delivery. The refund is paid manually by mobile money (decided, FR-19; there is no Paystack refund API in v1): she sends it from her own mobile money account and then records the refund on the order (amount, number, date).
3. She confirms. Payment status becomes Refunded; the order log reads "Refund GH₵ 424 recorded by [admin], 10 Oct, 15:12."
4. Back on Stock she sees Kumasi has 0 of Red / M but Accra has 4, and an order tomorrow will ship from Kumasi. She opens Transfer, chooses Red / M, from Accra to Kumasi, quantity 2. The button reads "Move 2 of Red / M from Accra to Kumasi".
5. **Climax:** she confirms and both stockroom counts update immediately (Accra 2, Kumasi 2); the movement appears in history with who, when and quantity. Shoppers' total availability did not change, so nothing on the storefront moves.

Failure: she tries to move 5 from Accra; the quantity field stops at 4 with "Accra has 4." Stock never goes below zero (NFR-2).

### Flow 5: Esi adds a new product [ASSUMPTION: supporting flow, no named PRD journey beyond UJ-3 step 7]

1. Esi taps Add product on her phone. She takes photos with the camera, reorders them, marks the main one; each is auto-cropped to 3:4.
2. She enters name, description, category, price, then adds sizes for this product (for example 36, 38, 40, or S, M, L; free text) and colour, and stock per stockroom.
3. She saves. **Climax:** the product appears on the storefront catalog with a correct total availability; entry took one sitting and works the same on a laptop.

## Open items and assumptions summary

- [OPEN] Address, hours, phone and WhatsApp numbers, email, brand story and logo: owner.
- [OPEN] Staff versus admin permissions; data-retention period; deposit percent (30% assumed); delivery cost range values (the owner enters them in Delivery areas).
- [ASSUMPTION] Unopened-order highlight after 30 minutes with no extra push; payment link expiry 24 hours; unreachable cancel after 7 days with stock restored; CSV export; Angular SSR for FR-6; WhatsApp link prefilled text; undo for at least 30 seconds on simple status steps; 15-minute login lockout; 30-second code resend; local draft autosave interval; client-side photo resize size; admin offline is read-only; en-GH language tag.

## Decisions Applied After Review of Gaps (2026-10-09)

Accepted by the user and merged into the body above (PRD FR-18, FR-19, FR-34 to FR-38). Short record:
- Refunds are paid manually by mobile money in v1 and recorded by the admin; a part-paid cancellation refunds the deposit with the same 5% deduction.
- Deposit threshold of GH₵ 500 uses the item total after discount, before delivery.
- Delivery areas are defined by the admin in Settings; the shopper picks from a drop-down, remembered in the browser.
- Stock is reserved at order placement and deducted from the chosen stockroom at confirmation. A reservation is released on cancel before confirmation; after confirmation stock returns to the origin stockroom. A short stockroom prompts a transfer or another stockroom.
- Password reset by WhatsApp code; admin sessions end after 30 minutes of inactivity, with a 2-minute warning.
- Goods held for re-delivery return to stock after 7 days.
- Sizes are free text per product, defined by the admin.
