import { study } from './expansion.ts'
import { finishSurface } from './surface.ts'
import { loaded, part } from './library.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { switchInfo } from './products.ts'
import { switches, type Build } from './model.ts'

// Millimeter-scale inspection model. Coordinates are centered on the mounting flange.
export function switchModel(id: Build['switch']) {
  const g = new T.Group()
  const { brand } = switchInfo(id)
  const spec = study(id)
  const boxType = spec ? spec.slider === 'box' : brand === 'Kailh',
    mx = brand === 'Cherry'
  const stem = switches[id][2]
  const housing: Partial<Record<Build['switch'], [string, string, number]>> = {
    ink: ['#373642', '#585763', 0.68],
    oil: ['#1e1f23', '#242428', 1],
    yellow: ['#e3dcc1', '#f8f3df', 0.8],
    kangaroo: ['#b0d196', '#f2faf6', 0.52],
    raccoon: ['#c8965f', '#eceef1', 0.49],
    melodic: ['#77a59f', '#edeae3', 0.63],
    rosewood: ['#ae735c', '#e3b992', 1],
    cream: ['#f9cd45', '#fff1ba', 0.9],
    creamblue: ['#619dcb', '#bbe5f7', 0.9],
    fairy: ['#93bc91', '#d3e7c7', 0.85],
    penguin: ['#333239', '#eaecef', 1],
    panda: ['#393b40', '#323337', 0.66],
    oreo: ['#272933', '#c4cdd5', 0.51],
    lekker: ['#88d2d5', '#d8f4f3', 0.57],
    aliaz: ['#eac8cd', '#eeeaf1', 0.48],
  }
  const [bottom, top, opacity] =
    spec?.housing ?? housing[id] ?? (mx ? ['#242428', '#323237', 1] : ['#eeeae3', '#d9e8ed', 0.56])
  const paint = (color: string, metalness = 0, opacity = 1) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness: opacity < 1 ? 0.17 : 0.36,
      opacity,
      transparent: opacity < 1,
      depthWrite: opacity === 1,
    })
  const upper = paint(top, 0, opacity),
    lower = paint(bottom, 0, id === 'goldenapple' ? 0.7 : 1),
    plastic = paint(stem),
    brass = paint('#d7a058', 0.67),
    dark = paint('#191822')
  finishSurface(lower, 1, 0.105)
  finishSurface(plastic, 1, 0.075)
  finishSurface(upper, 1, opacity === 1 ? 0.1 : 0.035)
  function add(geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) {
    const obj = new T.Mesh(geo, m)
    obj.position.set(x, y, z)
    obj.castShadow = obj.receiveShadow = true
    g.add(obj)
    return obj
  }
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: T.Material,
    r = 0.21,
  ) => add(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z)
  const cyl = (r: number, h: number, x: number, y: number, z: number, m: T.Material) =>
    add(new T.CylinderGeometry(r, r, h, 48), m, x, y, z)
  if (id === 'topre') {
    cyl(6.4, 1.7, 0, -2.6, 0, dark)
    add(new T.CylinderGeometry(4.1, 6.4, 3.7, 48), dark, 0, 0, 0)
    cyl(4.1, 2.4, 0, 2.7, 0, plastic)
    add(new T.TorusGeometry(3.15, 0.51, 12, 48), plastic, 0, 4.21, 0).rotation.x = Math.PI / 2
    cyl(2.66, 0.12, 0, 3.93, 0, dark)
    return g
  }
  const modeled = loaded()
  if (modeled) {
    add(part('mx_lower', 1), lower, 0, 0, 0)
    add(part('mx_cover', 1), upper, 0, 0, 0)
    const coil = Array.from({ length: 161 }, (_, i) => {
      const a = (i * Math.PI) / 10
      return new T.Vector3(Math.sin(a) * 2.08, i * 0.032 - 3.89, Math.cos(a) * 2.08)
    })
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(coil), 200, 0.127, 7, false),
      paint(id === 'oilheavy' ? '#323136' : id === 'lekker' ? '#b8bdc2' : '#dfc792', 0.87),
      0,
      0,
      0,
    )
    cyl(1.36, 4.96, 0, -1.13, 0, plastic)
    box(6.0, 2.86, 0.48, 0, 1.9, 5.47, lower, 0.16)
    for (const s of [-1, 1]) {
      for (const x of [-4.97, 4.97]) {
        box(1.51, 2.69, 0.78, x, -0.65, s * 6.92, upper, 0.1)
        box(1.35, 0.52, 1.03, x, -1.84, s * 6.93, lower, 0.07)
      }
      box(4.46, 0.61, 0.76, 0, -1.93, s * 6.95, lower, 0.09)
      box(2.95, 0.79, 0.53, 0, -1.08, s * 7.03, dark, 0.07)
      if (id !== 'lekker') box(0.41, 4.8, 5.3, s * 4.17, -0.13, 0, brass, 0.12)
    }
    add(part('mx_stem', 1), plastic, 0, 0, 0)
    add(part('mx_slider', 1), plastic, 0, 0, 0)
  } else {
    // Sloped base, snap tabs and lower molding relief.
    const base = new RoundedBoxGeometry(13.8, 4.7, 13.8, 3, 0.48)
    const pos = base.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const t = 1 + Math.min(0, pos.getY(i)) * 0.041
      pos.setXYZ(i, pos.getX(i) * t, pos.getY(i), pos.getZ(i) * t)
    }
    base.computeVertexNormals()
    add(base, lower, 0, -2.16, 0)
    for (const s of [-1, 1]) {
      box(5.4, 0.94, 0.86, 0, -2.14, s * 6.8, lower, 0.16).rotation.x = -s * 0.26
      for (const x of [-4.7, 4.7]) box(1.46, 3.28, 0.98, x, -1.91, s * 6.51, lower, 0.12)
      box(7.26, 0.27, 1.36, 0, -4.53, s * 4.65, lower, 0.1)
      for (let i = 0; i < 3; i++) box(0.69, 0.66, 0.85, (i - 1) * 1.72, -4.49, s * 4.63, dark, 0.12)
      for (const x of [-5.55, 5.55]) cyl(0.41, 0.29, x, -4.48, s * 5.56, lower)
    }
    box(15.5, 0.96, 15.5, 0, 0.12, 0, lower)
    box(15.36, 0.74, 15.36, 0, 1, 0, upper)
  }
  cyl(1.96, 3.6, 0, -6.38, 0, lower)
  if (id !== 'lekker')
    for (const sign of [-1, 1]) {
      box(0.48, 4.28, 0.96, sign * 3.45, -6.22, sign * 1.9, brass, 0.07)
      if (!boxType || id === 'lotus') cyl(0.82, 3.35, sign * 5, -5.98, 0, lower)
    }
  if (!modeled)
    for (const s of [-1, 1]) {
      box(2.44, 3.53, 10.22, s * 5.36, 2.75, 0, upper, 0.46).rotation.z = s * 0.26
      box(9.58, 3.43, 2.62, 0, 2.79, s * 5.33, upper, 0.44).rotation.x = -s * 0.27
      box(10.68, 0.82, 1.59, 0, 4.55, s * 4.58, upper)
      box(1.72, 0.82, 8.35, s * 4.54, 4.55, 0, upper)
      for (const a of [-1, 1]) {
        box(0.96, 3.73, 2.66, s * 7.05, -0.93, a * 3.42, upper)
        box(0.98, 0.72, 2.7, s * 7.08, -2.55, a * 3.42, lower)
        box(1.86, 2.18, 1.79, s * 6.03, 2.12, a * 6.03, upper)
      }
      box(5.75, 0.7, 0.78, 0, 1.76, s * 6.94, upper)
      if (id !== 'lekker') box(1.13, 3.69, 5.1, s * 3.59, 2.12, 0, brass)
    }
  // Imprinted manufacturer's word on the upper rail.
  if (!spec || mx) {
    const stamp = document.createElement('canvas')
    stamp.width = 512
    stamp.height = 96
    const ctx = stamp.getContext('2d')!
    ctx.font = 'bold 80px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const word = brand === 'Cherry' ? 'CHERRY' : brand
    ctx.fillStyle = '#ffffff'
    ctx.fillText(word, 256, 48, 488)
    ctx.fillStyle = '#101013'
    ctx.fillText(word, 255, 44, 488)
    const label = new T.CanvasTexture(stamp)
    label.colorSpace = T.SRGBColorSpace
    label.anisotropy = 4
    const emboss = new T.MeshStandardMaterial({
      map: label,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
    add(new T.PlaneGeometry(6.2, 1.16), emboss, 0, modeled ? 5.161 : 5.006, -4.35).rotation.x =
      -Math.PI / 2
  }
  if (spec && ['snowflake', 'strawberry', 'waverider', 'pianopro'].includes(id)) {
    const lens = paint('#f3fcff', 0.06, 0.82)
    box(5.43, 2.65, 1.25, 0, 3.5, 5.94, lens, 0.35)
    for (let i = -3; i <= 3; i++) box(0.34, 1.58, 0.46, i * 0.65, 3.55, 6.53, lens, 0.15)
  }
  if (spec && !mx) {
    for (const s of [-1, 1]) {
      box(1.32, 3.45, 3.87, s * 5.86, 2.78, 0.15, upper, 0.19).rotation.z = s * 0.32
      box(1.18, 1.34, 4.43, s * 6.78, -1.86, 0, lower, 0.13)
      for (const sign of [-1, 1])
        box(1.08, 3.54, 1.41, s * 6.04, 2.74, sign * 4.37, upper, 0.19).rotation.z = s * 0.33
    }
  }
  if (id === 'harmonic') box(0.28, 4.06, 3.45, -3.55, 1.46, 0, brass).rotation.z = 0.19
  if (!modeled) {
    const rim = paint(top, 0.19, Math.max(0.68, opacity))
    for (const s of [-1, 1]) {
      box(1.07, 0.45, 8.14, s * 4.49, 4.92, 0, rim, 0.08)
      for (const t of [-1, 1]) {
        box(1.44, 1.36, 1.26, s * 5.57, 3.63, t * 4.94, upper, 0.16)
        cyl(0.28, 0.066, s * 4.69, 5.15, t * 3.62, rim)
      }
    }
    if (boxType) {
      box(0.26, 0.38, 5.4, 3.72, 4.38, 0, brass)
      box(4.23, 0.43, 1.3, 0, 4.97, 4.66, rim)
    }
    box(7.37, 2.8, 7.4, 0, 2.6, 0, dark)
    box(6.35, 2.9, 5.65, 0, 3.68, 0, plastic, 0.31)
    box(4.09, 3.53, 1.21, 0, 6.65, 0, plastic, 0.1)
    box(1.2, 3.55, 4.12, 0, 6.65, 0, plastic, 0.1)
  }
  if (boxType && modeled) add(part('box_guard', 1), plastic, 0, 0, 0)
  else if (boxType) {
    const outline = (path: T.Path, r: number) => {
      const a = 2.9 - r
      path.moveTo(a + r, a)
      path.absarc(a, a, r, 0, Math.PI / 2, false)
      path.absarc(-a, a, r, Math.PI / 2, Math.PI, false)
      path.absarc(-a, -a, r, Math.PI, Math.PI * 1.5, false)
      path.absarc(a, -a, r, Math.PI * 1.5, Math.PI * 2, false)
      path.closePath()
    }
    const shape = new T.Shape()
    outline(shape, 1.05)
    const hole = new T.Path()
    outline(hole, 0.82)
    shape.holes.push(
      new T.Path(
        hole
          .getPoints()
          .map((v) => v.multiplyScalar(0.84))
          .reverse(),
      ),
    )
    const collar = new T.ExtrudeGeometry(shape, {
      depth: 3.14,
      bevelSegments: 3,
      bevelSize: 0.08,
      bevelThickness: 0.12,
    })
    collar.rotateX(-Math.PI / 2)
    add(collar, plastic, 0, 5.03, 0)
  } else if (spec ? spec.slider === 'wing' : brand === 'Akko' || id === 'kangaroo' || id === 'raccoon') {
    for (const s of [-1, 1]) {
      box(0.6, 3.24, 4.76, s * 2.57, 6.62, 0, plastic)
      for (const t of [-1, 1]) box(1.55, 3.24, 0.61, s * 2.09, 6.62, t * 2.1, plastic)
    }
  }
  if (modeled && mx) {
    for (const x of [-1.27, 1.27]) cyl(0.44, 0.4, x, 0.49, 6.14, dark)
  } else box(4.5, 1.43, 1.5, 0, 2.51, 6.5, mx ? dark : paint('#f1f3f2', 0.17, 0.74))
  return g
}
