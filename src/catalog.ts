import { defaults, layouts, makeBoard, switches, themes, voices, type Build } from './model.ts'
import { adaptedLayout, kits, profiles, setInfo, switchInfo } from './products.ts'
export const routes = {
  case: 'case',
  switch: 'switch',
  theme: 'keycaps',
  layout: 'layout',
  hardware: 'internals',
  sound: 'sound',
}
export type Section = keyof typeof routes
export const labels = {
  switch: 'Switch',
  theme: 'Keycaps',
  case: 'Case',
  layout: 'Layout',
  hardware: 'Internals',
  sound: 'Sound',
}
export type Item = {
  id: string
  title: string
  description: string
  fields: Record<string, string>
  patch: Partial<Build>
}
export const tuning = ['pitch', 'brightness', 'depth', 'gain', 'lube'] as const
export const inside = [
  'plate',
  'mount',
  'stabilizer',
  'wire',
  'foam',
  'film',
  'tape',
  'lining',
  'pcbGauge',
  'pcbFinish',
  'spring',
  'lighting',
  'light',
] as const
export const take = (b: Build, keys: readonly (keyof Build)[]) =>
  Object.fromEntries(keys.map((k) => [k, b[k]])) as Partial<Build>
function preset(
  group: 'hardware' | 'sound',
  id: string,
  title: string,
  description: string,
  patch: Partial<Build>,
): Item {
  return {
    id,
    title,
    description,
    fields: {},
    patch: { ...take(defaults, group === 'sound' ? tuning : inside), ...patch },
  }
}
const stacks = [
  preset('hardware', 'standard', 'Classic', 'Aluminum · O-ring', {}),
  preset('hardware', 'cloud', 'Cloud', 'PC · Gasket · Poron', {
    plate: 'pc',
    mount: 'gasket',
    film: 'poron',
    lining: 'felt',
    foam: 'full',
    stabilizer: 'tx',
    pcbGauge: 'thin',
  }),
  preset('hardware', 'studio', 'Studio', 'FR4 · Gasket · PE', {
    plate: 'fr4',
    mount: 'gasket',
    film: 'pe',
    stabilizer: 'tuned',
    tape: 'single',
  }),
  preset('hardware', 'metal', 'Foundry', 'Brass · Top mount', {
    plate: 'brass',
    mount: 'top',
    wire: 'gold',
    spring: 'heavy',
    foam: 'none',
    stabilizer: 'durock',
  }),
  preset('hardware', 'pulse', 'Pulse', 'Carbon · Leaf spring', {
    plate: 'carbon',
    mount: 'leaf',
    tape: 'double',
    lighting: 'glow',
    spring: 'dual',
    pcbFinish: 'purple',
  }),
  preset('hardware', 'quiet', 'Hush', 'POM · Silicone', {
    plate: 'pom',
    lining: 'silicone',
    film: 'poron',
    stabilizer: 'owl',
    foam: 'full',
    mount: 'gasket',
  }),
]
const sounds = [
  preset('sound', 'default', 'Default', 'Uncolored', {}),
  preset('sound', 'deep', 'Deep', 'Low and rounded', {
    pitch: -1,
    depth: 3.6,
    brightness: -2.5,
    lube: 2,
  }),
  preset('sound', 'pop', 'Pop', 'Punchy attack', { pitch: 0.6, depth: 1.2, brightness: 2.1, lube: 0 }),
  preset('sound', 'soft', 'Soft', 'Gentle transients', { brightness: -4.6, gain: -3, lube: 3 }),
  preset('sound', 'bright', 'Bright', 'Clear highs', { pitch: 1, brightness: 4, depth: -2, lube: 0 }),
  preset('sound', 'warm', 'Warm', 'Balanced low mids', { pitch: -0.4, depth: 2, brightness: -1 }),
]
export const seeds: Record<Section, string[]> = {
  switch: ['black', 'oil', 'brown'],
  theme: ['olivia', 'botanical', 'laser'],
  case: ['rainy', 'neo65', 'tofu'],
  layout: ['arrow', 'function', 'tenkeyless'],
  hardware: ['standard', 'cloud', 'studio'],
  sound: ['default', 'deep', 'pop'],
}
export function catalog(group: Section, b: Build, edition: Build['edition'] = 'original'): Item[] {
  switch (group) {
    case 'hardware':
      return [
        ...stacks,
        { id: 'custom', title: 'Custom stack', description: 'Your last edits', fields: {}, patch: {} },
      ]
    case 'sound':
      return [
        ...sounds,
        { id: 'custom', title: 'Custom sound', description: 'Your last edits', fields: {}, patch: {} },
      ]
    case 'switch':
      return (Object.keys(switches) as Build['switch'][]).map((id) => {
        const { brand, type, tone } = switchInfo(id)
        const source = voices[id] ? 'Modeled' : 'Recorded'
        return {
          id,
          title: switches[id][0],
          description: [brand, type, tone].join(' · '),
          fields: { Brand: brand, Type: type, Sound: tone, Source: source },
          patch: { switch: id },
        }
      })
    case 'layout':
      return (Object.keys(layouts) as Build['layout'][]).map((id) => ({
        id,
        title: layouts[id],
        description: makeBoard(id).keys.length + ' keys',
        fields: {},
        patch: { layout: id },
      }))
    case 'case':
      return [
        {
          id: 'custom',
          title: 'Custom case',
          description: 'Material, shape & colors',
          fields: { Brand: 'Keyfac', Size: layouts[b.layout] },
          patch: { kit: 'custom' },
        },
        ...(Object.keys(kits) as (keyof typeof kits)[]).map((id) => {
          const k = kits[id]
          return {
            id,
            title: k.name,
            description: k.brand + ' · ' + layouts[k.layout] + ' · ' + k.detail,
            fields: { Brand: k.brand, Size: layouts[k.layout] },
            patch: { kit: id, layout: k.layout },
          }
        }),
      ]
    case 'theme':
      return [
        {
          id: 'custom',
          title: 'Custom keycaps',
          description: 'Profile, colors & legends',
          fields: { Brand: 'Keyfac' },
          patch: { capMode: 'custom', edition: 'original' },
        },
        ...(Object.keys(themes) as Build['theme'][]).map((id) => {
          const k = setInfo(id),
            p = edition === 'original' ? k.profile : edition
          const variant = p === k.profile && !adaptedLayout(id, b.layout, b.kit) ? '' : ' · Adapted'
          return {
            id: edition === 'original' ? id : id + '-' + edition,
            title: themes[id][0],
            description: k.brand + ' · ' + profiles[p] + ' · ' + k.material.toUpperCase() + variant,
            fields: { Brand: k.brand },
            patch: { theme: id, capMode: 'fixed' as const, edition },
          }
        }),
      ]
  }
}
export function activeId(group: Section, b: Build): string {
  if (group === 'theme')
    return b.capMode === 'custom'
      ? 'custom'
      : b.theme + (b.edition === 'original' ? '' : '-' + b.edition)
  if (group === 'hardware' && b.kit !== 'custom') return 'stock'
  if (group === 'case') return b.kit
  if (group === 'switch' || group === 'layout') return b[group]
  return (
    catalog(group, b).find(({ patch }) =>
      Object.entries(patch).every(([key, value]) => b[key as keyof Build] === value),
    )?.id ?? 'custom'
  )
}
export function itemName(item: Item) {
  const brand = item.fields.Brand
  return brand && item.id !== 'custom' && !item.title.startsWith(brand + ' ')
    ? brand + ' ' + item.title
    : item.title
}
export function partName(group: Section, b: Build) {
  if (group === 'hardware' && b.kit !== 'custom') return 'Stock · ' + b.plate.toUpperCase()
  const id = activeId(group, b)
  const item = catalog(group, b, b.edition).find((i) => i.id === id)
  return item ? itemName(item) : 'Custom'
}
export function preferences(warn: (text: string) => void) {
  const key = 'keyfac.picks.v1'
  const favorites = new Set<string>(),
    counts = new Map<string, number>()
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}')
    if (Array.isArray(saved?.favorites))
      for (const id of saved.favorites) if (typeof id === 'string') favorites.add(id)
    for (const [id, value] of Object.entries(saved?.counts ?? {}))
      if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) counts.set(id, value)
  } catch {
    /* The studio still works in memory. */
  }
  function save() {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ favorites: [...favorites], counts: Object.fromEntries(counts) }),
      )
    } catch {
      warn('Favorites and history are available for this session only.')
    }
  }
  const has = (g: Section, id: string) => favorites.has(g + ':' + id)
  const usage = (g: Section, id: string) => counts.get(g + ':' + id) ?? 0
  return {
    has,
    usage,
    toggle(g: Section, id: string) {
      const k = g + ':' + id
      if (favorites.has(k)) favorites.delete(k)
      else favorites.add(k)
      save()
    },
    record(g: Section, id: string) {
      counts.set(g + ':' + id, usage(g, id) + 1)
      save()
    },
    quick(g: Section, b: Build) {
      const items = catalog(g, b)
      if (g === 'theme')
        for (const p of Object.keys(profiles) as Build['profile'][])
          items.push(...catalog(g, b, p).slice(1))
      const fav = items.filter((i) => has(g, i.id))
      const hot = items
        .filter((i) => !has(g, i.id) && usage(g, i.id) >= 2)
        .sort((a, c) => usage(g, c.id) - usage(g, a.id))
        .slice(0, 3)
      const suggested = seeds[g]
        .flatMap((id) => items.filter((i) => i.id === id && !has(g, id) && !hot.includes(i)))
        .slice(0, 3 - hot.length)
      return { fav, hot, suggested }
    },
  }
}
