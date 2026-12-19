import React from 'react'
import Link from 'next/link'
import {getSiteSettings} from '@/lib/site-settings'
import {ShopNavigation} from '@/components/ShopNavigation'
export async function ShopShell({children}:{children:React.ReactNode}){const settings=await getSiteSettings();return <>
<link rel="stylesheet" href="/pages/shop.css"/>
<a className="db-skip-link" href="#shop-main">Aller au contenu</a>
<header className="shop-header"><Link href="/" className="shop-brand" style={{display:"flex",gap:10,alignItems:"center"}}><img src="/media/dc1ee5c82db2d82eba5a.webp" width="30" height="43" alt=""/><span>Déco Bougies<small>MARRAKECH / MAROC</small></span></Link><ShopNavigation links={settings.shopNavigation}/></header>
<main id="shop-main" tabIndex={-1} className="shop-wrap">{children}</main>
<footer className="shop-foot"><span>{settings.tagline}</span>{settings.footerLinks.map((item)=><Link href={item.url} key={`${item.url}-${item.label}`}>{item.label}</Link>)}</footer>
</>}
