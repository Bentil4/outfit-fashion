---
title: "Product Brief: Outfits Fashion Boutique"
status: final
created: 2026-10-09
updated: 2026-10-09
---

# Product Brief: Outfits Fashion Boutique

## Executive Summary

A real fashion boutique in Ghana wants to sell online. Today, customers cannot browse the range or order without going through the owner directly. This product has two parts: a storefront where anyone can browse, pick a size and order in minutes, and a simple admin the owner runs from a phone or laptop to manage products, stock, orders and discount codes.

v1 is deliberately small. Customers choose to pay **on delivery** (cash or mobile money) or **before delivery with Paystack**. The admin confirms each order by phone or WhatsApp, quotes the delivery price from the rider, and a rider delivers anywhere in Ghana.

## The Problem

Customers cannot see what is in stock or order without a direct conversation with the owner, so sales depend on the owner's time and on customers who already know the shop. `[ASSUMPTION]` Sales today run through social media, WhatsApp and walk-ins; confirm with the owner.

## The Solution

- **Storefront:** hero, category showcase (Women, Men, Accessories, Lookbook), searchable and filterable catalog, product pages with gallery and size selector, cart drawer, guest checkout.
- **Admin (mobile and laptop):** products with size/colour variants and per-variant stock, order list with status updates, discount codes, delivery fee entered per order.
- **About and contact:** brand story, store address, opening hours, customer-care links, newsletter sign-up.

## Who This Serves

- **Shoppers across Ghana,** mostly on phones, often on mobile data. They want to see products clearly, know a size is in stock and order without creating an account.
- **The owner,** non-technical, who needs to add products, adjust stock and process orders without help.

## Success Criteria

- A visitor can browse, choose a size and place an order unaided (the v1 acceptance test).
- The owner can add a product, change stock and move an order to delivered without training beyond a short walkthrough.
- Stock never goes negative: a sold-out size cannot be ordered.
- Business target: 300 online orders. `[ASSUMPTION]` per month; the period is to be confirmed with the owner.

## Scope

**In v1:** everything under The Solution, plus:
- Pay on delivery (cash or mobile money), or pay before delivery online with Paystack, with order confirmation by phone. 
- Delivery fee quoted per order: the admin asks the rider (a third party) for the price and tells the customer, then records it on the order.
- Discount codes (percentage or fixed, optional expiry).
- Guest checkout and GHS prices.

**Out of v1:** customer accounts, rider tracking or courier integrations, reviews, multi-language, loyalty programmes.

## Constraints and Open Questions

**Constraints**

- Stack: Angular (Spartan.ng, Tailwind, SSR) frontend, NestJS backend.
- Stripe does not onboard Ghana merchants, so online payment uses Paystack (cards and mobile money, GHS). The owner has a Paystack account.
- Cash-on-delivery risk: fake or abandoned orders. Mitigation is a mandatory phone number and owner confirmation before dispatch.
- Catalog is about 150 products at launch, so admin needs fast product entry and search. `[ASSUMPTION]` Staff photograph and upload them.

**Open questions**
- `[OPEN]` Brand name, tone, palette, logo, store address, hours, sustainability story (deferred; to be supplied later).
- `[OPEN]` How the customer sees an expected delivery cost before ordering, given the fee is quoted after.

## Vision

If v1 sells, add customer accounts and order tracking by SMS or WhatsApp, and low-stock alerts for the owner.
