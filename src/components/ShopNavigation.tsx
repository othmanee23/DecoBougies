'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { SiteLink } from '@/lib/site-settings'

export function ShopNavigation({ links }: { links: SiteLink[] }) {
  const path = usePathname()
  return <nav aria-label="Navigation principale">{links.map(item => <Link
    href={item.url}
    key={`${item.url}-${item.label}`}
    aria-current={path === item.url ? 'page' : path.startsWith(item.url + '/') ? 'location' : undefined}
  >{item.label}</Link>)}</nav>
}
