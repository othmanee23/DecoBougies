// Approved editorial references only: no retail prices, stock or customer data.
export const references = {
 piliers: {name:'Bougies piliers',image:'5662af963e76f050f554.webp'},
 'contenants-famille': {name:'Bougies en contenant',image:'a0f10798d86b0dcb236c.webp'},
 cylindriques: {name:'Contenants cylindriques',image:'4d60ce19e2f1d672482e.webp'},
 textures: {name:'Objets texturés',image:'a0f10798d86b0dcb236c.webp'},
 flottantes: {name:'Lumière sur l’eau',image:'2d5b3d69a01c3d033b4a.webp'},
 motifs: {name:'Photophores ajourés',image:'108a24fe76aa0ae98c00.webp'},
 supports: {name:'Compositions & supports',image:'6e6c10a629f966aa1f58.webp'},
 essentiels: {name:'Collection Essentiels',image:'5662af963e76f050f554.webp'},
 matieres: {name:'Collection Matières',image:'a0f10798d86b0dcb236c.webp'},
 empreintes: {name:'Collection Empreintes',image:'108a24fe76aa0ae98c00.webp'},
}
const aliases={pillar:'piliers',contenants:'cylindriques',terra:'cylindriques',pot:'contenants-famille',artisan:'textures',float:'flottantes',flame:'flottantes',lantern:'motifs',ajoures:'motifs',support:'supports'}
const preferenceLabels={quantity:'Quantité',use:'Activité',style:'Style',tone:'Teinte',format:'Format / contraintes',composition:'Composition',teinte:'Teinte'}
export const selectionKey='deco-professional-selection-v1'
export function canonicalId(id,path=''){if(id==='terra'&&path==='/professionnels/hotels-riads')return 'contenants-famille';return Object.hasOwn(references,id)?id:Object.hasOwn(aliases,id)?aliases[id]:null}
export function cleanSelection(value){
 if(!Array.isArray(value))return []
 const items=new Map()
 for(const item of value){
  const id=canonicalId(item?.id)
  if(!id)continue
  const preferences={}
  for(const key of Object.keys(preferenceLabels)){
   const entry=item.preferences?.[key]
   if(typeof entry==='string'&&entry.length<=200)preferences[key]=entry
  }
  items.set(id,{id,preferences})
 }
 return [...items.values()]
}
export function selectionDetails(items){
 if(!items.length)return {}
 const details={reference_ids:items.map(item=>item.id).join(', '),references:items.map(item=>{
  const quantity=item.preferences.quantity?.slice(0,40)
  return references[item.id].name+(quantity?' — '+quantity+' pièce(s)':' — Quantité à confirmer')
 }).join('\n')}
 for(const item of items){
  const prefs=Object.entries(item.preferences).filter(([,value])=>value).map(([key,value])=>preferenceLabels[key]+' : '+value)
  if(prefs.length)details['reference_'+item.id]=prefs.join(' · ')
 }
 return details
}
// Migrate previous per-page drafts once, then delete them so removals cannot resurrect.
export function readSelection(storage){
 let items=[]
 try{
  const saved=storage.getItem(selectionKey)
  if(saved!==null)return cleanSelection(JSON.parse(saved))
  const keys=[]
  for(let index=0;index<storage.length;index++){const key=storage.key(index);if(key?.startsWith('deco-reference-draft:'))keys.push(key)}
  for(const key of keys){
   try{
    const draft=JSON.parse(storage.getItem(key))
    if(!Array.isArray(draft?.ids))continue
    for(const local of draft.ids){
     const id=canonicalId(local,key.slice('deco-reference-draft:'.length));if(!id)continue
     const preferences={}
     for(const [field,value] of Object.entries(draft.preferences||{})){
      const match=field.match(/^(qty|use|style|tone|format)(?:-(.+))?$/)
      if(match&&(!match[2]||canonicalId(match[2])===id))preferences[match[1]==='qty'?'quantity':match[1]]=value
     }
     for(const choice of Array.isArray(draft.choices)?draft.choices:[])if(Object.hasOwn(preferenceLabels,choice.key))preferences[choice.key]=choice.value
     const existing=items.find(item=>item.id===id)
     if(existing)Object.assign(existing.preferences,preferences);else items.push({id,preferences})
    }
   }catch{ /* Ignore an invalid older draft. */ }
  }
  items=cleanSelection(items)
  storage.setItem(selectionKey,JSON.stringify(items))
  for(const key of keys)storage.removeItem(key)
 }catch{ /* Browsing remains possible when tab storage is unavailable. */ }
 return items
}

export function mountProfessionalSelection(d){
 const resolve=id=>canonicalId(id,location.pathname)
 const root=d.querySelector('[data-template]')
 if(!root)return {details:()=>({}),clear:()=>{}}
 let storage
 try{storage=sessionStorage}catch{ /* Private browser settings can disable storage. */ }
 let items=readSelection(storage)
 const find=id=>items.find(item=>item.id===id)
 const persist=()=>{try{storage.setItem(selectionKey,JSON.stringify(items))}catch{}}
 const single=location.pathname.startsWith('/produits/bougies-decoratives')&&d.getElementById('add')
 if(single)single.dataset.add='piliers'
 const buttons=[...root.querySelectorAll('[data-add]')]
 const fields=[...root.querySelectorAll('[data-pref], [data-item] .q-qty input, '+(single?'#use,#format,#tone,#qty':'[data-unused-preference]'))]
 function descriptor(field){
  const card=field.closest('[data-ref],[data-item]')
  const local=card?.dataset.ref||card?.dataset.item||'piliers'
  const raw=field.dataset.pref||field.id.replace(/^qty-.+$/,'qty')
  return {id:resolve(local),key:raw==='qty'?'quantity':raw}
 }
 function hydrate(){
  for(const field of fields){
   const {id,key}=descriptor(field),value=find(id)?.preferences[key]
   if(value!==undefined&&d.activeElement!==field&&(!field.options||[...field.options].some(option=>option.value===value)))field.value=value
  }
  for(const button of root.querySelectorAll('[data-choice]'))button.setAttribute('aria-pressed',String(find('piliers')?.preferences[button.dataset.choice]===button.dataset.value))
 }
 function preferencesFor(id){
  const preferences={}
  for(const field of fields){const desc=descriptor(field);if(desc.id===id&&Object.hasOwn(preferenceLabels,desc.key)&&field.value.length<=200)preferences[desc.key]=field.value}
  for(const button of root.querySelectorAll('[data-choice][aria-pressed="true"]'))preferences[button.dataset.choice]=button.dataset.value
  return preferences
 }
 const toolbar=root.querySelector('[data-shared-project]')||d.createElement('button');toolbar.type='button';toolbar.className='db-project-trigger';toolbar.dataset.sharedProject='';toolbar.setAttribute('aria-haspopup','dialog')
 const bar=root.querySelector('.db-commerce-bar div')||root.querySelector('header')
 bar?.append(toolbar)
 let dialog=buttons.length?d.getElementById('selection-dialog'):null
 if(!dialog){dialog=d.createElement('dialog');dialog.id='professional-selection-dialog';root.append(dialog)}
 dialog.classList.add('db-project-dialog');dialog.setAttribute('aria-labelledby','db-project-title')
 // Preserve the legacy list ID; old page scripts may still refresh their summaries.
 dialog.replaceChildren()
 const header=d.createElement('div');header.className='db-project-heading'
 const title=d.createElement('h2');title.id='db-project-title';title.textContent='Votre projet'
 const close=d.createElement('button');close.type='button';close.dataset.close='';close.className='close';close.setAttribute('aria-label','Fermer');close.textContent='×';close.addEventListener('click',()=>dialog.close())
 header.append(title,close)
 const intro=d.createElement('p');intro.textContent='Votre sélection vous accompagne pendant votre visite. Références et disponibilités à confirmer sur devis.'
 const list=d.createElement('div');list.id=dialog.id==='selection-dialog'?'drawer-list':'shared-project-list'
 const action=d.createElement('a');action.href='/demander-un-devis';action.className='db-project-quote';action.textContent='Préparer mon devis ↗'
 if(location.pathname==='/demander-un-devis')action.addEventListener('click',event=>{event.preventDefault();dialog.close();d.querySelector('#quote-form')?.scrollIntoView({block:'start'})})
 const note=d.createElement('p');note.className='db-project-note';note.textContent='Aucun paiement ni engagement de commande.'
 dialog.append(header,intro,list,action,note)
 const status=d.createElement('p');status.className='db-sr-only';status.setAttribute('aria-live','polite');root.append(status)
 const summary=()=>d.getElementById('product-summary')||d.getElementById('summary-list')
 function line(item){
  const prefs=Object.entries(item.preferences).filter(([,value])=>value).map(([key,value])=>preferenceLabels[key]+' : '+value)
  return references[item.id].name+(prefs.length?' — '+prefs.join(' · '):' — Quantité à confirmer')
 }
 function render(drawer=true){
  toolbar.textContent='Mon projet ('+items.length+')'
  if(buttons.length)root.querySelectorAll('[data-count]').forEach(el=>el.textContent=items.length)
  const count=d.getElementById('ref-count');if(count)count.textContent=items.length
  for(const button of buttons){
   const on=Boolean(find(resolve(button.dataset.add)))
   button.setAttribute('aria-pressed',String(on))
   button.textContent=on?'Retirer du projet −':'Ajouter au projet +'
   const quantity=button.closest('[data-item]')?.querySelector('.q-qty')
   if(quantity){quantity.hidden=!on;quantity.querySelectorAll('input').forEach(input=>input.disabled=!on)}
  }
  const detail=d.getElementById('detail-add')
  if(detail?.dataset.id){const on=Boolean(find(resolve(detail.dataset.id)));detail.textContent=on?'Retirer du projet −':'Ajouter au projet +';detail.setAttribute('aria-pressed',String(on))}
  const target=buttons.length?summary():null
  if(target){target.replaceChildren();for(const text of items.length?items.map(line):['Aucune référence sélectionnée.']){const li=d.createElement('li');li.textContent=text;target.append(li)}}
  if(!drawer)return
  list.replaceChildren()
  if(!items.length){const empty=d.createElement('p');empty.textContent='Votre sélection est vide.';const browse=d.createElement('a');browse.href='/produits';browse.textContent='Explorer les références ↗';list.append(empty,browse);return}
  for(const item of items){
   const row=d.createElement('div');row.className='selection-row db-project-row';row.dataset.projectId=item.id
   const image=d.createElement('img');image.src='/media/'+references[item.id].image;image.alt='';image.width=64;image.height=64
   const content=d.createElement('div');content.className='db-project-item'
   const name=d.createElement('strong');name.textContent=references[item.id].name
   const preferences=d.createElement('small');preferences.textContent=Object.entries(item.preferences).filter(([key,value])=>key!=='quantity'&&value).map(([key,value])=>preferenceLabels[key]+' : '+value).join(' · ')
   const label=d.createElement('label');label.textContent='Quantité souhaitée'
   const quantity=d.createElement('input');quantity.type='text';quantity.inputMode='numeric';quantity.maxLength=200;quantity.placeholder='À préciser';quantity.value=item.preferences.quantity||'';quantity.setAttribute('aria-label','Quantité souhaitée — '+references[item.id].name)
   quantity.addEventListener('input',()=>{item.preferences.quantity=quantity.value;persist();hydrate();render(false)})
   label.append(quantity);content.append(name,preferences,label)
   const remove=d.createElement('button');remove.type='button';remove.textContent='Retirer';remove.setAttribute('aria-label','Retirer '+references[item.id].name)
   remove.addEventListener('click',event=>{event.stopImmediatePropagation();const index=items.indexOf(item);items=items.filter(entry=>entry.id!==item.id);persist();render();hydrate();const remaining=list.querySelectorAll('.db-project-row button');(remaining[Math.min(index,remaining.length-1)]||close).focus();status.textContent=references[item.id].name+' retiré du projet.'})
   row.append(image,content,remove);list.append(row)
  }
 }
 function toggle(id,force=false){
  if(!id)return
  if(find(id)&&!force)items=items.filter(item=>item.id!==id)
  else if(!find(id))items.push({id,preferences:preferencesFor(id)})
  persist();render();hydrate();status.textContent=references[id].name+(find(id)?' ajouté au projet.':' retiré du projet.')
 }
 function open(){render();dialog.showModal()}
 toolbar.addEventListener('click',open)
 // Own selection events before the historical per-page Set handlers run.
 root.addEventListener('click',event=>{
  const target=event.target.closest('button,a');if(!target)return
  if(dialog.contains(target))return
  const id=resolve(target.dataset.add||(target.id==='detail-add'?target.dataset.id:null))
  if(id){event.preventDefault();event.stopImmediatePropagation();toggle(id);return}
  if(buttons.length&&target.hasAttribute('data-open-selection')){event.preventDefault();event.stopImmediatePropagation();open();return}
  if(single&&target.hasAttribute('data-direct')){event.stopImmediatePropagation();toggle('piliers',true);return}
  if(single&&target.dataset.choice){event.preventDefault();event.stopImmediatePropagation();const item=find('piliers');root.querySelectorAll('[data-choice="'+target.dataset.choice+'"]').forEach(button=>button.setAttribute('aria-pressed',String(button===target)));if(item){item.preferences[target.dataset.choice]=target.dataset.value;persist();render()}return}
 },true)
 for(const field of fields){
  const update=event=>{const {id,key}=descriptor(field);if(!id||!Object.hasOwn(preferenceLabels,key))return;event.stopImmediatePropagation();field.maxLength=200;const item=find(id);if(item&&field.value.length<=200){item.preferences[key]=field.value;persist()}render()}
  field.addEventListener('input',update,true);field.addEventListener('change',update,true)
 }
 // Other legacy actions (wizard steps, detail previews) refresh their local UI.
 // Reconcile shared summaries afterwards without changing the user's active field.
 root.addEventListener('click',event=>{
  if(event.target.closest('[data-use]')){
   for(const field of fields){const {id,key}=descriptor(field);if(key==='use'&&find(id))find(id).preferences.use=field.value}
   persist()
  }
  if(!dialog.contains(event.target))render()
 })
 root.addEventListener('input',event=>{if(!dialog.contains(event.target))render()})
 root.addEventListener('change',event=>{if(!dialog.contains(event.target))render()})
 root.addEventListener('submit',()=>render())
 hydrate();render()
 root.querySelectorAll('[data-project-pending]').forEach(control=>{control.disabled=false;control.removeAttribute('data-project-pending')})
 return {details:()=>selectionDetails(items),clear:()=>{items=[];persist();render();hydrate()}}
}
