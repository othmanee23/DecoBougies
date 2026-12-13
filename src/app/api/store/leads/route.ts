import { NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { cms } from '@/lib/payload'
import { publicJSON,enabled,reject } from '@/lib/public-request'
import { text,email,optional,normalizePhone } from '@/lib/domain.mjs'
export const runtime='nodejs'
export async function POST(req:Request){
 try{
  const raw=await publicJSON(req,enabled('ENABLE_LEADS'))
  if(raw.consent!==true||!['quote','catalogue','contact'].includes(raw.kind))throw new Error('Invalid lead')
  if(typeof raw.requestId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw.requestId))throw new Error('Identifiant de demande invalide.')
  const name=text(raw.name,2,120,'Nom'),company=optional(raw.company,160,'Entreprise')
  if(raw.kind!=='contact'&&!company)throw new Error('Entreprise nécessaire')
  const address=email(raw.email),phone=raw.phone?normalizePhone(raw.phone):''
  if(!raw.details||typeof raw.details!=='object'||Array.isArray(raw.details))throw new Error('Détails invalides')
  const details:Record<string,string>={}
  for(const [k,v] of Object.entries(raw.details)){if(Object.keys(details).length>=60||!/^[a-zA-Z0-9_-]{1,80}$/.test(k))throw new Error('Détails invalides');details[k]=text(v,0,2000,k)}
  const payload=await cms()
  const seen=await payload.find({collection:'leads',where:{requestId:{equals:raw.requestId}},depth:0,limit:1,overrideAccess:true})
  if(seen.docs[0])return NextResponse.json({reference:seen.docs[0].reference},{status:200})
  const reference='PR-'+randomBytes(8).toString('hex').toUpperCase()
  try{
   await payload.create({collection:'leads',overrideAccess:true,data:{reference,requestId:raw.requestId,kind:raw.kind,name,company,email:address,phone,source:optional(raw.source,200,'Source'),details,consentAt:new Date().toISOString(),status:'new'}})
   return NextResponse.json({reference},{status:201})
  }catch(e){
   const retry=await payload.find({collection:'leads',where:{requestId:{equals:raw.requestId}},depth:0,limit:1,overrideAccess:true})
   if(retry.docs[0])return NextResponse.json({reference:retry.docs[0].reference})
   throw e
  }
 }catch(e){return reject(e)}
}
