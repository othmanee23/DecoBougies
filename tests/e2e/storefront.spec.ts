import { expect, test } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'

const pageContent = JSON.parse(readFileSync(new URL('../../src/content/pages.json', import.meta.url), 'utf8')) as Record<string, unknown>

test('B2C multi-product cart, reload, server-side checkout, admin login and order visibility', async ({ page }) => {
  await page.goto('/boutique')
  const alpha = page.locator('article').filter({ hasText: 'E2E Candle Alpha' })
  const beta = page.locator('article').filter({ hasText: 'E2E Candle Beta' })
  await alpha.getByRole('button', { name: /Ajouter au panier/ }).click()
  await beta.getByRole('button', { name: /Ajouter au panier/ }).click()

  await page.goto('/panier')
  const alphaQuantity = page.getByRole('spinbutton', { name: 'Quantité E2E Candle Alpha' })
  await alphaQuantity.fill('2')
  await expect(page.getByRole('complementary')).toContainText('285,00')
  await page.reload()
  await expect(alphaQuantity).toHaveValue('2')
  const betaRow = page.locator('.shop-row').filter({ hasText: 'E2E Candle Beta' })
  await betaRow.getByRole('button', { name: 'Retirer' }).click()
  await expect(betaRow).toHaveCount(0)
  await page.goto('/boutique')
  await page.locator('article').filter({ hasText: 'E2E Candle Beta' }).getByRole('button', { name: /Ajouter au panier/ }).click()

  await page.goto('/checkout')
  const name = page.getByLabel('Nom complet *')
  await page.getByRole('button', { name: /Envoyer ma commande/ }).click()
  expect(await name.evaluate((element: HTMLInputElement) => element.validity.valueMissing)).toBe(true)

  await name.fill('Client E2E')
  await page.getByLabel('Numéro WhatsApp *').fill('+212612345678')
  await page.getByLabel('Ville *').fill('Casablanca')
  await page.getByLabel('Adresse de livraison *').fill('Adresse fictive réservée au test')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: /Envoyer ma commande/ }).click()
  await expect(page).toHaveURL(/commande-recue/)
  const receiptText = await page.getByText(/DB-[0-9A-F]{16}/).textContent()
  const reference = receiptText?.match(/DB-[0-9A-F]{16}/)?.[0]
  expect(reference).toMatch(/DB-[0-9A-F]{16}/)
  await page.goto('/panier')
  await expect(page.getByText('Votre panier est vide.')).toBeVisible()

  await page.goto('/admin')
  await expect(page).toHaveURL(/admin\/create-first-user/)
  await page.getByLabel(/Email/).fill('qa-admin@example.invalid')
  await page.locator('input[name="password"]').fill('Playwright-only-Password-123!')
  const validationResponse = page.waitForResponse((response) => response.url().includes('/admin/create-first-user') && response.request().method() === 'POST')
  await page.locator('input[name="confirm-password"]').fill('Playwright-only-Password-123!')
  expect((await validationResponse).ok()).toBe(true)
  const firstRegister = page.waitForResponse((response) => response.url().includes('/api/users/first-register'))
  await page.getByRole('button', { name: /^Create$/i }).click()
  const registrationResponse = await firstRegister
  expect(registrationResponse.status(), await registrationResponse.text()).toBe(200)
  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByRole('button', { name: 'Catalogue' })).toBeVisible()
  await page.goto('/admin/logout')
  await page.goto('/admin/login')
  await page.getByLabel(/Email/).fill('qa-admin@example.invalid')
  await page.locator('input[name="password"]').fill('Playwright-only-Password-123!')
  const loginResponse = page.waitForResponse((response) => response.url().includes('/api/users/login'))
  await page.getByRole('button', { name: /Login/i }).click()
  const authResponse = await loginResponse
  expect(authResponse.ok()).toBe(true)
  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByRole('button', { name: 'Catalogue' })).toBeVisible()
  await page.goto('/admin/collections/orders')
  await expect(page.getByText(reference!, { exact: false }).first()).toBeVisible()
  await page.getByRole('link', { name: new RegExp(reference!) }).click()
  await page.getByRole('main').getByRole('combobox').first().click()
  await page.getByText('Contactée', { exact: true }).click()
  await page.getByRole('button', { name: /^Save$/i }).click()
  await expect(page.getByText('Contactée', { exact: true }).first()).toBeVisible()

  await page.goto('/admin/collections/products/create')
  await page.locator('input[name="name"]').fill('E2E Admin Product')
  await page.locator('input[name="slug"]').fill('e2e-admin-product')
  await page.locator('input[name="sku"]').fill('E2E-ADMIN-001')
  await page.getByRole('combobox').click()
  await page.getByText('decoratives', { exact: true }).click()
  await page.getByRole('spinbutton', { name: /Prix en centimes de MAD/ }).fill('19900')
  await page.getByRole('checkbox', { name: 'Active' }).check()
  await page.getByRole('button', { name: /^Save$/i }).click()
  await expect(page.getByText('E2E Admin Product').first()).toBeVisible()
  await page.goto('/admin/collections/products')
  await page.getByRole('link', { name: 'E2E Admin Product' }).click()
  await page.locator('textarea[name="description"]').fill('Description mise à jour depuis l’administration.')
  await page.getByRole('button', { name: /^Save$/i }).click()
  await expect(page.locator('textarea[name="description"]')).toHaveValue('Description mise à jour depuis l’administration.')
  await page.goto('/boutique')
  await expect(page.locator('article').filter({ hasText: 'E2E Admin Product' })).toBeVisible()

  await page.goto('/admin/collections/media/create')
  const uploadName = `e2e-reference-${randomUUID()}.webp`
  await page.locator('input[type="file"]').setInputFiles({
    name: uploadName,
    mimeType: 'image/webp',
    buffer: readFileSync(new URL('../../public/media/dc1ee5c82db2d82eba5a.webp', import.meta.url)),
  })
  await page.locator('input[name="alt"]').fill('Visuel de test E2E')
  await page.getByRole('button', { name: /^Save$/i }).click()
  await expect(page.getByRole('heading', { name: uploadName })).toBeVisible()
  await expect(page.locator('input[name="alt"]')).toHaveValue('Visuel de test E2E')
})

test('B2B quote form stores a distinct lead and confirms it', async ({ page }) => {
  await page.goto('/#contact')
  await page.getByLabel('Nom *').fill('Client E2E')
  await page.getByLabel('Entreprise *').fill('Entreprise fictive E2E')
  await page.getByLabel('E-mail *').fill('qa@example.invalid')
  await page.getByLabel('Secteur').selectOption({ label: 'Hôtels & riads' })
  await page.getByLabel('Quelques mots sur votre projet *').fill('Demande professionnelle fictive pour test navigateur.')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: /Envoyer la demande/ }).click()
  await expect(page).toHaveURL(/merci/)
  await expect(page.getByRole('status')).toContainText(/PR-[0-9A-F]{16}/)

  await page.goto('/admin/login')
  await page.getByLabel(/Email/).fill('qa-admin@example.invalid')
  await page.locator('input[name="password"]').fill('Playwright-only-Password-123!')
  await page.getByRole('button', { name: /Login/i }).click()
  await expect(page).toHaveURL(/\/admin$/)
  await page.goto('/admin/collections/leads')
  await expect(page.getByText('Entreprise fictive E2E').first()).toBeVisible()
})

test('public routes return the branded page and unknown paths return a real 404', async ({ page }) => {
  const editorialRoutes = Object.keys(pageContent).filter((route) => route !== '/404')
  for (const route of [...editorialRoutes, '/boutique', '/panier', '/checkout']) {
    const response = await page.goto(route)
    expect(response?.status(), route).toBe(200)
    await expect(page.locator('h1').first(), route).toBeVisible()
  }

  const missing = await page.goto('/route-e2e-inexistante')
  expect(missing?.status()).toBe(404)
  await expect(page.getByText(/hors du cadre/)).toBeVisible()
})

test('mobile homepage fits the viewport and exposes meaningful image alternatives', async ({ page }) => {
  await page.goto('/')
  const heroHeading = page.getByRole('heading', { level: 1, name: /Une lumière/ })
  await expect(heroHeading).toBeVisible()
  await expect.poll(() => heroHeading.evaluate((heading) => getComputedStyle(heading).color)).toBe('rgb(244, 239, 230)')
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.hero-center h1')!).opacity === '1')
  await page.screenshot({ path: 'test-results/home-desktop.png' })
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    const layout = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }))
    expect(layout.content, `${width}px viewport`).toBeLessThanOrEqual(layout.viewport)
    if (width === 390) await page.screenshot({ path: 'test-results/home-mobile.png' })
  }
  const missingAlternatives = await page.locator('main img').evaluateAll((images) =>
    images.filter((image) => !image.getAttribute('alt')?.trim() && !image.closest('[aria-hidden="true"]')).length,
  )
  expect(missingAlternatives).toBe(0)
})

test('local indexing stays disabled and keyboard focus remains visible', async ({ page }) => {
  const robots = await page.request.get('/robots.txt')
  expect(await robots.text()).toContain('Disallow: /admin/')
  expect(await robots.text()).not.toContain('Sitemap:')

  await page.goto('/')
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
  await page.keyboard.press('Tab')
  const focused = page.locator(':focus')
  await expect(focused).toBeVisible()
  expect(await focused.evaluate((element) => element.matches('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'))).toBe(true)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
  expect(await page.locator('.hero-center h1').evaluate((element) => getComputedStyle(element).animationName)).toBe('none')
  expect(await page.locator('.hero-scene .frame').first().evaluate((element) => getComputedStyle(element).transitionDuration)).toBe('0s')
})

test('checkout rejects a stale cart product and disables submission', async ({ page }) => {
  await page.goto('/checkout')
  await page.evaluate(() => localStorage.setItem('deco-cart-v1', JSON.stringify([{ id: 'missing-e2e-product', quantity: 1 }])))
  await page.reload()
  await expect(page.locator('.shop-summary p[role="alert"]')).toContainText('Un article n’est plus disponible')
  await expect(page.getByRole('button', { name: /Envoyer ma commande/ })).toBeDisabled()
})
