import type {Metadata} from 'next'
import Link from 'next/link'
import Image from 'next/image'
import {notFound} from 'next/navigation'
import {ShopShell} from '@/components/ShopShell'
import {findPublishedArticle} from '@/lib/articles'
import {live,siteUrl} from '@/lib/site'

export const dynamic='force-dynamic'
type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const article=await findPublishedArticle(slug);if(!article)return {title:'Article introuvable | Déco Bougies',robots:{index:false,follow:false}};const title=article.seoTitle||article.title;const description=article.seoDescription||article.excerpt;return {title:title+' | Déco Bougies',description,robots:{index:live,follow:live},...(live?{alternates:{canonical:siteUrl+'/journal/'+article.slug},openGraph:{title,description,url:siteUrl+'/journal/'+article.slug,locale:'fr_MA',siteName:'Déco Bougies',type:'article'}}:{})}}
export default async function ArticlePage({params}:Props){const {slug}=await params;const article=await findPublishedArticle(slug);if(!article)notFound();const cover=article.cover&&typeof article.cover==='object'?article.cover:null;return <ShopShell><Link className="shop-link" href="/journal">← Le journal</Link><div className="shop-eyebrow">Déco Bougies / Journal</div><h1>{article.title}</h1><p className="journal-excerpt">{article.excerpt}</p>{cover?.url&&<Image className="journal-cover" src={cover.url} alt={cover.alt||''} width={1200} height={800} sizes="(max-width: 800px) 90vw, 1200px"/>}<div className="journal-body">{article.body.split(/\n{2,}/).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div></ShopShell>}
