import { ShopShell } from '@/components/ShopShell'
import { CartOrCheckout,Receipt } from '@/components/Commerce'
export const metadata={title:'Panier | Déco Bougies',robots:{index:false,follow:true}}
export default function Page(){return <ShopShell><CartOrCheckout checkout={false}/></ShopShell>}
