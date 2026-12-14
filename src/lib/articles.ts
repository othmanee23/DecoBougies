import { cache } from 'react'
import { cms } from '@/lib/payload'
import type {Where} from 'payload'

const publishedWhere=(slug?:string):Where=>({and:[
 {status:{equals:'published'}},
 {publishedAt:{less_than_equal:new Date().toISOString()}},
 ...(slug?[{slug:{equals:slug}}]:[]),
]})
export const publishedArticles=cache(async()=>{
 const payload=await cms()
 const result=await payload.find({collection:'articles',where:publishedWhere(),sort:'-publishedAt',pagination:false,depth:1,overrideAccess:false})
 return result.docs
})
export const findPublishedArticle=cache(async(slug:string)=>{
 const payload=await cms()
 const result=await payload.find({collection:'articles',where:publishedWhere(slug),limit:1,depth:1,overrideAccess:false})
 return result.docs[0]||null
})
