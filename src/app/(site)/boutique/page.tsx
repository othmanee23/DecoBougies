import { ShopShell } from '@/components/ShopShell'
import { Boutique } from '@/components/Commerce'
import { retailProducts } from '@/lib/products'
import { live,siteUrl } from '@/lib/site'
import type { Metadata } from 'next'
export const dynamic='force-dynamic'
export async function generateMetadata():Promise<Metadata>{let available=false;try{available=(await retailProducts()).length>0}catch{};const index=live&&available&&process.env.ENABLE_ORDERS==='true';return {title:'Boutique de bougies artisanales | Déco Bougies',description:'Découvrez les bougies et objets de lumière disponibles pour les particuliers.',robots:{index,follow:live},...(index?{alternates:{canonical:siteUrl+'/boutique'}}:{})}}
export default async function Page(){try{return <ShopShell><Boutique products={await retailProducts()}/></ShopShell>}catch{return <ShopShell><h1>Boutique.</h1><p>Catalogue momentanément indisponible.</p><a href="/produits">Découvrir les familles de créations ↗</a></ShopShell>}}
