import React from 'react'
import type {Metadata} from 'next'
import {getSiteSettings} from '@/lib/site-settings'

export const dynamic='force-dynamic'

export async function generateMetadata():Promise<Metadata>{
 const settings=await getSiteSettings()
 return {title:{default:settings.seo.titleSuffix,template:'%s'},description:settings.seo.description,applicationName:settings.seo.titleSuffix,openGraph:{siteName:settings.seo.titleSuffix,type:'website',locale:'fr_MA'}}
}

export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><body>{children}</body></html>}
