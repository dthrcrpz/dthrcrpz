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

const TAKE_AT = [80, 1500]
const HINT_AT = 3200

export function wireHeadline(say, hint) {
  const takes = [...say.querySelectorAll('.take')]
  takes.forEach(wrapWords)
  say.classList.add('wired')

  let timers = []
  const play = () => {
    timers.forEach(clearTimeout)
    timers = []
    // snap everything back down without animating, then play again
    say.classList.add('reset')
    takes.forEach(t => t.classList.remove('on'))
    hint?.classList.remove('show')
    void say.offsetWidth
    say.classList.remove('reset')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      takes.forEach(t => t.classList.add('on'))
      hint?.classList.add('show')
      return
    }
    takes.forEach((t, i) => timers.push(setTimeout(() => t.classList.add('on'), TAKE_AT[i])))
    if (hint) timers.push(setTimeout(() => hint.classList.add('show'), HINT_AT))
  }
  say.addEventListener('click', play)
  say.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    play()
  })
  play()
  return play
}
