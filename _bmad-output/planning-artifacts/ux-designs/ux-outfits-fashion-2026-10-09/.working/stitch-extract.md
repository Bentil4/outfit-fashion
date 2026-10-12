# Stitch extract vs PRD (19 screens + afro_chic_terracotta/DESIGN.md)
Prefix `outfit_fashion_` omitted. All mobile except two admin desktop screens. Mockups are not an IA for a plain boutique: they imply a POS / multi-hub atelier / WhatsApp-commerce product.

## 1. Screen inventory
Storefront
- home_mobile: promo bar, hero, trust chips, category showcase (Women/Men/Accessories/Lookbook), featured products with Quick Add + heart, WhatsApp custom-measure CTA, heritage block, 10% newsletter voucher (email or WhatsApp/SMS), footer. FR-1, FR-5.
- catalog_filters_mobile: grid, active chips, sort, filter sheet (category, size XS-XXL, colour, price bands), "Show 42 Results". FR-2.
- product_detail_page_mobile: gallery 1/4, colour + size selector (L struck-through "Sold out"), city delivery estimator (Accra 15-30, Kumasi 25-45), care/heritage text, WhatsApp, qty, Add to Bag. FR-3.
- cart_drawer_mobile: lines with qty/remove, voucher applied, free-delivery progress bar, delivery advisory, subtotal/discount/total, Checkout, WhatsApp order. FR-4, FR-9.
- guest_checkout_mobile: name, phone (+233), city select, area, landmark, payment radio (COD / Paystack), coupon, summary, Complete Order. FR-7, FR-8, FR-9.
- order_confirmation_mobile: reference, 3-step what-happens-next, details, items, WhatsApp/call. FR-11.
- editorial_lookbook_mobile: looks with tappable product tags, Quick Add/Quick Buy sheet, Add Look to Cart. Storefront side of FR-27.
- about_contact_mobile: story, address, hours, call/WhatsApp/email, inquiry form, Google Maps link. FR-5 (newsletter signup is only on home).
Admin
- admin_login_pin_mobile: staff picker, 4-digit PIN keypad, Touch ID, "Verify via WhatsApp OTP". FR-25 (shape not specified by PRD).
- admin_whatsapp_otp_verification_mobile: 6-digit OTP, timer, resend via SMS. FR-25.
- admin_operations_dashboard_desktop: KPI cards, order triage table, order side panel with courier assignment. FR-12, FR-13, FR-24 (partial).
- admin_orders_list_mobile: status tabs (New..Cancelled incl. Failed), payment filter, cards with call/WhatsApp, Mark Delivered. FR-12, FR-13, FR-16.
- admin_order_detail_mobile: step bar, Mark Unreachable, call/WhatsApp, landmark, rider fee "Set Fee", Send/Resend Paystack link, Mark as Paid Online, record Cash/MoMo received, refund (admin only, 5%), cancel, audit log. FR-13..19, FR-26, NFR-8. Best-covered screen.
- admin_daily_review_reconciliation_mobile: orders by status, money split MoMo/Paystack/COD, low stock list, close-out/export. FR-24.
- admin_products_inventory_mobile: SKU cards, size stock steppers, quick add/edit sheet (camera, 3 images max, size matrix). FR-20, FR-21, FR-29 (partial).
- admin_add_new_sku_garment_mobile: photos, auto SKU, category, price/cost/margin, fabric origin, tailor, size qty per hub, WhatsApp/Meta sync, publish. FR-20, FR-21, FR-29.
- admin_inventory_sku_management_desktop: SKU table with size columns, hub split, side inspector, KPIs, CSV export. FR-20, FR-21.
- admin_discount_codes_mobile: voucher list, create form (percent/fixed, min spend, cap, expiry). FR-23.
- admin_settings_hub_configuration_mobile: terminals, MoMo tills, Paystack key, COD ceiling, rider zones/fees, WhatsApp bot, staff & roles, 2FA. FR-23 (delivery guidance, partial), FR-25.

## 2. PRD coverage gaps (no screen)
- FR-27 lookbook manager (admin upload/link products): none (only storefront lookbook + a nav item).
- FR-28 hero image / featured products control: none.
- FR-30 newsletter list view + export: none. Newsletter signup exists only on home; not on about_contact (FR-5).
- FR-29 reorder/primary photo/auto 3:4 crop: partial (products_inventory shows "Primary Photo", 3 images max; no reorder, no crop).
- FR-18 hold-for-redelivery vs return-to-stock after failed delivery; Failed status exists as tab only; no action UI.
- FR-17 Unreachable: button exists (admin_order_detail) but no 7-day auto-cancel countdown or state.
- FR-12 30-minute unopened highlight; in-app notification bell exists only as a badge (orders_list).
- FR-23 delivery cost range by area editor: settings has zone/base fee (single fees, not ranges). Not by-area ranges.
- FR-25 roles: settings lists staff roles (Manager/Cashier/Master Tailor), not Admin vs Staff; no per-role permission matrix; no user management screen beyond invite.
- FR-2 3:4 cards: unverified, cards appear taller/varied; check screen.png. Cards show badge + heart but no short description.
- FR-10 sell-through during checkout: no error state for a size that just sold out.
- Storefront empty/error states: empty cart, no search results, validation errors, invalid discount code, desktop storefront (all storefront screens are mobile only; PRD needs 320px..desktop; admin desktop only for 2 screens).
- UJ-2 shopper-side cancel/unreachable messaging: none beyond confirmation note.
- Search (FR-2): search icon only, no search screen.

## 3. Conflicts and additions
Brand/identity
- Name varies: "OUTFIT", "Outfit Fashion", "OUTFIT BOUTIQUE", "Outfit Fashion Ghana Limited", "Outfit Fashion Boutique Ltd". PRD brand name is [OPEN]; PRD title "Outfits Fashion Boutique".
- Invented content (PRD marks as OPEN/to supply): address "Oxford Street (Opposite Woodin), Osu", hours Mon-Sat 9-7, phones +233 24 000 1234 / 24 123 4567 / 24 000 8899 (three different numbers), email concierge@outfitfashion.com, 2 hubs (Accra + Kumasi), sustainability claims ("100% Organic Cotton", "100% Ghanaian Craft", "guaranteed living wages", "fair wage"), "Avg response: 5 mins".
Auth
- Admin login via 4-digit staff PIN + Touch ID + WhatsApp OTP + "Enforce 2FA" setting + shared "Terminal POS 04" staff picker. PRD says only "secure login" with hashed passwords and rate-limited login (NFR-3). A 4-digit PIN is weak vs NFR-3 and a staff-picker lists all staff names to anyone. No email/password screen. Needs a decision.
Checkout / money wording
- guest_checkout: shows "Est. GH₵20-35" delivery range and "Total Payable GH₵585.00 / Product amount to confirm" - OK-ish, but PRD wording is "Delivery fee: confirmed by phone after you order" (cart_drawer has it close: "Delivery fee: confirmed by rider call after order (usually GH₵15-35)"). Ranges differ across screens (15-35, 20-35, 15-30, 25-45, 15-30 Accra / 25-45 Kumasi) and checkout total omits the delivery line wording.
- guest_checkout: "100% Risk-Free Guarantee", "You pay nothing until delivery confirmation" (also applies to Paystack option, misleading); "SMS dispatch tracking code" (tracking is out of scope); "Inspect items before payment" (policy not in PRD); "Fast Track" badge.
- cart_drawer: "Complimentary Delivery Progress 87% / Add GH₵150 for complimentary Accra express delivery" (free-delivery threshold: not in PRD, contradicts rider-quoted fee); "items reserved" (no reservation in PRD; stock decreases at order, FR-22); "Taxes included"; "Secured by Paystack" row with MTN/Telecel/COD logos; "Saved" nav tab.
- Payment options: COD (cash/MoMo) and Paystack OK. Extras: AT Money, bank transfer, Visa/MC logos on checkout; "COD Order Ceiling GH₵1,500 requires 30% MoMo deposit" (settings), MoMo merchant tills and till reconciliation "100% Match" (not in PRD).
- Cart/home promote "WhatsApp Concierge order" as an alternate order path (PRD has only the guest checkout); order_confirmation promises call "within 15-30 mins".
- Discount: "WELCOME10 10% first bespoke order", newsletter "Claim 10% Voucher" (newsletter-to-discount not in PRD); percent+fixed+expiry matches FR-23; extras (min spend, usage cap, scheduled launch, coverage scope, "OSUEXPRESS GH₵25 off (free Accra courier)", WhatsApp broadcast) not in PRD.
Statuses
- Admin tabs: New/Confirmed/Dispatched/Delivered/Failed/Cancelled (matches FR-16). But badges/filters mix payment into status ("Unpaid COD", "Paid MoMo", "Pending MoMo", "Completed", "In Transit VIP", "Assigned Yango"). PRD payment status = unpaid/paid/refunded, separate. No "Refunded" shown; no "Unreachable" status.
- Refund: order_detail shows 5% deduction = GH₵921.50 on 970 (deduction taken from items only OK per FR-19) but labels it "gateway/administrative"; also refund button visible regardless of paid state in the unpaid example.
- Order refs differ: confirmation #OF-8492 shows a different customer name than admin examples (cosmetic).
Sold out
- Not colour-only on PDP (strikethrough + "L - Sold out" text + dashed border + aria-disabled + title). Good. Catalog/cart not checked for unavailable states.
Fake data / claims
- Ratings: none seen. "Bestseller / Hot Seller / Exclusive / Limited Stock / Only 3 left in M / Ready to Ship" badges and stock numbers on catalog and home (low-stock display; PRD says low-stock alerts out of scope for v1, and no stock numbers for shoppers). "Same-Day Dispatch", "Express doorstep delivery within 4 hours", "Same-Day Delivery via riders / 24-48hr express parcel" (PRD: usually same day, depends on distance; guidance only). "Worldwide delivery available with DHL" (lookbook) conflicts with nationwide Ghana scope. "VAT & local tax included".
- Admin: margins/cost price/profit, inventory value, "MoMo API: Connected", "Target Progress 107%", fulfilment %, dispatch via "Yango Express / Bolt" rider assignment and ETA, barcode scanner, thermal printer, POS terminal ID, Meta/Instagram/WhatsApp catalog sync, WhatsApp bot (English/Twi), seamstress feed, tailor assignment, per-hub stock, bespoke custom measurements, wholesale/diaspora export, customer messages inbox, "VIP REPEAT" customer tag, Cashier/Master Tailor roles, low-stock thresholds ("Restock Cut"). All outside PRD; rider tracking/courier integration explicitly out of scope; low-stock alerts explicitly out of scope.
- Out-of-scope implied on storefront: heart/"Saved" tab and nav item (wishlist), "courier tracking" in about_contact, "SMS dispatch tracking code", "Join the OUTFIT Insiders" membership, "VIP" tiers. Accounts: none, good. Reviews: none. Product sizes include XXL and UK sizing / "Custom" in some screens, not in PRD size set (admin size matrix XS-XL, filter XS-XXL; inconsistent).
- Catalog/home counts ("148 pieces", "48 Silhouettes", "Show 42 Results") are placeholders. Product catalog says 150.
- Per-hub stock (Accra/Kumasi) contradicts FR-20 (variant stock count single).
- Product page says "Ready-To-Wear · SS25" plus "Bespoke Fit / Made-to-measure" option: bespoke ordering not in PRD.
- Delivery estimator uses city selector (PRD: "for the shopper's area" - consistent). Confirmation shows delivery range "GH₵15-30 Accra / 25-45 Kumasi" (PRD says note only).
- Discount code field at checkout: present (good, FR-9); shows item total, discount, delivery text.

## 4. Accessibility red flags
- Text sizes: text-[10px]/[9px]/[8px] widespread (admin_login_pin_mobile 15 uses, admin_products_inventory_mobile 10, catalog_filters_mobile 10, cart_drawer_mobile 6, home_mobile 6, PDP 6). Below practical legibility; "Selected"/"Sold out" labels at 10px.
- Small tap targets: w/h 5-8 (20-32px) on buttons in catalog_filters_mobile (5 buttons, heart/chip close), editorial_lookbook_mobile (6, tag +), home_mobile (4), product_detail_page_mobile (2). Qty +/- steppers in cart/admin appear small. Verify at 44px (WCAG 2.5.8 AA is 24px, target 44px for touch).
- Zoom lock: viewport `user-scalable=no` in admin_login_pin_mobile, admin_discount_codes_mobile, admin_orders_list_mobile, cart_drawer_mobile, catalog_filters_mobile (WCAG 1.4.4 failure).
- Labels: admin_orders_list_mobile (1 input, 0 labels), catalog/home/lookbook search inputs have no label but have aria on some; admin_login_pin has 15 icon buttons and 5 aria-labels (keypad digits have visible text, "Touch ID" ok). admin_inventory_sku_management_desktop: 30 buttons, 0 aria-label (icon-only chat/edit/visibility buttons). admin_operations_dashboard_desktop: 28 buttons, 0 aria-label. admin_add_new_sku: 22 buttons, 0 aria. Icon-only buttons (Material Symbols ligature text may be read aloud as "close", "add").
- Images: all `<img>` have alt attributes (none missing). Many alts likely generic; verify content. Icon font text nodes not aria-hidden.
- Contrast: terracotta #994522 on cream is OK for text; risk areas are `text-on-primary/90` at 10px, `opacity-60` disabled sizes, `text-on-surface-variant` at 10px, `border-outline/40`; verify from screen.png.
- Colour-only: status colour chips (admin_orders_list, dashboard) rely on colour plus text labels; fine. Stock "OUT OF STOCK / ONLY 2 LEFT" text present.
- OTP screen: auto-fill shown with separated digit inputs; fine, but 09:58 timer, "Resend in 00:42" need aria-live.
- Responsive: 18 of 19 screens are mobile-only; desktop storefront and 320px behaviour unverified (NFR-6).
