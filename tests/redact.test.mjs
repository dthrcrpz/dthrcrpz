import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomGlyphs } from '../src/scripts/redact.js'

test('randomGlyphs gives n uppercase letters without I or O', () => {
  const g = randomGlyphs(11)
  assert.equal(g.length, 11)
  assert.match(g, /^[A-HJ-NP-Z]+$/)
})

test('randomGlyphs uses the rand it is given', () => {
  assert.equal(randomGlyphs(3, () => 0), 'AAA')
  assert.equal(randomGlyphs(2, () => 0.9999), 'ZZ')
})
