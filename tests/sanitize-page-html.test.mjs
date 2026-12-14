import test from 'node:test'
import assert from 'node:assert/strict'
import { sanitizePageHtml } from '../src/lib/sanitize-page-html.ts'
import { productionEnvironmentErrors } from '../src/lib/server-environment.ts'
import { blockedProductionEmailAdapter } from '../src/lib/production-email-adapter.ts'

test('V4 page markup keeps layout hooks while removing executable markup', () => {
  const result = sanitizePageHtml('<section id="hero" class="hero" data-mode="v4"><h1>Artisanat</h1><script>alert(1)</script><img src="/a.webp" onerror="alert(1)"><a href="javascript:alert(1)" onclick="alert(2)">Voir</a></section>')
  assert.match(result, /class="hero"/)
  assert.match(result, /data-mode="v4"/)
  assert.match(result, /<h1>Artisanat<\/h1>/)
  assert.doesNotMatch(result, /<script|onerror|onclick|javascript:/i)
})

test('non-string CMS content is rejected', () => {
  assert.equal(sanitizePageHtml({ html: '<script>x</script>' }), '')
})

test('approved page forms retain layout but cannot post to an arbitrary target', () => {
  const result = sanitizePageHtml('<form id="brief" action="https://attacker.invalid"><input name="email"><button>Envoyer</button></form>')
  assert.match(result, /<form id="brief">/)
  assert.match(result, /<input name="email">/)
  assert.doesNotMatch(result, /attacker\.invalid/)
})

test('approved legacy scripts retain their sanitized field identifiers', () => {
  const result = sanitizePageHtml('<button id="reset"></button><button id="submit"></button><input id="target"><input id="location">')
  assert.match(result, /id="reset"/)
  assert.match(result, /id="submit"/)
  assert.match(result, /id="target"/)
  assert.doesNotMatch(result, /id="location"/)
})

test('production server requires PostgreSQL, a strong secret and the approved HTTPS origin', () => {
  const errors = productionEnvironmentErrors({ NODE_ENV: 'production' })
  assert.equal(errors.length, 4)
  assert.ok(errors.some((error) => error.includes('DB_DRIVER')))
  assert.ok(errors.some((error) => error.includes('DATABASE_URL')))
  assert.ok(errors.some((error) => error.includes('PAYLOAD_SECRET')))
  assert.ok(errors.some((error) => error.includes('SITE_URL')))
  assert.deepEqual(productionEnvironmentErrors({ NODE_ENV: 'production', DB_DRIVER: 'postgres', DATABASE_URL: 'postgresql://db.example.invalid/app', PAYLOAD_SECRET: 'x'.repeat(40), SITE_URL: 'https://shop.example.invalid' }), [])
  assert.deepEqual(productionEnvironmentErrors({ NODE_ENV: 'production', NEXT_PHASE: 'phase-production-build', ALLOW_LOCAL_SQLITE: 'true' }), [])
})

test('production email adapter rejects reset delivery without logging submitted tokens', async () => {
  const adapter = blockedProductionEmailAdapter({ payload: {} })
  await assert.rejects(adapter.sendEmail({ to: 'qa@example.invalid', subject: 'Reset', text: 'secret-reset-token' }), (error) => {
    assert.match(error.message, /not configured/)
    assert.doesNotMatch(error.message, /secret-reset-token/)
    return true
  })
})
