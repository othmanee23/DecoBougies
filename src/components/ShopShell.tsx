import React from 'react'
import Link from 'next/link'
export function ShopShell({children}:{children:React.ReactNode}){return <>
<link rel="stylesheet" href="/pages/shop.css"/>
<header className="shop-header"><Link href="/" className="shop-brand" style={{display:"flex",gap:10,alignItems:"center"}}><img src="/media/dc1ee5c82db2d82eba5a.webp" width="30" height="43" alt=""/><span>Déco Bougies<small>MARRAKECH / MAROC</small></span></Link><nav aria-label="Navigation"><Link href="/boutique">Boutique</Link><Link href="/panier">Panier</Link><Link href="/journal">Journal</Link><Link href="/professionnels">Professionnels ↗</Link></nav></header>
<main className="shop-wrap">{children}</main>
<footer className="shop-foot"><span>Une lumière. Une empreinte.</span><Link href="/contact">Contact</Link><Link href="/mentions-legales">Mentions légales</Link><Link href="/politique-confidentialite">Confidentialité</Link></footer>
</>}
