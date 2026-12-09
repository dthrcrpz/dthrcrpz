import { test } from 'node:test'
import assert from 'node:assert/strict'
import { splitWords } from '../src/scripts/headline.js'

test('splitWords trims and splits on any whitespace', () => {
  assert.deepEqual(splitWords('  Toasts, bento\n grids  '), ['Toasts,', 'bento', 'grids'])
})

test('splitWords of blank text is empty', () => {
  assert.deepEqual(splitWords('   '), [])
})
