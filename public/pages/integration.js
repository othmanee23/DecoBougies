import { mountProfessionalSelection } from './professional-selection.js'
(() => {
 const d=document
 const cartKey='deco-cart-v1'
 function count(){try{const v=JSON.parse(localStorage.getItem(cartKey)||'[]');return v.reduce((sum,item)=>sum+(Number.isInteger(item.quantity)?item.quantity:0),0)}catch{return 0}}
 d.querySelectorAll('[data-retail-count]').forEach(e=>e.textContent=String(count()))

 const professional=mountProfessionalSelection(d)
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
   if(form.id==='brief'||form.id==='quote-form')Object.assign(details,professional.details())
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
    if(kind==='quote')professional.clear()
    form.reset();activeRequestId='';activePayload='';result.textContent='Votre demande a bien été reçue. Référence : '+out.reference
    if(kind==='quote'){sessionStorage.setItem('deco-lead-receipt',out.reference);const link=d.createElement('a');link.href='/merci';link.hidden=true;d.body.append(link);link.click();link.remove()}
   }catch{showResult('La connexion a été interrompue. Vos informations sont conservées dans ce formulaire. Réessayez sans les modifier pour vérifier l’enregistrement de votre demande.',true)}
   finally{pending=false;buttons.forEach(b=>b.disabled=false)}
 },true)
})()
if(location.pathname==='/merci'){
 let reference='';try{reference=sessionStorage.getItem('deco-lead-receipt')||''}catch{}
 if(/^PR-[0-9A-F]{16}$/.test(reference)){
  const status=document.querySelector('.status-grid');
  const title=status?.querySelector('h1');if(title)title.innerHTML='Merci pour<br><em>votre demande.</em>'
  const meta=status?.querySelector('.meta');if(meta)meta.textContent='Demande de devis / Confirmation'
  const note=status?.querySelector('.notice');if(note)note.textContent='Demande reçue. Votre référence : '+reference
  const intro=status?.querySelector('p');if(intro)intro.textContent='Nous avons reçu les éléments de votre projet. Notre équipe reviendra vers vous via les coordonnées communiquées.'
  const mark=status?.querySelector('.art .number');if(mark)mark.hidden=false
  const action=status?.querySelector('.actions .solid');if(action){action.href='/collections';action.setAttribute('data-route','/collections');action.innerHTML='Retour aux collections <span aria-hidden="true">↗</span>'}
 }
}
