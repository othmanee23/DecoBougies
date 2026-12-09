export const STATUSES = ['new','contacted','confirmed','preparing','shipped','delivered','cancelled']
export const LABELS = {new:'Nouvelle',contacted:'Contactée',confirmed:'Confirmée',preparing:'En préparation',shipped:'Expédiée',delivered:'Livrée',cancelled:'Annulée'}
const NEXT = {new:['contacted','confirmed','cancelled'],contacted:['confirmed','cancelled'],confirmed:['preparing','cancelled'],preparing:['shipped','cancelled'],shipped:['delivered','cancelled'],delivered:[],cancelled:[]}
export function validTransition(from,to){return from===to || Boolean(NEXT[from]?.includes(to))}
export function normalizePhone(value){
 if(typeof value!=='string')throw new Error('Téléphone invalide')
 const s=value.trim().replace(/[\s().-]/g,'')
 let p=s.startsWith('00')?'+'+s.slice(2):s.startsWith('0')&&s.length===10?'+212'+s.slice(1):s
 if(!/^\+[1-9]\d{7,14}$/.test(p))throw new Error('Téléphone invalide : utilisez le format international ou marocain.')
 return p
}
export function text(value,min,max,label){if(typeof value!=='string')throw new Error(label+' invalide');const v=value.trim();if(v.length<min||v.length>max)throw new Error(label+' invalide');return v}
export function optional(value,max,label){return value===undefined||value===null||value===''?'':text(value,0,max,label)}
export function email(value){const s=text(value,3,254,'Email');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))throw new Error('Email invalide');return s}
export function validateOrder(raw){
 if(!raw||typeof raw!=='object'||raw.consent!==true)throw new Error('Consentement nécessaire.')
 if(typeof raw.requestId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw.requestId))throw new Error('Identifiant de demande invalide.')
 if(!Array.isArray(raw.items)||raw.items.length<1||raw.items.length>30)throw new Error('Panier invalide.')
 const items=new Map()
 for(const row of raw.items){
   const id=text(String(row.id??''),1,100,'Référence')
   if(!Number.isInteger(row.quantity)||row.quantity<1||row.quantity>99)throw new Error('Quantité invalide.')
   const q=(items.get(id)||0)+row.quantity;if(q>99)throw new Error('Quantité trop élevée.');items.set(id,q)
 }
 return {requestId:raw.requestId,customer:{name:text(raw.name,2,120,'Nom'),phone:normalizePhone(raw.phone),email:raw.email?email(raw.email):'',city:text(raw.city,2,100,'Ville'),address:text(raw.address,5,300,'Adresse'),notes:optional(raw.notes,700,'Notes')},items:[...items].map(([id,quantity])=>({id,quantity})),consent:true}
}
export function priceOrder(items,products){
 const catalog=new Map(products.map(p=>[String(p.id),p]))
 const lines=items.map(({id,quantity})=>{
  const p=catalog.get(id)
  if(!p||p.active!==true||!Number.isSafeInteger(p.priceMinor)||p.priceMinor<1)throw new Error('Un article du panier n’est plus disponible.')
  if(Number.isInteger(p.maxPerOrder)&&quantity>p.maxPerOrder)throw new Error('Quantité maximale dépassée.')
  return {productId:id,sku:p.sku,name:p.name,unitMinor:p.priceMinor,quantity,lineMinor:p.priceMinor*quantity}
 })
 const subtotalMinor=lines.reduce((s,l)=>s+l.lineMinor,0)
 if(!Number.isSafeInteger(subtotalMinor)||subtotalMinor>100000000)throw new Error('Montant invalide.')
 return {lines,subtotalMinor,currency:'MAD'}
}
export function whatsappUrl(phone,reference){return 'https://wa.me/'+normalizePhone(phone).slice(1)+'?text='+encodeURIComponent('Bonjour, Déco Bougies vous contacte au sujet de votre demande de commande '+reference+'.')}
