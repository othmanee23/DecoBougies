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
      integrationScript.type = 'module'
      integrationScript.src = `/pages/integration.js?visit=${load}`
      integrationScript.async = false
      document.body.append(integrationScript)
    }
    // Strict Mode replays effects in development. Removing an already appended
    // module script does not cancel its execution, so defer insertion until the
    // replay cleanup has had a chance to cancel this instance.
    queueMicrotask(() => {
      if (active) document.body.append(pageScript)
    })

    const menu = document.querySelector<HTMLButtonElement>('.menu-toggle, .mobile-toggle')
    const drawer = menu && document.getElementById(menu.getAttribute('aria-controls') ?? '')
    const closeMenu = () => {
      menu?.setAttribute('aria-expanded', 'false')
      drawer?.classList.remove('open')
    }
    const escapeMenu = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
        closeMenu()
        menu.focus()
      }
    }
    const outsideMenu = (event: PointerEvent) => {
      if (event.target instanceof Node && !menu?.contains(event.target) && !drawer?.contains(event.target)) closeMenu()
    }
    document.addEventListener('keydown', escapeMenu, true)
    document.addEventListener('pointerdown', outsideMenu)

    return () => {
      active = false
      pageScript.remove()
      integrationScript?.remove()
      document.removeEventListener('keydown', escapeMenu, true)
      document.removeEventListener('pointerdown', outsideMenu)
      document.documentElement.classList.remove('js')
    }
  }, [slug])

  return null
}
