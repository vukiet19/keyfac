import { palette, type Build, type Key } from './model.ts'
import { retail } from './products.ts'

// Explicit diagonal boundaries. Columns are physical keys rather than equal-width stripes.
const bands = [
  ['Escape F1 F2 F3', 'F4', 'F5 F6'],
  ['Backquote Digit1 Digit2 Digit3', 'Digit4', 'Digit5 Digit6'],
  ['Tab KeyQ KeyW', 'KeyE', 'KeyR KeyT'],
  ['CapsLock KeyA', 'KeyS', 'KeyD KeyF'],
  ['ShiftLeft', 'KeyZ', 'KeyX KeyC'],
  ['ControlLeft', 'MetaLeft', 'AltLeft'],
]
const gradient = new Map<string, number>(),
  rainbow = new Map<string, number>()
for (const row of bands)
  row.forEach((keys, level) =>
    keys.split(' ').forEach((code, index) => {
      gradient.set(code, level)
      rainbow.set(code, level === 2 ? 2 + index : level)
    }),
  )
const legends: Record<string, string> = {
  MetaLeft: 'Code',
  MetaRight: 'Code',
  CapsLock: 'Caps Lock',
  PageDown: 'PgDn',
  PageUp: 'PgUp',
  PrintScreen: 'PrtSc',
  ScrollLock: 'Scroll',
  ControlRight: 'Fn',
  ContextMenu: 'Menu',
  NumLock: 'Num',
  NumpadEnter: 'Enter',
}
const icons: Record<string, string> = {
  Tab: '↹',
  ShiftLeft: '⇧',
  ShiftRight: '⇧',
  Backspace: '←',
  CapsLock: '⇪',
  Enter: '↵',
  MetaLeft: '⊞',
  MetaRight: '⊞',
}
export function printing(b: Build, k: Key, p = palette(b)) {
  const { code } = k
  const original = b.capMode === 'fixed' && Object.hasOwn(retail, b.theme)
  let label = k.label
  let color = p[k.kind],
    ink = p[`${k.kind}Ink`]
  if (original) {
    const alpha =
      /^(Key|Digit|Numpad\d|Space|Backquote|Minus|Equal|Bracket|Backslash|Semicolon|Quote|Comma|Period|Slash|F(?:[1-49]|1[012])$)/.test(
        code,
      )
    color = alpha ? p.alpha : p.mod
    ink = alpha ? p.alphaInk : p.modInk
    label = legends[code] ?? label.slice(0, 1).toUpperCase() + label.slice(1)
    if (code === 'ControlRight' && k.w === 1.25 && b.layout !== 'function') label = 'Ctrl'
    if (b.theme === 'nine') label = icons[code] ?? label
    if (b.theme === 'olivia' && (code === 'Escape' || code.startsWith('Space'))) {
      color = p.accent
      ink = p.alphaInk
    }
    if (b.theme === 'botanical' && code === 'Enter') {
      color = p.accent
      ink = p.alphaInk
      label = ''
    }
    if (b.theme === 'yeeti') {
      const n =
        gradient.get(code) ??
        (code.startsWith('Numpad') ? Math.max(0, Math.min(3, Math.floor(21.5 - k.x))) : 3)
      color = ['#f4f7f7', '#b8e7f0', '#62c3e1', '#2985bd'][n]
      ink = n < 2 ? '#206a9c' : '#f6fbff'
    }
    if (b.theme === 'retro') {
      const n = rainbow.get(code) ?? 4
      color = ['#77bec0', '#ca5033', '#ee8837', '#f4ca54', '#55392d'][n]
      ink = n === 4 ? '#87ccca' : '#583a2d'
      if (code === 'CapsLock') label = 'Control'
    }
    if (b.theme === 'retro' || b.theme === 'dolch') label = label.toUpperCase()
  }
  return {
    ink,
    color,
    label: b.legends === 'blank' ? '' : label,
    leaf: original && b.theme === 'botanical' && code === 'Enter',
  }
}
