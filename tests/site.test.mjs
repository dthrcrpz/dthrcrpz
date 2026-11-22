import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')
const page = (p = 'index.html') => readFileSync(join(dist, p), 'utf8')

const walk = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f)
  return statSync(p).isDirectory() ? walk(p) : [p]
})

test('builds a single page with no old stack', () => {
  assert.ok(existsSync(join(dist, 'index.html')))
  for (const f of walk(dist).filter(f => /\.(html|css|js)$/.test(f))) {
    const src = readFileSync(f, 'utf8')
    for (const bad of ['tailwind', 'svelte', 'aos.js', 'scrollreveal', 'fonts.googleapis']) {
      assert.ok(!src.includes(bad), `${bad} found in ${f}`)
    }
  }
  assert.ok(!existsSync(join(dist, 'blogs')))
  assert.ok(!existsSync(join(dist, 'ui-kit')))
})

test('fonts are self-hosted and preloaded', () => {
  assert.ok(walk(dist).some(f => f.endsWith('.woff2')), 'no woff2 in dist')
  const html = page()
  assert.match(html, /<link rel="preload" href="[^"]+\.woff2" as="font"/)
  assert.match(html, /Gloock/)
  assert.match(html, /Public Sans/)
})

test('comic code is bundled for the small labels', () => {
  assert.match(page(), /@font-face\{font-family:"?Comic Code/)
  assert.ok(!existsSync(join(dist, 'fonts')), 'old public/fonts still copied')
})

test('theme script runs before any css', () => {
  const head = page().split('</head>')[0]
  const theme = head.indexOf('dthr-mode')
  const css = head.search(/<link rel="stylesheet"|<style/)
  assert.ok(theme > -1, 'no theme bootstrap in head')
  assert.ok(css === -1 || theme < css, 'theme script comes after css')
})
