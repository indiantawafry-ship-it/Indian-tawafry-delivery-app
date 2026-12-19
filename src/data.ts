// Menu transcribed from the Indian Tawa Fry printed menu (PDF).
// Prices are in rupees. `half` is only set where the printed menu lists a half portion.

export type Diet = 'veg' | 'nonveg' | 'egg'

export type Section = {
  id: string
  name: string
  gu: string
  note: string
  preorder?: boolean
  cover?: string
}

export type Item = {
  id: string
  section: string
  name: string
  full?: number
  half?: number
  diet?: Diet
  img?: string
  special?: boolean
  preorder?: boolean
  featured?: boolean
  available: boolean
}

export const RESTAURANT = {
  name: 'Indian Tawa Fry',
  tagline: 'Where every visit feels like home',
  phone: '8140105711',
  phoneLabel: '81401 05711',
  address: 'Daniyavi, Vadodara, Gujarat',
  city: 'Vadodara',
  preorderWindow: '11 AM – 5 PM',
}

export const SECTIONS: Section[] = [
  { id: 'preorder', name: 'Pre-Order Raan', gu: 'એડવાન્સ ઓર્ડર', note: 'Whole raan, slow-cooked to order. Book by phone, 11 AM – 5 PM.', preorder: true, cover: 'food/raan/raan-tandoori.webp' },
  { id: 'soup', name: 'Soup', gu: 'સુપ', note: 'Hot, peppery and made fresh.', cover: 'food/5.webp' },
  { id: 'starter', name: 'Starter', gu: 'સ્ટાર્ટર', note: 'Tikkas and tandoori from the clay oven.', cover: 'food/10.webp' },
  { id: 'veg-starter', name: 'Veg Starter', gu: 'વેજ સ્ટાર્ટર', note: 'Paneer and Indo-Chinese favourites.', cover: 'food/4.webp' },
  { id: 'chinese-starter', name: 'Chinese Starter', gu: 'ચાઈનીઝ સ્ટાર્ટર', note: 'Wok-tossed, spicy and crisp.', cover: 'food/0.webp' },
  { id: 'seafood-starter', name: 'Sea Food Starter', gu: 'શી ફુડ સ્ટાર્ટર', note: 'Fish and prawns, fried and tossed.' },
  { id: 'moglay', name: 'Chicken Moglay Gravy', gu: 'ચીકન મોગલાઈ ગ્રેવી', note: 'Rich Mughlai gravies, best with naan.', cover: 'food/9.webp' },
  { id: 'tawa', name: 'Chicken Tawa Gravy', gu: 'ચીકન તવા ગ્રેવી', note: 'Our signature — cooked on the big iron tawa.', cover: 'food/0.webp' },
  { id: 'mutton', name: 'Mutton Gravy', gu: 'મટન ગ્રેવી', note: 'Slow-cooked mutton, bhuna and chaap.', cover: 'food/12.webp' },
  { id: 'seafood-gravy', name: 'Sea Food Gravy', gu: 'શી ફુડ ગ્રેવી', note: 'Fish and prawns in house masala.' },
  { id: 'veg-gravy', name: 'Veg Gravy', gu: 'વેજ ગ્રેવી', note: 'Paneer and vegetable curries.', cover: 'food/1.webp' },
  { id: 'pulav', name: 'Tawa Pulav', gu: 'તવા પુલાવ', note: 'Tawa-tossed pulav and biryani.', cover: 'food/2.webp' },
  { id: 'chinese', name: 'Chinese', gu: 'ચાઈનીઝ', note: 'Noodles and bhel.' },
  { id: 'chinese-rice', name: 'Chinese Rice', gu: 'ચાઈનીઝ રાઈસ', note: 'Fried rice, straight off the wok.', cover: 'food/8.webp' },
  { id: 'rice', name: 'Rice', gu: 'રાઈસ', note: 'Plain and jeera rice.', cover: 'food/6.webp' },
  { id: 'khichdi', name: 'Khichdi', gu: 'ખીચડી', note: 'Comfort food, bhuna style.' },
  { id: 'roti', name: 'Roti', gu: 'રોટી', note: 'Fresh from the tandoor.', cover: 'food/14.webp' },
  { id: 'papad', name: 'Papad', gu: 'પાપડ', note: 'Roasted, fried or masala.' },
]

const R = 'food/raan/'
type Row = [name: string, full?: number, half?: number, diet?: Diet, img?: string]

const rows: Record<string, Row[]> = {
  preorder: [
    ['Tandoori Roasted Raan', 1650, undefined, 'nonveg', R + 'raan-tandoori.webp'],
    ['Sizzling Raan', 1750, undefined, 'nonveg', R + 'raan-sizzling.webp'],
    ['Zafrani Raan', 1850, undefined, 'nonveg', R + 'raan-zafrani.webp'],
    ['Dhurandhar Raan', 1999, undefined, 'nonveg', R + 'raan-tandoori.webp'],
    ['Indian Sp. Raan Biryani', 2499, undefined, 'nonveg', R + 'raan-biryani.webp'],
    ['Mutton Mutbi', undefined, undefined, 'nonveg'],
    ['Chicken Mutbi', undefined, undefined, 'nonveg'],
  ],
  soup: [
    ['Manchow Soup', 100], ['Otinasa Soup', 100], ['Coriander Soup', 100], ['Long Fung Soup', 120], ['Indian Sp. Soup', 150],
  ],
  starter: [
    ['Chicken Tikka', 200, undefined, 'nonveg', 'food/10.webp'], ['Pathani Tikka', 230], ['Lazmi Tikka', 250], ['Malai Tikka', 300], ['Pudina Tikka', 300],
    ['Apple Tikka', 300], ['Golden Tikka', 300], ['Butter Fry Tikka', 310], ['Lemon Banjara Tikka', 350], ['Nizami Tikka', 320],
    ['Supreme Tikka', 300], ['Indian Sp. Leg', 180], ['Pudina Leg', 180], ['Makhmali Leg', 180], ['Tangdi (4 Pcs.)', 290],
    ['Chicken Tandoori', 440, 230, 'nonveg', 'food/13.webp'], ['Double Masala Tandoori', 460, 250], ['Pathani Tandoori', 450, 240],
    ['Maratha Tandoori', 600, 330], ['Peshawari Tandoori', 550, 330], ['Schezwan Tandoori', 600, 330], ['Butter Fry Tandoori', 600, 330],
  ],
  'veg-starter': [
    ['Paneer Chilli', 270, undefined, 'veg'], ['Paneer Schezwan', 280, undefined, 'veg'], ['Paneer Tikka', 280, undefined, 'veg', 'food/4.webp'], ['Manchurian Dry', 170, undefined, 'veg'],
  ],
  'chinese-starter': [
    ['Chicken Sikandar', 320], ['Chicken 65', 260], ['Chicken Black Pepper', 230], ['Chicken Chilli', 240], ['Chicken Crispy', 240],
    ['Chicken Lollipop', 220], ['Bombay Tikka Chilli', 280], ['Zingar Chicken', 300], ['Deep Chilli', 350], ['Chicken Mayo with Chips', 380],
    ['Chicken Peri Peri', 280], ['Chicken Zam Zam', 300], ['Chicken Dhamaka', 280], ['Chicken Chatpata Chilli', 260], ['Chicken Biscuit', 280],
    ['Schezwan Lollipop', 350], ['China Town', 300],
  ],
  'seafood-starter': [
    ['Fish Amdavadi Tikka', 300], ['Fish Banjara Tikka', 300], ['Fish Butter Fry Tikka', 390], ['Sp. Tandoori Fish', 500], ['Crackle Fish', 380],
    ['Fish Chilli', 300], ['Fish Finger', 300], ['Fish Pakoda', 260], ['Fish Biscuit', 380], ['Garlic Fish', 360],
    ['Fish Garlic Dry', 300], ['Prawns Garlic Dry', 300], ['Prawns Chilli', 300], ['Prawns Schezwan', 300],
  ],
  moglay: [
    ['Indian Sp. Chicken', 300], ['Butter Chicken', 300, 210, 'nonveg', 'food/9.webp'], ['Chicken Masala', 220, 160], ['Chicken Handi', 240, undefined, 'nonveg', 'food/12.webp'],
    ['Chicken Kadai', 260], ['Chicken Tikka Masala', 450, 260], ['Chicken Angara', 450, 260], ['Chicken Afghani', 300, 210], ['Chicken Bhuna', 280, 200],
    ['Chicken Kali Mirch', 280], ['Chicken Green Bar', 280], ['Chicken Irani', 270, 200], ['Chicken Shehzadi', 300], ['Chicken Mastani', 300],
    ['Chicken Adraki', 300], ['Chicken Curry', 280], ['Chicken Burgery', 320],
  ],
  tawa: [
    ['Chicken Chatpata', 250], ['Chicken Lavabdar', 260], ['Chicken Hyderabadi', 250], ['Chicken Tawa Chilli', 270], ['Chicken Kolhapuri', 250],
    ['Chicken Tawa Masala', 280, undefined, 'nonveg', 'food/0.webp'], ['Chicken Deewani', 280], ['Chicken Bagdadi', 300], ['Chicken Toofani', 280], ['Chicken Kastoori', 290],
    ['Chicken Kashmiri', 300], ['Chicken Mumtaz', 300], ['Chicken Lasaniya', 270], ['Chicken Maharaja', 300], ['Chicken Arabian', 320],
    ['Chicken Shahi', 290], ['Chicken Pathani', 270], ['Chicken Keema', 300], ['Chicken Amrin', 300], ['Chicken Silver', 300], ['Chicken Patiyala', 330],
  ],
  mutton: [
    ['Mutton Sp.', 320], ['Mutton Bhuna', 270], ['Mutton Chaap Fry', 260], ['Mutton Bombay Chaap', 280], ['Gurda Kaleji', 270],
    ['Bheja Fry', 260], ['Kali Mirch Bheja', 260], ['Mutton Rasila', 320], ['Mutton Rogan Josh', 320], ['Mutton Masala', 310, 200],
    ['Mutton Kabuli', 350, 220], ['Mutton Afghani', 400], ['Mutton Sp. Burrah', 450],
  ],
  'seafood-gravy': [
    ['Fish Tikka Masala', 280], ['Fish Tawa Tikka', 280], ['Prawns Masala', 280], ['Fish Sp. Gravy', 380],
  ],
  'veg-gravy': [
    ['Veg. Jaipuri', 180, undefined, 'veg'], ['Paneer Butter', 260, undefined, 'veg', 'food/1.webp'], ['Paneer Angara', 280, undefined, 'veg'], ['Paneer Bhuna', 260, undefined, 'veg'], ['Paneer Bhurji', 270, undefined, 'veg'],
  ],
  pulav: [
    ['Chicken Tawa Pulav', 190], ['Chicken Tikka Pulav', 190], ['Chicken Tawa Biryani', 190, undefined, 'nonveg', 'food/2.webp'], ['Mutton Bhuna Pulav', 260],
    ['Gurda Kaleji Pulav', 260], ['Mutton Tawa Pulav', 280], ['Prawns Tawa Pulav', 260], ['Egg Pulav', 150, undefined, 'egg'], ['Masala Rice', 140, undefined, 'veg'],
  ],
  chinese: [
    ['Hakka Noodles', 180], ['Singapuri Noodles', 190], ['Schezwan Noodles', 190], ['Hong Kong Noodles', 190], ['Chinese Bhel', 200],
  ],
  'chinese-rice': [
    ['Chicken Fried Rice', 190], ['Chicken Garlic Rice', 190], ['Chicken Schezwan Rice', 200], ['Chicken Singapuri Rice', 190], ['Chicken Chilli Rice', 200],
    ['Chicken Triple Rice', 260], ['Egg Fried Rice', 160, undefined, 'egg'], ['Veg. Fried Rice', 150, undefined, 'veg', 'food/8.webp'], ['Pizza Rice', 280], ['Hot Pot Rice', 270],
    ['Triple Rice', 320], ['Thai Rice', 330], ['Chatpata Rice', 320],
  ],
  rice: [
    ['Steam Rice', 80, 60, 'veg'], ['Jeera Rice', 100, 70, 'veg'],
  ],
  khichdi: [
    ['Mutton Bhuna Khichdi', 260], ['Chicken Bhuna Khichdi', 190], ['Tikka Bhuna Khichdi', 190], ['Masala Khichdi', 140, undefined, 'veg'], ['Sadi Khichdi', 100, undefined, 'veg'],
  ],
  roti: [
    ['Tandoori Plain Roti', 18, undefined, 'veg'], ['Tandoori Butter Roti', 20, undefined, 'veg'], ['Kulcha', 35, undefined, 'veg'], ['Laccha Paratha', 35, undefined, 'veg'],
    ['Naan', 35, undefined, 'veg'], ['Butter Naan', 40, undefined, 'veg'], ['Garlic Naan', 90, undefined, 'veg', 'food/14.webp'], ['Cheese Garlic Naan', 110, undefined, 'veg'],
  ],
  papad: [
    ['Roasted Papad', 15, undefined, 'veg'], ['Fry Papad', 20, undefined, 'veg'], ['Masala Papad', 30, undefined, 'veg'],
  ],
}

// Sections where every item is meat or seafood unless a row says otherwise.
const nonVegSections = new Set(['preorder', 'starter', 'chinese-starter', 'seafood-starter', 'moglay', 'tawa', 'mutton', 'seafood-gravy', 'pulav'])

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function guessDiet(section: string, name: string): Diet | undefined {
  if (/chicken|mutton|fish|prawn|tikka|tandoori|leg|tangdi|keema|gurda|bheja|lollipop/i.test(name)) return 'nonveg'
  if (/egg/i.test(name)) return 'egg'
  if (nonVegSections.has(section)) return 'nonveg'
  return undefined // not stated on the printed menu
}

// Placeholder photos: the closest match from the restaurant's own menu card and sample shots.
// Replace any of them from Admin → Menu (click a dish photo) once real photos are ready.
const F = 'food/'
const D = 'food/dish/'
const pick = (name: string, list: string[]) => list[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % list.length]

export function photoFor(section: string, name: string): string {
  const n = name.toLowerCase()
  if (/mutbi/.test(n)) return n.includes('mutton') ? D + 'mutton-curry.webp' : D + 'leg-curry.webp'
  if (/egg/.test(n)) return section === 'pulav' || /rice/.test(n) ? F + '6.webp' : D + 'egg-curry.webp'
  if (/prawn/.test(n)) return D + 'prawn-curry.webp'
  if (/fish/.test(n)) return section === 'seafood-gravy' ? pick(n, [D + 'prawn-curry.webp', D + 'curry-bowl.webp']) : D + 'fish-fry.webp'
  if (/paneer/.test(n)) return /tikka|chilli|schezwan/.test(n) ? pick(n, [F + '4.webp', D + 'paneer-skewers.webp']) : F + '1.webp'
  if (/naan|roti|kulcha|paratha/.test(n)) return F + '14.webp'
  if (/papad/.test(n)) return F + '3.webp'
  if (/khichdi/.test(n)) return /mutton|chicken|tikka/.test(n) ? pick(n, [D + 'biryani-plate.webp', D + 'mutton-biryani.webp']) : F + '5.webp'
  if (/noodle|bhel/.test(n)) return F + '8.webp'
  switch (section) {
    case 'soup': return pick(n, [D + 'curry-bowl.webp', F + '5.webp'])
    case 'starter':
      if (/tandoori|leg|tangdi/.test(n)) return pick(n, [F + '13.webp', D + 'tandoori-legs.webp'])
      return pick(n, [F + '10.webp', D + 'kebab-plate.webp', D + 'tikka-rice.webp'])
    case 'veg-starter': return F + '0.webp'
    case 'chinese-starter':
      if (/lollipop|leg/.test(n)) return D + 'tandoori-legs.webp'
      return pick(n, [F + '0.webp', 'food/hero.webp', D + 'kebab-plate.webp', F + '10.webp'])
    case 'seafood-starter': return D + 'fish-fry.webp'
    case 'moglay': return pick(n, [F + '9.webp', F + '12.webp', D + 'chicken-curry.webp', D + 'leg-curry.webp', D + 'curry-bowl.webp'])
    case 'tawa': return pick(n, [F + '0.webp', 'food/hero.webp', D + 'chicken-curry.webp', F + '12.webp', D + 'curry-bowl.webp'])
    case 'mutton': return pick(n, [D + 'mutton-curry.webp', F + '12.webp'])
    case 'veg-gravy': return pick(n, [F + '1.webp', F + '5.webp'])
    case 'pulav':
      if (/mutton|gurda/.test(n)) return D + 'mutton-biryani.webp'
      if (/masala rice/.test(n)) return F + '6.webp'
      return pick(n, [F + '2.webp', D + 'biryani-handi.webp', D + 'biryani-plate.webp'])
    case 'chinese-rice': return /chicken/.test(n) ? pick(n, [F + '8.webp', D + 'tikka-rice.webp']) : F + '8.webp'
    case 'rice': return F + '6.webp'
  }
  return F + '2.webp'
}

export const MENU: Item[] = SECTIONS.flatMap((s) =>
  (rows[s.id] || []).map(([name, full, half, diet, img]) => ({
    id: `${s.id}-${slug(name)}`,
    section: s.id,
    name,
    full,
    half,
    diet: diet || guessDiet(s.id, name),
    img: img || photoFor(s.id, name),
    featured: !!img && !s.preorder,
    special: /\bsp\.?(\s|$)/i.test(name),
    preorder: s.preorder,
    available: true,
  })),
)

export const AREAS = [
  'Daniyavi', 'Tandalja', 'Yakutpura', 'Nagarwada', 'Mandvi', 'Panigate', 'Wadi', 'Raopura', 'Fatehgunj', 'Sayajigunj',
  'Alkapuri', 'Akota', 'Karelibaug', 'Gotri', 'Old Padra Road', 'Vasna Road', 'Manjalpur', 'Makarpura', 'Waghodia Road',
  'Ajwa Road', 'Sama', 'Nizampura', 'Subhanpura', 'Harni',
]

export const money = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`
