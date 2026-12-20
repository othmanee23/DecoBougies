import assert from 'node:assert/strict'
import test from 'node:test'
import { canonicalId, cleanSelection, readSelection, selectionDetails, selectionKey } from '../public/pages/professional-selection.js'

test('professional aliases deduplicate and discard unknown fields and references', () => {
 assert.equal(canonicalId('__proto__'), null)
 assert.equal(canonicalId('terra','/professionnels/hotels-riads'),'contenants-famille')
 assert.equal(canonicalId('pot'),'contenants-famille')
 assert.equal(canonicalId('terra','/collections/matieres'),'cylindriques')
 const items=cleanSelection([{id:'terra',preferences:{quantity:'24',email:'private@example.invalid'}},{id:'contenants',preferences:{quantity:'30'}},{id:'unknown'},{id:'motifs',preferences:{tone:'a'.repeat(201)}}])
 assert.deepEqual(items,[{id:'cylindriques',preferences:{quantity:'30'}},{id:'motifs',preferences:{}}])
 assert.equal(selectionDetails(items).reference_ids,'cylindriques, motifs')
 assert.match(selectionDetails(items).references,/30 pièce/)
})

test('old page drafts merge once without resurrecting removed selections or customer details', () => {
 const map=new Map([
 ['deco-reference-draft:/produits',JSON.stringify({ids:['piliers']})],
 ['deco-reference-draft:/produits/bougies-en-contenant',JSON.stringify({ids:['cylindriques'],preferences:{'qty-cylindriques':'24',name:'Private'}})],
 ['deco-reference-draft:/collections/matieres',JSON.stringify({ids:['terra','artisan']})],
 ])
 const storage={get length(){return map.size},key:i=>[...map.keys()][i],getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)}
 const items=readSelection(storage)
 assert.deepEqual(items.map(item=>item.id),['piliers','cylindriques','textures'])
 assert.equal(items[1].preferences.quantity,'24')
 assert.equal(JSON.stringify(items).includes('Private'),false)
 assert.equal(map.size,1)
 storage.setItem(selectionKey,'[]')
 assert.deepEqual(readSelection(storage),[])
})
