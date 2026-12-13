import './review.mjs'
import { catalog } from '../src/catalog.ts'
import { printing } from '../src/print.ts'
import { kits, profiles, retail, switchInfo, setInfo, photos } from '../src/products.ts'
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
    if (id === 'finish') {
      const owner = opt === 'default' ? 'custom' : opt.split('-')[0]
      const item = parseBuild({ ...defaults, kit: owner, finish: opt, shell: '#aabbcc' })
      assert.equal(item.finish, opt)
      assert.deepEqual(parseBuild(JSON.parse(JSON.stringify(item))), item)
      assert.equal(parseBuild({ ...item, kit: 'custom' }).finish, 'default')
      if (owner !== 'custom') {
        assert.notEqual(item.shell, '#aabbcc')
        assert.notEqual(parseBuild({ ...item, kit: owner === 'rainy' ? 'tofu' : 'rainy' }).finish, opt)
      }
      continue
    }
    assert.equal(
      parseBuild({ ...legacy, capMode: 'custom', [id]: opt })[id],
      id === 'background' ? 'desk' : opt,
    )
  }
for (const id of Object.keys(switches)) assert.ok(switchInfo(id).brand)
for (const kit of Object.keys(kits)) {
  const item = parseBuild({ ...defaults, kit, shell: '#123456', case: 'wood' })
  assert.equal(item.shell, kits[kit].shell)
  assert.equal(item.rim, kits[kit].rim)
  assert.equal(item.case, kit === 'wd75' ? 'wood' : kit === 'd0110' ? 'plastic' : 'aluminum')
  const { board, w, d } = dimensions(item)
  assert.equal(item.layout, kits[kit].layout)
  assert.deepEqual(
    parseBuild({
      ...item,
      switch: 'lekker',
      plate: 'steel',
      layout: 'full',
      lighting: 'glow',
      mount: 'sandwich',
      wire: 'gold',
    }),
    item,
  )
  assert.equal(
    board.keys.length,
    {
      rainy: 81,
      wave: 80,
      m1w: 82,
      zoom: 80,
      tofu40: 42,
      tofu: 61,
      neo60core: 61,
      neo75cu: 80,
      impact: 87,
      aurora: 87,
      m1v5: 82,
      wd75: 84,
      al75: 80,
      sk71: 80,
      v1tray: 61,
      hollow: 61,
      d0110: 58,
      zen65: 66,
      neo60cu: 61,
      neo65cu: 67,
      neo80cu: 87,
      neo65: 67,
      neo80: 87,
      lucky: 83,
      nut: 66,
    }[kit],
    kit,
  )
  assert.ok(board.width < w && board.height < d)
  for (const a of board.keys) {
    assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= board.width && a.y + a.h <= board.height)
    for (const c of board.keys)
      if (a !== c)
        assert.ok(
          a.code !== c.code &&
            (a.x + a.w <= c.x || c.x + c.w <= a.x || a.y + a.h <= c.y || c.y + c.h <= a.y),
          kit + ' ' + a.code + ' ' + c.code,
        )
  }
}
for (const theme of Object.keys(retail)) {
  const b = parseBuild({ ...defaults, theme, edition: 'original', capMode: 'fixed' })
  assert.equal(b.profile, setInfo(theme).profile)
  assert.match(photos[theme].photo, /^https:\/\//)
  for (const key of makeBoard('full').keys) {
    const face = printing(b, key)
    for (const hex of [face.color, face.ink])
      assert.match(hex, /^#[a-f0-9]{6}$/i, theme + ' ' + key.code)
    assert.equal(typeof face.label, 'string')
  }
}
for (const theme of Object.keys(retail))
  for (const edition of Object.keys(profiles)) {
    const item = parseBuild({ ...defaults, theme, edition, alpha: '#000000' })
    assert.equal(item.profile, edition)
    assert.equal(item.alpha, '')
  }
assert.equal(parseBuild({ ...legacy, profile: 'sa' }).capMode, 'custom')
assert.equal(parseBuild({ ...defaults, capMode: 'custom', alpha: '#123456' }).alpha, '#123456')
assert.equal(Object.keys(voices).length, Object.keys(switches).length - 6)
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
const products = ['switch', 'theme', 'case', 'layout', 'hardware'].flatMap((group) =>
  catalog(group, defaults)
    .filter((i) => i.id !== 'custom')
    .map((i) => group + '-' + i.id),
)
for (const name of products) {
  const pic = readFileSync('public/previews/' + name + '.webp')
  assert.ok(pic.length > 1200 && pic.toString('ascii', 8, 12) === 'WEBP', name)
}
console.log(products.length, 'local 3D renders verified')
const packs = new Set()
for (const sw of Object.keys(switches)) {
  for (const material of Object.keys(materials))
    packs.add(recording({ ...defaults, switch: sw, material }))
}
assert.equal(packs.size, 9)
const key = (theme, code) =>
  printing(
    { ...defaults, theme },
    makeBoard('full').keys.find((k) => k.code === code),
  )
assert.equal(key('yeeti', 'KeyE').color, key('yeeti', 'KeyS').color)
assert.equal(key('redsamurai', 'Enter').color, key('redsamurai', 'ArrowUp').color)
assert.equal(key('olivia', 'Space').color, key('olivia', 'Escape').color)
assert.equal(key('botanical', 'Enter').leaf, true)
assert.equal(new Set(['KeyQ', 'KeyE', 'KeyR', 'KeyT', 'KeyY'].map((c) => key('retro', c).color)).size, 5)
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

// Independently transcribed from the Yeeti Base sheet, in physical reading order.
// 0 = white, 1 = pale aqua, 2 = cyan, 3 = blue. Gaps are omitted.
const full = makeBoard('full').keys
const sheet = [
  '0000122333333 333',
  '00001223333333 333 3332',
  '00012233333333 333 3321',
  '0012233333333 322',
  '012233333333 3 2210',
  '01233333 333 10',
]
const colorsByBand = ['KeyQ', 'KeyE', 'KeyR', 'KeyY'].map((code) => key('yeeti', code).color)
assert.equal(new Set(colorsByBand).size, 4)
const yPositions = [...new Set(full.map((k) => k.y))].sort((a, b) => a - b)
assert.equal(yPositions.length, sheet.length)
for (const [i, y] of yPositions.entries()) {
  const row = full.filter((k) => k.y === y).sort((a, b) => a.x - b.x)
  const expected = sheet[i].replaceAll(' ', '')
  assert.equal(row.length, expected.length, 'Yeeti row ' + i)
  for (const [j, k] of row.entries()) {
    const face = key('yeeti', k.code)
    assert.equal(face.color, colorsByBand[Number(expected[j])], 'Yeeti ' + k.code)
    assert.equal(
      face.ink,
      key('yeeti', Number(expected[j]) < 2 ? 'KeyQ' : 'KeyY').ink,
      'Yeeti ink ' + k.code,
    )
  }
}
for (const [code, label] of Object.entries({
  ControlLeft: 'Control',
  ControlRight: 'Control',
  ContextMenu: 'Fn',
  MetaRight: 'Code',
  PageUp: 'Pg Up',
  PageDown: 'Pg Dn',
  PrintScreen: 'Print',
  ScrollLock: 'Lock',
  NumpadMultiply: '*',
}))
  assert.equal(key('yeeti', code).label, label)
console.log('Yeeti Base: all 104 physical color positions and modifier labels checked')
// Compare the mounted Latin base to the 151-key sheet. Optional novelties are excluded.
const reference = {
  '#abb179': 'Escape',
  '#ee8166': 'F5 Backquote Delete',
  '#eda162': 'F6 Backspace Tab End',
  '#67b6b9': 'F7 Backslash CapsLock PageDown',
  '#af5273': 'F8 NumLock Enter ShiftLeft AltRight MetaRight ContextMenu ControlRight',
  '#627e9d': 'ControlLeft MetaLeft AltLeft',
}
for (const k of full) {
  const match = Object.entries(reference).find(([, codes]) => codes.split(' ').includes(k.code))
  assert.equal(key('timeline', k.code).color, match?.[0] ?? '#f5ebd7', k.code)
}
assert.equal(key('timeline', 'ShiftRight').label, '')
assert.equal(parseBuild({ ...defaults, theme: 'timeline' }).profile, 'aca')
console.log('Timeline base colors checked across 104 ANSI positions')
