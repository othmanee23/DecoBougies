import Script from 'next/script'
import type { PageContent } from '@/lib/site'
import {escapeHtml,getSiteSettings} from '@/lib/site-settings'
export async function PrototypePage({page}:{page:PageContent}){
 const settings=await getSiteSettings()
 const desktopLinks=settings.navigation.map(item=>`<a href="${escapeHtml(item.url)}">${escapeHtml(item.label)}</a>`).join('')
 const mobileLinks=settings.navigation.map(item=>`<a href="${escapeHtml(item.url)}">${escapeHtml(item.label)} <span aria-hidden="true">↗</span></a>`).join('')
 const footerLinks=settings.footerLinks.map(item=>`<a href="${escapeHtml(item.url)}">${escapeHtml(item.label)}</a>`).join('')
 const body=page.body
  .replace(/<div class="navlinks">[\s\S]*?<\/div>/,`<div class="navlinks">${desktopLinks}</div>`)
  .replace(/<div id="mobile-menu" class="mobile-menu">[\s\S]*?<\/div>/,`<div id="mobile-menu" class="mobile-menu">${mobileLinks}<a href="/demander-un-devis">Demander un devis <span aria-hidden="true">↗</span></a></div>`)
  .replace(/<footer class="db-shared-footer">[\s\S]*?<\/footer>/,`<footer class="db-shared-footer"><span>Déco Bougies · ${escapeHtml(settings.tagline)}</span>${footerLinks}</footer>`)
 return <>
 <link rel="stylesheet" href={'/pages/'+page.slug+'.css'}/>
 <link rel="stylesheet" href="/pages/common.css"/>
 <div dangerouslySetInnerHTML={{__html:body}}/>
 <Script id="deco-page-script" src={'/pages/'+page.slug+'.js'} strategy="afterInteractive"/>
 <Script id="deco-global" src="/pages/integration.js" strategy="afterInteractive"/>
 </>
}
