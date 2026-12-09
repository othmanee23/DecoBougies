import { live,siteUrl } from '@/lib/site'
export const dynamic='force-dynamic'
export function GET(){return new Response('User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n'+(live?'Sitemap: '+siteUrl+'/sitemap.xml\n':''),{headers:{'Content-Type':'text/plain; charset=utf-8'}})}
