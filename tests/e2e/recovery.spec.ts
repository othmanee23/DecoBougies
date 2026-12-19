import { expect, test } from '@playwright/test'

test('catalogue retry preserves the cart and a lost order response can be retried safely', async ({ page }) => {
  await page.goto('/boutique')
  await page.locator('article').filter({ hasText: 'E2E Candle Alpha' }).getByRole('button', { name: /Ajouter au panier/ }).click()
  await page.route('**/api/store/products', route => route.abort('failed'))
  await page.goto('/checkout')
  await expect(page.locator('.shop-notice [role="alert"]')).toContainText('Votre panier est conservé')
  await page.unroute('**/api/store/products')
  await page.getByRole('button', { name: /Réessayer le chargement/ }).click()
  await page.getByLabel('Nom complet *').fill('Client reprise fictif')
  await page.getByLabel('Numéro WhatsApp *').fill('+212612345678')
  await page.getByLabel('Ville *').fill('Marrakech')
  await page.getByLabel('Adresse de livraison *').fill('Adresse fictive de recette locale')
  await page.getByRole('checkbox').check()

  const requestIds: string[] = []
  let persistedReference = ''
  await page.route('**/api/store/orders', async route => {
    requestIds.push(route.request().postDataJSON().requestId)
    if (requestIds.length === 1) {
      const response = await route.fetch() // Really persist, then simulate a lost response.
      expect(response.status()).toBe(201)
      persistedReference = (await response.json()).reference
      await route.abort('failed')
    } else await route.continue()
  })
  await page.getByRole('button', { name: /Envoyer ma commande/ }).click()
  const error = page.locator('.shop-notice[role="alert"]')
  await expect(error).toContainText('La connexion a été interrompue')
  await expect(error).toBeFocused()
  await expect(page.getByLabel('Nom complet *')).toHaveValue('Client reprise fictif')
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('deco-cart-v1')!))).toHaveLength(1)
  const retry = page.waitForResponse(response => response.url().endsWith('/api/store/orders') && response.request().method() === 'POST')
  await page.getByRole('button', { name: /Envoyer ma commande/ }).click()
  expect((await retry).status()).toBe(200)
  await expect(page).toHaveURL(/commande-recue/)
  await expect(page.getByText(persistedReference, { exact: true })).toBeVisible()
  expect(requestIds).toHaveLength(2)
  expect(requestIds[1]).toBe(requestIds[0])
})

test('enquiry failures keep entered details and recover after HTML errors or a lost response', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/contact')
  await page.getByLabel('Nom *', { exact: true }).fill('Client contact fictif')
  await page.getByLabel('Adresse e-mail *').fill('recovery@example.invalid')
  await page.getByLabel('Sujet *').selectOption({ label: 'Question générale' })
  await page.getByLabel('Votre message *').fill('Message fictif pour vérifier la reprise après une interruption.')
  await page.locator('#db-consent').check()
  const ids: string[] = []
  let reference = ''
  await page.route('**/api/store/leads', async route => {
    ids.push(route.request().postDataJSON().requestId)
    if (ids.length === 1) await route.fulfill({ status: 503, contentType: 'text/html', body: '<h1>Service unavailable</h1>' })
    else if (ids.length === 2) {
      const response = await route.fetch()
      expect(response.status()).toBe(201)
      reference = (await response.json()).reference
      await route.abort('failed')
    } else await route.continue()
  })
  const send = page.getByRole('button', { name: /Envoyer mon message/ })
  await send.click()
  const result = page.locator('.db-lead-result')
  await expect(result).toContainText('Le service est momentanément indisponible')
  await expect(result).toBeFocused()
  await expect(page.getByLabel('Nom *', { exact: true })).toHaveValue('Client contact fictif')
  await send.click()
  await expect(result).toContainText('La connexion a été interrompue')
  await page.screenshot({ path: 'test-results/contact-retry-mobile.png' })
  const retry = page.waitForResponse(response => response.url().endsWith('/api/store/leads') && response.request().method() === 'POST')
  await send.click()
  expect((await retry).status()).toBe(200)
  await expect(result).toContainText(reference)
  expect(ids).toHaveLength(3)
  expect(new Set(ids).size).toBe(1)
})

test('homepage discovery links open their pages and narrow layouts support keyboard navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Hôtels & riads ↗', exact: true })).toHaveAttribute('href', '/professionnels/hotels-riads')
  await expect(page.locator('.collection-item').filter({ hasText: 'Matières' })).toHaveAttribute('href', '/collections/matieres')
  await page.getByRole('button', { name: '03 Bougies flottantes ↗', exact: true }).click()
  await expect(page.locator('#object-cta')).toHaveAttribute('href', '/produits/bougies-flottantes')
  await page.locator('#object-cta').click()
  await expect(page).toHaveURL(/\/produits\/bougies-flottantes$/)
  for (const route of ['/produits', '/boutique', '/panier']) {
    await page.goto(route)
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  }
  await expect(page.locator('.shop-header a[aria-current="page"]')).toHaveText('Panier')
  await page.goto('/produits')
  const cards = page.locator('article.item')
  const first = await cards.nth(0).boundingBox()
  const second = await cards.nth(1).boundingBox()
  expect(second!.y).toBeGreaterThan(first!.y + first!.height)
  await page.goto('/sur-mesure')
  await page.locator('#wizard-next').click()
  await expect(page.getByRole('heading', { name: 'Qu’aimeriez-vous personnaliser ?' })).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Qu’aimeriez-vous personnaliser ?' })).toBeInViewport()
})
