/** Test disposable SQLite database only. Never run on production. */
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { rmSync } from 'node:fs'
import { cms } from '../src/lib/payload'
import { POST as orderPost } from '../src/app/api/store/orders/route'
import { POST as leadPost } from '../src/app/api/store/leads/route'
if(process.env.DB_DRIVER==='postgres'||!process.env.DATABASE_URL?.includes('integration-test'))throw Error('Disposable SQLite test database required.')
const integrationDb=path.resolve(process.env.DATABASE_URL.replace(/^file:/,''))
rmSync(integrationDb,{force:true});rmSync(integrationDb+'-shm',{force:true});rmSync(integrationDb+'-wal',{force:true})
const payload=await cms()
const category=await payload.create({collection:'categories',data:{name:'Catégorie FICTIVE active',slug:'integration-active-'+randomUUID(),active:true,sortOrder:1},overrideAccess:true})
const productCollection=await payload.create({collection:'collections',data:{name:'Collection FICTIVE active',slug:'integration-active-'+randomUUID(),active:true,sortOrder:1},overrideAccess:true})
const hiddenCategory=await payload.create({collection:'categories',data:{name:'Catégorie FICTIVE masquée',slug:'integration-hidden-'+randomUUID(),active:false},overrideAccess:true})
const product=await payload.create({collection:'products',data:{name:'Produit FICTIF de test',slug:'test-'+randomUUID(),sku:'TEST-'+randomUUID(),family:'decoratives',priceMinor:12500,maxPerOrder:10,active:true},overrideAccess:true})
await payload.update({collection:'products',id:product.id,data:{category:category.id,collections:[productCollection.id]},overrideAccess:true})
const publicProduct=await payload.find({collection:'products',where:{id:{equals:product.id}},depth:1,overrideAccess:false})
assert.equal((publicProduct.docs[0]?.category as {id?:number}|undefined)?.id,category.id)
assert.equal((publicProduct.docs[0]?.collections?.[0] as {id?:number}|undefined)?.id,productCollection.id)
const visibleCategories=await payload.find({collection:'categories',where:{id:{equals:hiddenCategory.id}},overrideAccess:false})
assert.equal(visibleCategories.docs.length,0)
const admin=await payload.create({collection:'users',data:{email:'test-'+randomUUID()+'@example.invalid',password:'test-only-'+randomUUID(),role:'admin'},overrideAccess:true})
const catalogueUser=await payload.create({collection:'users',data:{email:'catalogue-'+randomUUID()+'@example.invalid',password:'test-only-'+randomUUID(),role:'catalogue'},overrideAccess:true})
const commerceUser=await payload.create({collection:'users',data:{email:'commerce-'+randomUUID()+'@example.invalid',password:'test-only-'+randomUUID(),role:'commerce'},overrideAccess:true})
const catalogueEdit=await payload.update({collection:'products',id:product.id,user:catalogueUser,overrideAccess:false,data:{description:'Modification fictive autorisée au rôle catalogue.'}})
assert.equal(catalogueEdit.description,'Modification fictive autorisée au rôle catalogue.')
await assert.rejects(payload.create({collection:'users',user:catalogueUser,overrideAccess:false,data:{email:'elevation-'+randomUUID()+'@example.invalid',password:'test-only-'+randomUUID(),role:'admin'}}))
await assert.rejects(payload.update({collection:'products',id:product.id,user:commerceUser,overrideAccess:false,data:{priceMinor:1}}))
await assert.rejects(payload.find({collection:'leads',user:catalogueUser,overrideAccess:false}))
await assert.rejects(payload.find({collection:'orders',user:catalogueUser,overrideAccess:false}))
const raw={requestId:randomUUID(),name:'Client FICTIF',phone:'0612345678',city:'Ville de test',address:'Adresse fictive pour test',items:[{id:String(product.id),quantity:2,priceMinor:1}],consent:true,subtotalMinor:1}
const post=(body:unknown,origin=process.env.SITE_URL!)=>orderPost(new Request(origin+'/api/store/orders',{method:'POST',headers:{'Content-Type':'application/json',origin},body:JSON.stringify(body)}))
const r=await post(raw);assert.equal(r.status,201);const receipt=await r.json()
const repeat=await post(raw);assert.equal(repeat.status,200);assert.equal((await repeat.json()).reference,receipt.reference)
const list=await payload.find({collection:'orders',where:{reference:{equals:receipt.reference}},user:admin,overrideAccess:false});const order=list.docs[0];assert.equal(order.subtotalMinor,25000);assert.equal(order.status,'new');assert.equal(order.history?.length,1)
await assert.rejects(payload.find({collection:'orders',overrideAccess:false}))
const commerceOrder=await payload.find({collection:'orders',where:{reference:{equals:receipt.reference}},user:commerceUser,overrideAccess:false});assert.equal(commerceOrder.docs.length,1)
const update=await payload.update({collection:'orders',id:order.id,overrideAccess:false,user:admin,data:{status:'contacted'}});assert.equal(update.status,'contacted');assert.equal(update.history?.length,2)
await assert.rejects(payload.update({collection:'orders',id:order.id,overrideAccess:false,user:admin,data:{status:'shipped'}}))
const confirmed=await payload.update({collection:'orders',id:order.id,overrideAccess:false,user:admin,data:{status:'confirmed',subtotalMinor:1,lines:[]}});assert.equal(confirmed.status,'confirmed');assert.equal(confirmed.subtotalMinor,25000);assert.equal(confirmed.lines?.[0]?.unitMinor,12500);assert.equal(confirmed.history?.length,3)
const annotated=await payload.update({collection:'orders',id:order.id,overrideAccess:false,user:admin,data:{deliveryMinor:3000,internalNotes:'Note fictive de test'}});assert.equal(annotated.deliveryMinor,3000);assert.equal(annotated.internalNotes,'Note fictive de test');assert.equal(annotated.history?.length,3)
assert.equal((await post({...raw,requestId:randomUUID(),consent:false})).status,400)
assert.equal((await post(raw,'http://evil.invalid')).status,403)
const invalidLead=await leadPost(new Request(process.env.SITE_URL+'/api/store/leads',{method:'POST',headers:{'Content-Type':'application/json',origin:process.env.SITE_URL!},body:JSON.stringify({requestId:'bad',kind:'quote',name:'Client FICTIF',company:'Société fictive',email:'test@example.invalid',details:{message:'Demande test'},consent:true})}));assert.equal(invalidLead.status,400)
const leadRequest={requestId:randomUUID(),kind:'quote',name:'Client FICTIF',company:'Société fictive',email:'test@example.invalid',source:'/professionnels',details:{message:'Demande test'},consent:true}
const leadRequestPost=()=>leadPost(new Request(process.env.SITE_URL+'/api/store/leads',{method:'POST',headers:{'Content-Type':'application/json',origin:process.env.SITE_URL!},body:JSON.stringify(leadRequest)}))
const lead=await leadRequestPost();assert.equal(lead.status,201);const leadBody=await lead.json();const duplicateLead=await leadRequestPost();assert.equal(duplicateLead.status,200);assert.equal((await duplicateLead.json()).reference,leadBody.reference)
const leads=await payload.find({collection:'leads',where:{reference:{equals:leadBody.reference}},overrideAccess:false,user:admin});assert.equal(leads.docs.length,1);assert.equal(leads.docs[0]?.company,'Société fictive');const managedLead=await payload.update({collection:'leads',id:leads.docs[0]!.id,overrideAccess:false,user:admin,data:{status:'contacted',internalNotes:'Suivi fictif'}});assert.equal(managedLead.status,'contacted');assert.equal(managedLead.internalNotes,'Suivi fictif');await assert.rejects(payload.find({collection:'leads',overrideAccess:false}))
console.log('PASS: serveur/prix, idempotence commandes et leads, permissions rôles admin/catalogue/commerce, relations taxonomie actives, accès privé, statut et immutabilité, frais/notes, lead persistant, refus consentement/origine')
process.exit(0)
