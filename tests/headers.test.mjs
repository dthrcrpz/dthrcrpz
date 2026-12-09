import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { csp } from '../src/scripts/csp.js'

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const { headers } = JSON.parse(read('firebase.json')).hosting
const all = Object.fromEntries(headers.find(h => h.source === '**')?.headers.map(h => [h.key, h.value]) ?? [])
const pages = [read('dist/index.html'), read('dist/404.html')]

test('security headers go out on every path', () => {
  assert.equal(all['X-Content-Type-Options'], 'nosniff')
  assert.equal(all['X-Frame-Options'], 'DENY')
  assert.equal(all['Referrer-Policy'], 'strict-origin-when-cross-origin')
  assert.match(all['Permissions-Policy'], /camera=\(\)/)
})

test('the csp in firebase.json matches the built pages', () => {
  assert.equal(all['Content-Security-Policy'], csp(pages))
})

test('the csp is strict and still lets the contact form send', () => {
  const p = csp(pages)
  assert.doesNotMatch(p, /unsafe/)
  assert.match(p, /default-src 'none'/)
  assert.match(p, /connect-src 'self' https:\/\/api\.emailjs\.com/)
  assert.match(p, /frame-ancestors 'none'/)
})

test('hashes inline scripts and styles, not json-ld, and ignores crlf', () => {
  const a = csp(['<script>\nhi()\n</script><style>a{}</style><script type="application/ld+json">{}</script>'])
  assert.equal(a.match(/sha256-/g).length, 2)
  assert.equal(a, csp(['<script>\r\nhi()\r\n</script><style>a{}</style>']))
})

test('nothing inline that the csp would block', () => {
  for (const h of pages) {
    assert.doesNotMatch(h, /<[a-z][^>]*\sstyle="/)
    assert.doesNotMatch(h, /<[a-z][^>]*\son[a-z]+="/)
  }
})
