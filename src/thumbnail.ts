import { enforce, makeBoard, palette, switches, type Build } from './model.ts'
import { type Item, type Section } from './catalog.ts'
import { kits } from './products.ts'

// Small, deterministic previews avoid a separate WebGL context for every entry.
export function thumbnail(section: Section, item: Item, build: Build) {
  const b = enforce({ ...build, ...item.patch })
  const c = document.createElement('canvas')
  c.className = 'thumb'
  c.setAttribute('aria-hidden', 'true')
  c.width = 384
  c.height = 172
  const g = c.getContext('2d')!
  const { alpha, accent, mod, shell } = palette(b)
  function rect(x: number, y: number, w: number, h: number, r: number, color: string) {
    g.fillStyle = color
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fill()
  }
  if (section === 'switch') {
    const stem = switches[b.switch][2]
    g.translate(193, 83)
    g.rotate(-0.23)
    g.transform(1, 0, 0.12, 0.87, 0, 0)
    rect(-58, -28, 116, 115, 18, '#21222b')
    rect(-64, -40, 128, 108, 12, '#565966')
    rect(-58, -66, 116, 113, 17, '#aaaebb')
    rect(-51, -64, 102, 102, 15, '#d8d9dc')
    rect(-39, -53, 78, 78, 17, '#70717d')
    for (const y of [-24, -35]) {
      rect(-31, y + 1, 62, 20, 3, y === -24 ? '#403838' : stem)
      rect(-10, y - 20, 20, 62, 3, y === -24 ? '#403838' : stem)
    }
    return c
  }
  if (section === 'sound') {
    for (let i = 0; i < 38; i++) {
      const v =
        (13 + Math.abs(Math.sin(i * 1.78 + b.pitch) * Math.cos(i * 0.4 + b.depth)) * 94) *
        (1 + b.gain / 12)
      rect(40 + i * 8, 86 - v / 2, 5, v, 3, i < 18 ? '#ef5628' : '#62636a')
    }
    return c
  }
  if (section === 'hardware') {
    g.translate(192, 78)
    g.transform(1, -0.06, 0.52, 0.47, 0, 0)
    const plate = {
      alu: '#959697',
      fr4: '#47464e',
      carbon: '#30333d',
      brass: '#d2a458',
      pc: '#93bccd',
      pom: '#c7c0ab',
      steel: '#abb6bf',
      pp: '#b5b2ba',
      copper: '#ac694e',
    }[b.plate]
    for (const [y, color] of [
      [82, '#226457'],
      [12, '#35363c'],
      [-62, plate],
    ] as const) {
      rect(-129, y - 47, 258, 96, 8, color)
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 12; i++) rect(-120 + i * 20, y - 40 + row * 21, 15, 14, 2, '#17192892')
    }
    return c
  }
  const board = makeBoard(b.layout)
  const scale = Math.min(317 / (board.width + 0.6), 137 / (board.height + 0.6))
  const w = board.width * scale,
    d = board.height * scale
  g.translate(192, 82)
  g.rotate(-0.055)
  g.transform(1, 0, -0.085, 0.92, 0, 0)
  const rim = section === 'case' ? { slim: 5, block: 9, wide: 13, round: 8, classic: 7 }[b.rim] : 6
  const radius = b.rim === 'round' ? 14 : b.rim === 'block' ? 3 : 8
  rect(-w / 2 - rim, -d / 2 - rim + 7, w + 2 * rim, d + 2 * rim, radius, '#39383c')
  rect(
    -w / 2 - rim,
    -d / 2 - rim,
    w + 2 * rim,
    d + 2 * rim,
    radius,
    section === 'layout' ? '#5e646d' : shell,
  )
  rect(-w / 2, -d / 2, w, d, 3, '#28272a')
  if (section !== 'case' || item.id === 'custom') {
    for (const key of board.keys) {
      const x = key.x * scale - w / 2,
        y = key.y * scale - d / 2
      const col =
        section === 'layout'
          ? key.kind === 'accent'
            ? '#ff6636'
            : '#faf7ee'
          : key.kind === 'alpha'
            ? alpha
            : key.kind === 'accent'
              ? accent
              : mod
      rect(x + 1, y + 1, key.w * scale - 2, key.h * scale - 2, 2, col)
      rect(x + 3, y + 3, 3, 2, 1, '#05051942')
    }
  } else {
    rect(-w * 0.47, -d * 0.42, w * 0.94, d * 0.84, 4, shell)
    rect(-w * 0.32, -d * 0.235, w * 0.64, d * 0.47, 3, b.weight)
    for (let i = -1; i <= 1; i++) rect(i * 10 - 4, -d * 0.14, 7, d * 0.28, 2, b.inlay)
    if (b.kit !== 'custom' && kits[b.kit].detail.includes('dial'))
      rect(w / 2 - 10, -d / 2 - 5, 17, 17, 9, b.inlay)
  }
  return c
}
