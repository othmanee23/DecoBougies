import { cms } from '@/lib/payload'
export type RetailProduct={id:string;slug:string;name:string;sku:string;description:string;priceMinor:number;family:string;maxPerOrder:number;image:string;alt:string}
export async function retailProducts():Promise<RetailProduct[]> {
 const p=await cms()
 const result=await p.find({collection:'products',where:{active:{equals:true}},sort:'name',pagination:false,depth:1,overrideAccess:false})
 return result.docs.map(d=>{
  const photo=d.photo&&typeof d.photo==='object'?d.photo:null
  return {id:String(d.id),slug:String(d.slug),name:String(d.name),sku:String(d.sku),description:String(d.description||''),priceMinor:Number(d.priceMinor),family:String(d.family),maxPerOrder:Number(d.maxPerOrder||99),image:photo?.sizes?.card?.url||photo?.url||'',alt:String(d.alt||photo?.alt||d.name)}
 })
}
