import { h, s } from '../lib/dom'
import { observeReveals, primeDrawLengths, reducedMotion } from '../lib/motion'
import type { Page, RouterContext } from '../lib/router'
import { HERO } from '../gl/scenes'
import { header, footer } from '../ui/shell'

/* ---------- line diagrams ---------- */

function walletFig(): HTMLElement {
  const svg = s(
    'svg',
    { viewBox: '0 0 320 84', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'aria-hidden': 'true' },
    s('circle', { class: 'draw', cx: 32, cy: 42, r: 24 }),
    s('path', { class: 'draw', d: 'M 60 42 H 302', 'stroke-dasharray': '', style: '--reveal-delay: 250ms' }),
    ...[104, 148, 192, 236, 280].map((x, i) =>
      s('path', { class: 'draw', d: `M ${x} 32 V 52`, style: `--reveal-delay: ${450 + i * 120}ms` }),
    ),
  )
  svg.appendChild(s('text', { x: 32, y: 46, 'text-anchor': 'middle', fill: 'currentColor', stroke: 'none', 'font-size': '11', 'font-family': 'IBM Plex Mono, monospace' }, '$20'))
  svg.appendChild(s('text', { x: 104, y: 70, 'text-anchor': 'middle', fill: 'currentColor', stroke: 'none', 'font-size': '9', 'font-family': 'IBM Plex Mono, monospace' }, '$1'))
  return h('figure', { class: 'mech-fig' }, svg)
}

function sequenceFig(): HTMLElement {
  const frames = [10, 72, 134, 196, 258].map((x, i) => {
    const free = i < 2
    const rect = s('rect', {
      class: 'draw', x, y: 8, width: 30, height: 52, rx: 4,
      style: `--reveal-delay: ${i * 140}ms`,
    })
    const label = s('text', {
      x: x + 15, y: 76, 'text-anchor': 'middle', fill: 'currentColor', stroke: 'none',
      'font-size': '8.5', 'font-family': 'IBM Plex Mono, monospace', 'letter-spacing': '0.08em',
    }, free ? 'FREE' : '$1')
    return [rect, label]
  }).flat()
  const joins = [46, 108, 170, 232].map((x, i) =>
    s('path', { class: 'draw', d: `M ${x} 34 H ${x + 20}`, style: `--reveal-delay: ${i * 140 + 90}ms` }),
  )
  return h('figure', { class: 'mech-fig' },
    s('svg', { viewBox: '0 0 320 84', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'aria-hidden': 'true' }, ...frames, ...joins),
  )
}

function forkFig(): HTMLElement {
  return h('figure', { class: 'mech-fig' },
    s(
      'svg',
      { viewBox: '0 0 320 128', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'aria-hidden': 'true' },
      s('path', { class: 'draw', d: 'M 8 64 H 112' }),
      s('circle', { cx: 118, cy: 64, r: 4, fill: 'currentColor', stroke: 'none' }),
      s('path', { class: 'draw', d: 'M 122 60 C 180 30, 220 22, 284 22', style: '--reveal-delay: 300ms' }),
      s('path', { class: 'draw', d: 'M 124 64 H 284', style: '--reveal-delay: 420ms' }),
      s('path', { class: 'draw', d: 'M 122 68 C 180 98, 220 106, 284 106', style: '--reveal-delay: 540ms' }),
      // three door arches at the ends
      ...[22, 64, 106].map((y, i) =>
        s('path', {
          class: 'draw',
          d: `M 292 ${y + 9} V ${y - 2} Q 292 ${y - 9} 300 ${y - 9} Q 308 ${y - 9} 308 ${y - 2} V ${y + 9}`,
          style: `--reveal-delay: ${700 + i * 140}ms`,
        }),
      ),
    ),
  )
}

/* ---------- sections ---------- */

function mechRow(num: string, title: string, body: HTMLElement, fig?: HTMLElement): HTMLElement {
  return h(
    'div',
    { class: 'mech-row' },
    h('div', { class: 'mech-num reveal' }, num),
    h(
      'div',
      null,
      h('h3', { class: 'mech-title display reveal' }, title),
      h('div', { class: 'mech-body reveal', style: '--reveal-delay: 120ms' }, body),
      fig ?? null,
    ),
  )
}

function kicker(label: string): HTMLElement {
  return h('div', { class: 'section-kicker' },
    h('span', { class: 'mono-label reveal' }, label),
    h('span', { class: 'rule-draw' }),
  )
}

function teaserDoor(name: string | null, numeral: string, tags: string[]): HTMLElement {
  return h(
    'a',
    { class: 'door reveal', href: '#/watch', 'aria-label': name ? `Door: ${name}` : 'An unmarked door' },
    h('span', { class: 'door-keyhole', 'aria-hidden': 'true' }),
    h('span', { class: 'door-name' }, name ?? h('span', { class: 'mono-label', style: 'font-style: normal;' }, 'unmarked')),
    h('div', { class: 'door-tags' }, tags.map((t) => h('span', { class: 'chip' }, t))),
    h('span', { class: 'door-plate' }, `door ${numeral}`),
  )
}

/* ---------- page ---------- */

export function homePage(_ctx: RouterContext): Page {
  const hero = h(
    'section',
    { class: 'hero dark' },
    header(''),
    h(
      'div',
      { class: 'hero-body' },
      h('p', { class: 'mono-label hero-kicker reveal in' }, 'A screening room for adults · pre-launch'),
      h('h1', { class: 'display hero-title reveal in' }, 'Behind this door, ', h('em', null, 'more doors.')),
      h(
        'p',
        { class: 'hero-deck reveal in', style: '--reveal-delay: 150ms' },
        'Short film in vertical, made by verified performers, that forks while you watch. Twenty dollars in a wallet. A dollar a door. Nothing renews.',
      ),
      h(
        'div',
        { class: 'hero-cta reveal in', style: '--reveal-delay: 300ms' },
        h('a', { class: 'btn btn--primary', href: '#/watch' }, 'Enter the screening room'),
        h('a', { class: 'btn btn--ghost', href: '#/creators' }, 'For creators'),
      ),
    ),
    h('span', { class: 'hero-scroll-cue', 'aria-hidden': 'true' }, 'scroll'),
  )

  const manifesto = h(
    'section',
    { class: 'paper-section grain' },
    kicker('Front of house'),
    h('p', { class: 'manifesto-line display reveal' }, 'No subscription. No monthly debt to a library you stopped visiting.'),
    h('p', { class: 'manifesto-line display reveal', style: '--reveal-delay: 120ms' }, 'A prepaid wallet, spent a dollar at a time, on stories that ', h('em', null, 'fork.')),
    h('p', { class: 'manifesto-line display reveal', style: '--reveal-delay: 240ms' }, 'Every performer verified. Every price on its door. Every charge in plain language.'),
  )

  const mechanics = h(
    'section',
    { class: 'paper-section', id: 'mechanics' },
    kicker('The mechanics'),
    mechRow('01 / Wallet', 'Deposit once. Spend slowly.',
      h('p', null,
        'You put in twenty dollars — about one month anywhere else — and it sits until you spend it. ',
        h('strong', null, 'A dollar or so per unlock, only when you choose.'),
        ' Nothing recurs. Nothing surprises you on a statement. What you don’t spend stays yours.',
      ),
      walletFig(),
    ),
    mechRow('02 / Sequences', 'Episodes in order. The opening free.',
      h('p', null,
        'Creators publish sequences, not stray clips: ordered vertical episodes where the beginning costs nothing and the paywall lands exactly where the story earns it — ',
        h('strong', null, 'the first real decision.'),
      ),
      sequenceFig(),
    ),
    mechRow('03 / Doors', 'And at the decision, it forks.',
      h('p', null,
        'The sequence reaches a choice and asks: which door? Some are named, one may be unmarked — ',
        h('strong', null, 'every door carries its tags, so nothing you open is undescribed.'),
        ' Paths you’ve bought stay yours; walking them again is free. No other house has this.',
      ),
      forkFig(),
    ),
  )

  const doors = h(
    'section',
    { class: 'doors-section dark' },
    kicker('The signature'),
    h('p', { class: 'doors-line display reveal' }, 'A story that forks is a reason to ', h('em', null, 'come back.')),
    h(
      'div',
      { class: 'teaser-doors' },
      teaserDoor('Stay dressed', 'i', ['slow', 'tease', 'voice']),
      teaserDoor('Lights off', 'ii', ['shadow', 'close', 'breath']),
      teaserDoor(null, 'iii', ['silk', 'patience', 'after']),
    ),
    h(
      'div',
      { class: 'teaser-cta reveal' },
      h('a', { class: 'btn btn--ghost', href: '#/watch' }, 'Walk the demonstration'),
    ),
  )

  const rule = (key: string, ...text: (HTMLElement | string)[]) =>
    h('li', null,
      h('span', { class: 'rule-key reveal' }, key),
      h('p', { class: 'rule-text reveal', style: '--reveal-delay: 100ms' }, ...text),
    )

  const rules = h(
    'section',
    { class: 'paper-section paper-section--deep grain' },
    kicker('The house rules'),
    h(
      'ul',
      { class: 'rules-list' },
      rule('Verified, always',
        h('strong', null, 'Nobody appears here unverified. '),
        'Government ID and liveness at enrolment, a face-match against every upload, and a human review before anything publishes. No exceptions, no expedited lane.',
      ),
      rule('Solo, at launch',
        'One verified performer per film — enforced in the database, not the guidelines. Scenes with more people wait until verification for more people exists.',
      ),
      rule('Double-blind',
        'Viewers see stage names. Creators see screen names. ',
        h('strong', null, 'Neither can reach the other’s legal identity'),
        ' — not through billing, not through disputes, not through support.',
      ),
      rule('Plain billing',
        'Prices shown before every purchase. Statements read ',
        h('strong', null, 'DGTLNTMCY'),
        '. A billing desk that answers within one business day — ',
        h('a', { href: '#/billing' }, 'write to us'),
        ' before you write to your bank.',
      ),
      rule('Removal that means it',
        'One route for rights holders. A faster one for anyone who appears in content: ',
        h('strong', null, 'a 48-hour clock that does not observe weekends'),
        ', and a sweep for every identical copy. ',
        h('a', { href: '#/dmca' }, 'The removal route.'),
      ),
      rule('Where we operate',
        'Built for age-verification law, not around it. Where the law asks for verification, ',
        h('strong', null, 'we verify through accredited providers'),
        ' — we never hold your documents, only the pass.',
      ),
    ),
  )

  const creatorsTeaser = h(
    'section',
    { class: 'paper-section' },
    kicker('For creators'),
    h('p', { class: 'eighty reveal' }, '80', h('span', { class: 'pct' }, '%')),
    h(
      'p',
      { class: 'eighty-caption reveal', style: '--reveal-delay: 120ms' },
      'Of gross, from the first dollar. The other twenty keeps the lights on and the lawyers close. ',
    ),
    h(
      'div',
      { class: 'hero-cta reveal', style: '--reveal-delay: 220ms' },
      h('a', { class: 'btn btn--primary', href: '#/creators' }, 'The whole arrangement'),
    ),
  )

  const el = h('main', { id: 'main' }, hero, manifesto, mechanics, doors, rules, creatorsTeaser, footer())

  // gentle parallax: the hero copy sinks as the paper rises over the film
  let rafId = 0
  const heroBody = hero.querySelector<HTMLElement>('.hero-body')!
  const onScroll = () => {
    if (reducedMotion()) return
    cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(() => {
      const y = window.scrollY
      const vh = window.innerHeight
      if (y < vh) {
        heroBody.style.transform = `translateY(${y * 0.22}px)`
        heroBody.style.opacity = String(Math.max(0, 1 - y / (vh * 0.85)))
      }
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  requestAnimationFrame(() => {
    primeDrawLengths(el)
    observeReveals(el)
  })

  return {
    el,
    title: 'Digital Intimacy — a screening room for adults',
    gl: 'scene',
    scene: HERO,
    dispose: () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafId)
    },
  }
}
