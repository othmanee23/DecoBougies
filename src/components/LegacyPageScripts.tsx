'use client'

import { useEffect } from 'react'

export function LegacyPageScripts({ slug }: { slug: string }) {
  useEffect(() => {
    let active = true
    let integrationScript: HTMLScriptElement | undefined
    const pageScript = document.createElement('script')
    const scope = window as typeof window & { __decoLegacyScriptLoad?: number }
    const load = scope.__decoLegacyScriptLoad = (scope.__decoLegacyScriptLoad ?? 0) + 1
    pageScript.type = 'module'
    pageScript.src = `/pages/${encodeURIComponent(slug)}.js?visit=${load}`
    pageScript.onload = () => {
      if (!active) return
      integrationScript = document.createElement('script')
      integrationScript.src = '/pages/integration.js'
      integrationScript.async = false
      document.body.append(integrationScript)
    }
    document.body.append(pageScript)

    return () => {
      active = false
      pageScript.remove()
      integrationScript?.remove()
    }
  }, [slug])

  return null
}
