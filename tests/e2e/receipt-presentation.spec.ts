import { expect, test } from '@playwright/test'

test('quotation receipt stays neutral without a saved request, including server-only rendering', async ({ page, browser }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/merci')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Votreprojet.')
    await expect(page.locator('.art .number')).toBeHidden()
    await expect(page.getByRole('status')).toContainText('Aucune confirmation')
    await expect(page.getByRole('link', { name: 'Présenter mon projet' })).toHaveAttribute('href', '/demander-un-devis')
    await page.screenshot({ path: `test-results/quote-receipt-empty-${width}.png`, fullPage: true })
  }
  await page.evaluate(() => sessionStorage.setItem('deco-lead-receipt', 'invalid-reference'))
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Votreprojet.')
  await expect(page.locator('.art .number')).toBeHidden()
  const context = await browser.newContext({ javaScriptEnabled: false })
  const plain = await context.newPage()
  await plain.goto(new URL('/merci', page.url()).href)
  await expect(plain.getByRole('heading', { level: 1 })).toHaveText('Votreprojet.')
  await expect(plain.locator('.art .number')).toBeHidden()
  await context.close()
})
