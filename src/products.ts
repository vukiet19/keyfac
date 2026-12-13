import { newSwitches } from './expansion.ts'
// Retail photos load only after an explicit request. Source pages remain accessible if a host changes.
export const photos: Record<string, { page: string; photo: string }> = {
  psittacus: {
    page: 'https://akkogear.eu/products/psittacus-keycap-set',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/PsittacusKeycapSet-3.jpg?v=1700121757',
  },
  bowmda: {
    page: 'https://akkogear.eu/products/black-on-white-mda-keycap-set-227-key',
    photo: 'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/MDA-BOW-Keycap-Set.png?v=1691999985',
  },
  tangerine: {
    page: 'https://akkogear.eu/products/lucky-tangerine-keycap-set-137-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Akko-Lucky-Tangerine-Keycap-Set.png?v=1743664189',
  },
  festive: {
    page: 'https://akkogear.eu/products/christmas-fantasy-keycap-set-137-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Akko-Christmas-Fantasy-KeycapSet.png?v=1733891123',
  },
  siamese: {
    page: 'https://akkogear.eu/products/siamese-cat-keycap-set-142-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Akko-siamese-cat-keycap-set-142-key.png?v=1730367181',
  },
  buns: {
    page: 'https://akkogear.eu/products/steamed-buns-keycap-set-144-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Akko-Steamed-Buns-Keycap-Set-144-key_44dafbdc-8d74-465a-ae17-b45bd0dbe555.png?v=1727689135',
  },
  melon: {
    page: 'https://akkogear.eu/products/watermelon-keycap-set-138-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Akko-Watermelon-Keycap-Set.png?v=1724829630',
  },
  canned: {
    page: 'https://akkogear.eu/products/akko-canned-pbt-keycaps-108-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Akko-Canned-PBT-Keycaps-108keys-0.jpg?v=1725447679',
  },
  bluecyr: {
    page: 'https://akkogear.eu/products/blue-on-white-cyrillic-keycap-set-88-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Blue-on-White-Keycap-Set-_88-key_1.png?v=1769566328',
  },
  goldcyr: {
    page: 'https://akkogear.eu/products/black-gold-cyrillic-keycap-set-98-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Black_Gold-Keycap-Set-_98-key_1.png?v=1769503892',
  },
  shinecyr: {
    page: 'https://akkogear.eu/products/shine-through-black-keycap-set-61-key',
    photo:
      'https://cdn.shopify.com/s/files/1/0609/5428/0135/files/Shine-Through-Black-Keycap-Set-_61-key_1.png?v=1769571793',
  },
  pinkbow: {
    page: 'https://www.yunzii.com/products/yunzii-pink-rainbow-keycap-set',
    photo:
      'https://cdn.shopify.com/s/files/1/0509/3713/5273/files/GK7-_-_-_1_7579185d-7987-4e82-a0dc-b37dc3966f13.jpg?v=1692342186',
  },
  bluefade: {
    page: 'https://www.yunzii.com/products/yunzii-gradient-blue-keycap-set',
    photo:
      'https://cdn.shopify.com/s/files/1/0509/3713/5273/files/GK7-_-_-_1_e381e558-2e9e-4012-b7ca-7623d7743093.jpg?v=1692343016',
  },
  enchant: {
    page: 'https://www.yunzii.com/products/yunzii-blue-enchantress-keycap-set',
    photo:
      'https://cdn.shopify.com/s/files/1/0509/3713/5273/files/GK7-_-_-_1_a91d484b-0738-4ddb-8f0b-456cc453ac3e.jpg?v=1692342805',
  },
  neon: {
    page: 'https://www.yunzii.com/products/yunzii-neon-keycap-set',
    photo: 'https://cdn.shopify.com/s/files/1/0509/3713/5273/files/GK7-_-_1.jpg?v=1692342447',
  },
  jellyfish: {
    page: 'https://www.yunzii.com/products/yunzii-jellyfish-keycap-set',
    photo:
      'https://cdn.shopify.com/s/files/1/0509/3713/5273/files/GK7-_-_-_1_f6b50943-66cd-4a5a-96b2-f7c8ab19b599.jpg?v=1692245078',
  },
  fox: {
    page: 'https://www.yunzii.com/products/yunzii-nine-tailed-fox-keycap-set',
    photo: 'https://cdn.shopify.com/s/files/1/0509/3713/5273/files/GK7-_-_-_1.jpg?v=1692243858',
  },
  canvas: {
    page: 'https://ymdkey.com/products/ymdk-comic-style-complete-full-set-keycaps-mixed-light-keycap-creative-interesting-pbt-cherry-profile-dye-sub-for-mx-mechanical-keyboard',
    photo: 'https://cdn.shopify.com/s/files/1/0006/5227/9869/files/MG_0878.jpg?v=1746583624',
  },
  commodore: {
    page: 'https://ymdkey.com/products/ymdk-c64-commodore-theme-153-keycaps-cherry-profile-dye-sub',
    photo: 'https://cdn.shopify.com/s/files/1/0006/5227/9869/files/MG_9304.jpg?v=1729073812',
  },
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
  psittacus: ['Psittacus', '#313033', '#202022', '#b42a38', '#f2ebdc', '#f7ece3'],
  bowmda: ['Black on White', '#f3f1ed', '#f7f6f4', '#252629', '#232526', '#292b2e'],
  tangerine: ['Lucky Tangerine', '#ffdfaa', '#e7a776', '#bc3320', '#aa381d', '#fff5cf'],
  festive: ['Christmas Fantasy', '#fdf5ed', '#138577', '#b52c28', '#a13126', '#fff4db'],
  siamese: ['Siamese Cat', '#faf1e7', '#ac9587', '#876c61', '#775546', '#fff9e8'],
  buns: ['Steamed Buns', '#fff9ef', '#f9f1e6', '#f7e5d4', '#bd8549', '#b07b49'],
  melon: ['Watermelon', '#a3cf66', '#46a640', '#ec6464', '#fffae5', '#ffffff'],
  canned: ['Canned Black', '#27282d', '#24252a', '#36373e', '#d1d2d5', '#c8c8d0'],
  bluecyr: ['Blue on White Cyrillic', '#faf8f5', '#eeeef1', '#fdfdfb', '#27458a', '#244594'],
  goldcyr: ['Black & Gold Cyrillic', '#333137', '#25252b', '#202126', '#f5bc49', '#f4bb4b'],
  shinecyr: ['Shine-Through Black Cyrillic', '#292b31', '#22232a', '#25262c', '#e7edfa', '#e7edfa'],
  pinkbow: ['Pink Rainbow', '#eebca9', '#9284b4', '#97c6ae', '#ffffff', '#ffffff'],
  bluefade: ['Gradient Blue', '#4e899c', '#303746', '#75c3cb', '#f9fbff', '#ffffff'],
  enchant: ['Blue Enchantress', '#829dc9', '#e2b1c8', '#73b3d3', '#ffffff', '#ffffff'],
  neon: ['Neon', '#45887d', '#303440', '#cd5140', '#ffffff', '#ffffff'],
  jellyfish: ['Jellyfish', '#1686a7', '#273442', '#0ba2cb', '#ffffff', '#ffffff'],
  fox: ['Nine-Tailed Fox', '#b92d39', '#282737', '#d34036', '#f5c370', '#eec584'],
  canvas: ['Comics Canvas', '#f7f4ed', '#efefee', '#d53733', '#282532', '#262735'],
  commodore: ['C64 R2', '#ebe1d2', '#d6cbbf', '#c6b5a3', '#2d2729', '#332e2b'],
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
// These kits have a restricted sheet. Keep the preview available on other boards,
// but label the projected keys as adaptations rather than implying physical fit.
export function adaptedLayout(id: string, layout: string, kit: string) {
  if (id === 'shinecyr') return layout !== 'compact' || kit === 'd0110'
  if (id === 'canned') return layout !== 'full'
  if (id === 'bluecyr') return layout !== 'tenkeyless'
  if (id === 'goldcyr') return true // 98-key matrix is outside the current layout collection.
  return false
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
  mda: 'MDA',
  mog: 'MOG',
  mao: 'MAO',
  gk7: 'GK7',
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
  mda: 9.4 / 19.05,
  mog: 10.85 / 19.05,
  mao: 9.8 / 19.05,
  gk7: 9 / 19.05,
}
export const acaHeights = [12.31, 10.2, 8.43, 7.5, 8.71, 8.71]
export function setInfo(id: string): { brand: string; profile: Profile; material: 'pbt' | 'abs' } {
  if (['psittacus', 'canned'].includes(id)) return { brand: 'Akko', profile: 'cherry', material: 'pbt' }
  if (['canvas', 'commodore'].includes(id)) return { brand: 'YMDK', profile: 'cherry', material: 'pbt' }
  if (['tangerine', 'festive', 'buns', 'melon'].includes(id))
    return { brand: 'Akko', profile: 'mog', material: 'pbt' }
  if (['siamese'].includes(id)) return { brand: 'Akko', profile: 'mao', material: 'pbt' }
  if (['bowmda'].includes(id)) return { brand: 'Akko', profile: 'mda', material: 'pbt' }
  if (['bluecyr', 'goldcyr'].includes(id)) return { brand: 'Akko', profile: 'asa', material: 'pbt' }
  if (['shinecyr'].includes(id)) return { brand: 'Akko', profile: 'oem', material: 'pbt' }
  if (['pinkbow', 'bluefade', 'enchant', 'neon', 'jellyfish', 'fox'].includes(id))
    return { brand: 'YUNZII', profile: 'gk7', material: 'pbt' }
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
  neo60core: kit(
    'Neo60 Core',
    'Neo Studio',
    'compact',
    'slim',
    '#00666a',
    '#bc8050',
    '#c39c57',
    'Core · O-ring',
  ),
  neo75cu: kit(
    'Neo75 Cu',
    'Neo Studio',
    'function',
    'slim',
    '#c3c5c7',
    '#b6b5b4',
    '#c68561',
    'Cu · Compass',
  ),
  impact: kit(
    'Impact 80',
    'PMOKEY',
    'tenkeyless',
    'round',
    '#20212a',
    '#222431',
    '#c39c57',
    'Light strip',
  ),
  aurora: kit(
    'Aurora 80',
    'PMOKEY',
    'tenkeyless',
    'round',
    '#92cdea',
    '#bbc5cf',
    '#c39c57',
    'Mirror rail',
  ),
  m1v5: kit(
    'M1 V5 VIA',
    'MonsGeek',
    'function',
    'classic',
    '#f4f3f2',
    '#f4f3f2',
    '#c39c57',
    'US · Knob',
  ),
  wd75: kit('WD75 V2', 'Womier', 'function', 'round', '#865339', '#714832', '#c39c57', 'Solid walnut'),
  al75: kit('AL75', 'YUNZII', 'function', 'block', '#c8c9cd', '#bebfc3', '#c39c57', 'Gold badge'),
  sk71: kit('SK71 Pro', 'Womier', 'function', 'block', '#24232b', '#d9dce2', '#c39c57', 'Display'),
  v1tray: kit('60% V1', 'YMDK', 'compact', 'block', '#202127', '#24242a', '#c39c57', 'GH60 · Tray'),
  hollow: kit('Hollow60 V3', 'YMDK', 'compact', 'slim', '#f2f3f4', '#ecebee', '#c39c57', 'GH60 · Truss'),
  d0110: kit('M0110 D0110', 'YMDK', 'compact', 'wide', '#ded3b4', '#decfb2', '#c39c57', 'Retro · 7u'),
  zen65: kit(
    'Zen65 Ultra',
    'WOBKEY',
    'arrow',
    'block',
    '#f4eedd',
    '#e4dbbd',
    '#c39c57',
    'Ultra · Nameplate',
  ),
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
  zoom: kit(
    'Zoom75',
    'Meletrix',
    'function',
    'wide',
    '#dfb9c1',
    '#bb8692',
    '#f5d6b1',
    'Essential · Gold dial',
  ),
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
