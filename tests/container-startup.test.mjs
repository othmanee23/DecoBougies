import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'

const entrypoint = new URL('../deployment/container-entrypoint.mjs', import.meta.url)
const baseline = {
  DB_DRIVER: 'postgres', MEDIA_STORAGE: 's3', DATABASE_URL: 'postgresql://localhost/deco_test',
  PAYLOAD_SECRET: 'fictional-container-test-secret-1234567890', SITE_URL: 'https://preview.invalid',
  S3_ENDPOINT: 'https://storage.invalid', S3_REGION: 'test', S3_BUCKET: 'test',
  S3_ACCESS_KEY_ID: 'fictional', S3_SECRET_ACCESS_KEY: 'fictional',
}
for (const [label, changes, expected] of [
  ['missing secrets', { PAYLOAD_SECRET: '' }, 'Missing required'],
  ['SQLite runtime', { DB_DRIVER: 'sqlite' }, 'Invalid container'],
  ['local build override', { ALLOW_LOCAL_SQLITE: 'true' }, 'Invalid container'],
  ['HTTP site', { SITE_URL: 'http://preview.invalid' }, 'requires PostgreSQL'],
  ['malformed secret URL', { DATABASE_URL: 'DO-NOT-LOG-THIS-CREDENTIAL' }, 'requires PostgreSQL'],
]) {
  test(`container rejects ${label} before starting the server`, () => {
    const result = spawnSync(process.execPath, [entrypoint.pathname], {
      env: { ...baseline, ...changes }, encoding: 'utf8', timeout: 5000,
    })
    assert.equal(result.status, 1)
    assert.ok(result.stderr.includes(expected))
    assert.ok(!result.stderr.includes('DO-NOT-LOG-THIS-CREDENTIAL'))
    assert.ok(!result.stderr.includes(baseline.PAYLOAD_SECRET))
  })
}
