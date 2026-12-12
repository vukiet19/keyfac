import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { switchInfo } from './products.ts'
import { switches, type Build } from './model.ts'

// Millimeter-scale inspection model. Coordinates are centered on the mounting flange.
export function switchModel(id: Build['switch']) {
  const g = new T.Group()
  const { brand } = switchInfo(id)
  const boxType = brand === 'Kailh',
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
    panda: ['#dad5c4', '#f5efe5', 1],
    oreo: ['#272933', '#c4cdd5', 0.51],
    lekker: ['#88d2d5', '#d8f4f3', 0.57],
    aliaz: ['#eac8cd', '#eeeaf1', 0.48],
  }
  const [bottom, top, opacity] =
    housing[id] ?? (mx ? ['#242428', '#323237', 1] : ['#eeeae3', '#d9e8ed', 0.56])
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
    lower = paint(bottom),
    plastic = paint(stem),
    brass = paint('#d7a058', 0.67),
    dark = paint('#191822')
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
  cyl(1.96, 3.6, 0, -5.72, 0, lower)
  if (id !== 'lekker')
    for (const sign of [-1, 1]) {
      box(0.48, 4.28, 0.96, sign * 3.45, -6.22, sign * 1.9, brass, 0.07)
      if (!boxType) cyl(0.82, 3.35, sign * 5, -5.98, 0, lower)
    }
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
    box(1.13, 3.69, 5.1, s * 3.59, 2.12, 0, brass)
  }
  // Imprinted manufacturer's word on the upper rail.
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
  add(new T.PlaneGeometry(6.2, 1.16), emboss, 0, 5.006, -4.66).rotation.x = -Math.PI / 2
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
  if (boxType) {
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
  } else if (brand === 'Akko' || id === 'kangaroo' || id === 'raccoon') {
    for (const s of [-1, 1]) {
      box(0.6, 3.24, 4.76, s * 2.57, 6.62, 0, plastic)
      for (const t of [-1, 1]) box(1.55, 3.24, 0.61, s * 2.09, 6.62, t * 2.1, plastic)
    }
  }
  box(4.5, 1.43, 1.5, 0, 2.51, 6.5, mx ? dark : paint('#f1f3f2', 0.17, 0.74))
  return g
}
