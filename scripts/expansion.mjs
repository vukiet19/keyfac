import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
mkdirSync('.audit', { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4187, strictPort: true } })
const browser = await chromium.launch({
  channel: process.env.KEYFAC_BROWSER || 'chrome',
  args: process.env.KEYFAC_NATIVE === '1'
    ? ['--use-angle=d3d11']
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 860 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('keyfac.v1')).current)
  const choose = (id) => page.locator('[data-item=' + id + '] .choose').click()
  const view = (name) => page.locator('#view [title="' + name + '"]').click()
  const shot = async (name) => {
    await page.mouse.move(1, 1)
    await page.waitForTimeout(450)
    await page.screenshot({ path: '.audit/' + name + '.png' })
  }
  const url = server.resolvedUrls.local[0]
  await page.goto(url + '#/case')
  await page.waitForSelector('#scene[data-geometry=glb] canvas')
  for (const [kit, count] of Object.entries({
    neo60core: 4,
    neo75cu: 8,
    impact: 4,
    aurora: 5,
    m1v5: 2,
    wd75: 1,
    al75: 2,
    sk71: 4,
    v1tray: 6,
    hollow: 4,
    d0110: 2,
    zen65: 6,
    neo65: 13,
    zoom: 4,
    tofu40: 3,
    nut: 6,
    rainy: 5,
    tofu: 10,
    wave: 6,
    neo60cu: 12,
    neo80cu: 6,
    neo65cu: 7,
  })) {
    await choose(kit)
    assert.equal(await page.locator('[data-finish]').count(), count)
    const row = page.locator('[data-finish]')
    const first = (await state()).shell
    assert.equal(
      await row
        .first()
        .locator('span')
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      'rgb(' +
        first
          .slice(1)
          .match(/../g)
          .map((x) => parseInt(x, 16))
          .join(', ') +
        ')',
    )
    await row.last().click()
    if (count > 1) assert.notEqual((await state()).shell, first)
    else assert.equal((await state()).shell, first)
    assert.equal(await page.locator('[data-finish][aria-pressed=true]').count(), 1)
    await row.first().click()
    assert.equal((await state()).shell, first)
    if (kit === 'nut') {
      await view('Underside')
      await shot('nut-back')
      await view('Reset view')
    }
    if (kit === 'neo80cu') await shot('cu80')
  }
  const set = page.locator('[data-finish=neo65cu-anodized-burgundy]')
  await set.click()
  const current = await state()
  await page.reload()
  await page.waitForSelector('#scene[data-geometry=glb] canvas')
  await page.waitForSelector('[data-finish=neo65cu-anodized-burgundy][aria-pressed=true]')
  assert.deepEqual(await state(), current)
  await shot('cu65')
  await view('Underside')
  await shot('cu-weight')
  await view('Low view')
  const { x, y, width, height } = await page.locator('#scene').boundingBox()
  await page.mouse.move(x + width * 0.78, y + height * 0.65)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.78 - 640, y + height * 0.65, { steps: 4 })
  await page.mouse.up()
  await shot('cu-port')
  await page.setViewportSize({ width: 375, height: 812 })
  await view('Reset view')
  await choose('neo60cu')
  await page.locator('[data-finish=neo60cu-anodized-red]').click()
  assert.equal((await state()).layout, 'compact')
  await shot('cu-phone')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.goto(url + '#/switch')
  await choose('lotus')
  assert.equal((await state()).switch, 'lotus')
  assert.match(await page.locator('.selection').innerText(), /3.6 mm/)
  assert.equal((await state()).finish, 'neo60cu-anodized-red')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(url + '#/case')
  await choose('custom')
  await page.goto(url + '#/layout')
  await choose('full')
  await page.goto(url + '#/keycaps')
  for (const [id, profile] of Object.entries({
    melon: 'mog',
    siamese: 'mao',
    bowmda: 'mda',
    fox: 'gk7',
    bluecyr: 'asa',
    shinecyr: 'oem',
    canvas: 'cherry',
  })) {
    await choose(id)
    const selection = await state()
    assert.equal(selection.profile, profile)
    assert.equal(selection.capMode, 'fixed')
    assert.equal(selection.theme, id)
    if (id === 'shinecyr' || id === 'bluecyr')
      assert.match(await page.locator('.selection').innerText(), /Adapted/)
    await shot('collection-' + id)
  }
  await choose('timeline')
  assert.equal((await state()).profile, 'aca')
  await view('Top view')
  await shot('timeline')
  await page.locator('.inspect-cap').click()
  await page.getByLabel('Key to inspect').selectOption('ShiftRight')
  await page.waitForSelector('#scene[data-inspected=ShiftRight]')
  await shot('timeline-shift')
  assert.deepEqual(errors, [])
  console.log('Passed fixed finish groups, reload, mobile, switch travel and GLB views')
} finally {
  await browser.close()
  await server.close()
}
