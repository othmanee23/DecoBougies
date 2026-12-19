# UI/UX review in progress

The owner reported numerous UI/UX issues on 2026-12-16. Visual design is not finalized. Functional tests and responsive overflow checks do not constitute visual acceptance. Infrastructure work continues first at the owner's request.

## Required before launch

- [ ] Inspect every public route at mobile, tablet and desktop widths, including real interactions and loading, empty, validation and failure states.
- [ ] Record each issue with its route, viewport, screenshot, expected behavior and severity. Specific owner examples are welcome but are not required to begin the review.
- [ ] Review navigation, typography, spacing, image cropping, alignment, contrast, focus and touch targets against the approved V4 direction.
- [ ] Review the shop, product page, cart, checkout and confirmation as a continuous journey.
- [ ] Review professional sector pages, catalogue requests and quotation forms as a continuous journey.
- [ ] Fix the recorded issues and capture evidence of the corrected pages.
- [ ] Replace or explicitly approve remaining reference imagery and demo content before publication.
- [ ] Obtain the owner's visual acceptance after the corrections.

## First pass — navigation, 2026-12-19

| Issue | Evidence / scope | Resolution |
|---|---|---|
| P1: mobile menu toggles twice and remains closed | Homepage at 432px, reproduced in the running Next development app. Strict Mode appended both module scripts; removing the first script element did not cancel its execution. | Defer insertion until effect replay cleanup can cancel it. Real click regression on all 28 editorial templates, including 404. |
| P1: mobile navigation ignores CMS changes | Homepage uses `#drawer`; most other templates put `class` before `id`. The old exact-string replacement matched neither. | Preserve each template's wrapper and match either ID independent of attribute order; render the same CMS links as desktop. |
| P2: inconsistent keyboard dismissal and small controls | Menu and hero selectors on mobile; some page scripts had no Escape handler. | Shared Escape handling returns focus to the trigger, outside clicks dismiss, 44px minimum trigger/scene targets, visible focus and scrollable long menus. |
| P1: stale local demo markup has no form/input/button elements | Saved homepage in `deco-preview-16.db`: zero buttons/forms/inputs versus 9/1/3 in current source. This predates the current sanitizer and is not reproduced by fresh fixtures. | Original databases preserved. Separate ignored `deco-ui-review.db` contains a copy of local demo data and freshly imported V4 pages. No production changes or automatic overwrite of CMS edits. |

Manual in-app browser verification confirmed the corrected mobile homepage menu opens, displays the CMS links, and closes with Escape. The shop header/catalogue were also visually inspected. Playwright saves `test-results/menu-mobile.png`, `home-mobile.png` and `home-desktop.png` (local ignored artifacts). See TESTS.md for command results.

The active local review runs at `http://127.0.0.1:3017` with the separate SQLite review copy and `SITE_INDEXABLE=false`. Existing demo databases remain unchanged; `import:pages` is create-only and intentionally cannot repair previously saved markup. Review any older saved pages against the approved source before changing CMS content in another environment.

This is a navigation correction, not final visual acceptance. The full page-by-page typography, imagery, spacing, form-state and B2C/B2B visual review above remains open. Reference imagery and business content still require owner approval.
