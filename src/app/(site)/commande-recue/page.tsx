import { ShopShell } from '@/components/ShopShell'
import { CartOrCheckout,Receipt } from '@/components/Commerce'
export const metadata={title:'Commande reçue | Déco Bougies',robots:{index:false,follow:true}}
export default function Page(){return <ShopShell><Receipt/></ShopShell>}
