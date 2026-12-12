export const switches = {
  black: ['MX Black', 'Heavy linear', '#373639'],
  red: ['MX Red', 'Light linear', '#e74332'],
  brown: ['MX Brown', 'Soft tactile', '#885034'],
  blue: ['MX Blue', 'Clicky', '#3576c0'],
  topre: ['Topre Purple', 'Electrocapacitive', '#9377bf'],
  oreo: ['EG Oreo', 'Creamy tactile', '#cdcbc1'],
}
export const cases = {
  aluminum: ['Aluminum', '#52555a', 'Crisp and bright'],
  wood: ['Walnut', '#a56538', 'Warm and round'],
  plastic: ['Polymer', '#e3ddce', 'Light and hollow'],
  acrylic: ['Acrylic', '#b5d4dc', 'Clear and bright'],
}
export const themes = {
  rally: ['Rally', '#f7f3e9', '#414650', '#ff5729', '#242932', '#fffdf5'],
  matcha: ['Matcha', '#f4edda', '#72836b', '#e6a44b', '#384938', '#fffdf5'],
  tide: ['Deep sea', '#313f52', '#182431', '#64d2c5', '#e6f5f5', '#f4fbff'],
  rose: ['Sorbet', '#fff2e3', '#e7a0a6', '#a75262', '#57384e', '#512d47'],
  frost: ['Glacier', '#f2f6fa', '#b3c9df', '#4772bb', '#24354c', '#263b54'],
  dusk: ['After dark', '#33333a', '#24242b', '#ecc74e', '#f8f3e2', '#fdf6e0'],
}
export const layouts = {
  compact: '60%',
  arrow: '65%',
  function: '75%',
  tenkeyless: 'TKL',
  full: 'Full size',
}
export const materials = { pbt: 'PBT', abs: 'ABS' }
export const foams = { none: 'None', plate: 'Plate', full: 'Full' }
export const limits = {
  pitch: [-2, 2],
  brightness: [-6, 6],
  depth: [-6, 6],
  gain: [-6, 6],
  lube: [0, 3],
  volume: [0, 100],
}
export const enums = {
  switch: switches,
  case: cases,
  theme: themes,
  layout: layouts,
  material: materials,
  foam: foams,
}
export type Build = { [K in keyof typeof enums]: keyof (typeof enums)[K] } & Record<
  keyof typeof limits,
  number
>
export const defaults: Build = {
  switch: 'black',
  case: 'aluminum',
  theme: 'rally',
  layout: 'arrow',
  material: 'pbt',
  foam: 'plate',
  lube: 1,
  pitch: 0,
  brightness: 0,
  depth: 0,
  gain: 0,
  volume: 65,
}
export function parseBuild(value: unknown): Build {
  if (!value || typeof value !== 'object') throw Error('Missing settings')
  const fields = value as Record<string, unknown>
  const build = { ...defaults }
  for (const [key, options] of Object.entries(enums)) {
    const field = fields[key]
    if (typeof field !== 'string' || !Object.hasOwn(options, field)) throw Error('Invalid ' + key)
    Object.assign(build, { [key]: field })
  }
  for (const [key, [min, max]] of Object.entries(limits)) {
    const field = fields[key]
    if (
      typeof field !== 'number' ||
      !Number.isFinite(field) ||
      field < min ||
      field > max ||
      (['volume', 'lube'].includes(key) && !Number.isInteger(field))
    )
      throw Error('Invalid ' + key)
    Object.assign(build, { [key]: field })
  }
  return build
}
export function recording(b: Build) {
  if (b.switch === 'topre' || b.switch === 'oreo') return b.switch
  return b.switch + '-' + (b.switch === 'red' ? 'abs' : b.material)
}
export type Key = {
  code: string
  x: number
  y: number
  w: number
  h: number
  label: string
  kind: 'alpha' | 'mod' | 'accent'
}
const names: Record<string, string> = {
  Escape: 'esc',
  Backspace: 'backspace',
  CapsLock: 'caps lock',
  ShiftLeft: 'shift',
  ShiftRight: 'shift',
  ControlLeft: 'ctrl',
  ControlRight: 'ctrl',
  AltLeft: 'alt',
  AltRight: 'alt',
  MetaLeft: 'super',
  MetaRight: 'super',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Enter: 'enter',
  Space: '',
  PageUp: 'pg up',
  PageDown: 'pg dn',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  PrintScreen: 'prt sc',
  ScrollLock: 'scr lk',
  ContextMenu: 'menu',
  NumLock: 'num',
  NumpadAdd: '+',
  NumpadSubtract: '−',
  NumpadMultiply: '×',
  NumpadDivide: '/',
  NumpadDecimal: '.',
  NumpadEnter: 'enter',
}
export function makeBoard(id: Build['layout']) {
  const keys: Key[] = []
  const wide = id === 'tenkeyless' || id === 'full'
  const arrows = id === 'arrow' || id === 'function'
  const start = wide || id === 'function' ? 1.3 : 0
  function row(x: number, y: number, text: string) {
    for (const part of text.split(' ')) {
      const [code, width, height] = part.split(':')
      const w = Number(width || 1)
      const label =
        names[code] ??
        (/^(Key|Digit|Numpad|F\d)/.test(code)
          ? code.replace(/^(Key|Digit|Numpad)/, '')
          : code.toLowerCase())
      const accent = code === 'Escape' || code === 'Enter' || code === 'ArrowUp'
      const alpha = (label.length <= 1 && !code.startsWith('Arrow')) || /^F[5-8]$/.test(code)
      keys.push({
        code,
        x,
        y,
        w,
        h: Number(height || 1),
        label,
        kind: accent ? 'accent' : alpha ? 'alpha' : 'mod',
      })
      x += w
    }
  }
  const letters = (line: string) => [...line].map((c) => 'Key' + c).join(' ')
  row(
    0,
    start,
    (start ? 'Backquote' : 'Escape') +
      ' Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace:2',
  )
  row(0, start + 1, 'Tab:1.5 ' + letters('QWERTYUIOP') + ' BracketLeft BracketRight Backslash:1.5')
  row(0, start + 2, 'CapsLock:1.75 ' + letters('ASDFGHJKL') + ' Semicolon Quote Enter:2.25')
  row(
    0,
    start + 3,
    'ShiftLeft:2.25 ' +
      letters('ZXCVBNM') +
      ' Comma Period Slash ShiftRight:' +
      (arrows ? '1.75 ArrowUp' : '2.75'),
  )
  row(
    0,
    start + 4,
    'ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:6.25 ' +
      (arrows
        ? 'AltRight ControlRight'
        : 'AltRight:1.25 MetaRight:1.25 ContextMenu:1.25 ControlRight:1.25'),
  )
  if (arrows) {
    row(13, start + 4, 'ArrowLeft ArrowDown ArrowRight')
    ;['Delete', 'PageUp', 'PageDown', 'End'].forEach((code, i) => row(15, start + i, code))
  }
  if (id === 'function')
    row(0, 0, 'Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 PrintScreen Home Insert')
  if (wide) {
    row(0, 0, 'Escape')
    row(2, 0, 'F1 F2 F3 F4')
    row(6.5, 0, 'F5 F6 F7 F8')
    row(11, 0, 'F9 F10 F11 F12')
    row(15.35, 0, 'PrintScreen ScrollLock Pause')
    row(15.35, start, 'Insert Home PageUp')
    row(15.35, start + 1, 'Delete End PageDown')
    row(16.35, start + 3, 'ArrowUp')
    row(15.35, start + 4, 'ArrowLeft ArrowDown ArrowRight')
  }
  if (id === 'full') {
    row(18.7, start, 'NumLock NumpadDivide NumpadMultiply NumpadSubtract')
    row(18.7, start + 1, 'Numpad7 Numpad8 Numpad9 NumpadAdd:1:2')
    row(18.7, start + 2, 'Numpad4 Numpad5 Numpad6')
    row(18.7, start + 3, 'Numpad1 Numpad2 Numpad3 NumpadEnter:1:2')
    row(18.7, start + 4, 'Numpad0:2 NumpadDecimal')
  }
  return { keys, width: Math.max(...keys.map((k) => k.x + k.w)), height: start + 5 }
}
