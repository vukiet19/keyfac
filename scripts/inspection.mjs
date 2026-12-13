import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const server = await preview({ preview: { host: '127.0.0.1', port: 4185, strictPort: true } })
const browser = await chromium.launch({
  channel: process.env.KEYFAC_BROWSER || 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  mkdirSync('.audit', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1360, height: 850 } })
  page.setDefaultTimeout(12000)
  const errors = []
  let loads = 0
  page.on('request', (req) => {
    if (req.url().endsWith('.glb')) loads++
  })
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const url = server.resolvedUrls.local[0]
  const shot = async (name) => {
    await page.mouse.move(1, 1)
    await page.waitForTimeout(480)
    await page.screenshot({ path: '.audit/' + name + '.png' })
  }
  await page.goto(url)
  await page.waitForSelector('#scene[data-geometry=glb] canvas')
  await shot('modern')
  const choose = async (id) => page.locator('[data-item=' + id + '] .choose').click()
  const route = async (id) => {
    await page.goto(url + '#/' + id)
    await page.waitForSelector('a[aria-current=page][href="#/' + id + '"]')
  }
  await route('case')
  await choose('rainy')
  await route('keycaps')
  await choose('yeeti')
  await shot('yeeti')
  await page.locator('#view [title="Top view"]').click()
  await shot('top')
  await page.locator('.inspect-cap').click()
  await page.keyboard.press('e')
  await page.waitForSelector('#scene[data-inspected=KeyE]')
  await shot('macro')
  const drag = async (dx, dy) => {
    const rect = await page.locator('#scene').boundingBox()
    const x = rect.x + rect.width * 0.51,
      y = rect.y + rect.height * 0.66
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 4 })
    await page.mouse.up()
  }
  await drag(60, -370)
  await shot('socket')
  await page.keyboard.press('Space')
  await page.waitForSelector('#scene[data-inspected=Space]')
  await shot('stabilizers')
  await choose('botanical')
  await page.locator('#view [title="Reset view"]').click()
  await page.locator('.inspect-cap').click()
  await page.getByLabel('Key to inspect').selectOption('Enter')
  await page.waitForSelector('#scene[data-inspected=Enter]')
  await shot('leaf')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByLabel('Key to inspect').selectOption('KeyA')
  await page.waitForSelector('#scene[data-inspected=KeyA]')
  await shot('phone-cap')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.locator('.inspect-cap').click()
  await page.waitForSelector('#scene:not([data-inspected])')
  await page.setViewportSize({ width: 1360, height: 850 })
  await route('switch')
  await choose('red')
  await shot('mx')
  await choose('jade')
  await shot('box')
  await route('case')
  await page.locator('#view [title="Low view"]').click()
  await drag(-703, 0)
  await shot('usb')
  await choose('custom')
  await route('layout')
  await choose('full')
  await route('keycaps')
  await choose('yeeti')
  await page.locator('#view [title="Top view"]').click()
  await page.locator('.back-link').click()
  await page.waitForSelector('#dock')
  await shot('yeeti-full')
  assert.equal(loads, 1)
  assert.deepEqual(errors, [])
  console.log('GLB loaded once. Captured cap, socket, stabilizers, switch and port views.')
  await page.route('**/models/library.glb', (route) => route.abort())
  await page.reload()
  await page.waitForSelector('#scene[data-geometry=procedural] canvas')
  console.log('Procedural fallback works when GLB is unavailable')
} finally {
  await browser.close()
  await server.close()
}
