# Déco Bougies — persistent execution checklist

Updated: 2026-12-14
Branch: `feat/close-project-readiness-gaps`
Baseline: `main` at `092e1d2` (initial project import); verified feature commits include `6af35e5`, `7bdb6be`, `7e51d11`, `e04bd66`, `3a05a6e`, `db322cb`, `1a3d664`, `33e7a21`, `1d6adad` (CMS-managed SiteSettings), `27ced91` (verification record) and `6ca3fa3` (deployment documentation).

## Current state

- The source archive has been imported at the repository root. The supplied `AGENTS.md` is followed and included in the project.
- Confirmed intended origin from the owner-linked browser session: `https://github.com/othmanee23/DecoBougies.git`. GitHub showed this repository empty when checked. The local `origin` now points there.
- Local `main` exists at baseline `092e1d2`; current work is isolated to `feat/close-project-readiness-gaps`.
- **BLOCKED: remote bootstrap and PR workflow.** `git push -u origin main` failed with HTTP 400; `git ls-remote origin` could not resolve `github.com` in this environment. Local `gh auth status` reports the `othmanee23` token invalid. The connected GitHub API now confirms `othmanee23/DecoBougies` is empty and grants admin/push permission, but source synchronization through the local git transport remains unavailable. Baseline and feature pushes over default HTTP and HTTP/1.1 both return HTTP 400 followed by a disconnected send-pack; GitHub API still reports repository size 0 and default branch `main` without a commit. No remote refs, PR, CI run, or merge exists. Retry after the git transport is repaired.
- Supported Node runtime used for verification: 22.23.5 at `~/.npm/_npx/e5e7bdc4f892e393/node_modules/node/bin`; system Node 22.12.0 is below the Payload runtime requirement.

## P0 — repository baseline and reproducible setup

- [x] Read supplied instructions in full; inspect project source, routes, APIs, collections, scripts, assets, docs and tests.
- [x] Confirm remote identity and emptiness; initialize local `main`, baseline commit and implementation feature branch.
- [x] Import source at repository root and keep `.env`, SQLite databases, uploads, `node_modules`, `.next` and test outputs out of Git.
- [x] Update Next.js to 16.5.1, supported by Payload 3.95; document Payload's supported Node engine range; pin Turbopack root to this project.
- [x] Clean `npm ci` from lockfile under Node 22.23.5; `setup:local` kept existing `.env` intact; idempotent seed retained four fictional demo SKUs.
- [x] Add GitHub Actions workflow for install, setup/seed, lint, typecheck, unit/integration/E2E tests and production build.
- [ ] Push baseline `main`, verify/set remote default branch, and push feature PR. Exact blocker is above.

## P1 — application journeys and regression coverage

- [x] Fix cart hydration/storage subscription and client-side internal navigation; remove React lint errors and unused imports.
- [x] Exercise actual browser flows manually: seeded catalogue, multi-item cart, quantity update and reload, checkout/order confirmation, B2B form and admin bootstrap screen. Fictitious test details only.
- [x] Playwright: actual first-admin setup form and password login in a fresh browser context, product create/edit/activation and media upload/alt text in admin, order visibility/status update, lead review, cart add/update/remove/reload/empty/stale-item rejection, checkout validation/persistence, every editorial route and a real 404, all public routes at three viewport widths, keyboard focus, image alternatives, and local indexing controls.
- [x] Unit tests 5/5; isolated SQLite integration for trusted price, persistence, idempotency, private access, status history, origin/consent rejection and B2B lead.
- [x] Production build through Next.js 16's supported Webpack backend; all 34 static paths generated and commerce/admin/API routes traced.
- [x] Browser coverage now includes product deletion, order history, delivery fee/internal notes, B2B lead status/notes, all intended route titles/descriptions (candidate noindex page is exempt), homepage client errors/first-party 5xx, local sitemap/indexing rules and a separate setup-process → app-process SQLite persistence handoff. Every public route is checked for horizontal overflow at 390/768/1280px.
- [ ] Verify production OG/canonical metadata and the populated sitemap against an approved HTTPS domain/content. Local staging is intentionally `noindex`, so these live-indexing outputs are not enabled.
- [x] Capture desktop/mobile homepage screenshots; browser verifies hero text color/contrast styling, reduced-motion animation/transition removal, keyboard focus and 390/768/1280px overflow. Every public route is also checked at 390/768/1280px for horizontal overflow.
- [x] Capture a local Chromium lab sample (LCP/CLS/load and event timing) and document the environment and limits in `PERFORMANCE.md`; deployed Lighthouse/field metrics remain pending.

## P2 — security, data integrity and CMS completeness

- [x] Review API boundaries and private collection access; isolated tests cover order/lead submission controls and admin-only order reads.
- [x] Isolated integration verifies invalid status transitions, immutable historic prices/lines, delivery amount and internal notes, lead persistence/admin updates, and private lead/order access.
- [x] Add admin-managed active/inactive categories and collections, assign them to products, and filter the public catalogue by active categories/collections. Verified in admin E2E and isolated access integration.
- [x] Replace authenticated-user-wide access with `admin`, `catalogue` and `commerce` roles; only admins manage user accounts, catalogue staff cannot read customer records, and commerce staff cannot edit products. Role boundaries are covered by isolated SQLite tests.
- [x] Add an admin-managed article collection, public journal list/detail routes, draft/future-date access guards, article metadata and indexable sitemap entries; verified with isolated DB and browser tests. No article content is seeded.
- [x] Add admin-managed SiteSettings for legacy/shop navigation, footer links, brand tagline and default SEO title/description; admin UI, persistence, access control and public rendering pass browser/integration verification. Public site routes render on request so saved CMS settings appear immediately. Legacy V4 page bodies remain in `pages.json` and still need conversion to safe editable CMS blocks.
- [x] Verify admin order status, delivery fee/internal notes and history; verify admin lead status/notes. Isolated SQLite verifies commerce-role order queries by reference, status and date range; the real admin browser suite verifies reference filtering and order detail editing.
- [ ] Replace process-local rate limiting with shared deployment-appropriate protection when deployment provider is chosen; retain local limits and document their scope.
- [ ] Review privacy retention, safe errors, input sanitization, password-reset/email delivery flows and secret exposure with isolated tests. Role isolation and duplicate order/lead submissions are covered in isolated tests; retention/legal facts and actual email delivery remain open.
- [ ] Resolve remaining npm audit advisories when upstream offers compatible Payload/Drizzle fixes. Last successful audit after compatible DOMPurify override: 9 findings (6 moderate, 3 high; 0 critical). The npm suggested fix for `happy-dom`/Lexical requires a breaking Payload rich-text downgrade to 3.78.0; no forced downgrade applied. Drizzle/esbuild findings had no fix available. Recheck is currently externally blocked: `npm audit --json` failed with `ENOTFOUND registry.npmjs.org`.

## P3 — SEO, accessibility, responsive quality and performance

- [x] Review route metadata/indexability, structured-data conditions, robots and selective sitemap behavior; local checks cover route titles/descriptions, 404, staging noindex and empty sitemap. Details and deployment gaps are recorded in `SEO.md`.
- [ ] Verify populated sitemap, canonicals and Open Graph on an approved public HTTPS deployment.
- [ ] Inspect approved V4 identity, images, responsive layouts at mobile/tablet/desktop, reduced motion, layout shifts, focus and contrast.
- [x] Run representative local lab measurement and report environment/results; Lighthouse and field metrics remain blocked on approved staging/production infrastructure.
- [ ] Migrate approved V4 page bodies from `pages.json` into validated, admin-editable CMS blocks while preserving layout and source-provided content; no page body was fabricated or published as new copy.

## P4 — database, media, deployment and operations

- [ ] Verify current Payload/Supabase PostgreSQL compatibility and implement reviewed/versioned migrations. Fresh-schema, role, lead-idempotency, Articles and SiteSettings migrations are generated and reviewed; they still require execution on authorized isolated PostgreSQL.
- [ ] Test migrations, persistence, media storage and production-like behavior on isolated PostgreSQL/Supabase staging.
- [ ] Choose and validate durable media storage; local media filesystem is current implementation.
- [ ] Document production/staging secrets, backups/restore, migration rollback, health checks, logs, cache/privacy, deploy and recovery procedure.
- [ ] Confirm Node host and Cloudflare integration against actual capabilities. Do not provision paid service, change DNS, run production migrations, deploy, or enable indexing without the actual domain/business facts and owner authorization.

## External prerequisites (do not invent)

- PostgreSQL/Supabase staging project and credentials; storage account/provider; approved hosting target and domain; production secret management.
- Real product facts/SKUs/prices/availability, delivery and payment policies, business identity, contact details, legal/privacy/CNDP review, approved public content and image rights.
- Valid GitHub authentication/network for `othmanee23/DecoBougies`, branch protection/default-branch permissions, and confirmation of deployment-on-merge behavior.

## Work log

- 2026-12-09: Clean install from `package-lock.json` succeeded on Node 22.23.5. Setup preserved `.env`; demo seed was idempotent. Lint passed with 16 non-blocking warnings; typecheck passed; unit tests 5/5; isolated SQLite integration passed; Playwright 6/6 passed and now covers first-user setup, product edit/activation, order status edit, upload, lead/order admin, reduced motion and visual responsive checks; Next.js Webpack production build passed. Desktop screenshot was inspected and confirmed the hero heading/paragraph/CTA are readable against the dark overlay. Default Turbopack build remained silent in compilation beyond a minute on two attempts and was interrupted; `npm run build` uses Webpack and passes. `npm audit` returned 9 remaining findings after DOMPurify was overridden to 3.5.1. Full details and commands are in `TESTS.md`.
- 2026-12-13: Added active/inactive CMS categories and collections, product relationships and shop filters; completed order/lead/product admin browser flows, route metadata and local indexing checks; added SEO/performance reports and local performance sampling; and replaced blanket authenticated access with admin/catalogue/commerce roles. Playwright passed 8/8 under supported Node 22.23.5. The Webpack production build generated all 34 static paths. Lint passed with 0 errors/16 legacy warnings; unit tests passed 5/5; typecheck and isolated SQLite role/taxonomy integration passed. Four local Chromium development-server samples recorded LCP 72/80/72/72 ms, CLS 0.0000, DCL 41.8/43.2/44.2/42.9 ms and load 116/115.2/116.7/117.3 ms at 1280×800; none is production/Lighthouse field data. Four PostgreSQL migrations for initial schema, roles, lead idempotency and Articles have been generated/reviewed but not applied. Catalogue/security changes committed as `7bdb6be` and `7e51d11`; B2B retry protection passed typecheck, lint (0 errors/16 warnings), unit (5/5), isolated integration, Playwright (8/8) and production build, committed as `e04bd66`. The draft/published journal collection and routes passed typecheck, isolated DB publication/access checks, browser lifecycle/metadata checks (8/8), lint (0 errors/16 warnings), unit (5/5), integration and production build (34 static paths plus `/journal` routes), committed as `3a05a6e`. Commerce-role order search by reference/status/date range passes integration queries; Playwright now verifies the real Payload reference filter removes a nonmatching order and restores the matching result. GitHub API still sees an empty repository; pushing baseline and feature again failed with HTTP 400, so no PR/CI/merge exists.

- 2026-12-14: Added and committed `1a3d664` for real Payload admin reference filtering; full browser suite passed 8/8. Extended the public-route browser check to mobile, tablet and desktop widths and verified it. Exercised the Payload order filter builder in Playwright with a nonmatching reference and the actual order reference; full browser suite passed 8/8, including the restored filtered result and subsequent status/fees/notes/history update. Local lab sample recorded LCP 80 ms, CLS 0.000, DCL 42.3 ms and load 115.9 ms at 1280×800 (synthetic development-server data only). All eight browser tests passed with all-route responsive checks and admin CMS global edit/render assertions; isolated integration verifies global admin-only writes. Webpack production build passed with all 34 static paths, typecheck passed, lint has 0 errors/16 legacy warnings. PostgreSQL migrations for the new global remain untested against PostgreSQL staging. Remote synchronization remains blocked as described above.

- 2026-12-14: Added Payload SiteSettings global with validated internal navigation, distinct V4/shop menus, footer links, tagline and default SEO settings; public templates consume it with safe fallbacks. ISR invalidation from a Payload hook failed because no Next static-generation request context exists; verified `force-dynamic` for the shared site layout instead, so changes appear immediately. Generated PostgreSQL migrations `20261214_021227_add_site_settings` and `20261214_021401_add_shop_navigation`. Latest verification: typecheck passed; lint passed with 0 errors/16 warnings; unit 5/5; isolated SQLite integration passed; full E2E 8/8; production Webpack build passed (all public site routes listed as dynamic). Chromium local sample LCP 72 ms, CLS 0, DCL 40.4 ms, load 115.7 ms at 1280×800 (localhost synthetic only). The dev server logged React destination-stream write errors during interrupted route transitions; browser console/network assertions passed, but server-side cancellation noise remains to be understood. V4 HTML body blocks remain in `pages.json`. GitHub baseline and feature pushes still fail HTTP 400 and remote API shows an empty repository.
- 2026-12-14: Reviewed current official Payload, Supabase and Cloudflare guidance and updated `DEPLOYMENT.md`: use a direct PostgreSQL connection for a persistent Node host when network topology permits, session pooler for IPv4-only persistent hosts, or transaction pooling for brief serverless connections only after validating prepared-statement/pool behavior; keep migrations on direct PostgreSQL, use TLS and certificate verification; treat Cloudflare vinext as beta and do not assume Payload/`sharp` compatibility. Committed as `6ca3fa3`. No provider credentials or runtime services were configured. Local `npm audit --json` now fails before returning advisories because DNS cannot resolve `registry.npmjs.org`; prior advisory findings remain as above. The recent SiteSettings feature commit is `1d6adad`; fetch origin succeeds but pushing it still fails HTTP 400 and send-pack disconnect, so there is no remote PR/CI/merge.
