type Child = Node | string | number | null | undefined | false | Child[]

/** Tiny hyperscript. `h('div', { class: 'x', onClick: fn }, ...children)` */
export function h(
  tag: string,
  attrs?: Record<string, unknown> | null,
  ...children: Child[]
): HTMLElement {
  const el = document.createElement(tag)
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue
      if (key === 'class') el.className = String(value)
      else if (key === 'html') el.innerHTML = String(value)
      else if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), value as EventListener)
      } else if (value === true) el.setAttribute(key, '')
      else el.setAttribute(key, String(value))
    }
  }
  append(el, children)
  return el
}

function append(el: HTMLElement, children: Child[]) {
  for (const child of children) {
    if (child == null || child === false) continue
    if (Array.isArray(child)) append(el, child)
    else if (child instanceof Node) el.appendChild(child)
    else el.appendChild(document.createTextNode(String(child)))
  }
}

/** SVG hyperscript (separate namespace). */
export function s(
  tag: string,
  attrs?: Record<string, unknown> | null,
  ...children: (SVGElement | string)[]
): SVGElement {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null) continue
      el.setAttribute(key, String(value))
    }
  }
  for (const child of children) {
    if (typeof child === 'string') el.appendChild(document.createTextNode(child))
    else el.appendChild(child)
  }
  return el
}

export const cents = (n: number) => `$${(n / 100).toFixed(2)}`
