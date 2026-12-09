import { ShopShell } from '@/components/ShopShell'
import { Boutique } from '@/components/Commerce'
import { retailProducts } from '@/lib/products'
import { live,siteUrl } from '@/lib/site'
import Link from 'next/link'
import type { RetailProduct } from '@/lib/products'
import type { Metadata } from 'next'
export const dynamic='force-dynamic'
export async function generateMetadata():Promise<Metadata>{let available=false;try{available=(await retailProducts()).length>0}catch{};const index=live&&available&&process.env.ENABLE_ORDERS==='true';return {title:'Boutique de bougies artisanales | Déco Bougies',description:'Découvrez les bougies et objets de lumière disponibles pour les particuliers.',robots:{index,follow:live},...(index?{alternates:{canonical:siteUrl+'/boutique'}}:{})}}
export default async function Page(){
 let products:RetailProduct[]|null=null
 try{products=await retailProducts()}catch{}
 return products
  ? <ShopShell><Boutique products={products}/></ShopShell>
  : <ShopShell><h1>Boutique.</h1><p>Catalogue momentanément indisponible.</p><Link href="/produits">Découvrir les familles de créations ↗</Link></ShopShell>
}
