import { kits, profiles, retail, switchInfo } from '../src/products.ts'
import { strict as assert } from 'node:assert'
import { readFileSync, statSync } from 'node:fs'
import {
  defaults,
  dimensions,
  parts,
  colors,
  pcb,
  voices,
  layouts,
  makeBoard,
  materials,
  parseBuild,
  recording,
  switches,
} from '../src/model.ts'
assert.deepEqual(parseBuild(defaults), defaults)
const legacy = Object.fromEntries(
  Object.entries(defaults).filter(([id]) => !(id in parts || id in colors)),
)
assert.deepEqual(parseBuild(legacy), defaults)
for (const [id, options] of Object.entries(parts))
  for (const opt of Object.keys(options)) {
    assert.equal(parseBuild({ ...legacy, capMode: 'custom', [id]: opt })[id], opt)
  }
for (const id of Object.keys(switches)) assert.ok(switchInfo(id).brand)
for (const kit of Object.keys(kits)) {
  const item = parseBuild({ ...defaults, kit, shell: '#123456', case: 'wood' })
  assert.equal(item.shell, kits[kit].shell)
  assert.equal(item.rim, kits[kit].rim)
  assert.equal(item.case, 'aluminum')
  if (kit === 'm1w' || kit === 'zoom')
    assert.equal(dimensions({ ...item, layout: 'function' }).board.keys.length, 82)
}
for (const theme of Object.keys(retail))
  for (const edition of Object.keys(profiles)) {
    const item = parseBuild({ ...defaults, theme, edition, alpha: '#000000' })
    assert.equal(item.profile, edition)
    assert.equal(item.alpha, '')
  }
assert.equal(parseBuild({ ...legacy, profile: 'sa' }).capMode, 'custom')
assert.equal(parseBuild({ ...defaults, capMode: 'custom', alpha: '#123456' }).alpha, '#123456')
assert.equal(Object.keys(voices).length, 24)
assert.match(pcb('topre'), /Capacitive/)
assert.match(pcb('lekker'), /Hall/)
assert.match(pcb('jade'), /MX/)
for (const invalid of [
  { shell: 'red' },
  { weight: '' },
  { backdrop: '#22334' },
  { light: null },
  { profile: '__proto__' },
  { mount: [] },
  { plate: null },
  { volume: NaN },
  { gain: 7 },
  { case: '__proto__' },
  { theme: 'invalid' },
  { pitch: -3 },
  { lube: 0.5 },
]) {
  assert.throws(() => parseBuild({ ...defaults, ...invalid }))
}
const packs = new Set()
for (const sw of Object.keys(switches)) {
  for (const material of Object.keys(materials))
    packs.add(recording({ ...defaults, switch: sw, material }))
}
assert.equal(packs.size, 9)
for (const bg of ['alpine', 'desk']) assert.ok(statSync('public/' + bg + '.webp').size > 10000)
for (const id of Object.keys(layouts)) {
  const board = makeBoard(id)
  const codes = new Set()
  for (const key of board.keys) {
    assert.ok(!codes.has(key.code))
    assert.ok(key.x >= 0 && key.y >= 0 && key.y + key.h <= board.height && key.x + key.w <= board.width)
    codes.add(key.code)
    for (const other of board.keys) {
      if (key === other) continue
      assert.ok(
        key.x + key.w <= other.x ||
          other.x + other.w <= key.x ||
          key.y + key.h <= other.y ||
          other.y + other.h <= key.y,
      )
    }
  }
  console.log(layouts[id], codes.size, 'keys')
  for (const pack of packs) {
    const base = 'public/sounds/' + pack
    const map = JSON.parse(readFileSync(base + '.json', 'utf8'))
    assert.ok(statSync(base + '.mp3').size > 10000)
    for (const code of codes) {
      const pair = map[code]
      assert.equal(pair?.length, 2, pack + ' ' + code)
      for (const [a, b] of pair) assert.ok(a >= 0 && b > a)
    }
  }
}
console.log(packs.size, 'recordings verified')
