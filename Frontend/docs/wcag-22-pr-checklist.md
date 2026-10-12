# Accessibility PR checklist (WCAG 2.2 AA)

Automation covers what axe can detect, including the `target-size` rule for 2.5.8 (enabled by the `wcag22aa` tag): the Playwright suite runs axe with the `wcag2a`, `wcag2aa`, `wcag21aa` and `wcag22aa` tags on the shell and on the `/__components` page at 320px. The WCAG 2.2 criteria axe cannot detect, and the screen reader behaviour, are checked by hand on every PR that changes UI. Tick each box in the PR description.

## Criteria axe cannot detect

- [ ] **2.4.11 Focus not obscured (minimum).** Tab through the changed screens at 320px and 1280px. A focused control is never fully hidden by a sticky bar, the cart drawer, a toast or the bottom tab bar.
- [ ] **2.5.8 Target size (minimum, AA).** Every target is at least 24 by 24px or has enough spacing. axe checks this. Our own 44px minimum (criterion 2.5.5, AAA) and 8px clearance are project tokens (`--tap-target-min`, `--target-clearance`), so check those by hand.
- [ ] **2.4.7 Focus visible (AA).** The 2px ring with 2px offset shows on every focusable element. No `outline: none` without a replacement.
- [ ] **1.4.13 Content on hover or focus.** Tooltips are dismissable (Escape), hoverable (pointer can move onto the tooltip) and persistent (stay until dismissed or focus or hover leaves).
- [ ] **3.2.6 Consistent help.** Any help or contact link keeps the same place across screens.
- [ ] **3.3.7 Redundant entry.** Data the user already entered is never asked for again and never cleared on error.
- [ ] **3.3.8 Accessible authentication.** No cognitive test. Paste works in every field and the code is one numeric field.
- [ ] **1.4.4 and 1.4.10 Zoom and reflow.** At 400% zoom (or 320px) there is no horizontal scroll and no loss of content. No `user-scalable=no` or `maximum-scale=1`.
- [ ] **1.4.12 Text spacing.** With the spacing bookmarklet applied nothing is clipped or overlaps.
- [ ] Every status, availability and error is carried by text and an icon, not colour alone.
- [ ] With the OS setting "reduce motion" on, nothing slides or shimmers and scrolling is never smooth.
- [ ] New colour pairs are added to `docs/contrast-table.md` and `src/styles/contrast.spec.ts`.

## Screen reader smoke test (manual)

Run both sets on the storefront (`/`) and the admin (`/admin`) in a development build. Automation cannot cover these.

### NVDA with Firefox or Chrome on Windows

1. Reload the page. NVDA reads the page title. Press Tab once: NVDA says "Skip to main content, link". Press Enter: focus lands on the main region and reading continues from there.
2. Open `/__components`. Activate "Announce saved". NVDA says "Saved." once, without moving focus.
3. Activate "Announce failure". NVDA interrupts and says "Could not save. Your changes are kept."
4. Activate "Announce saved" twice quickly. NVDA says it once. Wait two seconds and activate it again: NVDA says it again.
5. Submit the empty form with Save. NVDA reads the "There is a problem" summary and lands on it. Activate the link: focus moves to the Recipient name field and NVDA reads its label, "required", and the error.
6. Navigate between two routes with a link or the browser back button. NVDA reads the new page heading (focus moved to it) and the live regions stay silent.
7. Tab to the disabled "Add to cart" button. NVDA reads the label, "dimmed" or "unavailable", and the reason. Enter does nothing.
8. Focus the "Search" icon button. NVDA reads "Search, button" and the tooltip appears. Escape closes the tooltip.

### VoiceOver with Safari on macOS and iOS

1. Reload the page. Press Tab (VO off) or move to the first item (VO on): VoiceOver reads "Skip to main content, link". Activate it: focus lands on the main region.
2. Repeat steps 2 to 8 above. On iOS, swipe to the controls and double tap to activate.
3. On iOS, rotate to Headings and confirm the page has exactly one level 1 heading, announced after a route change.

Record anything that does not match in the PR as a blocker. A silent live region, a doubled announcement, or focus left on a removed element all count.
