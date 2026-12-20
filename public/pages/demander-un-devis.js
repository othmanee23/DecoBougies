(()=>{const d=document,$=id=>d.getElementById(id),steps=[...d.querySelectorAll('[data-step]')],progress=[...d.querySelectorAll('[data-progress]')],items=[{"id": "piliers", "name": "Bougies piliers"}, {"id": "contenants", "name": "Contenants cylindriques"}, {"id": "textures", "name": "Objets texturés"}, {"id": "flottantes", "name": "Lumière sur l’eau"}, {"id": "ajoures", "name": "Photophores ajourés"}, {"id": "supports", "name": "Compositions & supports"}],chosen=new Set();let step=0,furthest=0,completed=false;const form=$('quote-form');function value(id){return $(id).value.trim()}function checked(){return [...d.querySelectorAll('[name="need"]:checked')].map(x=>x.value)}function project(){return [['Activité',value('sector')],['Nature',value('type')],['Destination',value('city')],['Échéance',value('target')],['Besoins',checked().join(', ')],['Contexte',value('description')],['Volume global',value('quantity')]].filter(x=>x[1]).map(x=>x[0]+' : '+x[1])}function products(){return [...chosen].map(k=>items.find(x=>x.id===k).name+' — '+(value('qty-'+k)?value('qty-'+k)+' pièce(s)':'Quantité à confirmer'))}function fill(el,arr,empty){el.replaceChildren();for(let t of (arr.length?arr:[empty])){let li=d.createElement('li');li.textContent=t;el.append(li)}}function sync(){fill($('project-summary'),project(),'À compléter.');fill($('product-summary'),products(),'Aucune référence sélectionnée.');$('ref-count').textContent=chosen.size;d.querySelectorAll('[data-add]').forEach(b=>{const on=chosen.has(b.dataset.add);b.setAttribute('aria-pressed',String(on));b.textContent=on?'Retirer −':'Ajouter +';let q=b.closest('[data-item]').querySelector('.q-qty');q.hidden=!on;q.querySelectorAll('input').forEach(input=>input.disabled=!on)})}
function show(n, focus = true) {
  step = n;
  furthest = Math.max(furthest, n);
  steps.forEach((element, index) => { element.hidden = index !== n; });
  progress.forEach((button, index) => {
    button.classList.toggle('active', index === n);
    button.classList.toggle('done', index < n);
    button.disabled = index > furthest;
    if (index === n) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  $('back').disabled = n === 0;
  $('continue').hidden = n === 2;
  $('send').hidden = n !== 2;
  $('error').hidden = true;
  sync();
  if (focus) {
    const heading = steps[n].querySelector('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }
}
function valid(n){for(let el of steps[n].querySelectorAll('input,select,textarea')){if(el.closest('[hidden]'))continue;if(!el.checkValidity()){$('error').textContent=el.validationMessage||'Vérifiez les champs requis.';$('error').hidden=false;el.reportValidity();el.focus();return false}}$('error').hidden=true;return true}
function advance(){if(valid(step)&&step<2)show(step+1)}$('continue').addEventListener('click',advance);$('back').addEventListener('click',()=>{if(step>0)show(step-1)});progress.forEach((b,i)=>b.addEventListener('click',()=>{if(i<step||valid(step))show(i)}));$('edit-project').addEventListener('click',()=>show(0));
d.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{let id=b.dataset.add;chosen.has(id)?chosen.delete(id):chosen.add(id);sync()}));form.addEventListener('input',sync);form.addEventListener('change',sync);
form.addEventListener('submit',e=>{e.preventDefault();if(step!==2){advance();return}if(!valid(2))return;completed=true;form.hidden=true;progress.forEach(b=>b.disabled=true);$('success').hidden=false;$('success').scrollIntoView({behavior:'auto',block:'start'})});$('revise').addEventListener('click',()=>{completed=false;form.hidden=false;$('success').hidden=true;show(2)});
$('download').addEventListener('click',()=>{if(!completed)return;let text='DÉCO BOUGIES — APERÇU DE DEMANDE (NON ENVOYÉE)\n\n'+project().join('\n')+'\n\nRÉFÉRENCES\n'+(products().join('\n')||'À définir')+'\n\nCONTACT\n'+['Nom : '+value('person'),'Entreprise : '+value('company'),'E-mail : '+value('email'),'Téléphone : '+value('phone')].join('\n')+'\n\nCe document ne constitue ni un devis ni une commande.';let url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));let a=d.createElement('a');a.href=url;a.download='Deco_Bougies_Apercu_Demande.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
const menu=d.querySelector('.mobile-toggle'),mm=$('mobile-menu');function close(){menu.setAttribute('aria-expanded','false');mm.classList.remove('open')}menu.addEventListener('click',()=>{let on=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!on));mm.classList.toggle('open',!on)});mm.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));d.addEventListener('keydown',e=>{if(e.key==='Escape')close()});show(0,false)})();