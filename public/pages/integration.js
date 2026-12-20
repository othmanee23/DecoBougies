(() => {
 const d=document
 const cartKey='deco-cart-v1'
 function count(){try{const v=JSON.parse(localStorage.getItem(cartKey)||'[]');return v.reduce((sum,item)=>sum+(Number.isInteger(item.quantity)?item.quantity:0),0)}catch{return 0}}
 d.querySelectorAll('[data-retail-count]').forEach(e=>e.textContent=String(count()))

 // Keep only reference choices and product preferences for this page/tab.
 // Contact details and free-form enquiry fields are never part of this draft.
 const root=d.querySelector('[data-template]')
 const singleReference=location.pathname.startsWith('/produits/bougies-decoratives')&&d.getElementById('add')
 if(singleReference)singleReference.dataset.add='piliers'
 const referenceButtons=[...d.querySelectorAll('[data-add]')]
 const draftKey='deco-reference-draft:'+location.pathname
 const preferenceFields=()=>[...d.querySelectorAll(singleReference?'#use,#format,#tone,#qty':'[data-pref], [data-item] .q-qty input')].filter(field=>field.id)
 if(referenceButtons.length){
  try{
   const draft=JSON.parse(sessionStorage.getItem(draftKey)||'null')
   if(draft&&Array.isArray(draft.ids)){
    for(const field of preferenceFields())if(typeof draft.preferences?.[field.id]==='string'&&draft.preferences[field.id].length<=200)field.value=draft.preferences[field.id]
    for(const button of d.querySelectorAll('[data-choice][data-value]'))if(draft.choices?.some(choice=>choice.key===button.dataset.choice&&choice.value===button.dataset.value)&&button.getAttribute('aria-pressed')!=='true')button.click()
    for(const button of referenceButtons)if(draft.ids.includes(button.dataset.add)&&button.getAttribute('aria-pressed')!=='true')button.click()
   }
  }catch{ /* A missing or malformed tab draft must not prevent an enquiry. */ }
  const saveDraft=()=>{
   const ids=[...new Set(referenceButtons.filter(button=>button.getAttribute('aria-pressed')==='true').map(button=>button.dataset.add))]
   const preferences=Object.fromEntries(preferenceFields().filter(field=>field.value.length<=200).map(field=>[field.id,field.value]))
   const choices=[...d.querySelectorAll('[data-choice][data-value][aria-pressed="true"]')].map(button=>({key:button.dataset.choice,value:button.dataset.value}))
   try{sessionStorage.setItem(draftKey,JSON.stringify({ids,preferences,choices}))}catch{ /* Selection still works when browser storage is unavailable. */ }
  }
  root?.addEventListener('click',saveDraft)
  for(const field of preferenceFields()){
   field.addEventListener('input',saveDraft)
   field.addEventListener('change',saveDraft)
  }
 }
 const selectionDialog=d.getElementById('selection-dialog')
 selectionDialog?.addEventListener('click',event=>{
  const button=event.target.closest('button')
  const row=button?.closest('.selection-row')
  if(!row)return
  const index=[...selectionDialog.querySelectorAll('.selection-row')].indexOf(row)
  requestAnimationFrame(()=>{
   if(!selectionDialog.open||button.isConnected)return
   const remaining=[...selectionDialog.querySelectorAll('.selection-row button')]
   const target=remaining[Math.min(index,remaining.length-1)]||selectionDialog.querySelector('[data-close]')
   target?.focus()
  })
 },true)
 const form=d.querySelector('form#brief,form#quote-form,form#contact-form,form#catalogue-form')
 if(!form)return
 const consent=d.createElement('label');consent.className='db-lead-consent'
 const cb=d.createElement('input');cb.type='checkbox';cb.required=true;cb.id='db-consent'
 const span=d.createElement('span');span.append('J’accepte le traitement de mes informations pour répondre à ma demande. ');const a=d.createElement('a');a.href='/politique-confidentialite';a.textContent='Politique de confidentialité';span.append(a);consent.append(cb,span)
 const quoteStep=form.querySelector('[data-step="2"]')
 const submitButton=form.querySelector('button[type="submit"]')
 if(quoteStep){quoteStep.append(consent);form.noValidate=true}
 else if(submitButton)submitButton.before(consent)
 else form.append(consent)
 const result=d.createElement('p');result.className='db-lead-result';result.setAttribute('role','status');result.hidden=true;form.append(result)
 function showResult(message,failed=false){
  result.hidden=false;result.setAttribute('role',failed?'alert':'status');result.textContent=message
  if(failed){result.tabIndex=-1;result.focus();result.scrollIntoView({block:'nearest'})}
 }
 let pending=false,activeRequestId='',activePayload=''
 form.addEventListener('submit',async e=>{
   // Let the wizard validate/advance its current step when Enter is pressed.
   // Hidden later fields must not block keyboard navigation through the form.
   if(quoteStep?.hidden)return
   e.preventDefault();e.stopImmediatePropagation();if(pending)return
   if(!form.checkValidity()){form.reportValidity();return}
   const details={}
   for(const field of form.querySelectorAll('input,select,textarea')){
     if(field.disabled||field===cb||['button','submit','file'].includes(field.type)||((field.type==='checkbox'||field.type==='radio')&&!field.checked))continue
     const reference=field.closest('[data-item]');if(reference&&!reference.querySelector('[data-add][aria-pressed="true"]'))continue
     const k=field.id||field.name;if(!k||!/^[a-zA-Z0-9_-]{1,80}$/.test(k))continue
     details[k]=details[k]?details[k]+', '+field.value:field.value
   }
   // Reference cards live outside the enquiry form on most editorial pages.
   const chosen=[...new Set(d.querySelectorAll('[data-add][aria-pressed="true"]'))].map(x=>x.dataset.add)
   const summary=d.getElementById('product-summary')||d.getElementById('summary-list')
   const labels=summary?[...summary.querySelectorAll('li')].map(item=>item.textContent.trim()).filter(Boolean):[]
   if(chosen.length){
    details.reference_ids=[...new Set(chosen)].join(', ')
    details.references=labels.length?labels.join('\n'):details.reference_ids
   }
   const kind=form.id==='contact-form'?'contact':form.id==='catalogue-form'?'catalogue':'quote'
   const name=details.person||details.name||details.nom||''
   const body={kind,name,company:details.company||'',email:details.email||'',phone:details.phone||'',source:location.pathname,consent:cb.checked,details}
   for(const k of ['person','name','nom','company','email','phone'])delete details[k]
   const signature=JSON.stringify(body);if(signature!==activePayload){activePayload=signature;activeRequestId=crypto.randomUUID()}body.requestId=activeRequestId
   showResult('Envoi en cours…');pending=true
   const buttons=[...form.querySelectorAll('button[type="submit"]')];buttons.forEach(b=>b.disabled=true)
   try{
    const response=await fetch('/api/store/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
    const out=await response.json().catch(()=>null)
    if(!response.ok||!/^PR-[0-9A-F]{16}$/.test(out?.reference||'')){
     showResult(typeof out?.error==='string'?out.error:'Le service est momentanément indisponible. Vos informations sont conservées dans ce formulaire. Réessayez.',true)
     return
    }
    try{sessionStorage.removeItem(draftKey)}catch{ /* Receipt does not depend on a saved draft. */ }
    form.reset();activeRequestId='';activePayload='';result.textContent='Votre demande a bien été reçue. Référence : '+out.reference
    if(kind==='quote'){sessionStorage.setItem('deco-lead-receipt',out.reference);const link=d.createElement('a');link.href='/merci';link.hidden=true;d.body.append(link);link.click();link.remove()}
   }catch{showResult('La connexion a été interrompue. Vos informations sont conservées dans ce formulaire. Réessayez sans les modifier pour vérifier l’enregistrement de votre demande.',true)}
   finally{pending=false;buttons.forEach(b=>b.disabled=false)}
 },true)
})()
if(location.pathname==='/merci'){
 const reference=sessionStorage.getItem('deco-lead-receipt');
 if(reference && /^PR-[0-9A-F]{16}$/.test(reference)){
  const note=document.querySelector('.notice');if(note)note.textContent='Demande reçue. Votre référence : '+reference
  const heading=document.querySelector('.status-grid p');if(heading)heading.textContent='Nous avons reçu les éléments de votre projet. Notre équipe reviendra vers vous via les coordonnées communiquées.'
 }else{
  const note=document.querySelector('.notice');if(note)note.textContent='Aucune confirmation de réception pour cette visite. Si vous souhaitez nous présenter un projet, utilisez le formulaire de devis.'
 }
}
