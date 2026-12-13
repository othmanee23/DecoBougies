# SEO implementation report

Updated: 2026-12-13

## Implemented and locally verified

- Editorial pages render server-side from the curated `src/content/pages.json` registry with page-specific titles and descriptions. Playwright checked every registered public route, HTTP 404 behavior, titles and descriptions.
- Checkout, cart, receipt, admin and unpublished/reference routes are noindex. Local/staging is non-indexable by configuration; browser checks confirmed no canonical tags, disabled indexing and an empty sitemap locally.
- `robots.txt` excludes admin and API paths and only advertises a sitemap for an explicitly indexable site.
- The selective sitemap includes approved editorial routes and active products only when production indexing, order availability and the site URL are configured.
- Product structured data is emitted only for indexable product detail pages and uses catalog values from Payload.
- Journal articles are admin-managed; only published, already-dated articles are public. Each article can set its own SEO title/description, and live canonicals/Open Graph and sitemap entries are conditional on indexing configuration.

## Production validation still required

- Confirm the canonical HTTPS host and approved public content before enabling indexing. Live canonicals and Open Graph metadata are conditional on that configuration and were not verified against a deployed domain.
- Validate the populated sitemap and robots response on staging, then verify indexing with the chosen search tools after owner authorization.
- Confirm actual product prices, availability, business details, image rights, legal copy and contact details before publishing product/organization claims. Journal editors must supply reviewed, approved article content before publication. No organization address, review or business facts are fabricated.
- Review semantic headings, image alternatives, internal links and structured data as content is approved and CMS-managed editorial content is introduced.

Evidence: `npm run test:e2e` checks local routes, metadata, 404, robots, sitemap and noindex behavior. See `TESTS.md` for the command and limits.
