# Performance report

Updated: 2026-12-14

## Local lab sample

The Playwright Chromium performance probe ran against the local Next.js development server at a 1280×800 viewport (HeadlessChrome 159.0.8154.6, Node 22.23.5). The initial sample recorded LCP 72 ms, CLS 0.0000, DOMContentLoaded 41.8 ms and load 116 ms. A rerun after the production build recorded LCP 80 ms, CLS 0.0000, DOMContentLoaded 43.2 ms and load 115.2 ms. A final run with lead retry protection recorded LCP 72 ms, CLS 0.0000, DOMContentLoaded 44.2 ms and load 116.7 ms. The article CMS/browser run recorded LCP 72 ms, CLS 0.0000, DOMContentLoaded 42.9 ms and load 117.3 ms. The later order-filter suite recorded LCP 72 ms, CLS 0.0000, DOMContentLoaded 56.5 ms and load 116.5 ms; the responsive-route suite recorded LCP 80 ms, CLS 0.0000, DOMContentLoaded 42.3 ms and load 115.9 ms. The latest full E2E run with dynamic public routes recorded LCP 72 ms, CLS 0.0000, DOMContentLoaded 40.4 ms and load 115.7 ms. None of the runs observed an Event Timing entry at or above 16 ms.

These are synthetic localhost diagnostics. It does not represent production network conditions, a Lighthouse score, field Core Web Vitals, or a reliable INP measurement. See `tests/e2e/performance.spec.ts` and the Playwright result attachment for the probe.

## Remaining measurements

- Run Lighthouse on representative production-build routes and a real approved staging deployment.
- Measure field Core Web Vitals after deployment and sufficient traffic.
- Recheck image delivery, font loading, client JavaScript and mobile network behavior against the selected host/CDN.

No production URL, hosting provider, or field data was available for this report.
