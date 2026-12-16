import path from 'node:path'
import { rmSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { extractPageSections } from '../../src/lib/sanitize-page-html'

export default async function globalSetup() {
  const databaseURL = pathToFileURL(path.join(os.tmpdir(), 'deco-bougies-playwright-test-ci.db')).href
  if (!databaseURL.includes('playwright-test') || process.env.DB_DRIVER === 'postgres' || process.env.NODE_ENV === 'production') {
    throw new Error('E2E setup requires its isolated local SQLite database.')
  }

  process.env.DB_DRIVER = 'sqlite'
  process.env.DATABASE_URL = databaseURL
  process.env.PAYLOAD_SECRET = 'playwright-only-secret-not-for-production'
  process.env.SITE_URL = 'http://127.0.0.1:3107'
  process.env.ENABLE_ORDERS = 'true'
  process.env.ENABLE_LEADS = 'true'
  process.env.LEGAL_READY = 'false'
  process.env.ALLOW_LOCAL_SQLITE = 'true'
  process.env.DEMO_MODE = 'false'
  Object.assign(process.env, { NODE_ENV: 'development' })

  const dbPath = path.resolve(databaseURL.slice('file:'.length))
  rmSync(dbPath, { force: true })
  rmSync(`${dbPath}-shm`, { force: true })
  rmSync(`${dbPath}-wal`, { force: true })

  const { cms } = await import('../../src/lib/payload')
  const payload = await cms()

  const legacyPages = JSON.parse(readFileSync(new URL('../../src/content/pages.json', import.meta.url), 'utf8')) as Record<string, { title: string; body: string }>
  for (const [pagePath, page] of Object.entries(legacyPages)) {
    if (pagePath === '/404') continue
    await payload.create({
      collection: 'legacy-pages',
      overrideAccess: true,
      data: { title: page.title, path: pagePath, content: extractPageSections(page.body).map((section) => ({ blockType: 'v4Markup' as const, ...section })) },
    })
  }

  for (const [name, slug, sku, priceMinor] of [
    ['E2E Candle Alpha', 'e2e-candle-alpha', 'E2E-ALPHA', 12000],
    ['E2E Candle Beta', 'e2e-candle-beta', 'E2E-BETA', 4500],
  ] as const) {
    await payload.create({
      collection: 'products',
      overrideAccess: true,
      data: {
        name,
        slug: `${slug}-${randomUUID().slice(0, 8)}`,
        sku: `${sku}-${randomUUID().slice(0, 8)}`,
        family: 'decoratives',
        priceMinor,
        maxPerOrder: 10,
        active: true,
        description: 'Produit fictif réservé aux tests navigateur locaux.',
      },
    })
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    overrideAccess: true,
    data: {
      tagline: 'Une lumière. Une empreinte.',
      navigation: [
        { label: 'Les espaces', url: '/professionnels' },
        { label: 'Les objets', url: '/produits' },
        { label: 'Les collections', url: '/collections' },
        { label: 'Contact', url: '/contact' },
      ],
      shopNavigation: [
        { label: 'Boutique', url: '/boutique' },
        { label: 'Panier', url: '/panier' },
        { label: 'Journal', url: '/journal' },
        { label: 'Professionnels ↗', url: '/professionnels' },
      ],
      footerLinks: [
        { label: 'Contact', url: '/contact' },
        { label: 'Mentions légales', url: '/mentions-legales' },
        { label: 'Confidentialité', url: '/politique-confidentialite' },
        { label: 'Le journal', url: '/journal' },
        { label: 'Plan du site', url: '/plan-du-site' },
      ],
      seo: { titleSuffix: 'Déco Bougies', description: 'Créations artisanales de bougies et objets de lumière à Marrakech, Maroc.' },
    },
  })

  await payload.destroy()
}
