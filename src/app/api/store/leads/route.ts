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
  const name=text(raw.name,2,120,'Nom'),company=optional(raw.company,160,'Entreprise')
  if(raw.kind!=='contact'&&!company)throw new Error('Entreprise nécessaire')
  const address=email(raw.email),phone=raw.phone?normalizePhone(raw.phone):''
  if(!raw.details||typeof raw.details!=='object'||Array.isArray(raw.details))throw new Error('Détails invalides')
  const details:Record<string,string>={}
  for(const [k,v] of Object.entries(raw.details)){if(Object.keys(details).length>=60||!/^[a-zA-Z0-9_-]{1,80}$/.test(k))throw new Error('Détails invalides');details[k]=text(v,0,2000,k)}
  const reference='PR-'+randomBytes(8).toString('hex').toUpperCase()
  await (await cms()).create({collection:'leads',overrideAccess:true,data:{reference,kind:raw.kind,name,company,email:address,phone,source:optional(raw.source,200,'Source'),details,consentAt:new Date().toISOString(),status:'new'}})
  return NextResponse.json({reference},{status:201})
 }catch(e){return reject(e)}
}
