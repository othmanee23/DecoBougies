import { withPayload } from '@payloadcms/next/withPayload'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.dirname(fileURLToPath(import.meta.url))

export default withPayload({
  output: process.env.CONTAINER_BUILD === 'true' ? 'standalone' : undefined,
  experimental: process.env.CONTAINER_BUILD === 'true' ? { cpus: 2 } : undefined,
  distDir: process.env.E2E_NEXT_DIST === 'true' ? '.next-e2e' : '.next',
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root: projectRoot },
  async headers() {
    return [
      { source: '/media/:path*', headers: [{ key:'Cache-Control', value:'public, max-age=31536000, immutable' }] },
      { source: '/admin/:path*', headers: [{ key:'X-Robots-Tag', value:'noindex, nofollow' },{key:'Cache-Control',value:'private, no-store'}] },
      { source: '/api/:path*', headers: [{ key:'X-Robots-Tag', value:'noindex, nofollow' }] },
      { source: '/:path*', headers: [{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'}] },
    ]
  },
})
