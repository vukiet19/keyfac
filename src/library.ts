import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Build, Key } from './model.ts'
import { profiles, kits } from './products.ts'

const sources = new Map<string, T.BufferGeometry>()
let ready: Promise<boolean> | undefined
export const pitch = 19.05
export const loaded = () => sources.size > 0

// Parse once, keep immutable CPU templates. The build owns and disposes every clone.
export function prepareLibrary() {
  return (ready ??= new GLTFLoader()
    .loadAsync('/models/library.glb')
    .then(({ scene }) => {
      const parts = new Map<string, T.BufferGeometry>()
      scene.traverse((m) => {
        if (m instanceof T.Mesh) {
          parts.set(m.name, m.geometry)
          for (const mat of [m.material].flat()) mat.dispose()
        }
      })
      const required = [
        'socket',
        'usb_shell',
        'mx_cover',
        'mx_lower',
        'mx_stem',
        'mx_slider',
        'box_guard',
      ]
      for (const name of Object.keys(kits)) required.push('rim_' + name, 'base_' + name)
      for (const key of Object.keys(profiles)) {
        for (const row of ['dsa', 'xda', 'mog', 'mao'].includes(key)
          ? [2]
          : key === 'aca'
            ? [0, 1, 2, 3, 4, 5]
            : [0, 1, 2, 3, 4])
          required.push('cap_' + key + '_' + row)
        required.push('cap_' + key + '_space')
      }
      if (required.some((id) => !parts.get(id)?.getAttribute('normal')))
        throw Error('Incomplete part library')
      for (const [id, g] of parts) sources.set(id, g)
      return true
    })
    .catch((error) => {
      console.warn('Using procedural geometry.', error)
      return false
    }))
}
export function part(name: string, unit = pitch) {
  const f = 1000 / unit
  return sources.get(name)!.clone().scale(f, f, f)
}

// Stretch the interior only. Uniform scaling would widen the edge rounds on Shift and Space.
export function moldedCap(key: Key, profile: Build['profile'], row: number) {
  const space = key.code.startsWith('Space')
  const index = space
    ? 'space'
    : ['dsa', 'xda', 'mog', 'mao'].includes(profile)
      ? 2
      : Math.min(profile === 'aca' ? 5 : 4, row)
  const g = part('cap_' + profile + '_' + index, 1)
  const pos = g.attributes.position,
    n = g.attributes.normal
  const uv: number[] = [],
    shade: number[] = []
  const width = 18.05 + (key.w - 1) * pitch,
    depth = 18.05 + (key.h - 1) * pitch
  const stretch = (x: number, extent: number) =>
    x + (T.MathUtils.clamp(x / 4, -1, 1) * (extent - 18.05)) / 2
  for (let i = 0; i < pos.count; i++) {
    const x = stretch(pos.getX(i), width),
      z = stretch(pos.getZ(i), depth),
      y = pos.getY(i)
    pos.setXYZ(i, x / pitch, y / pitch, z / pitch)
    const top = n.getY(i) > 0.38 && y > 3
    uv.push(top ? 0.5 + x / width : 0.01, top ? 0.5 - z / depth : 0.01)
    const ao = (0.52 + 0.48 * T.MathUtils.smoothstep(y, 0, 5)) * (n.getY(i) < -0.35 ? 0.65 : 1)
    shade.push(ao, ao, ao)
  }
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(shade, 3))
  // Separate the printed surface from the unprinted walls and underside.
  const wall: number[] = [],
    face: number[] = []
  const ix = g.index!
  for (let i = 0; i < ix.count; i += 3) {
    const a = ix.getX(i),
      b = ix.getX(i + 1),
      c = ix.getX(i + 2)
    const target = uv[2 * a] !== 0.01 && uv[2 * b] !== 0.01 && uv[2 * c] !== 0.01 ? face : wall
    target.push(a, b, c)
  }
  g.setIndex(wall.concat(face))
  g.clearGroups()
  g.addGroup(0, wall.length, 0)
  g.addGroup(wall.length, face.length, 1)
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}
