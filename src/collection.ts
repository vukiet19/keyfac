import type { Build, Key, palette } from './model.ts'

// Sample the printed sheet by key center. The pad on the right is a separate field.
const spectrum: Record<string, string[]> = {
  pinkbow: ['#8b83a4', '#bea3bd', '#edc6ac', '#eda699', '#a1b5c7', '#98c7aa'],
  enchant: ['#e6b0ca', '#abb1d0', '#83abce', '#6593ba'],
  bluefade: ['#7cc4ce', '#699fb3', '#518799', '#426478', '#363f55', '#2b3342'],
  neon: ['#cd4a40', '#e19c45', '#88a74e', '#4caa90', '#508ba5', '#544571', '#b53958'],
}
function mix(a: string, b: string, t: number) {
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
function band(colors: string[], t: number) {
  const n = Math.min(1, Math.max(0, t)) * (colors.length - 1),
    i = Math.floor(n)
  return mix(colors[i], colors[i + 1] ?? colors[i], n - i)
}
export function collectionPrint(
  b: Build,
  k: Key,
  p: ReturnType<typeof palette>,
  alpha: boolean,
  color: string,
  ink: string,
) {
  const { theme } = b,
    { code } = k
  const x = k.x + k.w / 2,
    pad = code.startsWith('Numpad')
  const row = Math.max(
    0,
    Math.min(5, Math.round(k.y) + (['function', 'full', 'tenkeyless'].includes(b.layout) ? 0 : 1)),
  )
  const escape = code === 'Escape',
    enter = code === 'Enter' || code === 'NumpadEnter',
    space = code.startsWith('Space')
  if (Object.hasOwn(spectrum, theme)) {
    const t =
      theme === 'bluefade'
        ? row / 5
        : theme === 'enchant'
          ? (x - row * 0.64) / 11
          : theme === 'neon'
            ? x / 22
            : pad
              ? 0.8 + (x - 19) / 16
              : (x + row * 1.4) / 28
    color = band(spectrum[theme], t)
    if (theme === 'neon') color = mix(color, '#282c3a', row * 0.146)
    ink = '#ffffff'
  } else if (theme === 'jellyfish') {
    color = /^(Key|Digit|Numpad\d|F[5-8]$)/.test(code)
      ? band(['#11648b', '#18aad0', '#147196'], pad ? 0.46 : x / 13)
      : p.mod
  } else if (theme === 'fox') {
    color = alpha || escape || enter ? p.alpha : p.mod
  } else if (theme === 'psittacus') {
    color = space || enter || /^F[5-8]$/.test(code) ? p.accent : alpha ? p.alpha : p.mod
  } else if (theme === 'bowmda' && (escape || code.startsWith('Arrow'))) {
    color = p.accent
    ink = '#fafafa'
  } else if (theme === 'canvas') {
    if (escape || enter || code === 'ShiftRight') color = p.accent
    if (code === 'AltLeft' || code === 'ShiftLeft' || code === 'ControlRight') color = '#e7ac48'
    if (code === 'ControlLeft' || code === 'Backspace') color = '#3177ad'
    ink = color === p.mod || color === p.alpha ? '#22212c' : '#ffffff'
  } else if (theme === 'tangerine') {
    color =
      alpha && !space
        ? p.alpha
        : escape || enter || space || k.w > 1.5 || /^F/.test(code)
          ? p.accent
          : p.mod
    ink = color === p.alpha ? p.alphaInk : p.modInk
  } else if (theme === 'festive') {
    color = alpha && !space ? p.alpha : escape || enter ? p.accent : p.mod
    ink = color === p.alpha ? p.alphaInk : p.modInk
  } else if (theme === 'siamese') {
    color = alpha && !space ? p.alpha : p.mod
    ink = color === p.alpha ? p.alphaInk : p.modInk
  } else if (theme === 'melon') {
    color = enter || code === 'ShiftLeft' || escape ? p.accent : alpha ? p.alpha : p.mod
  }
  return { color, ink }
}
const cyrillic: Record<string, string> = Object.fromEntries(
  [...'QWERTYUIOPASDFGHJKLZXCVBNM'].map((key, i) => ['Key' + key, [...'ЙЦУКЕНГШЩЗФЫВАПРОЛДЯЧСМИТЬ'][i]]),
)
Object.assign(cyrillic, {
  BracketLeft: 'Х',
  BracketRight: 'Ъ',
  Semicolon: 'Ж',
  Quote: 'Э',
  Comma: 'Б',
  Period: 'Ю',
  Backquote: 'Ё',
})
export function drawCollection(
  g: CanvasRenderingContext2D,
  k: Key,
  theme: string,
  label: string,
  ink: string,
  w: number,
  h: number,
) {
  const { code } = k,
    main = /^(Key|Digit|Numpad\d)/.test(code),
    space = code.startsWith('Space')
  const cx = w / 2,
    cy = h / 2
  function ellipse(x: number, y: number, a: number, b: number, color: string) {
    g.fillStyle = color
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
    g.fill()
  }
  function text(s: string, x: number, y: number, size: number, c = ink) {
    g.fillStyle = c
    g.textAlign = 'center'
    g.font = '700 ' + size + 'px "Space Grotesk Variable", Arial, sans-serif'
    g.fillText(s, x, y, w - 68)
  }
  if (theme.endsWith('cyr') && cyrillic[code]) {
    text(label, 71, 75, 45)
    text(cyrillic[code], 120, 117, 39)
    return true
  }
  if (theme === 'canvas') {
    g.strokeStyle = '#22212a'
    for (const [dx, dy, r] of [
      [21, 23, 6],
      [25, 20, 2],
    ]) {
      g.lineWidth = r
      g.beginPath()
      g.moveTo(dx, dy)
      g.lineTo(w - dx, dy + 6)
      g.lineTo(w - dx - 5, h - dy)
      g.lineTo(dx + 4, h - dy - 3)
      g.closePath()
      g.stroke()
    }
    if (space)
      for (let i = 0; i < 4; i++) {
        g.fillStyle = ['#f04938', '#efaa45', '#5595c4', '#272431'][i]
        g.fillRect(w - 192 + i * 29, 115, 22, 7)
      }
    return false
  }
  if (theme === 'commodore' && main) {
    const colors = ['#bd4730', '#e8bc50', '#6494bd', '#86a76f', '#252632']
    for (let i = 0; i < 5; i++) {
      g.fillStyle = colors[(Math.floor(k.x) + i) % 5]
      g.fillRect(cx - 41 + i * 16, 126, 16, 9)
    }
    text(label, cx, 79, 46)
    return true
  }
  if (!['siamese', 'tangerine', 'melon', 'festive', 'buns'].includes(theme)) return false
  const mark = space ? '' : label.toUpperCase()
  if (theme === 'siamese') {
    for (const sign of [-1, 1]) ellipse(cx + sign * 47, 47, 15, 13, main ? '#a27e67' : '#f1d7d1')
    if (main || space) {
      ellipse(cx, 88, 45, 35, '#986e56')
      for (const sign of [-1, 1]) {
        ellipse(cx + sign * 18, 83, 9, 11, '#9cd6e2')
        ellipse(cx + sign * 18, 83, 4, 6, '#303442')
      }
      ellipse(cx, 98, 6, 4, '#432f27')
      text(mark, cx, 137, 27, '#5a423a')
      return true
    }
  } else if (theme === 'melon') {
    if (main) {
      ellipse(cx, cy, 72, 72, '#f8edc2')
      ellipse(cx, cy, 65, 65, '#ee6b63')
      for (let i = 0; i < 5; i++)
        ellipse(cx + 49 * Math.cos(i * 1.25), cy + 49 * Math.sin(i * 1.25), 2, 4, '#5e3541')
    } else if (space || code.startsWith('F')) {
      for (let i = 0; i < w; i += 49) {
        g.fillStyle = '#d1e8a4'
        g.fillRect(i, 0, 21, h)
      }
      if (!space) {
        text(mark, cx, cy, 34, '#ba413d')
        return true
      }
    }
  } else if (theme === 'buns') {
    ellipse(cx, cy, 58, 49, '#d8a679')
    ellipse(cx, cy, 55, 46, '#fff9f2')
    for (const sign of [-1, 1]) ellipse(cx + sign * 19, cy - 16, 4, 5, '#ac7147')
    text(mark, cx, cy + 13, main ? 32 : 23)
    return true
  } else if (theme === 'festive') {
    if (main) {
      g.fillStyle = '#c83433'
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(w, 0)
      g.lineTo(w, h * 0.21)
      g.lineTo(0, h * 0.52)
      g.fill()
      ellipse(42, 77, 13, 13, '#fff')
      text(mark, cx, cy + 12, 44, '#297b6e')
      return true
    }
    for (const sign of [-1, 1]) ellipse(cx + sign * 19, 50, 14, 7, '#9db95b')
    ellipse(cx, 52, 8, 8, '#e54b44')
  } else if (theme === 'tangerine') {
    ellipse(cx, 54, 16, 14, '#f89229')
    ellipse(cx + 10, 39, 10, 5, '#74863b')
    if (space) text('大 吉', cx, cy, 52)
  }
  text(mark, cx, cy + 9, main ? 44 : 31)
  return true
}
