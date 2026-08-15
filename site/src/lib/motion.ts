const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

export const reducedMotion = () => rmQuery.matches

export function onReducedMotionChange(fn: (reduced: boolean) => void) {
  rmQuery.addEventListener('change', () => fn(rmQuery.matches))
}

/**
 * Scroll-entrance choreography. Elements carrying `.reveal`, `.rule-draw`
 * or `.mech-fig` gain `.in` once, when ~18% visible. Stagger with
 * `--reveal-delay` on the element.
 */
export function observeReveals(root: HTMLElement) {
  const targets = root.querySelectorAll<HTMLElement>('.reveal, .rule-draw, .mech-fig')
  if (!targets.length) return
  if (reducedMotion()) {
    // Entrances become simple fades (CSS side); still gate on visibility so
    // the page doesn't bloom all at once.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.01 },
    )
    targets.forEach((t) => io.observe(t))
    return
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      }
    },
    { threshold: 0.18, rootMargin: '0px 0px -4% 0px' },
  )
  targets.forEach((t) => io.observe(t))
}

/** Measure stroke lengths for line-drawing SVGs so CSS can animate them. */
export function primeDrawLengths(root: HTMLElement) {
  root.querySelectorAll<SVGGeometryElement>('.mech-fig .draw').forEach((path) => {
    try {
      const len = Math.ceil(path.getTotalLength()) + 2
      path.style.setProperty('--len', String(len))
    } catch {
      /* non-geometry element; leave the fallback dash length */
    }
  })
}
