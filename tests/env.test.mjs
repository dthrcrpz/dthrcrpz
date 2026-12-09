import { test } from 'node:test'
import assert from 'node:assert/strict'
import { missingEmailjs } from '../src/scripts/env.js'

test('lists the emailjs keys that are missing or blank', () => {
  assert.deepEqual(missingEmailjs({ PUBLIC_EMAILJS_SERVICE_ID: 's', PUBLIC_EMAILJS_KEY: '  ' }), [
    'PUBLIC_EMAILJS_TEMPLATE_ID',
    'PUBLIC_EMAILJS_KEY',
  ])
})

test('nothing missing when all three are set', () => {
  assert.deepEqual(
    missingEmailjs({ PUBLIC_EMAILJS_SERVICE_ID: 's', PUBLIC_EMAILJS_TEMPLATE_ID: 't', PUBLIC_EMAILJS_KEY: 'k' }),
    [],
  )
})
