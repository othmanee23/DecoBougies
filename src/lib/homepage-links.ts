import { JSDOM } from 'jsdom'

const destinations: Record<string, string> = {
  'Hôtels & riads': '/professionnels/hotels-riads',
  'Spas & bien-être': '/professionnels/spas',
  Restaurants: '/professionnels/restaurants',
  Événementiel: '/professionnels/evenements',
  Entreprises: '/professionnels/entreprises',
  Revendeurs: '/professionnels/revendeurs',
  'Collection Essentiels': '/collections/essentiels',
  'Collection Matières': '/collections/matieres',
  'Collection Empreintes': '/collections/empreintes',
  'Bougies décoratives': '/produits/bougies-decoratives',
  'Catalogue professionnel': '/catalogue-professionnel',
  'Création sur mesure': '/sur-mesure',
}

/** Resolve original one-page prototype links without overwriting edited CMS destinations. */
export function prepareLegacyPresentation(html: string, path?: string): { html: string; mainId: string } {
  const window = new JSDOM(html).window
  try {
    for (const link of path === '/' ? window.document.querySelectorAll('a[href="#contact"]') : []) {
      const key = link.getAttribute('data-sector') || link.getAttribute('data-product') || ''
      if (destinations[key]) link.setAttribute('href', destinations[key])
    }
    if (path === '/merci') {
      // The server cannot read the tab's receipt. Never render success before it is restored.
      const status = window.document.querySelector('.status-grid')
      const heading = status?.querySelector('h1')
      if (heading) heading.innerHTML = 'Votre<br><em>projet.</em>'
      const meta = status?.querySelector('.meta')
      if (meta) meta.textContent = 'Demande de devis / Votre projet'
      const intro = status?.querySelector('p')
      if (intro) intro.textContent = 'Présentez-nous votre projet pour préparer une demande de devis, ou poursuivez la découverte de nos créations.'
      const note = status?.querySelector('.notice')
      if (note) note.textContent = 'Aucune confirmation de réception pour cette visite. Vous pouvez nous présenter votre projet avec le formulaire de devis.'
      const mark = status?.querySelector<HTMLElement>('.art .number')
      if (mark) mark.hidden = true
      const action = status?.querySelector<HTMLAnchorElement>('.actions .solid')
      if (action) {
        action.href = '/demander-un-devis'
        action.setAttribute('data-route', '/demander-un-devis')
        action.innerHTML = 'Présenter mon projet <span aria-hidden="true">↗</span>'
      }
    }
    if (path === '/professionnels') {
      const intro = window.document.querySelector('.trade-hub .head > p')
      if (intro) {
        const copy = window.document.createElement('div')
        copy.className = 'trade-intro-copy'
        intro.replaceWith(copy)
        copy.append(intro)
        const actions = window.document.createElement('div')
        actions.className = 'trade-intro-actions'
        for (const [href, label] of [['#contact', 'Présenter mon projet ↗'], ['#applications', 'Explorer les secteurs ↓']]) {
          if (!window.document.querySelector(href)) continue
          const link = window.document.createElement('a')
          link.href = href
          link.textContent = label
          actions.append(link)
        }
        copy.append(actions)
      }
    }
    if (path === '/contact' && window.document.querySelector('#contact')) {
      const layout = window.document.querySelector('.contact-work .layout')
      const formColumn = layout?.querySelector(':scope > .contact-main')
      if (formColumn) layout?.prepend(formColumn)
      const intro = window.document.querySelector('.contact-hero .wrap > p')
      if (intro && !intro.querySelector('a[href="#contact"]')) {
        const link = window.document.createElement('a')
        link.className = 'contact-direct-link'
        link.href = '#contact'
        link.textContent = 'Écrivez-nous ↓'
        intro.append(link)
      }
    }
    const utility = window.document.querySelector('.db-commerce-bar div')
    if (utility) {
      // Compact only the original labels; retain owner-edited copy and destinations.
      const shortcuts: Record<string, string> = {
        'Boutique particuliers ↗': 'Boutique',
        'Espace professionnel ↗': 'Espace pro',
      }
      for (const link of utility.querySelectorAll('a')) {
        const label = link.textContent?.trim() || ''
        if (!shortcuts[label]) continue
        link.setAttribute('aria-label', label)
        const full = window.document.createElement('span')
        full.className = 'db-utility-full'
        full.textContent = label
        const compact = window.document.createElement('span')
        compact.className = 'db-utility-compact'
        compact.textContent = shortcuts[label]
        link.replaceChildren(full, compact)
      }
      const project = window.document.createElement('button')
      project.type = 'button'
      project.className = 'db-project-trigger'
      project.setAttribute('data-shared-project', '')
      project.setAttribute('data-project-pending', '')
      project.setAttribute('aria-haspopup', 'dialog')
      project.disabled = true
      project.textContent = 'Mon projet (0)'
      utility.append(project)
    }
    // Selection must not accept clicks while only the historical page handler is ready.
    for (const control of window.document.querySelectorAll<HTMLButtonElement>('button[data-add],button[data-open-selection],button#add,button#detail-add')) {
      control.disabled = true
      control.setAttribute('data-project-pending', '')
    }
    const main = window.document.querySelector('main')
    const mainId = main?.id || 'db-main'
    if (main) { main.id = mainId; main.tabIndex = -1 }
    return { html: window.document.body.innerHTML, mainId }
  } finally {
    window.close()
  }
}
