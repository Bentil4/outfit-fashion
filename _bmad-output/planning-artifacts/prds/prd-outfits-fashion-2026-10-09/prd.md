---
title: "PRD: Outfits Fashion Boutique"
status: final
created: 2026-10-09
updated: 2026-10-09
---

# PRD: Outfits Fashion Boutique

## User Journeys

### UJ-1: Ama orders a dress (happy path)
Ama, 27, in Kumasi, sees a dress on the boutique's Instagram and opens the link on her phone. (Other shoppers arrive from Google or a friend, on mobile or desktop.)
1. She browses to the dress and checks the photos, price and available sizes.
2. She picks her size and adds it to the cart. The product page shows a rough delivery range for her area (guidance only).
3. At checkout she enters her name, phone number, delivery address and a landmark ("near the Total filling station"), and places the order. No account is required.
4. The admin phones or WhatsApps her to confirm, asks the rider for the delivery price and tells Ama.
5. She pays either on delivery (cash or mobile money) or before delivery through Paystack. For Paystack, once the admin has confirmed the order and the final delivery price, Ama receives a payment link by WhatsApp or SMS and pays with mobile money or card.
6. A rider delivers, usually the same day depending on distance.

### UJ-2: Yaw's order goes wrong (shopper side)
Yaw is a shopper (placeholder name) whose order hits each of these cases.
- **Sold out:** a size that is out of stock, or bought by someone else first, cannot be ordered; the shopper sees it as unavailable.
- **Unreachable:** if the admin cannot reach the customer, the order waits one week, then is cancelled.
- **Not home or refuses to pay:** the rider returns the goods. If she has already paid through Paystack, the goods are held for re-delivery. If she has not paid and refuses to pay, the goods go back into stock. Cancelled paid orders are refunded with a deduction taken from the item payment `[ASSUMPTION]` (delivery cost already paid to the rider).
- **Cancel:** she contacts the admin, who cancels the order.

### UJ-3: Esi runs the shop's orders (admin)
Esi is a staff member (placeholder name) who handles day-to-day orders on a phone in the shop or on the move and on a laptop at a desk. Steps that only the admin (the owner) may do, such as refunds, are marked.
1. A new order arrives. Esi gets an in-app notification and a WhatsApp message.
2. Esi opens the order, sees the items, sizes and the customer's name, phone, address and landmark, and calls or WhatsApps the customer to confirm.
3. Esi phones the rider to ask the delivery price, tells the customer, and records the price on the order.
4. If the customer chose online payment, Esi sends the Paystack payment request. Pay-on-delivery orders skip this step.
5. Esi hands the order to the rider and sets its status to dispatched, then to delivered, or to failed if the rider brings it back.
6. At the end of the day Esi checks stock, money collected and the status of every order.
7. Esi also adds new products and changes stock. The admin (owner) manages discount codes, delivery-range guidance, the lookbook and refunds.

## Product Context

A real boutique in Ghana sells fashion online, with nationwide delivery by third-party riders. Input: the product brief at `_bmad-output/planning-artifacts/briefs/brief-outfits-fashion-2026-10-09/brief.md`. Platform: responsive web (Angular storefront and admin, NestJS API). Currency: GHS. Catalog: about 150 products at launch.

## Success Metrics

- A shopper can browse, choose a size and place an order unaided.
- The owner can add a product, change stock and process an order to delivered after a short walkthrough, without help.
- Target: 300 online orders `[ASSUMPTION]` per month, to confirm with the owner.
- Counter-metrics: share of orders that fail delivery or are never confirmed (watch fake or abandoned orders), and oversell incidents (target: zero).

## Roles

- **Shopper:** anonymous, no account.
- **Admin:** the owner. `[ASSUMPTION]` Full access, including users, discount codes, refunds, stockrooms and settings.
- **Staff:** `[ASSUMPTION]` Orders, stock (including transfers) and product edits. No refunds, discount codes, user management or money reports.

## Functional Requirements

### A. Storefront
- FR-1: Home page with hero, category showcase (Women, Men, Accessories, Lookbook) and featured products.
- FR-2: Catalog of products with search, filters (category, size, colour, price) and sorting. Each card shows a 3:4 photo, name, price and short description.
- FR-3: Product page with an image gallery, a size selector that shows sold-out sizes as unavailable, price and a rough delivery cost range for the shopper's area (guidance only; the real fee is quoted after ordering).
- FR-4: Cart drawer with quantity edit, remove and subtotal.
- FR-5: About, contact (store address, opening hours, customer-care links) and newsletter sign-up.
- FR-6: Shared links preview correctly on Instagram and WhatsApp, and pages are indexable by Google.

### B. Ordering and payment
- FR-7: Guest checkout capturing name, phone number, delivery address and landmark. No account required. The phone number is mandatory and validated as a Ghanaian number, because the admin confirms every order by phone.
- FR-8: The shopper chooses to pay on delivery (cash or mobile money) or to pay online with Paystack.
- FR-9: The shopper can enter a discount code and sees the discounted price. Order total = item total - discount + delivery fee. Checkout and confirmation show the item total, the discount and "Delivery fee: confirmed by phone after you order".
- FR-10: Orders cannot include a size that is out of stock, including when it sells while the shopper is checking out.
- FR-11: After ordering, the shopper sees a confirmation with the order reference, the item total, a note that the delivery fee will be confirmed by phone, and the boutique's contact details for changes or cancellation.
- FR-39: The checkout is protected by a Cloudflare Turnstile bot check that works inside Instagram's in-app browser and needs no puzzle or other cognitive test. If the check cannot load or fails repeatedly, the order is still accepted under stricter rate limiting and the boutique confirms it by phone; a real shopper is never blocked silently.

### C. Admin: orders
- FR-12: The admin receives an in-app notification and a WhatsApp message when an order arrives. Orders also go to an email address. `[ASSUMPTION]` Any order not opened within 30 minutes is highlighted in the admin until someone opens it. Orders still in new after 24 hours are flagged on the admin home; nothing is cancelled automatically.
- FR-13: Order detail shows items, sizes, customer details and payment choice, with one-tap call and WhatsApp to the customer.
- FR-14: The admin records the delivery price on each order after getting it from the rider.
- FR-15: For online-pay orders the admin sends a Paystack payment link for the total including delivery, by WhatsApp or SMS. `[ASSUMPTION]` The link expires after 24 hours and the admin can resend it. Payment confirmation updates the order automatically; a failed or abandoned payment leaves the order unpaid, not cancelled. If the confirmation does not arrive, the admin can check Paystack and mark the order paid manually (admin only, deposit or full).
- FR-16: Order statuses: new, confirmed, dispatched, delivered, failed, cancelled. Payment status is separate: unpaid, part-paid (deposit received), paid, refunded. Changes are recorded with who made them and when.
- FR-17: The admin or staff can mark an order "unreachable" after failing to reach the customer. One week after that the order is cancelled automatically, and its stock is restored.
- FR-18: Admin or staff can mark an order failed after a failed delivery. Only the admin decides whether to hold the goods for re-delivery or return them to stock; until then the order shows "awaiting admin decision". Held goods are returned to stock after 7 days without re-delivery `[ASSUMPTION]`. Refusal to pay returns them to stock.
- FR-19: Only the admin can refund a cancelled paid order. 5% of the items part of what was paid is deducted (rounded to the nearest cedi), and the rest is refunded to the same number that made the payment. Payments are counted against items first, then delivery. The delivery part is refunded in full when the rider did not go out; if the rider already went out, the boutique keeps it. Amounts are rounded to the nearest whole cedi (decided). Refunds are paid manually by mobile money in v1, and the admin records the refund (amount, number, date) on the order. A deposit on a cancelled part-paid order is refunded with the same 5% deduction.
- FR-26: When a pay-on-delivery order is delivered, the admin or staff records the amount collected and how (cash or mobile money), with who recorded it and when. This feeds the daily money view (FR-24).

### D. Admin: catalog and stock
- FR-20: Products have size and colour variants. Each variant has its own stock count in each stockroom.
- FR-21: Adding or editing a product, with photo upload, works on a phone and a laptop. Fast entry for about 150 products, with search.
- FR-22: Availability shown to shoppers is the total across all stockrooms. `[ASSUMPTION]` Stock is reserved against that total when an order is placed, deducted from the stockroom the admin picks when confirming the order, and restored to it when the order is cancelled or goods are returned.
- FR-23: The admin manages discount codes (percentage or fixed, optional expiry) and the rough delivery cost range by area.
- FR-27: The admin uploads and manages lookbook pages: a title and a set of styled photos, optionally linked to products. The storefront Lookbook shows them.
- FR-28: The admin chooses the hero image and the featured products shown on the home page.
- FR-29: Each product can have several photos, one marked primary, reorderable. Uploads are resized to a 3:4 crop and compressed automatically.

### E. Admin: daily review and access
- FR-24: A daily view of orders by status, stock levels, and money collected split by payment method (cash, mobile money, Paystack). Each order shows paid or unpaid. Admin only for money totals `[ASSUMPTION]`.
- FR-25: Secure login for admin and staff, with the roles above, usable on phone and laptop.
- FR-30: The admin can see and export the newsletter sign-up list.
- FR-35: The admin defines delivery areas in settings, each with a rough delivery cost range. On the product page the shopper picks an area from a drop-down, and the choice is remembered in the browser.
- FR-36: Stock reserved by an order stays reserved until the order is confirmed or cancelled. If the stockroom the admin picks is short, the admin is prompted to transfer stock or choose another stockroom.
- FR-37: Admin and staff can reset a password with a WhatsApp code, and sessions end automatically after 30 minutes of inactivity.
- FR-38: Login uses email or phone plus a password, with a WhatsApp code as a second step.
- FR-31: The admin manages stockrooms (initially Accra and Kumasi) and can add more later without developer help.
- FR-32: The admin can transfer stock of a variant between stockrooms, with the movement recorded (who, when, quantity).
- FR-33: When confirming an order, the admin chooses the stockroom it ships from. The order records the origin stockroom, which the admin uses when asking the rider for the delivery price.
- FR-34: Deposit rule: for a new customer (a phone number with no previously delivered order) placing a pay-on-delivery order whose item total (after discount, before delivery) is GH₵500 or more, the admin requests a deposit by Paystack link before dispatch. `[ASSUMPTION]` The deposit is 30% of the order total including the delivery fee, which the admin knows when sending the link. The deposit is rounded to the nearest whole cedi (decided). The order shows as part-paid and the balance is collected on delivery. Returning customers and smaller orders are not asked for a deposit.

## Non-Functional Requirements

- NFR-1 Performance: storefront loads fast on mobile data. Targets `[ASSUMPTION]`: LCP under 2.5 s on 4G, CLS under 0.1, initial JS under 200 KB gzipped.
- NFR-2 Stock integrity: two simultaneous orders for the last item never both succeed, and stock per stockroom never goes below zero.
- NFR-3 Security: HTTPS everywhere, hashed passwords, rate-limited login, Paystack webhooks verified by signature, a Cloudflare Turnstile bot check on checkout (FR-39). No card details are stored.
- NFR-4 Data protection: customer name, phone and address are collected and kept in line with Ghana's Data Protection Act, 2012 (Act 843); retention period to be set `[OPEN]`.
- NFR-5 Accessibility: WCAG 2.1 AA for the storefront and admin.
- NFR-6 Responsive: usable from 320 px wide to large desktop, admin included.
- NFR-7 Reliability: orders and payments are never lost. Daily database backups `[ASSUMPTION]`.
- NFR-8 Auditability: order status, price and refund changes are logged with user and time.

## Out of Scope (v1)

Customer accounts, rider tracking or courier integrations, reviews, multi-language, loyalty programmes, low-stock alerts.

## Open Questions

**Blockers for build**
- `[OPEN]` Exact permissions for staff versus admin (assumed in Roles).
- `[OPEN]` Data-retention period for customer details (NFR-4).
- `[OPEN]` Deposit percentage (FR-34): the owner gave GH₵500 and new customers only; 30% is assumed.

**Content and data to supply later**
- `[OPEN]` Brand name, tone, palette, logo, address, hours and sustainability story.
- `[OPEN]` Rough delivery cost ranges by area, set by the owner.
- `[OPEN]` Period for the 300-order target.
