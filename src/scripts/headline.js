export const splitWords = text => text.trim().split(/\s+/).filter(Boolean)

// wrap every word in .w > span so each one can slide up on its own.
// --d is the word's index within its take, used for the stagger.
function wrapWords(take) {
  let d = 0
  for (const line of take.querySelectorAll('.list, .punch')) {
    const words = splitWords(line.textContent)
    line.textContent = ''
    words.forEach((word, k) => {
      const outer = document.createElement('span')
      const inner = document.createElement('span')
      outer.className = 'w'
      inner.textContent = word
      inner.style.setProperty('--d', d++)
      if (word === 'serve') inner.className = 'acc'
      outer.append(inner)
      line.append(outer)
      if (k < words.length - 1) line.append(' ')
    })
  }
}

export function wireHeadline(say) {
  const takes = [...say.querySelectorAll('.take')]
  takes.forEach(wrapWords)
}
