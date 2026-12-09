/** Catalogue de test : interdit hors environnement SQLite local explicitement dédié. */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
if(process.env.DEMO_MODE!=='true'||process.env.DB_DRIVER!=='sqlite'||process.env.DATABASE_URL!=='file:./deco-demo.db'||process.env.SITE_URL!=='http://localhost:3000'||process.env.SITE_INDEXABLE!=='false'||process.env.LEGAL_READY!=='false'||process.env.NODE_ENV==='production'){
 throw Error('Seed bloqué : utilisez la configuration .env de démonstration créée par npm run setup:local.')
}
if(!process.env.PAYLOAD_SECRET||process.env.PAYLOAD_SECRET.length<32)throw Error('PAYLOAD_SECRET local manquant ou trop court.')
Object.assign(process.env,{NODE_ENV:'development'})
const {cms}=await import('../src/lib/payload')
const payload=await cms()
const entries=[
 {name:'DÉMO — Bougie pilier ivoire',slug:'demo-bougie-pilier',sku:'DEMO-PILIER',family:'decoratives' as const,priceMinor:12500,image:'5662af963e76f050f554.webp',alt:'Référence visuelle d’une bougie pilier ivoire'},
 {name:'DÉMO — Bougie en contenant',slug:'demo-bougie-contenant',sku:'DEMO-CONTENANT',family:'contenants' as const,priceMinor:18000,image:'a0f10798d86b0dcb236c.webp',alt:'Référence visuelle de contenants sculptés'},
 {name:'DÉMO — Bougie flottante',slug:'demo-bougie-flottante',sku:'DEMO-FLOTTANTE',family:'flottantes' as const,priceMinor:4500,image:'2d5b3d69a01c3d033b4a.webp',alt:'Référence visuelle de bougies flottantes'},
 {name:'DÉMO — Photophore ajouré',slug:'demo-photophore',sku:'DEMO-PHOTOPHORE',family:'photophores' as const,priceMinor:22000,image:'108a24fe76aa0ae98c00.webp',alt:'Image d’archive d’un photophore ajouré'},
]
for(const entry of entries){
 const exists=await payload.find({collection:'products',where:{sku:{equals:entry.sku}},limit:1,overrideAccess:true})
 if(exists.docs.length){console.log('Déjà présent : '+entry.sku);continue}
 const media=await payload.create({collection:'media',data:{alt:entry.alt+' — démonstration uniquement'},filePath:path.join(root,'public','media',entry.image),overrideAccess:true})
 const {image,...product}=entry
 await payload.create({collection:'products',data:{...product,photo:media.id,description:'Produit de démonstration pour tester le panier et le checkout. Prix fictif, disponibilité et caractéristiques non contractuelles.',maxPerOrder:20,active:true},overrideAccess:true})
 console.log('Ajouté : '+entry.name)
}
console.log('Catalogue de démonstration prêt. Lancez npm run dev, puis /boutique. Créez votre compte admin à /admin.')
process.exit(0)
