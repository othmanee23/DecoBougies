# QA and verification record

Updated: 2026-12-27

## Public Cloudflare browsing — 2026-12-27

- Owner requested removal of website-wide sign-in. Gateway now allows public pages/catalogue reads; admin/CMS and other writes remain protected while first-user setup is unclaimed. Order/enquiry paths explicitly return 503 at the edge.
- `npm test`: 24/24; lint: zero errors/16 existing warnings; typecheck and gateway/container build passed. Existing application image is unchanged. Dry run and deployment passed; Initial public Worker version `ca217c0f-9601-42fc-b72d-f5173e45e203`; final version `8e7c4b7c-d817-471c-ba75-7c261004de23` also permits public media GET/HEAD and retains the same submission/admin protections. Gateway regression includes public media reads.
- Fresh Playwright browser with no credentials: homepage, professionals and shop return 200 with no WWW-Authenticate header and no JavaScript errors. Read-only catalogue returns 200; admin and first-register API return 401; order/enquiry endpoints return 503. No production writes or fixtures.
- Automatic approval initially rejected public submission routing; the deployed safer revision explicitly blocks those paths before reaching the container. No resource, subscription, schema or runtime-secret changes.

## Cloudflare deployment verification — 2026-12-27

- Gateway regression tests cover authentication before container access, host/config rejection, robots without a container wake, forwarding/cookie preservation, private headers and safe failures without write retries. `npm test`: 23/23 passed.
- `npm run typecheck` passed; `npm run lint`: zero errors, 16 existing warnings.
- `deployment/cloudflare`: pinned `npm ci` and `npm run build` passed. Linux amd64 image `sha256:9b32d1bc8532443572e25133fdb0fa4b932a8e9dd6b27730c3f4a8e960dc4b62` built the standalone production app successfully.
- `npm run test:container` passed against isolated local PostgreSQL: homepage/shop/admin/catalogue, private-order denial, 404/noindex, restart consistency, unprivileged runtime and no environment/database files in the image. Fictional storage credentials; no production writes.
- `cf deploy --prebuilt --dry-run --secrets-file ...` passed, declaring only APP, RUNTIME_CONFIG and PREVIEW_PASSWORD. Deployment succeeded (Worker version `353aea5b-73a3-433c-951a-c44fcd7f1fe8`). Anonymous `/` returns 401; robots disallows all; authenticated catalogue/home/admin return 200 with private/no-store/noindex headers. One basic instance verified. Desktop browser homepage/professional/admin rendering has no JavaScript errors; admin is at first-user creation. No production data was written. Mobile browser width is 390/390px with no overflow or JavaScript errors. All homepage images load after activating lazy loading; the initial below-fold count was an unloaded lazy image, not a failed asset. Private `/api/orders` returns 403, a missing page returns 404 and sitemap remains noindex. Control-plane inspection confirmed the singleton stopped at 17:23:05Z after inactivity. A fresh authenticated catalogue request woke it successfully (HTTP 200 in 5.94s), with unchanged empty catalogue. Hosted writes remain unverified: first owner admin account/content are required. CI/merge results are recorded in PR #18.

## Local preparation under the no-extra-charge limit — 2026-12-27

- Supported Node 22.23.5: `npm test` passed 19/19; `CI=true npm run test:e2e` passed 27/27 in 2.3 minutes using the disposable local SQLite database and fictional data. Actual admin, B2C/B2B persistence, recovery, navigation and responsive checks passed.
- Inspected the generated 320px checkout screenshot. Existing development-server destination-stream cancellation messages occurred during route transitions; browser assertions passed. This does not verify a hosted runtime.
- Started the separate local review database on loopback `http://127.0.0.1:3017`; homepage and `/admin` returned HTTP 200. No cloud resources, production database writes, live credentials in tests or public deployment.
- Documentation-only change records the owner's explicit no-additional-charges limit and closes PR #16 in the task ledger. Existing Docker smoke evidence remains dated 2026-12-19; it was not rerun in this pass.

## Commerce and form usability — 2026-12-19

- Reproduced invisible add-to-cart feedback, an uncleareable quantity input, mobile checkout summary below submission, and offscreen quote-step headings in the running local demo at 432px.
- `CI=true npm run test:e2e -- --grep 'shopping feedback|quote wizard'`: 2/2 passed in 9.8s after correcting a wizard syntax error and making the layout check wait for completed checkout navigation. Browser assertions cover nearby feedback, clearing/retyping, upper limits, increment/decrement, invalid draft non-persistence, product-detail quantities and responsive checkout layout at 390/768/1280px.
- `CI=true npm run test:e2e`: 11/11 passed in 1.3m, including real B2C/B2B persistence, admin workflows and all-route checks. Additional missing-project/unchecked-consent assertions then passed with `CI=true npm run test:e2e -- --grep 'quote wizard'` (1/1, 8.1s). The wizard sends zero premature requests, rejects missing fields/consent, and creates one final lead with HTTP 201 and a receipt reference.
- `npm test`: 16/16. `npm run typecheck`: passed. `npm run lint`: zero errors, 16 existing warnings. `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build`: passed; 31 static paths generated. `git diff --check`: passed.
- Inspected the live mobile cart/checkout and the generated desktop checkout and mobile quote-step screenshots. `UI-UX-REVIEW.md` lists the reproducible screenshot paths; focused subsequent runs may replace these ignored test artifacts. All tests use fictional data and isolated SQLite. No production data, migrations or hosting resources changed.

## UI navigation correction — 2026-12-19

- Reproduced a real closed-after-click mobile menu at `127.0.0.1:3017`: development effect replay executed two page scripts. Deferring insertion prevents the cancelled effect from attaching handlers.
- `CI=true npm run test:e2e -- --grep 'every editorial mobile'`: 1/1 passed in 29.6s. All 28 templates (including 404) expose working mobile menus and matching CMS/desktop links; Escape closes and restores focus. Homepage scene selection and a single consent field also pass.
- `CI=true npm run test:e2e`: 9/9 passed in 1.3m, including actual B2C/B2B persistence, admin CRUD, CMS navigation editing, all-route width checks and the new menu test. Existing development destination-stream cancellation messages occurred during interrupted transitions; no browser assertion failed. Local synthetic LCP sample 100ms / CLS 0, not production field data.
- `npm test`: 16/16. `npm run typecheck`: passed. `npm run lint`: 0 errors, 16 existing warnings. `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build`: passed (31 generated static paths; public routes dynamic). `git diff --check`: passed.
- Inspected `test-results/menu-mobile.png`, `home-desktop.png`, and the live mobile homepage/shop. Tests and visual review use isolated/local SQLite data. Older demo pages had missing controls already persisted; originals remain preserved, and only a separate ignored review copy received current page fixtures. No production changes or hosted preview deployment.
- Visual acceptance is still open; this evidence covers the navigation correction, not every page's final design.

## Final production storage migration — 2026-12-17

- Owner explicitly approved migration `20261216_131003_add_media_storage`. Implementation PR #4 merged as `ceca6fa`; both CI jobs passed in run `49805165121`.
- `SUPABASE_TELEMETRY_DISABLED=1 SUPABASE_NO_UPDATE_NOTIFIER=1 node_modules/.bin/supabase backups list --remote=xbwizazeuphdubjmqoar` confirmed a completed physical backup at `2026-12-17T05:37:48.756Z`. PITR is disabled; no restore was performed.
- Executed Node 22.23.5 with `--env-file=.env.supabase.local --import tsx --input-type=module` and the Supabase CA. The inline runner asserted the exact production session-pooler endpoint, used `sslmode=verify-full`, checked the first eight names and absent storage columns, locked migration history, and invoked the registered ninth `up` through Drizzle in one transaction. Recorded batch 2; no other migrations ran.
- A fresh read-only connection verified all nine names match the repository registry. Both new columns are nullable varchar; `prefix` defaults to an empty string. Media row count remained zero. All 24 public tables retain RLS; neither `anon` nor `authenticated` has the checked table or sequence privileges. The `deco-media` bucket remains private.
- No test fixtures, uploads, resets or app initialization ran against production. Hosted media upload/download behavior still requires the approved application deployment. The migration is additive; its reviewed down function removes the two columns, so any future rollback must preserve object metadata first.

## PostgreSQL verification on 2026-12-15

- Ran `npm run payload -- migrate` against two disposable PostgreSQL 17 databases. All eight migrations passed.
- Simulated Supabase API roles and default grants. `scripts/check-postgres-security.sql` passed after migration.
- Ran `npm run test:integration` against the isolated `deco_test` database with fictional records. Order, lead, role and publication checks passed.
- Typecheck, 11 unit tests, Playwright 8/8 and the Webpack production build passed. Lint reported the 16 existing warnings and no errors after removing an unused migration argument.
- 2026-12-16 — Ran `node --env-file=.env.supabase.local scripts/inspect-supabase.mjs` with the Supabase CA. PostgreSQL 17.12 returned zero public tables. A separate verify-full read-only catalog check found zero public relations and types, schema creation permission and both API roles. CLI backup listing showed two completed physical backups with point-in-time recovery disabled. Restore, storage and hosted application runtime remain unverified.

## Production migration and local preview on 2026-12-16

- After approval, rechecked the empty schema and completed backups. Ran the eight registered Payload `up` functions via Drizzle on one PostgreSQL client in one transaction, recording each name in `payload_migrations` as batch 1. Verified the names in order and the access checks before commit and again in a fresh read-only session with TLS hostname verification. All 24 public tables had RLS enabled. Neither anon nor authenticated had the checked table or sequence privileges. No demo data was imported.
- Local Chromium returned HTTP 200 for /, /boutique (four demo products) and /admin on 127.0.0.1 port 3017. The preview uses a separate copy of the SQLite demo with section_name populated from block_name or a fallback label. The original demo requires a schema update before reuse.

## Environment

- macOS workspace; Next.js 16.5.1, Payload 3.95.0, SQLite isolated databases, Playwright Chromium 159.0.8154.6.
- Payload requires Node `^22.23.5 || ^24.22.3 || >=26.13.1`. System Node 22.12.0 does not satisfy this; verified commands were run with cached Node 22.23.5 from `~/.npm/_npx/.../node_modules/node/bin` and did not change system Node.
- `npm ci` completed from the checked-in lockfile. It reports nine current npm audit findings after a compatible DOMPurify override: six moderate, three high, zero critical. The suggested Payload downgrade is major/breaking and was not applied; see `TASKS.md`.
- CI runs from `.github/workflows/quality.yml` on pushes to `main` and on pull requests targeting `main`. Draft PR #1 head `d638bbe` passed both GitHub Actions runs, including Linux Playwright (8/8) and the production build. The new Payload `afterChange` hook refreshes the process-shared SiteSettings snapshot; multi-instance invalidation still needs staging validation. Playwright traces upload when the browser job fails.

## Passed checks

- Clean install: `npm ci` under a Node release supported by the package `engines` field.
- Local setup: `npm run setup:local` reported an existing `.env` and made no changes. `npm run seed:local` kept all four fictional demo products unchanged, confirming idempotence.
- `npm run lint` — passed, zero errors and 16 warnings (legacy page-script expressions and existing CSS/image patterns). Warnings are listed, not suppressed.
- `npm run typecheck` — passed after the article-query and settings snapshot fixes.
- `npm test` — latest security slice passed 11/11 tests, including sanitized CMS content, production DB/secret/HTTPS validation and production email failure without token leakage. Earlier milestone counts are historical.
- Isolated SQLite integration — passed. It covered trusted server-side pricing, order persistence, duplicate order and lead request idempotency, admin/catalogue/commerce role boundaries, active taxonomy relationships, private order/lead access, status/history updates, commerce-role reference/status/date range queries, origin/consent rejection, and a distinct B2B lead. It removes and recreates only its guarded `integration-test` database before each run. Command:
  ```bash
  DATABASE_URL=file:./integration-test.db DB_DRIVER=sqlite \
    PAYLOAD_SECRET=<ephemeral-test-secret> SITE_URL=http://localhost:3000 \
    ENABLE_ORDERS=true ENABLE_LEADS=true NODE_ENV=development \
    npm run test:integration
  ```
- `npm run test:e2e` — passed, 8/8 tests under `CI=true` with a fresh server and isolated local app. It creates the first admin account through Payload's setup form, verifies password login in a fresh browser context, creates/edits/deletes a product, creates active categories/collections, assigns them to products and verifies shop filters, uploads media with alt text, manages a draft and published journal article with public metadata, filters orders by a deliberately nonexistent then actual reference through Payload’s filter builder, edits SiteSettings in Payload admin and verifies public-global API data plus server-rendered legacy/shop navigation and footer; updates order status/fees/notes/history and a B2B lead, and covers cart add/update/remove/reload/empty/stale-item rejection, checkout validation and persisted confirmation. Setup creates and closes a Payload process before the web app starts; the app then reads those products from the same SQLite file. It visits every editorial route in `pages.json` and commerce route, checks real HTTP 404s, unique document titles and horizontal overflow at 390/768/1280px for each route, non-empty descriptions for published/indexable routes (except the intentionally noindex reference page), browser console errors and first-party 5xx responses, sitemap/robots/local noindex, image alternatives, keyboard focus and reduced-motion styles.
- Manual browser spot check — homepage, seeded shop/cart/checkout/receipt, B2B success and admin first-user screen rendered. No real customer details or actual WhatsApp sends. The Playwright suite submits first-user setup only on its isolated test database.
- `ALLOW_LOCAL_SQLITE=true npm run build` — passed using Next.js 16's Webpack backend. The latest route table confirms the shared public route group is dynamic, as required for immediate CMS global updates; internal static page generation completed without errors.
- Local Chromium lab sample (Next development server, 1280×800, HeadlessChrome 159): latest sample LCP 68 ms, CLS 0.000, DCL 40.8 ms, load 112.2 ms; previous samples recorded LCP 72/80/72/72 ms. None observed an event at/above the 16 ms threshold. These are local synthetic samples, not Lighthouse, INP or production/field data. `tests/e2e/performance.spec.ts` attaches the JSON sample to its Playwright result.

## Build backend note

Next.js 16 defaults to Turbopack. With this project and Payload's `withPayload` configuration, two default Turbopack production-build attempts remained silent during optimized compilation for more than a minute. The documented `next build --webpack` option compiled and completed. The package build script now selects Webpack to make the verified CI/local build path deterministic. Development server and Playwright continue to use their normal configured bundler.

## Still unverified or blocked

- GitHub bootstrap, feature push and draft PR #1 are complete. Both CI runs on head `d638bbe` passed install/setup, lint, typecheck, unit tests, SQLite integration, Playwright 8/8 and production build. No merge has occurred. PostgreSQL/Supabase staging, multi-instance cache invalidation, durable media, public-domain metadata, and approved business/legal content remain unverified or externally blocked.
- Production OG/canonical metadata and populated sitemap remain unverified because staging is intentionally non-indexable and there is no approved HTTPS host/content. The test suite verifies local noindex behavior instead.
- PostgreSQL migrations now exist for initial schema, user roles, lead idempotency, Articles and SiteSettings, but no PostgreSQL/Supabase staging service or credentials are available; SQLite results do not verify PostgreSQL migration execution/runtime or durable media.
- A PostgreSQL migration for `legacy-pages` and its editable V4 blocks is included, but Payload's migration generator cannot run against the configured SQLite `.env` while historical migration snapshots describe PostgreSQL; migration execution remains unverified until isolated Postgres staging is available. `npm run import:pages` is create-only and loads approved source HTML after schema migration.
- Latest source verification on 2026-12-14, after security hardening: `npm run typecheck` passed; `npm run lint` passed with 0 errors and 16 existing warnings; `npm test` passed 11/11; isolated SQLite `npm run test:integration` passed with a disposable `integration-test.db`; `CI=true npm run test:e2e` passed 8/8, including B2C/B2B flows, admin and route checks; `ALLOW_LOCAL_SQLITE=true npm run build` passed and generated 31 static paths. Playwright's latest local lab sample was LCP 88 ms and CLS 0.000 (synthetic localhost only). Browser execution emitted known React destination-stream cancellation errors on interrupted transitions; assertions passed. The SQLite integration emits Payload's development warning that its default email adapter writes to console; production uses the new rejecting adapter until an email provider is configured. PostgreSQL migration execution, multi-process cache invalidation, real email delivery and production providers remain unverified.
- CI follow-up: run `49302395921` passed install, setup/seed, lint, typecheck, unit and integration steps, then failed only because the all-public-routes sweep took 33.6 seconds against Playwright's 30-second default on Linux. The test now has a 90-second timeout for cold route compilation. Full local rerun passed 8/8 in 55.1 seconds. Follow-up run `49303813559` on `533db50` passed every step: Playwright 8/8 in 2.6 minutes and production build passed. CI's localhost lab sample was LCP 536 ms, CLS 0.000 on Linux HeadlessChrome 159; this is lab-only data and not comparable to real-user metrics.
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

The browser suite binds its isolated test server to `127.0.0.1:3107` with its own `.next-e2e` directory (the repository sandbox does not permit wildcard host binding) and creates its dedicated SQLite database in the OS temp directory. It exercises the real Payload admin UI for first-user setup/login, product CRUD, taxonomy and relationships, order status/history/fees/notes, lead management and media upload. The responsive homepage test saves `test-results/home-desktop.png` and `test-results/home-mobile.png`; those generated artifacts are ignored by Git. It checks hero contrast, keyboard focus, image alternatives, reduced-motion styles and horizontal overflow at 390, 768 and 1280 pixels. On 2026-12-14 the full suite passed 8/8 under Node 22.23.5, including admin SiteSettings persistence/rendering, route widths, browser console/first-party 5xx checks and lab metrics. Latest local synthetic sample: LCP 88 ms, CLS 0.000; this is not field data. Typecheck, 11 unit tests, lint (16 existing warnings), isolated SQLite integration and production build passed after security changes. The development server logged React destination-stream write errors during interrupted route transitions; browser assertions passed. Local Payload's default email adapter logs reset emails to console; production uses the new rejecting adapter until a real email service is configured.

- 2026-12-15: CI exposed an implicit Payload filter selection. The browser test now selects Reference explicitly and waits for both query values. Full local browser suite passed 8/8 before the additional URL assertions, and the focused checkout/admin test passed with those assertions. The test server uses an independent build directory, port and temporary database.

## Media storage verification on 2026-12-16

- Generated the adapter migration against PostgreSQL snapshots and applied all nine migrations to isolated PostgreSQL 17 on 127.0.0.1 port 55439, database deco_test.
- Ran `npm run test:storage` with MEDIA_STORAGE=s3 and a local S3rver on port 59000, bucket deco-media-test. Actual Payload upload, original/card/large objects, denied unauthenticated creation, download, restart persistence and deletion passed. The script rejects remote database/storage endpoints.
- Typecheck, 11 unit tests, 8 browser tests and production build passed. Lint passed with 16 existing warnings. Generated .next-e2e files are now excluded alongside .next.
- Supabase S3 credentials successfully listed deco-media. The bucket is private and restricted to the four supported image MIME types. Production object upload/deletion has not been tested. Tests used isolated local services.

To repeat the storage test, start isolated PostgreSQL with database deco_test and S3rver with a temporary data directory. Apply migrations using the local PostgreSQL configuration, then set MEDIA_STORAGE=s3, S3_ENDPOINT=http://127.0.0.1:59000, S3_REGION=eu-west-1, S3_BUCKET=deco-media-test and S3_ACCESS_KEY_ID/S3_SECRET_ACCESS_KEY=S3RVER. Run `NODE_ENV=test npm run test:storage` with the local DATABASE_URL and a test-only PAYLOAD_SECRET. These test credentials must never be used for production.

## Cloudflare container preparation — 2026-12-19

- `docker build --platform linux/amd64 -t deco-bougies:preview .` passed with Node 22.23.5, Next standalone output and two page-generation workers. The first emulated attempt with 13 workers stalled and was interrupted; unrelated containers were not stopped.
- `npm run test:container` passed against disposable local PostgreSQL `deco_test` on host port 55439, with all nine migrations already present. It verified `/`, `/boutique`, `/admin`, `/robots.txt`, actual database catalogue reads, rejected anonymous order reads, HTTP 404, noindex, unchanged catalogue across restart, non-root execution and absence of `.env*`/database files in the runtime image. Its own temporary container was removed afterward. Fictional S3 credentials were used; uploads are not claimed as verified by this smoke test.
- `npm test`: 16/16, including five subprocess startup rejection tests. `npm run typecheck` passed. `npm run lint`: zero errors, 16 existing warnings. `git diff --check` passed.
- Hosted Cloudflare compatibility, protected preview access and staging storage remain unverified. `cf auth whoami` is authenticated but `cf containers applications list` returns 403/code 10000. No Cloudflare deployment, paid provisioning, DNS changes, credential expansion or production database tests occurred.

- Cloudflare credential follow-up: owner-approved dedicated token verified active and returned HTTP 200/success for the Containers application list (zero). Local secret file mode 600 and Git ignore verified. Shared OAuth untouched. Owner selected $0/preparation only; no preview provisioned.

## UI discovery and recovery — 2026-12-19

- `npm test`: 17/17 passed, including preservation of explicit CMS discovery destinations.
- `npm run lint`: zero errors, 16 pre-existing warnings. `npm run typecheck` passed before browser verification.
- `CI=true npm run test:e2e`: final full rerun passed 14/14 in 1.4 minutes. First run: 12/14 passed; two ambiguous test selectors matched Next's route announcer and multiple stored lead references. Scoped the error selector and select the exact reference created by the B2B scenario; no application checks were removed.
- Recovery tests use an isolated SQLite database. Catalogue failure retries preserve the cart; actual order/lead persistence followed by a deliberately lost response verifies retry returns HTTP 200 and the original reference. Contact also handles an HTML 503 without losing field values. No production services or real customers were used.
- Keyboard tests verify skip-to-content on editorial/shop/cart pages, current-page navigation, homepage destination links, 320px width, single-column product cards and custom-project wizard focus. Quote confirmation survives refresh.
- Separate local route capture inspected status/overflow/visible image loading for 28 editorial routes at 390/768/1280px; all expected statuses, zero overflow and zero broken visible images. Screenshots and JSON inventory are ignored under `.ui-review-artifacts/`. Representative screenshots were visually inspected; full design acceptance is still open in UI-UX-REVIEW.md.

- Production verification: `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build` passed (31 static paths plus dynamic routes), including TypeScript. Known development stream-cancellation log appeared during interrupted browser transitions; all browser assertions passed.

## Editorial controls and readability — 2026-12-19

- Reproduced catalogue reader reset and final-tab JavaScript error at 390px in the local app. Root cause: third-pass presentation wrapper collided with the legacy `[data-page]` selector. New tests exercise actual next/previous/direct selection, selected-image identity, zoom, horizontal active-tab visibility and Escape/focus restoration at 390/1280px.
- Added mobile reading zoom with keyboard panning and a whole-page toggle; inspected the actual screenshot, not only the DOM assertions.
- `CI=true npm run test:e2e -- tests/e2e/editorial-controls.spec.ts`: final focused run passed 2/2 in 12.3s. The all-route field check measures rendered placeholder contrast (including opacity), minimum 16px font/44px control height, and horizontal page width at 390px. Dark date field retains entered value and uses the dark native theme. This is scoped form testing, not a whole-site WCAG conformance claim.
- Initial test startup needed the JSON import attribute. The first contrast check found 4.35:1 on olive; the next found 3.91:1 where contact-page CSS overrode the hint color. Both were corrected without lowering the 4.5:1 assertion. The preceding full run passed the other 15 scenarios. Final full `CI=true npm run test:e2e` passed 16/16 in 1.6 minutes. `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build` passed, including TypeScript and 31 static paths.
- `npm test`: 17/17 passed. Typecheck passed; lint passed with 16 existing warnings and zero errors. Generated screenshots listed in UI-UX-REVIEW.md are ignored; production services and customer data were not used.

## Professional selection continuity — 2026-12-20

- `CI=true npm run test:e2e -- tests/e2e/z-professional-selection.spec.ts`: 2/2 passed in 13.5s after correcting focus timing. The test creates an actual lead, signs into the isolated administrator and reads the saved details: selected container reference and quantity 24 present, removed textured reference absent. Reload restores choices/preferences but not contact name; successful persistence clears the draft.
- Single-reference page verifies reload and empty-drawer focus. Actual mobile drawer screenshot inspected at `test-results/professional-selection-mobile.png`.
- Existing quote wizard test now removes a reference with invalid zero quantity, selects a different reference with quantity 18, and checks successful request details omit the removed quantity.
- Typecheck passed; unit tests 17/17; lint passed with zero errors and 16 existing warnings. Full regression/build results recorded below after completion. All data fictional and services local/isolated.

- First full run passed 17/18; the new test tried to read a response body after the real receipt redirect had discarded it. The assertion now reads the visible confirmation reference, then verifies that exact lead via the authenticated API. Application assertions remain intact; final full rerun passed 18/18 in 1.7 minutes.

- Production build passed with `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build` (31 static paths, dynamic public/admin/API routes). Known development stream-cancellation messages appeared during interrupted browser transitions; all browser assertions passed.

## Shared professional selection — 2026-12-20

Node 22.23.5. `CI=true npm run test:e2e`: **20/20 passed** on the final shared-project revision against fresh isolated SQLite. Covers cross-page canonical aliases, family/reference distinction, collection interests, quantities, reload/removal, real quote persistence after a simulated 503, authenticated stored-lead inspection, success-only clearing, and custom-brief independence at 320/768/1280px. Existing B2C, admin, route, reader, contrast and recovery checks also pass. `npm test`: **19/19**. `npm run lint`: **0 errors / 16 existing warnings**. `npm run typecheck`: passed. `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build`: passed, including TypeScript and all 31 static paths.

Manually inspected shared drawer screenshots at 320, 390 and 1280px; local ignored evidence in `test-results/shared-project-*.png`. Additional local all-route audit found no missing hash destinations, unnamed visible buttons or clipped text; it identified undersized reference/reset/header controls for the next UX pass. Development server emitted React destination-stream errors during rapid admin route transitions, as in earlier runs; the actual flows completed and browser error assertions passed. These are local laboratory results, not deployed performance or final visual acceptance. No production services or real customer records were used.

CI follow-up: PR #12 run `50691389971` passed PostgreSQL and 19/20 browser tests; its slower browser exposed a first-click race before the shared module initialized. Selection controls now render disabled and are enabled only after shared persistence/listeners are ready. An explicit delayed-module regression verifies the first click persists across navigation. Focused shared-project tests pass **3/3**, unit **19/19**, typecheck, targeted lint and production build pass. Await the new full CI run; the failed run was not merged.

## Mobile controls and hero readability — 2026-12-20

Focused mobile/readability checks passed 2/2; shared-project checks including delayed initialization passed 3/3. Actual browser measurements cover visible buttons on all 28 editorial routes, utility navigation at 320/390/768/1280px, filtering/reset/detail-dialog behavior, unchanged header height while shared persistence loads, and six professional sector hero images at 390/768/1024/1280px. Contrast is sampled behind transparent text within its content box, excluding fractional screenshot edges outside the element/background. Thresholds remain 4.5:1 for ordinary text and 3:1 for large headings. Final local minima: **4.98:1 ordinary text, 5.64:1 headings**. JSON measurements are attached to the Playwright test result.

Inspected generated mobile product/spa and desktop spa/reseller screenshots, including 320px and 1024px layouts. Local evidence: `test-results/utility-header-*.png`, `hero-spas-*.png`, `hero-revendeurs-*.png`. No source photography or business facts changed. `npm test` 19/19, typecheck passed, lint 0 errors/16 existing warnings. `CI=true npm run test:e2e`: **23/23 passed** in 2.1 minutes. `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build`: passed, including TypeScript and 31 static paths. PR CI/integration remains required.

Final readability follow-up: the original clay color measured 4.26:1 on ivory for small active labels. Deepened only small selected/hover labels and timeline dates; large display type retains its original accent. Extended the all-route browser check to measure small accent text against its rendered solid background. Separate local interaction review also passed all three tabs, ArrowDown focus and selected-space/quantity/note handoff on all six sector pages, with zero browser errors and no submissions. Evidence: `.ui-review-artifacts/sector-interactions.json` (ignored).

After the accent correction, focused readability checks passed 2/2, typecheck and targeted lint passed. Full CI is required on the updated PR head.

## Editorial layout polish — 2026-12-20

- Supported Node 22.23.5; isolated SQLite only. `npm run test`: 19/19; `npm run typecheck`: passed; `npm run lint`: no errors, 16 pre-existing warnings.
- `CI=true npm run test:e2e`: 24/24 passed (2.2m) for the professional/collection changes, including real fictional orders/leads, all-route sweeps, selection persistence and image contrast.
- After the final contact changes, `CI=true npm run test:e2e -- tests/e2e/editorial-layout.spec.ts`: 2/2 passed (8.9s). Full final suite (25 tests) is required in PR CI.
- Inspected real 390/768/1280px screenshots for professional/collection/contact layouts; professional responsive navigation also tested at 320 and 1024px. No horizontal overflow in tested layouts. Contact shortcut exposes the first field; keyboard activation of sector cards navigates correctly.
- Next development streaming cancellation messages appeared during the route-heavy run; all assertions passed, and a fresh Professionnels visit emitted no page errors or console warnings. No production services or customer data used.
- Production build passed: `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build` (31 static paths generated).

## Retail layout polish — 2026-12-21

Node 22.23.5. `CI=true npm run test:e2e`: **26/26 passed** (2.2m) against fresh isolated SQLite, including real fictional order/lead persistence, recovery, quantity controls and the new four-width retail layout/keyboard test. `npm test`: **19/19**. `npm run typecheck`: passed. `npm run lint`: zero errors, 16 existing warnings. Full-page before/after screenshots were inspected for shop, product, cart and checkout at 320/390/768/1280px; no horizontal overflow. Existing development stream-cancellation messages appeared during rapid admin transitions; browser/application assertions passed. No production data or infrastructure used. CI and merge evidence will be recorded in the PR.

Production build passed with `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build`, including TypeScript and 31 generated static paths.

## Final visual inventory and receipt presentation — 2026-12-21

- Actual full-page capture/audit: homepage, six sectors, catalogue, custom creation and retail/quotation receipt routes at 320/768/1280px (33 combinations). No horizontal overflow or missing visible image found. Inspected representative top/middle/bottom desktop and mobile sections plus tablet overviews. See UI-UX-REVIEW.md for candidate findings and limits.
- Fixed direct `/merci` visit rendering a success heading/checkmark without an enquiry. New browser test verifies neutral state at three widths, invalid receipt value and JavaScript-disabled rendering. Existing real B2B test now checks the confirmed heading/checkmark and still verifies the actual lead in admin.
- `CI=true npm run test:e2e`: **27/27 passed**, 2.3m, fresh isolated SQLite. Unit tests **19/19**, typecheck passed, lint zero errors/16 existing warnings. Development stream-cancellation messages during rapid admin navigation remain as previously recorded; assertions pass. No real customer or production records used.
- Final receipt screenshot captured with reduced motion after actual persistence; focused rerun `CI=true npm run test:e2e -- --grep "B2C multi-product|B2B quote form|quotation receipt stays"`: **3/3 passed** (29.1s).
- Production build passed with `E2E_NEXT_DIST=true DB_DRIVER=sqlite DATABASE_URL=file:./deco-ui-review.db ALLOW_LOCAL_SQLITE=true SITE_INDEXABLE=false npm run build` (31 static paths, TypeScript included).
