---
name: Outfit Fashion
description: Afro-Chic Terracotta visual identity for a Ghanaian fashion boutique, storefront and admin on responsive web. Warm clay, Kente gold and forest green on linen cream, Playfair Display headlines, Plus Jakarta Sans for everything else. Accessibility-corrected from the Stitch export.
status: final
created: 2026-10-09
updated: 2026-10-09
colors:
  # Core palette, taken from the Stitch afro_chic_terracotta frontmatter (the Stitch prose hex values differ and are NOT used).
  background: '#fff8f5'
  on-background: '#1f1b18'
  surface: '#fff8f5'
  surface-dim: '#e1d8d3'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf2ec'
  surface-container: '#f6ece7'
  surface-container-high: '#f0e6e1'
  surface-container-highest: '#eae1db'
  on-surface: '#1f1b18'
  on-surface-variant: '#55433c'
  inverse-surface: '#342f2c'
  inverse-on-surface: '#f9efe9'
  # outline is for borders and icons only (3:1 UI contrast). It is never a text colour.
  outline: '#88726b'
  outline-variant: '#dbc1b8'
  primary: '#994522'
  on-primary: '#ffffff'
  primary-hover: '#7b2f0d'
  primary-container: '#b85d38'
  on-primary-container: '#ffffff'
  primary-fixed: '#ffdbce'
  on-primary-fixed: '#370e00'
  on-primary-fixed-variant: '#7b2f0d'
  inverse-primary: '#ffb59a'
  secondary: '#7f5700'
  on-secondary: '#ffffff'
  secondary-container: '#fdba45'
  on-secondary-container: '#6f4b00'
  secondary-fixed: '#ffdeae'
  on-secondary-fixed: '#281900'
  on-secondary-fixed-variant: '#604100'
  tertiary: '#2c6947'
  on-tertiary: '#ffffff'
  tertiary-container: '#46835e'
  on-tertiary-container: '#000602'
  tertiary-fixed: '#b0f1c5'
  on-tertiary-fixed-variant: '#0f5131'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  # Semantic aliases (derived, see Colors).
  focus-ring: '#994522'
  focus-ring-on-dark: '#ffb59a'
  scrim: '#1e1a17'
typography:
  display-hero:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
  headline-md:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 26px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  # Smallest permitted text. Meta only (timestamps, SKU, legal). Never body copy, never prices, never status.
  caption:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 18px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-currency:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 22px
    letterSpacing: -0.01em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 24px
  '6': 40px
  gutter: 1rem
  margin: 1rem
  gutter-desktop: 1.5rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
  # Accessibility tokens
  tap-target-min: 44px
  tap-target-comfortable: 48px
  focus-ring-width: 2px
  focus-ring-offset: 2px
  text-min: 12px
  body-min: 14px
  container-max: 1280px
  dialog-max: 480px
components:
  button-primary:
    background: '{colors.primary}'
    foreground: '{colors.on-primary}'
    hover-background: '{colors.primary-hover}'
    radius: '{rounded.DEFAULT}'
    height: '{spacing.tap-target-comfortable}'
    min-width: '{spacing.tap-target-min}'
    padding: '0 {spacing.5}'
    typography: '{typography.label-lg}'
    focus-ring: '{colors.focus-ring}'
  button-secondary:
    background: transparent
    foreground: '{colors.on-surface}'
    border: '1.5px solid {colors.on-surface}'
    radius: '{rounded.DEFAULT}'
    height: '{spacing.tap-target-comfortable}'
    typography: '{typography.label-lg}'
  button-whatsapp:
    background: '{colors.tertiary}'
    foreground: '{colors.on-tertiary}'
    radius: '{rounded.DEFAULT}'
    height: '{spacing.tap-target-comfortable}'
    typography: '{typography.label-lg}'
  button-destructive:
    background: '{colors.error}'
    foreground: '{colors.on-error}'
    radius: '{rounded.DEFAULT}'
    height: '{spacing.tap-target-comfortable}'
  icon-button:
    size: '{spacing.tap-target-min}'
    foreground: '{colors.on-surface}'
    radius: '{rounded.full}'
    focus-ring: '{colors.focus-ring}'
  input:
    background: '{colors.surface-container-lowest}'
    foreground: '{colors.on-surface}'
    border: '1px solid {colors.outline}'
    border-focus: '{spacing.focus-ring-width} solid {colors.focus-ring}'
    border-error: '2px solid {colors.error}'
    radius: '{rounded.DEFAULT}'
    height: '{spacing.tap-target-comfortable}'
    typography: '{typography.body-lg}'
    label-typography: '{typography.label-md}'
  chip:
    background: '{colors.surface}'
    foreground: '{colors.on-surface}'
    border: '1px solid {colors.outline}'
    radius: '{rounded.full}'
    height: '{spacing.tap-target-min}'
    typography: '{typography.label-lg}'
  chip-selected:
    background: '{colors.primary}'
    foreground: '{colors.on-primary}'
    radius: '{rounded.full}'
    height: '{spacing.tap-target-min}'
  size-option:
    background: '{colors.surface-container-lowest}'
    foreground: '{colors.on-surface}'
    border: '1px solid {colors.outline}'
    radius: '{rounded.DEFAULT}'
    height: '{spacing.tap-target-min}'
    min-width: '{spacing.tap-target-min}'
  size-option-selected:
    background: '{colors.primary}'
    foreground: '{colors.on-primary}'
  size-option-unavailable:
    background: '{colors.surface-container}'
    foreground: '{colors.on-surface-variant}'
    border: '1px dashed {colors.outline}'
    decoration: 'line-through plus the words Sold out'
  product-card:
    background: '{colors.surface-container}'
    foreground: '{colors.on-surface}'
    border: '1px solid {colors.outline-variant}'
    radius: '{rounded.lg}'
    image-ratio: '3:4'
    price-typography: '{typography.label-currency}'
  badge-status:
    radius: '{rounded.full}'
    typography: '{typography.label-md}'
    padding: '{spacing.1} {spacing.3}'
    rule: 'Always an icon plus a text label. Colour is reinforcement only.'
  badge-success:
    background: '{colors.tertiary-fixed}'
    foreground: '{colors.on-tertiary-fixed-variant}'
  badge-warning:
    background: '{colors.secondary-fixed}'
    foreground: '{colors.on-secondary-fixed-variant}'
  badge-danger:
    background: '{colors.error-container}'
    foreground: '{colors.on-error-container}'
  badge-neutral:
    background: '{colors.surface-container-high}'
    foreground: '{colors.on-surface-variant}'
  badge-info:
    background: '{colors.primary-fixed}'
    foreground: '{colors.on-primary-fixed-variant}'
  highlight-unopened:
    background: '{colors.secondary-fixed}'
    foreground: '{colors.on-secondary-fixed}'
    border-start: '4px solid {colors.secondary}'
    rule: 'Pair with the visible label "Not opened yet". Never colour alone.'
  bottom-action-bar:
    background: '{colors.surface-container-lowest}'
    border-top: '1px solid {colors.outline-variant}'
    min-height: 72px
    shadow: '0 -8px 24px -4px rgba(30, 26, 23, 0.08)'
  drawer:
    background: '{colors.surface-container-lowest}'
    radius: '{rounded.xl}'
    scrim: '{colors.scrim} at 40% opacity'
  toast:
    background: '{colors.inverse-surface}'
    foreground: '{colors.inverse-on-surface}'
    radius: '{rounded.lg}'
    typography: '{typography.body-md}'
    min-height: '{spacing.tap-target-comfortable}'
    padding: '{spacing.3} {spacing.4}'
    placement: 'Above the bottom action bar and bottom tab bar, never covering them or a focused element.'
  banner-alert:
    background: '{colors.error-container}'
    foreground: '{colors.on-error-container}'
    border-start: '4px solid {colors.error}'
  banner-notice:
    background: '{colors.secondary-fixed}'
    foreground: '{colors.on-secondary-fixed}'
    border-start: '4px solid {colors.secondary}'
  dialog:
    background: '{colors.surface-container-lowest}'
    foreground: '{colors.on-surface}'
    radius: '{rounded.xl}'
    scrim: '{colors.scrim} at 40% opacity'
    max-width: '{spacing.dialog-max}'
    padding: '{spacing.5}'
    title-typography: '{typography.headline-sm}'
    body-typography: '{typography.body-lg}'
    action-gap: '{spacing.2}'
  alertdialog:
    background: '{colors.surface-container-lowest}'
    foreground: '{colors.on-surface}'
    border-top: '4px solid {colors.secondary}'
    radius: '{rounded.xl}'
    scrim: '{colors.scrim} at 40% opacity'
    max-width: '{spacing.dialog-max}'
    rule: 'Used for the session-expiry warning and other interruptions. Icon plus text; safe action is the primary button.'
  quantity-stepper:
    background: '{colors.surface-container-lowest}'
    foreground: '{colors.on-surface}'
    border: '1px solid {colors.outline}'
    radius: '{rounded.DEFAULT}'
    button-size: '{spacing.tap-target-min}'
    value-typography: '{typography.label-currency}'
    disabled-foreground: '{colors.on-surface-variant}'
    rule: 'Minus and plus are separate 44px buttons with 8px clearance; the value is text between them, never colour alone at the maximum.'
  radio-option:
    background: '{colors.surface-container-lowest}'
    foreground: '{colors.on-surface}'
    border: '1px solid {colors.outline}'
    radius: '{rounded.lg}'
    min-height: '{spacing.tap-target-comfortable}'
    padding: '{spacing.3} {spacing.4}'
    typography: '{typography.body-lg}'
  radio-option-selected:
    background: '{colors.primary-fixed}'
    foreground: '{colors.on-primary-fixed}'
    border: '2px solid {colors.primary}'
    rule: 'Selected also shows a filled radio dot and, for size options, a check icon.'
  skeleton:
    background: '{colors.surface-container-high}'
    highlight: '{colors.surface-container-highest}'
    radius: '{rounded.DEFAULT}'
    image-ratio: '3:4'
    rule: 'Matches the final layout. Shimmer is off under prefers-reduced-motion. Decorative only; carries aria-hidden and a single polite Loading announcement.'
  order-card:
    background: '{colors.surface-container}'
    foreground: '{colors.on-surface}'
    border: '1px solid {colors.outline-variant}'
    radius: '{rounded.lg}'
    padding: '{spacing.4}'
    gap: '{spacing.2}'
    title-typography: '{typography.title-md}'
    meta-typography: '{typography.caption}'
    amount-typography: '{typography.label-currency}'
    action-height: '{spacing.tap-target-min}'
  list-row:
    background: '{colors.surface-container-lowest}'
    foreground: '{colors.on-surface}'
    border-bottom: '1px solid {colors.outline-variant}'
    min-height: '{spacing.tap-target-comfortable}'
    padding: '{spacing.2} {spacing.4}'
    hover-background: '{colors.surface-container-low}'
    selected-background: '{colors.primary-fixed}'
    typography: '{typography.body-md}'
    header-typography: '{typography.label-md}'
    header-foreground: '{colors.on-surface-variant}'
  toast-action:
    foreground: '{colors.inverse-primary}'
    typography: '{typography.label-lg}'
    height: '{spacing.tap-target-min}'
    focus-ring: '{colors.focus-ring-on-dark}'
  tab:
    foreground: '{colors.on-surface-variant}'
    height: '{spacing.tap-target-min}'
    typography: '{typography.label-lg}'
  tab-selected:
    foreground: '{colors.primary}'
    border-bottom: '3px solid {colors.primary}'
    typography: '{typography.label-lg}'
  admin-nav:
    background: '{colors.surface-container-low}'
    foreground: '{colors.on-surface}'
    active-background: '{colors.primary-fixed}'
    active-foreground: '{colors.on-primary-fixed-variant}'
    item-height: '{spacing.tap-target-min}'
---

## Brand & Style

Outfit Fashion is a real boutique in Ghana selling online, with riders delivering across the country and the owner confirming every order by phone. The look is Modern Afro-Chic editorial: warm fired-clay terracotta, Kente-style gold, forest green and linen cream, with Playfair Display headlines over a clean Plus Jakarta Sans interface. It should feel proud, warm and tactile on the storefront, and calm and fast under shop-floor conditions in the admin.

The direction is the user's confirmed choice (Afro-Chic Terracotta). It extends the Stitch export, with accessibility corrections noted below. This file wins over the Stitch export where they differ. Brand-name wordmark, logo, address, opening hours and any sustainability or craft story are [OPEN] and must be supplied by the owner; no placeholder claims appear in the UI.

The product is light-only in v1 [ASSUMPTION]; no dark-mode tokens are defined. Performance is part of the style: no decorative photography weight, no heavy shadows, no web fonts beyond the two families (four weights of Plus Jakarta Sans, 400, 500, 600 and 700, plus the two Playfair weights used, 600 and 700) with `font-display: swap`.

## Colors

All hex values come from the Stitch frontmatter tokens, not from its prose, which quotes older values (`#B85D38` and `#9E4723`) that do not match its own tokens and, in the case of `#B85D38` as text, fail contrast on cream.

- **Primary Terracotta ({colors.primary} `#994522`)** is the brand and action colour: primary buttons, links, selected chips and size options, active nav, focus ring. White on it is 6.50:1. {colors.primary-hover} `#7b2f0d` (9.31:1 with white) is the pressed/hover state.
- **{colors.primary-container} `#b85d38`** is a decorative fill only (hero blocks, illustration). White on it is 4.51:1, a bare pass, so it never carries small text.
- **Gold ({colors.secondary} `#7f5700`, {colors.secondary-container} `#fdba45`)** marks curation and attention: featured tags, the unopened-order highlight, the unreachable countdown. Text on gold uses {colors.on-secondary-fixed-variant} on {colors.secondary-fixed} (7.24:1).
- **Forest ({colors.tertiary} `#2c6947`)** means confirmed and good: in stock, paid, delivered, and the WhatsApp action. White on it is 6.52:1. {colors.tertiary-container} is not used for text or as a button fill: white on it is 4.498:1, just under the 4.5:1 AA threshold, and the token is unused in this spec.
- **Error ({colors.error} `#ba1a1a`)** means failed or blocked: validation errors, failed payment, cancelled. On cream 6.15:1; {colors.on-error-container} on {colors.error-container} 7.24:1.
- **Neutrals.** {colors.background} is linen cream, {colors.surface-container-low} to {colors.surface-container-highest} are sand tiers for cards and panels, {colors.on-surface} is the text colour (16.28:1), {colors.on-surface-variant} is secondary text (8.87:1 on cream, 7.59:1 on {colors.surface-container-high}).
- **{colors.outline} `#88726b`** is for borders and icons that need 3:1 (4.29:1 on cream, 4.50:1 on white). It fails 4.5:1 as text, so it is never used for text, placeholders or helper copy. {colors.outline-variant} is 1.62:1 and decorative only (card edges, dividers); it never marks an input or control boundary.

### Contrast verification (WCAG 2.1, computed)

| Pair | Ratio | Result |
|---|---|---|
| on-surface on background | 16.28 | AA, AAA |
| on-surface-variant on background / container-high / highest | 8.87 / 7.59 / 7.23 | AA, AAA |
| primary on background / white / container-highest | 6.19 / 6.50 / 5.05 | AA |
| on-primary on primary | 6.50 | AA |
| on-primary on primary-hover | 9.31 | AA, AAA |
| on-primary-fixed-variant on primary-fixed | 7.22 | AA, AAA |
| on-secondary-fixed-variant on secondary-fixed | 7.24 | AA, AAA |
| on-tertiary on tertiary | 6.52 | AA |
| on-tertiary-fixed-variant on tertiary-fixed | 7.24 | AA, AAA |
| error on background | 6.15 | AA |
| on-error-container on error-container | 7.24 | AA, AAA |
| inverse-on-surface on inverse-surface | 11.67 | AA, AAA |
| focus-ring-on-dark on inverse-surface | 7.76 | AA (and 3:1 UI) |
| outline on background (UI only) | 4.29 | 3:1 UI pass, text fail |
| on-primary on primary-container | 4.51 | Bare pass; large fills only |
| on-primary on tertiary-container | 4.498 | Below 4.5; token unused, never used for text |

### Adjustments made to Stitch

1. No Stitch text pair failed 4.5:1 once the frontmatter tokens (not the prose hex values) are used.
2. {colors.outline} is restricted to non-text use (fails 4.5:1 as text).
3. {colors.primary-container} (4.51, bare pass) and {colors.tertiary-container} (4.498, below 4.5) are barred from small-text fills. {colors.tertiary-container} is not used at all.
4. Derived tokens added: {colors.primary-hover}, {colors.focus-ring}, {colors.focus-ring-on-dark}, {colors.scrim}, plus status badge pairings built from the Stitch "fixed" colours.
5. Stitch prose colours `#B85D38` (as text), `#D99B26` and `#D97706` are dropped: they fall under 4.5:1 on cream. Dark mode is not defined.

## Typography

Playfair Display carries editorial moments: hero, category covers, lookbook titles, modal titles, page titles. Plus Jakarta Sans carries all UI, forms, data, prices and the admin. Prices always use {typography.label-currency} with the `GH₵` prefix.

Accessibility rules in the tokens:
- {spacing.body-min} (14px) is the floor for any running text; {typography.body-lg} (16px) is the default for body copy, form inputs and checkout, because 16px stops iOS zooming into focused fields.
- {spacing.text-min} (12px) is the absolute floor and is only for {typography.caption} and {typography.label-md}: timestamps, SKU codes, legal lines, badge labels. Prices, sizes, order status, errors and instructions are never smaller than 14px. The Stitch 8 to 10px text is removed.
- Headlines use the `-mobile` variants under 768px. Line height is at least 1.4 for body text. All sizes are in rem at build time so user font-size settings and browser zoom scale them.
- Text spacing may be overridden by the user without loss of content (WCAG 1.4.12); no fixed-height text containers.

## Layout & Spacing

Mobile first, designed from 360px and still usable down to 320px (NFR-6). Mobile: 4-column grid, {spacing.margin} and {spacing.gutter} of 16px; catalog is 2 columns. Tablet (768px to 1023px): 8 columns, 24px margins. Admin tables and dense grids (stock grid, Daily review) reflow to cards below 640px and at 400% zoom. Desktop (1024px and up): 12 columns, content capped at {spacing.container-max}, {spacing.margin-desktop} margins and {spacing.gutter-desktop} gutters. The storefront has a full desktop layout (3 to 4 product columns, split product page, inline cart drawer on the right); the admin has a desktop variant with a left rail and tables.

Spacing follows an 8pt rhythm (tokens `1` to `6` and `space-xs` to `space-xl`). Every interactive element is at least {spacing.tap-target-min} (44px) in both dimensions, with at least 8px between adjacent targets; primary actions and inputs are {spacing.tap-target-comfortable} (48px). Sticky bottom bars reserve their height as page padding so content is never hidden, and respect the device safe area.

## Elevation & Depth

Depth comes from tonal layering and 1px borders rather than shadows. Layer 0 is {colors.background}; Layer 1 cards use {colors.surface-container} with a {colors.outline-variant} edge; Layer 2 (sticky bars, cart drawer, sheets) uses {colors.surface-container-lowest} with one soft warm shadow (`0 8px 24px -4px rgba(30,26,23,0.08)`); Layer 3 (modals, confirmation dialogs) adds a 40% {colors.scrim} backdrop. Borders that mark controls use {colors.outline}, not {colors.outline-variant}.

## Shapes

Architectural, restrained corners: {rounded.DEFAULT} (4px) for buttons and inputs, {rounded.lg} (8px) for cards, {rounded.xl} (12px) for drawers, sheets and modals, {rounded.full} for chips, badges and icon buttons. No bubble or toy-like shapes. Product photos are 3:4 (FR-2, FR-29).

## Components

- **Buttons.** `button-primary` is the one main action per view (Place order, Add to cart, Confirm order). `button-secondary` is the outlined alternative. `button-whatsapp` (forest green, WhatsApp glyph plus the words "WhatsApp") is used for WhatsApp contact only. `button-destructive` is used only inside confirmation dialogs for cancel and refund. Disabled buttons keep their label, drop to 60% opacity, and state the reason in adjacent text; disabled is never the only signal.
- **Icon buttons.** {spacing.tap-target-min} square, always with an accessible name and, on desktop, a tooltip. A visible text label is preferred wherever space allows.
- **Inputs.** 48px tall, white fill, 1px {colors.outline} border, 2px {colors.focus-ring} on focus, 2px {colors.error} border plus an error icon and message on error. A visible label sits above every field; placeholders are examples only, never labels.
- **Chips and size options.** Filter chips and size options are 44px high. Selected is {colors.primary} fill with a check icon. An unavailable size has a dashed border, strikethrough text, muted colour and the words "Sold out" (visible text or a visible tag, and in the accessible name).
- **Product card.** 3:4 photo, name, short description (2 lines), price in {typography.label-currency}. A sold-out product (all sizes unavailable) keeps its card, greys the photo slightly and shows a "Sold out" tag with an icon. The gold curated tag is optional ("Featured").
- **Status badges.** Pill with icon plus label: success (in stock, paid, delivered), warning (part-paid, unreachable, not opened), danger (failed, cancelled, error), neutral (new, unpaid), info (confirmed, dispatched, refunded). Meaning is carried by the label and icon; colour only reinforces.
- **Highlight for unopened orders.** `highlight-unopened`: gold wash, 4px gold start border, plus the visible text "Not opened yet".
- **Bottom action bar.** Docked on cart, checkout and admin order detail on mobile: summary on the left, one primary action on the right.
- **Cart drawer and sheets.** `drawer` on {colors.surface-container-lowest}, 40% scrim, focus trapped inside, close button at least 44px at top end.
- **Toasts and banners.** `toast` for transient, non-critical confirmations (never for errors the user must act on); `banner-alert` and `banner-notice` are inline, persistent, and include an icon and text.
- **Dialog and alertdialog.** `dialog` is {colors.surface-container-lowest}, {rounded.xl}, max {spacing.dialog-max} wide, centred on desktop and bottom-anchored on mobile, 40% scrim, title in {typography.headline-sm}, body in {typography.body-lg}, actions right-aligned (stacked full width on mobile) with the safe action first in reading order. `alertdialog` adds a 4px gold top border and an icon; it is used for session expiry and interruptions that need an answer.
- **Quantity stepper.** Minus, value, plus in a 1px {colors.outline} frame; each button 44px with a visible icon and an accessible name ("Decrease quantity, Ankara dress", "Increase quantity"). At the maximum the plus button is disabled and the message "That is all we have in this size." appears as text beneath.
- **Radio and size selector.** `radio-option` rows are at least 48px, 1px {colors.outline} border; selected is {colors.primary-fixed} with a 2px {colors.primary} border, a filled dot and text. Size options use `size-option` tokens with the same selected treatment plus a check icon.
- **Skeleton.** `skeleton` blocks in {colors.surface-container-high} match final layout and reserve the 3:4 image ratio; no shimmer when motion is reduced; the container, not each block, announces "Loading".
- **Order card and list row.** `order-card` (mobile and under 640px) stacks reference, customer, area, total, both badges and time since placed, with Call and WhatsApp as separate 44px buttons below. `list-row` is the desktop table row, at least 48px, with a sticky column header in {typography.label-md}; selected row uses {colors.primary-fixed} plus a text marker. `highlight-unopened` overlays either.
- **Toast.** `toast` sits above the bottom bars with 8px clearance, optional `toast-action` (for example "Undo") in {colors.inverse-primary} (7.76:1 on {colors.inverse-surface}), 44px high.
- **Tabs and chips.** `tab` is 44px high, {typography.label-lg}; `tab-selected` uses {colors.primary} text (6.19:1 on cream) plus a 3px underline so selection is not colour alone. Filter chips use `chip` and `chip-selected`.
- **Admin nav.** Bottom tab bar on mobile (Orders, Products, Today, More), left rail on desktop; 44px items with icon plus visible label.
- **Focus.** Every interactive element shows a {spacing.focus-ring-width} ring in {colors.focus-ring} with {spacing.focus-ring-offset} offset (use {colors.focus-ring-on-dark} on dark surfaces). The ring is never removed with `outline: none` unless replaced.

## Do's and Don'ts

Do
- Use {colors.primary} for the single main action on each screen, and keep body text at 14px or larger (16px by default).
- Give every interactive target at least 44 by 44px with 8px of clearance.
- Show a visible focus ring ({spacing.focus-ring-width}, {colors.focus-ring}) on every focusable element.
- Pair every status, availability and error colour with an icon and a text label.
- Keep GH₵ amounts in {typography.label-currency} and show the delivery wording exactly as the PRD requires.
- Verify any new colour pair at 4.5:1 for text (3:1 for large text and UI boundaries) before adding it.
- Provide text alternatives for product photos (product name, colour, view) and decorative images as empty alt.
- Respect `prefers-reduced-motion`.

Don't
- Never convey sold-out, status, payment state or errors by colour alone.
- Never disable zoom: no `user-scalable=no`, no `maximum-scale=1` in the viewport meta, and no fixed font sizes in px that ignore user settings.
- Never use text under 12px, or body prose under 14px.
- Never use {colors.outline} or {colors.outline-variant} for text, and never use {colors.primary-container} or {colors.tertiary-container} behind small text.
- Never use icon-only buttons without an accessible name.
- Never use hover as the only way to reveal an action.
- Never add drop shadows heavier than Layer 2, gradients, or stock imagery that adds page weight without function.
- Never add urgency badges, fake scarcity or countdowns to shoppers, wishlist hearts, or promotional bars that the PRD does not specify.
- Never invent boutique facts (address, hours, phone, sustainability claims). Use [OPEN] placeholders until the owner supplies them.
