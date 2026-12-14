import type { PageContent } from '@/lib/site'
import {escapeHtml,getSiteSettings} from '@/lib/site-settings'
import { cms } from '@/lib/payload'
import { sanitizePageHtml } from '@/lib/sanitize-page-html'
import { legacyPageHtml, rememberLegacyPage } from '@/lib/legacy-page-state'
import { LegacyPageScripts } from '@/components/LegacyPageScripts'
export async function PrototypePage({page,path}:{page:PageContent;path?:string}){
 const settings=await getSiteSettings()
 let source=(path&&legacyPageHtml(path))||page.body
 if(path){
  try {
   if(!legacyPageHtml(path)){
    const result=await (await cms('public-legacy-pages')).find({collection:'legacy-pages',where:{path:{equals:path}},limit:1,depth:0,overrideAccess:true})
    const doc=result.docs[0]
    if(doc){rememberLegacyPage(doc);source=legacyPageHtml(path)||source}
   }
  }catch(error){
   if(process.env.NODE_ENV!=='production')console.error('[legacy-pages] CMS read failed; using bundled source page.',error instanceof Error?error.name:'UnknownError')
  }
 }
 const desktopLinks=settings.navigation.map(item=>`<a href="${escapeHtml(item.url)}">${escapeHtml(item.label)}</a>`).join('')
 const mobileLinks=settings.navigation.map(item=>`<a href="${escapeHtml(item.url)}">${escapeHtml(item.label)} <span aria-hidden="true">↗</span></a>`).join('')
 const footerLinks=settings.footerLinks.map(item=>`<a href="${escapeHtml(item.url)}">${escapeHtml(item.label)}</a>`).join('')
 const body=sanitizePageHtml(source)
  .replace(/<div class="navlinks">[\s\S]*?<\/div>/,`<div class="navlinks">${desktopLinks}</div>`)
  .replace(/<div id="mobile-menu" class="mobile-menu">[\s\S]*?<\/div>/,`<div id="mobile-menu" class="mobile-menu">${mobileLinks}<a href="/demander-un-devis">Demander un devis <span aria-hidden="true">↗</span></a></div>`)
  .replace(/<footer class="db-shared-footer">[\s\S]*?<\/footer>/,`<footer class="db-shared-footer"><span>Déco Bougies · ${escapeHtml(settings.tagline)}</span>${footerLinks}</footer>`)
 return <>
 <link rel="stylesheet" href={'/pages/'+page.slug+'.css'}/>
 <link rel="stylesheet" href="/pages/common.css"/>
 <div dangerouslySetInnerHTML={{__html:body}}/>
 <LegacyPageScripts slug={page.slug}/>
 </>
}
