import { enforce, defaults, parseBuild, type Build } from './model.ts'

export type Preset = { name: string; build: Build }
const key = 'keyfac.v1'
export function readState(): { current: Build; saved: Preset[]; error?: string } {
  try {
    const data = localStorage.getItem(key)
    if (!data) return { current: enforce({ ...defaults, kit: 'neo65' }), saved: [] }
    const { current, saved } = JSON.parse(data)
    if (!Array.isArray(saved) || saved.length > 32) throw Error()
    return {
      current: parseBuild(current),
      saved: saved.map((item) => {
        if (typeof item.name !== 'string' || item.name.length > 48) throw Error()
        return { name: item.name, build: parseBuild(item.build) }
      }),
    }
  } catch {
    return {
      current: { ...defaults },
      saved: [],
      error: 'Local settings unavailable. You can still export a build.',
    }
  }
}
export function store(current: Build, saved: Preset[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ current, saved }))
    return true
  } catch {
    return false
  }
}
export async function readFile(file: File) {
  if (file.size > 16384) throw Error('File too large')
  const data = JSON.parse(await file.text())
  if (data.format !== 'keyfac' || data.version !== 1) throw Error('Unsupported file')
  return parseBuild(data.build)
}
export function download(build: Build) {
  const file = new Blob([JSON.stringify({ format: 'keyfac', version: 1, build }, null, 2)], {
    type: 'application/json',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'keyfac-' + build.theme + '-' + build.layout + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
