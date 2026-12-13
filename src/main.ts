import { printing } from './print.ts'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import './style.css'
import { dimensions, palette, enums, colors, recording, type Build } from './model.ts'
import { readState } from './storage.ts'
import { studio } from './studio.ts'
import './studio.css'
import { Player } from './audio.ts'
import {
  createElement,
  ScanSearch,
  Layers,
  PanelBottom,
  Box,
  Minus,
  Plus,
  RotateCcw,
  Scan,
} from 'lucide'

const sceneHost = document.querySelector<HTMLElement>('#scene')!
const flat = document.querySelector<HTMLElement>('#flat')!
const view = document.querySelector<HTMLElement>('#view')!
const status = document.querySelector<HTMLElement>('#audio')!
const player = new Player((message) => {
  status.textContent = message
})
const state = readState()
let build: Build = state.current
let scene: ReturnType<typeof import('./scene.ts').createScene> | undefined
const active = new Map<string, string>()
const held = new Map<string, number>()
let keys = new Set<string>()
const flatKeys = new Map<string, HTMLElement>()
function redraw() {
  const board = dimensions(build).board
  keys = new Set(board.keys.map((k) => k.code))
  if (scene) {
    scene.build(build)
    return
  }
  flat.replaceChildren()
  flatKeys.clear()
  flat.style.aspectRatio = board.width + '/' + board.height
  const paint = palette(build)
  flat.style.borderColor = paint.shell
  for (const key of board.keys) {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.code = key.code
    const face = printing(build, key, paint)
    button.textContent = face.leaf ? '❧' : face.label
    button.tabIndex = -1
    button.setAttribute('aria-label', key.code)
    Object.assign(button.style, {
      left: (key.x / board.width) * 100 + '%',
      top: (key.y / board.height) * 100 + '%',
      width: (key.w / board.width) * 100 + '%',
      height: (key.h / board.height) * 100 + '%',
      background: face.color,
      color: face.ink,
    })
    flatKeys.set(key.code, button)
    flat.append(button)
  }
}
function press(source: string, code: string) {
  if (active.has(source) || !keys.has(code)) return
  active.set(source, code)
  held.set(code, (held.get(code) ?? 0) + 1)
  scene?.press(code, true)
  flatKeys.get(code)?.classList.add('pressed')
  void player.down(source, code, build)
}
function release(source: string) {
  const code = active.get(source)
  if (!code) return
  active.delete(source)
  player.up(source)
  const count = held.get(code)! - 1
  if (count) {
    held.set(code, count)
    return
  }
  held.delete(code)
  scene?.press(code, false)
  flatKeys.get(code)?.classList.remove('pressed')
}
let orbit: { id: number; x: number; y: number } | undefined
function clearInput() {
  for (const source of active.keys()) release(source)
  orbit = undefined
}
window.addEventListener('blur', clearInput)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearInput()
})
window.addEventListener('keydown', (event) => {
  if (
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.isComposing ||
    event.code === 'Tab' ||
    !keys.has(event.code) ||
    document.querySelector('dialog[open]')
  )
    return
  const target = event.target as HTMLElement
  if (target.closest('input:not([type=range]),select,textarea,[contenteditable=true]')) return
  if (target.matches('input[type=range]') && !/^(Key|Digit)/.test(event.code)) return
  if (target.closest('button,a') && ['Space', 'Enter', 'NumpadEnter'].includes(event.code)) return
  if (event.code === 'Escape' && !event.defaultPrevented) {
    if (!document.querySelector('#options:not([hidden])')) press(event.code, event.code)
    return
  }
  if (/^F\d/.test(event.code)) return
  event.preventDefault()
  if (!event.repeat) press(event.code, event.code)
})
window.addEventListener('keyup', (event) => release(event.code))
for (const host of [flat, sceneHost]) {
  host.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    event.preventDefault()
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    const code = scene?.pick(event.clientX, event.clientY) ?? (event.target as HTMLElement).dataset.code
    host.setPointerCapture(event.pointerId)
    if (code) press('p' + event.pointerId, code)
    if (scene) orbit = { id: event.pointerId, x: event.clientX, y: event.clientY }
  })
  host.addEventListener('pointermove', (event) => {
    if (orbit?.id !== event.pointerId) return
    if (active.has('p' + event.pointerId)) {
      if (Math.hypot(event.clientX - orbit.x, event.clientY - orbit.y) < 6) return
      release('p' + event.pointerId)
    }
    if (event.shiftKey) scene?.pan(event.clientX - orbit.x, event.clientY - orbit.y)
    else scene?.rotate(event.clientX - orbit.x, event.clientY - orbit.y)
    orbit.x = event.clientX
    orbit.y = event.clientY
  })
  const end = (event: PointerEvent) => {
    release('p' + event.pointerId)
    if (orbit?.id === event.pointerId) orbit = undefined
  }
  host.addEventListener('pointerup', end)
  host.addEventListener('pointercancel', end)
  host.addEventListener('lostpointercapture', end)
}
function fallback() {
  clearInput()
  scene?.stop()
  scene = undefined
  delete sceneHost.dataset.geometry
  sceneHost.hidden = true
  flat.hidden = false
  view.hidden = true
  redraw()
}
async function start() {
  void player.select(build)
  keys = new Set(dimensions(build).board.keys.map((key) => key.code))
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return fallback()
  try {
    const { createScene } = await import('./scene.ts')
    const { prepareLibrary } = await import('./library.ts')
    const [modeled] = await Promise.all([prepareLibrary(), document.fonts.ready])
    sceneHost.dataset.geometry = modeled ? 'glb' : 'procedural'
    scene = createScene(sceneHost, canvas, context)
    scene.build(build)
    sceneHost.addEventListener('inspectkey', (event) =>
      scene?.inspectKey((event as CustomEvent<string>).detail),
    )
    for (const code of held.keys()) scene.press(code, true)
    sceneHost.querySelector('canvas')!.addEventListener('webglcontextlost', fallback)
    flat.hidden = true
    view.hidden = false
    const inspectButton = document.createElement('button')
    inspectButton.title = 'Inspect switch'
    inspectButton.setAttribute('aria-label', 'Inspect switch')
    inspectButton.append(createElement(ScanSearch))
    view.prepend(inspectButton)
    inspectButton.onclick = () => {
      const next = inspectButton.getAttribute('aria-pressed') !== 'true'
      for (const child of view.querySelectorAll('[aria-pressed]'))
        child.setAttribute('aria-pressed', 'false')
      inspectButton.setAttribute('aria-pressed', String(next))
      scene?.perspective(next ? (location.hash === '#/keycaps' ? 'keycap' : 'switch') : 'reset')
    }
    const route = () => {
      const caps = location.hash === '#/keycaps'
      const sw = location.hash === '#/switch'
      if (inspectButton.getAttribute('aria-pressed') === 'true') inspectButton.click()
      inspectButton.hidden = !(caps && modeled) && !sw
      inspectButton.title = caps ? 'Inspect keycap' : 'Inspect switch'
      inspectButton.setAttribute('aria-label', inspectButton.title)
      if (sw) inspectButton.click()
    }
    window.addEventListener('hashchange', route)
    route()
    for (const [name, icon, action] of [
      ['Zoom out', Minus, () => scene?.zoom(-0.1)],
      ['Zoom in', Plus, () => scene?.zoom(0.1)],
      ['Top view', Scan, () => scene?.perspective('top')],
      ['Low view', Box, () => scene?.perspective('low')],
      ['Underside', PanelBottom, () => scene?.perspective('bottom')],
      ['Exploded view', Layers, () => scene?.perspective('explode')],
      ['Reset view', RotateCcw, () => scene?.perspective('reset')],
    ] as const) {
      const button = document.createElement('button')
      button.title = name
      button.setAttribute('aria-label', name)
      button.append(createElement(icon))
      button.onclick = () => {
        action()
        if (!name.startsWith('Zoom')) {
          for (const child of view.querySelectorAll('[aria-pressed]'))
            child.setAttribute('aria-pressed', 'false')
          if (name !== 'Reset view') button.setAttribute('aria-pressed', 'true')
        }
      }
      view.append(button)
    }
    if (location.hash === '#/internals') scene.perspective('explode')
  } catch {
    fallback()
  }
}
const tell = studio(
  build,
  state.saved,
  (next) => {
    const previous = build
    if (next.layout !== previous.layout || next.kit !== previous.kit) clearInput()
    build = next
    if (recording(next) !== recording(previous)) void player.select(next)
    else player.volume(next.volume)
    if (
      (Object.keys({ ...enums, ...colors }) as (keyof Build)[]).some(
        (key) => key !== 'background' && key !== 'backdrop' && next[key] !== previous[key],
      )
    )
      redraw()
  },
  clearInput,
  (code, down) => {
    if (down) press('demo' + code, code)
    else release('demo' + code)
  },
)
if (state.error) tell(state.error)
void start()
