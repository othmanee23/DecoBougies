import React from 'react'
export function ShopShell({children}:{children:React.ReactNode}){return <>
<link rel="stylesheet" href="/pages/shop.css"/>
<header className="shop-header"><a href="/" className="shop-brand" style={{display:"flex",gap:10,alignItems:"center"}}><img src="/media/dc1ee5c82db2d82eba5a.webp" width="30" height="43" alt=""/><span>Déco Bougies<small>MARRAKECH / MAROC</small></span></a><nav aria-label="Navigation"><a href="/boutique">Boutique</a><a href="/panier">Panier</a><a href="/professionnels">Professionnels ↗</a></nav></header>
<main className="shop-wrap">{children}</main>
<footer className="shop-foot"><span>Une lumière. Une empreinte.</span><a href="/contact">Contact</a><a href="/mentions-legales">Mentions légales</a><a href="/politique-confidentialite">Confidentialité</a></footer>
</>}
