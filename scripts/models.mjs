import './review.mjs'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { defaults, dimensions, enforce } from '../src/model.ts'
import { kits, acaHeights, profileHeights } from '../src/products.ts'

mkdirSync('.audit', { recursive: true })
mkdirSync('public/models', { recursive: true })
const executable =
  process.env.BLENDER ||
  [
    join(homedir(), 'Blender52', 'blender-5.2.3-windows-x64', 'blender.exe'),
    'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe',
  ].find(existsSync) ||
  'blender'
const cases = Object.fromEntries(
  Object.keys(kits).map((kit) => {
    const { w, d, board, port, angle, radius } = dimensions(enforce({ ...defaults, kit }))
    return [
      kit,
      {
        w: w * 19.05,
        d: d * 19.05,
        inside: [board.width * 19.05 + 1.7, board.height * 19.05 + 1.7],
        port: port * 19.05,
        angle,
        radius: radius * 19.05,
      },
    ]
  }),
)
writeFileSync('.audit/inputs.json', JSON.stringify({ cases, profileHeights, acaHeights }))
const run = spawnSync(
  executable,
  [
    '--background',
    '--factory-startup',
    '--disable-autoexec',
    '--python-exit-code',
    '1',
    '--python',
    'scripts/blender/library.py',
  ],
  { stdio: 'inherit' },
)
if (run.error) throw run.error
if (run.status !== 0) process.exit(run.status || 1)
await import('./audit-models.mjs')
