# UI/UX review in progress

The owner reported numerous UI/UX issues on 2026-12-16. Visual design is not finalized. Functional tests and responsive overflow checks do not constitute visual acceptance. Following infrastructure preparation, local UI/UX corrections are now in progress.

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

## Second pass — shopping and enquiry forms, 2026-12-19

| Issue | Evidence / scope | Resolution |
|---|---|---|
| P1: no visible feedback after adding a product near the bottom of the shop | `/boutique`, 432px; the only notification appeared above the product grid, outside the viewport. | Feedback and a cart link now appear beside the clicked product; image links open product details. Reserved feedback space limits layout movement. |
| P1: quantity cannot be cleared before typing a replacement | `/panier`, 432px; clearing `1` immediately restored it. Product detail used the same restrictive pattern. | Shared editable quantity control, 44px increment/decrement buttons, explicit integer/range errors. Invalid drafts are not persisted and prevent continuing/adding until corrected. |
| P2: mobile checkout summary follows the submission button | `/checkout`, 432px; the order and delivery information appeared after all fields and consent. Desktop summary also stretched to the full form height. | Summary precedes the form in mobile DOM/reading order and sits beside it on desktop, with natural height. Inputs use 16px text; the cart action uses French wording. |
| P1: quote steps advance offscreen and retain focus on Continue | `/demander-un-devis`, 432px; second-step heading was above the viewport after clicking Continue. | Each explicit step change focuses and reveals its heading below the sticky header; initial load does not move focus. Enter validates/advances the current step, with final consent and validation still required before persistence. |
| P2: consent follows the send button on single-page enquiries | `/contact`, `/catalogue-professionnel`, `/professionnels` and shared form integration. | Consent is inserted before submission; the wizard keeps it inside its final step. |

Evidence: `test-results/cart-feedback-mobile.png`, `checkout-390.png`, `checkout-768.png`, `checkout-1280.png`, `quote-step-mobile.png` (ignored local artifacts). Live mobile cart/checkout and captured desktop checkout/quote-step layouts were inspected. Browser tests cover quantity clearing/limits/reload, product-detail addition, responsive summary placement, focus, Enter navigation with zero premature requests, and one real persisted final quote. See TESTS.md for final regression results.

No product facts, production data, database schema or hosting resources were changed. Remaining work includes the complete editorial-page visual inventory, wider form failure-state review and owner acceptance of design/content.

## Third pass — discovery, narrow layouts and recovery, 2026-12-19

| Issue | Evidence / scope | Resolution |
|---|---|---|
| P1: homepage discovery links lead to contact instead of existing pages | Live homepage hotel link opened `/#contact`; collection and product links shared the prototype destination. | Resolve original homepage links to sector/collection/product pages while preserving explicit CMS destinations; selected product family updates its destination. |
| P2: cramped product cards and wrapped navigation arrows | `/produits` at 390px uses two narrow cards; shop at 320px splits the professional link arrow. | Single-column editorial product cards below 530px, larger card text and touch controls; shop navigation wraps whole links. |
| P2: keyboard users repeat navigation and lose their position | Shared page shells; custom-project wizard step changes. | Visible-on-focus skip links, focusable main content, current-page navigation markers and custom-wizard heading focus. |
| P1: failed catalogue request has no recovery action | Cart/checkout loading error. | Explicit retry button keeps the stored cart. |
| P1: submission errors show browser/parser wording without clear recovery | Checkout/contact with interrupted replies or HTML 503 responses. | French error guidance, focused error message, retained form values and unchanged idempotency key on retry. Tests persist the first request before dropping its response, then verify the real retry returns the same reference. |
| P2: quote confirmation disappears on refresh | `/merci` removed the session reference immediately. | Keep only the validated non-personal reference for the tab session; refresh regression added. |

Inventory: all 28 editorial routes captured at 390/768/1280px, with scrolling to load lazy imagery: zero horizontal overflow and zero broken visible images. Ignored artifacts: `.ui-review-artifacts/report.json` and route/width PNGs. Manual visual inspection covered mobile product, professional, collection, contact and custom-project families, tablet contact and desktop professional landing. Updated mobile product cards and 320px shop navigation were inspected separately. This is representative visual review, not a claim that every screenshot has final visual approval.

Remaining design acceptance: complete detailed typography/cropping/contrast review across the full inventory, confirm reference photography and real business content with the owner, and obtain visual acceptance. No production service or content was changed.

## Fourth pass — editorial controls and readability, 2026-12-19

| Issue | Evidence / scope | Resolution |
|---|---|---|
| P1: catalogue reader resets on every click and final tab throws | `/catalogue-professionnel`, 390px. Third-pass wrapper used `data-page`, also matched by reader JS; bubbled clicks called `show(0)`. Last tab referenced a nonexistent eighth preview. | Rename presentation wrapper to `data-template`, scope reader buttons to `.reader-index`, test all navigation, last tab, zoom and Escape on mobile/desktop. Keep active mobile tab within horizontal tab strip. |
| P2: mobile catalogue enlargement remains too small to read | Mobile preview fitted the image to roughly the same width as the inline reader. | Added a reading zoom with scrollable image, keyboard panning and an explicit return to the full-page view. |
| P2: faint placeholder text on light forms | Catalogue request, professional sector briefs and product quantity fields reuse dark-form hint color `#b7ad9e` on ivory. | Hints derive from the actual field text color with 85% opacity. Browser check measures contrast against the rendered background across all 28 editorial routes; initial 75% setting measured only 4.35:1 on olive and was corrected. |
| P2: mobile fields use 12–14px text | Product search and reference selection controls at 390px. | At widths up to 800px, editable fields/selects use 16px text and at least 44px height; checkbox/radio dimensions preserved. |
| P2: date icons and small modal buttons are difficult to see/use | Dark contact date inputs use default light color scheme; modal close is 38px and zoom 42px. | Dark native date-control theme in dark contact forms; 44px close/zoom controls and explicit visible keyboard focus. |

Direct browser tests cover reader interaction independently of route loading; the earlier route-only tests did not catch the selector collision. Contact-page specificity also initially kept its muted hint color (3.91:1 after opacity); the final shared selector fixes that override. Final focused checks pass all 28 routes, and light/dark form plus mobile zoom screenshots were inspected. No approved imagery or content changed. All testing uses local isolated data. Generated screenshots: `test-results/catalogue-preview-390.png`, `catalogue-preview-1280.png`, `light-form-controls-mobile.png`, `dark-form-controls-mobile.png` (ignored).

## Fifth pass — professional selections, 2026-12-20

| Issue | Evidence / scope | Resolution |
|---|---|---|
| P1: selected references omitted from enquiry | On product/collection/sector pages the selection buttons and summary live outside the form, but integration queried only inside it. | Read selected buttons at page scope and submit the visible reference summary, including preferences, plus reference IDs. Single-reference pages are normalized to the same boundary. Real stored lead verified through authenticated API. |
| P2: reload silently clears reference choices/preferences | Product pages, selections stored only in page-script memory. | Restore known reference IDs and product preference controls from a tab-scoped, per-page draft; no contact fields or enquiry message are saved. Clear that page draft after successful persistence. Drafts are intentionally separate per route, not a shared cross-page basket. |
| P2: removing an item loses keyboard focus | The legacy handler rebuilds the drawer list and removes the focused button. | After the DOM update, focus the next remaining remove button or the close control when empty. Remove controls have a 44px minimum target. |
| P1: removed quote quantity can block submission or leak into details | Quote wizard keeps hidden quantity controls enabled. | Disable quantities for unselected items and omit disabled/unselected-reference controls from submission. Regression removes a zero-quantity reference, selects another with 18 pieces, and verifies successful submission contains only the chosen reference. |

Evidence: `test-results/professional-selection-mobile.png` (ignored) visually inspected. Focused tests verify reload, preference restoration, contact non-retention, removal/empty-state focus, successful draft clearing, and actual persisted reference names/preferences. Initial focus implementation ran before legacy removal; moved restoration to the next animation frame and reran successfully. No production data or services used.

## Sixth pass — shared professional project, 2026-12-20

The owner requested one selection across pages. Product families, collection detail aliases and professional sector cards now refer to the same selected references. Collection-level interests remain distinct from individual references. “Mon projet” is available throughout the editorial site, with editable quantities, removal, an empty-state discovery link and a direct quote link. Existing per-page drafts migrate once without restoring removed items. The quote wizard shows selections made elsewhere, including collection interests not represented in its own cards. Contact forms and catalogue requests do not consume the project; successful quote persistence does.

Actual browser checks cover cross-page additions/deduplication, quantity editing/reload, removal, retry after a service failure, stored lead references/preferences, draft clearing and the independent custom-creation brief. Mobile/tablet/desktop drawer evidence is captured locally. Drawer focus loss caused by a legacy delegated click handler was reproduced and fixed by keeping removal events within the shared component. Final verification and PR references are recorded in TESTS.md/TASKS.md. Remaining visual/content acceptance is still open.

## Seventh pass — mobile navigation, touch targets and hero contrast, 2026-12-20

| Issue | Reproduction | Correction |
|---|---|---|
| P2: utility bar adds an awkward extra row | `/produits`, 390px; 114px tall after the shared project is inserted. | Short mobile labels retain full accessible names/destinations. Bar is 52px tall with 44px controls at 320/390/768px. Render the project control with the page and reuse it when ready, avoiding insertion-driven height changes. |
| P2: undersized reference/reset/project controls | `/produits` reference buttons about 20px, reset about 24px; header project buttons 38px; quote step buttons about 37px. | All visible editorial mobile buttons have at least 44×44px targets. Retest filtering, reset, detail selection and keyboard dismissal. |
| P1: hero text fades into light photographs | Spa/reseller mobile metadata measured about 1.4–1.6:1 and large titles 2.4–2.7:1; 1024px titles also failed. Desktop right-hand metadata/captions measured as low as 1.48:1. | Stronger responsive overlays and local dark caption backgrounds preserve the source images while improving readability. Tests sample the rendered background inside actual text boxes, with text temporarily transparent; thresholds remain 4.5:1 for ordinary text and 3:1 for large headings. |

The all-route local interaction audit found no missing hash destinations, unnamed visible buttons or clipped text. Inspected updated mobile product/spa layouts and expanded sector visual review. This is technical/readability verification, not owner approval of reference imagery or final art direction. No production services, business content or catalogue facts were changed. Final evidence is recorded in TESTS.md and the PR.

The final pass also found small active tabs, collection navigation, project counts and timeline dates using the display accent at only 4.26:1 on ivory. A deeper clay is now used for these small labels and related hover states; the large heading accent remains unchanged. All-route small-text contrast checks were added. All six sector tab/keyboard/quick-brief handoffs were exercised successfully without submitting enquiries.

## Eighth pass — professional discovery and contact, 2026-12-20

Professionnels: reduced the oversized introduction while preserving serif/clay art direction; added immediate enquiry and sector anchors; use two columns on tablets, one on phones and three on wide screens. Image proportions and card footers are aligned, with one divider and a visible whole-card keyboard focus. Inspection confirmed existing cards already linked their images and titles; those destinations/content are preserved.

Collections: replace the tablet's single wide column with two columns, consistent image proportions and no staggered tablet margins. Desktop staggered composition and independent project buttons remain.

Contact: add a direct writing shortcut, reduce tablet heading size and place the form before supporting information in document order. Desktop retains the sidebar on the left; mobile users reach the form first without scrolling past the archive photograph. No contact content, legal facts or business data was invented.

Actual Chromium screenshots inspected at 390/768/1280px (ignored `.ui-review-artifacts/`); professional navigation also checked at 320/1024px. Browser checks cover both intro anchors, card keyboard navigation, tablet column alignment, project controls and contact form visibility after its shortcut. Local page-error/console warning check on Professionnels returned none. Final artistic/content acceptance remains the owner's; reference imagery is still explicitly labelled.

## Ninth pass — retail layouts, 2026-12-21

Actual local shop/product/cart/checkout screenshots at 320/390/768/1280px showed uneven product action baselines, a narrow product-information column and cart names squeezed alongside quantity controls on phones. Product cards now align prices/actions without truncating CMS copy. Detail photography and buying information have balanced columns and a smaller, wrapping heading. Narrow cart rows give product names the full width, then place quantity/removal controls together. Checkout uses paired fields on wider screens, full-width address/notes/consent and a clear coordinates heading. Narrow navigation uses a balanced two-column arrangement at 320px.

No catalogue facts, reference imagery, totals, submission logic or customer data changed. Existing reserve space for nearby add-to-cart feedback remains. Before/after full-page evidence is ignored in `.ui-review-artifacts/retail-{before,after}-*.png`; representative cart/detail/shop/checkout screenshots were inspected. The new browser check covers detail layout, narrow cart titles, quantity retention, checkout keyboard order and overflow across four widths; existing end-to-end tests verify real fictional order persistence and recovery.

## Final visual inventory — 2026-12-21

Reviewed the homepage, all six sector pages (hotels/riads, restaurants, spas, events, businesses, resellers), professional catalogue, custom creations and both receipt routes at **320, 768 and 1280px**. Captured full-page screenshots with lazy images loaded; inspected mobile/tablet/desktop overview sheets and representative lower-page forms. Local ignored evidence: `.ui-review-artifacts/final-*.png`, `desktop-sheet-*.png`, `mobile-sectors-sheet.png`, `tablet-review-sheet.png`, and `final-audit.json`.

No horizontal overflow or missing visible image was found in these 33 route/viewport combinations. Two automated candidates were inspected: the homepage's rotated decorative arrow extends 3px past its button content box without cutting text; the catalogue's unused, hidden zoom-dialog image has no source until opened. Neither is a broken visible page element. The catalogue reader/zoom and all six sector contrast/interaction checks remain covered by the browser suite. Supporting forms, footer spacing and heading wraps were reviewed; the custom form fits at 320px.

One real issue was corrected: a direct visit to `/merci` showed a thank-you heading and checkmark without a saved enquiry. The server now renders a neutral “Votre projet” state, no checkmark, and a direct quote-form action. Only the tab's saved successful receipt restores the confirmation heading, mark and reference. Invalid or unavailable storage leaves the neutral presentation. A browser test checks direct visits across three widths and with JavaScript disabled; the existing real enquiry/admin test verifies the successful receipt and persisted lead.

No further blocking layout issue was found in this review scope. **This is engineering verification, not owner approval of the artistic direction, photography or factual content.** Reference photos and demo products remain labelled; real product data, final imagery, legal/business details and launch approval remain owner prerequisites. Cloudflare is still preparation-only under the $0 scope.
