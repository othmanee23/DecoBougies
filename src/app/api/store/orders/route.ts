import { NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { cms } from '@/lib/payload'
import { enabled,publicJSON,reject } from '@/lib/public-request'
import { validateOrder,priceOrder } from '@/lib/domain.mjs'
export const runtime='nodejs'
export async function POST(req:Request){
 try {
  const raw=await publicJSON(req,enabled('ENABLE_ORDERS'))
  const valid=validateOrder(raw);const payload=await cms()
  const seen=await payload.find({collection:'orders',where:{requestId:{equals:valid.requestId}},depth:0,limit:1,overrideAccess:true})
  if(seen.docs[0])return NextResponse.json({reference:seen.docs[0].reference},{status:200})
  const productIds=valid.items.map(i=>i.id)
  const found=await payload.find({collection:'products',where:{and:[{id:{in:productIds}},{active:{equals:true}}]},limit:30,depth:0,overrideAccess:false})
  const priced=priceOrder(valid.items,found.docs)
  const reference='DB-'+randomBytes(8).toString('hex').toUpperCase()
  try{
   await payload.create({collection:'orders',overrideAccess:true,data:{reference,requestId:valid.requestId,customer:valid.customer,...priced,status:'new',consentAt:new Date().toISOString()}})
   return NextResponse.json({reference},{status:201})
  }catch(e){
   const retry=await payload.find({collection:'orders',where:{requestId:{equals:valid.requestId}},depth:0,limit:1,overrideAccess:true})
   if(retry.docs[0])return NextResponse.json({reference:retry.docs[0].reference})
   throw e
  }
 }catch(e){return reject(e)}
}
