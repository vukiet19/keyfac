import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import { defaults, enforce } from './model.ts'
import { prepareLibrary } from './library.ts'
import { createScene } from './scene.ts'

const host = document.querySelector('main')!
const canvas = document.createElement('canvas')
const status = document.querySelector('#status')!
const start = document.querySelector<HTMLButtonElement>('#start')!
const save = document.querySelector<HTMLAnchorElement>('#save')!
const table = document.querySelector('tbody')!
const tick = () => new Promise<number>((resolve) => requestAnimationFrame(resolve))
const fail = (e: unknown) => {
  status.textContent = String(e)
}

async function setup() {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl || !(await prepareLibrary())) throw Error('WebGL 2 and the local GLB library are required.')
  await document.fonts.ready
  const scene = createScene(host, canvas, gl)
  const pair = [
    enforce({ ...defaults, kit: 'neo75cu', theme: 'psittacus' }),
    enforce({ ...defaults, kit: 'wd75', theme: 'melon' }),
  ]
  scene.build(pair[0])
  start.disabled = false
  status.textContent = 'Ready'
  start.onclick = async () => {
    let interrupted = false
    const interrupt = () => {
      interrupted = true
    }
    window.addEventListener('resize', interrupt)
    document.addEventListener('visibilitychange', interrupt)
    start.disabled = true
    if (save.href) URL.revokeObjectURL(save.href)
    save.hidden = true
    table.replaceChildren()
    const results = []
    try {
      async function measure(name: string, count: number, action: (i: number) => void) {
        status.textContent = name
        await tick()
        let previous = await tick()
        const samples = []
        for (let i = 0; i < count; i++) {
          action(i)
          const now = await tick()
          if (interrupted || gl!.isContextLost())
            throw Error('Test interrupted. Keep the screen size fixed and this tab visible.')
          samples.push(now - previous)
          previous = now
        }
        const sorted = [...samples].sort((a, b) => a - b)
        const percentile = (fraction: number) => sorted[Math.ceil(count * fraction) - 1]
        const p50 = percentile(0.5),
          p95 = percentile(0.95)
        if (name !== 'Warm-up') {
          const row = table.insertRow()
          for (const value of [name, count, p50.toFixed(1), p95.toFixed(1)])
            row.insertCell().textContent = String(value)
        }
        return { name, samples, p50, p95 }
      }
      scene.build(pair[0])
      scene.perspective('reset')
      await measure('Warm-up', 60, () => scene.rotate(2, 0))
      results.push(await measure('Orbit', 120, () => scene.rotate(6, 0)))
      scene.perspective('reset')
      results.push(
        await measure('Typing', 120, (i) =>
          scene.press(['KeyA', 'KeyS', 'Space'][Math.floor(i / 10) % 3], i % 10 < 5),
        ),
      )
      results.push(await measure('Build changes', 30, (i) => scene.build(pair[1 - (i % 2)])))
      scene.perspective('explode')
      results.push(await measure('Exploded view', 120, () => scene.rotate(5, 0)))
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const report = {
        date: new Date().toISOString(),
        userAgent: navigator.userAgent,
        renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'Unknown',
        resolution: [canvas.width, canvas.height],
        dpr: devicePixelRatio,
        units: 'ms per animation frame',
        results,
      }
      save.href = URL.createObjectURL(
        new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
      )
      save.hidden = false
      status.textContent = 'Complete'
    } catch (e) {
      fail(e)
    } finally {
      document.removeEventListener('visibilitychange', interrupt)
      window.removeEventListener('resize', interrupt)
      start.disabled = false
    }
  }
}
setup().catch(fail)
