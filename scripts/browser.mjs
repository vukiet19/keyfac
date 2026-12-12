import { navigation } from './routes.mjs'
import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 4174, strictPort: true } })
const url = server.resolvedUrls.local[0]
const errors = []
await mkdir('.audit', { recursive: true })
async function open(gl = true, options = {}) {
  const browser = await chromium.launch({
    channel: process.env.KEYFAC_BROWSER || 'chrome',
    args: gl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--disable-webgl'],
  })
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    ...options,
  })
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (request) => {
    if (!request.url().startsWith(url) && !request.url().startsWith('blob:')) errors.push(request.url())
  })
  await page.addInitScript(() => {
    window.notes = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when, offset, length) {
      window.notes.push({ when, offset, length, seconds: this.buffer.duration })
      return start.apply(this, arguments)
    }
  })
  return { browser, page }
}
function controls(page) {
  const button = (name) => page.getByRole('button', { name, exact: true })
  const { pick } = navigation(page)
  const ready = () => page.waitForFunction(() => document.querySelector('#audio').textContent === '')
  const played = () => page.evaluate(() => window.notes)
  return { button, pick, ready, played }
}
async function integration() {
  const { browser, page } = await open()
  try {
    const { button, pick, ready, played } = controls(page)
    await page.goto(url)
    await page.waitForSelector('canvas')
    await ready()
    await page.keyboard.down('a')
    await page.keyboard.down('a')
    await page.keyboard.up('a')
    await page.waitForFunction(() => window.notes.length >= 2)
    assert.equal((await played()).length, 2)
    await page.locator('#scene canvas').click()
    assert.equal((await played()).length, 4)
    const initial = await page.locator('#scene canvas').screenshot()
    await button('Top view').click()
    await page.waitForTimeout(150)
    assert.ok(!initial.equals(await page.locator('#scene canvas').screenshot()))
    await button('Zoom in').click()
    await button('Zoom out').click()
    await button('Reset view').click()
    await page.mouse.move(65, 150)
    await page.mouse.down()
    await page.mouse.move(175, 203, { steps: 4 })
    await page.mouse.up()
    await page.waitForTimeout(100)
    assert.ok(!initial.equals(await page.locator('#scene canvas').screenshot()))
    await button('Reset view').click()
    await pick('Case', 'Custom case')
    for (const [name, duration] of [
      ['MX Red', 47],
      ['MX Brown', 39.27],
      ['MX Blue', 51.71],
      ['Topre Purple', 97.72],
      ['EG Oreo', 25.55],
      ['MX Black', 40.76],
    ]) {
      const count = (await played()).length
      await pick('Switch', name)
      await ready()
      await page.waitForFunction((n) => window.notes.length === n + 2, count)
      assert.ok(Math.abs((await played()).at(-1).seconds - duration) < 0.08, name)
    }
    for (const item of ['60%', '75%', 'TKL', 'Full size', '65%']) await pick('Layout', item)
    for (const item of ['Acrylic', 'Polymer', 'Walnut']) await pick('Case', item)
    for (const item of ['Sorbet', 'Deep sea', 'Glacier', 'After dark', 'Matcha'])
      await pick('Keycaps', item)
    const { open: go, apply, close } = navigation(page)
    await go('Keycaps')
    await apply('Custom keycaps')
    await button('ABS').click()
    await close()
    await go('Internals')
    await button('Full').click()
    await close()
    await go('Sound')
    await page.getByRole('slider', { name: 'Pitch' }).press('ArrowRight')
    await close()
    await button('Mute').click()
    await button('Unmute').click()
    await button('Save build').click()
    await page.getByLabel('Build name').fill('First board')
    await page.locator('dialog .primary').click()
    await page.reload()
    await page.waitForSelector('canvas')
    await ready()
    await page.keyboard.press('b')
    await page.waitForFunction(() => window.notes.length >= 2)
    assert.ok(Math.abs((await played()).at(-1).seconds - 54.25) < 0.1)
    await pick('Case', 'Aluminum')
    await button('My builds').click()
    await page.locator('.load').filter({ hasText: 'First board' }).click()
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.getItem('keyfac.v1')).current.case),
      'wood',
    )
    await button('My builds').click()
    const downloading = page.waitForEvent('download')
    await button('Export current').click()
    const file = await downloading
    const raw = await readFile(await file.path(), 'utf8')
    const preset = JSON.parse(raw)
    assert.equal(preset.build.pitch, 0.1)
    assert.equal(preset.build.foam, 'full')
    const picker = page.locator('input[type=file]')
    const upload = async (text) =>
      picker.setInputFiles({
        name: 'build.json',
        mimeType: 'application/json',
        buffer: Buffer.from(text),
      })
    await upload('{"bad":1}')
    await page.locator('.warning').filter({ hasText: 'valid' }).waitFor()
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.getItem('keyfac.v1')).current.case),
      'wood',
    )
    preset.build.theme = 'dusk'
    preset.build.capMode = 'fixed'
    await upload(JSON.stringify(preset))
    await page.locator('dialog').waitFor({ state: 'hidden' })
    assert.match(await page.locator('#dock').innerText(), /After dark/)
    await button('My builds').click()
    page.once('dialog', (d) => d.accept())
    await button('Delete First board').click()
    assert.equal(await page.locator('.saved').count(), 0)
    await button('Close').click()
    await button('Help').focus()
    const before = (await played()).length
    await page.keyboard.press('Enter')
    assert.ok(await page.locator('dialog').isVisible())
    assert.equal((await played()).length, before)
    await page.keyboard.press('Escape')
    await button('Play demo').click()
    await page.waitForFunction((n) => window.notes.length >= n + 28, before)
    await button('Play demo').waitFor()
    console.log('Pass: presses, camera, all parts, tuning, presets, JSON, focus and demo')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.waitForSelector('canvas')
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [320, 680],
    ]) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(300)
      await page.screenshot({ path: '.audit/studio-' + width + '.png', fullPage: true })
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll('nav button,.trigger,.demo,#view button')].every((button) => {
              const box = button.getBoundingClientRect()
              return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight + 1
            }),
        ),
        'viewport ' + width,
      )
    }
    console.log('Pass: responsive workspace at five widths')
  } finally {
    await browser.close()
  }
}
async function delays() {
  const { browser, page } = await open(false)
  try {
    const { pick, ready, played } = controls(page)
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw Error('blocked')
        },
      }),
    )
    let releaseBlack, releaseRed
    const black = new Promise((resolve) => {
      releaseBlack = resolve
    })
    const red = new Promise((resolve) => {
      releaseRed = resolve
    })
    await page.route('**/black-pbt.mp3', async (r) => {
      await black
      await r.continue()
    })
    await page.route('**/red-abs.mp3', async (r) => {
      await red
      await r.continue()
    })
    await page.goto(url)
    await page.waitForSelector('#flat button')
    await page.keyboard.press('q')
    assert.equal((await played()).length, 0)
    releaseBlack()
    await page.waitForFunction(() => window.notes.length === 2)
    const [down, up] = await played()
    assert.ok(up.when > down.when && up.offset > down.offset)
    await page.locator('[data-code=Space]').click()
    assert.equal((await played()).length, 4)
    const response = page.waitForResponse('**/red-abs.mp3')
    await pick('Switch', 'MX Red')
    await pick('Switch', 'MX Blue')
    await ready()
    releaseRed()
    await response
    await page.waitForTimeout(500)
    await page.keyboard.press('b')
    assert.ok(Math.abs((await played()).at(-1).seconds - 51.71) < 0.1)
    assert.equal((await played()).length, 8)
    console.log('Pass: cold tap, stale response, blocked storage and 2D fallback')
  } finally {
    await browser.close()
  }
}
async function touch() {
  const { browser, page } = await open(true, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  try {
    const { button, ready, played } = controls(page)
    await page.goto(url)
    await page.waitForSelector('canvas')
    await ready()
    const canvas = page.locator('#scene canvas')
    assert.ok(
      await canvas.evaluate(
        (el) =>
          el.clientWidth === el.parentElement.clientWidth &&
          el.clientHeight === el.parentElement.clientHeight,
      ),
      'High-DPI canvas must fit its touch surface',
    )
    await canvas.tap()
    await page.waitForFunction(() => window.notes.length === 2)
    await page.locator('.trigger').filter({ hasText: 'Sound' }).tap()
    await page.locator('a.browse').tap()
    await page.locator('.editor input[aria-label="Volume"]').waitFor()
    await page.locator('a[href="#/internals"]').tap()
    await button('Use Custom case').tap()
    await button('Full').tap()
    await navigation(page).close()
    await button('Save build').tap()
    await page.getByLabel('Build name').fill('Mobile')
    await page.locator('dialog .primary').tap()
    await button('My builds').tap()
    assert.ok(await page.locator('.load').isVisible())
    assert.equal((await played()).length, 2)
    console.log('Pass: touch input, phone controls and dialog isolation')
  } finally {
    await browser.close()
  }
}
try {
  await integration()
  await touch()
  await delays()
  assert.deepEqual(errors, [])
  console.log('Pass: no external requests or uncaught exceptions')
} finally {
  await server.close()
}
