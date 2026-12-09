import pagesJson from '@/content/pages.json'
export type PageContent={title:string;description:string;slug:string;body:string;indexable:boolean;candidate:boolean;schema:string}
export const pages=pagesJson as Record<string,PageContent>
export const live=process.env.SITE_INDEXABLE==='true' && Boolean(process.env.SITE_URL?.startsWith('https://')) && process.env.LEGAL_READY==='true'
export const siteUrl=(process.env.SITE_URL||'http://localhost:3000').replace(/\/$/,'')
export const canIndex=(path:string)=>live&&Boolean(pages[path]?.indexable)&&!pages[path]?.candidate
