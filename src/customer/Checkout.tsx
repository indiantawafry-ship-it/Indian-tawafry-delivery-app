import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useStore, bill } from '../store'
import { RESTAURANT, money } from '../data'
import { DietMark, Icon, btn, clock, telHref, useNow } from '../ui'
import type { Nav } from './Main'

function Screen({ title, sub, close, children, footer }: { title: string; sub?: string; close: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="anim-pop absolute inset-0 z-30 flex flex-col bg-cream">
      <header className="flex shrink-0 items-center gap-2 bg-white px-2 pt-1 pb-2 shadow-[0_1px_0_#e7e3d8]">
        <button onClick={close} aria-label="Back" className={btn.icon}><Icon name="left" size={24} /></button>
        <div className="min-w-0">
          <h1 className="truncate font-display text-lg font-extrabold">{title}</h1>
          {sub && <p className="truncate text-xs text-muted">{sub}</p>}
        </div>
      </header>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">{children}</div>
      {footer}
    </div>
  )
}

const card = 'mx-4 mt-3 rounded-3xl bg-white p-4 ring-1 ring-line'

/* ---------------- Cart & checkout ---------------- */

export function Cart({ nav, close }: { nav: Nav; close: () => void }) {
  const { cart, menu, setQty, removeLine, settings, customer, placeOrder } = useStore()
  const [note, setNote] = useState('')
  const [pay, setPay] = useState<'cod' | 'upi'>('cod')
  const [placed, setPlaced] = useState<string | null>(null)
  const b = bill(cart, settings)
  const addr = customer?.addresses.find((a) => a.id === customer.selected)
  const gone = cart.filter((l) => l.unavailable)
  const short = Math.max(0, settings.minOrder - b.itemTotal)
  const blocked = !settings.accepting ? 'The restaurant is not taking orders right now' : !addr ? 'Add a delivery address' : !settings.areas.includes(addr.area) ? `We don't deliver to ${addr.area} right now. Choose another address` : gone.length ? `Remove sold out: ${gone.map((l) => l.name).join(', ')}` : short > 0 ? `Add ${money(short)} more to place order (minimum ${money(settings.minOrder)})` : ''

  if (placed) return <Placed id={placed} done={() => { close(); nav.track(placed) }} />

  if (!cart.length)
    return (
      <Screen title="Your cart" close={close}>
        <div className="flex flex-col items-center px-10 pt-24 text-center">
          <div className="grid size-28 place-items-center rounded-full bg-leaf-50 text-leaf-700"><Icon name="bag" size={48} stroke={1.5} /></div>
          <h2 className="mt-5 font-display text-2xl font-extrabold">Your cart is empty</h2>
          <p className="mt-1 text-muted">Add some tikka or a tawa gravy to get started.</p>
          <button onClick={() => { close(); nav.tab('menu') }} className={`${btn.primary} mt-6 h-12`}>Browse menu</button>
        </div>
      </Screen>
    )

  return (
    <Screen
      title={RESTAURANT.name}
      sub={`Delivery in ${settings.prepMins + 15}–${settings.prepMins + 25} min${addr ? ` to ${addr.label}` : ''}`}
      close={close}
      footer={
        <div className="shrink-0 border-t border-line bg-white px-4 pt-3 pb-4 sm:pb-7">
          {blocked && <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-chili"><Icon name="info" size={14} />{blocked}</p>}
          <button disabled={!!blocked} onClick={() => setPlaced(placeOrder(pay, note.trim()))} className={`${btn.primary} h-14 w-full !justify-between px-5 text-base`}>
            <span className="text-left leading-tight"><span className="block text-[11px] font-bold opacity-80">TOTAL</span>{money(b.total)}</span>
            <span className="flex items-center gap-1">Place order <Icon name="right" size={18} /></span>
          </button>
        </div>
      }
    >
      <div className={card}>
        <div className="divide-y divide-line">
          {cart.map((l) => {
            const it = menu.find((m) => m.id === l.itemId)
            return (
              <div key={l.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <DietMark diet={l.diet} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight">{l.name}</p>
                  <p className="text-xs text-muted">{it?.half ? (l.portion === 'half' ? 'Half' : 'Full') + ' · ' : ''}{money(l.price)}</p>
                </div>
                {l.unavailable ? (
                  <button onClick={() => removeLine(l.key)} className="h-8 rounded-lg bg-chili-50 px-3 text-xs font-extrabold text-chili ring-1 ring-chili/30">Sold out · Remove</button>
                ) : (
                <div className="flex h-8 w-[84px] items-center justify-between rounded-lg bg-leaf-50 text-leaf-800 ring-1 ring-leaf-600/30">
                  <button aria-label={`Remove one ${l.name}`} className="grid h-full w-7 place-items-center" onClick={() => it && setQty(it, l.portion, l.qty - 1)}><Icon name="minus" size={14} stroke={3} /></button>
                  <span className="text-sm font-extrabold">{l.qty}</span>
                  <button aria-label={`Add one ${l.name}`} className="grid h-full w-7 place-items-center" onClick={() => it && setQty(it, l.portion, l.qty + 1)}><Icon name="plus" size={14} stroke={3} /></button>
                </div>
                )}
                <p className="w-14 text-right text-sm font-bold">{money(l.price * l.qty)}</p>
              </div>
            )
          })}
        </div>
        <button onClick={() => { close(); nav.tab('menu') }} className="mt-3 flex items-center gap-1 text-sm font-bold text-chili"><Icon name="plus" size={16} /> Add more items</button>
      </div>

      <div className={card}>
        <label className="flex items-center gap-2 text-sm font-bold"><Icon name="note" size={18} className="text-muted" />Cooking instructions</label>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. less spicy, no onion, extra chutney" className="mt-2 w-full resize-none rounded-2xl bg-cream p-3 text-sm outline-none ring-1 ring-line focus:ring-2 focus:ring-leaf-600" />
      </div>

      <div className={card}>
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-chili-50 text-chili"><Icon name="pin" size={20} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-muted">Deliver to</p>
            {addr ? (
              <>
                <p className="font-bold">{addr.label}</p>
                <p className="text-sm text-muted">{addr.line}, {addr.area}, Vadodara{addr.landmark ? ` · Near ${addr.landmark}` : ''}</p>
              </>
            ) : <p className="font-bold">No address selected</p>}
          </div>
          <button onClick={nav.addresses} className="text-sm font-extrabold text-chili">Change</button>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-cream px-3 py-2 text-sm"><Icon name="user" size={16} className="text-muted" /> {customer?.name}, +91 {customer?.phone}</div>
      </div>

      <div className={card}>
        <p className="font-display text-lg font-bold">Payment</p>
        <p className="text-xs text-muted">Pay when your food arrives.</p>
        <div className="mt-3 space-y-2">
          {([['cod', 'cash', 'Cash on delivery', 'Pay the rider in cash'], ['upi', 'wallet', 'UPI on delivery', 'Scan the rider’s QR with any UPI app']] as const).map(([id, ic, t, d]) => (
            <label key={id} className={`flex items-center gap-3 rounded-2xl p-3 ring-1 transition ${pay === id ? 'bg-leaf-50 ring-2 ring-leaf-600' : 'ring-line'}`}>
              <input type="radio" name="pay" className="sr-only" checked={pay === id} onChange={() => setPay(id)} />
              <span className="grid size-10 place-items-center rounded-xl bg-white text-leaf-700 ring-1 ring-line"><Icon name={ic} size={20} /></span>
              <span className="flex-1"><span className="block font-bold">{t}</span><span className="text-xs text-muted">{d}</span></span>
              <span className={`grid size-5 place-items-center rounded-full ring-2 ${pay === id ? 'bg-leaf-600 ring-leaf-600' : 'ring-stone-300'}`}>{pay === id && <Icon name="check" size={12} stroke={3.5} className="text-white" />}</span>
            </label>
          ))}
        </div>
      </div>

      <div className={card}>
        <p className="font-display text-lg font-bold">Bill details</p>
        <dl className="mt-2 space-y-1.5 text-sm">
          <Row k="Item total" v={money(b.itemTotal)} />
          <Row k="Delivery fee" v={money(b.deliveryFee)} />
          <Row k={`GST (${settings.gst}%)`} v={money(b.gst)} />
          <div className="my-2 border-t border-dashed border-line" />
          <Row k="To pay" v={money(b.total)} strong />
        </dl>
      </div>
      <p className="mx-6 mt-4 mb-6 text-center text-xs text-muted">Orders can be cancelled until the restaurant accepts them.</p>
    </Screen>
  )
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return <div className={`flex justify-between ${strong ? 'text-base font-extrabold' : 'text-muted'}`}><dt>{k}</dt><dd className={strong ? '' : 'text-ink'}>{v}</dd></div>
}

function Placed({ id, done }: { id: string; done: () => void }) {
  const { unsent } = useStore()
  const next = useRef(done)
  next.current = done
  useEffect(() => {
    const t = setTimeout(() => next.current(), 2400)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="leaf-bg absolute inset-0 z-40 flex flex-col items-center justify-center px-8 text-center text-white">
      <div className="relative grid size-32 place-items-center">
        <span className="anim-burst absolute inset-0 rounded-full bg-haldi/50" />
        <span className="anim-burst absolute inset-0 rounded-full bg-white/40 [animation-delay:0.3s]" />
        <span className="anim-pop relative grid size-28 place-items-center rounded-full bg-white text-leaf-700 shadow-2xl">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="anim-check" d="M20 6 9 17l-5-5" /></svg>
        </span>
      </div>
      <h1 className="anim-rise mt-8 font-display text-3xl font-extrabold [animation-delay:0.4s]">Order placed!</h1>
      <p className="mt-2 text-white/80">Order #{id.replace('ITF', '')} {unsent ? 'will be sent as soon as you are back online.' : 'has been sent to the kitchen.'}</p>
      <button onClick={done} className="mt-8 text-sm font-bold text-haldi underline underline-offset-4">Track order</button>
    </div>
  )
}

/* ---------------- Live tracking ---------------- */

const steps = [
  { key: 'placed', label: 'Order placed', icon: 'receipt' },
  { key: 'preparing', label: 'Accepted & cooking', icon: 'flame' },
  { key: 'ready', label: 'Packed & ready', icon: 'box' },
  { key: 'picked', label: 'Out for delivery', icon: 'bike' },
  { key: 'delivered', label: 'Delivered', icon: 'check' },
] as const

export function Track({ id, nav, close }: { id: string; nav: Nav; close: () => void }) {
  const { orders, riders, cancelByCustomer, reorder, unsent } = useStore()
  const now = useNow(10000)
  const o = orders.find((x) => x.id === id)
  if (!o) return null
  const rider = riders.find((r) => r.id === o.riderId)
  const idx = o.status === 'cancelled' ? -1 : steps.findIndex((s) => s.key === o.status)
  const arrive =
    o.status === 'preparing' ? (o.times.preparing || now) + (o.prepMins + 20) * 60000
    : o.status === 'ready' ? (o.times.ready || now) + 25 * 60000
    : o.status === 'picked' ? (o.times.picked || now) + 20 * 60000 : 0
  const mins = arrive ? Math.max(1, Math.round((arrive - now) / 60000)) : 0
  const head =
    o.status === 'placed' ? ['Waiting for the restaurant', 'We’ll confirm your order in a moment']
    : o.status === 'preparing' ? ['Your food is on the tawa', `Arriving by ${clock(arrive)}`]
    : o.status === 'ready' ? [rider ? `${rider.name.split(' ')[0]} is heading to the restaurant` : 'Packed and ready', rider ? `Arriving by ${clock(arrive)}` : 'Assigning our delivery staff']
    : o.status === 'picked' ? ['On the way to you', `Arriving in about ${mins} min`]
    : o.status === 'delivered' ? ['Delivered. Enjoy your meal!', `Delivered at ${clock(o.times.delivered || now)}`]
    : ['Order cancelled', o.cancelReason || '']

  return (
    <Screen title={`Order #${o.id.replace('ITF', '')}`} sub={`${o.lines.reduce((s, l) => s + l.qty, 0)} items · ${money(o.total)}`} close={close}>
      {unsent && <p className="flex items-center gap-2 bg-haldi-50 px-4 py-2.5 text-xs font-bold text-amber-900"><Icon name="info" size={15} /> No connection. Your latest change will be sent when you are back online.</p>}
      <TrackMap status={o.status} />
      <div className="relative -mt-8 mx-4 rounded-3xl bg-white p-5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.3)] ring-1 ring-line">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className={`font-display text-[22px] leading-tight font-extrabold ${o.status === 'cancelled' ? 'text-chili' : ''}`}>{head[0]}</h2>
            <p className="mt-1 text-sm text-muted">{head[1]}</p>
          </div>
          {mins > 0 && <div className="shrink-0 rounded-2xl bg-leaf-700 px-3 py-2 text-center text-white"><p className="font-display text-2xl leading-none font-extrabold">{mins}</p><p className="text-[10px] font-bold">MIN</p></div>}
        </div>
        {o.status !== 'cancelled' && (
          <ol className="mt-5 space-y-0">
            {steps.map((s, i) => {
              const done = i <= idx
              const t = o.times[s.key]
              return (
                <li key={s.key} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < steps.length - 1 && <span className={`absolute top-8 left-[15px] h-[calc(100%-24px)] w-0.5 ${i < idx ? 'bg-leaf-600' : 'bg-line'}`} />}
                  <span className={`relative grid size-8 shrink-0 place-items-center rounded-full ${done ? 'bg-leaf-600 text-white' : 'bg-stone-100 text-stone-400'} ${i === idx && o.status !== 'delivered' ? 'ring-4 ring-leaf-600/20' : ''}`}>
                    <Icon name={s.icon} size={15} stroke={2.5} />
                  </span>
                  <div className="flex flex-1 items-center justify-between pt-1">
                    <span className={`text-sm font-bold ${done ? '' : 'text-stone-400'}`}>{s.label}</span>
                    {t && <span className="text-xs text-muted">{clock(t)}</span>}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {o.status !== 'delivered' && o.status !== 'cancelled' && (
        <div className="mx-4 mt-3 flex items-center gap-3 rounded-3xl bg-haldi-50 p-4 ring-1 ring-haldi/40">
          <Icon name="shield" size={22} className="text-amber-700" />
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900">Delivery OTP</p>
            <p className="text-xs text-amber-900/70">Share only when you receive your food.</p>
          </div>
          <p className="font-display text-2xl font-extrabold tracking-[0.25em] text-amber-900">{o.otp}</p>
        </div>
      )}

      {rider && o.status !== 'cancelled' && (
        <div className={`${card} flex items-center gap-3`}>
          <span className="grid size-12 place-items-center rounded-full bg-leaf-700 font-display text-lg font-bold text-white">{rider.name[0]}</span>
          <div className="flex-1">
            <p className="font-bold">{rider.name}</p>
            <p className="text-xs text-muted">{o.status === 'delivered' ? 'Delivered your order' : 'Indian Tawa Fry delivery staff'} · {rider.vehicle}</p>
          </div>
          {o.status !== 'delivered' && <a href={telHref(rider.phone)} aria-label={`Call ${rider.name}`} className="grid size-11 place-items-center rounded-full bg-leaf-50 text-leaf-700 ring-1 ring-leaf-200"><Icon name="phone" size={18} /></a>}
        </div>
      )}

      <div className={card}>
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold">Order details</p>
          <span className="text-xs text-muted">{o.payment === 'cod' ? 'Cash on delivery' : 'UPI on delivery'}</span>
        </div>
        <div className="mt-2 space-y-1.5 text-sm">
          {o.lines.map((l) => (
            <div key={l.key} className="flex items-center gap-2"><DietMark diet={l.diet} size={12} /><span className="flex-1">{l.qty} × {l.name}{l.portion === 'half' ? ' (Half)' : ''}</span><span>{money(l.price * l.qty)}</span></div>
          ))}
        </div>
        <div className="mt-3 space-y-1 border-t border-dashed border-line pt-3 text-sm text-muted">
          <div className="flex justify-between"><span>Item total</span><span>{money(o.itemTotal)}</span></div>
          <div className="flex justify-between"><span>Delivery fee</span><span>{money(o.deliveryFee)}</span></div>
          <div className="flex justify-between"><span>GST</span><span>{money(o.gst)}</span></div>
          <div className="flex justify-between text-base font-extrabold text-ink"><span>Total</span><span>{money(o.total)}</span></div>
        </div>
        {o.note && <p className="mt-3 rounded-2xl bg-cream p-3 text-sm"><b>Note:</b> {o.note}</p>}
        <p className="mt-3 flex gap-2 text-sm text-muted"><Icon name="pin" size={16} className="mt-0.5" />{o.address.label}: {o.address.line}, {o.address.area}, Vadodara</p>
      </div>

      <div className="mx-4 mt-3 mb-8 grid grid-cols-2 gap-2">
        <a href={telHref(RESTAURANT.phone)} className={`${btn.ghost} h-12 text-sm ${o.status === 'placed' || o.status === 'delivered' || o.status === 'cancelled' ? '' : 'col-span-2'}`}><Icon name="phone" size={16} /> Call restaurant</a>
        {o.status === 'placed' && <button onClick={() => cancelByCustomer(o.id)} className={`${btn.ghost} h-12 text-sm text-chili`}>Cancel order</button>}
        {(o.status === 'delivered' || o.status === 'cancelled') && (
          <button onClick={() => { reorder(o); close(); nav.cart() }} className={`${btn.green} h-12 text-sm`}><Icon name="refresh" size={16} /> Reorder</button>
        )}
      </div>
    </Screen>
  )
}

function TrackMap({ status }: { status: string }) {
  const route = 'M70 205 C 120 205, 130 150, 175 140 S 250 120, 265 95 S 300 60, 330 55'
  const moving = status === 'picked'
  const at = status === 'delivered' ? { x: 330, y: 55 } : { x: 70, y: 205 }
  return (
    <div className="relative h-[250px] overflow-hidden bg-[#e9efe6]">
      <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-label="Delivery route map">
        <rect width="400" height="250" fill="#e8eee4" />
        <g fill="#dbe5d5">
          <rect x="10" y="12" width="90" height="60" rx="8" /><rect x="120" y="10" width="70" height="80" rx="8" /><rect x="210" y="150" width="90" height="70" rx="8" />
          <rect x="320" y="120" width="70" height="90" rx="8" /><rect x="20" y="100" width="70" height="60" rx="8" /><rect x="140" y="180" width="50" height="60" rx="8" />
        </g>
        <path d="M0 130 Q 200 100 400 160" stroke="#bfe0f0" strokeWidth="14" fill="none" opacity="0.7" />
        <g stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round">
          <path d="M0 95 H400" /><path d="M110 0 V250" /><path d="M200 0 V250" /><path d="M0 172 H400" /><path d="M305 0 V250" />
        </g>
        <path d={route} stroke="#11552d" strokeOpacity="0.18" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d={route} stroke="#1d8445" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray={moving ? '0' : '1 9'} />
        <g transform="translate(70 205)">
          <circle r="16" fill="#d7262b" opacity="0.18" /><circle r="11" fill="#d7262b" stroke="#fff" strokeWidth="3" />
          <text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">IT</text>
        </g>
        <g transform="translate(330 55)">
          <circle r="16" fill="#1d8445" opacity="0.2" /><circle r="11" fill="#1d8445" stroke="#fff" strokeWidth="3" />
          <path d="M-5 1 L0 -4 L5 1 V5 H-5Z" fill="#fff" />
        </g>
        {(moving || status === 'delivered') && (
          <g>
            {moving && <animateMotion dur="14s" repeatCount="indefinite" path={route} rotate="0" />}
            <g transform={moving ? undefined : `translate(${at.x} ${at.y - 26})`}>
              <circle r="14" fill="#17201a" stroke="#fff" strokeWidth="3" />
              <path d="M-6 3 a2.5 2.5 0 1 0 0.1 0 M6 3 a2.5 2.5 0 1 0 0.1 0 M-6 3 L-2 -3 H3 L6 3 M3 -3 L1 -6" stroke="#f6c31b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </g>
          </g>
        )}
      </svg>
      <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold shadow">From Daniyavi kitchen</span>
    </div>
  )
}
