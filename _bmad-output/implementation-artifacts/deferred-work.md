## Deferred from: code review of story 1.1 scaffold, commit 3ecbaa7 (2026-10-12)

- `pgboss` schema exclusion from Prisma drift checks is only stated in Backend/README.md, not configured. Unverified, medium if true. Settle in Story 1.4 when the pgboss schema exists: run `prisma migrate diff` against a DB containing it.
- Angular SSR has no `**` route, so an unknown URL may throw NG04002 during SSR and return 500 instead of a 404 page. Unverified, medium if true. Settle by requesting `/nope` against the built SSR server. Belongs with the error pages in Story 1.2 or 1.5.
- Frontend/angular.json `security.allowedHosts` is `["localhost"]`. Any staging or production host will be rejected by SSR. Add the real hosts in the deployment story.
- Backend/eslint.boundaries.js: no rules for `src/openapi/**`, `cli/**`, `test/**`; no fixture for a bare `'../catalog'` or `'../catalog/data'` specifier. Unverified, medium if true. Settle by adding those fixtures to Backend/test/boundaries/boundaries.spec.ts.
- No test pins the Frontend storefront/admin `no-restricted-imports` rules or `RenderMode.Client` for `/admin`. The CI bundle grep only partly covers this. Add a lint fixture spec and a server-route assertion.
