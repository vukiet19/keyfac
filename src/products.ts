import { newSwitches } from './expansion.ts'
// Retail photos load only after an explicit request. Source pages remain accessible if a host changes.
export const photos: Record<string, { page: string; photo: string }> = {
  timeline: {
    page: 'https://akkogear.eu/products/timeline-keycap-set-151-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Akko-MonsGeek-Timeline-Keycap-Set-151-Keys.png?v=1763693563',
  },
  yeeti: {
    page: 'https://matrixzj.github.io/docs/gmk-keycaps/Yeeti/',
    photo: 'https://matrixzj.github.io/assets/images/gmk-keycaps/Yeeti/kits_pics/base.jpg',
  },
  olivia: {
    page: 'https://novelkeys.com/products/gmk-olivia-no3',
    photo: 'https://novelkeys.com/cdn/shop/files/GMK_CYL_OliviaNo3_16x9_TILE_1200x1200.jpg?v=1701457064',
  },
  botanical: {
    page: 'https://omnitype.com/collections/gmk/products/gmk-botanical-2-keycap-set',
    photo: 'https://omnitype.com/cdn/shop/files/DSC09210.jpg?v=1786597853',
  },
  laser: {
    page: 'https://matrixzj.github.io/docs/gmk-keycaps/Laser-R2/',
    photo: 'https://matrixzj.github.io/assets/images/gmk-keycaps/laserr2/kits_pics/cyberdeck.jpg',
  },
  redsamurai: {
    page: 'https://matrixzj.github.io/docs/gmk-keycaps/Red-Samurai-R2/',
    photo: 'https://matrixzj.github.io/assets/images/gmk-keycaps/redsamurair2/kits_pics/base.jpg',
  },
  bluesamurai: {
    page: 'https://matrixzj.github.io/docs/gmk-keycaps/Blue-Samurai/',
    photo: 'https://matrixzj.github.io/assets/images/gmk-keycaps/bluesamurai/kits_pics/base.jpg',
  },
  dolch: {
    page: 'https://spkeyboards.com/products/dsa-dolch',
    photo:
      'https://spkeyboards.com/cdn/shop/products/IMG_7096__66679.1678210631.1280.1280_49830406-07d3-41a4-a5ec-bfc56c52318c.png?v=1692652924',
  },
  retro: {
    page: 'https://spkeyboards.com/products/sa-1976-keycaps',
    photo: 'https://spkeyboards.com/cdn/shop/files/1976_Keycaps.jpg?v=1694124844',
  },
  nine: {
    page: 'https://stackskb.com/store/epbt-9009-keycap-set/',
    photo: 'https://stackskb.com/wp-content/uploads/2021/12/1_d418176e-7535-4cac-8c89-6eda15aa3582.webp',
  },
  pink: {
    page: 'https://en.akkogear.com/product/black-pink-keycap-set-154-key/',
    photo: 'https://en.akkogear.com/wp-content/uploads/2021/11/Black-Pink-Keycap-Set-ASA-Low.png',
  },
}
export const retail = {
  yeeti: ['Yeeti', '#dbe2e7', '#728ea8', '#acc8da', '#384d70', '#fbffff'],
  olivia: ['Olivia', '#f5eee7', '#333039', '#eeb6ab', '#3b343a', '#efb2a8'],
  botanical: ['Botanical', '#e1e5de', '#305450', '#8bad99', '#38605b', '#bcd6c9'],
  laser: ['Laser', '#3b226c', '#27243e', '#fb3882', '#5ce6f4', '#ff5496'],
  redsamurai: ['Red Samurai', '#62232e', '#302f31', '#e7b963', '#ffd575', '#ffd575'],
  bluesamurai: ['Blue Samurai', '#183354', '#302f31', '#d9af63', '#f8ce74', '#f8ce74'],
  pink: ['Black & Pink', '#504c55', '#28262d', '#ebaac1', '#efb0c4', '#efb0c4'],
  nine: ['9009', '#dfdacc', '#ada999', '#dfa59e', '#48423c', '#383633'],
  dolch: ['Dolch', '#666667', '#35363a', '#b33237', '#ffffff', '#f9f8f3'],
  timeline: ['Timeline', '#f4e9d5', '#b05473', '#f29572', '#4e4039', '#fffbef'],
  retro: ['1976', '#eedfbd', '#744631', '#ee8a38', '#392e23', '#fff3d4'],
}
export const profiles = {
  cherry: 'Cherry',
  oem: 'OEM',
  sa: 'SA',
  dsa: 'DSA',
  aca: 'ACA',
  asa: 'ASA',
  asalow: 'ASA Low',
  xda: 'XDA',
}
export type Profile = keyof typeof profiles
export const profileHeights: Record<Profile, number> = {
  cherry: 0.438,
  oem: 0.525,
  sa: 0.637,
  dsa: 0.407,
  aca: 7.5 / 19.05,
  asa: 0.554,
  asalow: 0.43,
  xda: 0.38,
}
export const acaHeights = [12.31, 10.2, 8.43, 7.5, 8.71, 8.71]
export function setInfo(id: string): { brand: string; profile: Profile; material: 'pbt' | 'abs' } {
  if (id === 'timeline') return { brand: 'Akko', profile: 'aca', material: 'pbt' }
  if (id === 'pink') return { brand: 'Akko', profile: 'asalow', material: 'pbt' }
  if (id === 'nine') return { brand: 'ePBT', profile: 'cherry', material: 'pbt' }
  if (id === 'dolch' || id === 'retro')
    return { brand: 'SP', profile: id === 'dolch' ? 'dsa' : 'sa', material: 'abs' }
  if (Object.hasOwn(retail, id)) return { brand: 'GMK', profile: 'cherry', material: 'abs' }
  return { brand: 'Keyfac', profile: 'cherry', material: 'pbt' }
}
export const rims = { slim: 'Slim', classic: 'Classic', wide: 'Wide', round: 'Rounded', block: 'Block' }
function kit(
  name: string,
  brand: string,
  layout: 'mini' | 'compact' | 'arrow' | 'function' | 'tenkeyless',
  rim: keyof typeof rims,
  shell: string,
  weight: string,
  accent: string,
  detail: string,
) {
  return { name, brand, layout, rim, shell, weight, accent, detail }
}
export const kits = {
  rainy: kit(
    'Rainy75',
    'WOBKEY',
    'function',
    'round',
    '#27282e',
    '#919bc3',
    '#e8e5ee',
    'Standard · Cloud weight',
  ),
  wave: kit(
    'Wave75',
    'PMOKEY',
    'function',
    'wide',
    '#8dabb9',
    '#c3c7d1',
    '#e0edf4',
    'Pro · Metal weight',
  ),
  m1w: kit('M1W', 'MonsGeek', 'function', 'block', '#38343e', '#bd9b59', '#d5a455', 'Side bars & dial'),
  nut: kit('NUT65', 'Weikav', 'arrow', 'round', '#e6e4dd', '#b4a899', '#e7e6e3', 'Acorn weight'),
  tofu: kit(
    'Tofu60 Redux',
    'KBDfans',
    'compact',
    'block',
    '#7d729e',
    '#d2b175',
    '#312d48',
    'Straight edges',
  ),
  tofu40: kit('Tofu40', 'KBDfans', 'mini', 'classic', '#b0bac7', '#b97e59', '#703e26', 'Split space'),
  lucky: kit('Lucky75', 'BOYI', 'function', 'round', '#aacdbc', '#798e87', '#d8ad61', 'Provisional'),
  neo65: kit('Neo65', 'Neo Studio', 'arrow', 'slim', '#254746', '#c4a05d', '#f7d8a1', 'Slim bezel'),
  neo80: kit(
    'Neo80',
    'Neo Studio',
    'tenkeyless',
    'classic',
    '#343b4a',
    '#9babc3',
    '#cdd5e9',
    'Twin rails',
  ),
  neo60cu: kit(
    'Neo60 Cu',
    'Neo Studio',
    'compact',
    'slim',
    '#00666a',
    '#29283a',
    '#c48560',
    'WK · Copper base',
  ),
  neo65cu: kit(
    'Neo65 Cu',
    'Neo Studio',
    'arrow',
    'slim',
    '#00666a',
    '#29283a',
    '#c48560',
    'WK · Copper base',
  ),
  neo80cu: kit(
    'Neo80 Cu',
    'Neo Studio',
    'tenkeyless',
    'slim',
    '#425f80',
    '#29283a',
    '#c48560',
    'WK · Copper base',
  ),
  zoom: kit('Zoom75', 'Meletrix', 'function', 'wide', '#dfb9c1', '#bb8692', '#f5d6b1', 'Brass dial'),
}
export const kitNames = {
  custom: 'Custom case',
  ...(Object.fromEntries(Object.entries(kits).map(([id, k]) => [id, k.name])) as Record<
    keyof typeof kits,
    string
  >),
}
// Name, feel, stem, manufacturer, sound tag, recording, semitones and shelf gains.
export const more = {
  silentred: ['MX Silent Red', 'Linear', '#fa8a99', 'Cherry', 'Silent', 'red', -0.35, -1, -5],
  speed: ['Speed Silver', 'Linear', '#bebfc1', 'Cherry', 'Bright', 'red', 1.3, -1, 1.8],
  clear: ['MX Clear', 'Tactile', '#dedee2', 'Cherry', 'Crisp', 'brown', 0.38, 0.32, 0.9],
  green: ['MX Green', 'Clicky', '#4d9b75', 'Cherry', 'Sharp', 'blue', -0.65, 1.2, 1.85],
  ink: ['Black Ink V2', 'Linear', '#353638', 'Gateron', 'Deep', 'black', -1.4, 2, -1.25],
  kangaroo: ['Baby Kangaroo', 'Tactile', '#8cb491', 'Gateron', 'Crisp', 'brown', 0.55, 0.5, 2.7],
  aliaz: ['Aliaz Silent', 'Tactile', '#ef96bd', 'Gateron', 'Silent', 'brown', -0.4, 0, -5.5],
  raccoon: ['Baby Raccoon', 'Linear', '#d19e66', 'Gateron', 'Bright', 'red', 0.8, 0.7, 1.9],
  melodic: ['Melodic', 'Clicky', '#e8bb91', 'Gateron', 'Sharp', 'blue', 1.18, -1.4, 2.9],
  rosewood: ['Rosewood', 'Linear', '#aa6850', 'Akko', 'Deep', 'black', -1.65, 3, -2.1],
  cream: ['Cream Yellow Pro', 'Linear', '#f6d65e', 'Akko', 'Creamy', 'red', -0.58, 1.2, -1.8],
  creamblue: ['Cream Blue Pro', 'Tactile', '#87bdda', 'Akko', 'Creamy', 'oreo', 0.24, 1.5, -1.15],
  penguin: ['Penguin', 'Tactile', '#ffcd50', 'Akko', 'Silent', 'brown', -0.76, 1.4, -6],
  fairy: ['Fairy', 'Linear', '#c2deb7', 'Akko', 'Silent', 'red', -0.95, 0.42, -6],
  boxred: ['BOX Red', 'Linear', '#ca394a', 'Kailh', 'Bright', 'red', 0.42, -0.4, 1.4],
  boxbrown: ['BOX Brown', 'Tactile', '#805337', 'Kailh', 'Crisp', 'brown', 0.3, 1, 1.24],
  boxblack: ['BOX Black', 'Linear', '#313035', 'Kailh', 'Deep', 'black', -0.38, 1.3, -0.7],
  ...newSwitches,
} as const
export const extraSwitches = Object.fromEntries(
  Object.entries(more).map(([id, a]) => [id, a.slice(0, 3)]),
) as Record<keyof typeof more, string[]>
export const extraVoices = Object.fromEntries(
  Object.entries(more).map(([id, a]) => [id, a.slice(5)]),
) as Record<keyof typeof more, [string, number, number, number]>
const existing: Record<string, string[]> = {
  black: ['Cherry', 'Linear', 'Deep'],
  red: ['Cherry', 'Linear', 'Bright'],
  brown: ['Cherry', 'Tactile', 'Soft'],
  blue: ['Cherry', 'Clicky', 'Sharp'],
  topre: ['Topre', 'Capacitive', 'Soft'],
  oreo: ['Everglide', 'Tactile', 'Creamy'],
  yellow: ['Gateron', 'Linear', 'Creamy'],
  oil: ['Gateron', 'Linear', 'Deep'],
  panda: ['Drop', 'Tactile', 'Crisp'],
  white: ['Kailh', 'Clicky', 'Bright'],
  jade: ['Kailh', 'Clicky', 'Sharp'],
  navy: ['Kailh', 'Clicky', 'Deep'],
  lekker: ['Wooting', 'Magnetic', 'Soft'],
}
export function switchInfo(id: string) {
  const a = more[id as keyof typeof more]
  const [brand, type, tone] = a ? [a[3], a[1], a[4]] : existing[id]
  return { brand, type, tone }
}
