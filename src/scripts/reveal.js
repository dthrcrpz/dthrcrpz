// fade things up once as they scroll into view
export function wireReveal() {
  document.documentElement.dataset.reveal = 'on'
  const els = document.querySelectorAll('[data-r]')
  if (!('IntersectionObserver' in window)) return els.forEach(el => el.classList.add('in'))
  const io = new IntersectionObserver(
    entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  )
  els.forEach(el => io.observe(el))
}
