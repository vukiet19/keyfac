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
  neo65: [
    solid('Green', '#254746', '#c7a454'),
    solid('Black', '#222329', '#c7a454'),
    solid('Navy', '#0c3351', '#c7a454'),
    solid('Purple', '#3a2c43', '#c7a454'),
    solid('Red', '#802d2a', '#c7a454'),
    solid('Silver', '#c5c5c6', '#c7a454'),
    solid('Babyblue', '#9bb5c1', '#c7a454'),
    solid('Champagne', '#b9a18b', '#c7a454'),
    solid('Chestnut', '#785d56', '#c7a454'),
    solid('Grey', '#545255', '#c7a454'),
    solid('Spray-coated Cream', '#dac9ba', '#c7a454'),
    solid('Spray-coated Retro White', '#b6b2ab', '#c7a454'),
    solid('E-coated White', '#ecebee', '#c7a454'),
  ],
  zoom: [
    solid('Blush Pink', '#dfb9c1', '#d4b477'),
    solid('Black', '#25252b', '#d4b477'),
    solid('GT Silver', '#b4b6b6', '#d4b477'),
    solid('Orange', '#ec712a', '#d4b477'),
  ],
  neo60core: [
    solid('Anodized Teal', '#00666a', '#bc8050'),
    solid('Anodized Grey-gold', '#998476', '#d3b374'),
    solid('Anodized Silver', '#c3c5c7', '#d4bc86'),
    solid('Spray-coated Nebula', '#24212f', '#c28048'),
  ],
  neo75cu: [
    solid('Anodized Silver', '#c3c5c7', '#b6b5b4'),
    solid('Anodized Black', '#27282e', '#27282e'),
    solid('Anodized Burgundy', '#761833', '#761833'),
    solid('Anodized Green', '#234637', '#234637'),
    solid('Anodized Grey', '#53555b', '#53555b'),
    solid('Anodized Purple', '#50376d', '#50376d'),
    solid('Anodized Grey-gold', '#998476', '#998476'),
    solid('Anodized Navy', '#173456', '#173456'),
  ],
  impact: [
    solid('Ultra Black', '#20212a', '#222431'),
    solid('Pro Sunset', '#fff0eb', '#e3b8a8'),
    solid('Pro Forest', '#d7dfb5', '#b2ba95'),
    solid('Standard Mist', '#e0e3ea', '#becbd9'),
  ],
  aurora: [
    solid('Ultra Blue', '#92cdea', '#bbc5cf'),
    solid('Ultra Purple', '#d9b4eb', '#c4bdd5'),
    solid('Pro Black', '#222329', '#91908a'),
    solid('Pro Silver', '#d5d6dc', '#b7bac1'),
    solid('Pro Warm Silver', '#e4c8c1', '#546da2'),
  ],
  m1v5: [solid('White', '#f4f3f2', '#f4f3f2'), solid('Black', '#24242a', '#24242a')],
  wd75: [solid('Walnut', '#865339', '#714832')],
  al75: [solid('Silver', '#c8c9cd', '#bebfc3'), solid('Black', '#26272c', '#26272c')],
  sk71: [
    solid('Black', '#24232b', '#d9dce2'),
    solid('White', '#eeedeb', '#454549'),
    solid('Silver Gray', '#7d8389', '#9a9fa6'),
    solid('Desert', '#b0a08b', '#857f77'),
  ],
  v1tray: [
    solid('Anodized Black', '#202127', '#24242a'),
    solid('Anodized Purple', '#b683c1', '#b683c1'),
    solid('Anodized Red', '#ab2422', '#ab2422'),
    solid('Electrophoresis Green', '#50c8bb', '#50c8bb'),
    solid('Electrophoresis White', '#f1efee', '#f1efee'),
    solid('Electrophoresis Pink', '#edd1d4', '#edd1d4'),
  ],
  hollow: [
    solid('Electrophoresis White', '#f2f3f4', '#ecebee'),
    solid('Anodized Black', '#26262b', '#26262b'),
    solid('Anodized Red', '#a62822', '#a62822'),
    solid('Electrophoresis Peach Blossom Pink', '#e6afa6', '#e6afa6'),
  ],
  d0110: [solid('Beige', '#ded3b4', '#decfb2'), solid('Black', '#28272e', '#28272e')],
  zen65: [
    solid('Ultra White Gold', '#f4eedd', '#e4dbbd'),
    solid('Ultra Black', '#22232a', '#d0a083'),
    solid('Ultra Silver', '#c5c7cd', '#c3c6ce'),
    solid('Ultra Warm Silver', '#b3a29d', '#cfa69e'),
    solid('Ultra Red', '#b52b36', '#e4af89'),
    solid('Ultra Pink Gold', '#edbac6', '#e7ddc7'),
  ],
  tofu40: [
    solid('Silver', '#b0bac7'),
    solid('Purple', '#8278ab', '#b9bcca'),
    solid('White', '#f4f2ec', '#efede6'),
  ],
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
