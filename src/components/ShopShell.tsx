import React from 'react'
import Link from 'next/link'
import {getSiteSettings} from '@/lib/site-settings'
export async function ShopShell({children}:{children:React.ReactNode}){const settings=await getSiteSettings();return <>
<link rel="stylesheet" href="/pages/shop.css"/>
<header className="shop-header"><Link href="/" className="shop-brand" style={{display:"flex",gap:10,alignItems:"center"}}><img src="/media/dc1ee5c82db2d82eba5a.webp" width="30" height="43" alt=""/><span>Déco Bougies<small>MARRAKECH / MAROC</small></span></Link><nav aria-label="Navigation">{settings.shopNavigation.map((item)=><Link href={item.url} key={`${item.url}-${item.label}`}>{item.label}</Link>)}</nav></header>
<main className="shop-wrap">{children}</main>
<footer className="shop-foot"><span>{settings.tagline}</span>{settings.footerLinks.map((item)=><Link href={item.url} key={`${item.url}-${item.label}`}>{item.label}</Link>)}</footer>
</>}
