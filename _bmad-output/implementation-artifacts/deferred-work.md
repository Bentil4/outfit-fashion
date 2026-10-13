## Deferred from: code review of story 1.1 scaffold, commit 3ecbaa7 (2026-10-12)

- `pgboss` schema exclusion from Prisma drift checks is only stated in Backend/README.md, not configured. Unverified, medium if true. Settle in Story 1.4 when the pgboss schema exists: run `prisma migrate diff` against a DB containing it.
- Angular SSR has no `**` route, so an unknown URL may throw NG04002 during SSR and return 500 instead of a 404 page. Unverified, medium if true. Settle by requesting `/nope` against the built SSR server. Belongs with the error pages in Story 1.2 or 1.5.
- Frontend/angular.json `security.allowedHosts` is `["localhost"]`. Any staging or production host will be rejected by SSR. Add the real hosts in the deployment story.
- Backend/eslint.boundaries.js: no rules for `src/openapi/**`, `cli/**`, `test/**`; no fixture for a bare `'../catalog'` or `'../catalog/data'` specifier. Unverified, medium if true. Settle by adding those fixtures to Backend/test/boundaries/boundaries.spec.ts.
- No test pins the Frontend storefront/admin `no-restricted-imports` rules or `RenderMode.Client` for `/admin`. The CI bundle grep only partly covers this. Add a lint fixture spec and a server-route assertion.

## Deferred from: build of story 1.3 (2026-10-13)

- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-identity-sessions-first-admin.md`
  summary: Public state-changing routes skip the CSRF header check, which would allow login CSRF once a public login POST exists.
  evidence: The guard returns early for `@Public()`. No public POST route exists until Story 1.5; decide the login CSRF approach there (for example an Origin check).
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-identity-sessions-first-admin.md`
  summary: No maximum password length, so very long passwords go straight to argon2.
  evidence: Only the CLIs set passwords today. Add the bound to the shared password-rule validator when Stories 1.5 to 1.8 expose HTTP password endpoints.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-identity-sessions-first-admin.md`
  summary: `users.email` uniqueness is case-sensitive in the database; only application code lowercases emails.
  evidence: All writers lowercase today. Add a `lower(email)` unique index with Story 1.8, which adds staff creation.
