# Outfit Fashion

Online store and admin for a Ghanaian fashion boutique. Shoppers browse and order as guests. The owner and staff manage products, stock, orders and payments.

- **Frontend:** one Angular 22 app, storefront (server-rendered) and admin (client-rendered), in `Frontend/`.
- **Backend:** one NestJS 12 modular monolith with PostgreSQL and Prisma 7, in `Backend/`.
- **Planning:** the BMAD brief, PRD, UX, architecture, epics and sprint plan are in `_bmad-output/`. The decision log is `MEMORY.md`. The target folder layout is `.structure`.

## Run it locally

Needs Node 24, npm 11 and Docker.

```bash
cp .env.example .env            # then fill in the placeholder values
docker compose up -d            # PostgreSQL on 5433, MinIO on 9000/9001

npm ci                          # one install at the root covers both apps
cd Backend && npm run migrate   # apply migrations
cd ..
npm run dev                     # API on http://localhost:3000/api/v1/health, web on http://localhost:4200
```

`npm run dev` runs both apps through [Turborepo](https://turborepo.dev). Each app can still be run on its own from its folder (`npm run start:dev` in `Backend/`, `npm start` in `Frontend/`).

## Checks (the same ones CI runs)

From the repo root, Turborepo runs a task in both apps and caches the results:

```bash
npm run lint && npm run build && npm test
```

| Where    | Command                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------- |
| Backend  | `npm run lint`, `npm run lint:size`, `npm run build`, `npm test`                                      |
| Frontend | `npm run lint`, `npm run lint:size`, `npm test -- --no-watch`, `npm run build`, `npx playwright test` |

## The API contract

`Backend/openapi/openapi.json` is generated and committed. The typed Angular client in `Frontend/src/app/api-client/` is generated from it and never edited by hand.

```bash
cd Backend && npm run openapi:generate
cd ../Frontend && npm run api:generate
```

CI fails when either generated output is out of date.

The client is generated with `@hey-api/client-angular`, so every call goes through Angular's `HttpClient` and the interceptors in `Frontend/src/app/core/http/`: state-changing requests get `X-Requested-With`, and only calls wrapped in `asUserActivity(...)` get `X-User-Activity`. The dev server (`ng serve`) proxies `/api` to the API on `http://localhost:3000` (`Frontend/proxy.conf.json`), so the session cookie stays same-origin.

## Decisions to know

- **NestJS 12** was chosen at scaffold because it is the current stable line and 11.x is marked legacy. Backend tests use Jest (Story 1.1 requires it); the Angular app uses Vitest.
- **Prisma is pinned to exactly 7.10.0.** Do not run `npm install prisma` unpinned: the `latest` tag now points at the 8.x release candidate, whose CLI no longer reads `schema.prisma`.
- **Raw SQL** is allowed only in the stock module's guarded updates, the health check, and hand-written SQL inside committed migrations. No manual schema edits.
- **Module boundaries** are enforced by ESLint: modules import each other only through `index.ts`, never another module's `data` layer, and `payments` and `stock` never import `orders`. The storefront and admin never import each other.
- **Secrets** live in the host environment. `.env.example` holds names and placeholders only.
