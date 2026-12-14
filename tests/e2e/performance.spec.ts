import { expect, test } from '@playwright/test'

declare global {
  interface Window {
    __localLabMetrics: { lcp: number; cls: number; eventDurations: number[] }
  }
}

test('captures local Chromium paint, layout-shift and interaction timing samples', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0, eventDurations: [] as number[] }
    window.__localLabMetrics = metrics
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.lcp = Math.max(metrics.lcp, entry.startTime)
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean }
        if (!shift.hadRecentInput) metrics.cls += shift.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.eventDurations.push(entry.duration)
    }).observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit & { durationThreshold: number })
  })

  const navigationResponse = await page.goto('/')
  expect(navigationResponse?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1, name: /Une lumière/ })).toBeVisible()
  await page.waitForLoadState('networkidle')
  await page.getByRole('link', { name: 'Les objets' }).first().click()
  await expect(page).toHaveURL(/\/produits$/)

  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    return {
      lcpMs: Number(window.__localLabMetrics.lcp.toFixed(1)),
      cls: Number(window.__localLabMetrics.cls.toFixed(4)),
      longestObservedEventMs: Number(Math.max(0, ...window.__localLabMetrics.eventDurations).toFixed(1)),
      domContentLoadedMs: Number(navigation.domContentLoadedEventEnd.toFixed(1)),
      loadEventMs: Number(navigation.loadEventEnd.toFixed(1)),
      browser: navigator.userAgent,
      viewport: `${innerWidth}x${innerHeight}`,
    }
  })
  expect(metrics.lcpMs).toBeGreaterThan(0)
  expect(metrics.domContentLoadedMs).toBeGreaterThan(0)
  await testInfo.attach('local-lab-metrics.json', { body: JSON.stringify(metrics, null, 2), contentType: 'application/json' })
  console.log(`LOCAL_LAB_METRICS ${JSON.stringify(metrics)}`)
})
