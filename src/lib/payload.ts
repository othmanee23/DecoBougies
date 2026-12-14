import { getPayload } from 'payload'
import config from '@payload-config'
export const cms=(key='default')=>getPayload({config,key})
