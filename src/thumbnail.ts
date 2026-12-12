import { enforce, dimensions, palette, type Build } from './model.ts'
import { type Item, type Section } from './catalog.ts'
import { printing } from './print.ts'

// Small, deterministic previews avoid a separate WebGL context for every entry.
export function thumbnail(section: Section, item: Item, build: Build) {
  if (item.id !== 'custom' && section !== 'sound') {
    const image = document.createElement('img')
    image.className = 'thumb product'
    image.alt = ''
    image.loading = 'lazy'
    image.src = '/previews/' + section + '-' + (item.patch.theme ?? item.id) + '.webp'
    return image
  }
  const b = enforce({ ...build, ...item.patch })
  const c = document.createElement('canvas')
  c.className = 'thumb'
  c.setAttribute('aria-hidden', 'true')
  c.width = 384
  c.height = 172
  const g = c.getContext('2d')!
  const { shell } = palette(b)
  function rect(x: number, y: number, w: number, h: number, r: number, color: string) {
    g.fillStyle = color
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fill()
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
  const { board } = dimensions(b)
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
  for (const key of board.keys) {
    const x = key.x * scale - w / 2,
      y = key.y * scale - d / 2
    const face = printing(b, key)
    rect(x + 1, y + 1, key.w * scale - 2, key.h * scale - 2, 2, face.color)
    g.font = 'bold 6px Arial'
    g.fillStyle = face.ink
    g.fillText(face.label, x + 3, y + 8, key.w * scale - 6)
  }
  return c
}
