# Persistent media storage

## Proposed implementation

Use Supabase Storage through the Payload 3.95.0 S3 adapter. Keep local filesystem uploads for SQLite development. The private production bucket `deco-media` is configured; its private flag was reverified on 2026-12-17.

- Create a private bucket named `deco-media` after owner approval.
- Keep uploads on the server through authenticated Payload administration. Serve catalogue images through Payload's media route and existing collection read access.
- Keep S3 credentials in the deployment secret manager. For local configuration work, use the ignored `.env.storage.local` file. Never put credentials in public environment variables or Git.
- Match the adapter version to Payload 3.95.0. Its implementation adds prefix and object key fields. Generate and review the corresponding PostgreSQL migration before enabling storage. This is additional to the eight migrations already applied.
- Preserve original images and generated card/large variants. Verify upload, retrieval, replacement, deletion and persistence across restart on isolated storage with fictional files.
- Verify anonymous upload rejection and existing Payload role restrictions. Test failures with unavailable storage and ensure media records are not falsely reported as uploaded.
- Take a reviewed backup before the additional production migration. Existing production media data must be inventoried before any transfer.

## Required configuration

The S3 configuration in the Supabase dashboard provides endpoint, region, Access Key ID and Secret Access Key. The database password cannot authenticate S3 requests.

The owner must supply these through the private environment file, or authorize creating a server credential through the dashboard. The production bucket and further migration require approval of the prepared change before execution under AGENTS.md.

## Status

The owner approved key creation and storage setup. The private deco-media bucket and server S3 credential were created, saved to the ignored environment file, and verified by an S3 bucket listing. Images are restricted to JPEG, PNG, WebP and AVIF. Payload integration is opt-in through MEDIA_STORAGE=s3. The generated migration 20261216_131003 adds nullable prefix and _objectkey columns to media. The owner approved the final migration; it was applied on 2026-12-17 as batch 2. A fresh TLS connection verified all nine migration records, both columns and unchanged access controls. Storage PR #4 merged to main as `ceca6fa` after both CI jobs passed. Hosted application storage verification remains pending deployment. UI/UX remains unfinished and is tracked separately in UI-UX-REVIEW.md.

References

- [Supabase S3 authentication](https://supabase.com/docs/guides/storage/s3/authentication)
- [Payload and Supabase integration](https://payloadcms.com/posts/guides/setting-up-payload-with-supabase-for-your-nextjs-app-a-step-by-step-guide)

The installed adapter types and source for version 3.95.0 were inspected because current Payload documentation also describes the different version 4 configuration.
