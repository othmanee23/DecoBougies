# Déco Bougies — execution checklist

Updated: 2026-12-09

## Repository and execution state

- Local source imported from `Deco_Bougies_Projet_Complet_V1_avec_AGENTS.zip` at the repository root.
- Intended GitHub origin: **BLOCKED** — this checkout has no `origin`; the only repository exposed by the authenticated GitHub connector is `0Omaaar/DSIProject`, which is not identified as Déco Bougies and has a `main` branch. Do not push or create a remote until the owner identifies the intended repo.
- Local Git baseline/feature branch: **BLOCKED** — the workspace `.git` directory is read-only under current filesystem permissions; branch rename from `master` to `main` failed.
- Runtime: current Node is 22.12.0; package requires >=22.13.0 and Payload 3.95 package engine warnings require Node ^22.23.5 (or supported later line). Validate using a supported runtime before claiming a clean install/build.
- Current next action: finish source and app baseline; resolve local Git metadata permission and intended origin before pushing/PR/merge.

## Gap analysis and prioritized acceptance criteria

### P0 — Repository baseline and repeatable local setup
- [x] Inspect supplied AGENTS.md, source archive, README, architecture, test notes, scripts, routes, API handlers, CMS schema, assets, unit and integration tests.
- [ ] Confirm connected Déco Bougies repository identity, emptiness, access, default branch, and deployment-on-merge behavior; import and push baseline to `main` only after confirmation.
- [x] Import project files at repository root; archive has placeholder `.env.example`, lockfile, documentation, code, tests, and reference WebP assets. Archive excludes generated DB/secrets.
- [ ] `npm ci`, `setup:local`, seed and blank-data setup with supported Node; verify safe behavior and restart persistence.
- [ ] Record baseline commands and results in TESTS.md; resolve all type, lint, test and production build failures without weakening checks.

### P1 — Core application verification and regression coverage
- [ ] Run local app against isolated SQLite and inspect real browser output at mobile/tablet/desktop, reduced motion, console/network, keyboard, focus, labels, and contrast.
- [ ] Exercise all public routes and real 404 status, images, links, metadata, canonicals, robots and selective sitemap.
- [ ] E2E: admin bootstrap/login; product CRUD/media/availability; multi-product cart add/update/remove/reload/empty/invalid; checkout validation/server price/persistence/idempotency/failure/confirmation; admin order visibility, privacy, transitions/history, immutable prices, fees/notes and manual WhatsApp link; B2B lead submission and admin management.
- [ ] Add repeatable Playwright (or equivalent) browser coverage and CI quality gates for install, lint, typecheck, tests, build and browser flows.
- [ ] Verify persistence across restart and record screenshots/evidence without using real customer data or contacting real numbers.

### P2 — Security, data integrity, and CMS completeness
- [ ] Review auth/access controls, validation, privacy, sanitization, rate limits, duplicate submissions, secrets, errors, and DB safety; test only isolated fictional data.
- [ ] Audit order/lead APIs and CMS fields/hooks against acceptance criteria; cover transition boundaries, historical data immutability, and races/duplicate IDs.
- [ ] Confirm admin workflows for products, media, orders and leads; improve usability/search/status filtering where gaps are observed.
- [ ] Add CMS models/globals for categories, collections, editorial pages/articles, navigation, site settings and SEO; keep unfinished editorial content unpublished and avoid invented business facts.
- [ ] Replace the process-local limiter with deployment-appropriate shared rate limiting only when its runtime/provider is available; document local protection limits.

### P3 — SEO, accessibility, performance, and brand quality
- [ ] Audit each route’s unique metadata/H1/semantic structure, canonical/OG, alt text, internal links, schema applicability and noindex behavior.
- [ ] Verify crawl exclusion of checkout/receipt/admin/internal/empty pages and non-indexing for local/staging; no production indexing before verified domain/content and owner authorization.
- [ ] Inspect actual responsive design and approved V4 identity; fix broken assets, visual inconsistencies, layout shifts, reduced-motion issues, focus and contrast defects.
- [ ] Measure representative lab performance (Lighthouse) and report environment/results; target LCP <=2.5s, INP <=200ms, CLS <=0.1 and Lighthouse 90+ where achievable; do not represent targets as measurements.

### P4 — PostgreSQL, media, deployment, and operations
- [ ] Verify current official Payload/Supabase/Cloudflare compatibility and document a supported Node/Postgres architecture and environment separation.
- [ ] Generate/review migrations and verify persistence, media and behavior on an isolated PostgreSQL/Supabase staging environment if credentials/project are authorized and available. SQLite is not evidence of PostgreSQL readiness.
- [ ] Choose and validate durable media storage; local filesystem is current implementation. Do not provision paid services or change live infrastructure without authorization.
- [ ] Document secrets, migration/rollback, backups/restore, health checks, logs, cache/privacy, deployment and staging indexing controls; identify a compatible host and confirmed domain before deployment.
- [ ] Confirm merge does not trigger an unapproved production deploy; no live DNS, production migration, deployment or indexing without explicit authorization.

## Verified source inventory (not yet re-verified in this workspace)

- Next.js App Router, React, TypeScript, Payload CMS; SQLite/PostgreSQL adapters declared.
- CMS collections: users, products, media, orders, leads. Public APIs: products, orders, leads. Cart is localStorage; orders are manually confirmed via WhatsApp; B2B leads are persisted separately.
- Supplied TESTS.md reports 5 unit tests, a SQLite integration scenario and HTTP/static checks passed in the delivery environment, but explicitly states interactive browser/device checks and PostgreSQL/performance-host checks remain outstanding. These are inherited claims, not re-run evidence.
- No real product, price, stock, business contact, domain, legal identity, hosting credentials or PostgreSQL staging credentials are supplied. Do not invent them.

## Work log

- 2026-12-09: Read the complete supplied project instructions and inspected the archive, docs, package scripts, app routes, CMS definitions, order/lead handlers, cart UI and integration test. `npm ci` started; environment emitted Node engine warnings (v22.12.0). Workspace Git has no remote and no commits; `.git/HEAD.lock` creation was denied when attempting the required branch rename. GitHub connector lists only unrelated `0Omaaar/DSIProject`; fetching its README returned 404. No remote was added and nothing was pushed.
