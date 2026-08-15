import { h } from '../lib/dom'

export function wordmark(href = '#/'): HTMLElement {
  return h(
    'a',
    { class: 'wordmark', href, 'aria-label': 'Digital Intimacy — home' },
    'Digital',
    h('span', { class: 'dash', 'aria-hidden': 'true' }, ' — '),
    'Intimacy',
  )
}

export function header(active: '' | 'watch' | 'creators'): HTMLElement {
  const link = (href: string, label: string, key: string) =>
    h('a', { href, 'aria-current': active === key ? 'page' : null }, label)
  return h(
    'header',
    { class: 'site-header' },
    wordmark(),
    h(
      'nav',
      { class: 'site-nav', 'aria-label': 'Site' },
      link('#/watch', 'Watch', 'watch'),
      link('#/creators', 'Creators', 'creators'),
    ),
  )
}

export function footer(): HTMLElement {
  const col = (title: string, links: [string, string][]) =>
    h(
      'div',
      null,
      h('h3', null, title),
      h('ul', null, links.map(([href, label]) => h('li', null, h('a', { href }, label)))),
    )

  return h(
    'footer',
    { class: 'site-footer grain' },
    h(
      'p',
      { class: 'footer-mark', 'aria-hidden': 'true' },
      'Digital',
      h('span', { class: 'dash' }, ' — '),
      'Intimacy',
    ),
    h(
      'div',
      { class: 'footer-grid' },
      col('The house', [
        ['#/watch', 'The screening room'],
        ['#/creators', 'For creators'],
        ['#/', 'Front of house'],
      ]),
      col('The paperwork', [
        ['#/terms', 'Terms of service'],
        ['#/privacy', 'Privacy'],
        ['#/2257', '18 U.S.C. § 2257 notice'],
        ['#/dmca', 'Content removal & DMCA'],
      ]),
      col('Billing', [
        ['#/billing', 'Billing support'],
        ['mailto:billing@digitalintimacy.com', 'billing@digitalintimacy.com'],
      ]),
      col('Write to us', [
        ['mailto:creators@digitalintimacy.com', 'creators@digitalintimacy.com'],
        ['mailto:removals@digitalintimacy.com', 'removals@digitalintimacy.com'],
        ['mailto:hello@digitalintimacy.com', 'hello@digitalintimacy.com'],
      ]),
    ),
    h(
      'div',
      { class: 'footer-fine' },
      h(
        'p',
        null,
        'Adults only, 18+. Solo performers, every one verified before anything publishes. ',
        'Card statements read ', h('strong', null, 'DGTLNTMCY'), ' — plain, searchable, ours.',
      ),
      h(
        'p',
        null,
        'Pre-launch. Every moving image on this site is procedural — mathematics, not footage. ',
        'No performers appear anywhere on it. © 2026 Digital Intimacy.',
      ),
    ),
  )
}
