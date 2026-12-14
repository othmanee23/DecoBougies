import type { SiteSetting } from '@/payload-types'

type SettingsRuntime = typeof globalThis & { __decoBougiesSiteSettings?: SiteSetting }
const runtime = globalThis as SettingsRuntime

export const rememberSiteSettings = (settings: SiteSetting) => {
  runtime.__decoBougiesSiteSettings = settings
}

export const rememberedSiteSettings = () => runtime.__decoBougiesSiteSettings
