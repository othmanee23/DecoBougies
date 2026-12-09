import { withPayload } from '@payloadcms/next/withPayload'
export default withPayload({
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/media/:path*', headers: [{ key:'Cache-Control', value:'public, max-age=31536000, immutable' }] },
      { source: '/admin/:path*', headers: [{ key:'X-Robots-Tag', value:'noindex, nofollow' },{key:'Cache-Control',value:'private, no-store'}] },
      { source: '/api/:path*', headers: [{ key:'X-Robots-Tag', value:'noindex, nofollow' }] },
      { source: '/:path*', headers: [{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'}] },
    ]
  },
})
