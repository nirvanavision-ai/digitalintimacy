import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/fraunces/full-italic.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/main.css'
import './styles/pages.css'

import { h } from './lib/dom'
import { Engine } from './gl/engine'
import { GATE } from './gl/scenes'
import { Router, setGateScene } from './lib/router'
import { homePage } from './pages/home'
import { watchPage } from './pages/watch'
import { creatorsPage } from './pages/creators'
import { billingPage, compliancePage, dmcaPage, privacyPage, termsPage } from './pages/legal'

const app = document.getElementById('app')!

const skip = h('a', { class: 'skip-link', href: '#main' }, 'Skip to content')
skip.addEventListener('click', (e) => {
  e.preventDefault()
  document.getElementById('main')?.scrollIntoView()
  ;(document.getElementById('main') as HTMLElement | null)?.focus?.()
})

const canvas = h('canvas', { class: 'gl-stage', 'aria-hidden': 'true' }) as HTMLCanvasElement
const view = h('div', { id: 'view' })
app.append(skip, canvas, view)

const engine = new Engine(canvas)
setGateScene(GATE)

const router = new Router(view, engine)
router
  .on('/', homePage)
  .on('/watch', watchPage)
  .on('/creators', creatorsPage)
  .on('/terms', termsPage, true)
  .on('/privacy', privacyPage, true)
  .on('/2257', compliancePage, true)
  .on('/dmca', dmcaPage, true)
  .on('/billing', billingPage, true)
  .start()

// perf introspection for the curious and for tests
declare global {
  interface Window {
    __di: { engine: Engine }
  }
}
window.__di = { engine }
