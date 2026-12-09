import path from 'node:path'
import { rmSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

export default async function globalSetup() {
  const databaseURL = process.env.DATABASE_URL || 'file:./playwright-test.db'
  if (!databaseURL.includes('playwright-test') || process.env.DB_DRIVER === 'postgres' || process.env.NODE_ENV === 'production') {
    throw new Error('E2E setup requires its isolated local SQLite database.')
  }

  process.env.DB_DRIVER = 'sqlite'
  process.env.DATABASE_URL = databaseURL
  process.env.PAYLOAD_SECRET = 'playwright-only-secret-not-for-production'
  process.env.SITE_URL = 'http://127.0.0.1:3000'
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

  await payload.destroy()
}
