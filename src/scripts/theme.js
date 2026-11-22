export const initialMode = (stored, prefersDark) =>
  stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light'

export const nextMode = mode => (mode === 'dark' ? 'light' : 'dark')

export function wireToggle(btn) {
  const root = document.documentElement
  const sync = () => btn.setAttribute('aria-pressed', String(root.dataset.mode === 'dark'))
  if (!root.dataset.mode) root.dataset.mode = initialMode(null, matchMedia('(prefers-color-scheme: dark)').matches)
  sync()
  btn.addEventListener('click', () => {
    const flip = () => {
      root.dataset.mode = nextMode(root.dataset.mode)
      sync()
      try {
        localStorage.setItem('dthr-mode', root.dataset.mode)
      } catch (e) {}
    }
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return flip()

    // grow the new theme out of the button
    const b = btn.getBoundingClientRect()
    const x = b.left + b.width / 2
    const y = b.top + b.height / 2
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(flip).ready.then(() =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
  })
}
