import { createHash } from 'node:crypto'

// browsers turn crlf into lf before hashing, so do the same
const hash = s => `'sha256-${createHash('sha256').update(s.replace(/\r\n/g, '\n')).digest('base64')}'`

const inline = (pages, tag) => {
  const found = pages.flatMap(h => [...h.matchAll(new RegExp(`<${tag}([^>]*)>([\\s\\S]*?)</${tag}>`, 'g'))])
  const hashes = found.filter(([, attrs, body]) => body && !attrs.includes('ld+json')).map(([, , body]) => hash(body))
  return [...new Set(hashes)].join(' ')
}

// everything is inline, so allow exactly what we built and nothing else
export const csp = pages => [
  "default-src 'none'",
  `script-src 'self' ${inline(pages, 'script')}`,
  `style-src 'self' ${inline(pages, 'style')}`,
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self' https://api.emailjs.com",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ')
