# Déco Bougies — persistent execution checklist

Updated: 2026-12-09
Branch: `feat/close-project-readiness-gaps`
Baseline: `main` at `092e1d2` (initial project import); feature changes committed locally as `efa0ad4`.

## Current state

- The source archive has been imported at the repository root. The supplied `AGENTS.md` is followed and included in the project.
- Confirmed intended origin from the owner-linked browser session: `https://github.com/othmanee23/DecoBougies.git`. GitHub showed this repository empty when checked. The local `origin` now points there.
- Local `main` exists at baseline `092e1d2`; current work is isolated to `feat/close-project-readiness-gaps`.
- **BLOCKED: remote bootstrap and PR workflow.** `git push -u origin main` failed with HTTP 400; `git ls-remote origin` could not resolve `github.com` in this environment. Local `gh auth status` reports the `othmanee23` token invalid. The connected GitHub API now confirms `othmanee23/DecoBougies` is empty and grants admin/push permission, but source synchronization through the local git transport remains unavailable. No remote commit, PR, CI run, default-branch change or merge has occurred. Retry `git push -u origin main` and `git push -u origin feat/close-project-readiness-gaps` when DNS and local GitHub credentials are restored, then open a draft PR.
- Supported Node runtime used for verification: 22.23.5 at `/private/tmp/deco-npm-cache/_npx/e5e7bdc4f892e393/node_modules/node/bin`; system Node 22.12.0 is below the Payload runtime requirement.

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
- [x] Playwright: actual first-admin setup form, logout/login, product create/edit/activation and media upload/alt text in admin, order visibility/status update, lead review, cart add/update/remove/reload/empty/stale-item rejection, checkout validation/persistence, every editorial route and a real 404, three viewport widths, keyboard focus, image alternatives, and local indexing controls.
- [x] Unit tests 5/5; isolated SQLite integration for trusted price, persistence, idempotency, private access, status history, origin/consent rejection and B2B lead.
- [x] Production build through Next.js 16's supported Webpack backend; all 34 static paths generated and commerce/admin/API routes traced.
- [ ] Add browser coverage for product deletion, order history display and lead updates from admin; cover all-route metadata/OG/canonicals and sitemap with approved live content; capture console/network errors and process-restart persistence.
- [x] Capture desktop/mobile homepage screenshots; browser verifies hero text color/contrast styling, reduced-motion animation/transition removal, keyboard focus and 390/768/1280px overflow.
- [ ] Capture accessibility/performance measurements (Lighthouse/lab); screenshots are visual evidence, not a conformance/performance score.

## P2 — security, data integrity and CMS completeness

- [x] Review API boundaries and private collection access; isolated tests cover order/lead submission controls and admin-only order reads.
- [x] Isolated integration verifies invalid status transitions, immutable historic prices/lines, delivery amount and internal notes, lead persistence/admin updates, and private lead/order access.
- [ ] Add/edit categories, product collections, editorial pages/articles, navigation and site settings/SEO globals as needed; keep content unpublished until approved.
- [ ] Complete admin filters/search and UI editing coverage for order transitions, delivery fee/internal notes and lead status workflows.
- [ ] Replace process-local rate limiting with shared deployment-appropriate protection when deployment provider is chosen; retain local limits and document their scope.
- [ ] Review privacy retention, safe errors, input sanitization, duplicate leads, user roles, reset flows and secret exposure with isolated tests.
- [ ] Resolve remaining npm audit advisories when upstream offers compatible Payload/Drizzle fixes. Current audit after compatible DOMPurify override: 9 findings (6 moderate, 3 high; 0 critical). The npm suggested fix for `happy-dom`/Lexical requires a breaking Payload rich-text downgrade to 3.78.0; no forced downgrade applied. Drizzle/esbuild findings currently have no fix available.

## P3 — SEO, accessibility, responsive quality and performance

- [ ] Review every published route's unique metadata, H1, semantics, canonical/OG, structured data applicability, internal links and indexability.
- [ ] Verify robots and selective sitemap, including noindex for checkout/receipt/admin/internal and staging/local.
- [ ] Inspect approved V4 identity, images, responsive layouts at mobile/tablet/desktop, reduced motion, layout shifts, focus and contrast.
- [ ] Run representative Lighthouse/lab measurements and report environment/results; do not describe targets as measured results.

## P4 — database, media, deployment and operations

- [ ] Verify current Payload/Supabase PostgreSQL compatibility and implement reviewed/versioned migrations.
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
- 2026-12-09: Feature branch commit `efa0ad4` contains the verified local implementation. Clean install from `package-lock.json` succeeded on Node 22.23.5. Setup preserved `.env`; demo seed was idempotent. Lint passed with 16 non-blocking warnings; typecheck passed; unit tests 5/5; isolated SQLite integration passed; Playwright 6/6 passed and covers first-user setup, product edit/activation, order status edit, upload, lead/order admin, reduced motion and visual responsive checks; Next.js Webpack production build passed. Desktop screenshot was inspected and confirmed the hero heading/paragraph/CTA are readable against the dark overlay. Default Turbopack build remained silent in compilation beyond a minute on two attempts and was interrupted; `npm run build` uses Webpack and passes. `npm audit` returned 9 remaining findings after DOMPurify was overridden to 3.5.1. GitHub's API confirmed the empty remote and admin permission, but local Git DNS/auth still prevents pushing; no PR/remote CI/merge exists. Full details and commands are in `TESTS.md`.
