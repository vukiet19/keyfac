import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { defaults } from '../src/model.ts'

const server = await preview({ preview: { host: '127.0.0.1', port: 4188, strictPort: true } })
mkdirSync('.audit', { recursive: true })
try {
  for (const mode of ['native', 'software']) {
    const browser = await chromium.launch({
      channel: process.env.KEYFAC_BROWSER || 'chrome',
      args:
        mode === 'software'
          ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
          : ['--use-angle=d3d11'],
    })
    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
      })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      const current = { ...defaults, layout: 'full', kit: 'custom', theme: 'yeeti' }
      await page.addInitScript((b) => {
        b.case = location.search.includes('acrylic') ? 'acrylic' : 'aluminum'
        localStorage.setItem('keyfac.v1', JSON.stringify({ current: b, saved: [] }))
      }, current)
      const url = server.resolvedUrls.local[0]
      await page.goto(url)
      const stage = page.locator('#scene[data-geometry=glb] canvas')
      await stage.waitFor({ timeout: 20000 })
      const adapter = await stage.evaluate((canvas) => {
        const gl = canvas.getContext('webgl2'),
          ext = gl.getExtension('WEBGL_debug_renderer_info')
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unidentified adapter'
      })
      console.log(mode, adapter)
      const screenshot = async (name, crop) => {
        await page.waitForTimeout(400)
        await page.screenshot({ path: '.audit/' + mode + '-' + name + '.png', clip: crop })
      }
      await page.locator('#view [title="Top view"]').click()
      const box = await stage.boundingBox()
      const { x, y, width, height } = box
      await screenshot('pad', {
        x: x + width * 0.64,
        y: y + height * 0.12,
        width: width * 0.34,
        height: height * 0.75,
      })
      await page.goto(url + '?acrylic')
      await stage.waitFor()
      // Zero azimuth, then 0.83 - 21 and 23 CSS pixels at 0.005 rad per pixel.
      const px = x + width * 0.5,
        py = y + height * 0.48
      await page.mouse.move(px, py)
      await page.mouse.down()
      await page.mouse.move(px + 24, py - 21)
      await screenshot('above', box)
      await page.mouse.move(px + 24, py - 23)
      await page.mouse.up()
      await screenshot('below', box)
      assert.deepEqual(errors, [])
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
