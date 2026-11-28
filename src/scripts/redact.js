const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export const randomGlyphs = (n, rand = Math.random) =>
  Array.from({ length: n }, () => GLYPHS[Math.floor(rand() * GLYPHS.length)]).join('')

export function wireRedactions() {
  for (const bar of document.querySelectorAll('.redact')) {
    for (const ch of randomGlyphs(+bar.dataset.len || 8)) {
      const i = document.createElement('i')
      i.textContent = ch
      bar.append(i)
    }
  }
}
