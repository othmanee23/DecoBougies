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
