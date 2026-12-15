# Supabase connection

DécoBougies uses Payload for authentication, access control and data. Payload's PostgreSQL adapter owns the schema and migrations in `src/migrations`. Supabase Auth, Prisma and a second set of database migrations are not needed for this integration.

## Local connection setup

The intended Supabase project reference is `xbwizazeuphdubjmqoar`. The CLI configuration in this directory is for local tooling. Its `project_id` is a local identifier.

1. Sign in from your own terminal with `npx supabase login`. After signing in, the project can be linked with `npx supabase link --project-ref xbwizazeuphdubjmqoar`.
2. Open the [project database settings](https://supabase.com/dashboard/project/xbwizazeuphdubjmqoar/database/settings) and the dashboard's Connect panel. Copy the session pooler connection string if direct IPv6 access is unavailable. Use TLS and include `sslmode=require` or configure `sslmode=verify-full` with the Supabase CA.
3. Fill `DATABASE_URL` in `.env.supabase.local` on your own computer. The file is ignored by Git and is not loaded automatically by Next.js. URL-encode special characters in the database password. Keep the file private.
4. Run `npm run inspect:supabase` after exporting `DATABASE_URL` and `SUPABASE_PROJECT_REF` in your shell, or run `node --env-file=.env.supabase.local scripts/inspect-supabase.mjs`. The inspection uses a read-only transaction and reports table names and row security only.

The Supabase API secret key is unnecessary for this connection. Rotate the secret key previously shared in chat using the [API keys page](https://supabase.com/dashboard/project/xbwizazeuphdubjmqoar/settings/api-keys).

## Production changes

Review the read-only inspection before applying anything. The initial migration creates Payload tables and is only suitable for a confirmed empty application schema. If tables already exist, stop and prepare a reconciliation plan. Never reset the database or run local seeds against production.

The eighth migration enables row security and revokes public API role access to Payload tables. Payload connects through its server database role. Future migrations that create tables must apply the same protection. The migration deliberately refuses automatic reversal because restoring public access could expose customer records. Review a backup and recovery plan before applying migrations.

Show the owner the migration list, expected changes, backup status and rollback plan and obtain explicit approval before running `npm run payload -- migrate` on production. Configure `DB_DRIVER=postgres`, `DATABASE_URL`, a strong `PAYLOAD_SECRET` and the approved HTTPS `SITE_URL` in the host's secret manager. Keep public order and lead collection disabled until legal and operational prerequisites are approved. Do not run `supabase db push`, `config push` or function deployments for this integration.

## Local verification

The PostgreSQL CI job uses a disposable PostgreSQL 17 service with simulated `anon` and `authenticated` roles. It applies Payload migrations, checks table access and runs fictional application integration tests. The test script permits PostgreSQL writes only with `ALLOW_DISPOSABLE_POSTGRES_TEST=true` and a `127.0.0.1` database named `deco_test` outside production. Supabase hosting, storage and production behavior still require separate verification.
