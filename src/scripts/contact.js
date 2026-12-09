const ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send'

export function toPayload(fields, env) {
  if (!env.service || !env.template || !env.key) return null
  if (fields.website) return null // honeypot: people never see this field
  const clean = v => String(v ?? '').trim()
  return {
    service_id: env.service,
    template_id: env.template,
    user_id: env.key,
    template_params: { name: clean(fields.name), email: clean(fields.email), message: clean(fields.message) },
  }
}

// 'sent' | 'error' | 'spam'
export async function send(fields, env, post = fetch) {
  if (fields.website) return 'spam'
  const body = toPayload(fields, env)
  if (!body) return 'error'
  try {
    const res = await post(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    return res.ok ? 'sent' : 'error'
  } catch {
    return 'error'
  }
}

const MESSAGES = {
  sending: 'Sending…',
  sent: "Sent. I'll get back to you soon.",
  error: "Couldn't send that. Try again, or reach me on GitHub or LinkedIn.",
}

export function wireContact(form, env) {
  const button = form.querySelector('button[type=submit]')
  const status = form.querySelector('.status')
  button.disabled = false
  const show = state => {
    status.textContent = MESSAGES[state]
    status.dataset.state = state
  }
  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (button.disabled) return
    button.disabled = true
    show('sending')
    const result = await send(Object.fromEntries(new FormData(form)), env)
    button.disabled = false
    // a bot gets the same "sent" as a person, no hints
    if (result === 'error') return show('error')
    form.reset()
    show('sent')
  })
}
