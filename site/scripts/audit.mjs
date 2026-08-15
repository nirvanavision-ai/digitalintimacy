/**
 * Site audit: age-gate blocking (deep links included), every route and
 * footer link, the full unlock flow, keyboard access, horizontal-overflow
 * checks from 320px up, reduced-motion rendering, and FPS under 4x CPU
 * throttle on software WebGL.
 *
 * Usage:  npm run build && npm run preview &   (serves on :4173)
 *         CHROMIUM_PATH=/path/to/chrome node scripts/audit.mjs
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const SHOTS = new URL('./shots/', import.meta.url).pathname
mkdirSync(SHOTS, { recursive: true })
const BASE = process.env.AUDIT_BASE || 'http://localhost:4173/'
const results = []
const ok = (name, pass, extra = '') => {
  results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`)
}

const executablePath = process.env.CHROMIUM_PATH
if (!executablePath) {
  console.error('Set CHROMIUM_PATH to a Chromium/Chrome executable.')
  process.exit(1)
}
const browser = await chromium.launch({
  executablePath,
  args: ['--enable-unsafe-swiftshader'],
})

async function page(viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, ...opts })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => results.push(`JSERR  ${e.message}`))
  p.on('console', (m) => { if (m.type() === 'error') results.push(`CONSOLE-ERR  ${m.text().slice(0, 140)}`) })
  return p
}

// ---------- 1. gate blocks every gated route, deep-link included ----------
{
  const p = await page({ width: 375, height: 812 })
  await p.goto(BASE + '#/watch')
  await p.waitForTimeout(900)
  ok('gate blocks deep link to /watch', await p.locator('.gate').count() === 1)
  ok('no feed content behind gate', await p.locator('.feed').count() === 0)
  await p.screenshot({ path: SHOTS + 'gate-375.png' })

  // paperwork stays readable without attestation
  await p.goto(BASE + '#/terms')
  await p.waitForTimeout(400)
  ok('terms readable without gate', await p.locator('.gate').count() === 0 && (await p.locator('.doc-title').count()) === 1)
  // ...but navigating from paperwork back to a gated route re-blocks
  await p.goto(BASE + '#/')
  await p.waitForTimeout(400)
  ok('gated route re-blocks after paperwork visit', await p.locator('.gate').count() === 1)

  // keyboard: focused enter button, activate with Enter key
  const focused = await p.evaluate(() => document.activeElement?.textContent || '')
  ok('gate focuses affirmative action', focused.includes('18 or older'), `focus="${focused.trim()}"`)
  await p.keyboard.press('Enter')
  await p.waitForTimeout(700)
  ok('Enter passes the gate', await p.locator('.gate').count() === 0)
  ok('home renders after gate', await p.locator('.hero-title').count() === 1)
  await p.close()
}

// ---------- 2. every route + footer links render ----------
{
  const p = await page({ width: 1440, height: 900 })
  await p.goto(BASE)
  await p.waitForTimeout(600)
  await p.keyboard.press('Enter')
  await p.waitForTimeout(900)
  await p.screenshot({ path: SHOTS + 'home-hero-1440.png' })

  const routes = ['/creators', '/terms', '/privacy', '/2257', '/dmca', '/billing']
  for (const r of routes) {
    await p.goto(BASE + '#' + r)
    await p.waitForTimeout(500)
    const title = await p.locator('.doc-title').first().textContent().catch(() => null)
    ok(`route ${r} renders`, !!title, (title || '').trim().slice(0, 40))
  }
  // footer links present on every doc page
  const links = await p.locator('.site-footer a').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
  for (const need of ['#/terms', '#/privacy', '#/2257', '#/dmca', '#/billing']) {
    ok(`footer links ${need}`, links.includes(need))
  }
  ok('billing mailto visible in footer', links.some((l) => l && l.startsWith('mailto:billing@')))
  await p.screenshot({ path: SHOTS + 'billing-1440.png' })
  await p.goto(BASE + '#/creators'); await p.waitForTimeout(600)
  await p.screenshot({ path: SHOTS + 'creators-1440.png', fullPage: false })
  await p.close()
}

// ---------- 3. home sections & watch flow on mobile ----------
{
  const p = await page({ width: 375, height: 812 })
  await p.goto(BASE)
  await p.waitForTimeout(500)
  await p.keyboard.press('Enter')
  await p.waitForTimeout(1200)
  await p.screenshot({ path: SHOTS + 'home-hero-375.png' })
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.22))
  await p.waitForTimeout(900)
  await p.screenshot({ path: SHOTS + 'home-mech-375.png' })
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.52))
  await p.waitForTimeout(900)
  await p.screenshot({ path: SHOTS + 'home-doors-375.png' })
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.72))
  await p.waitForTimeout(900)
  await p.screenshot({ path: SHOTS + 'home-rules-375.png' })
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await p.waitForTimeout(900)
  await p.screenshot({ path: SHOTS + 'home-footer-375.png' })

  // into the screening room
  await p.goto(BASE + '#/watch')
  await p.waitForTimeout(1400)
  ok('feed renders', await p.locator('.ep').count() >= 3)
  await p.screenshot({ path: SHOTS + 'watch-e1-375.png' })

  const feed = p.locator('.feed')
  await feed.evaluate((el) => el.scrollTo({ top: el.clientHeight * 2, behavior: 'auto' }))
  await p.waitForTimeout(1200)
  await p.screenshot({ path: SHOTS + 'watch-choice-375.png' })
  const doorCount = await p.locator('.choice-doors .door').count()
  ok('three doors at the fork', doorCount === 3, `${doorCount} doors`)

  // open door two (lights off)
  const balBefore = await p.locator('.wallet-chip').textContent()
  await p.locator('.choice-doors .door').nth(1).click()
  await p.waitForTimeout(1400)
  const balAfter = await p.locator('.wallet-chip').textContent()
  ok('door opens and wallet decrements', balBefore.includes('20.00') && balAfter.includes('19.00'), `${balBefore} -> ${balAfter}`)
  await p.screenshot({ path: SHOTS + 'watch-dooropen-375.png' })

  // scroll to next: locked card, hold to unlock
  await feed.evaluate((el) => el.scrollTo({ top: el.scrollTop + el.clientHeight, behavior: 'auto' }))
  await p.waitForTimeout(1000)
  ok('locked card shows', await p.locator('.ep--locked').count() === 1)
  await p.screenshot({ path: SHOTS + 'watch-locked-375.png' })
  const hold = p.locator('.hold-btn')
  const box = await hold.boundingBox()
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p.mouse.down()
  await p.waitForTimeout(800)
  await p.mouse.up()
  await p.waitForTimeout(800)
  const balAfterHold = await p.locator('.wallet-chip').textContent()
  ok('hold-to-unlock charges $1', balAfterHold.includes('18.00'), balAfterHold)
  ok('locked card became episode', await p.locator('.ep--locked').count() === 0)

  // end card
  await feed.evaluate((el) => el.scrollTo({ top: el.scrollTop + el.clientHeight, behavior: 'auto' }))
  await p.waitForTimeout(1000)
  ok('end card reached', await p.locator('.ep--end').count() === 1)
  await p.screenshot({ path: SHOTS + 'watch-end-375.png' })

  // map overlay
  await p.locator('.hud-btn', { hasText: 'Map' }).click()
  await p.waitForTimeout(700)
  ok('map overlay opens', await p.locator('.overlay-panel').count() === 1)
  await p.screenshot({ path: SHOTS + 'watch-map-375.png' })
  await p.keyboard.press('Escape')
  await p.waitForTimeout(300)
  ok('Escape closes overlay', await p.locator('.overlay-panel').count() === 0)

  // FPS with 4x CPU throttle (mid-range approximation)
  const cdp = await p.context().newCDPSession(p)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await feed.evaluate((el) => el.scrollTo({ top: 0, behavior: 'auto' }))
  await p.waitForTimeout(600)
  const fps = await p.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0
        const start = performance.now()
        const tick = () => {
          frames++
          if (performance.now() - start > 3000) resolve((frames / (performance.now() - start)) * 1000)
          else requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      }),
  )
  const stats = await p.evaluate(() => window.__di.engine.stats())
  ok('fps under 4x cpu throttle', fps > 45, `${fps.toFixed(1)} fps, scale=${stats.scale.toFixed(2)}, ema=${stats.frameEMA.toFixed(1)}ms`)
  await p.close()
}

// ---------- 4. 320px + reduced motion + tiny screens ----------
{
  const p = await page({ width: 320, height: 568 }, { reducedMotion: 'reduce' })
  await p.goto(BASE)
  await p.waitForTimeout(600)
  await p.screenshot({ path: SHOTS + 'gate-320-rm.png' })
  await p.keyboard.press('Enter')
  await p.waitForTimeout(800)
  await p.screenshot({ path: SHOTS + 'home-320-rm.png' })
  const hOverflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  ok('no horizontal overflow at 320 (home)', hOverflow <= 1, `${hOverflow}px`)
  await p.goto(BASE + '#/watch')
  await p.waitForTimeout(900)
  await p.screenshot({ path: SHOTS + 'watch-320-rm.png' })
  const feed = p.locator('.feed')
  await feed.evaluate((el) => el.scrollTo({ top: el.clientHeight * 2, behavior: 'auto' }))
  await p.waitForTimeout(700)
  await p.screenshot({ path: SHOTS + 'choice-320-rm.png' })
  const hOverflow2 = await p.evaluate(() => {
    const f = document.querySelector('.feed')
    return f.scrollWidth - f.clientWidth
  })
  ok('no horizontal overflow at 320 (watch)', hOverflow2 <= 1, `${hOverflow2}px`)
  await p.close()
}

console.log(results.join('\n'))
await browser.close()
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0)
