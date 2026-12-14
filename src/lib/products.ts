import { cms } from '@/lib/payload'
export type RetailProduct={id:string;slug:string;name:string;sku:string;description:string;priceMinor:number;family:string;category:{name:string;slug:string}|null;collections:{name:string;slug:string}[];maxPerOrder:number;image:string;alt:string}
export async function retailProducts():Promise<RetailProduct[]> {
 const p=await cms()
 const result=await p.find({collection:'products',where:{active:{equals:true}},sort:'name',pagination:false,depth:1,overrideAccess:false})
 return result.docs.map(d=>{
  const photo=d.photo&&typeof d.photo==='object'?d.photo:null
  const category=d.category&&typeof d.category==='object'&&d.category.active===true?d.category:null
  const collections=Array.isArray(d.collections)?d.collections.flatMap((value):{name:string;slug:string}[]=>{const item=value as unknown as {name?:unknown;slug?:unknown;active?:unknown}|null;if(!item||item.active!==true||typeof item.name!=='string'||typeof item.slug!=='string')return [];return [{name:item.name,slug:item.slug}]}):[]
  return {id:String(d.id),slug:String(d.slug),name:String(d.name),sku:String(d.sku),description:String(d.description||''),priceMinor:Number(d.priceMinor),family:String(d.family),category:category?{name:String(category.name),slug:String(category.slug)}:null,collections,maxPerOrder:Number(d.maxPerOrder||99),image:photo?.sizes?.card?.url||photo?.url||'',alt:String(d.alt||photo?.alt||d.name)}
 })
}
