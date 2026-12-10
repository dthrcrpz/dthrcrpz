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
  assert.match(html, /Young Serif/)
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

const TAKES = [
  'Specs, tests, tokens, agents.',
  'I keep them all in line.',
  'Toasts, bento grids, waffles, chips, breadcrumbs and kebabs.',
  'I serve them all.',
]

test('headline reads as one plain sentence to screen readers', () => {
  const h1 = page().match(/<h1[^>]*>/)?.[0] ?? ''
  assert.ok(h1.includes(`aria-label="${TAKES.join(' ')}"`), h1)
})

test('both headline takes are in the html, no js needed', () => {
  const text = page().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  for (const t of TAKES) assert.ok(text.includes(t), t)
})

test('no replay hint under the headline', () => {
  assert.doesNotMatch(page(), /play it again<|class="hint/)
})

test('lede opens with the vintage line', () => {
  const text = page().replace(/<br[^>]*>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')
  assert.ok(text.includes("I wrote code by hand before it was vintage. I'm Deither Corpuz, from the generation that typed every line. Nobody does that anymore, me included. I still do the engineering."))
})

test('nobody claims to review every line', () => {
  assert.doesNotMatch(page(), /review(ing)? every/i)
})

const section = id => page().match(new RegExp(String.raw`<section[^>]*id="${id}"[\s\S]*?</section>`))?.[0] ?? ''

test('about mentions weekends but no frameworks', () => {
  const about = section('about')
  assert.match(about, /On weekends, I make games and apps in Unity, C# and Rust, just for fun\./)
  assert.match(about, /I know what I'm building\. The agents just type faster\./)
  for (const fw of ['Laravel', 'Vue', 'TypeScript']) assert.ok(!about.includes(fw), fw)
})

test('skills lists the four work groups', () => {
  const skills = section('skills')
  for (const h of ['Languages', 'Frameworks', 'Data and infra', 'How I work with AI']) assert.ok(skills.includes(h), h)
  for (const s of ['Laravel', 'Vue', 'TypeScript', 'Claude Code', 'MCP']) assert.match(skills, new RegExp(`<li[^>]*>${s}</li>`), s)
})

test('ai list names the real workflow', () => {
  const text = section('skills').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  for (const s of ['Claude Code', 'Claude API', 'MCP', 'Context engineering', 'Subagents', 'Agent skills', 'Scheduled agents', 'Spec-driven', 'TDD']) assert.ok(text.includes(s), s)
  assert.ok(!text.includes('Agentic workflows'))
})

test('lede line breaks switch off on phones without gluing words together', () => {
  const lede = page().match(/<p class="lede"[\s\S]*?<\/p>/)[0]
  assert.equal(lede.match(/<br/g).length, 3)
  for (const before of lede.split(/<br[^>]*>/).slice(0, -1)) assert.match(before, /\s$/)
  assert.match(allCss(), /@media \((max-width:\s?639px|width<=639px)\)\{[^}]*\.lede[^{]*br[^{]*\{display:none/)
})

test('weekend tools sit apart under their own label', () => {
  const skills = section('skills')
  const at = skills.indexOf('Weekends')
  assert.ok(at > -1, 'no Weekends label in skills')
  for (const s of ['Unity', 'C#', 'Rust', 'Blender']) assert.ok(skills.indexOf(s) > at, s)
})

test('off the clock shows what is cooking and what is done', () => {
  const wk = section('weekends')
  assert.match(wk, /Off the clock/)
  const text = wk.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')
  for (const t of ['A multiplayer game · in progress', 'A mobile game · in progress', '2 desktop apps · done', '3 browser extensions · done']) assert.ok(text.includes(t), t)
  assert.match(wk, /Weekend projects\. Under wraps for now\./)
})

test('hidden names ship empty, announced as hidden', () => {
  const bars = section('weekends').match(/<span class="redact[^"]*"[^>]*>[^<]*<\/span>/g) ?? []
  assert.equal(bars.length, 1 + 1 + 2 + 3)
  for (const b of bars) {
    assert.match(b, /role="img"/)
    assert.match(b, /aria-label="Name hidden"/)
    assert.match(b, />\s*<\/span>$/)
  }
})

const allCss = () => page().match(/<style[^>]*>[\s\S]*?<\/style>/g)?.join('') +
  walk(dist).filter(f => f.endsWith('.css')).map(f => readFileSync(f, 'utf8')).join('')

test('scroll reveal only hides things when js is on', () => {
  const css = allCss()
  assert.match(css, /\.js \[data-r\]\{[^}]*opacity:0/)
  assert.doesNotMatch(css, /(^|[},])\[data-r\]\{[^}]*opacity:0/)
})

test('contact fields are labelled and required', () => {
  const c = section('contact')
  for (const id of ['c-name', 'c-email', 'c-message']) {
    assert.match(c, new RegExp(`<label[^>]*for="${id}"`), id)
    assert.match(c, new RegExp(`id="${id}"[^>]*required|required[^>]*id="${id}"`), id)
  }
  assert.match(c, /type="email"/)
})

test('honeypot is out of the way for people', () => {
  const c = section('contact')
  assert.match(c, /<div[^>]*aria-hidden="true"[^>]*>\s*<label[^>]*for="c-website"/)
  assert.match(c, /<input[^>]*id="c-website"[^>]*tabindex="-1"[^>]*autocomplete="off"/)
})

test('github and linkedin open in a new tab safely', () => {
  const c = section('contact')
  for (const href of ['https://github.com/dthrcrpz', 'https://www.linkedin.com/in/']) {
    assert.match(c, new RegExp(`<a[^>]*href="${href}[^"]*"[^>]*rel="noopener"[^>]*target="_blank"|<a[^>]*href="${href}[^"]*"[^>]*target="_blank"[^>]*rel="noopener"`), href)
  }
})

test('footer has the copyright and the big logo', () => {
  const f = page().match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? ''
  assert.match(f, /© 2026 Deither Corpuz/)
  assert.match(f, /<use href="#dthr"/)
})

test('keyboard focus is visible', () => {
  assert.match(allCss(), /:focus-visible\{outline:2px solid var\(--accent\)/)
})

test('reduced motion turns every animation off', () => {
  const rm = allCss().match(/@media \(prefers-reduced-motion:\s?reduce\)\{[\s\S]*?\}\}/)?.[0] ?? ''
  assert.match(rm, /animation:none!important/)
  assert.match(rm, /transition:none!important/)
})

test('meta tags for search and sharing', () => {
  const h = page()
  assert.match(h, /<title>Deither Corpuz · full-stack web developer<\/title>/)
  assert.match(h, /<meta name="description" content="[^"]{50,}"/)
  assert.match(h, /<link rel="canonical" href="https:\/\/dthrcrpz\.dev\/"/)
  assert.match(h, /<meta property="og:image" content="https:\/\/dthrcrpz\.dev\/share\.png"/)
  assert.match(h, /<meta name="twitter:card" content="summary_large_image"/)
  assert.ok(existsSync(join(dist, 'share.png')))
  assert.ok(existsSync(join(dist, 'sitemap-index.xml')))
})

test('favicon is the logo', () => {
  const h = page()
  assert.match(h, /<link rel="icon" href="\/favicon\.svg" type="image\/svg\+xml"/)
  assert.match(h, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png"/)
  assert.match(readFileSync(join(dist, 'favicon.svg'), 'utf8'), /prefers-color-scheme: dark/)
  assert.ok(existsSync(join(dist, 'apple-touch-icon.png')))
  assert.ok(!existsSync(join(dist, 'favicon.png')))
})

test('404 page matches the site and links home', () => {
  const h = page('404.html')
  assert.match(h, /<use href="#dthr"/)
  assert.match(h, /<a[^>]*href="\/"/)
  assert.match(h, /<meta name="robots" content="noindex"/)
})

test('all javascript stays under 6 KB gzipped', async () => {
  const { gzipSync } = await import('node:zlib')
  const inline = (page().match(/<script[^>]*>[\s\S]*?<\/script>/g) ?? []).join('')
  const files = walk(dist).filter(f => f.endsWith('.js')).map(f => readFileSync(f, 'utf8')).join('')
  const kb = gzipSync(inline + files).length / 1024
  assert.ok(kb < 6, `${kb.toFixed(2)} KB`)
})

test('contact form never sends a GET with the message in the url', () => {
  const c = section('contact')
  assert.match(c, /<form[^>]*method="post"/)
  assert.match(c, /<button[^>]*class="send"[^>]*disabled|<button[^>]*disabled[^>]*class="send"/)
})

test('reduced motion still shows the logo and headline if scripts fail', () => {
  const rm = allCss().match(/@media \(prefers-reduced-motion:\s?reduce\)\{[\s\S]*?\}\}/)?.[0] ?? ''
  assert.match(rm, /\.mark svg\{clip-path:none!important\}/)
  assert.match(rm, /\.take\{opacity:1!important\}/)
})

test('if the reveal script never runs, everything shows after a moment', () => {
  const head = page().split('</head>')[0]
  assert.match(head, /setTimeout\(.*late/)
  assert.match(allCss(), /\.late \[data-r\]\{opacity:1/)
})

test('printing shows every section', () => {
  assert.match(allCss(), /@media print\{[^@]*\[data-r\]\{opacity:1/)
})

test('robots.txt lets crawlers in and points to the sitemap', () => {
  const r = page('robots.txt')
  assert.match(r, /User-agent: \*\r?\nAllow: \//)
  assert.match(r, /Sitemap: https:\/\/dthrcrpz\.dev\/sitemap-index\.xml/)
})

const jsonLd = p => {
  const m = page(p).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  return m && JSON.parse(m[1])
}

test('json-ld says whose page this is', () => {
  const d = jsonLd('index.html')
  assert.ok(d, 'no json-ld')
  assert.equal(d['@context'], 'https://schema.org')
  assert.equal(d['@type'], 'ProfilePage')
  assert.equal(d.mainEntity['@type'], 'Person')
  assert.equal(d.mainEntity.name, 'Deither Corpuz')
  assert.equal(d.mainEntity.url, 'https://dthrcrpz.dev/')
  assert.deepEqual(d.mainEntity.sameAs, ['https://github.com/dthrcrpz', 'https://www.linkedin.com/in/dthrcrpz/'])
})

test('404 has no json-ld', () => {
  assert.equal(jsonLd('404.html'), null)
})

test('css is inlined so nothing blocks the first paint', () => {
  for (const p of ['index.html', '404.html']) assert.doesNotMatch(page(p), /<link rel="stylesheet"/, p)
})
