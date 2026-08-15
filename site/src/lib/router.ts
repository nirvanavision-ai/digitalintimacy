import type { Engine } from '../gl/engine'
import { store } from '../state/store'
import { renderGate } from '../ui/gate'

export interface Page {
  el: HTMLElement
  title: string
  /** 'scene': router points the engine at `scene`. 'self': page drives the
   *  engine. 'off': paper page, projector dark. */
  gl: 'scene' | 'self' | 'off'
  scene?: Float32Array
  dispose?: () => void
}

export type PageFn = (ctx: RouterContext) => Page

export interface RouterContext {
  engine: Engine
  navigate: (path: string) => void
}

interface RouteDef {
  page: PageFn
  /** Paperwork routes stay readable without the age attestation. */
  open?: boolean
}

export class Router {
  private routes = new Map<string, RouteDef>()
  private view: HTMLElement
  private engine: Engine
  private current: Page | null = null
  private firstRender = true

  constructor(view: HTMLElement, engine: Engine) {
    this.view = view
    this.engine = engine
    window.addEventListener('hashchange', () => this.render())
  }

  on(path: string, page: PageFn, open = false) {
    this.routes.set(path, { page, open })
    return this
  }

  navigate = (path: string) => {
    if (this.path() === path) this.render()
    else window.location.hash = path
  }

  private path(): string {
    const raw = window.location.hash.replace(/^#/, '')
    return raw === '' ? '/' : raw.split('?')[0]
  }

  start() {
    this.render()
  }

  render() {
    const path = this.path()
    const def = this.routes.get(path) ?? this.routes.get('/')!

    this.current?.dispose?.()
    this.view.replaceChildren()
    document.body.classList.remove('is-watch')

    // The gate: every route that is not paperwork is behind it.
    if (!store.ageVerified && !def.open) {
      document.title = 'Digital Intimacy — 18+'
      this.engine.setScene(GATE_SCENE, this.firstRender)
      this.engine.setActive(true)
      this.view.appendChild(renderGate(() => this.render()))
      this.firstRender = false
      return
    }

    const page = def.page({ engine: this.engine, navigate: this.navigate })
    this.current = page
    document.title = page.title

    if (page.gl === 'scene' && page.scene) {
      this.engine.setScene(page.scene, this.firstRender)
      this.engine.setActive(true)
    } else if (page.gl === 'off') {
      this.engine.setActive(false)
    }
    // 'self' pages take the projector over themselves

    this.view.appendChild(page.el)
    window.scrollTo(0, 0)

    if (!this.firstRender) {
      this.view.setAttribute('tabindex', '-1')
      this.view.focus({ preventScroll: true })
    }
    this.firstRender = false
  }
}

// set from main.ts to avoid a circular import with scenes
let GATE_SCENE: Float32Array
export function setGateScene(s: Float32Array) {
  GATE_SCENE = s
}
