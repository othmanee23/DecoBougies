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
