import Script from 'next/script'
import type { PageContent } from '@/lib/site'
export function PrototypePage({page,path}:{page:PageContent;path:string}){
 return <>
 <link rel="stylesheet" href={'/pages/'+page.slug+'.css'}/>
 <link rel="stylesheet" href="/pages/common.css"/>
 <div dangerouslySetInnerHTML={{__html:page.body}}/>
 <Script id="deco-page-script" src={'/pages/'+page.slug+'.js'} strategy="afterInteractive"/>
 <Script id="deco-global" src="/pages/integration.js" strategy="afterInteractive"/>
 </>
}
