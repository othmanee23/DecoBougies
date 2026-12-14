type LegacyBlock = { html?: unknown }
type LegacyPageLike = { path?: unknown; content?: unknown }

declare global {
  var __decoBougiesLegacyPageHtml: Map<string, string> | undefined
}

const snapshot = () => (globalThis.__decoBougiesLegacyPageHtml ??= new Map())

export function legacyPageHtml(path: string): string | undefined {
  return snapshot().get(path)
}

export function rememberLegacyPage(doc: LegacyPageLike): void {
  if (typeof doc.path !== 'string' || !doc.path.startsWith('/') || !Array.isArray(doc.content)) return
  const html = doc.content.map((block) => block && typeof block === 'object' && 'html' in block && typeof (block as LegacyBlock).html === 'string' ? (block as LegacyBlock).html as string : '').join('\n')
  snapshot().set(doc.path, html)
}
