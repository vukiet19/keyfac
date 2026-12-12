import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Quarter-sawn boards with wandering growth rings, broad figure and fine pores.
function oak() {
  let seed = 712
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const noise = Float32Array.from({ length: 65536 }, () => rand() - 0.5)
  function grain(x: number, z: number) {
    const a = Math.floor(x),
      b = Math.floor(z),
      i = a + b * 257
    const u = x - a,
      v = z - b
    const blend = (i: number) => noise[i & 65535] * (1 - u) + noise[(i + 1) & 65535] * u
    return blend(i) * (1 - v) + blend(i + 257) * v
  }
  const c = document.createElement('canvas')
  const w = (c.width = 2048),
    h = (c.height = 1024)
  const ctx = c.getContext('2d')!,
    data = ctx.createImageData(w, h)
  for (let z = 0; z < h; z++)
    for (let x = 0; x < w; x++) {
      const plank = Math.floor(z / 128),
        a = z % 128,
        offset = plank * 743
      const p = (x + offset) / 230
      const y = z + grain(p, a / 110) * 7 + grain(p * 0.4, a / 41) * 4 + grain(p * 2, a / 27) * 1.4
      const ring = Math.sin(y * 0.62 + grain(p * 0.7, y / 26) * 4)
      const pores = grain(x / 13, y * 1.25)
      const t =
        grain(x / 520, y / 48) * 24 +
        grain(p, y / 7) * 10 +
        grain(p, y * 0.53) * 13 +
        pores * 9 +
        rand() * 6 -
        3 -
        13 * Math.pow((ring + 1) / 2, 6) +
        noise[plank] * 13 -
        (a === 0 ? 12 : 0)
      const i = 4 * (z * w + x)
      data.data[i] = 187 + t
      data.data[i + 1] = 138 + t
      data.data[i + 2] = 93 + t * 0.84
      data.data[i + 3] = 255
    }
  ctx.putImageData(data, 0, 0)
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(1.5, 1.5)
  map.offset.set(-0.25, -0.25)
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  return map
}
export function workspace() {
  const root = new T.Group()
  const mat = (color: string, roughness = 0.65, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  function mesh(
    parent: T.Group,
    geometry: T.BufferGeometry,
    material: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const obj = new T.Mesh(geometry, material)
    obj.castShadow = obj.receiveShadow = true
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  const box = (
    g: T.Group,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    color: string,
    r = 0.06,
  ) => mesh(g, new RoundedBoxGeometry(w, h, d, 3, r), mat(color), x, y, z)
  const drum = (g: T.Group, top: number, base: number, h: number, y: number, color: string) =>
    mesh(g, new T.CylinderGeometry(top, base, h, 64), mat(color), 0, y, 0)
  const top = mesh(
    root,
    new T.PlaneGeometry(62, 34),
    new T.MeshStandardMaterial({ map: oak(), roughness: 0.61 }),
    0,
    0,
    0,
  )
  top.rotation.x = -Math.PI / 2
  top.castShadow = false
  box(root, 62, 1.4, 34, 0, -0.714, 0, '#925a37', 0.13)
  // Close the room under the far edge of the desk on narrow end-on views.
  const floor = mesh(root, new T.PlaneGeometry(160, 160), mat('#897467'), 0, -38, 0)
  floor.rotation.x = -Math.PI / 2
  floor.castShadow = false
  for (const x of [-27, 27])
    for (const z of [-14, 14]) box(root, 2.5, 37, 2.5, x, -19.5, z, '#754e38', 0.13)
  const walls: T.Mesh[] = []
  for (const [x, z] of [
    [-31, 0],
    [0, -17],
    [0, 40],
    [43, 0],
  ]) {
    const wall = box(root, x ? 1 : 100, 96, z ? 1 : 100, x, 0, z, '#d8d2c7')
    wall.castShadow = false
    walls.push(wall)
  }
  const props: T.Group[] = []
  function prop(x: number, z: number, rot: number) {
    const g = new T.Group()
    g.position.set(x, 0, z)
    g.rotation.y = rot
    root.add(g)
    props.push(g)
    return g
  }
  const book = prop(-14, 2.8, 0.24)
  for (const y of [0.06, 0.67]) box(book, 6, 0.105, 8, 0, y, 0, '#304f4a', 0.05)
  box(book, 5.86, 0.52, 7.83, -0.01, 0.366, 0, '#e6dcca', 0.038)
  box(book, 0.23, 0.71, 8, -2.9, 0.36, 0, '#28453e', 0.1)
  box(book, 0.15, 0.742, 8.03, 2.38, 0.38, 0, '#1b332e')
  const pen = prop(-10.1, 2.37, 0.17)
  const brass = mat('#dbaa65', 0.29, 0.72)
  mesh(pen, new T.CylinderGeometry(0.116, 0.116, 6, 32), mat('#282932', 0.34), 0, 0.122, 0).rotation.x =
    Math.PI / 2
  for (const z of [-2.85, -1, 2.95])
    mesh(pen, new T.CylinderGeometry(0.12, 0.12, 0.13, 32), brass, 0, 0.123, z).rotation.x = Math.PI / 2
  mesh(pen, new RoundedBoxGeometry(0.08, 0.08, 1.54, 2, 0.03), brass, 0, 0.249, -2.11)
  const cup = prop(12.55, -2.98, -0.52)
  drum(cup, 2.48, 2.43, 0.19, 0.095, '#765039')
  const porcelain = mat('#f7f2e4', 0.26)
  const profile = [
    [0, 0.19],
    [1.49, 0.19],
    [1.68, 0.28],
    [1.78, 0.5],
    [1.98, 3.59],
    [1.96, 3.66],
    [1.87, 3.68],
    [1.82, 3.6],
    [1.69, 0.6],
    [0, 0.58],
  ]
  mesh(
    cup,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      72,
    ),
    porcelain,
    0,
    0,
    0,
  )
  mesh(cup, new T.TorusGeometry(0.98, 0.19, 14, 48), porcelain, 2.03, 2, 0)
  drum(cup, 1.827, 1.827, 0.024, 3.19, '#422116')
  mesh(cup, new T.TorusGeometry(1.777, 0.031, 8, 72), mat('#9b5a2f'), 0, 3.21, 0).rotation.x =
    Math.PI / 2
  const pot = prop(-11.7, -6.5, 0)
  drum(pot, 2.21, 1.64, 3.14, 1.57, '#cb7550')
  drum(pot, 2.31, 2.3, 0.44, 3, '#d7885d')
  drum(pot, 2.112, 2.11, 0.12, 3.2, '#49362a')
  for (let i = 0; i < 37; i++) {
    const theta = i * 2.4,
      rad = 0.11 + i * 0.048
    const leaf = mesh(
      pot,
      new T.SphereGeometry(1, 16, 10),
      mat(['#3c683a', '#6b8741', '#587c46', '#91a851'][i % 4]),
      rad * Math.sin(theta),
      4.2 - 0.018 * i,
      rad * Math.cos(theta),
    )
    leaf.scale.set(0.47, 1.56, 0.22)
    leaf.rotation.set(0.19 + i * 0.036, theta, 0, 'YXZ')
  }
  return {
    root,
    place(w: number, angle: number, yaw: number) {
      for (const wall of walls)
        wall.visible = wall.position.z * Math.cos(yaw) - wall.position.x * Math.sin(yaw) < 0
      const margin = Math.max(0, (w - 16.6) / 2)
      pen.position.x = -10.1 - margin
      book.position.x = -14 - margin
      cup.position.x = 12.55 + margin
      pot.position.x = -11.7 - margin
      for (const g of props) {
        const toward = g.position.z * Math.cos(yaw) - g.position.x * Math.sin(yaw)
        const side = g.position.x * Math.cos(yaw) + g.position.z * Math.sin(yaw)
        g.visible = angle > 0.61 || toward < 1 || Math.abs(side) > w / 2 + 2.8
      }
    },
  }
}
