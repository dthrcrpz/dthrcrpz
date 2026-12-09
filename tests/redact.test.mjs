import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomGlyphs, pickPeeks } from '../src/scripts/redact.js'

test('randomGlyphs gives n uppercase letters without I or O', () => {
  const g = randomGlyphs(11)
  assert.equal(g.length, 11)
  assert.match(g, /^[A-HJ-NP-Z]+$/)
})

test('randomGlyphs uses the rand it is given', () => {
  assert.equal(randomGlyphs(3, () => 0), 'AAA')
  assert.equal(randomGlyphs(2, () => 0.9999), 'ZZ')
})

test('pickPeeks picks k different positions inside the bar', () => {
  const p = pickPeeks(11, 3)
  assert.equal(p.length, 3)
  assert.equal(new Set(p).size, 3)
  for (const i of p) assert.ok(i >= 0 && i < 11)
})

test('pickPeeks never asks for more than the bar has', () => {
  assert.equal(pickPeeks(2, 3).length, 2)
})
