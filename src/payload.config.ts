import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig, type CollectionConfig, type Access } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'
import { STATUSES, LABELS, validTransition } from './lib/domain.mjs'
const dirname=path.dirname(fileURLToPath(import.meta.url))
const role=(user:unknown)=>user&&typeof user==='object'&&'role' in user?(user as {role?:unknown}).role:null
const hasRole=(user:unknown,roles:string[])=>roles.includes(String(role(user)))
const admin:Access=({req})=>hasRole(req.user,['admin'])
const catalogueStaff:Access=({req})=>hasRole(req.user,['admin','catalogue'])
const commerceStaff:Access=({req})=>hasRole(req.user,['admin','commerce'])
const deny:Access=()=>false
const Users:CollectionConfig={slug:'users',auth:true,admin:{useAsTitle:'email',group:'Administration',defaultColumns:['email','role','updatedAt']},access:{read:admin,create:admin,update:admin,delete:admin},fields:[{name:'role',type:'select',required:true,defaultValue:'admin',index:true,options:[{label:'Administrateur',value:'admin'},{label:'Catalogue',value:'catalogue'},{label:'Commerce',value:'commerce'}]}]}
const Categories:CollectionConfig={slug:'categories',labels:{singular:'Catégorie',plural:'Catégories'},admin:{group:'Catalogue',useAsTitle:'name',defaultColumns:['name','slug','active','sortOrder']},access:{read:({req})=>hasRole(req.user,['admin','catalogue'])||{active:{equals:true}},create:catalogueStaff,update:catalogueStaff,delete:catalogueStaff},fields:[
 {name:'name',type:'text',required:true},{name:'slug',type:'text',required:true,unique:true,index:true,validate:(v:unknown)=>typeof v==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)||'Slug en minuscules et tirets requis'},{name:'description',type:'textarea'},{name:'active',type:'checkbox',defaultValue:false,index:true},{name:'sortOrder',label:'Ordre d’affichage',type:'number',defaultValue:0}
]}
const Collections:CollectionConfig={slug:'collections',labels:{singular:'Collection de produits',plural:'Collections de produits'},admin:{group:'Catalogue',useAsTitle:'name',defaultColumns:['name','slug','active','sortOrder']},access:{read:({req})=>hasRole(req.user,['admin','catalogue'])||{active:{equals:true}},create:catalogueStaff,update:catalogueStaff,delete:catalogueStaff},fields:[
 {name:'name',type:'text',required:true},{name:'slug',type:'text',required:true,unique:true,index:true,validate:(v:unknown)=>typeof v==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)||'Slug en minuscules et tirets requis'},{name:'description',type:'textarea'},{name:'active',type:'checkbox',defaultValue:false,index:true},{name:'sortOrder',label:'Ordre d’affichage',type:'number',defaultValue:0}
]}
const Products:CollectionConfig={slug:'products',labels:{singular:'Produit',plural:'Produits'},admin:{group:'Catalogue',useAsTitle:'name',defaultColumns:['name','sku','priceMinor','active','maxPerOrder']},access:{read:({req})=>hasRole(req.user,['admin','catalogue'])||{active:{equals:true}},create:catalogueStaff,update:catalogueStaff,delete:catalogueStaff},fields:[
 {name:'name',type:'text',required:true},{name:'slug',type:'text',required:true,unique:true,index:true,validate:(v:unknown)=>typeof v==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)||'Slug en minuscules et tirets requis'},{name:'sku',type:'text',required:true,unique:true,index:true},{name:'description',type:'textarea'},{name:'family',type:'select',required:true,options:['decoratives','contenants','flottantes','photophores']},{name:'category',type:'relationship',relationTo:'categories',index:true},{name:'collections',type:'relationship',relationTo:'collections',hasMany:true},{name:'priceMinor',label:'Prix en centimes de MAD (ex. 12000 = 120 MAD)',type:'number',required:true,min:1,max:100000000,validate:(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>0||'Prix entier positif requis'},{name:'maxPerOrder',label:'Quantité maximale par commande',type:'number',min:1,max:99,defaultValue:99,validate:(v:unknown)=>v===undefined||v===null||Number.isInteger(v)||'Quantité entière requise'},{name:'active',type:'checkbox',defaultValue:false,index:true},{name:'photo',type:'upload',relationTo:'media'},{name:'alt',type:'text'}]}
const Media:CollectionConfig={slug:'media',admin:{group:'Catalogue'},upload:{staticDir:path.resolve(dirname,'../media-uploads'),mimeTypes:['image/jpeg','image/png','image/webp','image/avif'],imageSizes:[{name:'card',width:640,height:640,fit:'inside',withoutEnlargement:true},{name:'large',width:1280,height:1280,fit:'inside',withoutEnlargement:true}]},access:{read:()=>true,create:catalogueStaff,update:catalogueStaff,delete:catalogueStaff},fields:[{name:'alt',type:'text',required:true}]}
const readonly={readOnly:true} as const
const Orders:CollectionConfig={slug:'orders',labels:{singular:'Commande',plural:'Commandes'},admin:{group:'Commerce',useAsTitle:'reference',defaultColumns:['reference','status','customer.name','customer.city','subtotalMinor','createdAt']},access:{read:commerceStaff,create:deny,update:commerceStaff,delete:deny},hooks:{beforeChange:[({data,operation,originalDoc,req})=>{
  if(operation==='create'){data.status='new';data.history=[{status:'new',at:new Date().toISOString(),actor:'checkout'}]}
  else {
    for(const key of ['reference','requestId','customer','lines','subtotalMinor','currency','consentAt'])if(originalDoc) data[key]=originalDoc[key]
    if(originalDoc){const next=data.status??originalDoc.status;if(!validTransition(originalDoc.status,next))throw new Error('Transition de statut non autorisée.');data.history=next!==originalDoc.status?[...(originalDoc.history??[]),{status:next,at:new Date().toISOString(),actor:String(req.user?.id??'admin')}]:originalDoc.history}
  }return data
}]},fields:[
 {name:'reference',type:'text',required:true,unique:true,admin:readonly},{name:'requestId',type:'text',required:true,unique:true,admin:{hidden:true}},{name:'status',type:'select',required:true,defaultValue:'new',index:true,options:STATUSES.map(v=>({label:LABELS[v as keyof typeof LABELS],value:v}))},
 {name:'customer',type:'group',admin:readonly,fields:[{name:'name',type:'text',required:true},{name:'phone',type:'text',required:true},{name:'email',type:'email'},{name:'city',type:'text',required:true},{name:'address',type:'textarea',required:true},{name:'notes',type:'textarea'}]},
 {name:'whatsapp',type:'ui',admin:{components:{Field:'@/components/WhatsAppField#WhatsAppField'}}},
 {name:'lines',type:'array',required:true,admin:readonly,fields:[{name:'productId',type:'text',required:true},{name:'sku',type:'text',required:true},{name:'name',type:'text',required:true},{name:'quantity',type:'number',required:true},{name:'unitMinor',type:'number',required:true},{name:'lineMinor',type:'number',required:true}]},
 {name:'subtotalMinor',label:'Sous-total produits (centimes MAD)',type:'number',required:true,admin:readonly},{name:'currency',type:'text',defaultValue:'MAD',admin:readonly},{name:'deliveryMinor',label:'Livraison confirmée (centimes MAD)',type:'number',min:0},{name:'internalNotes',label:'Notes internes',type:'textarea'},{name:'consentAt',type:'date',required:true,admin:readonly},{name:'history',type:'array',admin:readonly,fields:[{name:'status',type:'text'},{name:'at',type:'date'},{name:'actor',type:'text'}]}]}
const Leads:CollectionConfig={slug:'leads',labels:{singular:'Demande',plural:'Demandes B2B / contact'},admin:{group:'Commerce',useAsTitle:'reference',defaultColumns:['reference','kind','name','company','status','createdAt']},access:{read:commerceStaff,create:deny,update:commerceStaff,delete:deny},fields:[{name:'reference',type:'text',unique:true,required:true,admin:readonly},{name:'requestId',type:'text',unique:true,admin:{hidden:true}},{name:'kind',type:'select',options:['quote','catalogue','contact'],required:true},{name:'name',type:'text',required:true},{name:'company',type:'text'},{name:'email',type:'email',required:true},{name:'phone',type:'text'},{name:'source',type:'text'},{name:'details',type:'json',required:true},{name:'consentAt',type:'date',required:true},{name:'status',type:'select',options:['new','contacted','quoted','won','lost','closed'],defaultValue:'new'},{name:'internalNotes',type:'textarea'}]}
const local=process.env.DB_DRIVER!=='postgres'
if(process.env.NODE_ENV==='production'&&process.env.DB_DRIVER!=='postgres'&&process.env.ALLOW_LOCAL_SQLITE!=='true')throw new Error('Production: configurez PostgreSQL.')
export default buildConfig({
 secret:process.env.PAYLOAD_SECRET||'',
 db:local?sqliteAdapter({client:{url:process.env.DATABASE_URL||'file:./deco-local.db'}}):postgresAdapter({pool:{connectionString:process.env.DATABASE_URL||''}}),
 editor:lexicalEditor(),sharp,admin:{user:'users',importMap:{baseDir:dirname},meta:{titleSuffix:' | Déco Bougies'}},
 collections:[Users,Categories,Collections,Products,Media,Orders,Leads],
 typescript:{outputFile:path.resolve(dirname,'payload-types.ts')},
})
