import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useStore, isActive, bill } from '../store'
import { MENU, SECTIONS, RESTAURANT, money, type Item } from '../data'
import { DietMark, FoodPic, Icon, Sheet, btn, input, telHref, time12, useToast } from '../ui'
import { Cart, Track } from './Checkout'
import { Account, AddressBook, Orders } from './Account'
import HomeHero from './HomeHero'

export type Tab = 'home' | 'menu' | 'orders' | 'account'
export type Nav = {
  tab: (t: Tab, section?: string, q?: string) => void
  item: (i: Item) => void
  cart: () => void
  track: (id: string) => void
  addresses: () => void
  toast: (m: string) => void
}

export default function Main({ onTab }: { onTab?: (t: Tab) => void }) {
  const store = useStore()
  const { cart, orders, customer } = store
  const [tab, setTab] = useState<Tab>('home')
  const [jump, setJump] = useState<{ id: string; n: number; q?: string } | null>(null)
  const [veg, setVegState] = useState(() => localStorage.getItem('itf-veg') === '1')
  const setVeg = (v: boolean) => { setVegState(v); localStorage.setItem('itf-veg', v ? '1' : '0') }
  const [item, setItem] = useState<Item | null>(null)
  const [overlay, setOverlay] = useState<{ type: 'cart' } | { type: 'track'; id: string } | null>(null)
  const [addresses, setAddresses] = useState(false)
  const [toastNode, toast] = useToast()
  useEffect(() => { onTab?.(tab) }, [tab, onTab])

  const nav: Nav = {
    tab: (t, section, q) => {
      setTab(t)
      if (section) setJump({ id: section, n: Date.now(), q })
    },
    item: setItem,
    cart: () => setOverlay({ type: 'cart' }),
    track: (id) => setOverlay({ type: 'track', id }),
    addresses: () => setAddresses(true),
    toast,
  }

  const count = cart.reduce((s, l) => s + l.qty, 0)
  const total = bill(cart, store.settings).itemTotal
  const active = orders.filter((o) => isActive(o) && o.customer.phone === customer?.phone).length

  return (
    <div className="absolute inset-0 flex flex-col bg-cream">
      <div className="relative min-h-0 flex-1">
        {tab === 'home' && <Home nav={nav} veg={veg} setVeg={setVeg} />}
        {tab === 'menu' && <MenuTab nav={nav} jump={jump} veg={veg} setVeg={setVeg} />}
        {tab === 'orders' && <Orders nav={nav} />}
        {tab === 'account' && <Account nav={nav} />}

        {count > 0 && (tab === 'home' || tab === 'menu') && (
          <button onClick={nav.cart} className="anim-pop absolute inset-x-3 bottom-3 z-20 flex h-[58px] items-center justify-between rounded-2xl bg-leaf-700 px-4 text-white shadow-[0_14px_30px_-10px_rgba(13,68,37,0.8)]">
            <span className="text-left leading-tight">
              <span className="block text-[11px] font-bold tracking-wide text-white/75 uppercase">{count} item{count > 1 ? 's' : ''} added</span>
              <span className="font-display text-lg font-bold">{money(total)} <span className="text-xs font-semibold text-white/70">+ taxes</span></span>
            </span>
            <span className="flex items-center gap-1 font-extrabold">View cart <Icon name="right" size={18} /></span>
          </button>
        )}
      </div>

      <nav className="relative z-20 grid shrink-0 grid-cols-4 border-t border-line bg-white pt-1.5 pb-2.5 sm:pb-6" aria-label="Main">
        {([['home', 'home', 'Home'], ['menu', 'book', 'Menu'], ['orders', 'receipt', 'Orders'], ['account', 'user', 'Account']] as const).map(([id, ic, label]) => (
          <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined} className={`relative flex flex-col items-center gap-0.5 py-1 text-[11px] font-bold transition ${tab === id ? 'text-chili' : 'text-stone-500'}`}>
            {tab === id && <span className="absolute -top-1.5 h-[3px] w-8 rounded-full bg-chili" />}
            <Icon name={ic} size={22} stroke={tab === id ? 2.4 : 1.8} />
            {label}
            {id === 'orders' && active > 0 && <span className="absolute top-0 right-[calc(50%-20px)] grid size-[18px] place-items-center rounded-full bg-chili text-[10px] text-white ring-2 ring-white">{active}</span>}
          </button>
        ))}
      </nav>

      <ItemSheet item={item} close={() => setItem(null)} toast={toast} />
      {overlay?.type === 'cart' && <Cart nav={nav} close={() => setOverlay(null)} />}
      {overlay?.type === 'track' && <Track id={overlay.id} nav={nav} close={() => setOverlay(null)} />}
      <AddressBook open={addresses} close={() => setAddresses(false)} />
      {toastNode}
    </div>
  )
}

/* ---------------- Home ---------------- */

function Home({ nav, veg, setVeg }: { nav: Nav; veg: boolean; setVeg: (v: boolean) => void }) {
  const { customer, menu, settings, orders } = useStore()
  const live = orders.find((o) => isActive(o) && o.customer.phone === customer?.phone)
  const okDiet = (m: Item) => !veg || m.diet === 'veg'
  const specials = menu.filter((m) => m.special && !m.preorder && m.available && okDiet(m))
  const featured = new Set(MENU.filter((m) => m.featured).map((m) => m.id))
  const pictured = menu.filter((m) => featured.has(m.id) && okDiet(m))

  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto pb-24">
      <HomeHero nav={nav} veg={veg} setVeg={setVeg} />

      {!settings.accepting && (
        <div className="mx-4 mt-3 flex items-start gap-3 rounded-2xl bg-chili-50 p-3 text-sm text-chili-dark ring-1 ring-chili/20">
          <Icon name="clock" size={18} className="mt-0.5" />
          <span><b>We're not taking orders right now.</b> Usual hours {time12(settings.opens)} – {time12(settings.closes)}. You can still browse the menu.</span>
        </div>
      )}

      {live && (
        <button onClick={() => nav.track(live.id)} className="mx-4 mt-3 flex w-[calc(100%-2rem)] items-center gap-3 rounded-2xl bg-leaf-800 p-3 text-left text-white">
          <span className="relative grid size-10 place-items-center rounded-xl bg-white/15"><Icon name={live.status === 'picked' ? 'bike' : 'flame'} size={20} /><span className="anim-ping absolute inset-0 rounded-xl bg-white/20" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold tracking-wide text-white/70 uppercase">Order #{live.id.replace('ITF', '')}</span>
            <span className="block font-bold">{live.status === 'placed' ? 'Waiting for restaurant to accept' : live.status === 'preparing' ? 'Being cooked on the tawa' : live.status === 'ready' ? 'Packed & ready for pickup' : 'On the way to you'}</span>
          </span>
          <span className="flex items-center text-sm font-extrabold text-haldi">Track <Icon name="right" size={16} /></span>
        </button>
      )}

      <SectionTitle title={veg ? 'Explore veg dishes' : 'Explore the menu'} action={<button onClick={() => nav.tab('menu')} className="text-sm font-bold text-chili">See all</button>} />
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
        {SECTIONS.filter((s) => !s.preorder && (!veg || menu.some((m) => m.section === s.id && m.diet === 'veg'))).map((s) => {
          const img = s.cover || menu.find((m) => m.section === s.id && m.img)?.img
          return (
            <button key={s.id} onClick={() => nav.tab('menu', s.id)} className="flex w-[76px] shrink-0 flex-col items-center gap-1.5 text-center">
              <FoodPic src={img} name={s.name} className="size-[72px] rounded-full ring-2 ring-white shadow-md" />
              <span className="text-[11.5px] leading-tight font-bold">{s.name.replace('Chicken ', '')}</span>
            </button>
          )
        })}
      </div>

      {specials.length > 0 && (
        <>
          <SectionTitle title="House specials" sub="Our own recipes, marked “Sp.” on the menu" action={<button onClick={() => nav.tab('menu', 'specials')} className="text-sm font-bold text-chili">See all</button>} />
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
            {specials.map((m) => (
              <button key={m.id} onClick={() => nav.item(m)} className="w-[150px] shrink-0 overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-line">
                <div className="relative">
                  <FoodPic src={m.img} name={m.name} className="h-28 w-full" />
                  <span className="absolute top-2 left-2 rounded-md bg-haldi px-1.5 py-0.5 text-[10px] font-extrabold text-leaf-950">★ SPECIAL</span>
                </div>
                <div className="p-2.5">
                  <div className="flex items-center gap-1.5"><DietMark diet={m.diet} size={12} /><span className="truncate text-[11px] font-semibold text-muted">{SECTIONS.find((s) => s.id === m.section)?.name}</span></div>
                  <p className="mt-0.5 line-clamp-2 min-h-[2.5em] text-sm leading-tight font-bold">{m.name}</p>
                  <div className="mt-1.5 flex items-center justify-between"><span className="text-sm font-extrabold text-leaf-800">{priceLabel(m).split(' / ').pop()}</span><span className="rounded-lg px-2 py-1 text-xs font-extrabold text-leaf-700 ring-1 ring-leaf-600/40">ADD +</span></div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <SectionTitle title="Straight from the kitchen" />
      <div className="mx-4 divide-y divide-line overflow-hidden rounded-3xl bg-white px-4 ring-1 ring-line">
        {pictured.map((m) => <ItemRow key={m.id} item={m} nav={nav} />)}
      </div>

      <div className="mx-4 mt-6 rounded-3xl bg-white p-5 ring-1 ring-line">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-leaf-50 text-leaf-700"><Icon name="store" size={22} /></span>
          <div>
            <p className="font-display text-lg font-bold">{RESTAURANT.name}</p>
            <p className="text-xs text-muted">{RESTAURANT.address}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-2xl bg-cream p-3"><p className="text-[11px] font-bold text-muted uppercase">Open</p><p className="font-bold">{time12(settings.opens)} – {time12(settings.closes)}</p></div>
          <div className="rounded-2xl bg-cream p-3"><p className="text-[11px] font-bold text-muted uppercase">Delivery</p><p className="font-bold">All over Vadodara</p></div>
        </div>
        <a href={telHref(RESTAURANT.phone)} className={`${btn.ghost} mt-3 h-11 w-full text-sm`}><Icon name="phone" size={16} /> Call {RESTAURANT.phoneLabel}</a>
      </div>
      <p className="mt-8 mb-4 text-center font-script text-2xl text-leaf-700/40">Where every visit feels like home</p>
    </div>
  )
}

function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mt-7 mb-3 flex items-end justify-between gap-3 px-4">
      <div>
        <h2 className="font-display text-xl font-extrabold">{title}</h2>
        {sub && <p className="text-xs text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

/* ---------------- Menu ---------------- */

function MenuTab({ nav, jump, veg, setVeg }: { nav: Nav; jump: { id: string; n: number; q?: string } | null; veg: boolean; setVeg: (v: boolean) => void }) {
  const { menu, cart } = useStore()
  const [q, setQ] = useState('')
  const [nonVeg, setNonVeg] = useState(false)
  const diet = veg ? 'veg' : nonVeg ? 'nonveg' : 'all'
  const [specialOnly, setSpecialOnly] = useState(false)
  const [active, setActive] = useState('specials')
  const [browse, setBrowse] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const refs = useRef<Record<string, HTMLElement | null>>({})

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return menu.filter((m) => (!t || m.name.toLowerCase().includes(t)) && (diet === 'all' || m.diet === diet) && (!specialOnly || m.special))
  }, [menu, q, diet, specialOnly])
  const specialSection = { id: 'specials', name: '★ House Specials', gu: 'ખાસ વાનગી', note: 'Our own recipes — marked “Sp.” on the printed menu.' }
  const groups = [
    ...(!q && !specialOnly ? [{ s: specialSection as (typeof SECTIONS)[number], items: filtered.filter((m) => m.special && !m.preorder) }] : []),
    ...SECTIONS.map((s) => ({ s, items: filtered.filter((m) => m.section === s.id) })),
  ].filter((g) => g.items.length)

  const scrollTo = (id: string) => {
    const el = refs.current[id]
    if (el && scroller.current) scroller.current.scrollTo({ top: el.offsetTop - (head.current?.offsetHeight || 0) + 2, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!jump) return
    if (jump.q) setQ(jump.q)
    if (jump.id === 'search') searchRef.current?.focus()
    else setTimeout(() => scrollTo(jump.id), 60)
  }, [jump])

  const onScroll = () => {
    const top = (scroller.current?.scrollTop || 0) + (head.current?.offsetHeight || 0) + 8
    let cur = groups[0]?.s.id
    for (const g of groups) if ((refs.current[g.s.id]?.offsetTop || 0) <= top) cur = g.s.id
    if (cur && cur !== active) {
      setActive(cur)
      document.getElementById(`chip-${cur}`)?.scrollIntoView({ block: 'nearest', inline: 'center' })
    }
  }

  return (
    <div ref={scroller} onScroll={onScroll} className="no-scrollbar absolute inset-0 overflow-y-auto pb-28">
      <div ref={head} className="sticky top-0 z-10 bg-white shadow-[0_1px_0_#e7e3d8]">
        <div className="px-4 pt-2">
          <h1 className="font-display text-2xl font-extrabold">Menu</h1>
          <label className="mt-2 flex h-11 items-center gap-2 rounded-2xl bg-cream px-3 ring-1 ring-line focus-within:ring-2 focus-within:ring-leaf-600">
            <Icon name="search" size={18} className="text-muted" />
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes" aria-label="Search dishes" className="w-full bg-transparent text-[15px] outline-none" />
            {q && <button onClick={() => setQ('')} aria-label="Clear search"><Icon name="x" size={16} /></button>}
          </label>
          <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto pb-2.5">
            <Chip on={veg} set={() => { setVeg(!veg); setNonVeg(false) }}><DietMark diet="veg" size={12} /> Veg mode</Chip>
            <Chip on={diet === 'nonveg'} set={() => { setNonVeg(!nonVeg); setVeg(false) }}><DietMark diet="nonveg" size={12} /> Non-veg</Chip>
            <Chip on={specialOnly} set={() => setSpecialOnly(!specialOnly)}>★ House specials</Chip>
          </div>
        </div>
        {!q && (
          <div className="no-scrollbar flex gap-1 overflow-x-auto border-t border-line px-3" role="tablist">
            {groups.map(({ s }) => (
              <button id={`chip-${s.id}`} key={s.id} role="tab" aria-selected={active === s.id} onClick={() => scrollTo(s.id)}
                className={`shrink-0 border-b-[3px] px-2.5 py-2.5 text-[13px] font-bold whitespace-nowrap transition ${active === s.id ? 'border-chili text-chili' : 'border-transparent text-muted'}`}>
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {groups.length === 0 && (
        <div className="px-8 py-20 text-center">
          <Icon name="search" size={36} className="mx-auto text-stone-300" />
          <p className="mt-3 font-bold">No dishes match “{q}”</p>
          <p className="text-sm text-muted">Try another name or clear the filters.</p>
        </div>
      )}

      {groups.map(({ s, items }) => (
        <section key={s.id} ref={(el) => { refs.current[s.id] = el }} className="px-4 pt-6">
          {s.preorder ? (
            <div className="leaf-bg overflow-hidden rounded-3xl p-4 text-white">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-gu text-xs text-white/70">{s.gu}</p>
                  <h2 className="font-display text-2xl font-extrabold">{s.name}</h2>
                </div>
                <span className="rounded-full bg-chili px-2.5 py-1 text-[10px] font-extrabold tracking-widest uppercase">By call only</span>
              </div>
              <p className="mt-1 text-sm text-white/85">{s.note} Raan is not sold through the app.</p>
              <div className="mt-3 space-y-2">
                {items.map((m) => <PreorderRow key={m.id} item={m} onOpen={() => nav.item(m)} />)}
              </div>
              <a href={telHref(RESTAURANT.phone)} className="mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl bg-white font-extrabold text-chili"><Icon name="phone" size={18} /> Call {RESTAURANT.phoneLabel} to book</a>
            </div>
          ) : (
            <>
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl font-extrabold">{s.name} <span className="text-sm font-bold text-muted">({items.length})</span></h2>
                <span className="font-gu text-xs text-muted">{s.gu}</span>
              </div>
              <p className="text-xs text-muted">{s.note}</p>
              <div className="mt-2 divide-y divide-line rounded-3xl bg-white px-4 ring-1 ring-line">
                {items.map((m) => <ItemRow key={m.id} item={m} nav={nav} />)}
              </div>
            </>
          )}
        </section>
      ))}

      {!q && groups.length > 0 && (
        <button onClick={() => setBrowse(true)} className={`sticky z-10 ml-auto mr-4 mt-4 flex w-fit items-center ${cart.length ? 'bottom-[76px]' : 'bottom-4'} gap-2 rounded-full bg-ink px-4 py-3 text-sm font-extrabold text-white shadow-xl`}>
          <Icon name="book" size={16} /> Browse menu
        </button>
      )}
      <Sheet open={browse} close={() => setBrowse(false)} title="Jump to section">
        <div className="px-3">
          {groups.map(({ s, items }) => (
            <button key={s.id} onClick={() => { setBrowse(false); setTimeout(() => scrollTo(s.id), 50) }} className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left font-bold hover:bg-cream ${active === s.id ? 'text-chili' : ''}`}>
              {s.name}<span className="text-sm text-muted">{items.length}</span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

function Chip({ on, set, children }: { on: boolean; set: () => void; children: ReactNode }) {
  return (
    <button onClick={set} aria-pressed={on} className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold ring-1 transition ${on ? 'bg-leaf-50 text-leaf-800 ring-leaf-600' : 'bg-white text-ink ring-line'}`}>
      {children}{on && <Icon name="x" size={13} />}
    </button>
  )
}

function PreorderRow({ item, onOpen }: { item: Item; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="flex w-full items-center gap-3 rounded-2xl bg-white/10 p-2 text-left ring-1 ring-white/15 transition hover:bg-white/15">
      <FoodPic src={item.img} name={item.name} className="size-14 rounded-xl bg-white/90" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-tight">{item.name}</span>
        <span className="text-sm font-extrabold text-haldi">{item.full ? money(item.full) : 'Price on call'}</span>
      </span>
      <Icon name="right" size={18} className="text-white/70" />
    </button>
  )
}

export function priceLabel(m: Item) {
  if (!m.full) return 'Price on call'
  return m.half ? `${money(m.half)} / ${money(m.full)}` : money(m.full)
}

function ItemRow({ item, nav }: { item: Item; nav: Nav }) {
  const { cart, setQty, settings } = useStore()
  const inCart = cart.filter((l) => l.itemId === item.id)
  const qty = inCart.reduce((s, l) => s + l.qty, 0)
  const sold = !item.available
  const add = () => {
    if (item.preorder || item.half) return nav.item(item)
    setQty(item, 'full', qty + 1)
    if (qty === 0) nav.toast(`${item.name} added`)
  }
  const control = sold ? (
    <span className="rounded-xl bg-stone-100 px-3 py-2 text-xs font-extrabold text-stone-500">Sold out</span>
  ) : qty > 0 && !item.half ? (
    <div className="flex h-9 w-[92px] items-center justify-between rounded-xl bg-leaf-700 text-white shadow-md">
      <button onClick={() => setQty(item, 'full', qty - 1)} aria-label={`Remove one ${item.name}`} className="grid h-full w-8 place-items-center"><Icon name="minus" size={16} stroke={3} /></button>
      <span className="font-extrabold">{qty}</span>
      <button onClick={() => setQty(item, 'full', qty + 1)} aria-label={`Add one ${item.name}`} className="grid h-full w-8 place-items-center"><Icon name="plus" size={16} stroke={3} /></button>
    </div>
  ) : (
    <button onClick={add} disabled={!settings.accepting && !item.preorder} className="flex h-9 w-[92px] items-center justify-center gap-1 rounded-xl bg-white text-[15px] font-extrabold text-leaf-700 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.25)] ring-1 ring-leaf-600/40 disabled:text-stone-400 disabled:ring-line">
      {qty > 0 ? `${qty} · Edit` : 'ADD'}{qty === 0 && <Icon name="plus" size={13} stroke={3} />}
    </button>
  )

  return (
    <div className={`flex gap-3 py-4 ${sold ? 'opacity-60' : ''}`}>
      <button onClick={() => nav.item(item)} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <DietMark diet={item.diet} />
          {item.special && <span className="rounded bg-haldi-50 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-amber-800">★ HOUSE SPECIAL</span>}
        </div>
        <p className="mt-1 font-display text-[17px] leading-snug font-bold">{item.name}</p>
        <p className="mt-0.5 text-[15px] font-bold">{priceLabel(item)}</p>
        {item.half && <p className="mt-0.5 text-xs text-muted">Half & full portions</p>}
      </button>
      {item.img ? (
        <div className="relative w-[126px] shrink-0 pb-4">
          <button onClick={() => nav.item(item)} className="block overflow-hidden rounded-[20px] shadow-[0_10px_22px_-12px_rgba(60,30,0,0.55)] ring-1 ring-black/5" aria-label={`View ${item.name}`}><FoodPic src={item.img} name={item.name} className="h-[120px] w-[126px] transition duration-300 hover:scale-105" /></button>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2">{control}</div>
        </div>
      ) : (
        <div className="flex shrink-0 items-center">{control}</div>
      )}
    </div>
  )
}

/* ---------------- Item / pre-order sheet ---------------- */

function ItemSheet({ item, close, toast }: { item: Item | null; close: () => void; toast: (m: string) => void }) {
  if (!item) return null
  return item.preorder ? <PreorderSheet item={item} close={close} toast={toast} /> : <PortionSheet item={item} close={close} />
}

function PortionSheet({ item, close }: { item: Item; close: () => void }) {
  const { cart, setQty, settings } = useStore()
  const sec = SECTIONS.find((s) => s.id === item.section)
  const q = (p: 'half' | 'full') => cart.find((l) => l.key === item.id + p)?.qty || 0
  const portions = (item.half ? (['half', 'full'] as const) : (['full'] as const)).filter((p) => (p === 'half' ? item.half : item.full))
  const sum = portions.reduce((s, p) => s + q(p) * ((p === 'half' ? item.half : item.full) || 0), 0)
  return (
    <Sheet open close={close}>
      {item.img && <img src={item.img} alt={item.name} className="mx-4 aspect-[16/10] w-[calc(100%-2rem)] rounded-3xl object-cover shadow-lg" />}
      <div className="px-5 pt-4">
        <div className="flex items-center gap-2"><DietMark diet={item.diet} />{item.special && <span className="rounded bg-haldi-50 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800">★ HOUSE SPECIAL</span>}</div>
        <h2 className="mt-1.5 font-display text-2xl font-extrabold">{item.name}</h2>
        <p className="text-sm text-muted">{sec?.name} · {sec?.note}</p>
        {!item.available && <p className="mt-3 rounded-2xl bg-stone-100 p-3 text-sm font-bold text-stone-600">Sold out for today.</p>}
        {item.available && (
          <>
            <p className="mt-5 text-sm font-extrabold">{portions.length > 1 ? 'Choose portion' : 'Quantity'}</p>
            <div className="mt-2 divide-y divide-line rounded-2xl ring-1 ring-line">
              {portions.map((p) => {
                const price = (p === 'half' ? item.half : item.full) || 0
                const n = q(p)
                return (
                  <div key={p} className="flex items-center justify-between p-3.5">
                    <div><p className="font-bold capitalize">{p}</p><p className="text-sm text-muted">{money(price)}</p></div>
                    {n === 0 ? (
                      <button disabled={!settings.accepting} onClick={() => setQty(item, p, 1)} className="h-9 w-[92px] rounded-xl font-extrabold text-leaf-700 ring-1 ring-leaf-600/40 disabled:text-stone-400 disabled:ring-line">ADD +</button>
                    ) : (
                      <div className="flex h-9 w-[92px] items-center justify-between rounded-xl bg-leaf-700 text-white">
                        <button onClick={() => setQty(item, p, n - 1)} aria-label={`Remove one ${p}`} className="grid h-full w-8 place-items-center"><Icon name="minus" size={16} stroke={3} /></button>
                        <span className="font-extrabold">{n}</span>
                        <button onClick={() => setQty(item, p, n + 1)} aria-label={`Add one ${p}`} className="grid h-full w-8 place-items-center"><Icon name="plus" size={16} stroke={3} /></button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            {!settings.accepting && <p className="mt-3 text-sm font-semibold text-chili">The restaurant isn't taking orders right now.</p>}
          </>
        )}
        <button onClick={close} className={`${btn.green} mt-5 h-13 w-full py-3.5 text-base`}>{sum > 0 ? `Done · ${money(sum)}` : 'Close'}</button>
      </div>
    </Sheet>
  )
}

function PreorderSheet({ item, close, toast }: { item: Item; close: () => void; toast: (m: string) => void }) {
  const { customer, requestPreorder } = useStore()
  const [form, setForm] = useState(false)
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  const [v, setV] = useState({ forDate: tomorrow, forTime: '20:00', qty: 1, mode: 'pickup' as 'pickup' | 'dine-in', note: '' })
  const h = new Date().getHours()
  const callsOpen = h >= 11 && h < 17
  const submit = () => {
    requestPreorder({ name: customer?.name || '', phone: customer?.phone || '', itemId: item.id, qty: v.qty, forDate: v.forDate, forTime: v.forTime, mode: v.mode, note: v.note })
    toast('Request sent — we will call you back')
    close()
  }
  return (
    <Sheet open close={close}>
      <div className="leaf-bg relative mx-4 grid h-52 place-items-center overflow-hidden rounded-3xl">
        {item.img ? <img src={item.img} alt={item.name} className="h-48 drop-shadow-2xl" /> : <span className="font-script text-5xl text-white/90">Raan</span>}
        <span className="absolute top-3 left-3 rounded-full bg-chili px-2.5 py-1 text-[10px] font-extrabold tracking-widest text-white uppercase">Pre-order only</span>
      </div>
      <div className="px-5 pt-4">
        <h2 className="font-display text-2xl font-extrabold">{item.name}</h2>
        <p className="font-display text-xl font-bold text-leaf-800">{item.full ? money(item.full) : 'Price on call'}</p>
        <ul className="mt-4 space-y-2.5 text-sm">
          <li className="flex gap-2.5"><Icon name="phone" size={18} className="text-chili" /><span>Booked <b>only by phone call</b>. Not available for app ordering or delivery.</span></li>
          <li className="flex gap-2.5"><Icon name="clock" size={18} className="text-chili" /><span>We take pre-order calls <b>{RESTAURANT.preorderWindow}</b>. {callsOpen ? <span className="font-bold text-leaf-700">Lines are open now.</span> : <span className="font-bold text-chili">Lines are closed right now.</span>}</span></li>
          <li className="flex gap-2.5"><Icon name="flame" size={18} className="text-chili" /><span>Slow-cooked to order. We'll confirm the date, time and advance on the call.</span></li>
        </ul>
        <a href={telHref(RESTAURANT.phone)} className={`${btn.primary} mt-5 h-14 w-full text-base`}><Icon name="phone" size={18} /> Call {RESTAURANT.phoneLabel}</a>
        {!form ? (
          <button onClick={() => setForm(true)} className={`${btn.ghost} mt-2 h-12 w-full text-sm`}>Can't call now? Request a call-back</button>
        ) : (
          <div className="anim-pop mt-4 rounded-3xl bg-cream p-4 ring-1 ring-line">
            <p className="font-bold">Request a call-back</p>
            <p className="text-xs text-muted">We'll call {customer?.phone ? `+91 ${customer.phone}` : 'you'} during {RESTAURANT.preorderWindow} to confirm.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="text-xs font-bold">Date<input type="date" min={tomorrow} className={`${input} mt-1 py-2.5 text-sm`} value={v.forDate} onChange={(e) => setV({ ...v, forDate: e.target.value })} /></label>
              <label className="text-xs font-bold">Time<input type="time" className={`${input} mt-1 py-2.5 text-sm`} value={v.forTime} onChange={(e) => setV({ ...v, forTime: e.target.value })} /></label>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-2xl bg-white p-2 pl-4 ring-1 ring-line">
              <span className="text-sm font-bold">Quantity</span>
              <div className="flex items-center gap-3">
                <button className={btn.icon} aria-label="Less" onClick={() => setV({ ...v, qty: Math.max(1, v.qty - 1) })}><Icon name="minus" size={16} /></button>
                <span className="w-4 text-center font-extrabold">{v.qty}</span>
                <button className={btn.icon} aria-label="More" onClick={() => setV({ ...v, qty: Math.min(10, v.qty + 1) })}><Icon name="plus" size={16} /></button>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(['pickup', 'dine-in'] as const).map((m) => (
                <button key={m} onClick={() => setV({ ...v, mode: m })} className={`rounded-2xl py-2.5 text-sm font-bold capitalize ring-1 ${v.mode === m ? 'bg-leaf-700 text-white ring-leaf-700' : 'bg-white ring-line'}`}>{m === 'pickup' ? 'Takeaway' : 'Dine-in'}</button>
              ))}
            </div>
            <textarea rows={2} className={`${input} mt-2 text-sm`} placeholder="Occasion or notes (optional)" value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} />
            <button onClick={submit} className={`${btn.green} mt-3 h-12 w-full`}>Send request</button>
          </div>
        )}
      </div>
    </Sheet>
  )
}
