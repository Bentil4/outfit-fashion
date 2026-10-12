# Prompt for Google Stitch: Outfits Fashion Boutique

Paste everything below the line into Stitch (https://stitch.withgoogle.com). Fill in the BRAND block first. Save Stitch's outputs (its DESIGN.md and per-screen HTML) into this folder.

---

Design a responsive web app for a fashion boutique in Ghana. It has two parts: a public **storefront** and a private **admin**. Design **mobile first** (360 px wide), then tablet and desktop. Prices are in Ghana cedis (GH₵).

## BRAND (owner to fill in)
- Name: Outfit Fashion
- Feeling / vibe in a few words: [FILL IN]
- Colours (or "suggest 3 options"): [FILL IN]
- Fonts (or "suggest"): [FILL IN]
- Logo / photos: [attach if available]
- Brands or sites we like: [FILL IN]

## Who uses it
- **Shoppers** across Ghana, mostly on phones over mobile data, often arriving from an Instagram link, Google, or a friend's message. No accounts.
- **Admin (the owner) and staff:** non-technical, on a phone in the shop or on the move and on a laptop at a desk. Needs big tap targets, plain words, and fast one-handed order handling.

## Storefront screens
1. **Home:** full-bleed hero with a bold statement and a "Shop New Arrivals" button; category showcase (Women, Men, Accessories, Lookbook); featured products; short About teaser; newsletter sign-up; footer with store address, opening hours, customer-care links.
2. **Catalog:** about 150 products. Grid of cards (3:4 portrait photo, name, price, short description). Search, filters (category, size, colour, price) and sort. Filters open as a bottom sheet on mobile.
3. **Product page:** photo gallery (swipe on mobile), price, size selector where sold-out sizes are clearly unavailable (not by colour alone), colour choice, add to cart, a rough delivery cost range for the shopper's area ("Kumasi: usually GH₵20–40, confirmed after you order"), details.
4. **Cart drawer:** line items, quantity, remove, item total, discount code field, checkout button.
5. **Checkout (guest, one page):** name, phone number (required), delivery address, landmark ("near the Total filling station"). Choose how to pay: **on delivery (cash or mobile money)** or **online with Paystack**. Summary shows item total, discount, and "Delivery fee: confirmed by phone after you order". Reassuring text: "We'll call you to confirm. You pay nothing until then."
6. **Order confirmation:** order reference, summary, what happens next (we call you, we confirm the delivery fee, rider delivers, usually same day), how to contact the boutique to change or cancel.
7. **Lookbook:** editorial pages of styled photos, with products linked from the photos.
8. **About and Contact:** the brand's story (sustainable / local), store address, hours, contact buttons (call, WhatsApp).
9. **States:** empty cart, sold-out size, no search results, error, loading skeletons, 404.

## Admin screens (mobile and desktop)
1. **Login.**
2. **Orders:** list with status chips (new, confirmed, dispatched, delivered, failed, cancelled) and payment chips (unpaid, paid, refunded); new and unopened orders stand out; filter by status.
3. **Order detail:** items, sizes, customer name, phone, address, landmark; one-tap **Call** and **WhatsApp** buttons; field to enter the delivery price from the rider; **Send Paystack link** (with resend and "mark as paid"); mark unreachable; status changes (confirm, dispatch, delivered, failed); record cash or mobile money collected at delivery; refund (admin only: shows 5% deduction); history of changes.
4. **Products:** searchable list of about 150; add/edit with several photos (upload from phone camera, reorder, choose primary), name, price, description, category, sizes and colours each with a stock count.
5. **Discount codes:** list, create (percentage or fixed, optional expiry).
6. **Content:** choose hero image and featured products; manage lookbook pages; set rough delivery cost ranges by area; view and export newsletter sign-ups.
7. **Daily review:** orders by status, stock levels (low highlighted), money collected split by cash, mobile money and Paystack. Money totals are admin only.
8. **Users:** admin and staff accounts (admin only).

## Must-haves
- WCAG 2.1 AA contrast, visible focus, tap targets at least 44 px, respects reduced-motion.
- Fast on mobile data: light imagery, no heavy effects.
- Plain, friendly microcopy in English; no jargon in the admin.
- Warn clearly before irreversible actions (cancel, refund).

## Output wanted
A DESIGN.md (colour, type, spacing and component tokens) and HTML for each screen above, mobile first with a desktop variant for the admin.
