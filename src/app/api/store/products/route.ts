import { NextResponse } from 'next/server'
import { retailProducts } from '@/lib/products'
export const dynamic='force-dynamic'
export async function GET(){try{return NextResponse.json(await retailProducts(),{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Catalogue momentanément indisponible.'},{status:503})}}
