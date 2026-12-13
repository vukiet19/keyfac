import { finishes } from '../src/finishes.ts'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { acaHeights, kits, retail, switchInfo } from '../src/products.ts'
import { switches } from '../src/model.ts'
import { study } from '../src/expansion.ts'
const review = JSON.parse(readFileSync('evidence/review.json', 'utf8'))
const url = (s) => assert.equal(new URL(s).protocol, 'https:')
const check = (item, id) => {
  assert.ok(item?.views, 'Missing reviewed surfaces for ' + id)
  url(item.source)
  const links = ['top', 'front', 'rear', 'side', 'bottom', 'oblique'].map((k) => item.views[k])
  links.forEach(url)
  assert.ok(new Set(links).size >= 4, id + ' needs distinct surfaces')
}
for (const [kind, list] of Object.entries({ kit: kits, caps: retail, switch: switches })) {
  for (const id of Object.keys(list)) {
    if (review.baseline.includes(kind + '/' + id)) continue
    if (kind === 'switch') {
      const row = review.switches.find((x) => x.id === id)
      check(row, id)
      assert.deepEqual(
        [switchInfo(id).brand, list[id][0], study(id)?.travel, study(id)?.force],
        [row.brand, row.name, row.travel, row.force],
      )
    } else {
      const item = (kind === 'kit' ? review.kits : review.caps)[id]
      check(item, id)
      if (kind === 'caps') {
        url(item.profile)
        if (id === 'timeline') assert.deepEqual(acaHeights, item.rows)
      }
      if (kind === 'kit') {
        const minimum = id === 'wd75' ? 1 : 2
        assert.ok(Object.keys(item.finishes).length >= minimum && finishes[id]?.length >= minimum)
        assert.equal(finishes[id][0].shell, kits[id].shell)
        if (id === 'wd75') assert.deepEqual(Object.keys(item.finishes), ['Walnut'])
      }
    }
  }
}
for (const [kit, rows] of Object.entries(finishes)) {
  const entry = review.kits[kit] ?? review.inventory[kit]
  check(entry, kit)
  assert.ok(Object.hasOwn(kits, kit))
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length)
  for (const f of rows) {
    assert.match(f.shell, /^#[a-f0-9]{6}$/i)
    url(entry.finishes[f.name])
  }
}
console.log('Catalog evidence checked against the M21 baseline')
