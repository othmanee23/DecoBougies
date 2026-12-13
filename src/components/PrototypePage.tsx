import Script from 'next/script'
import type { PageContent } from '@/lib/site'
export function PrototypePage({page}:{page:PageContent}){
 const body=page.body.includes('db-shared-footer')?page.body.replace('</footer>','<a href="/journal">Le journal</a></footer>'):page.body
 return <>
 <link rel="stylesheet" href={'/pages/'+page.slug+'.css'}/>
 <link rel="stylesheet" href="/pages/common.css"/>
 <div dangerouslySetInnerHTML={{__html:body}}/>
 <Script id="deco-page-script" src={'/pages/'+page.slug+'.js'} strategy="afterInteractive"/>
 <Script id="deco-global" src="/pages/integration.js" strategy="afterInteractive"/>
 </>
}
