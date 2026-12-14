import { ShopShell } from '@/components/ShopShell'
import { Receipt } from '@/components/Commerce'
export const metadata={title:'Commande reçue | Déco Bougies',description:'Confirmation privée de votre demande de commande auprès de Déco Bougies.',robots:{index:false,follow:true}}
export default function Page(){return <ShopShell><Receipt/></ShopShell>}
