import { expect, test } from '@playwright/test'

test('retail layouts keep product actions, cart controls and checkout fields accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/boutique')
  const alpha = page.locator('.shop-card').filter({ hasText: 'E2E Candle Alpha' })
  const detail = await alpha.getByRole('heading').getByRole('link').getAttribute('href')
  await alpha.getByRole('button', { name: /Ajouter au panier/ }).click()
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(detail!)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('E2E Candle Alpha')
    const photo = await page.locator('.shop-detail-layout .shop-photo').boundingBox()
    const title = await page.locator('h1').boundingBox()
    expect(photo!.width).toBeGreaterThan(100)
    if (width > 850) expect(title!.x).toBeGreaterThan(photo!.x + photo!.width)
    else expect(title!.y).toBeGreaterThan(photo!.y + photo!.height)
    await page.getByRole('link', { name: /Voir mon panier/ }).click()
    const row = page.locator('.shop-row').first()
    const quantity = row.getByRole('spinbutton')
    await expect(quantity).toHaveValue('1')
    if (width <= 530) {
      const name = await row.locator('strong').boundingBox()
      const controls = await row.locator('.shop-quantity').boundingBox()
      expect(controls!.y).toBeGreaterThan(name!.y + name!.height)
    }
    await page.getByRole('link', { name: /Continuer ma commande/ }).click()
    await expect(page.getByRole('heading', { name: 'Vos coordonnées' })).toBeVisible()
    const name = page.getByLabel('Nom complet *')
    await name.focus()
    await page.keyboard.press('Tab')
    await expect(page.getByLabel('Numéro WhatsApp *')).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.screenshot({ path: `test-results/retail-checkout-${width}.png`, fullPage: true })
  }
})
