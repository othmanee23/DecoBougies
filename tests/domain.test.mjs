import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {normalizePhone,validateOrder,priceOrder,validTransition,whatsappUrl} from '../src/lib/domain.mjs'
const raw={requestId:randomUUID(),name:'Client Test',phone:'0612345678',city:'Marrakech',address:'Adresse de test',items:[{id:'1',quantity:2}],consent:true}
test('Normalisation téléphone marocain et international',()=>{assert.equal(normalizePhone('06 12 34 56 78'),'+212612345678');assert.equal(normalizePhone('00212612345678'),'+212612345678');assert.throws(()=>normalizePhone('123'))})
test('Validation du panier et consentement',()=>{assert.equal(validateOrder(raw).customer.phone,'+212612345678');assert.throws(()=>validateOrder({...raw,consent:false}));assert.throws(()=>validateOrder({...raw,items:[{id:'1',quantity:0}]}))})
test('Le prix provient du catalogue, pas du navigateur',()=>{const v=validateOrder({...raw,subtotalMinor:1,items:[{id:'1',quantity:2,priceMinor:1}]});const p=priceOrder(v.items,[{id:1,sku:'TEST',name:'Test',priceMinor:12500,active:true}]);assert.equal(p.subtotalMinor,25000);assert.equal(p.currency,'MAD')})
test('Disponibilité et quantités',()=>{assert.throws(()=>priceOrder([{id:'1',quantity:3}],[{id:1,active:true,priceMinor:100,maxPerOrder:2}]));assert.throws(()=>priceOrder([{id:'1',quantity:1}],[]))})
test('Historique et WhatsApp manuel',()=>{assert.equal(validTransition('new','contacted'),true);assert.equal(validTransition('delivered','new'),false);assert.match(whatsappUrl('0612345678','DB-TEST'),/^https:\/\/wa.me\/212612345678\?text=/)})
