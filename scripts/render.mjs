import './review.mjs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'
const server = await createServer({ server: { host: '127.0.0.1', port: 5189 } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.KEYFAC_BROWSER || 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage()
  await p.route('**/bake.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<main style="width:720px;height:336px"></main>' }),
  )
  await p.goto(server.resolvedUrls.local[0] + 'bake.html')
  mkdirSync('public/previews', { recursive: true })
  const jobs = await p.evaluate(async () => {
    await import('/node_modules/@fontsource-variable/space-grotesk/index.css')
    await document.fonts.load('700 60px "Space Grotesk Variable"')
    const { createScene } = await import('/src/scene.ts')
    const { prepareLibrary } = await import('/src/library.ts')
    if (!(await prepareLibrary())) throw Error('Product renders require GLB geometry')
    const { catalog } = await import('/src/catalog.ts')
    const { defaults, enforce } = await import('/src/model.ts')
    const canvas = document.createElement('canvas')
    const scene = createScene(
      document.querySelector('main'),
      canvas,
      canvas.getContext('webgl2', { alpha: true, antialias: true }),
      true,
    )
    window.draw = (group, item) => {
      const b = enforce({
        ...defaults,
        theme: 'nine',
        layout: group === 'theme' ? 'tenkeyless' : 'arrow',
        ...item.patch,
      })
      scene.build(b)
      return scene.productShot(group)
    }
    return ['switch', 'theme', 'case', 'layout', 'hardware'].flatMap((group) =>
      catalog(group, defaults)
        .filter((i) => i.id !== 'custom')
        .map((i) => [group, i]),
    )
  })
  for (const [group, item] of jobs) {
    const name = group + '-' + item.id
    const targets = process.argv.slice(2)
    if (targets.length && !targets.some((t) => t === name || t === group)) continue
    const src = await p.evaluate(([group, item]) => window.draw(group, item), [group, item])
    writeFileSync('public/previews/' + name + '.webp', Buffer.from(src.split(',')[1], 'base64'))
    console.log(name)
  }
} finally {
  await browser.close()
  await server.close()
}
