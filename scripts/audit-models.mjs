import './review.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { validateBytes } from 'gltf-validator'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Box3, Vector3, Raycaster, DoubleSide } from 'three'
import { dimensions, defaults, enforce, switches } from '../src/model.ts'
import { kits, profiles, retail } from '../src/products.ts'
const bytes = new Uint8Array(readFileSync('public/models/library.glb'))
const report = await validateBytes(bytes)
assert.equal(
  report.issues.numErrors + report.issues.numWarnings,
  0,
  JSON.stringify(report.issues.messages.slice(0, 4)),
)
assert.equal(
  report.info.resources.some((r) => r.uri),
  false,
)
assert.ok(report.info.totalTriangleCount < 160000 && bytes.length < 3 * 1024 * 1024)
const { scene } = await new GLTFLoader().parseAsync(bytes.buffer, '')
scene.updateMatrixWorld()
let count = 0
function part(name, x, y, z) {
  const m = scene.getObjectByName(name)
  assert.ok(m?.isMesh && m.geometry.attributes.normal, name)
  const size = new Box3().setFromObject(m, true).getSize(new Vector3()).multiplyScalar(1000).toArray()
  for (const [i, mm] of [x, y, z].entries())
    if (mm !== null)
      assert.ok(Math.abs(size[i] - mm) < 0.05, name + ' ' + size + ' does not match ' + mm)
  count++
  return m
}
function hits(m, origin, dir, range) {
  m.material.side = DoubleSide
  return (
    new Raycaster(
      new Vector3(...origin).multiplyScalar(0.001),
      new Vector3(...dir),
      0,
      range * 0.001,
    ).intersectObject(m).length > 0
  )
}
for (const kit of Object.keys(kits)) {
  const { w, d, port } = dimensions(enforce({ ...defaults, kit }))
  const rim = part('rim_' + kit, w * 19.05, 7.8, d * 19.05)
  const lower = part('base_' + kit, w * 19.05 - 1.8, null, d * 19.05 - 1.8)
  const lowPort = kit.endsWith('cu') || ['nut', 'zen65', 'neo60core', 'sk71', 'aurora'].includes(kit)
  if (lowPort) {
    const target = {
      nut: [314, 113],
      neo75cu: [318.3, 138.8],
      neo60core: [292.9, 108.8],
      zen65: [318, 113],
      sk71: [316, 134],
      aurora: [364, 139],
      neo60cu: [292.3, 108.8],
      neo65cu: [311.35, 108.8],
      neo80cu: [355.5, 134],
    }[kit]
    assert.ok(Math.abs(w * 19.05 - target[0]) < 0.05 && Math.abs(d * 19.05 - target[1]) < 0.05)
    assert.ok(hits(rim, [0, 9.65, (-d * 19.05) / 2 - 2], [0, 0, 1], 20), 'Unexpected second opening')
  }
  assert.ok(!hits(rim, [0, 20, 0], [0, -1, 0], 20), kit + ' keywell obstructed')
  for (const [offset, solid] of [
    [0, false],
    [-4, false],
    [4, false],
    [8, true],
  ]) {
    assert.equal(
      hits(
        lowPort ? lower : rim,
        [port * 19.05 + offset, lowPort ? 0.2 : 9.65, (-d * 19.05) / 2 - 2],
        [0, 0, 1],
        20,
      ),
      solid,
      kit + ' port ' + offset,
    )
  }
}
for (const p of Object.keys(profiles)) {
  for (const r of [
    ...(['dsa', 'xda', 'mog', 'mao'].includes(p)
      ? [2]
      : p === 'aca'
        ? [0, 1, 2, 3, 4, 5]
        : [0, 1, 2, 3, 4]),
    'space',
  ]) {
    const target = p === 'aca' ? [12.31, 10.2, 8.43, 7.5, 8.71, 8.71][r === 'space' ? 5 : r] : null
    const m = part('cap_' + p + '_' + r, 18.05, target, 18.05)
    assert.equal(hits(m, [0, -1, 0], [0, 1, 0], 4), false, 'hollow skirt ' + p)
    assert.equal(hits(m, [0, 19, 0], [0, -1, 0], 16), true, 'closed crown ' + p)
  }
}
const cover = part('mx_cover', 15.6, 4.77, 15.6)
assert.equal(hits(cover, [0, 7, 0], [0, -1, 0], 9), false)
part('mx_lower', 15.54, 5.41, 15.54)
part('mx_stem', 4.05, 3.6, 4.05)
part('mx_slider', 6.63, 4.1, 5.81)
part('box_guard', 6.05, 3.44, 5.72)
const socket = part('socket', 5.61, 4.4, 5.61)
assert.ok(!hits(socket, [0, -1, 0], [0, 1, 0], 8))
part('usb_shell', 9.36, 3.55, 2.2)
assert.equal(count, scene.children.length)
console.log(
  'Khronos GLB validation passed. %d parts, %d triangles, %d bytes. Geometry checks passed.',
  count,
  report.info.totalTriangleCount,
  bytes.length,
)
const variants = readFileSync('VARIANTS.md', 'utf8')
const expected = Object.entries({ kit: kits, caps: retail, switch: switches })
  .flatMap(([group, rows]) => Object.keys(rows).map((id) => group + '/' + id))
  .sort()
const tracked = Array.from(
  variants.matchAll(/^\| (\w+\/\w+) \| [^|]+\]\(https:\/\/[^|]+\) \| [^|\r\n]+ \|\r?$/gm),
  (row) => row[1],
).sort()
assert.deepEqual(
  tracked,
  expected,
  'Each retail item needs one ID, reference and review note in VARIANTS.md',
)
console.log('%d product review records accounted for.', tracked.length)

// Use independent published targets in addition to round-trip comparisons to the generator.
const rainy = dimensions(enforce({ ...defaults, kit: 'rainy' }))
const shell = scene.getObjectByName('rim_rainy')
const shellMM = new Box3().setFromObject(shell, true).getSize(new Vector3()).multiplyScalar(1000)
assert.ok(Math.abs(shellMM.x - 317.5) < 0.05 && Math.abs(shellMM.z - 139.7) < 0.05)
assert.equal(rainy.board.keys.length, 81)
assert.ok(Math.abs((rainy.angle * 180) / Math.PI - 7) < 0.01)
const base = scene.getObjectByName('base_rainy')
function bottom(z) {
  base.material.side = DoubleSide
  return (
    new Raycaster(new Vector3(0, -0.06, z * 0.001), new Vector3(0, 1, 0)).intersectObject(base)[0].point
      .y * 1000
  )
}
const degrees = (Math.atan2(bottom(55) - bottom(-55), 110) * 180) / Math.PI
assert.ok(Math.abs(degrees - 7) < 0.05, 'Rainy base slope ' + degrees)
console.log(
  'Rainy75 upper rim %s x %s mm, lower slope %s degrees',
  shellMM.x.toFixed(3),
  shellMM.z.toFixed(3),
  degrees.toFixed(3),
)
