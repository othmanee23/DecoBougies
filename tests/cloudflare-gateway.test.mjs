import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleRequest, PREVIEW_HOST } from '../deployment/cloudflare/gateway.mjs'
const password = 'fictional-preview-password-only-for-tests'
const url = `https://${PREVIEW_HOST}`
const request = (path = '/', auth = true) => new Request(url + path, { headers: auth ? { authorization: 'Basic ' + btoa('deco:' + password) } : {} })
function environment(fetch = async () => new Response('app')) {
  let calls = 0
  const env = { PREVIEW_PASSWORD: password, APP: {
    idFromName(name) { assert.equal(name, 'deco-bougies-singleton'); return name },
    get() { calls++; return { fetch } },
  } }
  return { env, calls: () => calls }
}
test('admin setup rejects anonymous, invalid-host and missing-secret requests without waking a container', async () => {
  const { env, calls } = environment()
  assert.equal((await handleRequest(request('/admin', false), env)).status, 401)
  assert.equal((await handleRequest(request('/%61dmin/create-first-user', false), env)).status, 401)
  assert.equal((await handleRequest(request('/api/users/first-register', false), env)).status, 401)
  assert.equal((await handleRequest(new Request('https://unapproved.invalid/'), env)).status, 421)
  assert.equal((await handleRequest(request('/admin'), { ...env, PREVIEW_PASSWORD: '' })).status, 503)
  assert.equal((await handleRequest(request('/admin'), { ...env, PREVIEW_PASSWORD: 'a'.repeat(40) })).status, 401)
  assert.equal(calls(), 0)
})
test('public browsing needs no credentials while submissions remain disabled at the edge', async () => {
  const { env, calls } = environment()
  for (const path of ['/', '/professionnels', '/boutique', '/api/store/products', '/api/media/file/catalogue.webp']) {
    const response = await handleRequest(request(path, false), { ...env, PREVIEW_PASSWORD: '' })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('www-authenticate'), null)
  }
  for (const path of ['/api/store/leads', '/api/store/orders']) {
    assert.equal((await handleRequest(new Request(url + path, { method: 'POST' }), env)).status, 503)
  }
  assert.equal((await handleRequest(new Request(url + '/', { method: 'POST' }), env)).status, 401)
  assert.equal(calls(), 5)
})
test('robots stays noindex and does not start a paid container', async () => {
  const { env, calls } = environment()
  const response = await handleRequest(request('/robots.txt', false), env)
  assert.match(await response.text(), /Disallow: \//)
  assert.equal(response.status, 200)
  assert.equal(calls(), 0)
})
test('authenticated preview preserves requests and cookies but strips preview authorization and caching', async () => {
  const { env, calls } = environment(async forwarded => {
    assert.equal(forwarded.headers.get('authorization'), null)
    assert.equal(forwarded.headers.get('x-forwarded-proto'), 'https')
    assert.equal(forwarded.headers.get('x-forwarded-host'), PREVIEW_HOST)
    assert.equal(forwarded.headers.get('cookie'), 'payload-token=fictional')
    assert.equal(await forwarded.text(), 'submission')
    return new Response('saved', { status: 201, headers: { 'Set-Cookie': 'payload-token=updated; Secure; HttpOnly', 'Cache-Control': 'public, max-age=3600' } })
  })
  const incoming = new Request(url + '/api/users/login', { method: 'POST', headers: { authorization: 'Basic ' + btoa('deco:' + password), cookie: 'payload-token=fictional' }, body: 'submission' })
  const response = await handleRequest(incoming, env)
  assert.equal(response.status, 201)
  assert.match(response.headers.get('set-cookie'), /HttpOnly/)
  assert.match(response.headers.get('cache-control'), /no-store/)
  assert.match(response.headers.get('x-robots-tag'), /noindex/)
  assert.equal(calls(), 1)
})
test('startup failures do not leak backend details or retry a write', async () => {
  let attempts = 0
  const { env } = environment(async () => { attempts++; throw new Error('secret-backend-address') })
  const response = await handleRequest(new Request(url + '/api/users/login', {
    method: 'POST', headers: { authorization: 'Basic ' + btoa('deco:' + password) }, body: 'fictional',
  }), env)
  assert.equal(response.status, 503)
  assert.equal(attempts, 1)
  assert.ok(!(await response.text()).includes('secret-backend-address'))
})
