# QA and verification record

Updated: 2026-12-09

## Environment

- macOS workspace; Next.js 16.5.1, Payload 3.95.0, SQLite isolated databases, Playwright Chromium 159.0.8154.6.
- Payload requires Node `^22.23.5 || ^24.22.3 || >=26.13.1`. System Node 22.12.0 does not satisfy this; commands below were run with a temporary Node 22.23.5 installed under `/private/tmp` and did not change system Node.
- `npm ci --cache /private/tmp/deco-npm-cache` completed from the checked-in lockfile. It reports nine current npm audit findings after a compatible DOMPurify override: six moderate, three high, zero critical. The suggested Payload downgrade is major/breaking and was not applied; see `TASKS.md`.
- CI was configured in `.github/workflows/quality.yml`; remote execution awaits the feature branch push.

## Passed checks

- Clean install: `PATH="/private/tmp/deco-npm-cache/_npx/e5e7bdc4f892e393/node_modules/node/bin:$PATH" npm ci --cache /private/tmp/deco-npm-cache`.
- Local setup: `npm run setup:local` reported an existing `.env` and made no changes. `npm run seed:local` kept all four fictional demo products unchanged, confirming idempotence.
- `npm run lint` — passed, zero errors and 16 warnings (legacy page-script expressions and existing CSS/image patterns). Warnings are listed, not suppressed.
- `npm run typecheck` — passed.
- `npm test` — passed, 5/5 domain tests.
- Isolated SQLite integration — passed. It covered trusted server-side pricing, order persistence, duplicate request idempotency, private order access, status/history updates, origin/consent rejection, and a distinct B2B lead. Command:
  ```bash
  DATABASE_URL=file:./integration-test.db DB_DRIVER=sqlite \
    PAYLOAD_SECRET=<ephemeral-test-secret> SITE_URL=http://localhost:3000 \
    ENABLE_ORDERS=true ENABLE_LEADS=true NODE_ENV=development \
    npm run test:integration
  ```
- `npm run test:e2e` — passed, 6/6 tests against the actual isolated local app. It creates the first admin account through Payload's setup form, logs out/in, creates and activates a product, uploads media with alt text, checks order visibility and B2B lead review, and covers cart add/update/remove/reload/empty/stale-item rejection, checkout validation and persisted confirmation. It visits every editorial route in `pages.json`, checks real HTTP 404s, 390/768/1280px widths, image alternatives, keyboard focus and disabled local indexing.
- Manual browser spot check — homepage, seeded shop/cart/checkout/receipt, B2B success and admin first-user screen rendered. No real customer details or actual WhatsApp sends. The Playwright suite submits first-user setup only on its isolated test database.
- `ALLOW_LOCAL_SQLITE=true npm run build` — passed using Next.js 16's Webpack backend (now the `build` script default). TypeScript completed, 34 static paths generated, and admin/API/commerce routes traced.

## Build backend note

Next.js 16 defaults to Turbopack. With this project and Payload's `withPayload` configuration, two default Turbopack production-build attempts remained silent during optimized compilation for more than a minute. The documented `next build --webpack` option compiled and completed. The package build script now selects Webpack to make the verified CI/local build path deterministic. Development server and Playwright continue to use their normal configured bundler.

## Still unverified or blocked

- The owner-linked browser confirmed the intended GitHub repository was empty, but push did not complete: GitHub network DNS failed for `git ls-remote`, the local `othmanee23` CLI token is invalid, and the connected GitHub MCP account is a different identity. Therefore CI has not run remotely, no PR exists, and no merge occurred. See `TASKS.md`.
- E2E covers first-admin setup, product creation/activation and media upload, order/lead visibility, and primary cart/checkout/B2B paths. Product edits/deletions, order status UI and WhatsApp link, visual reduced-motion/contrast, full-route metadata/OG/canonicals and published sitemap, console/network capture, and process-restart persistence still need explicit checks.
- No PostgreSQL/Supabase staging service or credentials are available; SQLite results do not verify PostgreSQL migrations/runtime or durable media.
- Performance/Lighthouse numbers, legal/business content, actual catalog facts, delivery/payment rules, final domain, production deployment and indexing are intentionally unverified. No production services were changed.
- Browser and test databases use fictional names/details and are separate from the local demo database. Never point seed or tests at PostgreSQL or production.

## Reproducible local checks

Use a supported Node release from the `engines` field, then:

```bash
npm ci
npm run setup:local
npm run seed:local
npm run lint
npm run typecheck
npm test
DATABASE_URL=file:./integration-test.db DB_DRIVER=sqlite \
  PAYLOAD_SECRET="$(openssl rand -hex 32)" SITE_URL=http://localhost:3000 \
  ENABLE_ORDERS=true ENABLE_LEADS=true NODE_ENV=development \
  npm run test:integration
npx playwright install chromium
npm run test:e2e
ALLOW_LOCAL_SQLITE=true npm run build
```

The browser suite binds its isolated test server to `127.0.0.1:3000` (the repository sandbox does not permit wildcard host binding). It exercises the real Payload admin UI for first-user creation/login, order status changes, product create/edit/activation and media upload. The responsive homepage test saves `test-results/home-desktop.png` and `test-results/home-mobile.png`; those generated artifacts are ignored by Git. The test checks the hero text color against the design's dark image overlay, keyboard focus, image alternatives, reduced-motion styles and horizontal overflow at 390, 768 and 1280 pixels. On 2026-12-09 the full suite passed 6/6; `npm test` passed 5/5; SQLite integration passed; `npm run lint` completed with 0 errors and 16 warnings; typecheck passed; and Webpack production build generated all 34 static paths. Browser runs log a benign Payload warning that no email adapter is configured (emails are directed to console in this local environment); Next development navigation can log a destination-stream abort on an interrupted route transition without failing the tested routes.
