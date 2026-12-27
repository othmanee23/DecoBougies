# Cloudflare deployment

## Current access policy

Verified live version: `8e7c4b7c-d817-471c-ba75-7c261004de23`. Fresh anonymous browser: public
home/professional/shop 200 without challenges or JavaScript errors; catalogue 200;
admin/first-register API 401; submission endpoints 503.

The owner requested normal public browsing after the initial protected deployment. Public
pages, public media downloads and the read-only catalogue API no longer require a preview password. Admin pages,
CMS APIs and other writes retain the existing private credential while first-admin setup is
unclaimed. Order/enquiry endpoints return 503 directly at the gateway; the runtime also
keeps submissions disabled. Robots/noindex remain in place pending the final domain/content.
One basic singleton and idle shutdown remain configured. Public visitors can now wake it,
so usage billing depends on public traffic. No new resources or subscriptions are added.

The initial protected-deployment history below is retained as dated evidence; this policy
supersedes its website-wide authentication statements.


## Account inspected on 2026-12-19

The owner requested Cloudflare setup and chose a temporary preview before a domain.
The signed-in dashboard and `cf auth whoami` refer to account `be488f41cbf178266f7b5e248ce3137f`.
Workers Paid is already active. The account subdomain is `othmane-dev.workers.dev`.
There is no DécoBougies application among the five existing Workers/Pages applications.
The three connected zones belong to other projects; none will be changed for this preview.

The shared default CLI credential is valid for Workers scripts/routes, but its container list
request returned HTTP 403/code 10000. It remains unchanged because other chats use it.
After explicit owner approval, a dedicated token named `DécoBougies preview deployment`
was created with only Account Workers Scripts: Edit and Containers: Edit, scoped to this
account and expiring January 18, 2027. Its token verification and container-list API calls
both passed (zero applications). It is saved in ignored `.env.cloudflare.local`, mode 600.
Load this file only for this project's explicit commands; do not replace the shared login.
An initial creation attempt including Account Settings Read was rejected by automatic approval
review. That extra permission was removed before the successful creation.

## Proposed hosting

Run the existing Next.js/Payload app in a Cloudflare Container with Supabase PostgreSQL
and private S3 storage. This preserves the Node/sharp backend. It does not migrate to
vinext or assume that the complete Payload backend works in the Workers isolate.
A Worker will route authenticated preview requests to one named Durable Object/container.
The Worker must check preview access before starting the container, reject unapproved hosts,
set `X-Robots-Tag: noindex, nofollow`, and prevent caching of all preview responses.
The Worker wrapper uses a dedicated HTTP Basic password, checked before any container access.
Credentials are stored only in ignored local files and Worker secrets; Payload retains its own admin authentication.

Deployed name: `deco-bougies-preview`; protected address:
`https://deco-bougies-preview.othmane-dev.workers.dev`.
Initial Worker version: `353aea5b-73a3-433c-951a-c44fcd7f1fe8`.
Application ID: `aebfcab264bb44f79e141fde4f628f77`.
Use one `basic` instance initially, with a 60-second inactivity timeout. Measure memory/startup
before deciding whether a larger instance is needed. Use a single instance while CMS caches
remain process-local. No automatic production deploy is added to CI.

## Build artifact

```sh
docker build --platform linux/amd64 -t deco-bougies:preview .
```

The pinned Node 22.23.5 Debian image builds Next standalone output. The Docker context is
an allowlist: no `.env`, database, uploaded media, Git history or provider credentials enter
it. The runtime runs as the unprivileged `node` user. Startup rejects missing configuration,
SQLite and the local build override. Server secrets must be supplied at runtime.

Required runtime values: `DATABASE_URL`, `PAYLOAD_SECRET`, `SITE_URL`, `S3_ENDPOINT`,
`S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
For Supabase TLS, supply the public `SUPABASE_CA_PEM` and use `sslmode=verify-full`.
The entrypoint writes the public CA to a restricted temporary file before starting Node.
Defaults keep indexing, legal readiness, orders and leads disabled. Enable test submissions
only on the isolated staging database after configuring preview access.

The owner subsequently authorized economical Cloudflare deployment. This protected production
review uses the existing production database and private bucket, not an isolated staging environment.
Never run fixtures, smoke-test writes, seeds or resets against it. Customer submissions remain disabled.
Use the isolated local PostgreSQL database for write tests. No additional paid staging project is provisioned.
No automatic schema migration or seed runs when the container starts.

## Costs and approval gate

Containers are usage-billed on top of the existing Workers Paid plan. A `basic` instance has
1 GiB memory, 1/4 vCPU and 4 GB disk. At the documented rates, continuous operation for
720 hours is about $6.26 memory + $0.68 disk after the included allowances; active CPU,
network, Worker and Durable Object usage are additional. Included allowances are shared
with the rest of the account. A sleeping preview should consume less, but this is not a quote
or guaranteed budget cap. Deployment is now provisioned under the subsequent explicit authorization below.

The owner subsequently chose Cloudflare explicitly and authorized deployment with costs kept low.
This supersedes the earlier preparation-only restriction. It does not authorize unrelated services,
a new paid database, account-wide changes or unlimited scaling. The gateway uses one constant
Durable Object identity and a basic container with a 60-second inactivity timeout. Unauthenticated
requests do not start the container; robots.txt is served directly by the Worker. Worker CPU is
limited to 50ms per invocation. These controls reduce usage but are not a monthly billing cap.

## Deploying the protected runtime

From `deployment/cloudflare`, install the pinned toolchain with `npm ci`, then run `npm run build`.
Vite builds both the gateway and the allowlisted linux/amd64 Docker image. Use the dedicated
Cloudflare credential for this command only, preserving the shared CLI login. Inspect
`cf deploy --prebuilt --dry-run --secrets-file ../../.env.cloudflare-runtime.local.json` before
`cf deploy --prebuilt --secrets-file ../../.env.cloudflare-runtime.local.json`.

The ignored mode-600 JSON file declares only `RUNTIME_CONFIG` and `PREVIEW_PASSWORD`.
The runtime JSON contains the existing production database/storage settings, a separately generated
Payload secret, and the Supabase CA. The Cloudflare API token must never enter Worker secrets.
Private owner access is stored in `.env.cloudflare-preview-access.local` (also ignored, mode 600).
No schema migration or content import runs during deployment. All preview responses are private,
uncached and non-indexable. Production indexing and customer submissions require approved business
and legal content. Password-reset email remains unconfigured.

To roll back application code, rebuild/redeploy a previously verified commit while preserving these
runtime secrets. No database rollback is implied. To stop hosting charges, disable/remove only this
application's container through the provider after confirming it is stopped; a Worker-only rollback
is not proof that a container stopped. Do not alter other account applications.

## Continue without hosted charges

Run `npm run test:e2e` locally for the isolated browser journeys. It starts its own loopback
server and disposable SQLite database and uses fictional accounts, orders and leads.
This verifies the application locally, not Cloudflare or hosted PostgreSQL readiness.
Use the existing isolated review database for owner review; never load the production
Supabase/storage environment files into local tests or run seeds against production.
The reviewed Dockerfile and local container smoke procedure below remain available for
future deployment verification; no cloud resource is needed to build an image locally.

## References

- https://developers.cloudflare.com/containers/get-started/
- https://developers.cloudflare.com/containers/platform/pricing/
- https://developers.cloudflare.com/containers/platform/limits/
- https://developers.cloudflare.com/containers/api/durable-object-container/
- https://developers.cloudflare.com/cf/get-started/
- https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/

## Local smoke test

Use the disposable `deco_test` PostgreSQL database on host port 55439 with all nine migrations
and local-only password `local-storage-test-only`, then run `npm run test:container`.
The test starts its own named container on loopback port 3217, checks the real catalogue API,
public/admin pages, private order access, 404/noindex and restart consistency, then removes
only that container. It uses fictional S3 credentials and does **not** verify upload behavior;
`npm run test:storage` covers the isolated storage lifecycle separately.

## Hosted verification

Anonymous requests return 401 before container startup; robots.txt returns Disallow all directly.
Authenticated catalogue/home/admin requests return 200, with private/no-store and noindex headers.
First observed cold request took 16.8 seconds; subsequent homepage/admin responses took 1.7s/0.7s.
One basic instance was observed in WEUR: 0.25 vCPU, 1024 MB RAM, 4000 MB disk.
Desktop homepage/professional/admin rendering has no browser JavaScript errors. Admin redirects
to first-user creation: the owner must choose their real email/password. The production catalogue
is empty; no demo products, customer records or admin accounts were created during verification.
Hosted admin login/upload/write journeys remain unverified until the owner account and approved
content are available. Existing local isolated tests do not substitute for those hosted checks.

Idle lifecycle verified through the control plane: singleton stopped at 17:23:05Z after browser
verification ended. The next authenticated catalogue request restarted it and returned 200 in
5.94 seconds with unchanged data. No synthetic keep-alive monitor is configured.
