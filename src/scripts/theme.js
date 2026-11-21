export const initialMode = (stored, prefersDark) =>
  stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light'

export const nextMode = mode => (mode === 'dark' ? 'light' : 'dark')

export function wireToggle(btn) {
  const root = document.documentElement
  const sync = () => btn.setAttribute('aria-pressed', String(root.dataset.mode === 'dark'))
  if (!root.dataset.mode) root.dataset.mode = initialMode(null, matchMedia('(prefers-color-scheme: dark)').matches)
  sync()
  btn.addEventListener('click', () => {
    root.dataset.mode = nextMode(root.dataset.mode)
    sync()
  })
}
