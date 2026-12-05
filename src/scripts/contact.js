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

export function wireContact(form, env) {
  form.addEventListener('submit', async e => {
    e.preventDefault()
    const body = toPayload(Object.fromEntries(new FormData(form)), env)
    if (!body) return
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) form.reset()
  })
}
