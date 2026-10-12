# TODO — Frontend: Fashion Boutique E-Commerce (Angular)

> Scope: frontend only. NestJS backend is a follow-up phase; the frontend talks to it through typed API interfaces with mock adapters until then.

## Context

- **Framework**: Angular (latest stable, 22+), standalone components, Signals, zoneless change detection, SSR + hydration, `@if/@for/@defer` control flow.
- **UI kit**: Spartan.ng (`@spartan-ng/brain` primitives + `helm` styled components) on Tailwind CSS v4 with CSS custom-property design tokens.
- **Design source**: Written requirements only (no Figma). Pixel-level decisions are mine, driven by the tokens below.
- **Performance budget**: initial JS < 200 KB gzipped; FCP < 1.8 s; TTI < 3.9 s; CLS < 0.1; Lighthouse ≥ 90 on all four categories.
- **Accessibility**: WCAG 2.1 AA — 4.5:1 text, 3:1 large text/UI, full keyboard paths, visible focus, `prefers-reduced-motion` respected.

### Assumptions to confirm (brief had unfilled placeholders)

| Placeholder | Assumed value | Change cost |
|---|---|---|
| Boutique name | **Maison Outfits** (working name; from repo name) | One constant in `core/config/brand.ts` |
| Vibe | Warm luxury | Tokens only |
| Palette | Cream `#F6F1E7`, sage `#8A9A7B` (deep `#4F6046` for text/AA), soft charcoal `#2B2B2B` | Tokens only |
| Type | Playfair Display (headings) + Inter (body), self-hosted, `font-display: swap` | Tokens only |
| Payments | Stripe Payment Element behind a `PaymentGateway` interface; mock adapter until NestJS exists | Adapter swap |
| Catalog data | Static JSON behind `ProductsApi` interface; later NestJS `/products` | Adapter swap |
| Imagery | Unsplash-style placeholders, locally optimised WebP/AVIF in `public/images` | Asset swap |

Contrast checks to run on tokens: charcoal on cream (≈ 12:1 ✔), deep sage `#4F6046` on cream (≈ 6:1 ✔), cream on charcoal (✔). Plain sage `#8A9A7B` is **decorative only** (fails 4.5:1 for text).

---

## Implementation Plan

- [ ] **FE-PLAN-1.1 Project foundation**
  - **Scope**: Scaffold, Tailwind, Spartan, tokens, fonts, layout shell, routing, SSR, lint/test tooling.
  - **Components**: `AppShell`, `SiteHeader`, `SiteFooter`, `SkipLink`.
  - **State**: None global; router state only.
  - **Responsive**: Mobile-first, fluid type via `clamp()`, verified 320 → 2560 px.

- [ ] **FE-PLAN-1.2 Data & state layer**
  - **Scope**: Domain models, `ProductsApi`, `CartStore`, `UiStore`, search/filter state in URL.
  - **Components**: Services/stores only.
  - **State**: Signals. Server state via `httpResource` / `resource`; cart is client state persisted to `localStorage` (SSR-guarded); filter/search state lives in query params (shareable, back-button safe).
  - **Responsive**: n/a.

- [ ] **FE-PLAN-2.1 Homepage**
  - **Scope**: Full-bleed hero (bold statement + "Shop New Arrivals" CTA), category showcase grid (Women, Men, Accessories, Lookbook), featured products, brand teaser, newsletter.
  - **Components**: `HeroSection`, `CategoryGrid`, `CategoryTile`, `FeaturedProducts`, `BrandStrip`.
  - **State**: Featured via `ProductsApi.featured()` resource; `@defer (on viewport)` for below-fold sections.
  - **Responsive**: Hero `min-height: 100svh` w/ art-directed `<picture>` (portrait < 768 px, landscape above). Category grid 2-col mobile → 4-col ≥ 1024 px (Lookbook tile spans in an asymmetric layout ≥ 1280 px).

- [ ] **FE-PLAN-2.2 Catalog (listing) with search & filter**
  - **Scope**: `/shop` and `/shop/:category`; product grid, debounced search, filters (category, size, price range, colour), sort, empty/error/loading states.
  - **Components**: `ProductGrid`, `ProductCard`, `FilterBar`, `FilterSheet` (mobile), `SearchField`, `SortSelect`, `ProductGridSkeleton`.
  - **State**: Query params → `computed` filter model → `httpResource` request. Search debounced 300 ms (`toObservable` + `debounceTime` → `toSignal`).
  - **Responsive**: 2-col mobile, 3-col ≥ 768, 4-col ≥ 1280. Filters collapse into a Spartan Sheet on < 1024 px; inline sticky bar above.

- [ ] **FE-PLAN-2.3 Product detail page**
  - **Scope**: `/product/:slug`; image gallery (thumbnails + swipe), size selector, add to cart, details accordion, related products.
  - **Components**: `ProductGallery`, `SizeSelector`, `QuantityStepper`, `ProductInfoAccordion`, `RelatedProducts`.
  - **State**: Selected image/size/qty are local signals; out-of-stock sizes derived from product data.
  - **Responsive**: Single column + horizontal scroll-snap gallery on mobile; 2-col sticky-info layout ≥ 1024 px.

- [ ] **FE-PLAN-3.1 Cart drawer**
  - **Scope**: Slide-over cart opened from header + after add-to-cart; line items, qty edit, remove, subtotal, free-shipping progress, checkout CTA.
  - **Components**: `CartDrawer`, `CartLineItem`, `CartSummary`, `CartButton` (badge).
  - **State**: `CartStore` (signals): `lines`, `count`, `subtotal` are `computed` — no derived data stored. Optimistic updates; persisted to `localStorage`.
  - **Responsive**: Full-width sheet < 640 px; 420 px right drawer above.

- [ ] **FE-PLAN-3.2 Checkout flow**
  - **Scope**: `/checkout` multi-step (Contact → Shipping → Payment → Review), `/checkout/success`. Stripe-ready.
  - **Components**: `CheckoutPage`, `CheckoutStepper`, `ContactForm`, `ShippingForm`, `PaymentStep`, `OrderSummary`, `OrderConfirmation`.
  - **State**: Typed reactive forms (or Signal Forms if stable in the installed version) held in `CheckoutStore`; `PaymentGateway` interface with `MockPaymentGateway` and `StripePaymentGateway` (Payment Element, `loadStripe` loaded dynamically only on this route).
  - **Responsive**: Summary collapses into an expandable bar on mobile; 2-col (form | summary) ≥ 1024 px.

- [ ] **FE-PLAN-4.1 About, Contact, Lookbook, Footer**
  - **Scope**: `/about` sustainability/local story, `/contact` (store address, hours, form, map link), `/lookbook` editorial gallery; global footer with address, opening hours, customer-care links, newsletter form.
  - **Components**: `AboutPage`, `ContactPage`, `LookbookPage`, `NewsletterForm`, `StoreHours`, `SiteFooter`.
  - **State**: Newsletter/contact form submit state is local; calls `NewsletterApi` / `ContactApi` (mock now).
  - **Responsive**: Footer 1-col → 2-col (≥ 640) → 4-col (≥ 1024).

- [ ] **FE-PLAN-5.1 Quality, performance, a11y hardening**
  - **Scope**: Budgets, Lighthouse CI, axe tests, Playwright e2e, cross-browser, reduced motion, 404/error pages.

---

## Implementation Items

- [ ] **FE-ITEM-1.1 Design tokens & theme** (`src/styles.css`)
  - **Props**: n/a (CSS custom properties exposed to Tailwind via `@theme`).
  - **State**: Light theme default; dark/`prefers-contrast: more` variants via token overrides.
  - **Accessibility**: Focus ring token (`--ring`, 3:1 against adjacent colours); `@media (prefers-reduced-motion: reduce)` collapses durations.
  - **Performance**: Fonts self-hosted woff2, subset Latin, `<link rel=preload>` for Inter 400 + Playfair 600, `font-display: swap`, size-adjusted fallbacks to avoid CLS.

- [ ] **FE-ITEM-1.2 `ProductCard`**
  - **Props**: `product = input.required<Product>()`, `priority = input(false)`; output `quickAdd`.
  - **State**: Stateless (presentational).
  - **Accessibility**: Whole card is one link (`<a>` wrapping title) using the stretched-link pattern; price has `<span class="sr-only">Price:</span>`; image `alt` from `product.images[0].alt`.
  - **Performance**: `NgOptimizedImage` with `aspect-[3/4]` box (zero CLS), `sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"`, `priority` only for first row. `OnPush`-equivalent by default under zoneless.

- [ ] **FE-ITEM-1.3 `ProductGallery`**
  - **Props**: `images = input.required<ProductImage[]>()`.
  - **State**: `activeIndex = signal(0)`.
  - **Accessibility**: Thumbnails are a `role="tablist"`-free button group with `aria-current`; arrow-key navigation; swipe is enhancement only; live region announces "Image 2 of 5".
  - **Performance**: CSS scroll-snap (no carousel lib); only active + next image eager; zoom via `:hover` lens on pointer-fine only.

- [ ] **FE-ITEM-1.4 `SizeSelector`**
  - **Props**: `sizes = input.required<SizeOption[]>()`, `model<string | null>()` for selection.
  - **State**: Controlled via `model()`.
  - **Accessibility**: Spartan `radio-group` (arrow keys, roving tabindex); unavailable sizes `aria-disabled` + "sold out" text (not colour alone); error text linked via `aria-describedby` when add-to-cart is attempted without a size.
  - **Performance**: Trivial.

- [ ] **FE-ITEM-1.5 `CartDrawer`**
  - **Props**: none (reads `CartStore`, `UiStore.cartOpen`).
  - **State**: Open state in `UiStore`; lines in `CartStore`.
  - **Accessibility**: Spartan Sheet/Dialog — focus trap, `Esc` closes, focus returns to trigger, `aria-labelledby`, qty changes announced via `aria-live="polite"`.
  - **Performance**: Lazy via `@defer (on interaction; prefetch on idle)` from the header so it isn't in the initial bundle.

- [ ] **FE-ITEM-1.6 `FilterBar` / `SearchField`**
  - **Props**: `filters = model<ProductFilters>()`, `facets = input<Facets>()`.
  - **State**: Writes to router query params; read back as signal.
  - **Accessibility**: `role="search"` landmark; label + clear button; results count in `aria-live` region ("24 products"); filter groups as `fieldset/legend`.
  - **Performance**: Debounced 300 ms; request cancelled on change (`httpResource` handles this).

- [ ] **FE-ITEM-1.7 `CheckoutStepper` & forms**
  - **Props**: `steps`, `current = input<number>()`.
  - **State**: `CheckoutStore` (contact, address, shipping method, payment status) — signals; guard blocks `/checkout` when cart empty.
  - **Accessibility**: `<ol>` with `aria-current="step"`; on step change, focus moves to step heading; inline errors with `aria-invalid` + `aria-describedby`; autocomplete tokens (`given-name`, `postal-code`, …).
  - **Performance**: Route lazy-loaded; Stripe.js loaded only in `PaymentStep`.

- [ ] **FE-ITEM-1.8 `HeroSection`**
  - **Props**: `headline`, `subhead`, `cta` (from `brand.ts`).
  - **State**: None.
  - **Accessibility**: `<h1>` is the brand statement; overlay gradient guarantees ≥ 4.5:1 for text over image; CTA is a real link.
  - **Performance**: LCP image `priority` + `fetchpriority="high"`, AVIF/WebP `<picture>`, explicit dimensions; no JS animation (CSS fade, disabled under reduced-motion).

- [ ] **FE-ITEM-1.9 `NewsletterForm`**
  - **Props**: `variant = input<'footer' | 'inline'>()`.
  - **State**: `status = signal<'idle'|'submitting'|'success'|'error'>()`.
  - **Accessibility**: Visible label, `type=email`, success/error in `role="status"`/`role="alert"`.
  - **Performance**: Trivial.

- [ ] **FE-ITEM-1.10 Error & empty states**
  - **Props**: `title`, `message`, `action`.
  - **State**: Global `ErrorHandler` + route `withComponentInputBinding`; per-resource `@if (res.error())` fallbacks (Angular's equivalent of error boundaries); 404 route.
  - **Accessibility**: `role="alert"` for failures; focusable retry button.
  - **Performance**: n/a.

---

## Proposed Code Changes

### Target structure

```
src/app/
  core/            config/brand.ts, api/*.ts (interfaces + mock adapters), seo.service.ts, storage.ts
  shared/ui/       Spartan helm components (generated), price.pipe.ts, section-heading, empty-state
  features/
    home/          home.page.ts, hero, category-grid, featured-products
    catalog/       catalog.page.ts, product-grid, product-card, filter-bar, filter-sheet, search-field
    product/       product.page.ts, gallery, size-selector, info-accordion
    cart/          cart.store.ts, cart-drawer, cart-line-item
    checkout/      checkout.store.ts, checkout.page.ts, steps/*, payment-gateway.ts
    content/       about.page.ts, contact.page.ts, lookbook.page.ts
  layout/          app-shell, site-header, site-footer, skip-link
  app.routes.ts, app.config.ts, app.config.server.ts
```

### FE-CODE-1 Models — `src/app/core/models.ts`

```ts
export type Category = 'women' | 'men' | 'accessories';

export interface ProductImage { src: string; alt: string; width: number; height: number; }

export interface SizeOption { label: string; inStock: boolean; }

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  priceCents: number;
  currency: 'USD' | 'EUR' | 'GBP';
  category: Category;
  colours: string[];
  sizes: SizeOption[];
  images: ProductImage[];      // images[0] is 3:4 portrait
  isNew: boolean;
  featured: boolean;
  details: { materials: string; care: string; sustainability: string };
}

export interface ProductFilters {
  q: string; category: Category | null; sizes: string[]; colours: string[];
  minCents: number | null; maxCents: number | null;
  sort: 'newest' | 'price-asc' | 'price-desc';
}

export interface CartLine { productId: string; slug: string; name: string; size: string;
  unitCents: number; qty: number; image: ProductImage; }
```

### FE-CODE-2 API boundary — `src/app/core/api/products.api.ts`

```ts
import { InjectionToken, Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface ProductsApi {
  list(f: Partial<ProductFilters>): Observable<Product[]>;
  bySlug(slug: string): Observable<Product | undefined>;
  featured(): Observable<Product[]>;
}
export const PRODUCTS_API = new InjectionToken<ProductsApi>('PRODUCTS_API');

/** Swapped for an HttpProductsApi (NestJS /products) in the backend phase. */
@Injectable({ providedIn: 'root' })
export class MockProductsApi implements ProductsApi {
  private readonly http = inject(HttpClient);
  private readonly all$ = this.http.get<Product[]>('/data/products.json');
  list(f) { /* filter + sort client-side over all$ */ return this.all$; }
  bySlug(slug: string) { /* find in all$ */ return of(undefined); }
  featured() { return this.all$; }
}
```

(Full filter/sort implementation lives in the real file; kept short here.)

### FE-CODE-3 Cart store — `src/app/features/cart/cart.store.ts`

```ts
import { Injectable, computed, effect, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const KEY = 'cart.v1';

@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly lines = signal<CartLine[]>(this.restore());

  readonly count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
  readonly subtotalCents = computed(() => this.lines().reduce((s, l) => s + l.unitCents * l.qty, 0));
  readonly freeShippingProgress = computed(() => Math.min(1, this.subtotalCents() / 15000));

  constructor() {
    effect(() => { const v = JSON.stringify(this.lines()); if (this.browser) try { localStorage.setItem(KEY, v); } catch {} });
  }

  add(line: Omit<CartLine, 'qty'>, qty = 1) {
    this.lines.update(ls => {
      const i = ls.findIndex(l => l.productId === line.productId && l.size === line.size);
      return i < 0 ? [...ls, { ...line, qty }]
                   : ls.map((l, j) => j === i ? { ...l, qty: Math.min(10, l.qty + qty) } : l);
    });
  }
  setQty(productId: string, size: string, qty: number) {
    this.lines.update(ls => qty <= 0
      ? ls.filter(l => !(l.productId === productId && l.size === size))
      : ls.map(l => l.productId === productId && l.size === size ? { ...l, qty } : l));
  }
  clear() { this.lines.set([]); }

  private restore(): CartLine[] {
    if (!this.browser) return [];
    try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
  }
}
```

### FE-CODE-4 Catalog page (query-param driven) — `catalog.page.ts`

```ts
@Component({
  selector: 'app-catalog-page',
  imports: [ProductGrid, FilterBar, ProductGridSkeleton, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="font-display text-[clamp(2rem,4vw,3.5rem)]">{{ title() }}</h1>
    <app-filter-bar [filters]="filters()" (filtersChange)="apply($event)" />
    <p class="sr-only" aria-live="polite">{{ products.value()?.length ?? 0 }} products</p>

    @if (products.isLoading()) { <app-product-grid-skeleton /> }
    @else if (products.error()) { <app-empty-state kind="error" (retry)="products.reload()" /> }
    @else if (!products.value()?.length) { <app-empty-state kind="empty" (reset)="apply({})" /> }
    @else { <app-product-grid [products]="products.value()!" /> }
  `,
})
export class CatalogPage {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(PRODUCTS_API);
  private readonly qp = toSignal(this.route.queryParamMap, { requireSync: true });
  private readonly cat = input<Category | undefined>(undefined, { alias: 'category' });

  readonly filters = computed<ProductFilters>(() => parseFilters(this.qp(), this.cat()));
  readonly title = computed(() => this.cat() ? titleCase(this.cat()!) : 'Shop all');
  readonly products = rxResource({ params: this.filters, stream: ({ params }) => this.api.list(params) });

  apply(patch: Partial<ProductFilters>) {
    this.router.navigate([], { queryParams: serialise(patch), queryParamsHandling: 'merge' });
  }
}
```

> If the installed Angular version names `rxResource` options differently (`request`/`loader` vs `params`/`stream`), follow the installed API docs.

### FE-CODE-5 Routes — `app.routes.ts`

```ts
export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.page').then(m => m.HomePage), title: 'Home' },
  { path: 'shop', loadComponent: () => import('./features/catalog/catalog.page').then(m => m.CatalogPage), title: 'Shop' },
  { path: 'shop/:category', loadComponent: () => import('./features/catalog/catalog.page').then(m => m.CatalogPage) },
  { path: 'product/:slug', loadComponent: () => import('./features/product/product.page').then(m => m.ProductPage) },
  { path: 'checkout', canActivate: [cartNotEmptyGuard],
    loadComponent: () => import('./features/checkout/checkout.page').then(m => m.CheckoutPage), title: 'Checkout' },
  { path: 'checkout/success', loadComponent: () => import('./features/checkout/success.page').then(m => m.SuccessPage) },
  { path: 'about', loadComponent: () => import('./features/content/about.page').then(m => m.AboutPage), title: 'Our story' },
  { path: 'contact', loadComponent: () => import('./features/content/contact.page').then(m => m.ContactPage), title: 'Contact' },
  { path: 'lookbook', loadComponent: () => import('./features/content/lookbook.page').then(m => m.LookbookPage), title: 'Lookbook' },
  { path: '**', loadComponent: () => import('./features/content/not-found.page').then(m => m.NotFoundPage), title: 'Not found' },
];
```

`app.config.ts` providers: `provideZonelessChangeDetection()`, `provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }), withViewTransitions())`, `provideHttpClient(withFetch())`, `provideClientHydration(withEventReplay())`, `{ provide: PRODUCTS_API, useExisting: MockProductsApi }`, `{ provide: PAYMENT_GATEWAY, useClass: MockPaymentGateway }`.

### FE-CODE-6 Payment boundary — `payment-gateway.ts`

```ts
export interface PaymentGateway {
  /** Called when the Payment step mounts. Backend phase: POST /checkout/intent → clientSecret. */
  prepare(amountCents: number, currency: string): Promise<{ clientSecret: string }>;
  mount(el: HTMLElement, clientSecret: string): Promise<void>;
  confirm(returnUrl: string): Promise<{ status: 'succeeded' | 'requires_action' | 'failed'; error?: string }>;
}
export const PAYMENT_GATEWAY = new InjectionToken<PaymentGateway>('PAYMENT_GATEWAY');
```

`StripePaymentGateway` uses `const { loadStripe } = await import('@stripe/stripe-js')` and the Payment Element; publishable key from `environment.stripePublishableKey`. Never put secret keys in the frontend.

### FE-CODE-7 Tokens — `src/styles.css`

```css
@import 'tailwindcss';
@layer base, components, utilities;

@theme {
  --font-display: 'Playfair Display', Georgia, serif;
  --font-sans: 'Inter', system-ui, sans-serif;
  --color-cream: #f6f1e7;
  --color-cream-200: #ece4d4;
  --color-sage: #8a9a7b;        /* decorative only */
  --color-sage-deep: #4f6046;   /* text/UI on cream, ≥ 6:1 */
  --color-charcoal: #2b2b2b;
}

:root {
  --background: var(--color-cream);
  --foreground: var(--color-charcoal);
  --primary: var(--color-charcoal);
  --primary-foreground: var(--color-cream);
  --accent: var(--color-sage-deep);
  --ring: var(--color-sage-deep);
  --radius: 0.125rem;           /* minimalist, near-square */
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```

(This is the one sanctioned `!important` — the standard reduced-motion reset.)

### FE-CODE-8 Home page section order

`HeroSection` → `CategoryGrid` (Women / Men / Accessories / Lookbook tiles, 4:5 images, text overlay with gradient) → `@defer (on viewport) { FeaturedProducts }` → `BrandStrip` (sustainability teaser) → footer with newsletter.

---

## Commands

```bash
# Scaffold (run in /Users/macbook/Projects/outfits-fashion)
npx @angular/cli@latest new web --ssr --style=css --routing --skip-git --defaults
cd web

# Tailwind + Spartan
npm i tailwindcss @tailwindcss/postcss postcss
ng add @spartan-ng/cli
ng g @spartan-ng/cli:ui button input label sheet dialog accordion radio-group select badge \
  separator skeleton sonner tabs checkbox slider breadcrumb pagination

# Fonts (self-hosted) & Stripe
npm i @fontsource-variable/inter @fontsource-variable/playfair-display @stripe/stripe-js

# Dev / build / test
ng serve
ng build                      # check budgets in angular.json (initial: warn 170kb, error 200kb gzip target)
ng test
npx playwright install && npx playwright test
npx @axe-core/cli http://localhost:4200
npx lhci autorun              # Lighthouse CI, assert ≥ 0.9

# CI
npm ci && ng lint && ng test --watch=false --browsers=ChromeHeadless && ng build
```

---

## Quality Assurance Checklist

- [ ] All components compile with `strict` TypeScript and strict templates; `ng build` clean
- [ ] Responsive verified at 320, 768, 1024, 1440, 2560 px (Playwright screenshots)
- [ ] Keyboard path covers header → search → grid → product → size → add → drawer → checkout → success
- [ ] Contrast verified with axe + manual token table (see Context)
- [ ] Lighthouse ≥ 90 (Perf/A11y/BP/SEO), CLS < 0.1, FCP < 1.8 s, TTI < 3.9 s
- [ ] Initial bundle < 200 KB gzipped; Stripe, cart drawer, gallery lazy
- [ ] `prefers-reduced-motion` and `prefers-color-scheme`/contrast behave
- [ ] Chrome, Firefox, Safari, Edge smoke run (Playwright projects)
- [ ] SSR hydrates without mismatch; no `localStorage` access during server render
- [ ] Unit tests: `CartStore`, filter parse/serialise, price pipe; e2e: browse → add → checkout (mock gateway)

## Phase order

1. FE-PLAN-1.1 → 1.2 (foundation, data)
2. FE-PLAN-2.1 → 2.3 (home, catalog, PDP)
3. FE-PLAN-3.1 → 3.2 (cart, checkout)
4. FE-PLAN-4.1 (content, footer)
5. FE-PLAN-5.1 (hardening)
6. **Then hand off to backend (NestJS)**: replace `MockProductsApi`, `MockPaymentGateway`, newsletter/contact mocks with HTTP adapters; add Stripe PaymentIntent + webhook endpoints.
