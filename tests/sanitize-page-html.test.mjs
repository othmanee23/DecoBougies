import test from 'node:test'
import assert from 'node:assert/strict'
import { sanitizePageHtml } from '../src/lib/sanitize-page-html.ts'

test('V4 page markup keeps layout hooks while removing executable markup', () => {
  const result = sanitizePageHtml('<section id="hero" class="hero" data-mode="v4"><h1>Artisanat</h1><script>alert(1)</script><img src="/a.webp" onerror="alert(1)"><a href="javascript:alert(1)" onclick="alert(2)">Voir</a></section>')
  assert.match(result, /class="hero"/)
  assert.match(result, /data-mode="v4"/)
  assert.match(result, /<h1>Artisanat<\/h1>/)
  assert.doesNotMatch(result, /<script|onerror|onclick|javascript:/i)
})

test('non-string CMS content is rejected', () => {
  assert.equal(sanitizePageHtml({ html: '<script>x</script>' }), '')
})

test('approved page forms retain layout but cannot post to an arbitrary target', () => {
  const result = sanitizePageHtml('<form id="brief" action="https://attacker.invalid"><input name="email"><button>Envoyer</button></form>')
  assert.match(result, /<form id="brief">/)
  assert.match(result, /<input name="email">/)
  assert.doesNotMatch(result, /attacker\.invalid/)
})

test('approved legacy scripts retain their sanitized field identifiers', () => {
  const result = sanitizePageHtml('<button id="reset"></button><button id="submit"></button><input id="target"><input id="location">')
  assert.match(result, /id="reset"/)
  assert.match(result, /id="submit"/)
  assert.match(result, /id="target"/)
  assert.doesNotMatch(result, /id="location"/)
})
