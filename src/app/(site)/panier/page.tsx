import { ShopShell } from '@/components/ShopShell'
import { CartOrCheckout } from '@/components/Commerce'
export const metadata={title:'Panier | Déco Bougies',description:'Consultez et modifiez votre sélection avant de transmettre votre demande à Déco Bougies.',robots:{index:false,follow:true}}
export default function Page(){return <ShopShell><CartOrCheckout checkout={false}/></ShopShell>}
