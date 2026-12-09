import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialMode, nextMode } from '../src/scripts/theme.js'

test('stored mode wins over the system setting', () => {
  assert.equal(initialMode('dark', false), 'dark')
  assert.equal(initialMode('light', true), 'light')
})

test('no stored mode follows the system setting', () => {
  assert.equal(initialMode(null, true), 'dark')
  assert.equal(initialMode(null, false), 'light')
})

test('junk in storage is ignored', () => {
  assert.equal(initialMode('bogus', false), 'light')
})

test('nextMode flips', () => {
  assert.equal(nextMode('dark'), 'light')
  assert.equal(nextMode('light'), 'dark')
})
