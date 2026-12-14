import type { SiteSetting } from '@/payload-types'
import { cms } from '@/lib/payload'
import { rememberedSiteSettings, rememberSiteSettings } from '@/lib/site-settings-state'

export type SiteLink = { label: string; url: string }
export type PublicSiteSettings = { tagline: string; navigation: SiteLink[]; shopNavigation: SiteLink[]; footerLinks: SiteLink[]; seo: { titleSuffix: string; description: string } }

const defaults: PublicSiteSettings = {
  tagline: 'Une lumière. Une empreinte.',
  navigation: [
    { label: 'Les espaces', url: '/professionnels' },
    { label: 'Les objets', url: '/produits' },
    { label: 'Les collections', url: '/collections' },
    { label: 'Contact', url: '/contact' },
  ],
  shopNavigation: [
    { label: 'Boutique', url: '/boutique' },
    { label: 'Panier', url: '/panier' },
    { label: 'Journal', url: '/journal' },
    { label: 'Professionnels ↗', url: '/professionnels' },
  ],
  footerLinks: [
    { label: 'Contact', url: '/contact' },
    { label: 'Mentions légales', url: '/mentions-legales' },
    { label: 'Confidentialité', url: '/politique-confidentialite' },
    { label: 'Le journal', url: '/journal' },
    { label: 'Plan du site', url: '/plan-du-site' },
  ],
  seo: { titleSuffix: 'Déco Bougies', description: 'Créations artisanales de bougies et objets de lumière à Marrakech, Maroc.' },
}

const safeInternalLink = (link: { label?: unknown; url?: unknown }): SiteLink | null => {
  if (typeof link.label !== 'string' || typeof link.url !== 'string') return null
  if (!link.label.trim() || !/^\/(?!\/)[^\\\u0000-\u001f]*$/.test(link.url)) return null
  return { label: link.label.trim(), url: link.url }
}

export const getSiteSettings = async (): Promise<PublicSiteSettings> => {
  try {
    const settings = rememberedSiteSettings() ?? await (await cms('public-site-settings')).findGlobal({ slug: 'site-settings', depth: 0 }) as SiteSetting
    rememberSiteSettings(settings)
    const navigation = (settings.navigation ?? []).map(safeInternalLink).filter((link): link is SiteLink => link !== null)
    const shopNavigation = (settings.shopNavigation ?? []).map(safeInternalLink).filter((link): link is SiteLink => link !== null)
    const footerLinks = (settings.footerLinks ?? []).map(safeInternalLink).filter((link): link is SiteLink => link !== null)
    return {
      tagline: settings.tagline?.trim() || defaults.tagline,
      navigation: navigation.length ? navigation : defaults.navigation,
      shopNavigation: shopNavigation.length ? shopNavigation : defaults.shopNavigation,
      footerLinks: footerLinks.length ? footerLinks : defaults.footerLinks,
      seo: {
        titleSuffix: settings.seo?.titleSuffix?.trim() || defaults.seo.titleSuffix,
        description: settings.seo?.description?.trim() || defaults.seo.description,
      },
    }
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[site-settings] CMS global read failed; serving validated defaults.', error instanceof Error ? error.name : 'UnknownError')
    }
    return defaults
  }
}

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!)
