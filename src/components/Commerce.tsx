'use client'
import {useEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import type {RetailProduct} from '@/lib/products'
import {QuantityField,quantityIsValid} from '@/components/QuantityField'
type Item={id:string;quantity:number}
const key='deco-cart-v1'
const cartEvent='deco-cart-update'
const emptyCartSnapshot='[]'
const fmt=(n:number)=>new Intl.NumberFormat('fr-MA',{style:'currency',currency:'MAD'}).format(n/100)
function parseCart(snapshot:string):Item[]{try{const v=JSON.parse(snapshot);return Array.isArray(v)?v.filter(x=>typeof x.id==='string'&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=99):[]}catch{return []}}
function readCartSnapshot(){return localStorage.getItem(key)||emptyCartSnapshot}
function subscribeCart(onChange:()=>void){window.addEventListener('storage',onChange);window.addEventListener(cartEvent,onChange);return()=>{window.removeEventListener('storage',onChange);window.removeEventListener(cartEvent,onChange)}}
function useCart(){
 const snapshot=useSyncExternalStore(subscribeCart,readCartSnapshot,()=>emptyCartSnapshot)
 const items=useMemo(()=>parseCart(snapshot),[snapshot])
 function update(next:Item[]){localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event(cartEvent))}
 return {items,ready:true,update}
}
function useCatalog(initial:RetailProduct[]|null){
 const [products,setProducts]=useState<RetailProduct[]>(initial||[]),[loading,setLoading]=useState(initial===null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0)
 useEffect(()=>{if(initial!==null)return;let active=true;fetch('/api/store/products',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Catalogue indisponible. Réessayez.');return r.json()}).then(v=>{if(active)setProducts(v)}).catch(()=>{if(active)setError('Le catalogue est momentanément indisponible. Votre panier est conservé.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[initial,attempt])
 function retry(){setLoading(true);setError('');setAttempt(value=>value+1)}
 return {products,loading,error,retry}
}
export function Boutique({products}:{products:RetailProduct[]}){
 const cart=useCart(),[notice,setNotice]=useState<{id:string;message:string}|null>(null),[selectedCategory,setSelectedCategory]=useState('')
 const filters=Array.from(new Map(products.flatMap(p=>[...(p.category?[[`category:${p.category.slug}`,p.category.name] as const]:[]),...p.collections.map(c=>[`collection:${c.slug}`,c.name] as const)])))
 const visibleProducts=selectedCategory?products.filter(p=>selectedCategory.startsWith('category:')?p.category?.slug===selectedCategory.slice(9):p.collections.some(c=>c.slug===selectedCategory.slice(11))):products
 const add=(p:RetailProduct)=>{const old=cart.items.find(i=>i.id===p.id),q=(old?.quantity||0)+1;if(q>p.maxPerOrder){setNotice({id:p.id,message:'Quantité maximale atteinte : '+p.maxPerOrder+'.'});return}cart.update([...cart.items.filter(i=>i.id!==p.id),{id:p.id,quantity:q}]);setNotice({id:p.id,message:q+' article'+(q>1?'s':'')+' dans votre panier.'})}
 return <><div className="shop-eyebrow">Les objets / Boutique particuliers</div><h1>Une lumière.<br/><em>Chez vous.</em></h1><p>Sélectionnez vos créations, composez votre panier et transmettez votre demande de commande. Nous vous recontactons sur WhatsApp pour confirmer les disponibilités, la livraison et les modalités de paiement.</p><Link className="shop-link" href="/panier">Mon panier ({cart.items.reduce((a,b)=>a+b.quantity,0)}) ↗</Link>{!products.length?<div className="shop-notice" style={{marginTop:28}}>La boutique sera ouverte lorsque les premières références et leurs prix auront été renseignées. Découvrez notre <Link href="/produits"><u>catalogue</u></Link>.</div>:<>{filters.length>0&&<nav className="shop-categories" aria-label="Filtrer les produits par catégorie ou collection"><button type="button" aria-pressed={!selectedCategory} onClick={()=>setSelectedCategory('')}>Tout voir</button>{filters.map(([key,label])=><button type="button" key={key} aria-pressed={selectedCategory===key} onClick={()=>setSelectedCategory(key)}>{label}</button>)}</nav>}<div className="shop-grid">{visibleProducts.map(p=><article className="shop-card" key={p.id}><Link className="shop-photo" href={'/boutique/'+p.slug} aria-label={'Découvrir '+p.name}>{p.image?<img src={p.image} alt={p.alt} loading="lazy" width="640" height="480"/>:<span>Visuel à venir</span>}</Link><h2><Link href={'/boutique/'+p.slug}>{p.name}</Link></h2><p>{p.description}</p>{p.collections.length>0&&<p className="shop-collections">{p.collections.map(c=>c.name).join(' · ')}</p>}<p className="shop-price">{fmt(p.priceMinor)}</p><button className="shop-btn" disabled={!cart.ready} onClick={()=>add(p)}>Ajouter au panier <span>+</span></button><div className="shop-card-feedback" role="status">{notice?.id===p.id&&<><p>{notice.message}</p><Link className="shop-link" href="/panier">Voir mon panier ↗</Link></>}</div></article>)}</div></>}</>
}
export function CartOrCheckout({checkout}:{checkout:boolean}){
 const router=useRouter()
 const cart=useCart(),{products,loading,error,retry}=useCatalog(null),[pending,setPending]=useState(false),[notice,setNotice]=useState('')
 const [quantityDrafts,setQuantityDrafts]=useState<Record<string,string>>({})
 const request=useRef<{signature:string;id:string}|null>(null)
 const noticeRef=useRef<HTMLParagraphElement>(null)
 useEffect(()=>{if(notice)noticeRef.current?.focus()},[notice])
 const lookup=new Map(products.map(p=>[p.id,p]));const subtotal=cart.items.reduce((s,i)=>s+(lookup.get(i.id)?.priceMinor||0)*i.quantity,0)
 const quantityError=cart.items.some(i=>!quantityIsValid(quantityDrafts[i.id]??String(i.quantity),lookup.get(i.id)?.maxPerOrder||99))
 const invalid=cart.items.some(i=>!lookup.has(i.id)||i.quantity>(lookup.get(i.id)?.maxPerOrder||0))
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(pending||invalid||quantityError||!cart.items.length)return
  const fd=new FormData(e.currentTarget),values=Object.fromEntries(fd)
  let rid=crypto.randomUUID()
  const signature=JSON.stringify({items:cart.items,...values})
  if(request.current?.signature===signature)rid=request.current.id
  request.current={signature,id:rid}
  setPending(true);setNotice('')
  try{const r=await fetch('/api/store/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...values,consent:fd.get('consent')==='on',items:cart.items,requestId:rid})});const v=await r.json().catch(()=>null);if(!r.ok||!/^DB-[0-9A-F]{16}$/.test(v?.reference||'')){setNotice(typeof v?.error==='string'?v.error:'Le service est momentanément indisponible. Vos informations sont conservées dans ce formulaire. Réessayez.');return}sessionStorage.setItem('deco-receipt',v.reference);request.current=null;cart.update([]);router.push('/commande-recue')}catch{setNotice('La connexion a été interrompue. Vos informations sont conservées dans ce formulaire. Réessayez sans les modifier pour vérifier l’enregistrement de votre demande.')}finally{setPending(false)}
 }
 const summary=<aside className="shop-summary"><h2>Votre sélection</h2>{cart.items.map(i=><p key={i.id}>{i.quantity} × {lookup.get(i.id)?.name||'Indisponible'}</p>)}<hr/><p className="shop-price">{quantityError?'Sous-total à recalculer':'Sous-total : '+fmt(subtotal)}</p>{quantityError&&<p role="alert">Corrigez les quantités pour actualiser le total et continuer.</p>}<p>Livraison : à confirmer.<br/>Paiement : à convenir.</p>{invalid&&<p role="alert">Un article n’est plus disponible ou dépasse la quantité autorisée. <Link href="/panier"><u>Modifier le panier</u></Link>.</p>}{checkout?<Link className="shop-link" href="/panier">Modifier le panier</Link>:!invalid&&!quantityError&&<Link className="shop-btn" href="/checkout">Continuer ma commande ↗</Link>}</aside>
 return <><div className="shop-eyebrow">Boutique / {checkout?'Coordonnées':'Votre sélection'}</div><h1>{checkout?'Finaliser':'Votre'}<br/><em>{checkout?'la demande.':'panier.'}</em></h1>
 <p>Pas de paiement en ligne. Le montant des produits est indicatif avant confirmation des disponibilités et des frais de livraison sur WhatsApp.</p>
 {!cart.ready||loading?<p role="status">Chargement de votre sélection…</p>:error?<div className="shop-notice"><p role="alert">{error}</p><button type="button" className="shop-btn" onClick={retry}>Réessayer le chargement ↻</button></div>:!cart.items.length?<><p>Votre panier est vide.</p><Link className="shop-btn" href="/boutique">Découvrir la boutique ↗</Link></>:<div className={'shop-layout'+(checkout?' shop-checkout-layout':'')}>{checkout&&summary}<div className="shop-order-details">{checkout?<form className="shop-form" onSubmit={submit}>
 <div className="shop-form-intro"><h2>Vos coordonnées</h2><p>Les champs marqués d’un * sont obligatoires.</p></div>
 <label className="shop-field">Nom complet *<input name="name" autoComplete="name" required minLength={2} maxLength={120}/></label>
 <label className="shop-field">Numéro WhatsApp *<input name="phone" type="tel" autoComplete="tel" placeholder="+212…" required maxLength={30}/></label>
 <label className="shop-field">Email (facultatif)<input name="email" type="email" autoComplete="email" maxLength={254}/></label>
 <label className="shop-field">Ville *<input name="city" autoComplete="address-level2" required minLength={2} maxLength={100}/></label>
 <label className="shop-field shop-field-wide">Adresse de livraison *<textarea name="address" autoComplete="street-address" required minLength={5} maxLength={300}/></label>
 <label className="shop-field shop-field-wide">Instructions (facultatif)<textarea name="notes" maxLength={700}/></label>
 <label className="shop-consent"><input type="checkbox" name="consent" required/><span>J’accepte le traitement de mes données pour cette demande et que Déco Bougies me contacte sur WhatsApp. <Link href="/politique-confidentialite">Confidentialité</Link>.</span></label>
 <button disabled={pending||invalid} className="shop-btn" type="submit">{pending?'Transmission…':'Envoyer ma commande'} ↗</button>{notice&&<p ref={noticeRef} tabIndex={-1} role="alert" className="shop-notice">{notice}</p>}
 </form>:<>{cart.items.map(i=>{const p=lookup.get(i.id);return <div className="shop-row" key={i.id}><div><strong>{p?.name||'Référence indisponible'}</strong><div>{p?fmt(p.priceMinor*i.quantity):'À retirer'}</div></div><QuantityField productName={p?.name||i.id} maximum={p?.maxPerOrder||99} value={quantityDrafts[i.id]??String(i.quantity)} onChange={value=>{setQuantityDrafts(previous=>{const next={...previous};if(quantityIsValid(value,p?.maxPerOrder||99))delete next[i.id];else next[i.id]=value;return next});if(quantityIsValid(value,p?.maxPerOrder||99))cart.update(cart.items.map(x=>x.id===i.id?{...x,quantity:Number(value)}:x))}}/><button onClick={()=>{setQuantityDrafts(previous=>{const next={...previous};delete next[i.id];return next});cart.update(cart.items.filter(x=>x.id!==i.id))}}>Retirer</button></div>})}<Link className="shop-link" href="/boutique">Continuer ma sélection ↗</Link></>}</div>{!checkout&&summary}</div>}</>
}
function readReceipt(){const value=sessionStorage.getItem('deco-receipt')||'';return /^DB-[0-9A-F]{16}$/.test(value)?value:''}
function subscribeReceipt(onChange:()=>void){window.addEventListener('storage',onChange);return()=>window.removeEventListener('storage',onChange)}
export function Receipt(){const reference=useSyncExternalStore(subscribeReceipt,readReceipt,()=> '');return <><div className="shop-eyebrow">Boutique / Confirmation</div><h1>{reference?'Merci pour':'Votre'}<br/><em>{reference?'votre demande.':'sélection.'}</em></h1>{reference?<><p className="shop-notice">Votre commande a été enregistrée. Référence : <strong>{reference}</strong>.</p><p>Nous vous contacterons sur WhatsApp pour confirmer les disponibilités, la livraison et les modalités de paiement.</p></>:<p>Aucune réception confirmée pour cette visite. Retrouvez la boutique ou votre panier.</p>}<Link className="shop-btn" href="/boutique">Retour à la boutique ↗</Link></>}

export function RetailDetail({product:p}:{product:RetailProduct}){
 const cart=useCart(),[quantity,setQuantity]=useState('1'),[notice,setNotice]=useState('')
 const validQuantity=quantityIsValid(quantity,p.maxPerOrder)
 function add(){if(!validQuantity)return;const existing=cart.items.find(i=>i.id===p.id);const q=(existing?.quantity||0)+Number(quantity);if(q>p.maxPerOrder){setNotice('Quantité maximale dépassée.');return}cart.update([...cart.items.filter(i=>i.id!==p.id),{id:p.id,quantity:q}]);setNotice('Ajouté au panier.')}
 return <><Link className="shop-link" href="/boutique">← Boutique</Link><div className="shop-layout shop-detail-layout"><div className="shop-photo">{p.image?<img src={p.image} alt={p.alt} width="640" height="480" fetchPriority="high"/>:<span>Visuel à venir</span>}</div><div><div className="shop-eyebrow">{p.sku} / Les objets</div><h1 className="shop-detail-title">{p.name}</h1><p>{p.description}</p><p className="shop-price">{fmt(p.priceMinor)}</p><QuantityField productName={p.name} maximum={p.maxPerOrder} value={quantity} onChange={setQuantity}/><div style={{marginTop:18}}><button disabled={!cart.ready||!validQuantity} className="shop-btn" onClick={add}>Ajouter au panier +</button></div><p aria-live="polite">{notice}</p><Link className="shop-link" href="/panier">Voir mon panier ↗</Link><p>Disponibilité, livraison et paiement à confirmer manuellement sur WhatsApp.</p></div></div></>
}
