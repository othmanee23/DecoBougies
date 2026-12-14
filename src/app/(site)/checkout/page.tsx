import { ShopShell } from '@/components/ShopShell'
import { CartOrCheckout } from '@/components/Commerce'
export const metadata={title:'Finaliser ma demande | Déco Bougies',description:'Transmettez les informations nécessaires à votre demande de commande. Le paiement et la livraison sont confirmés ensuite.',robots:{index:false,follow:true}}
export default function Page(){return <ShopShell><CartOrCheckout checkout={true}/></ShopShell>}
