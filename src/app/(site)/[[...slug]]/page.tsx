import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { pages,canIndex,siteUrl,live } from '@/lib/site'
import { PrototypePage } from '@/components/PrototypePage'
type Props={params:Promise<{slug?:string[]}>}
export function generateStaticParams(){return Object.keys(pages).filter(p=>p!=='/404').map(p=>({slug:p==='/'?[]:p.slice(1).split('/')}))}
export const dynamicParams=true
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const path='/'+(slug||[]).join('/');const page=pages[path];if(!page)return {title:'Page introuvable | Déco Bougies',robots:{index:false,follow:false}}
 return {title:page.title,description:page.description,robots:{index:canIndex(path),follow:live},...(live&&canIndex(path)?{alternates:{canonical:siteUrl+path},openGraph:{title:page.title,description:page.description,url:siteUrl+path,locale:'fr_MA',siteName:'Déco Bougies',type:'website'}}:{})}
}
export default async function Page({params}:Props){
 const {slug}=await params;const path='/'+(slug||[]).join('/');if(!pages[path]||path==='/404')notFound();return <><PrototypePage page={pages[path]} path={path}/>{canIndex(path)&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(path==='/'?{'@context':'https://schema.org','@type':'Organization',name:'Déco Bougies',url:siteUrl}:{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Accueil',item:siteUrl},{'@type':'ListItem',position:2,name:pages[path].title,item:siteUrl+path}]}).replace(/</g,'\\u003c')}}/>}</>
}
