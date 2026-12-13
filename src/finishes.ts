// Estimated sRGB under studio lighting. First entry is the legacy/default finish.
type Finish = { id: string; name: string; shell: string; weight?: string; glass?: 'mirror' | 'gradient' }
const colors: Record<string, string> = {
  'Anodized Black': '#27282e',
  'Anodized Silver': '#c3c5c7',
  'Anodized Navy': '#173456',
  'Anodized Teal': '#00666a',
  'Anodized Grey-gold': '#998476',
  'Anodized Grey': '#53555b',
  'Anodized Burgundy': '#761833',
  'Anodized Red': '#bc1e2e',
  'Anodized Purple': '#50376d',
  'Spray-coated Retro White': '#e3dccb',
  'Spray-coated Greige': '#b9ab98',
  'Spray-coated Nebula': '#24212f',
  'Anodized Slate Blue': '#425f80',
  'Anodized Taupe Grey': '#82766e',
  'Anodized Mont Blanc': '#c4b9a8',
}
const cu = ['Anodized Teal', 'Anodized Black', 'Anodized Silver']
const warm = ['Anodized Grey-gold', 'Anodized Burgundy', 'Spray-coated Retro White']
const copper = (names: string[]) => names.map((name) => ({ name, shell: colors[name] }))
const solid = (name: string, shell: string, weight?: string) => ({ name, shell, weight })
const mirror = '#c3c7d1'
const entries: Record<string, Omit<Finish, 'id'>[]> = {
  nut: [
    solid('Electrophoresis White', '#e6e4dd', '#b4a899'),
    solid('Electrophoresis Creamy White', '#eee1cd', '#b4a899'),
    solid('Electrophoresis Pink', '#ebb7ba', '#b4a899'),
    solid('Anodized Red', '#bd3436', '#b4a899'),
    solid('Anodized Silver', '#c1c5cc', '#585e65'),
    solid('Anodized Black', '#292a30', '#585e65'),
  ],
  neo60cu: copper([
    ...cu,
    ...warm,
    'Anodized Navy',
    'Anodized Grey',
    'Anodized Red',
    'Anodized Purple',
    'Spray-coated Greige',
    'Spray-coated Nebula',
  ]),
  neo65cu: copper([...cu, ...warm, 'Anodized Slate Blue']),
  neo80cu: copper(['Anodized Slate Blue', ...cu, 'Anodized Taupe Grey', 'Anodized Mont Blanc']),
  rainy: [
    { ...solid('Anodized Black', '#27282e'), glass: 'gradient' },
    { ...solid('Anodized Silver', '#c4c7ce', mirror), glass: 'mirror' },
    { ...solid('Electro White', '#f7f6ee', mirror), glass: 'mirror' },
    { ...solid('Electro Blue', '#a4c9ea'), glass: 'gradient' },
    { ...solid('Electro Pink', '#f0c7d2', mirror), glass: 'mirror' },
  ],
  wave: [
    solid('Pro Blue', '#8dabb9', mirror),
    solid('Pro Black', '#25282f', '#34343b'),
    solid('Pro Pink', '#f9c8c5', mirror),
    solid('Pro Red', '#aa2535', '#c5a063'),
    solid('Pro Silver', '#c4c5c9', mirror),
    solid('Pro White', '#f0eee8', mirror),
  ],
  tofu: [
    solid('E-coating Purple', '#7d729e'),
    solid('Anodized Black', '#232329'),
    solid('E-coating White', '#f3f3ee'),
    solid('Anodized Dark Blue', '#193361'),
    solid('Anodized Silver', '#c5c7cb'),
    solid('Anodized Gray', '#585c62'),
    solid('E-coating Orange', '#e58039'),
    solid('Anodized Green', '#325446'),
    solid('Anodized Maroon', '#79363b'),
    solid('E-coating Pink', '#f9cada'),
  ],
}
export const finishes: Record<string, Finish[]> = Object.fromEntries(
  Object.entries(entries).map(([kit, list]) => [
    kit,
    list.map((f) => ({ ...f, id: kit + '-' + f.name.toLowerCase().replaceAll(' ', '-') })),
  ]),
)
export const finishNames: Record<string, string> = {
  default: 'Original',
  ...Object.fromEntries(
    Object.values(finishes)
      .flat()
      .map((f) => [f.id, f.name]),
  ),
}
export function selectedFinish(kit: string, id: string) {
  const list = finishes[kit]
  return list?.find((f) => f.id === id) ?? list?.[0]
}
