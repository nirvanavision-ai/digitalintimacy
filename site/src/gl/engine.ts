/**
 * A deliberately small WebGL engine: one context, one fullscreen triangle,
 * one parametric field shader. Every "film" on the site is a point in the
 * shader's parameter space, and every transition is a CPU-side morph
 * between two points — which makes scene changes cost nothing extra
 * on the GPU and stay frame-stable on mid-range phones.
 *
 * Quality adapts: if the frame budget slips, resolution steps down
 * before the frame rate does.
 */

import { reducedMotion } from '../lib/motion'

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uStretch;
uniform vec2 uFlow;
uniform vec2 uBandDir;
uniform float uWarp;
uniform float uRidge;
uniform float uBands;
uniform float uContrast;
uniform float uAccent;
uniform float uGrain;
uniform float uVignette;
uniform float uLightY;
uniform float uSeed;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

uniform float uOct;

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uOct) break;
    v += amp * noise(p);
    p = rot * p * 2.03;
    amp *= 0.5;
  }
  return v;
}

/* the domain warp reads well at two octaves; don't pay for four */
float fbmW(vec2 p) {
  return noise(p) * 0.62 + noise(p * 2.13 + 17.7) * 0.33;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec2 p = uv * uStretch + uFlow * uTime + uSeed;

  vec2 w = vec2(
    fbmW(p + vec2(0.0, uTime * 0.06)),
    fbmW(p + vec2(5.2, 1.3) + vec2(-uTime * 0.05, 0.0))
  );
  vec2 q = p + uWarp * (w - 0.5) * 2.2;

  float f = fbm(q);
  float ridge = 1.0 - abs(2.0 * f - 1.0);
  ridge *= ridge;
  f = mix(f, ridge, uRidge);
  float band = 0.5 + 0.5 * sin(dot(q, uBandDir) * 6.2831 + f * 4.0);
  f = mix(f, band, uBands);
  f = pow(clamp(f, 0.0, 1.0), uContrast);

  float falloff = 1.0 - uVignette * dot(uv, uv) * 1.5;
  float lum = clamp(f * falloff, 0.0, 1.0);

  vec3 col = mix(uColA, uColB, smoothstep(0.12, 0.88, lum));
  float lightBand = 1.0 - clamp(abs(uv.y - uLightY) * 1.6, 0.0, 1.0);
  col = mix(col, uColC, uAccent * smoothstep(0.5, 0.95, f) * (0.35 + 0.65 * lightBand) * falloff);

  col += (hash(gl_FragCoord.xy + fract(uTime * 0.7) * 371.0) - 0.5) * uGrain;
  gl_FragColor = vec4(col, 1.0);
}
`

/** Flat parameter layout — everything the shader needs, lerpable in one pass. */
export const P = {
  stretchX: 0, stretchY: 1,
  flowX: 2, flowY: 3,
  warp: 4, ridge: 5, bands: 6,
  bandDirX: 7, bandDirY: 8,
  contrast: 9,
  colA: 10, colB: 13, colC: 16, // vec3 each
  accent: 19, grain: 20, vignette: 21,
  lightY: 22, speed: 23, seed: 24,
} as const

export const PARAM_COUNT = 25

const SCALAR_UNIFORMS: [name: string, index: number][] = [
  ['uWarp', P.warp], ['uRidge', P.ridge], ['uBands', P.bands],
  ['uContrast', P.contrast], ['uAccent', P.accent], ['uGrain', P.grain],
  ['uVignette', P.vignette], ['uLightY', P.lightY], ['uSeed', P.seed],
]

export class Engine {
  readonly canvas: HTMLCanvasElement
  private gl: WebGLRenderingContext | null = null
  private uniforms = new Map<string, WebGLUniformLocation>()
  private current = new Float32Array(PARAM_COUNT)
  private target = new Float32Array(PARAM_COUNT)
  private time = 0
  private lastFrame = 0
  private raf = 0
  private active = false
  private settled = false
  private morphRate = 2.4
  /** adaptive resolution: start modest, earn sharpness on fast devices */
  private scale = Math.min(window.devicePixelRatio || 1, 1.5)
  private readonly maxScale = Math.min(window.devicePixelRatio || 1, 2)
  private draws = 0
  private frameEMA = 16
  private cooldown = 0
  failed = false

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.init()
    window.addEventListener('resize', () => this.resize())
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.active) this.kick()
    })
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      cancelAnimationFrame(this.raf)
    })
    canvas.addEventListener('webglcontextrestored', () => {
      this.init()
      if (this.active) this.kick()
    })
  }

  private init() {
    const gl =
      this.canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false }) ||
      (this.canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)
    if (!gl) {
      this.failed = true
      this.canvas.classList.add('gl-fallback')
      return
    }
    this.gl = gl

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) || 'shader compile failed')
      }
      return shader
    }

    try {
      const program = gl.createProgram()!
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT))
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'link failed')
      }
      gl.useProgram(program)

      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      const loc = gl.getAttribLocation(program, 'aPos')
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

      this.uniforms.clear()
      for (const name of [
        'uRes', 'uTime', 'uStretch', 'uFlow', 'uBandDir', 'uColA', 'uColB', 'uColC', 'uOct',
        ...SCALAR_UNIFORMS.map(([n]) => n),
      ]) {
        const u = gl.getUniformLocation(program, name)
        if (u) this.uniforms.set(name, u)
      }
      this.resize()
    } catch {
      this.failed = true
      this.canvas.classList.add('gl-fallback')
      this.gl = null
    }
  }

  private resize() {
    if (!this.gl) return
    const w = Math.max(1, Math.round(this.canvas.clientWidth * this.scale))
    const hgt = Math.max(1, Math.round(this.canvas.clientHeight * this.scale))
    if (this.canvas.width !== w || this.canvas.height !== hgt) {
      this.canvas.width = w
      this.canvas.height = hgt
      this.gl.viewport(0, 0, w, hgt)
    }
    this.settled = false
    if (this.active) this.kick()
  }

  setScene(params: Float32Array, immediate = false) {
    this.target.set(params)
    if (immediate) this.current.set(params)
    this.settled = false
    if (this.active) this.kick()
  }

  setActive(on: boolean) {
    if (this.active === on) return
    this.active = on
    this.canvas.dataset.off = on ? '0' : '1'
    if (on) {
      this.resize()
      this.kick()
    } else {
      cancelAnimationFrame(this.raf)
      this.needFrame = false
    }
  }

  /** Only ever one pending rAF: schedule() is the single entry point,
      so a resize or scene change mid-frame can't fork a second loop. */
  private needFrame = false

  private schedule() {
    if (this.needFrame) return
    this.needFrame = true
    this.raf = requestAnimationFrame((t) => {
      this.needFrame = false
      this.frame(t)
    })
  }

  private kick() {
    if (!this.needFrame) this.lastFrame = performance.now()
    this.schedule()
  }

  private frame = (now: number) => {
    if (!this.gl || !this.active || document.hidden) return
    const rawDt = (now - this.lastFrame) / 1000
    const dt = Math.min(rawDt, 0.05)
    this.lastFrame = now
    const frozen = reducedMotion()

    // adaptive quality: shrink the buffer before the frame rate slips.
    // The EMA sees the *unclamped* frame time — a stalling frame must
    // register as pressure, not be smoothed away.
    this.frameEMA = this.frameEMA * 0.88 + Math.min(rawDt * 1000, 120) * 0.12
    if (this.cooldown > 0) this.cooldown--
    else if (this.frameEMA > 18 && this.scale > 0.34) {
      this.scale = Math.max(0.33, this.scale * 0.72)
      this.cooldown = 40
      this.resize()
    } else if (this.frameEMA < 11 && this.scale < this.maxScale) {
      this.scale = Math.min(this.maxScale, this.scale * 1.15)
      this.cooldown = 180
      this.resize()
    }

    // morph toward the target scene
    const k = 1 - Math.exp(-dt * this.morphRate)
    let maxDelta = 0
    for (let i = 0; i < PARAM_COUNT; i++) {
      const d = this.target[i] - this.current[i]
      this.current[i] += d * k
      const scaled = Math.abs(d)
      if (scaled > maxDelta) maxDelta = scaled
    }

    if (!frozen) this.time += dt * this.current[P.speed]

    this.draw()

    // under reduced motion, time is frozen: render only while morphing,
    // then rest — a composed still, not a stripped animation
    if (frozen && maxDelta < 0.002) {
      this.settled = true
      return
    }
    this.schedule()
  }

  private draw() {
    const gl = this.gl!
    const c = this.current
    const u = (name: string) => this.uniforms.get(name) ?? null
    gl.uniform2f(u('uRes'), this.canvas.width, this.canvas.height)
    // frozen time still varies per scene via the seed, so stills differ
    gl.uniform1f(u('uTime'), reducedMotion() ? c[P.seed] * 7.3 : this.time)
    gl.uniform2f(u('uStretch'), c[P.stretchX], c[P.stretchY])
    gl.uniform2f(u('uFlow'), c[P.flowX], c[P.flowY])
    gl.uniform2f(u('uBandDir'), c[P.bandDirX], c[P.bandDirY])
    gl.uniform1f(u('uOct'), this.scale >= 0.7 ? 4 : this.scale >= 0.48 ? 3 : 2)
    gl.uniform3f(u('uColA'), c[P.colA], c[P.colA + 1], c[P.colA + 2])
    gl.uniform3f(u('uColB'), c[P.colB], c[P.colB + 1], c[P.colB + 2])
    gl.uniform3f(u('uColC'), c[P.colC], c[P.colC + 1], c[P.colC + 2])
    for (const [name, idx] of SCALAR_UNIFORMS) gl.uniform1f(u(name), c[idx])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.draws++
  }

  /** Perf introspection for tests and the curious. */
  stats() {
    return {
      frameEMA: this.frameEMA,
      scale: this.scale,
      settled: this.settled,
      failed: this.failed,
      draws: this.draws,
    }
  }
}
