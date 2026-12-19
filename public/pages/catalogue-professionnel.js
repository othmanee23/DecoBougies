(()=>{const d=document,$=id=>d.getElementById(id),pages=[{"label": "Couverture", "page": 1, "url": "/media/ab6571cad8b32a24bfbb.webp"}, {"label": "Les collections", "page": 3, "url": "/media/ac48ca639facb494a08b.webp"}, {"label": "Bougies décoratives", "page": 4, "url": "/media/8c2e0aab515f7c813ecc.webp"}, {"label": "Contenants", "page": 5, "url": "/media/9251c92e287c8d8097d9.webp"}, {"label": "Photophores", "page": 7, "url": "/media/92d3c6397adaee88719b.webp"}, {"label": "Usages professionnels", "page": 10, "url": "/media/794f72322b45226f982a.webp"}, {"label": "Sur mesure", "page": 12, "url": "/media/a7884025d03536df38c7.webp"}],buttons=[...d.querySelectorAll('.reader-index button[data-page]')],dialog=$('preview-dialog');
// The modal offers a readable, scrollable page on small screens.
const viewport=d.createElement('div');
viewport.className='preview-viewport';
viewport.tabIndex=0;
viewport.setAttribute('role','region');
viewport.setAttribute('aria-label','Page du catalogue');
$('preview-image').before(viewport);
viewport.append($('preview-image'));
const zoom=d.createElement('button');
zoom.type='button';
zoom.className='preview-size';
zoom.textContent='Agrandir pour lire';
zoom.setAttribute('aria-pressed','false');
dialog.querySelector('.dialog-head').after(zoom);
const hint=d.createElement('p');
hint.className='preview-hint';
hint.textContent='Faites défiler l’image pour lire toute la page. Au clavier, utilisez les flèches.';
hint.hidden=true;
zoom.after(hint);
function setZoom(on){
 viewport.dataset.zoomed=String(on);
 zoom.setAttribute('aria-pressed',String(on));
 zoom.textContent=on?'Afficher la page entière':'Agrandir pour lire';
 hint.hidden=!on;
 viewport.scrollTo(0,0);
 if(on)viewport.focus();
}
zoom.addEventListener('click',()=>setZoom(viewport.dataset.zoomed!=='true'));
let index=0;function show(n){index=n;let page=pages[n];$('reader-image').src=page.url;$('reader-image').alt=page.label+' — page '+page.page+' du catalogue professionnel';buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));const list=buttons[n].parentElement;if(list.scrollWidth>list.clientWidth)list.scrollTo({left:buttons[n].offsetLeft-list.offsetLeft-(list.clientWidth-buttons[n].offsetWidth)/2,behavior:'instant'});$('prev').disabled=n===0;$('next').disabled=n===pages.length-1;$('reader-label').textContent='Aperçu '+(n+1)+' / '+pages.length+' · Page '+page.page+' sur 14'}buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i)));$('prev').addEventListener('click',()=>{if(index>0)show(index-1)});$('next').addEventListener('click',()=>{if(index<pages.length-1)show(index+1)});$('reader-zoom').addEventListener('click',()=>{let p=pages[index];$('preview-image').src=p.url;$('preview-image').alt=p.label;$('preview-title').textContent=p.label+' — Page '+p.page;setZoom(false);dialog.showModal()});$('preview-close').addEventListener('click',()=>dialog.close());
function purpose(){const p=$('purpose').value;$('submit').innerHTML=(p==='Recevoir le catalogue PDF'?'Demander le catalogue':'Prévisualiser ma demande')+' <span class="arrow">↗</span>'}$('purpose').addEventListener('change',purpose);d.querySelectorAll('[data-purpose]').forEach(a=>a.addEventListener('click',()=>{$('purpose').value=a.dataset.purpose;purpose()}));$('catalogue-form').addEventListener('submit',e=>{e.preventDefault();let v=$('purpose').value,interests=[...d.querySelectorAll('[name="interest"]:checked')].map(x=>x.value);$('status').hidden=false;$('status').textContent='Demande simulée pour '+$('company').value+' : '+v+(interests.length?' · '+interests.join(', '):'')+'. Aucune donnée transmise, aucun PDF envoyé.'});
const menu=d.querySelector('.mobile-toggle'),mm=$('mobile-menu');function close(){menu.setAttribute('aria-expanded','false');mm.classList.remove('open')}menu.addEventListener('click',()=>{let on=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!on));mm.classList.toggle('open',!on)});mm.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));d.addEventListener('keydown',e=>{if(e.key==='Escape')close()});if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){d.documentElement.classList.add('js');let io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.06});d.querySelectorAll('.reveal').forEach(e=>io.observe(e))}show(0);purpose()})();