import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {retailProducts} from '@/lib/products'
import {ShopShell} from '@/components/ShopShell'
import {RetailDetail} from '@/components/Commerce'
import {live,siteUrl} from '@/lib/site'
import {cache} from 'react'
export const dynamic='force-dynamic'
const find=cache(async(slug:string)=>(await retailProducts()).find(p=>p.slug===slug))
type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const p=await find(slug);if(!p)return {title:'Produit introuvable | Déco Bougies',robots:{index:false,follow:false}};const index=live&&process.env.ENABLE_ORDERS==='true';return {title:p.name+' | Déco Bougies',description:p.description||'Création Déco Bougies à Marrakech.',robots:{index,follow:live},...(index?{alternates:{canonical:siteUrl+'/boutique/'+slug}}:{})}}
export default async function Page({params}:Props){const {slug}=await params;const p=await find(slug);if(!p)notFound();return <ShopShell><RetailDetail product={p}/>{live&&process.env.ENABLE_ORDERS==='true'&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.name,sku:p.sku,description:p.description,...(p.image?{image:new URL(p.image,siteUrl).href}:{}),offers:{'@type':'Offer',price:(p.priceMinor/100).toFixed(2),priceCurrency:'MAD',url:siteUrl+'/boutique/'+slug}}).replace(/</g,'\\u003c')}}/>}</ShopShell>}
