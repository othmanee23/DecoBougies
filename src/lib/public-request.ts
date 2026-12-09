import { NextResponse } from 'next/server'
const windowMs=60_000
const buckets=new Map<string,{count:number;until:number}>()
export async function publicJSON(req:Request,enabled:boolean){
 if(!enabled)throw new Error('SERVICE_DISABLED')
 const origin=req.headers.get('origin')
 const expected=process.env.SITE_URL?new URL(process.env.SITE_URL).origin:new URL(req.url).origin
 if(origin!==expected)throw new Error('ORIGIN')
 if(!req.headers.get('content-type')?.startsWith('application/json'))throw new Error('FORMAT')
 const now=Date.now();const key=req.headers.get('x-real-ip')||'application'
 for(const [k,v] of buckets)if(v.until<now)buckets.delete(k)
 const bucket=buckets.get(key)||{count:0,until:now+windowMs};if(++bucket.count>20)throw new Error('RATE');buckets.set(key,bucket)
 const contentLength=Number(req.headers.get('content-length')||0);if(contentLength>32768)throw new Error('SIZE')
 const reader=req.body?.getReader();if(!reader)throw new Error('FORMAT')
 const chunks:Uint8Array[]=[];let total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>32768){await reader.cancel();throw new Error('SIZE')}chunks.push(value)}
 const json=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!json||typeof json!=='object'||Array.isArray(json))throw new Error('FORMAT');return json
}
export function reject(e:unknown){const m=e instanceof Error?e.message:'';const map:Record<string,[number,string]>={SERVICE_DISABLED:[503,'Service indisponible : mise en service en attente.'],ORIGIN:[403,'Origine non autorisée.'],FORMAT:[400,'Format invalide.'],SIZE:[413,'Demande trop volumineuse.'],RATE:[429,'Trop de demandes, réessayez dans un instant.']};const [status,error]=map[m]||[400,'Vérifiez les informations saisies et réessayez.'];return NextResponse.json({error},{status})}
export function enabled(feature:string){return process.env[feature]==='true'&&(process.env.NODE_ENV!=='production'||process.env.LEGAL_READY==='true')}
