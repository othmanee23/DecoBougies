import { cache } from 'react'
import { cms } from '@/lib/payload'
import type {Where} from 'payload'
import type {Article} from '@/payload-types'

const publishedConditions=():Where[]=>[{status:{equals:'published'}},{publishedAt:{less_than_equal:new Date()}}]
export const publishedArticles=cache(async()=>{
 const payload=await cms()
 const result=await payload.find({collection:'articles',where:{and:publishedConditions()},sort:'-publishedAt',pagination:false,depth:1,overrideAccess:false})
 return result.docs
})
export const findPublishedArticle=cache(async(slug:string)=>{
 const payload=await cms()
 const result=await payload.find({collection:'articles',where:{and:[...publishedConditions(),{slug:{equals:slug}}]},limit:1,depth:1,overrideAccess:false})
 return (result.docs[0] as Article|undefined)||null
})
