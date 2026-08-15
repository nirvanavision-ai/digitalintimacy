/**
 * Bundle dist/ into one self-contained HTML fragment: CSS inlined with
 * fonts as data URIs, JS inlined as a module. Suitable for hosts that
 * accept a single file and block external requests (the site makes none).
 *
 * Usage: npm run build && node scripts/singlefile.mjs [outfile]
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/assets/', import.meta.url).pathname
const files = readdirSync(dist)
const cssFile = files.find((f) => f.endsWith('.css'))
const jsFile = files.find((f) => f.endsWith('.js'))

let css = readFileSync(join(dist, cssFile), 'utf8')
css = css.replace(/url\(([^)]+\.(woff2|woff|ttf))\)/g, (m, ref) => {
  const base = ref.replace(/^["']|["']$/g, '').split('/').pop()
  const file = files.find((f) => f === base)
  if (!file) return m
  const mime = base.endsWith('.woff2') ? 'font/woff2' : base.endsWith('.woff') ? 'font/woff' : 'font/ttf'
  const b64 = readFileSync(join(dist, file)).toString('base64')
  return `url(data:${mime};base64,${b64})`
})

const js = readFileSync(join(dist, jsFile), 'utf8')

const html = `<title>Digital Intimacy</title>
<style>
html { background: #14110c; }
${css}
</style>
<div id="app"></div>
<noscript>
  <div style="font-family: Georgia, serif; color: #ede5d6; background: #14110c; min-height: 100vh; display: grid; place-items: center; padding: 2rem; text-align: center;">
    <p style="max-width: 34ch; line-height: 1.6;">Digital Intimacy is a screening room, and the projector runs on JavaScript. Please enable it.</p>
  </div>
</noscript>
<script type="module">
${js}
</script>
`

const out = process.argv[2] || new URL('../dist/digital-intimacy.html', import.meta.url).pathname
writeFileSync(out, html)
console.log(`${out}  (${(html.length / 1024).toFixed(0)} KB)`)
