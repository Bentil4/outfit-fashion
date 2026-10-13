# Outfit Fashion API (Backend)

One NestJS application, a modular monolith (AD-1). Layout is described in `/.structure`.

## Stack and why

- **NestJS 12.1.x** (Nest CLI 12.0.x). Nest 11 versus 12 was rechecked at the start of Story 1.1:
  12 is current stable and ESM. Story 1.1 requires **Jest 30** (with `ts-jest` in ESM mode, run
  through `--experimental-vm-modules`) for unit and integration tests, so we override the CLI's
  Vitest default. TypeScript 6, `nodenext` modules (relative imports end in `.js`).
- **ESLint 10 + typescript-eslint** replaces the Nest 12 default `oxlint`, because the story needs
  ESLint-based boundary and `process.env` rules.
- **Prisma pinned to exact 7.10.0** (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, no `^`).
  Prisma 8 drops `schema.prisma` and `prisma migrate`, so moving to it is a deliberate decision,
  never a dependency bump (AD-2). Prisma 7 uses `prisma.config.ts` and the `pg` driver adapter.
- `pino` JSON logging, `helmet`, `class-validator`, `@nestjs/swagger`. pg-boss arrives in Story 1.4.

## Run locally

```bash
cp ../.env.example ../.env        # fill placeholders; DATABASE_URL must match compose
docker compose -f ../docker-compose.yml up -d   # PostgreSQL 17 (host port 5433) + MinIO
npm install
npm run migrate                    # prisma migrate deploy
npm run start:dev
curl localhost:3000/api/v1/health
```

PostgreSQL is published on host port **5433** so it does not clash with a local PostgreSQL on 5432.

## Scripts

| Script                                 | What it does                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm run lint`                         | ESLint, including module boundaries and the `process.env` rule                                                |
| `npm run lint:size`                    | Fails when a file has more than 500 code lines                                                                |
| `npm run build`                        | `prisma generate` then `nest build`                                                                           |
| `npm test`                             | Unit tests, then integration tests                                                                            |
| `npm run test:unit`                    | Jest unit tests, no database needed                                                                           |
| `npm run test:integration`             | Creates a throwaway database on the Compose PostgreSQL, applies migrations, runs `test/integration`, drops it |
| `npm run create-admin` / `reset-admin` | First admin and emergency reset CLIs (see `cli/README.md`)                                                    |
| `npm run migrate`                      | `prisma migrate deploy` (needs `DATABASE_URL`)                                                                |
| `npm run migrate:dev`                  | `prisma migrate dev` for authoring a new migration                                                            |
| `npm run openapi:generate`             | Builds, then writes `openapi/openapi.json` without a database; deterministic, CI diffs it                     |

Integration tests use `TEST_DATABASE_ADMIN_URL` (default
`postgresql://outfits:outfits_local_dev@localhost:5433/postgres`). Those are the Compose
defaults (user `outfits`, password `outfits_local_dev`); use them for `USER` and `PASSWORD` in
`.env` unless you changed `POSTGRES_PASSWORD`.

## Rules

- **Raw SQL** is allowed only in `stock` guarded updates (AD-3) and as hand-written SQL inside
  committed Prisma migrations (CHECK constraints). One exception: the `SELECT 1` ping in
  `shared/health` (the Prisma `pg` adapter does not connect on `$connect()`).
- **No manual schema edits.** Every schema change is a reviewed, committed migration applied by
  `prisma migrate deploy` at deploy time.
- **Config:** `process.env` is read only in `src/shared/config` (ESLint-enforced). Boot fails fast
  naming the bad variable, and refuses `NODE_ENV=production` with `NOTIFICATION_ADAPTER=stub`.
- **Boundaries (AD-1):** modules import each other only through `index.ts`; never another module's
  `data/`; `payments` and `stock` never import `orders`. Enforced in `eslint.boundaries.js` and
  proven by `test/boundaries/boundaries.spec.ts`.
- The `pgboss` schema is not managed by Prisma (only `public` is migrated), so it is outside
  drift checks.
- `src/generated/` (Prisma client) is git-ignored; run `npm run prisma:generate` (also part of build).
