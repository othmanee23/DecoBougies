'use client'
import React from 'react'
import { useFormFields } from '@payloadcms/ui'
import { whatsappUrl } from '@/lib/domain.mjs'
export function WhatsAppField(){
 const phone=useFormFields(([fields])=>fields['customer.phone']?.value)
 const reference=useFormFields(([fields])=>fields.reference?.value)
 if(typeof phone!=='string'||typeof reference!=='string')return null
 let href:string;try{href=whatsappUrl(phone,reference)}catch{return null}
 return <div style={{margin:'18px 0'}}><a href={href} target="_blank" rel="noopener noreferrer" style={{display:'inline-block',padding:'12px 18px',background:'#555A43',color:'#fff',textDecoration:'none'}}>Ouvrir WhatsApp ↗</a><p>Envoi manuel. Aucun message n’est envoyé automatiquement ; mettez ensuite à jour le statut.</p></div>
}
