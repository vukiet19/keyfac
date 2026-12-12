import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { navigation } from './routes.mjs'
const server = await preview({ preview: { host: '127.0.0.1', port: 4179, strictPort: true } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel: process.env.KEYFAC_BROWSER || 'chrome',
  args: ['--disable-webgl'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 605 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (!r.url().startsWith(url)) errors.push(r.url())
  })
  page.setDefaultTimeout(8000)
  const { open, apply, close } = navigation(page)
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('keyfac.v1')).current)
  const btn = (name) => page.getByRole('button', { name, exact: true })
  const select = (name, value) => page.getByLabel(name, { exact: true }).selectOption(value)
  const panel = async (name) => {
    await page.locator('.trigger').filter({ hasText: name }).click()
    await page.locator('a.browse').waitFor()
  }
  const homeOptions = () => page.locator('.shortlist .option').allTextContents()
  await page.goto(url)
  await panel('Switch')
  assert.equal((await homeOptions()).length, 3)
  assert.ok(!(await homeOptions()).includes('Akko Rosewood'))
  await page.locator('a.browse').click()
  await select('Brand', 'Akko')
  await select('Type', 'Linear')
  await select('Sound', 'Deep')
  await select('Source', 'Modeled')
  assert.equal(await page.locator('.entry').count(), 1)
  await apply('Rosewood')
  await btn('Favorite Rosewood').click()
  await close()
  await page.reload()
  await panel('Switch')
  assert.equal((await homeOptions())[0], 'Akko Rosewood')
  await btn('Unfavorite Rosewood').click()
  assert.ok(!(await homeOptions()).includes('Akko Rosewood'))
  await page.locator('a.browse').click()
  await apply('MX Brown')
  await apply('Rosewood')
  await close()
  await panel('Switch')
  assert.equal((await homeOptions())[0], 'Akko Rosewood')
  await btn('Close options').click()
  await open('Keycaps')
  await page.getByLabel('Search catalog').fill('yeti')
  await apply('Yeeti')
  assert.equal(await page.locator('.editor select').count(), 0)
  await page.getByLabel('Search catalog').fill('')
  await select('Profile editions', 'sa')
  await apply('Laser')
  assert.equal((await state()).profile, 'sa')
  await btn('Favorite Laser').click()
  await btn('Favorites').click()
  assert.equal(await page.locator('.entry').count(), 1)
  await btn('Favorites').click()
  await apply('Custom keycaps')
  await select('Profile', 'xda')
  await page.getByLabel('Alphas', { exact: true }).fill('#a943ef')
  await apply('Olivia')
  assert.equal((await state()).alpha, '')
  await apply('Custom keycaps')
  assert.equal((await state()).alpha, '#a943ef')
  await close()
  await panel('Keycaps')
  assert.ok((await homeOptions()).some((n) => n.includes('LaserSA')))
  await btn('Close options').click()
  await open('Case')
  await apply('Tofu40')
  assert.equal((await state()).layout, 'mini')
  assert.equal(await page.locator('#flat button').count(), 42)
  assert.equal(await page.locator('.editor input').count(), 0)
  await apply('M1W')
  assert.equal(await page.locator('#flat button').count(), 82)
  await apply('Custom case')
  await select('Case profile', 'wide')
  await page.getByLabel('Shell', { exact: true }).fill('#4890af')
  await apply('Neo80')
  assert.equal((await state()).layout, 'tenkeyless')
  assert.notEqual((await state()).shell, '#4890af')
  await apply('Custom case')
  assert.equal((await state()).shell, '#4890af')
  await page.locator('a[href="#/internals"]').click()
  await select('Switch pads', 'ixpe')
  await select('Tape mod', 'triple')
  await select('Wire', 'black')
  await select('PCB thickness', 'thin')
  await select('Mount', 'leaf')
  await btn('Favorite Custom stack').click()
  await apply('Hush')
  await close()
  await panel('Internals')
  await page.locator('.shortlist .option').filter({ hasText: 'Custom stack' }).click()
  assert.equal((await state()).film, 'ixpe')
  assert.equal((await state()).mount, 'leaf')
  await open('Sound')
  await apply('Deep')
  await btn('Favorite Deep').click()
  await page.goBack()
  await page.locator('#dock').waitFor()
  await page.goForward()
  await page.locator('.catalog-head').waitFor()
  assert.equal((await state()).depth, 3.6)
  await page.reload()
  await page.locator('.catalog-head').waitFor()
  assert.equal(await page.locator('.catalog-head h2').innerText(), 'Sound')
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 740 })
    for (const slug of ['switch', 'keycaps', 'case', 'layout', 'internals', 'sound']) {
      await page.locator('a[href="#/' + slug + '"]').click()
      await page.locator('a[aria-current="page"][href="#/' + slug + '"]').waitFor()
      assert.ok(
        await page.evaluate(() =>
          [
            document.documentElement,
            document.querySelector('.page-content'),
            document.querySelector('.page-links'),
          ].every((el) => el.scrollWidth <= el.clientWidth + 1),
        ),
        slug + ' ' + width,
      )
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    'Passed filters, local hot ranking, favorites, custom drafts, fixed editions, mobile widths, history and offline catalog.',
  )
} finally {
  await browser.close()
  await server.close()
}
