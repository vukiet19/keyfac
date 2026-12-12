import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { palette, switches, type Build, type makeBoard } from './model.ts'

type Board = ReturnType<typeof makeBoard>
export const stack = { pcb: 0.87, foam: 1.38, plate: 1.94, switches: 2.63, caps: 3.55 }
export type Layer = keyof typeof stack

// A section through the rim. UVs follow distance around the perimeter on vertical faces.
function panel(w: number, d: number, t: number, r: number, holes: T.Path[] = [], bevel = 0.016) {
  const outline = new T.Shape()
  const x = w / 2,
    z = d / 2
  outline.moveTo(-x + r, -z)
  outline.lineTo(x - r, -z)
  outline.quadraticCurveTo(x, -z, x, -z + r)
  outline.lineTo(x, z - r)
  outline.quadraticCurveTo(x, z, x - r, z)
  outline.lineTo(-x + r, z)
  outline.quadraticCurveTo(-x, z, -x, z - r)
  outline.lineTo(-x, -z + r)
  outline.quadraticCurveTo(-x, -z, -x + r, -z)
  outline.holes = holes
  const geo = new T.ExtrudeGeometry(outline, {
    depth: t,
    bevelEnabled: !!bevel,
    bevelSegments: 3,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 6,
  })
  geo.rotateX(-Math.PI / 2)
  const { position: p, normal: n, uv } = geo.attributes
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const face = Math.abs(n.getY(i)) > 0.68
    uv.setXY(i, (face || Math.abs(n.getZ(i)) > 0.68 ? x : z) / 12, (face ? z : y) / 3)
  }
  return geo
}
function cutout(x: number, z: number, w: number, d: number) {
  const a = x - w / 2,
    b = -z - d / 2
  return new T.Path([
    new T.Vector2(a, b),
    new T.Vector2(a, b + d),
    new T.Vector2(a + w, b + d),
    new T.Vector2(a + w, b),
    new T.Vector2(a, b),
  ])
}
export function assembly(body: T.Group, b: Build, board: Board, grain: () => T.Texture) {
  const { shell, accent, alpha } = palette(b)
  const layers = {} as Record<Layer, T.Group>
  for (const name of Object.keys(stack) as Layer[]) {
    layers[name] = new T.Group()
    body.add(layers[name])
  }
  const w = board.width + 0.68,
    d = board.height + 0.68
  const black = '#22252b'
  function finish(color: string, metalness = 0, roughness = 0.52) {
    return new T.MeshStandardMaterial({ color, metalness, roughness })
  }
  const casing = finish(shell, b.case === 'aluminum' ? 0.47 : 0.08, b.case === 'acrylic' ? 0.18 : 0.43)
  if (b.case === 'wood') {
    casing.map = grain()
    casing.map.wrapS = casing.map.wrapT = T.RepeatWrapping
    casing.color.set(b.shell || '#ffffff')
  }
  if (b.case === 'acrylic') {
    casing.opacity = 0.72
    casing.transparent = true
  }
  function place(group: T.Group, geometry: T.BufferGeometry, mat: T.Material, y: number, x = 0, z = 0) {
    const obj = new T.Mesh(geometry, mat)
    obj.position.set(x, y, z)
    obj.castShadow = obj.receiveShadow = true
    group.add(obj)
    return obj
  }
  function box(
    group: T.Group,
    width: number,
    h: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    color: string,
    r = 0.025,
    metal = 0,
  ) {
    return place(
      group,
      new RoundedBoxGeometry(width, h, depth, 2, r),
      finish(color, metal, 0.36),
      y,
      x,
      z,
    )
  }
  // Stepped lower shell, narrow light pipe, machined upper lip and recessed seat.
  place(body, panel(w - 0.33, d - 0.32, 0.18, 0.25, [], 0.07), casing, 0.095)
  const pipe = finish(b.lighting === 'glow' ? b.light : black)
  if (b.lighting === 'glow') {
    pipe.emissive.set(b.light)
    pipe.emissiveIntensity = 1.25
  }
  place(body, panel(w - 0.17, d - 0.16, 0.05, 0.27), pipe, 0.294)
  const opening = () => [cutout(0, 0, w - 0.51, d - 0.51)]
  place(body, panel(w - 0.075, d - 0.075, 0.265, 0.24, opening(), 0.043), casing, 0.393)
  place(body, panel(w - 0.04, d - 0.04, 0.042, 0.24, opening(), 0.016), casing, 0.684)
  // Inset weight and two enamel pieces face the bottom.
  place(body, panel(w * 0.68, d * 0.52, 0.06, 0.22), finish(b.weight, 0.62, 0.28), -0.022)
  const mark = box(body, w * 0.5, 0.042, 0.062, 0, -0.052, 0, black)
  mark.scale.x = 0.9
  for (let i = -1; i <= 1; i++) {
    const inset = box(
      body,
      0.38,
      0.056,
      1.28,
      i * 0.54,
      -0.063,
      0,
      i === -1 ? b.inlay : b.stripe,
      0.022,
      0.2,
    )
    inset.rotation.y = -0.39
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const rise = sz < 0 ? 0.06 * (d - 1.3) : 0
      box(
        body,
        1.46,
        0.146 + rise,
        0.31,
        sx * (w / 2 - 1.4),
        -0.013 - rise / 2,
        sz * (d / 2 - 0.65),
        black,
        0.072,
      )
      const x = sx * (w / 2 - 0.64),
        z = sz * (d / 2 - 1.32)
      place(body, new T.CylinderGeometry(0.11, 0.11, 0.06, 20), finish('#87868a', 0.65), 0.007, x, z)
      place(body, new T.CylinderGeometry(0.054, 0.054, 0.07, 6), finish(black), 0.003, x, z)
    }
  const port = -w / 2 + 1.57
  box(body, 0.74, 0.29, 0.09, port, 0.493, -d / 2, '#98989e', 0.044, 0.74)
  box(body, 0.6, 0.205, 0.08, port, 0.493, -d / 2 - 0.019, black)
  box(body, 0.41, 0.044, 0.04, port, 0.493, -d / 2 - 0.051, '#c1bec1')
  const holes: T.Path[] = []
  type Point = [number, number, number]
  const sockets: Point[] = [],
    posts: Point[] = [],
    pads: Point[] = [],
    wires: Point[] = [],
    vertical: Point[] = []
  const contacts: Point[] = []
  for (const key of board.keys) {
    const x = key.x + key.w / 2 - board.width / 2,
      z = key.y + key.h / 2 - board.height / 2
    holes.push(cutout(x, z, 0.735, 0.735))
    sockets.push([x, 0.638, z])
    contacts.push([x - 0.17, 0.443, z + 0.14], [x + 0.17, 0.443, z - 0.14])
    if (key.w >= 2 || key.h >= 2) {
      const span = key.w > 5 ? 2.63 : 0.625,
        vert = key.h > 1
      for (const sign of [-1, 1]) {
        const px = vert ? x : x + sign * span,
          pz = vert ? z + sign * span : z
        posts.push([px, 0.65, pz])
        holes.push(cutout(px, pz, vert ? 0.63 : 0.32, vert ? 0.32 : 0.63))
      }
      if (vert) vertical.push([x + 0.19, 0.681, z])
      else if (key.w > 5) box(layers.switches, span * 2, 0.043, 0.043, x, 0.681, z + 0.19, '#c1bba5')
      else wires.push([x, 0.681, z + 0.19])
    }
  }
  function instances(
    group: T.Group,
    geometry: T.BufferGeometry,
    points: Point[],
    color: string,
    offset = 0,
    metal = 0,
  ) {
    if (!points.length) return
    const batch = new T.InstancedMesh(geometry, finish(color, metal), points.length)
    const m = new T.Matrix4()
    points.forEach(([x, y, z], i) => batch.setMatrixAt(i, m.makeTranslation(x, y + offset, z)))
    batch.castShadow = batch.receiveShadow = true
    group.add(batch)
  }
  place(
    layers.pcb,
    panel(w - 0.61, d - 0.61, 0.074, 0.1),
    finish(b.switch === 'topre' ? '#553465' : b.switch === 'lekker' ? '#254579' : '#13574d'),
    0.352,
  )
  instances(layers.pcb, new T.CylinderGeometry(0.079, 0.079, 0.022, 14), contacts, '#eeb361', 0, 0.5)
  instances(layers.pcb, new T.CylinderGeometry(0.038, 0.038, 0.032, 12), contacts, black)
  if (b.mount === 'ring')
    place(
      layers.pcb,
      panel(w - 0.545, d - 0.545, 0.075, 0.105, [cutout(0, 0, w - 0.89, d - 0.89)], 0),
      finish('#ae5e47'),
      0.43,
    )
  else {
    for (const sign of [-1, 1])
      for (const x of [-0.38, 0, 0.38]) pads.push([x * w, 0.486, sign * (d / 2 - 0.34)])
    instances(
      layers.pcb,
      b.mount === 'tray'
        ? new T.CylinderGeometry(0.094, 0.094, 0.12, 16)
        : new RoundedBoxGeometry(1.3, 0.125, 0.14, 2, 0.03),
      pads,
      b.mount === 'tray' ? '#bc995e' : '#55545d',
    )
  }
  if (b.foam !== 'none')
    place(layers.foam, panel(w - 0.75, d - 0.75, 0.08, 0.09, holes, 0), finish('#343336'), 0.46)
  if (b.foam === 'full')
    place(body, panel(w - 0.68, d - 0.68, 0.043, 0.08, [], 0), finish('#454446'), 0.347)
  const plate = { alu: '#686c72', fr4: '#333538', pc: '#bcd4da', brass: '#dba253', carbon: '#242632' }[
    b.plate
  ]
  place(
    layers.plate,
    panel(w - 0.6, d - 0.6, 0.082, 0.095, holes, 0),
    finish(plate, ['brass', 'alu'].includes(b.plate) ? 0.53 : 0.06),
    0.545,
  )
  const group = layers.switches
  const stem = switches[b.switch][2]
  const ec = b.switch === 'topre'
  instances(
    group,
    ec
      ? new T.CylinderGeometry(0.22, 0.36, 0.28, 18)
      : new RoundedBoxGeometry(0.688, 0.284, 0.688, 1, 0.055),
    sockets,
    b.switch === 'yellow' ? '#e9ded1' : '#34343c',
    -0.022,
  )
  instances(
    group,
    new RoundedBoxGeometry(0.57, 0.12, 0.57, 1, 0.043),
    sockets,
    ec ? '#67606d' : '#999a9c',
    0.113,
  )
  instances(
    group,
    ec ? new T.CylinderGeometry(0.137, 0.137, 0.155, 16) : new T.BoxGeometry(0.244, 0.16, 0.078),
    sockets,
    stem,
    0.227,
  )
  if (!ec) instances(group, new T.BoxGeometry(0.078, 0.16, 0.244), sockets, stem, 0.227)
  instances(
    group,
    new RoundedBoxGeometry(0.3, 0.33, 0.49, 1, 0.03),
    posts,
    b.stabilizer === 'stock' ? black : '#cebba8',
  )
  instances(group, new T.BoxGeometry(0.18, 0.14, 0.18), posts, '#eee6d0', 0.209)
  instances(group, new T.BoxGeometry(1.25, 0.044, 0.044), wires, '#c8b98c', 0, 0.5)
  instances(group, new T.BoxGeometry(0.044, 0.044, 1.25), vertical, '#c8b98c', 0, 0.5)
  if (b.layout === 'arrow' || b.layout === 'function') {
    const z = board.height / 2 - 0.5
    box(layers.plate, 0.864, 0.1, 0.856, 4.5, 0.67, z, shell, 0.045, 0.42)
    for (let i = -1; i <= 1; i++)
      box(
        layers.plate,
        0.079,
        0.021,
        0.32,
        4.5 + i * 0.15,
        0.724,
        z,
        i === -1 ? accent : alpha,
      ).rotation.y = -0.36
  }
  return layers
}
