import pagesJson from '../src/content/pages.json'
import { cms } from '../src/lib/payload'
import { extractPageSections } from '../src/lib/sanitize-page-html'

const payload = await cms()
let created = 0
let alreadyPresent = 0
for (const [path, page] of Object.entries(pagesJson)) {
  if (path === '/404') continue
  const existing = await payload.find({ collection: 'legacy-pages', where: { path: { equals: path } }, limit: 1, overrideAccess: true })
  if (existing.docs.length) {
    alreadyPresent++
    continue
  }
  await payload.create({
    collection: 'legacy-pages',
    overrideAccess: true,
    data: { title: page.title, path, content: extractPageSections(page.body).map((section) => ({ blockType: 'v4Markup' as const, ...section })) },
  })
  created++
}
console.log(`Pages V4 importées: ${created}; déjà présentes: ${alreadyPresent}.`)
process.exit(0)
