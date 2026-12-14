# QA and verification record

Updated: 2026-12-14

## Environment

- macOS workspace; Next.js 16.5.1, Payload 3.95.0, SQLite isolated databases, Playwright Chromium 159.0.8154.6.
- Payload requires Node `^22.23.5 || ^24.22.3 || >=26.13.1`. System Node 22.12.0 does not satisfy this; verified commands were run with cached Node 22.23.5 from `~/.npm/_npx/.../node_modules/node/bin` and did not change system Node.
- `npm ci` completed from the checked-in lockfile. It reports nine current npm audit findings after a compatible DOMPurify override: six moderate, three high, zero critical. The suggested Payload downgrade is major/breaking and was not applied; see `TASKS.md`.
- CI runs from `.github/workflows/quality.yml` on pushes and pull requests. Draft PR #1 targets `main`. CI on `b2dbdd0` passes setup/seed, lint, typecheck, unit and SQLite integration, then fails at the server-rendered CMS navigation after the public REST API confirms the saved value. Removing React memoization has not fixed the Linux runner behavior; a clean local run passes. The next revision adds a sanitized development diagnostic and uploads Playwright traces when the browser job fails.

## Passed checks

- Clean install: `npm ci` under a Node release supported by the package `engines` field.
- Local setup: `npm run setup:local` reported an existing `.env` and made no changes. `npm run seed:local` kept all four fictional demo products unchanged, confirming idempotence.
- `npm run lint` — passed, zero errors and 16 warnings (legacy page-script expressions and existing CSS/image patterns). Warnings are listed, not suppressed.
- `npm run typecheck` — passed after the article-query and settings-read fixes.
- `npm test` — passed, 5/5 domain tests.
- Isolated SQLite integration — passed. It covered trusted server-side pricing, order persistence, duplicate order and lead request idempotency, admin/catalogue/commerce role boundaries, active taxonomy relationships, private order/lead access, status/history updates, commerce-role reference/status/date range queries, origin/consent rejection, and a distinct B2B lead. It removes and recreates only its guarded `integration-test` database before each run. Command:
  ```bash
  DATABASE_URL=file:./integration-test.db DB_DRIVER=sqlite \
    PAYLOAD_SECRET=<ephemeral-test-secret> SITE_URL=http://localhost:3000 \
    ENABLE_ORDERS=true ENABLE_LEADS=true NODE_ENV=development \
    npm run test:integration
  ```
- `npm run test:e2e` — passed, 8/8 tests on the latest local run under Node 22.23.5 against the actual isolated local app. It creates the first admin account through Payload's setup form, verifies password login in a fresh browser context, creates/edits/deletes a product, creates active categories/collections, assigns them to products and verifies shop filters, uploads media with alt text, manages a draft and published journal article with public metadata, filters orders by a deliberately nonexistent then actual reference through Payload’s filter builder, edits SiteSettings in Payload admin and verifies public legacy/shop navigation, footer signature and default app name; updates order status/fees/notes/history and a B2B lead, and covers cart add/update/remove/reload/empty/stale-item rejection, checkout validation and persisted confirmation. Setup creates and closes a Payload process before the web app starts; the app then reads those products from the same SQLite file. It visits every editorial route in `pages.json` and commerce route, checks real HTTP 404s, unique document titles and horizontal overflow at 390/768/1280px for each route, non-empty descriptions for published/indexable routes (except the intentionally noindex reference page), browser console errors and first-party 5xx responses, sitemap/robots/local noindex, image alternatives, keyboard focus and reduced-motion styles.
- Manual browser spot check — homepage, seeded shop/cart/checkout/receipt, B2B success and admin first-user screen rendered. No real customer details or actual WhatsApp sends. The Playwright suite submits first-user setup only on its isolated test database.
- `ALLOW_LOCAL_SQLITE=true npm run build` — passed using Next.js 16's Webpack backend. The latest route table confirms the shared public route group is dynamic, as required for immediate CMS global updates; internal static page generation completed without errors.
- Local Chromium lab sample (Next development server, 1280×800, HeadlessChrome 159): latest sample LCP 68 ms, CLS 0.000, DCL 40.8 ms, load 112.2 ms; previous samples recorded LCP 72/80/72/72 ms. None observed an event at/above the 16 ms threshold. These are local synthetic samples, not Lighthouse, INP or production/field data. `tests/e2e/performance.spec.ts` attaches the JSON sample to its Playwright result.

## Build backend note

Next.js 16 defaults to Turbopack. With this project and Payload's `withPayload` configuration, two default Turbopack production-build attempts remained silent during optimized compilation for more than a minute. The documented `next build --webpack` option compiled and completed. The package build script now selects Webpack to make the verified CI/local build path deterministic. Development server and Playwright continue to use their normal configured bundler.

## Still unverified or blocked

- GitHub bootstrap, feature push and draft PR #1 are complete. CI on head `b2dbdd0` completes setup, lint, typecheck, unit tests and isolated DB integration, but fails when the server-rendered public page omits the updated navigation while the public global API returns it. A fresh local server still passes 7/7. The helper no longer memoizes settings; the root cause remains unresolved. Diagnostics are being added for the next CI run. No merge has occurred.
- Production OG/canonical metadata and populated sitemap remain unverified because staging is intentionally non-indexable and there is no approved HTTPS host/content. The test suite verifies local noindex behavior instead.
- PostgreSQL migrations now exist for initial schema, user roles, lead idempotency, Articles and SiteSettings, but no PostgreSQL/Supabase staging service or credentials are available; SQLite results do not verify PostgreSQL migration execution/runtime or durable media.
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

The browser suite binds its isolated test server to `127.0.0.1:3000` (the repository sandbox does not permit wildcard host binding) and creates its dedicated SQLite database in the OS temp directory. It exercises the real Payload admin UI for first-user creation/login, product CRUD, taxonomy and relationships, order status/history/fees/notes, lead management and media upload. The responsive homepage test saves `test-results/home-desktop.png` and `test-results/home-mobile.png`; those generated artifacts are ignored by Git. It checks hero text color against the dark image overlay, keyboard focus, image alternatives, reduced-motion styles and horizontal overflow at 390, 768 and 1280 pixels. On 2026-12-14 the full suite passed 8/8 under Node 22.23.5, including admin SiteSettings persistence/rendering, the negative/positive admin order reference filter, horizontal overflow checks for every public route at 390/768/1280px, browser console/first-party 5xx checks and the lab metric capture. The production build passed with public routes dynamically rendered to support immediate settings updates; lint passed with 16 warnings, typecheck passed, unit tests passed 5/5 and isolated integration passed including duplicate lead retry and global access controls. The development server logged React destination-stream write errors during interrupted route transitions; Playwright browser console, first-party request, and route assertions passed, but the server-side cancellation noise remains a known limitation. A Payload warning notes that no email adapter is configured (emails go to console in this local environment).
