# Epics Validation Report (step-04 final validation)

Document: `_bmad-output/planning-artifacts/epics.md` (status: draft, stepsCompleted [1,2,3,4]).
Method: python parse of every story (Covers, Needs/Creates, forward "Story X.Y" references, entity/function first-use scan) plus manual spot-reads.

## Checks passed
1. FR/NFR coverage: FR1-39 and NFR1-8 are each cited in at least one Covers line (all pass). ACs of FR8 (4.5 and 7.4), FR15 (7.1-7.4), FR17 (5.7), FR18 (5.8), FR19 (7.6), FR22 (4.3, 4.6, 5.5), FR33 (5.5), FR34 (7.5), FR36 (4.3, 5.4, 5.5) read as addressing the requirement.
2. UX-DR1-89: every one appears in at least one story.
3. AD-1..AD-22: every AD is cited by at least one story.
4. Scaffold is Story 1.1 (Angular CLI + Nest CLI greenfield, Compose, CI); no starter template is mandated.
5. Tables are created once, by the first story that needs them: users/sessions/audit_logs 1.3; notification_logs + pgboss 1.4; auth_codes 1.5; settings + stockrooms 2.1; delivery_areas 2.2; products/variants 2.3; media/product_photos 2.4; stock_levels/variant_stocks/stock_movements 2.5; lookbook_* 3.7; newsletter_signups 3.8; discount_codes 4.2; customers/orders/order_lines (incl. stockState) 4.3; admin_events 5.2; payment_entries 5.6; payment_links/webhook_events 7.1. Columns added to orders: botCheck 4.7, firstOpenedAt etc. 5.2, originStockroomId 5.5, unreachableAt 5.7, failedAt/heldAt 5.8, deposit* 7.5. Known suspects resolved: payments.getSummary is a stub in 5.1 (real ledger in 5.6); hasLedgerEntries stub in 5.3; 4.3 consumes the stockState contract documented in 2.5; stock.deductOrder/restoreOrder are created in 5.5 and releaseOrder in 4.3; admin_events created in 5.2 before first use (6.3, 7.1); deposit guard registry created in 5.6, filled in 7.5; routes/links use registries so no link precedes its route.
6. Forward dependencies: no story requires a later story to function. Forward mentions that remain are notes about extension points (stubs and registries), and each has a working behaviour in the current story. Later epics build on earlier ones only (Epic 6 does not depend on Epic 7; Paystack is explicitly out of 6.5).
7. Every story has a story statement (As a/an/the, I want, So that), Given/When/Then ACs, a Covers line and a Needs/Creates line.
8. Placeholders: the only `{{` occurrences are WhatsApp template variables in 5.2 and 7.2 (intentional). No `epic_goal_N`.
9. Coverage Map matches the stories' Covers lines.

## Defects fixed
- Removed the leftover `<!-- NEXT EPIC APPENDS BELOW -->` marker at end of file.
- Story 1.5 required "the rules in Story 1.6" (forward dependency for the staff forced password change). Reworded so the shared password-rule validator (minimum length from config, not equal to the current password) is created in 1.5 and reused by 1.6 and 1.8.
- Normalised 18 "FR-15"/"FR-33" style citations to "FR15"/"FR33".
- Frontmatter stepsCompleted set to [1, 2, 3, 4]; status left as draft.

## Open items needing a decision
1. Story count is 52 (Epic 1: 8, 2: 7, 3: 9, 4: 7, 5: 9, 6: 5, 7: 7), not 53. Confirm no story was lost, or update the stated count.
2. Story 6.4 (performance and accessibility audit) and 6.5 (E2E and data-protection review) run before Epic 7, so the Paystack, deposit and refund screens are not covered by the Epic 6 NFR audit. Story 7.7 does cover axe and E2E for Epic 7. Decide whether the go-live gate is after Epic 6 or after Epic 7.
3. Story 1.5's forced-password-change AC depends on `mustChangePassword`, which only Story 1.8 sets. It is testable by seeding the flag, but the full flow is only demonstrable after 1.8.
4. Story 3.1 sets `Cache-Control: no-store` on all storefront HTML; CDN caching is deferred to 6.1 (noted in the story). Confirm this is acceptable for NFR1 on 4G.
5. Existing [OPEN] items in the stories (WhatsApp template approval lead time, SMS-only send in 7.2, data retention period, brand/contact details) remain for the owner.
