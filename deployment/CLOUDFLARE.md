# Cloudflare preview preparation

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
Cloudflare Access setup and the Worker wrapper remain to be configured and verified after access approval.

Candidate name: `deco-bougies-preview`; candidate address:
`https://deco-bougies-preview.othmane-dev.workers.dev` — not provisioned or live.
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

Do not pass `.env.supabase.local` or `.env.storage.local` to the preview: those target production.
Create/authorize a separate staging database and media bucket with separate credentials first.
No automatic schema migration or seed runs when the container starts.

## Costs and approval gate

Containers are usage-billed on top of the existing Workers Paid plan. A `basic` instance has
1 GiB memory, 1/4 vCPU and 4 GB disk. At the documented rates, continuous operation for
720 hours is about $6.26 memory + $0.68 disk after the included allowances; active CPU,
network, Worker and Durable Object usage are additional. Included allowances are shared
with the rest of the account. A sleeping preview should consume less, but this is not a quote
or guaranteed budget cap. No paid container has been provisioned.

The owner selected **$0 — preparation only**. Do not provision hosted resources, deploy the
preview, or incur new infrastructure charges under the current authorization. Dedicated
credential creation/storage was separately approved and completed without paid provisioning.
Before any later deployment: obtain new spending/deployment authorization and
provide/authorize an isolated staging database and storage. Review the protected preview
access configuration before publication. Then verify actual admin login, upload/download,
B2C/B2B journeys, persistence across restart and rollback on that staging environment.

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
