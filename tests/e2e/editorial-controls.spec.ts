import { expect, test } from '@playwright/test'
import pageContent from '../../src/content/pages.json' with { type: 'json' }

test('catalogue reader keeps the selected page through navigation, zoom and keyboard dismissal', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/catalogue-professionnel')
    const tabs = page.locator('.reader-index button')
    await expect(tabs).toHaveCount(7)
    await expect(tabs.nth(0)).toHaveAttribute('aria-pressed', 'true')
    await page.locator('#next').click()
    await expect(page.locator('#reader-label')).toHaveText('Aperçu 2 / 7 · Page 3 sur 14')
    await expect(tabs.nth(1)).toHaveAttribute('aria-pressed', 'true')
    for (let index = 2; index < 7; index++) await page.locator('#next').click()
    await expect(page.locator('#next')).toBeDisabled()
    await expect(page.locator('#reader-label')).toHaveText('Aperçu 7 / 7 · Page 12 sur 14')
    await expect(tabs.nth(6)).toBeInViewport()
    await expect(page.locator('#reader-image')).toHaveAttribute('alt', 'Sur mesure — page 12 du catalogue professionnel')
    await page.locator('#reader-zoom').click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('#preview-title')).toHaveText('Sur mesure — Page 12')
    await expect(page.locator('#preview-image')).toHaveAttribute('alt', 'Sur mesure')
    await page.getByRole('button', { name: 'Agrandir pour lire', exact: true }).click()
    const viewport = page.getByRole('region', { name: 'Page du catalogue' })
    await expect(viewport).toBeFocused()
    if (width === 390) {
      expect(await viewport.evaluate(el => el.scrollWidth)).toBeGreaterThan(await viewport.evaluate(el => el.clientWidth))
      await page.keyboard.press('ArrowRight')
      await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
    }
    await page.screenshot({ path: `test-results/catalogue-preview-${width}.png` })
    await page.getByRole('button', { name: 'Afficher la page entière' }).click()
    expect(await viewport.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(await viewport.evaluate(el => el.clientWidth))
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).not.toBeVisible()
    await expect(page.locator('#reader-zoom')).toBeFocused()
    await expect(page.locator('#reader-label')).toHaveText('Aperçu 7 / 7 · Page 12 sur 14')
    await page.locator('#prev').click()
    await expect(page.locator('#reader-label')).toHaveText('Aperçu 6 / 7 · Page 10 sur 14')
    for (const index of [0, 3, 6]) {
      await tabs.nth(index).click()
      await expect(page.locator('#reader-label')).toContainText(`Aperçu ${index + 1} / 7`)
      await expect(tabs.nth(index)).toHaveAttribute('aria-pressed', 'true')
    }
  }
  expect(errors).toEqual([])
})

test('editorial mobile form hints remain readable and controls fit the viewport', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const route of Object.keys(pageContent)) {
    await page.goto(route)
    const failures = await page.locator('[data-template] input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]),[data-template] select,[data-template] textarea').evaluateAll(elements => {
      const rgb = (value: string) => (value.match(/[\d.]+/g) || []).slice(0, 3).map(Number)
      const luminance = (color: number[]) => color.map(value => { const v = value / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0)
      return elements.filter(el => el.getBoundingClientRect().width > 0).flatMap(el => {
        const problems: string[] = [], style = getComputedStyle(el), rect = el.getBoundingClientRect()
        if (parseFloat(style.fontSize) < 16) problems.push('text below 16px')
        if (rect.height < 44) problems.push('control below 44px')
        if (el.getAttribute('placeholder')) {
          let ancestor: Element | null = el, background = ''
          while (ancestor) {
            background = getComputedStyle(ancestor).backgroundColor
            if (background !== 'transparent' && !background.endsWith(', 0)')) break
            ancestor = ancestor.parentElement
          }
          const hint = getComputedStyle(el, '::placeholder'), bg = rgb(background), fg = rgb(hint.color)
          const alpha = Number(hint.opacity)
          const blended = fg.map((channel, i) => channel * alpha + bg[i] * (1 - alpha))
          const a = luminance(blended), b = luminance(bg), contrast = (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
          if (!Number.isFinite(contrast) || contrast < 4.5) problems.push(`placeholder contrast ${contrast.toFixed(2)}`)
        }
        return problems.map(problem => `${el.id || el.tagName}: ${problem}`)
      })
    })
    expect(failures, route).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(390)
  }
  await page.goto('/produits')
  await expect(page.locator('#date')).toHaveCSS('color-scheme', 'dark')
  await page.locator('#date').fill('2027-02-15')
  await expect(page.locator('#date')).toHaveValue('2027-02-15')
  await page.locator('#date').scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'test-results/dark-form-controls-mobile.png' })
  await page.goto('/catalogue-professionnel')
  await page.locator('#person').scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'test-results/light-form-controls-mobile.png' })
})
