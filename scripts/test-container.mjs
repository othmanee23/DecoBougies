/** Local smoke test only: fixed disposable PostgreSQL endpoint, no production env files. */
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
const name = `deco-container-smoke-${process.pid}`
const origin = 'http://127.0.0.1:3217'
function docker(args) {
  const result = spawnSync('docker', args, { encoding: 'utf8', timeout: 60000 })
  if (result.status !== 0) throw new Error(`Docker step failed: ${args[0]}`)
  return result.stdout.trim()
}
const env = {
  DATABASE_URL: 'postgresql://postgres:local-storage-test-only@host.docker.internal:55439/deco_test',
  PAYLOAD_SECRET: 'fictional-container-smoke-secret-123456789',
  SITE_URL: 'https://preview.invalid', S3_ENDPOINT: 'https://storage.invalid',
  S3_REGION: 'eu-west-1', S3_BUCKET: 'deco-container-smoke',
  S3_ACCESS_KEY_ID: 'fictional', S3_SECRET_ACCESS_KEY: 'fictional',
}
async function ready() {
  for (let attempt = 0; attempt < 45; attempt++) {
    try { const r = await fetch(`${origin}/api/store/products`, { signal: AbortSignal.timeout(2000) }); if (r.status === 200) return }
    catch { /* Allow the server time to boot. */ }
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  throw new Error('Container failed to serve the real PostgreSQL catalogue')
}
try {
  docker(['run', '-d', '--platform', 'linux/amd64', '--name', name,
    '-p', '127.0.0.1:3217:3000', ...Object.entries(env).flatMap(([k,v])=>['-e',`${k}=${v}`]),
    'deco-bougies:preview'])
  await ready()
  for (const path of ['/', '/boutique', '/admin', '/robots.txt']) {
    const response = await fetch(origin + path, { signal: AbortSignal.timeout(30000) })
    assert.equal(response.status, 200, path)
    if (path === '/') assert.match(await response.text(), /noindex/)
  }
  const privateResponse = await fetch(`${origin}/api/orders`, { signal: AbortSignal.timeout(10000) })
  assert.ok([401,403].includes(privateResponse.status), 'Private orders must remain inaccessible')
  assert.equal((await fetch(`${origin}/no-such-page-container-smoke`)).status, 404)
  const first = await (await fetch(`${origin}/api/store/products`)).json()
  docker(['restart', name]); await ready()
  assert.deepEqual(await (await fetch(`${origin}/api/store/products`)).json(), first)
  const inspection = JSON.parse(docker(['inspect', name]))[0]
  assert.equal(inspection.Config.User, 'node')
  assert.equal(docker(['exec',name,'sh','-c','find /app -name ".env*" -o -name "*.db"']), '')
  console.log('PASS: container routes, PostgreSQL catalogue, private order access, noindex, 404, restart, non-root user and no env/database files')
  console.log('S3 credentials are fictional; this smoke test does not verify remote uploads.')
} finally {
  spawnSync('docker', ['rm','-f',name], {stdio:'ignore',timeout:30000})
}
