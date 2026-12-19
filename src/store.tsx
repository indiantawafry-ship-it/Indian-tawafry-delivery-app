import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { MENU, RESTAURANT, AREAS, photoFor, type Diet, type Item } from './data'

export type Portion = 'half' | 'full'
export type Address = { id: string; label: string; line: string; area: string; landmark: string }
export type CartLine = { key: string; itemId: string; name: string; portion: Portion; price: number; qty: number; diet?: Diet }
export type OrderStatus = 'placed' | 'preparing' | 'ready' | 'picked' | 'delivered' | 'cancelled'
export type Order = {
  id: string
  customer: { name: string; phone: string }
  address: Address
  lines: CartLine[]
  itemTotal: number
  deliveryFee: number
  gst: number
  total: number
  payment: 'cod' | 'upi'
  note: string
  status: OrderStatus
  riderId?: string
  riderAccepted?: boolean
  otp: string
  prepMins: number
  createdAt: number
  times: Partial<Record<OrderStatus | 'assigned', number>>
  cancelReason?: string
}
export type Rider = { id: string; name: string; phone: string; vehicle: string; pin: string; online: boolean; active: boolean }
export type PreorderStatus = 'enquiry' | 'confirmed' | 'ready' | 'completed' | 'cancelled'
export type Preorder = {
  id: string
  name: string
  phone: string
  itemId: string
  qty: number
  forDate: string
  forTime: string
  mode: 'pickup' | 'delivery' | 'dine-in'
  advance: number
  note: string
  status: PreorderStatus
  source: 'app' | 'phone'
  createdAt: number
}
export type Settings = {
  accepting: boolean
  opens: string
  closes: string
  deliveryFee: number
  minOrder: number
  gst: number
  prepMins: number
  riderPay: number
  areas: string[]
}
export type CustomerProfile = { name: string; phone: string; addresses: Address[]; selected: string }

type Data = {
  menu: Item[]
  orders: Order[]
  riders: Rider[]
  preorders: Preorder[]
  settings: Settings
  customer: CustomerProfile | null
  cart: CartLine[]
  riderSession: string | null
  adminSession: boolean
}

const KEY = 'itf-app-v2'
const uid = (p: string) => `${p}${Math.random().toString(36).slice(2, 7).toUpperCase()}`
const otp = () => String(Math.floor(1000 + Math.random() * 9000))

export const defaultSettings: Settings = {
  accepting: true,
  opens: '11:00',
  closes: '23:30',
  deliveryFee: 30,
  minOrder: 150,
  gst: 5,
  prepMins: 25,
  riderPay: 40,
  areas: AREAS,
}

const seedRiders: Rider[] = [
  { id: 'R01', name: 'Imran Shaikh', phone: '9000000001', vehicle: 'GJ06 AB 1201', pin: '1234', online: true, active: true },
  { id: 'R02', name: 'Ravi Parmar', phone: '9000000002', vehicle: 'GJ06 CD 4410', pin: '1234', online: true, active: true },
  { id: 'R03', name: 'Salim Pathan', phone: '9000000003', vehicle: 'GJ06 EF 7783', pin: '1234', online: false, active: true },
]

// Sample history so the dashboard has something to show. Reset from Admin → Settings.
function seedOrders(): Order[] {
  const names = ['Ayesha Malek', 'Harsh Patel', 'Zoya Sheikh', 'Mehul Rana', 'Farhan Vohra', 'Nidhi Shah', 'Arif Mansuri', 'Kiran Solanki']
  const picks = MENU.filter((m) => !m.preorder && m.full)
  const out: Order[] = []
  const today0 = new Date().setHours(0, 0, 0, 0)
  let n = 1001
  for (let day = 13; day >= 1; day--) {
    const count = 3 + ((day * 7) % 5)
    for (let k = 0; k < count; k++) {
      const lines: CartLine[] = [0, 1, 2].slice(0, 1 + ((day + k) % 3)).map((j) => {
        const it = picks[(day * 11 + k * 5 + j * 17) % picks.length]
        return { key: it.id + 'full', itemId: it.id, name: it.name, portion: 'full', price: it.full!, qty: 1 + ((k + j) % 2), diet: it.diet }
      })
      const itemTotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
      const gst = Math.round(itemTotal * 0.05)
      const created = today0 - day * 86400000 + (12 + ((k * 3) % 10)) * 3600000 + k * 420000
      const nm = names[(day + k) % names.length]
      out.push({
        id: `ITF${n++}`,
        customer: { name: nm, phone: `98${String(25000000 + day * 1000 + k).padStart(8, '0')}` },
        address: { id: 'a', label: 'Home', line: `${10 + k} Green Park Society`, area: AREAS[(day + k) % AREAS.length], landmark: '' },
        lines, itemTotal, deliveryFee: 30, gst, total: itemTotal + 30 + gst,
        payment: k % 2 ? 'upi' : 'cod', note: '', status: (day + k) % 13 === 0 ? 'cancelled' : 'delivered',
        riderId: seedRiders[k % 3].id, riderAccepted: true, otp: otp(), prepMins: 25, createdAt: created,
        times: { placed: created, preparing: created + 120000, ready: created + 1500000, picked: created + 1700000, delivered: created + 2700000 },
        cancelReason: (day + k) % 13 === 0 ? 'Customer unreachable' : undefined,
      })
    }
  }
  return out
}

function seedPreorders(): Preorder[] {
  const d = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  return [
    { id: 'P101', name: 'Sohail Qureshi', phone: '9825011122', itemId: 'preorder-indian-sp-raan-biryani', qty: 1, forDate: d, forTime: '20:00', mode: 'pickup', advance: 1000, note: 'Family function, extra salad', status: 'confirmed', source: 'phone', createdAt: Date.now() - 7200000 },
    { id: 'P102', name: 'Priya Desai', phone: '9898012345', itemId: 'preorder-sizzling-raan', qty: 1, forDate: d, forTime: '21:00', mode: 'dine-in', advance: 0, note: '', status: 'enquiry', source: 'app', createdAt: Date.now() - 1800000 },
  ]
}

function fresh(): Data {
  return { menu: MENU, orders: seedOrders(), riders: seedRiders, preorders: seedPreorders(), settings: defaultSettings, customer: null, cart: [], riderSession: null, adminSession: false }
}

// Older saved data used absolute photo paths ("/food/…"); make them relative so the app
// also works when hosted in a sub-folder (GitHub Pages).
const fixImg = (menu: Item[]) => menu.map((m) => (m.img && /^\/(food|icons)\//.test(m.img) ? { ...m, img: m.img.slice(1) } : m))

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw) as Data
      // keep menu edits but pick up any items added to the code menu later
      const known = new Set(d.menu.map((m) => m.id))
      // give older saved dishes a placeholder photo too
      const menu = d.menu.map((m) => (m.img ? m : { ...m, img: photoFor(m.section, m.name) }))
      return { ...fresh(), ...d, menu: fixImg([...menu, ...MENU.filter((m) => !known.has(m.id))]) }
    }
  } catch {
    /* ignore broken storage */
  }
  return fresh()
}

export function bill(lines: CartLine[], s: Settings) {
  const itemTotal = lines.reduce((t, l) => t + l.price * l.qty, 0)
  const gst = Math.round((itemTotal * s.gst) / 100)
  const deliveryFee = lines.length ? s.deliveryFee : 0
  return { itemTotal, gst, deliveryFee, total: itemTotal + gst + deliveryFee }
}

/* ---------- Shared sync (orders, menu, staff, pre-orders, settings) ----------
   Logins and the cart stay on each device; everything else is shared through the
   small server in sync-server.ts so every phone/PC on the Wi-Fi sees the same data. */
const SHARED = ['menu', 'orders', 'riders', 'preorders', 'settings'] as const
const LISTS = ['menu', 'orders', 'riders', 'preorders'] as const
type Shared = Pick<Data, (typeof SHARED)[number]>
const pickShared = (d: Data): Shared => ({ menu: d.menu, orders: d.orders, riders: d.riders, preorders: d.preorders, settings: d.settings })
const DEVICE_ID = Math.random().toString(36).slice(2)

function diff(prev: Shared, next: Shared) {
  const upsert: Record<string, unknown[]> = {}
  const remove: Record<string, string[]> = {}
  let changed = false
  for (const key of LISTS) {
    const before = new Map((prev[key] as { id: string }[]).map((e) => [e.id, JSON.stringify(e)]))
    const now = next[key] as { id: string }[]
    const up = now.filter((e) => before.get(e.id) !== JSON.stringify(e))
    const ids = new Set(now.map((e) => e.id))
    const gone = [...before.keys()].filter((id) => !ids.has(id))
    if (up.length) (upsert[key] = up), (changed = true)
    if (gone.length) (remove[key] = gone), (changed = true)
  }
  const settings = JSON.stringify(prev.settings) !== JSON.stringify(next.settings) ? next.settings : undefined
  if (settings) changed = true
  return changed ? { upsert, remove, settings } : null
}

export type SyncStatus = 'connecting' | 'live' | 'local'

function useStoreValue() {
  const [data, setData] = useState<Data>(load)
  const [sync, setSync] = useState<SyncStatus>('connecting')
  const skipWrite = useRef(false)
  const ref = useRef(data)
  ref.current = data
  const synced = useRef<Shared | null>(null) // last shared state agreed with the server
  const version = useRef(0)

  useEffect(() => {
    if (skipWrite.current) {
      skipWrite.current = false
      return
    }
    localStorage.setItem(KEY, JSON.stringify(data))
  }, [data])

  // Same-browser tabs (also the offline fallback when the sync server isn't running).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue && sync !== 'live') {
        skipWrite.current = true
        setData(JSON.parse(e.newValue))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [sync])

  // Connect to the shared server and listen for changes made on other devices.
  useEffect(() => {
    let es: EventSource | null = null
    let stopped = false
    const applyRemote = (v: number, state: Shared | null) => {
      if (!state || v < version.current) return
      version.current = v
      const fixed = { ...state, menu: fixImg(state.menu) }
      synced.current = state.menu.some((m, i) => m !== fixed.menu[i]) ? state : fixed // differing paths get re-sent once, fixed
      setData((d) => ({ ...d, ...fixed }))
    }
    ;(async () => {
      try {
        const r = await fetch('api/itf/state', { cache: 'no-store' })
        if (!r.ok) throw new Error('no sync server')
        const { version: v, state } = (await r.json()) as { version: number; state: Shared | null }
        if (stopped) return
        if (!state) {
          // First device to connect seeds the shared data with what it has.
          const mine = pickShared(ref.current)
          const res = await fetch('api/itf/ops', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origin: DEVICE_ID, replace: mine }) })
          version.current = (await res.json()).version
          synced.current = mine
        } else applyRemote(v, state)
        es = new EventSource('api/itf/events')
        es.onmessage = (e) => {
          const msg = JSON.parse(e.data) as { version: number; state: Shared | null }
          applyRemote(msg.version, msg.state)
        }
        es.onopen = () => setSync('live')
        es.onerror = () => setSync((s) => (s === 'live' ? 'connecting' : s))
        setSync('live')
      } catch {
        if (!stopped) setSync('local')
      }
    })()
    return () => {
      stopped = true
      es?.close()
    }
  }, [])

  // Send every local change of shared data to the server straight away.
  useEffect(() => {
    if (!synced.current) return
    const next = pickShared(data)
    const ops = diff(synced.current, next)
    if (!ops) return
    synced.current = next
    fetch('api/itf/ops', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origin: DEVICE_ID, ...ops }) })
      .then((r) => r.json())
      .then((r: { version: number }) => { if (r.version > version.current) version.current = r.version })
      .catch(() => setSync('local'))
  }, [data])

  const patch = useCallback((fn: (d: Data) => Partial<Data>) => setData((d) => ({ ...d, ...fn(d) })), [])
  const updateOrder = useCallback(
    (id: string, fn: (o: Order) => Partial<Order>) => patch((d) => ({ orders: d.orders.map((o) => (o.id === id ? { ...o, ...fn(o) } : o)) })),
    [patch],
  )

  const actions = useMemo(
    () => ({
      // customer
      login: (phone: string) =>
        patch((d) => ({ customer: d.customer?.phone === phone ? d.customer : { name: '', phone, addresses: [], selected: '' } })),
      saveProfile: (name: string, address?: Omit<Address, 'id'>) =>
        patch((d) => {
          if (!d.customer) return {}
          const addresses = [...d.customer.addresses]
          let selected = d.customer.selected
          if (address) {
            const a = { ...address, id: uid('A') }
            addresses.push(a)
            selected = a.id
          }
          return { customer: { ...d.customer, name, addresses, selected } }
        }),
      saveAddress: (a: Address) =>
        patch((d) => {
          if (!d.customer) return {}
          const exists = d.customer.addresses.some((x) => x.id === a.id)
          const addr = exists ? a : { ...a, id: uid('A') }
          const addresses = exists ? d.customer.addresses.map((x) => (x.id === a.id ? addr : x)) : [...d.customer.addresses, addr]
          return { customer: { ...d.customer, addresses, selected: addr.id } }
        }),
      removeAddress: (id: string) =>
        patch((d) => {
          if (!d.customer) return {}
          const addresses = d.customer.addresses.filter((a) => a.id !== id)
          return { customer: { ...d.customer, addresses, selected: d.customer.selected === id ? addresses[0]?.id || '' : d.customer.selected } }
        }),
      selectAddress: (id: string) => patch((d) => (d.customer ? { customer: { ...d.customer, selected: id } } : {})),
      logout: () => patch(() => ({ customer: null, cart: [] })),
      setQty: (item: Item, portion: Portion, qty: number) =>
        patch((d) => {
          const key = item.id + portion
          const price = (portion === 'half' ? item.half : item.full) || 0
          const rest = d.cart.filter((l) => l.key !== key)
          if (qty <= 0) return { cart: rest }
          const existing = d.cart.find((l) => l.key === key)
          if (existing) return { cart: d.cart.map((l) => (l.key === key ? { ...l, qty } : l)) }
          return { cart: [...d.cart, { key, itemId: item.id, name: item.name, portion, price, qty, diet: item.diet }] }
        }),
      clearCart: () => patch(() => ({ cart: [] })),
      reorder: (o: Order) => patch(() => ({ cart: o.lines.map((l) => ({ ...l })) })),
      placeOrder: (payment: 'cod' | 'upi', note: string): string | null => {
        const d = ref.current
        const address = d.customer?.addresses.find((a) => a.id === d.customer?.selected)
        if (!d.customer || !address || !d.cart.length) return null
        const b = bill(d.cart, d.settings)
        const n = Math.max(1000, ...d.orders.map((o) => Number(o.id.replace(/\D/g, '')) || 0)) + 1
        const now = Date.now()
        const order: Order = {
          id: `ITF${n}`, customer: { name: d.customer.name, phone: d.customer.phone }, address, lines: d.cart, ...b, payment, note,
          status: 'placed', otp: otp(), prepMins: d.settings.prepMins, createdAt: now, times: { placed: now },
        }
        setData((x) => ({ ...x, orders: [order, ...x.orders], cart: [] }))
        return order.id
      },
      cancelByCustomer: (id: string) => updateOrder(id, (o) => ({ status: 'cancelled', cancelReason: 'Cancelled by customer', times: { ...o.times, cancelled: Date.now() } })),
      requestPreorder: (p: Omit<Preorder, 'id' | 'status' | 'createdAt' | 'advance' | 'source'>) =>
        patch((d) => ({ preorders: [{ ...p, id: uid('P'), status: 'enquiry', source: 'app', advance: 0, createdAt: Date.now() }, ...d.preorders] })),

      // admin
      adminLogin: () => patch(() => ({ adminSession: true })),
      adminLogout: () => patch(() => ({ adminSession: false })),
      acceptOrder: (id: string, prepMins: number) => updateOrder(id, (o) => ({ status: 'preparing', prepMins, times: { ...o.times, preparing: Date.now() } })),
      markReady: (id: string) => updateOrder(id, (o) => ({ status: 'ready', times: { ...o.times, ready: Date.now() } })),
      rejectOrder: (id: string, reason: string) => updateOrder(id, (o) => ({ status: 'cancelled', cancelReason: reason, times: { ...o.times, cancelled: Date.now() } })),
      // Delivery staff are restaurant employees: an admin assignment is final, no accept/decline step.
      assignRider: (id: string, riderId: string) => updateOrder(id, (o) => ({ riderId, riderAccepted: true, times: { ...o.times, assigned: Date.now() } })),
      setMenuItem: (id: string, p: Partial<Item>) => patch((d) => ({ menu: d.menu.map((m) => (m.id === id ? { ...m, ...p } : m)) })),
      addMenuItem: (it: Omit<Item, 'id'>) => patch((d) => ({ menu: [...d.menu, { ...it, id: uid('custom-') }] })),
      removeMenuItem: (id: string) => patch((d) => ({ menu: d.menu.filter((m) => m.id !== id) })),
      saveRider: (r: Rider) => patch((d) => ({ riders: d.riders.some((x) => x.id === r.id) ? d.riders.map((x) => (x.id === r.id ? r : x)) : [...d.riders, r] })),
      newRiderId: () => uid('R'),
      savePreorder: (p: Preorder) => patch((d) => ({ preorders: d.preorders.some((x) => x.id === p.id) ? d.preorders.map((x) => (x.id === p.id ? p : x)) : [p, ...d.preorders] })),
      newPreorderId: () => uid('P'),
      setSettings: (s: Partial<Settings>) => patch((d) => ({ settings: { ...d.settings, ...s } })),
      resetDemo: () => setData({ ...fresh(), adminSession: true }),

      // rider
      riderLogin: (phone: string, pin: string): boolean => {
        const r = ref.current.riders.find((x) => x.phone === phone && x.pin === pin && x.active)
        if (r) patch(() => ({ riderSession: r.id }))
        return !!r
      },
      riderLogout: () => patch(() => ({ riderSession: null })),
      setOnline: (riderId: string, online: boolean) => patch((d) => ({ riders: d.riders.map((r) => (r.id === riderId ? { ...r, online } : r)) })),
      riderAccept: (id: string) => updateOrder(id, () => ({ riderAccepted: true })),
      riderDecline: (id: string) => updateOrder(id, () => ({ riderId: undefined, riderAccepted: false })),
      pickUp: (id: string) => updateOrder(id, (o) => ({ status: 'picked', times: { ...o.times, picked: Date.now() } })),
      deliver: (id: string) => updateOrder(id, (o) => ({ status: 'delivered', times: { ...o.times, delivered: Date.now() } })),
    }),
    [patch, updateOrder],
  )

  return { ...data, ...actions, sync }
}

type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue()
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}

export const RESTAURANT_INFO = RESTAURANT
export const isActive = (o: Order) => o.status !== 'delivered' && o.status !== 'cancelled'
