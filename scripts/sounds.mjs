import { execFileSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const revision = 'd9192e34885dc8700806361301d0d4c3ccf3382b'
const source = 'https://raw.githubusercontent.com/hainguyents13/mechvibes/' + revision + '/soundpacks/'
const dest = 'public/sounds'
await mkdir(dest, { recursive: true })
await mkdir('.audit/raw', { recursive: true })
async function fetchFile(path) {
  const response = await fetch(source + path, { signal: AbortSignal.timeout(60000) })
  if (!response.ok) throw new Error(path + ' ' + response.status)
  return response
}
await writeFile(join(dest, 'LICENSE.txt'), (await (await fetchFile('LICENSE')).text()).trimEnd() + '\n')
const packs = [
  'black-pbt',
  'black-abs',
  'brown-pbt',
  'brown-abs',
  'blue-pbt',
  'blue-abs',
  'red-abs',
  'topre',
  'oreo',
]
for (const pack of packs) {
  const folder = { topre: 'topre-purple-hybrid-pbt', oreo: 'eg-oreo' }[pack] ?? 'cherrymx-' + pack
  const path = 'keyboard/' + folder + '/'
  const config = await (await fetchFile(path + 'config.json')).json()
  const raw = '.audit/raw/' + pack + '.ogg'
  await writeFile(raw, new Uint8Array(await (await fetchFile(path + config.audio_file)).arrayBuffer()))
  const output = join(dest, pack + '.mp3')
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-i',
    raw,
    '-map_metadata',
    '-1',
    '-ac',
    '1',
    '-ar',
    '44100',
    '-b:a',
    '128k',
    output,
  ])
  const seconds = Number(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      output,
    ]),
  )
  const slices = {}
  for (const [code, { timing }] of Object.entries(config.definitions)) {
    if (timing.length !== 2 || timing.some(([a, b]) => a < 0 || b <= a || b > seconds * 1000 + 1)) {
      throw new Error(pack + ' ' + code + ' ' + JSON.stringify(timing) + ' ' + seconds)
    }
    slices[code] = timing
  }
  await writeFile(join(dest, pack + '.json'), JSON.stringify(slices) + '\n')
  console.log(pack, seconds, 's', Object.keys(slices).length, 'keys')
}
