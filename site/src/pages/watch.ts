import { cents, h, s } from '../lib/dom'
import { reducedMotion } from '../lib/motion'
import type { Page, RouterContext } from '../lib/router'
import { FILMS, veiled } from '../gl/scenes'
import { NODE, SERIES, type SeriesNode } from '../content/series'
import { CREATOR_SHARE, store } from '../state/store'

/** The walk survives leaving the room and coming back (memory only). */
let savedWalk: string[] | null = null

export function watchPage(ctx: RouterContext): Page {
  const { engine } = ctx
  document.body.classList.add('is-watch')

  /* ---------- scaffold ---------- */

  const feed = h('div', { class: 'feed', tabindex: '0', 'aria-label': 'Episode feed — scroll for the next card' })
  const live = h('div', { class: 'sr-live', 'aria-live': 'polite' })
  const railEl = h('div', { class: 'rail', 'aria-hidden': 'true' })

  const walletChip = h('div', { class: 'wallet-chip', 'aria-label': 'Demo wallet balance' }, walletText())
  function walletText() {
    return `wallet ${cents(store.balance)}`
  }

  const root = h(
    'section',
    { class: 'watch', id: 'main' },
    feed,
    buildHud(),
    railEl,
    live,
  )

  function buildHud(): HTMLElement {
    return h(
      'div',
      { class: 'hud' },
      h(
        'div',
        { class: 'hud-group' },
        h('a', { class: 'hud-btn', href: '#/', 'aria-label': 'Leave the screening room — front of house' }, 'D—I'),
        h('span', { class: 'hud-btn hud-series', style: 'pointer-events:none;' }, `${SERIES.title} · ${SERIES.creator}`),
      ),
      h(
        'div',
        { class: 'hud-group' },
        walletChip,
        h('button', { class: 'hud-btn', type: 'button', onClick: () => openMap() }, 'Map'),
        h('button', { class: 'hud-btn', type: 'button', 'aria-label': 'About this room', onClick: () => openAbout() }, 'ⓘ'),
      ),
    )
  }

  /* ---------- state ---------- */

  let walk: string[] = savedWalk ?? ['hem', 'static', 'threshold']
  // Re-derive: a saved walk may end on a node that has since been unlocked.
  walk = walk.filter((id) => NODE.has(id))

  const cardById = new Map<string, HTMLElement>()
  let activeId: string | null = null

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const id = (entry.target as HTMLElement).dataset.nodeId
        if (id && id !== activeId) setActive(id)
      }
    },
    { root: feed, threshold: 0.55 },
  )

  function setActive(id: string) {
    activeId = id
    cardById.forEach((el, nid) => el.classList.toggle('is-active', nid === id))
    const node = NODE.get(id)!
    const locked = node.price > 0 && !store.isOwned(id)
    const film = FILMS[node.film]
    engine.setScene(locked ? veiled(film) : film)
    updateRail()
  }

  function updateRail() {
    railEl.replaceChildren(
      ...walk.map((id) => {
        const node = NODE.get(id)!
        const owned = node.price === 0 || store.isOwned(id)
        return h('i', { 'data-on': id === activeId ? '1' : '0', 'data-owned': owned ? '1' : '0' })
      }),
    )
  }

  /* ---------- cards ---------- */

  function epIndex(node: SeriesNode): string {
    const i = walk.indexOf(node.id)
    return `E${i + 1}`
  }

  function episodeCard(node: SeriesNode): HTMLElement {
    const free = node.price === 0
    return h(
      'article',
      { class: 'ep', 'data-node-id': node.id },
      h('div', { class: 'ep-scrim', 'aria-hidden': 'true' }),
      h(
        'div',
        { class: 'ep-inner' },
        h(
          'p',
          { class: 'ep-meta mono-label' },
          epIndex(node),
          node.pathLabel ? ` · ${node.pathLabel}` : ' · opening',
        ),
        h('h2', { class: 'ep-title display' }, node.title),
        node.caption ? h('p', { class: 'ep-caption' }, node.caption) : null,
        h('div', { class: 'ep-tags' }, node.tags.map((t) => h('span', { class: 'chip' }, t))),
        h(
          'p',
          { class: 'ep-free-plate' },
          free ? 'free · the opening is on the house' : 'yours · replays are free',
        ),
      ),
    )
  }

  function lockedCard(node: SeriesNode): HTMLElement {
    const R = 46
    const CIRC = 2 * Math.PI * R
    const ringFill = s('circle', {
      class: 'ring-fill', cx: 51, cy: 51, r: R, fill: 'none',
      'stroke-width': '2', 'stroke-dasharray': String(CIRC), 'stroke-dashoffset': String(CIRC),
    })

    const btn = h(
      'button',
      {
        class: 'hold-btn',
        type: 'button',
        'aria-label': `Unlock “${node.title}” for ${cents(node.price)} from the demo wallet`,
      },
      s('svg', { viewBox: '0 0 102 102', 'aria-hidden': 'true' },
        s('circle', { class: 'ring-track', cx: 51, cy: 51, r: R, fill: 'none', 'stroke-width': '2' }),
        ringFill,
      ),
      h('span', { class: 'hold-label' }, 'unlock', h('span', { class: 'price' }, cents(node.price))),
    )

    const hint = h(
      'p',
      { class: 'hold-hint' },
      reducedMotion() ? 'press to unlock · no charge is real — demo wallet' : 'hold to unlock · no charge is real — demo wallet',
    )

    const card = h(
      'article',
      { class: 'ep ep--locked', 'data-node-id': node.id },
      h('div', { class: 'ep-scrim', 'aria-hidden': 'true' }),
      h(
        'div',
        { class: 'ep-inner' },
        h('p', { class: 'ep-meta mono-label', style: 'justify-content:center;' }, node.pathLabel ?? 'next'),
        h('h2', { class: 'ep-title display' }, node.title),
        h('div', { class: 'ep-tags', style: 'justify-content:center;' }, node.tags.map((t) => h('span', { class: 'chip' }, t))),
        btn,
        hint,
      ),
    )

    /* hold-to-unlock: weight before commitment. Keyboard and reduced
       motion get a single press — the weight is optional, the honesty
       (price on the button) is not. */
    const HOLD_MS = 620
    let start = 0
    let holding = false
    let rafId = 0

    const setProgress = (p: number) => {
      ringFill.setAttribute('stroke-dashoffset', String(CIRC * (1 - Math.min(1, p))))
    }
    const step = (now: number) => {
      if (!holding) return
      const p = (now - start) / HOLD_MS
      setProgress(p)
      if (p >= 1) {
        holding = false
        commit()
        return
      }
      rafId = requestAnimationFrame(step)
    }
    const cancel = () => {
      holding = false
      cancelAnimationFrame(rafId)
      setProgress(0)
    }
    const commit = () => {
      cancelAnimationFrame(rafId)
      if (!store.unlock(node.id, node.price)) {
        hint.textContent = 'the demo wallet is empty — it refills when the session does'
        return
      }
      setProgress(1)
      announce(`Unlocked ${node.title} for ${cents(node.price)}. Balance ${cents(store.balance)}.`)
      revealUnlocked(card, node)
    }

    if (reducedMotion()) {
      btn.addEventListener('click', commit)
    } else {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        btn.setPointerCapture?.((e as PointerEvent).pointerId)
        holding = true
        start = performance.now()
        rafId = requestAnimationFrame(step)
      })
      btn.addEventListener('pointerup', cancel)
      btn.addEventListener('pointercancel', cancel)
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          commit()
        }
      })
    }

    return card
  }

  function revealUnlocked(card: HTMLElement, node: SeriesNode) {
    const fresh = episodeCard(node)
    io.unobserve(card)
    card.replaceWith(fresh)
    cardById.set(node.id, fresh)
    io.observe(fresh)
    if (activeId === node.id) setActive(node.id) // un-veil the film
    appendFrom(node.next)
    updateRail()
  }

  const doorRefs: { to: string; el: HTMLElement; plate: HTMLElement; door: { label: string | null; tags: string[] }; numeral: string }[] = []

  function doorLabelText(door: { label: string | null; tags: string[] }, to: string) {
    const target = NODE.get(to)!
    const owned = store.isOwned(to)
    return (
      (door.label ? `Door: ${door.label}.` : 'An unmarked door.') +
      ` Tagged ${door.tags.join(', ')}. ` +
      (owned ? 'Already yours — enter free.' : `Opens for ${cents(target.price)}.`)
    )
  }

  function refreshDoors() {
    for (const ref of doorRefs) {
      const owned = store.isOwned(ref.to)
      ref.el.dataset.owned = owned ? '1' : '0'
      ref.el.setAttribute('aria-label', doorLabelText(ref.door, ref.to))
      ref.plate.replaceChildren(
        `door ${ref.numeral} · `,
        owned ? 'yours' : h('span', { class: 'price' }, cents(NODE.get(ref.to)!.price)),
      )
    }
  }

  function doorEl(door: { label: string | null; tags: string[]; to: string }, numeral: string): HTMLElement {
    const target = NODE.get(door.to)!
    const owned = store.isOwned(door.to)
    const plate = h(
      'span',
      { class: 'door-plate' },
      `door ${numeral} · `,
      owned ? 'yours' : h('span', { class: 'price' }, cents(target.price)),
    )
    const el = h(
      'button',
      {
        class: 'door',
        type: 'button',
        'data-owned': owned ? '1' : '0',
        'aria-label': doorLabelText(door, door.to),
      },
      h('span', { class: 'door-keyhole', 'aria-hidden': 'true' }),
      h('span', { class: 'door-name' }, door.label ?? h('span', { class: 'mono-label', style: 'font-style:normal;' }, 'unmarked')),
      h('div', { class: 'door-tags' }, door.tags.map((t) => h('span', { class: 'chip' }, t))),
      plate,
    )
    doorRefs.push({ to: door.to, el, plate, door, numeral })
    el.addEventListener('click', () => {
      // the swing, then the room beyond it
      const delay = reducedMotion() ? 0 : 340
      el.classList.add('opening')
      window.setTimeout(() => {
        openDoor(door.to)
        window.setTimeout(() => el.classList.remove('opening'), 700)
      }, delay)
    })
    return el
  }

  function choiceCard(node: SeriesNode): HTMLElement {
    const doors = h(
      'div',
      { class: 'choice-doors', role: 'group', 'aria-label': 'Three doors — pick a path' },
      node.doors!.map((d, i) => doorEl(d, ['i', 'ii', 'iii'][i])),
    )
    return h(
      'article',
      { class: 'ep ep--choice', 'data-node-id': node.id },
      h('div', { class: 'ep-scrim', 'aria-hidden': 'true' }),
      h(
        'div',
        { class: 'ep-inner' },
        h('p', { class: 'ep-meta mono-label', style: 'justify-content:center;' }, 'the decision'),
        h('h2', { class: 'ep-title display' }, node.title),
        h('p', { class: 'ep-caption' }, node.caption),
        doors,
        h(
          'p',
          { class: 'choice-note' },
          'A door opens from the demo wallet — ',
          h('span', { class: 'price' }, '$1.00'),
          ' each, and it stays yours: re-entering an opened door is free. Change your mind later; the fork will still be here.',
        ),
      ),
    )
  }

  function endCard(node: SeriesNode): HTMLElement {
    const doorsOpened = ['cotton', 'lightsOff', 'unmarked'].filter((id) => store.isOwned(id)).length
    const rows: [string, string][] = [
      ['doors opened', String(doorsOpened)],
      ['episodes unlocked', String(store.owned.size)],
      ['you spent', cents(store.spent)],
      [`${SERIES.creator.toLowerCase()} receives (80%)`, cents(Math.round(store.spent * CREATOR_SHARE))],
      ['wallet remaining', cents(store.balance)],
    ]
    return h(
      'article',
      { class: 'ep ep--end', 'data-node-id': node.id },
      h('div', { class: 'ep-scrim', 'aria-hidden': 'true' }),
      h(
        'div',
        { class: 'ep-inner' },
        h('p', { class: 'ep-meta mono-label', style: 'justify-content:center;' }, 'end of the demonstration'),
        h('h2', { class: 'ep-title display' }, node.title),
        h(
          'p',
          { class: 'ep-caption' },
          'You paid for exactly what you chose, it stays yours, and the paths you didn’t take are still waiting. That is the entire trick.',
        ),
        h('div', { class: 'tally', role: 'table', 'aria-label': 'Demonstration tally' },
          rows.map(([k, v]) =>
            h('div', { role: 'row' }, h('span', { class: 't-key', role: 'cell' }, k), h('span', { role: 'cell' }, v)),
          ),
        ),
        h(
          'div',
          { class: 'end-links' },
          h('button', { class: 'btn btn--ghost', type: 'button', onClick: () => scrollToNode('threshold') }, 'Back to the fork'),
          h('a', { class: 'btn btn--ghost', href: '#/creators' }, 'For creators'),
          h('a', { class: 'btn btn--primary', href: '#/' }, 'Front of house'),
        ),
        h(
          'div',
          { class: 'overlay-links', style: 'justify-content:center; border-top:0; margin-top:0.2rem;' },
          h('a', { href: '#/terms' }, 'Terms'),
          h('a', { href: '#/privacy' }, 'Privacy'),
          h('a', { href: '#/2257' }, '2257'),
          h('a', { href: '#/dmca' }, 'Removal'),
          h('a', { href: '#/billing' }, 'Billing'),
        ),
      ),
    )
  }

  function cardFor(id: string): HTMLElement {
    const node = NODE.get(id)!
    if (node.kind === 'choice') return choiceCard(node)
    if (node.kind === 'end') return endCard(node)
    if (node.price > 0 && !store.isOwned(id)) return lockedCard(node)
    return episodeCard(node)
  }

  function appendCard(id: string) {
    if (!walk.includes(id)) walk.push(id)
    const card = cardFor(id)
    cardById.set(id, card)
    feed.appendChild(card)
    io.observe(card)
  }

  /** Append the chain starting at `id`, stopping at the first locked node
      (inclusive) or the end card. */
  function appendFrom(id: string | undefined) {
    let cur = id
    while (cur) {
      const node = NODE.get(cur)!
      appendCard(cur)
      if (node.kind === 'end') break
      if (node.price > 0 && !store.isOwned(cur)) break
      cur = node.next
    }
    updateRail()
    persist()
  }

  function openDoor(to: string) {
    const node = NODE.get(to)!
    if (!store.isOwned(to) && !store.unlock(to, node.price)) {
      announce('The demo wallet is empty. It refills when the session does.')
      return
    }
    announce(
      `Door opened: ${node.title}. ` +
        (node.price ? `${cents(node.price)} from the wallet, balance ${cents(store.balance)}.` : ''),
    )
    // the path changes: everything after the fork is rebuilt for this door
    const forkIdx = walk.indexOf('threshold')
    for (const id of walk.slice(forkIdx + 1)) {
      const el = cardById.get(id)
      if (el) {
        io.unobserve(el)
        el.remove()
        cardById.delete(id)
      }
    }
    walk = walk.slice(0, forkIdx + 1)
    refreshDoors()
    appendFrom(to)
    requestAnimationFrame(() => scrollToNode(to))
  }

  function scrollToNode(id: string) {
    cardById.get(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  function persist() {
    savedWalk = [...walk]
  }

  function announce(text: string) {
    live.textContent = text
  }

  /* ---------- overlays ---------- */

  let overlay: HTMLElement | null = null
  let lastFocus: HTMLElement | null = null

  function closeOverlay() {
    overlay?.remove()
    overlay = null
    lastFocus?.focus()
  }

  function openOverlay(panel: HTMLElement) {
    lastFocus = document.activeElement as HTMLElement
    const closeBtn = h('button', { class: 'overlay-close', type: 'button', onClick: closeOverlay }, 'close')
    panel.prepend(closeBtn)
    overlay = h('div', { class: 'overlay', onClick: (e: MouseEvent) => e.target === overlay && closeOverlay() }, panel)
    overlay.addEventListener('keydown', (e: Event) => {
      const ke = e as KeyboardEvent
      if (ke.key === 'Escape') closeOverlay()
      if (ke.key === 'Tab') {
        const focusables = panel.querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]')
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (ke.shiftKey && document.activeElement === first) { ke.preventDefault(); last.focus() }
        else if (!ke.shiftKey && document.activeElement === last) { ke.preventDefault(); first.focus() }
      }
    })
    root.appendChild(overlay)
    requestAnimationFrame(() => closeBtn.focus())
  }

  function openMap() {
    const pos: Record<string, [number, number]> = {
      hem: [28, 120], static: [83, 120], threshold: [138, 120],
      cotton: [198, 50], slowHours: [253, 50],
      lightsOff: [198, 120], breath: [253, 120],
      unmarked: [198, 190], after: [253, 190],
      end: [303, 120],
    }
    const edge = (a: string, b: string) => {
      const [x1, y1] = pos[a]
      const [x2, y2] = pos[b]
      if (y1 === y2) return s('path', { d: `M ${x1 + 7} ${y1} H ${x2 - 7}` })
      const mx = (x1 + x2) / 2
      return s('path', { d: `M ${x1 + 6} ${y1 + (y2 > y1 ? 5 : -5)} C ${mx} ${y1}, ${mx} ${y2}, ${x2 - 7} ${y2}` })
    }
    const edges = [
      edge('hem', 'static'), edge('static', 'threshold'),
      edge('threshold', 'cotton'), edge('threshold', 'lightsOff'), edge('threshold', 'unmarked'),
      edge('cotton', 'slowHours'), edge('lightsOff', 'breath'), edge('unmarked', 'after'),
      edge('slowHours', 'end'), edge('breath', 'end'), edge('after', 'end'),
    ]

    const nodeDot = (id: string) => {
      const node = NODE.get(id)!
      const [x, y] = pos[id]
      const owned = node.price === 0 || store.isOwned(id)
      const inWalk = walk.includes(id)
      const reachable = inWalk || (owned && node.kind === 'episode')
      const fill = node.kind !== 'episode' ? 'rgba(237,229,214,0.9)' : owned ? (node.price ? '#c9a961' : 'rgba(237,229,214,0.9)') : 'none'
      const g = s('g', reachable ? { tabindex: '0', role: 'button', 'aria-label': `Go to ${node.title}`, style: 'cursor:pointer;' } : {},
        s('circle', {
          cx: x, cy: y, r: 6, fill,
          stroke: id === activeId ? '#98a7ff' : 'rgba(237,229,214,0.55)',
          'stroke-width': id === activeId ? 2.5 : 1,
        }),
        s('text', { x, y: y + 16, 'text-anchor': 'middle' },
          node.kind === 'choice' ? 'the fork' : node.kind === 'end' ? 'end' : node.title.toLowerCase()),
      )
      if (reachable) {
        const go = () => {
          if (!walk.includes(id)) {
            // owned node on another path: swing the walk over to that door
            const firstOfPath = ['cotton', 'lightsOff', 'unmarked'].find(
              (d) => d === id || NODE.get(d)!.next === id,
            )
            if (firstOfPath) openDoor(firstOfPath)
          }
          closeOverlay()
          requestAnimationFrame(() => scrollToNode(id))
        }
        g.addEventListener('click', go)
        g.addEventListener('keydown', (e) => {
          const ke = e as KeyboardEvent
          if (ke.key === 'Enter' || ke.key === ' ') { ke.preventDefault(); go() }
        })
      }
      return g
    }

    const svg = s(
      'svg',
      { class: 'map-svg', viewBox: '0 0 330 220', fill: 'none', stroke: 'rgba(237,229,214,0.3)', 'stroke-width': '1' },
      ...edges,
      ...Object.keys(pos).map(nodeDot),
    )
    svg.setAttribute('viewBox', '0 0 330 230')

    openOverlay(
      h(
        'div',
        { class: 'overlay-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Series map' },
        h('h2', { class: 'overlay-title display' }, 'The map'),
        h('p', { class: 'overlay-body' }, 'One series, three doors. Filled is yours; hollow is still a mystery.'),
        svg,
        h(
          'div',
          { class: 'map-legend' },
          h('span', null, h('i', { style: 'background:rgba(237,229,214,0.9);' }), 'free / fork'),
          h('span', null, h('i', { style: 'background:#c9a961;' }), 'yours'),
          h('span', null, h('i', { style: 'border:1px solid rgba(237,229,214,0.55);' }), 'locked'),
          h('span', null, h('i', { style: 'border:2px solid #98a7ff;' }), 'you are here'),
        ),
      ),
    )
  }

  function openAbout() {
    openOverlay(
      h(
        'div',
        { class: 'overlay-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'About this room' },
        h('h2', { class: 'overlay-title display' }, 'About this room'),
        h(
          'div',
          { class: 'overlay-body' },
          h('p', null, 'This is a demonstration. The wallet is play money, the films are procedural light — mathematics, not footage — and no performer appears anywhere on this site.'),
          h('p', null, 'At launch this room holds real sequences by verified performers: government ID and liveness at enrolment, a face-match on every upload, a human review before anything publishes. Solo performers only. Viewers see stage names; creators see screen names; neither reaches the other’s identity.'),
          h('p', null, 'Billing, when it is real, stays this legible: prepaid wallet, prices on every door, statements that read DGTLNTMCY, and a billing desk at ', h('a', { href: 'mailto:billing@digitalintimacy.com' }, 'billing@digitalintimacy.com'), '.'),
        ),
        h(
          'div',
          { class: 'overlay-links' },
          h('a', { href: '#/terms' }, 'Terms'),
          h('a', { href: '#/privacy' }, 'Privacy'),
          h('a', { href: '#/2257' }, '2257 notice'),
          h('a', { href: '#/dmca' }, 'Removal & DMCA'),
          h('a', { href: '#/billing' }, 'Billing support'),
        ),
      ),
    )
  }

  /* ---------- boot ---------- */

  engine.setActive(true)
  for (const id of walk) {
    const card = cardFor(id)
    cardById.set(id, card)
    feed.appendChild(card)
    io.observe(card)
  }
  setActive(walk[0])
  engine.setScene(FILMS[NODE.get(walk[0])!.film], true)
  updateRail()
  persist()

  const unsub = store.subscribe(() => {
    walletChip.textContent = walletText()
    walletChip.classList.remove('tick')
    void walletChip.offsetWidth
    walletChip.classList.add('tick')
  })

  return {
    el: root,
    title: `Digital Intimacy — ${SERIES.title}, a demonstration`,
    gl: 'self',
    dispose: () => {
      io.disconnect()
      unsub()
      overlay?.remove()
      document.body.classList.remove('is-watch')
    },
  }
}
