import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toPayload, send } from '../src/scripts/contact.js'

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

const fields = { name: 'Ana', email: 'ana@example.com', message: 'hi' }

test('send posts json to emailjs and reports sent', async () => {
  let call
  const r = await send(fields, env, async (url, init) => ((call = { url, init }), { ok: true }))
  assert.equal(r, 'sent')
  assert.equal(call.url, 'https://api.emailjs.com/api/v1.0/email/send')
  assert.equal(call.init.method, 'POST')
  assert.equal(JSON.parse(call.init.body).template_params.name, 'Ana')
})

test('send reports error when emailjs says no', async () => {
  assert.equal(await send(fields, env, async () => ({ ok: false })), 'error')
})

test('send reports error when offline', async () => {
  assert.equal(await send(fields, env, async () => { throw new TypeError('Failed to fetch') }), 'error')
})

test('send reports error when config is missing, without calling out', async () => {
  let called = false
  assert.equal(await send(fields, {}, async () => ((called = true), { ok: true })), 'error')
  assert.equal(called, false)
})

test('send quietly ignores the honeypot', async () => {
  let called = false
  assert.equal(await send({ ...fields, website: 'x' }, env, async () => ((called = true), { ok: true })), 'spam')
  assert.equal(called, false)
})
