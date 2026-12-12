import { chromium, firefox, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4177, strictPort: true } })
const url = server.resolvedUrls.local[0]
try {
  for (const [engine, device] of [
    [firefox],
    [webkit],
    [webkit, 'iPhone 13'],
    [chromium, 'Pixel 5'],
    [chromium],
  ]) {
    const id = device || engine.name()
    let browser
    try {
      browser = await engine.launch(
        engine === chromium
          ? {
              channel: process.env.KEYFAC_BROWSER || 'chrome',
              args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
            }
          : {},
      )
      const page = await browser.newPage(
        device ? devices[device] : { viewport: { width: 1152, height: 720 } },
      )
      const failures = []
      page.on('pageerror', (e) => failures.push(e.message))
      page.setDefaultTimeout(15000)
      await page.addInitScript(() => {
        // Observe the studio compressor in the test page. Never request microphone access.
        if (typeof AudioContext === 'undefined') {
          const original = HTMLMediaElement.prototype.play
          window.clips = []
          HTMLMediaElement.prototype.play = function () {
            const clip = { url: this.src, playing: false, paused: false, at: this.currentTime }
            window.clips.push(clip)
            this.addEventListener('playing', () => {
              clip.playing = true
              clip.started = performance.now()
            })
            this.addEventListener('pause', () => {
              clip.paused = true
              clip.elapsed = performance.now() - clip.started
            })
            return original.call(this)
          }
          return
        }
        const original = AudioContext.prototype.createDynamicsCompressor
        AudioContext.prototype.createDynamicsCompressor = function () {
          const limiter = original.call(this)
          const analyser = this.createAnalyser()
          analyser.fftSize = 16384
          limiter.connect(analyser)
          window.meter = { ctx: this, analyser, peak: 0 }
          const data = new Float32Array(analyser.fftSize)
          setInterval(() => {
            analyser.getFloatTimeDomainData(data)
            for (const sample of data) window.meter.peak = Math.max(window.meter.peak, Math.abs(sample))
          }, 40)
          return limiter
        }
      })
      await page.goto(url)
      await page.waitForSelector('canvas,#flat button')
      await page.waitForFunction(() => document.querySelector('#audio').textContent === '')
      const gl = await page.locator('canvas').isVisible()
      const keyboard = gl ? page.locator('canvas') : page.locator('[data-code=KeyA]')
      if (device) await keyboard.tap()
      else await page.keyboard.press('a')
      let signal
      if (await page.evaluate(() => !!window.clips)) {
        await page.waitForFunction(
          () => window.clips.length === 2 && window.clips.every((c) => c.playing && c.paused),
        )
        const clips = await page.evaluate(() => window.clips)
        assert.ok(clips[0].url.endsWith('/sounds/black-pbt.mp3'))
        assert.ok(clips[1].at > clips[0].at)
        assert.ok(clips.every((c) => c.elapsed > 0 && c.elapsed < 1500))
        signal = { path: 'HTML media', offsets: clips.map((c) => c.at) }
      } else {
        await page.waitForFunction(() => window.meter?.peak > 0.0001)
        signal = await page.evaluate(() => {
          const { ctx, peak } = window.meter
          return {
            peak,
            sampleRate: ctx.sampleRate,
            baseMs: ctx.baseLatency == null ? null : ctx.baseLatency * 1000,
            outputMs: ctx.outputLatency == null ? null : ctx.outputLatency * 1000,
          }
        })
        assert.ok(signal.peak < 1)
      }
      await page.locator('.trigger').filter({ hasText: 'Keycaps' }).click()
      await page.locator('a.browse').click()
      await page.getByRole('button', { name: 'Apply Custom keycaps', exact: true }).click()
      await page.getByLabel('Profile', { exact: true }).selectOption('dsa')
      await page.locator('.back-link').click()
      await page.locator('#dock').waitFor()
      await page.reload()
      await page.waitForSelector('canvas,#flat button')
      assert.equal(
        await page.evaluate(() => JSON.parse(localStorage.getItem('keyfac.v1')).current.profile),
        'dsa',
      )
      assert.deepEqual(failures, [])
      console.log(id, browser.version(), gl ? 'WebGL' : '2D', JSON.stringify(signal))
    } catch (error) {
      console.error(
        id,
        error.message,
        await browser
          ?.contexts()[0]
          ?.pages()[0]
          ?.evaluate(() => [
            document.querySelector('#audio')?.textContent,
            window.meter?.ctx.state,
            window.meter?.peak,
            window.clips,
          ])
          .catch(() => {}),
      )
      process.exitCode = 1
    } finally {
      await browser?.close()
    }
  }
} finally {
  await server.close()
}
