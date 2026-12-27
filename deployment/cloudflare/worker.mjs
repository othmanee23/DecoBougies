import { DurableObject } from 'cloudflare:workers'
import { handleRequest, PREVIEW_HOST } from './gateway.mjs'

export class DecoApp extends DurableObject {
  starting
  portReady = false
  constructor(ctx, env) {
    super(ctx, env)
    if (ctx.container?.running) ctx.blockConcurrencyWhile(() => ctx.container.setInactivityTimeout(60000))
  }
  async ready() {
    const container = this.ctx.container
    if (container.running && this.portReady) return
    if (!container.running) {
      this.portReady = false
      const env = JSON.parse(this.env.RUNTIME_CONFIG)
      if (env.SITE_URL !== `https://${PREVIEW_HOST}` || env.DB_DRIVER !== 'postgres'
        || env.MEDIA_STORAGE !== 's3' || env.SITE_INDEXABLE !== 'false'
        || env.ENABLE_ORDERS !== 'false' || env.ENABLE_LEADS !== 'false') throw new Error('Invalid protected runtime configuration')
      container.start({ image: container.images.base, instance: 'basic', enableInternet: true, env })
    }
    await container.setInactivityTimeout(60000)
    const port = container.getTcpPort(3000)
    for (let i = 0; i < 90; i++) {
      try {
        const response = await port.fetch('http://container/api/store/products', { signal: AbortSignal.timeout(1000) })
        await response.body?.cancel()
        if (response.ok) { this.portReady = true; return }
      } catch { /* Retry readiness only, never retry writes. */ }
      await scheduler.wait(500)
    }
    throw new Error('Container startup timed out')
  }
  async fetch(request) {
    this.starting ??= this.ready().finally(() => { this.starting = undefined })
    await this.starting
    const url = new URL(request.url)
    url.protocol = 'http:'
    url.host = 'container'
    const forwarded = new Request(url, request)
    // Keep the external host for Next.js origin validation and absolute links.
    forwarded.headers.set('host', PREVIEW_HOST)
    return this.ctx.container.getTcpPort(3000).fetch(forwarded)
  }
}
const worker = { fetch: handleRequest }
export default worker
