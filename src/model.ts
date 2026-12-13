import { finishNames, selectedFinish } from './finishes.ts'
import {
  profiles,
  rims,
  kits,
  kitNames,
  retail,
  extraSwitches,
  extraVoices,
  setInfo,
} from './products.ts'
export const switches = {
  ...extraSwitches,
  black: ['MX Black', 'Heavy linear', '#373639'],
  red: ['MX Red', 'Light linear', '#e74332'],
  brown: ['MX Brown', 'Soft tactile', '#885034'],
  blue: ['MX Blue', 'Clicky', '#3576c0'],
  topre: ['Topre Purple', 'Electrocapacitive', '#9377bf'],
  oreo: ['EG Oreo', 'Creamy tactile', '#cdcbc1'],
  yellow: ['Milky Yellow', 'Gateron · Linear', '#edbc30'],
  oil: ['Oil King', 'Gateron · Linear', '#19191e'],
  panda: ['Holy Panda X', 'Drop · Tactile', '#eeb842'],
  white: ['BOX White', 'Kailh · Clicky', '#faf8f1'],
  jade: ['BOX Jade', 'Kailh · Clicky', '#39b994'],
  navy: ['BOX Navy', 'Kailh · Clicky', '#345187'],
  lekker: ['Lekker L60', 'Wooting · Magnetic', '#6accc8'],
}
export const cases = {
  aluminum: ['Aluminum', '#52555a', 'Crisp and bright'],
  wood: ['Walnut', '#a56538', 'Warm and round'],
  plastic: ['Polymer', '#e3ddce', 'Light and hollow'],
  acrylic: ['Acrylic', '#b5d4dc', 'Clear and bright'],
}
export const themes = {
  ...retail,
  rally: ['Rally', '#f7f3e9', '#414650', '#ff5729', '#242932', '#fffdf5'],
  matcha: ['Matcha', '#f4edda', '#72836b', '#e6a44b', '#384938', '#fffdf5'],
  tide: ['Deep sea', '#313f52', '#182431', '#64d2c5', '#e6f5f5', '#f4fbff'],
  rose: ['Sorbet', '#fff2e3', '#e7a0a6', '#a75262', '#57384e', '#512d47'],
  frost: ['Glacier', '#f2f6fa', '#b3c9df', '#4772bb', '#24354c', '#263b54'],
  dusk: ['After dark', '#33333a', '#24242b', '#ecc74e', '#f8f3e2', '#fdf6e0'],
}
export const layouts = {
  mini: '40%',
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
export const parts = {
  profile: profiles,
  edition: { original: 'Original', ...profiles },
  capMode: { fixed: 'Collection', custom: 'Custom' },
  kit: kitNames,
  finish: finishNames,
  rim: rims,
  pcbGauge: { thin: '1.2 mm', standard: '1.6 mm', thick: '2.0 mm' },
  pcbFinish: {
    auto: 'By sensor',
    black: 'Graphite',
    red: 'Scarlet',
    white: 'Ivory',
    purple: 'Violet',
    blue: 'Ocean',
  },
  film: { none: 'None', pe: 'PE', poron: 'Poron', ixpe: 'IXPE' },
  lining: { none: 'None', felt: 'Felt', silicone: 'Silicone', sorbo: 'Sorbothane', cork: 'Cork' },
  tape: { none: 'None', single: 'One layer', double: 'Two layers', triple: 'Three layers' },
  spring: { light: 'Light', medium: 'Medium', heavy: 'Heavy', dual: 'Two-stage' },
  wire: { steel: 'Steel', gold: 'Gold', black: 'Black' },

  legends: { classic: 'Classic', center: 'Center', blank: 'Blank' },
  plate: {
    alu: 'Aluminum',
    fr4: 'FR4',
    pc: 'Polycarbonate',
    brass: 'Brass',
    carbon: 'Carbon',
    pom: 'POM',
    copper: 'Copper',
    steel: 'Steel',
    pp: 'Polypropylene',
  },
  mount: {
    ring: 'O-ring',
    gasket: 'Gasket',
    tray: 'Tray',
    top: 'Top',
    leaf: 'Leaf spring',
    sandwich: 'Sandwich',
  },
  stabilizer: {
    stock: 'Stock',
    tuned: 'Lubed',
    durock: 'Durock V2',
    tx: 'TX AP',
    cherry: 'Cherry clip-in',
    owl: 'Owlstab',
  },
  background: { studio: 'Studio', desk: 'Oak desk', alpine: 'Alpine', solid: 'Solid color' },
  lighting: { off: 'Off', glow: 'Underglow' },
}
export const colors = {
  alpha: '',
  mod: '',
  accent: '',
  shell: '',
  weight: '#c89a5f',
  inlay: '#ff5626',
  stripe: '#fdf3df',
  light: '#58deff',
  backdrop: '#bfd3cd',
}
export const enums = {
  ...parts,
  switch: switches,
  case: cases,
  theme: themes,
  layout: layouts,
  material: materials,
  foam: foams,
}
export type Build = typeof colors & { [K in keyof typeof enums]: keyof (typeof enums)[K] } & Record<
    keyof typeof limits,
    number
  >
export const defaults: Build = {
  ...colors,
  kit: 'custom',
  finish: 'default',
  rim: 'classic',
  capMode: 'fixed',
  edition: 'original',
  pcbGauge: 'standard',
  pcbFinish: 'auto',
  film: 'none',
  lining: 'none',
  tape: 'none',
  spring: 'medium',
  wire: 'steel',
  profile: 'cherry',
  legends: 'classic',
  plate: 'alu',
  mount: 'ring',
  stabilizer: 'stock',
  background: 'desk',
  lighting: 'off',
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
  for (const [key, fallback] of Object.entries(colors)) {
    if (!Object.hasOwn(fields, key)) continue
    const color = fields[key]
    if (
      typeof color !== 'string' ||
      (!(color === '' && fallback === '') && !/^#[0-9a-f]{6}$/i.test(color))
    )
      throw Error('Invalid ' + key)
    Object.assign(build, { [key]: color })
  }
  for (const [key, options] of Object.entries(enums)) {
    if (Object.hasOwn(parts, key) && !Object.hasOwn(fields, key)) continue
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
  if (
    !Object.hasOwn(fields, 'capMode') &&
    (build.alpha ||
      build.mod ||
      build.accent ||
      build.profile !== 'cherry' ||
      build.legends !== 'classic' ||
      build.material !== 'pbt')
  )
    build.capMode = 'custom'
  return enforce(build)
}
// Reference assemblies. All dimensions except published drawings use key pitch estimates.
export const chassis: Record<
  Exclude<Build['kit'], 'custom'>,
  [number, number, number, Build['plate'], Build['mount'], number]
> = {
  // width, depth, rear port center from case center (U), plate, mounting, typing angle
  rainy: [317.5 / 19.05, 139.7 / 19.05, 0, 'pp', 'gasket', 7],
  neo60core: [292.9 / 19.05, 108.8 / 19.05, 0, 'alu', 'ring', 8],
  neo75cu: [318.3 / 19.05, 138.8 / 19.05, 0, 'alu', 'gasket', 7],
  impact: [363 / 19.05, 140 / 19.05, 0, 'pc', 'gasket', 6],
  aurora: [364 / 19.05, 139 / 19.05, 0, 'pc', 'gasket', 6],
  m1v5: [335 / 19.05, 146 / 19.05, 0, 'pc', 'gasket', 5],
  wd75: [330 / 19.05, 135 / 19.05, 0, 'pc', 'gasket', 6],
  al75: [314.5 / 19.05, 137.7 / 19.05, 0, 'pc', 'gasket', 6],
  sk71: [316 / 19.05, 134 / 19.05, 0, 'pc', 'gasket', 6],
  v1tray: [305 / 19.05, 108 / 19.05, -7, 'alu', 'tray', 7],
  hollow: [296 / 19.05, 107 / 19.05, -7, 'alu', 'tray', 7],
  d0110: [334 / 19.05, 136 / 19.05, -5.9, 'fr4', 'gasket', 6],
  zen65: [318 / 19.05, 113 / 19.05, 0, 'fr4', 'gasket', 6],
  wave: [319 / 19.05, 136 / 19.05, 0, 'fr4', 'gasket', 7],
  m1w: [17.45, 7.65, -5.9, 'pc', 'gasket', 5],
  zoom: [323.6 / 19.05, 145.78 / 19.05, 0, 'pc', 'gasket', 5],
  nut: [314 / 19.05, 113 / 19.05, 0, 'fr4', 'gasket', 7],
  tofu: [15.48, 5.43, -7, 'alu', 'tray', 7],
  tofu40: [237.17 / 19.05, 99.1 / 19.05, 0, 'alu', 'gasket', 9],
  neo60cu: [292.3 / 19.05, 108.8 / 19.05, 0, 'alu', 'gasket', 8],
  neo65cu: [311.35 / 19.05, 108.8 / 19.05, 0, 'alu', 'gasket', 8],
  neo80cu: [355.5 / 19.05, 134 / 19.05, 0, 'alu', 'gasket', 8],
  neo65: [310.35 / 19.05, 107.8 / 19.05, 0, 'alu', 'ring', 8],
  neo80: [359.5 / 19.05, 141.7 / 19.05, 0, 'pc', 'gasket', 6.5],
  lucky: [16.88, 7.2, 0, 'fr4', 'gasket', 6],
}
export const compatible = (sw: Build['switch']) => sw !== 'topre' && sw !== 'lekker'
export function enforce(input: Build): Build {
  const b: Build = { ...input, background: 'desk' }
  if (b.capMode === 'fixed') {
    const info = setInfo(b.theme)
    b.material = info.material
    b.profile = b.edition === 'original' ? info.profile : b.edition
    b.legends = info.brand === 'SP' || info.brand === 'Akko' ? 'center' : 'classic'
    b.alpha = b.mod = b.accent = ''
  }
  if (b.kit !== 'custom') {
    const k = kits[b.kit]
    const [, , , plate, mount] = chassis[b.kit]
    Object.assign(b, {
      layout: k.layout,
      plate,
      mount,
      stabilizer: 'stock',
      foam: b.kit === 'tofu' || b.kit.endsWith('cu') ? 'none' : 'plate',
      lighting: 'off',
      light: defaults.light,
      pcbGauge: b.kit === 'nut' || b.kit === 'rainy' ? 'thin' : 'standard',
      pcbFinish: 'auto',
      film: 'none',
      lining: 'none',
      tape: 'none',
      spring: 'medium',
      wire: 'steel',
    })
    if (!compatible(b.switch)) b.switch = 'black'
    b.case = b.kit === 'wd75' ? 'wood' : b.kit === 'd0110' ? 'plastic' : 'aluminum'
    b.rim = k.rim
    const f = selectedFinish(b.kit, b.finish)
    b.finish = f?.id ?? 'default'
    b.shell = f?.shell ?? k.shell
    b.weight = f?.weight ?? k.weight
    b.inlay = k.accent
    b.stripe = b.shell
  } else b.finish = 'default'
  return b
}
export function dimensions(b: Build) {
  const board = makeBoard(b.layout, b.kit)
  const size = b.kit === 'custom' ? null : chassis[b.kit]
  const gap = { slim: 0.44, classic: 0.68, block: 0.81, wide: 1.1, round: 0.74 }[b.rim]
  return {
    board,
    w: size?.[0] ?? board.width + gap,
    d: size?.[1] ?? board.height + gap,
    port: size?.[2] ?? -board.width / 2 + 1,
    angle: ((size?.[5] ?? 4) * Math.PI) / 180,
    gap,
    radius: { slim: 0.16, classic: 0.24, block: 0.095, wide: 0.34, round: 0.43 }[b.rim],
  }
}
export function palette(b: Build) {
  const [, alpha, mod, accent, ink, modInk] = themes[b.theme]
  const contrast = (hex: string) =>
    parseInt(hex.slice(1, 3), 16) * 0.299 +
      parseInt(hex.slice(3, 5), 16) * 0.587 +
      parseInt(hex.slice(5, 7), 16) * 0.114 >
    150
      ? '#20212a'
      : '#fffdfa'
  return {
    alpha: b.alpha || alpha,
    mod: b.mod || mod,
    accent: b.accent || accent,
    alphaInk: b.alpha ? contrast(b.alpha) : ink,
    modInk: b.mod ? contrast(b.mod) : modInk,
    accentInk: contrast(b.accent || accent),
    shell: b.shell || cases[b.case][1],
  }
}
export const voices: Partial<Record<Build['switch'], [string, number, number, number]>> = {
  ...extraVoices,
  yellow: ['red', -0.65, 1.8, -1.3],
  oil: ['black', -1.15, 2.3, -2.4],
  panda: ['brown', 0.65, 1.5, 0.85],
  white: ['blue', 1.4, -1.4, 1.6],
  jade: ['blue', 0.5, 0.4, 2.6],
  navy: ['blue', -0.84, 1.3, 1.1],
  lekker: ['red', 0.78, -1, 1.05],
}
export const pcb = (sw: Build['switch']) =>
  sw === 'topre'
    ? 'Capacitive · dedicated sliders'
    : sw === 'lekker'
      ? 'Hall effect · magnetic sensors'
      : 'MX · hot-swap sockets'
export function recording(b: Build) {
  const source = voices[b.switch]?.[0] ?? b.switch
  if (source === 'topre' || source === 'oreo') return source
  return source + '-' + (source === 'red' ? 'abs' : b.material)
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
  SpaceRight: '',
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
export function makeBoard(id: Build['layout'], kit: Build['kit'] = 'custom') {
  const keys: Key[] = []
  const wide = id === 'tenkeyless' || id === 'full'
  const arrows = id === 'arrow' || id === 'function'
  const wave = kit === 'wave',
    zoom = kit === 'zoom',
    rainy = kit === 'rainy'
  const packed = kit === 'wd75'
  const grouped = kit === 'neo75cu' || kit === 'sk71' || kit === 'm1v5' || kit === 'al75'
  const start = packed
    ? 1
    : grouped
      ? 1.25
      : wave || rainy
        ? 1.25
        : zoom || wide
          ? 1.5
          : id === 'function'
            ? 1.3
            : 0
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
  if (kit === 'tofu40') {
    row(0, 0, 'Escape KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP Backspace')
    row(0, 1, 'Tab:1.25 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Enter:1.75')
    row(0, 2, 'ShiftLeft:1.75 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period ShiftRight:1.25')
    row(
      0,
      3,
      'ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:2.25 SpaceRight:2.75 AltRight:1.25 ControlRight ContextMenu',
    )
    return { keys, width: 12, height: 4 }
  }
  if (id === 'mini') {
    row(0, 0, 'Escape KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP Backspace:1.5')
    row(0, 1, 'Tab:1.25 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Quote Enter:1.25')
    row(0, 2, 'ShiftLeft:1.5 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period ArrowUp ShiftRight')
    row(
      0,
      3,
      'ControlLeft:1.25 MetaLeft:1.25 AltLeft Space:4.75 AltRight:1.25 ArrowLeft ArrowDown ArrowRight',
    )
    return { keys, width: 12.5, height: 4 }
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
  if (kit === 'd0110') {
    row(1, start + 4, 'AltLeft ControlLeft:1.5 Space:7 ControlRight:1.5 MetaRight')
  } else
    row(
      0,
      start + 4,
      'ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:6.25 ' +
        (arrows
          ? packed || kit === 'm1v5' || kit === 'sk71'
            ? 'AltRight MetaRight ControlRight'
            : wave
              ? 'AltRight:1.5 ControlRight:1.5'
              : grouped || kit === 'zen65' || zoom || rainy || kit === 'neo65cu' || kit === 'm1w'
                ? 'AltRight:1.25 ControlRight:1.25'
                : 'AltRight ControlRight'
          : 'AltRight:1.25 MetaRight:1.25 ContextMenu:1.25 ControlRight:1.25'),
    )
  if (arrows) {
    if (wave || kit === 'm1v5') {
      const up = keys.find((k) => k.code === 'ArrowUp')!
      up.x += 0.25
      up.y += 0.25
    }
    row(
      wave || kit === 'm1v5' ? 13.25 : 13,
      start + 4 + (wave || kit === 'm1v5' ? 0.25 : 0),
      'ArrowLeft ArrowDown ArrowRight',
    )
    const nav =
      kit === 'zen65'
        ? ['Delete', 'End', 'PageUp']
        : kit === 'al75'
          ? ['Insert', 'PageUp', 'PageDown']
          : kit === 'sk71'
            ? ['Delete', 'End', 'PageDown']
            : packed || kit === 'm1v5' || kit === 'neo75cu'
              ? ['Home', 'PageUp', 'PageDown', 'End']
              : wave
                ? ['PageUp', 'PageDown']
                : zoom || rainy
                  ? ['Home', 'PageUp', 'PageDown']
                  : kit === 'nut'
                    ? ['Delete', 'PageUp', 'PageDown']
                    : ['Delete', 'PageUp', 'PageDown', 'End']
    nav.forEach((code, i) => row(wave || kit === 'm1v5' ? 15.25 : 15, start + i, code))
  }
  if (id === 'function') {
    if (packed) row(0, 0, 'Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 PrintScreen Pause Delete')
    else if (grouped) {
      row(0, 0, 'Escape')
      const gap = kit === 'al75' || kit === 'neo75cu' ? 0.5 : 0.25
      row(1 + gap, 0, 'F1 F2 F3 F4')
      row(5 + 2 * gap, 0, 'F5 F6 F7 F8')
      row(9 + 3 * gap, 0, 'F9 F10 F11 F12')
      if (kit === 'm1v5' || kit === 'al75') row(kit === 'al75' ? 15 : 14, 0, 'Delete')
    } else if (wave || rainy || zoom) {
      row(0, 0, 'Escape')
      row(1.25, 0, 'F1 F2 F3 F4')
      row(5.5, 0, 'F5 F6 F7 F8')
      row(9.75, 0, 'F9 F10 F11 F12')
      row(14, 0, zoom ? 'Delete' : 'PrintScreen')
      if (!zoom) row(wave ? 15.25 : 15, 0, 'Delete')
    } else
      row(
        0,
        0,
        'Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 PrintScreen Home' +
          (kit === 'm1w' ? '' : ' Insert'),
      )
  }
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
  return {
    keys,
    width: Math.max(...keys.map((k) => k.x + k.w)),
    height: start + 5 + (wave || kit === 'm1v5' ? 0.25 : 0),
  }
}
