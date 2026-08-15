import { h } from '../lib/dom'
import { store } from '../state/store'

/**
 * The age gate is the first door on the site, and it behaves like one:
 * nothing gated exists in the DOM until it opens, the attestation lives
 * in memory only, and a reload closes it again. The paperwork routes
 * (terms, privacy, 2257, removals, billing) stay readable outside it —
 * a regulator or an underwriter should never need to attest to read
 * the terms.
 */
export function renderGate(onEnter: () => void): HTMLElement {
  const leave = () => {
    window.location.href = 'https://www.wikipedia.org'
  }

  const enterBtn = h(
    'button',
    {
      class: 'btn btn--primary',
      type: 'button',
      onClick: () => {
        store.verifyAge()
        onEnter()
      },
    },
    'I am 18 or older — enter',
  )

  const el = h(
    'section',
    {
      class: 'gate',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'gate-title',
      'aria-describedby': 'gate-copy',
    },
    h(
      'div',
      { class: 'gate-inner' },
      h('div', { class: 'gate-arch', 'aria-hidden': 'true' }, 'D—I'),
      h('p', { class: 'mono-label' }, 'Digital Intimacy · a screening room'),
      h('h1', { class: 'display serif-italic gate-title', id: 'gate-title' }, 'A door, before anything.'),
      h(
        'p',
        { class: 'gate-copy', id: 'gate-copy' },
        'What plays behind it is for adults. Enter only if you are eighteen or older, and only if adult material is lawful to view where you stand.',
      ),
      h(
        'div',
        { class: 'gate-actions' },
        enterBtn,
        h('button', { class: 'btn btn--ghost', type: 'button', onClick: leave }, 'Not today — leave'),
      ),
      h(
        'p',
        { class: 'gate-fine' },
        'Entering is an agreement to the ',
        h('a', { href: '#/terms' }, 'terms'),
        ' and ',
        h('a', { href: '#/privacy' }, 'privacy policy'),
        '. At launch, jurisdictions that require age verification get it — done by an accredited provider, never stored by us. ',
        h('a', { href: '#/2257' }, '18 U.S.C. § 2257 notice'),
        ' · ',
        h('a', { href: '#/billing' }, 'billing support'),
      ),
    ),
  )

  // The gate is the only interactive surface while mounted; give the
  // affirmative action focus so a keyboard reaches it in one tab-less move.
  requestAnimationFrame(() => enterBtn.focus())
  return el
}
