import type { Key } from './model.ts'

// ANSI base sheet. Accent keys use a separate ink and the right Shift is a graphic.
const ivory = '#f5ebd7',
  rose = '#af5273',
  sky = '#627e9d',
  coral = '#ee8166',
  peach = '#eda162',
  aqua = '#67b6b9'
const colors: Record<string, string> = {
  Escape: '#abb179',
  Backquote: coral,
  F5: coral,
  F6: peach,
  F7: aqua,
  F8: rose,
  Backspace: peach,
  Tab: peach,
  CapsLock: aqua,
  Backslash: aqua,
  ShiftLeft: rose,
  Enter: rose,
  ControlLeft: sky,
  MetaLeft: sky,
  AltLeft: sky,
  AltRight: rose,
  MetaRight: rose,
  ContextMenu: rose,
  ControlRight: rose,
  NumLock: rose,
  Delete: coral,
  End: peach,
  PageDown: aqua,
}
const names: Record<string, string> = {
  PrintScreen: 'PS',
  ScrollLock: 'SL',
  Pause: 'PB',
  Escape: 'ESC',
  NumLock: 'NUM',
  ControlLeft: 'CTRL',
  ControlRight: 'CTRL',
  MetaLeft: 'WIN',
  MetaRight: 'WIN',
  ContextMenu: 'FN',
  PageDown: 'PGDN',
  PageUp: 'PGUP',
  Insert: 'INS',
  Delete: 'DEL',
  NumpadEnter: '=',
  NumpadMultiply: '*',
  CapsLock: 'CAPS LOCK',
  ShiftRight: '',
  NumpadSubtract: '−',
}
const years: Record<string, string> = {
  ShiftLeft: '1997',
  ControlLeft: '1998',
  MetaLeft: '1999',
  AltLeft: '2000',
  AltRight: '2001',
  MetaRight: '2002',
  ContextMenu: '2003',
  ControlRight: '2004',
}
const bars = [coral, peach, aqua, rose]
export function timeline(key: Key) {
  const color = colors[key.code] ?? ivory
  const label = names[key.code] ?? key.label.toUpperCase()
  return { color, ink: color === ivory ? '#53443f' : '#fff8e9', label }
}
export function drawTimeline(
  g: CanvasRenderingContext2D,
  key: Key,
  label: string,
  w: number,
  h: number,
  shift: string | undefined,
) {
  const code = key.code,
    ink = String(g.fillStyle)
  function text(s: string, x: number, y: number, size: number, align: CanvasTextAlign = 'left') {
    g.font = '700 ' + size + 'px "Space Grotesk Variable",Arial,sans-serif'
    g.textAlign = align
    g.fillText(s, x, y, w - 92)
  }
  if (code.startsWith('Space')) return
  if (code === 'ShiftRight') {
    bars.forEach((color, i) => {
      g.fillStyle = color
      g.fillRect(54, 65 + i * 15, (w - 108) * (0.37 + 0.21 * i), 15)
    })
    return
  }
  if (code.startsWith('Arrow')) {
    g.save()
    g.translate(w / 2, h / 2)
    g.rotate((({ ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[code] ?? 0) * Math.PI) / 2)
    g.fillRect(-6, -31, 9, 62)
    g.fillRect(6, -31, 5, 23)
    g.restore()
    return
  }
  if (code === 'Backspace') {
    text(label, w - 48, 74, 32, 'right')
    g.strokeStyle = ink
    g.lineWidth = 3
    g.strokeRect(57, 106, w - 110, 15)
    for (let i = 0; i < 8; i++) g.fillRect(60 + i * 16, 106, 5, 15)
    return
  }
  if (Object.hasOwn(years, code) || ['Enter', 'Tab', 'CapsLock'].includes(code)) {
    g.save()
    g.globalAlpha = 0.62
    g.strokeStyle = ink
    g.lineWidth = 2
    g.beginPath()
    g.arc(63, 64, 11, 0, Math.PI * 2)
    g.stroke()
    g.fillRect(62, 75, 2, 70)
    g.fillRect(74, 63, Math.min(w - 125, 73), 2)
    if (years[code]) text(years[code], 78, 54, 14)
    g.restore()
    if (code === 'CapsLock') {
      text('CAPS', w - 48, 79, 34, 'right')
      text('LOCK', w - 48, 113, 34, 'right')
    } else text(label, w - 46, ['Enter', 'Tab', 'ShiftLeft'].includes(code) ? 91 : 116, 34, 'right')
    return
  }
  if (shift && !code.startsWith('Numpad')) {
    text(shift, 48, 67, 43)
    text(label, w - 47, 118, 43, 'right')
    return
  }
  text(label, 47, 71, label.length === 1 ? 49 : label.length > 3 ? 30 : 38)
  const marker = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].indexOf(code)
  if (marker >= 0) {
    g.fillStyle = [aqua, peach, rose, sky][marker]
    g.fillRect(w - 73, 108, 14, 18)
  }
  const fn = Number(code.slice(1))
  if (code.startsWith('F') && (fn <= 4 || fn >= 9)) {
    g.fillStyle = bars[(fn < 5 ? fn - 1 : 12 - fn) % 4]
    g.fillRect(51, 111, w - 104, 3)
    g.fillRect(51, 111, 12, 14)
  }
  const n = ['Numpad8', 'Numpad4', 'Numpad6', 'Numpad2'].indexOf(code)
  if (n >= 0) {
    g.fillStyle = [sky, rose, aqua, peach][n]
    g.fillRect(w - 79, 111, n === 1 || n === 2 ? 28 : 10, n === 1 || n === 2 ? 10 : 26)
  }
}
