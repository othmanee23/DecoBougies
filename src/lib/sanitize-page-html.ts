import createDOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'

/** Sanitize editor supplied legacy markup while retaining the approved V4 classes and data hooks. */
export function sanitizePageHtml(value: unknown): string {
  if (typeof value !== 'string') return ''
  const window = new JSDOM('').window
  try {
    const purifier = createDOMPurify(window as unknown as Window & typeof globalThis)
    // DOMPurify filters a few legacy IDs that these approved V4 scripts query explicitly.
    purifier.addHook('uponSanitizeAttribute', (_node, data) => {
      if (data.attrName === 'id' && ['name', 'reset', 'submit', 'target'].includes(data.attrValue)) data.forceKeepAttr = true
    })
    purifier.addHook('afterSanitizeAttributes', (node) => {
      if (node.nodeName === 'INPUT' && node.getAttribute('id') === 'name') node.setAttribute('aria-label', 'Nom *')
    })
    return purifier.sanitize(value, {
      USE_PROFILES: { html: true },
      ALLOW_DATA_ATTR: true,
      ADD_ATTR: ['target', 'style'],
      ADD_TAGS: ['form', 'input', 'textarea', 'select', 'option', 'button', 'label'],
      FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
      FORBID_ATTR: ['action', 'formaction'],
    })
  } finally {
    window.close()
  }
}

/** Convert the bundled legacy page shell to independent editor blocks without rewriting its markup. */
export function extractPageSections(value: string): Array<{ sectionName: string; html: string }> {
  const window = new JSDOM(value).window
  try {
    return Array.from(window.document.body.children).map((element, index) => {
      const descriptor = [element.tagName.toLowerCase(), element.classList.item(0)].filter(Boolean).join('.')
      return { sectionName: `Section ${index + 1} · ${descriptor}`.slice(0, 80), html: element.outerHTML }
    })
  } finally {
    window.close()
  }
}
