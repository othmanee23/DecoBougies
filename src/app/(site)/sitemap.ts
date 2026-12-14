import type { MetadataRoute } from 'next'
import { pages,canIndex,siteUrl,live } from '@/lib/site'
import {retailProducts} from '@/lib/products'
import {publishedArticles} from '@/lib/articles'
export const dynamic='force-dynamic'
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=Object.keys(pages).filter(canIndex).map(path=>({url:siteUrl+path}))
 if(live&&process.env.ENABLE_ORDERS==='true'){
  try{const products=await retailProducts();if(products.length)base.push({url:siteUrl+'/boutique'},...products.map(p=>({url:siteUrl+'/boutique/'+p.slug})))}catch{}
 }
 if(live){try{const articles=await publishedArticles();if(articles.length)base.push({url:siteUrl+'/journal'},...articles.map(article=>({url:siteUrl+'/journal/'+article.slug,lastModified:article.publishedAt}))) }catch{}}
 return base
}
