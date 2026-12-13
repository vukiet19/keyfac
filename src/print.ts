import { collectionPrint } from './collection.ts'
import { timeline } from './timeline.ts'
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
// Yeeti Base, full-size sheet. The numeric cluster has its own reversed staircase.
const yeetiPad: Record<string, number> = {
  NumpadSubtract: 2,
  Numpad9: 2,
  Numpad5: 2,
  Numpad6: 2,
  Numpad1: 2,
  Numpad2: 2,
  NumpadAdd: 1,
  Numpad3: 1,
  Numpad0: 1,
  NumpadDecimal: 0,
  NumpadEnter: 0,
}
const yeetiLabel: Record<string, string> = {
  ControlLeft: 'Control',
  ContextMenu: 'Fn',
  PrintScreen: 'Print',
  ScrollLock: 'Lock',
  PageUp: 'Pg Up',
  PageDown: 'Pg Dn',
  NumpadMultiply: '*',
}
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
    ;({ color, ink } = collectionPrint(b, k, p, alpha, color, ink))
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
      const n = gradient.get(code) ?? yeetiPad[code] ?? 3
      color = ['#f7f6f4', '#b6dfe0', '#74b3c8', '#638eb6'][n]
      ink = n < 2 ? '#4a789e' : '#fbfcff'
      label = yeetiLabel[code] ?? label
      if (code === 'ControlRight' && k.w >= 1.25) label = 'Control'
    }
    if (b.theme === 'retro') {
      const n = rainbow.get(code) ?? 4
      color = ['#77bec0', '#ca5033', '#ee8837', '#f4ca54', '#55392d'][n]
      ink = n === 4 ? '#87ccca' : '#583a2d'
      if (code === 'CapsLock') label = 'Control'
    }
    if (b.theme === 'timeline') ({ label, color, ink } = timeline(k))
    if (b.theme === 'retro' || b.theme === 'dolch') label = label.toUpperCase()
  }
  return {
    theme: original ? b.theme : '',
    timeline: original && b.theme === 'timeline',
    yeeti: original && b.theme === 'yeeti',
    ink,
    color,
    label: b.legends === 'blank' ? '' : label,
    leaf: original && b.theme === 'botanical' && code === 'Enter',
  }
}
