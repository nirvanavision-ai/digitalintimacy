import { h } from '../lib/dom'
import { observeReveals } from '../lib/motion'
import type { Page } from '../lib/router'
import { footer, header } from '../ui/shell'

interface DocOpts {
  kicker: string
  title: (string | HTMLElement)[]
  deck?: string
  active?: '' | 'watch' | 'creators'
  note?: string
  sections: HTMLElement[]
  titleTag: string
}

export function section(label: string, ...children: (HTMLElement | null)[]): HTMLElement {
  return h('section', { class: 'doc-section' }, h('h2', null, label), ...children)
}

export function docPage(opts: DocOpts): Page {
  const el = h(
    'div',
    { class: 'doc' },
    header(opts.active ?? ''),
    h(
      'main',
      { class: 'doc-main', id: 'main' },
      h(
        'div',
        { class: 'doc-head' },
        h('div', { class: 'doc-kicker' }, h('span', { class: 'mono-label' }, opts.kicker), h('span', { class: 'rule-draw in' })),
        h('h1', { class: 'doc-title display' }, ...opts.title),
        opts.deck ? h('p', { class: 'doc-deck' }, opts.deck) : null,
      ),
      opts.note ? h('p', { class: 'placeholder-note' }, opts.note) : null,
      ...opts.sections,
    ),
    footer(),
  )
  requestAnimationFrame(() => observeReveals(el))
  return { el, title: opts.titleTag, gl: 'off' }
}

export const DRAFT_NOTE =
  'Pre-launch draft. This page is real in structure and intent; counsel completes the letter of it before the first viewer deposits a dollar. Placeholders are marked.'
