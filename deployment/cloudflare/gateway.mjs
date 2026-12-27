export const PREVIEW_HOST = 'deco-bougies-preview.othmane-dev.workers.dev'
const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
}
export function privateResponse(body, status, extra = {}) {
  return new Response(body, { status, headers: { ...headers, ...extra } })
}
export async function gate(request, env) {
  const url = new URL(request.url)
  if (url.hostname !== PREVIEW_HOST) return privateResponse('Unknown host', 421)
  if (url.protocol !== 'https:') return privateResponse('HTTPS required', 400)
  // Crawlers and liveness checks must never wake the paid container.
  if (url.pathname === '/robots.txt') return privateResponse('User-agent: *\nDisallow: /\n', 200, { 'Content-Type': 'text/plain' })
  let path
  try { path = decodeURIComponent(url.pathname).replace(/\/{2,}/g, '/') }
  catch { return privateResponse('Invalid path', 400) }
  if (['/api/store/orders', '/api/store/leads'].includes(path)) {
    return privateResponse(JSON.stringify({ error: 'Les demandes en ligne ne sont pas encore disponibles.' }), 503, { 'Content-Type': 'application/json' })
  }
  const publicApi = (path === '/api/store/products' || path.startsWith('/api/media/file/'))
    && ['GET', 'HEAD'].includes(request.method)
  const administration = path === '/admin' || path.startsWith('/admin/')
    || ((path === '/api' || path.startsWith('/api/')) && !publicApi)
  // Protect first-user setup and CMS writes while the storefront is public.
  const protectedWrite = !['GET', 'HEAD', 'OPTIONS'].includes(request.method) && !publicApi
  if (!administration && !protectedWrite) return null
  if (!env.PREVIEW_PASSWORD || env.PREVIEW_PASSWORD.length < 32) return privateResponse('Preview unavailable', 503)
  const supplied = request.headers.get('authorization') || ''
  const expected = 'Basic ' + btoa('deco:' + env.PREVIEW_PASSWORD)
  const hash = async value => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
  const [a, b] = await Promise.all([hash(supplied), hash(expected)])
  let different = 0
  for (let i = 0; i < a.length; i++) different |= a[i] ^ b[i]
  if (different) return privateResponse('Private preview — sign in', 401, { 'WWW-Authenticate': 'Basic realm="Deco Bougies preview", charset="UTF-8"' })
  return null
}
export async function handleRequest(request, env) {
  const rejection = await gate(request, env)
  if (rejection) return rejection
  const forwarded = new Request(request)
  forwarded.headers.delete('authorization')
  forwarded.headers.set('x-forwarded-host', PREVIEW_HOST)
  forwarded.headers.set('x-forwarded-proto', 'https')
  try {
    // All paths/users share exactly one instance; never derive an ID from input.
    const app = env.APP.get(env.APP.idFromName('deco-bougies-singleton'))
    const result = await app.fetch(forwarded)
    const response = new Response(result.body, result)
    for (const [name, value] of Object.entries(headers)) response.headers.set(name, value)
    return response
  } catch {
    return privateResponse('Le site démarre. Veuillez réessayer dans quelques instants.', 503, { 'Retry-After': '10', 'Content-Type': 'text/plain; charset=utf-8' })
  }
}
