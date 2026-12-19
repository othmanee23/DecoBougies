import assert from 'node:assert/strict'
import test from 'node:test'
import { prepareLegacyPresentation } from '../src/lib/homepage-links.ts'

test('homepage discovery routing preserves explicit CMS destinations and other pages', () => {
  const html = '<main id="content"><a data-sector="Hôtels & riads" href="#contact">Hotel</a><a data-product="Collection Matières" href="/custom">Edited</a></main>'
  const home = prepareLegacyPresentation(html, '/')
  assert.match(home.html, /href="\/professionnels\/hotels-riads"/)
  assert.match(home.html, /href="\/custom"/)
  assert.equal(home.mainId, 'content')
  assert.match(home.html, /tabindex="-1"/)
  assert.match(prepareLegacyPresentation(html, '/professionnels').html, /href="#contact"/)
})
