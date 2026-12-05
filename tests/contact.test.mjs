import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toPayload } from '../src/scripts/contact.js'

const env = { service: 'svc', template: 'tpl', key: 'pub' }

test('toPayload builds the emailjs body with trimmed fields', () => {
  assert.deepEqual(toPayload({ name: ' Ana ', email: 'ana@example.com ', message: ' hi\n' }, env), {
    service_id: 'svc',
    template_id: 'tpl',
    user_id: 'pub',
    template_params: { name: 'Ana', email: 'ana@example.com', message: 'hi' },
  })
})

test('toPayload refuses when emailjs config is missing', () => {
  assert.equal(toPayload({ name: 'a', email: 'a@b.co', message: 'x' }, { ...env, key: undefined }), null)
})

test('toPayload drops bots that fill the honeypot', () => {
  assert.equal(toPayload({ name: 'a', email: 'a@b.co', message: 'x', website: 'http://spam' }, env), null)
})
