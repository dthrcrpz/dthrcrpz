const KEYS = ['PUBLIC_EMAILJS_SERVICE_ID', 'PUBLIC_EMAILJS_TEMPLATE_ID', 'PUBLIC_EMAILJS_KEY']

export const missingEmailjs = env => KEYS.filter(k => !String(env[k] ?? '').trim())
