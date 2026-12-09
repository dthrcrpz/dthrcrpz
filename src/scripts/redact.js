const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

export const randomGlyphs = (n, rand = Math.random) =>
  Array.from({ length: n }, () => GLYPHS[Math.floor(rand() * GLYPHS.length)]).join('')

// k distinct letter positions out of n (partial fisher-yates)
export function pickPeeks(n, k, rand = Math.random) {
  const idx = Array.from({ length: n }, (_, i) => i)
  const out = []
  for (let j = 0; j < Math.min(k, n); j++) {
    const r = j + Math.floor(rand() * (n - j))
    ;[idx[j], idx[r]] = [idx[r], idx[j]]
    out.push(idx[j])
  }
  return out
}

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// a shimmer runs across the bar and three fresh random letters show through for a sec.
// still random, so nothing real ever leaks
function peek(row, bar) {
  if (calm() || row.classList.contains('peeking')) return
  const letters = [...bar.children]
  const picked = pickPeeks(letters.length, 3).map(i => letters[i])
  row.classList.add('peeking')
  picked.forEach((el, n) => {
    el.textContent = randomGlyphs(1)
    setTimeout(() => el.classList.add('peek'), 250 + n * 120)
  })
  setTimeout(() => {
    picked.forEach(el => el.classList.remove('peek'))
    row.classList.remove('peeking')
  }, 1300)
}

export function wireRedactions() {
  for (const bar of document.querySelectorAll('.redact')) {
    for (const ch of randomGlyphs(+bar.dataset.len || 8)) {
      const i = document.createElement('i')
      i.textContent = ch
      bar.append(i)
    }
    const row = bar.closest('li')
    row.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') peek(row, bar)
    })
    // no hover on phones, so a tap does it
    row.addEventListener('pointerup', e => {
      if (e.pointerType !== 'mouse') peek(row, bar)
    })
  }
}
