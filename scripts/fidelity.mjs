import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const server = await preview({ preview: { host: '127.0.0.1', port: 4181, strictPort: true } })
const browser = await chromium.launch({
  channel: process.env.KEYFAC_BROWSER || 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  mkdirSync('.audit', { recursive: true })
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  p.setDefaultTimeout(15000)
  const url = server.resolvedUrls.local[0]
  const shot = async (name) => {
    await p.mouse.move(1, 1)
    await p.waitForTimeout(480)
    await p.screenshot({ path: '.audit/' + name + '.png' })
  }
  const canvas = p.locator('#scene canvas')
  // Keep the WebGL color buffer for direct pixel reads. CSS shadows and controls
  // are deliberately checked by bounding box, outside the renderer.
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, options) {
      return get.call(
        this,
        type,
        type === 'webgl2' ? { ...options, preserveDrawingBuffer: true } : options,
      )
    }
  })
  await p.goto(url)
  await canvas.waitFor()
  await p.evaluate(() => document.fonts.ready)
  await shot('studio')
  const area = p.locator('#scene')
  for (const [width, height] of [
    [1440, 900],
    [1280, 605],
    [375, 780],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(540)
    const bounds = await area.boundingBox()
    const capture = () =>
      canvas.evaluate(async (c) => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        return c.toDataURL()
      })
    const before = await capture()
    assert.ok(before.length > 15000)
    assert.equal(await p.locator('.trigger').first().locator('small').textContent(), 'Case')
    for (const group of ['Case', 'Switch', 'Keycaps', 'Layout', 'Internals', 'Sound']) {
      const trigger = p.locator('.trigger').filter({ hasText: group })
      await trigger.click()
      await p.locator('#options').waitFor()
      const panel = await p.locator('#options').boundingBox()
      assert.deepEqual(await area.boundingBox(), bounds)
      assert.ok(panel.y >= bounds.y + bounds.height - 1, group + ' overlaps stage')
      await p.mouse.move(1, 1)
      const after = await capture()
      assert.ok(before === after, group + ' changed the WebGL buffer at ' + width)
      if (width === 375 && group === 'Case') {
        const row = await p.locator('.shortlist').first().boundingBox()
        assert.ok(row.y >= panel.y && row.y + row.height <= panel.y + panel.height)
        assert.ok(row.x >= panel.x && row.x + row.width <= panel.x + panel.width)
      }
      if (group === 'Case') await shot('options-' + width)
      await p.getByRole('button', { name: 'Close options' }).click()
    }
    console.log('Six pixel-stable dock openings at', width)
  }
  const route = async (name) => {
    await p.goto(url + '#/' + name)
    await p.locator('a[aria-current="page"][href="#/' + name + '"]').waitFor()
  }
  await route('switch')
  await shot('switch-mobile')
  await p.setViewportSize({ width: 1440, height: 900 })
  assert.ok(await p.locator('[data-item=lekker] .choose').isDisabled())
  await p.locator('[data-item=jade] .choose').click()
  await shot('switch')
  await route('case')
  await p.locator('[data-item=rainy] .choose').click()
  await shot('kits')
  await p.getByTitle('Underside', { exact: true }).click()
  await shot('underside')
  await route('keycaps')
  await p.locator('[data-item=yeeti] .choose').click()
  await shot('keycaps')
  await route('layout')
  assert.equal(await p.locator('.choose').count(), 0)
  await route('internals')
  assert.equal(await p.locator('.editor select').count(), 0)
  await p.getByRole('button', { name: 'Use Custom case' }).click()
  assert.ok((await p.locator('.editor select').count()) > 0)
  await shot('assembly-new')
  assert.deepEqual(errors, [])
  console.log('Switch inspection, kit guards, unlock and visual captures passed')
} finally {
  await browser.close()
  await server.close()
}
