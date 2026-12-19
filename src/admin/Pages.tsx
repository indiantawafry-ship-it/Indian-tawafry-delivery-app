import { useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import { useStore, isActive, type Order, type Preorder, type PreorderStatus, type Rider } from '../store'
import { AREAS, RESTAURANT, SECTIONS, money, type Diet, type Item } from '../data'
import { DietMark, FoodPic, Icon, Modal, Pill, Switch, ago, btn, clock, dateLabel, input, orderStage, telHref, time12, useNow } from '../ui'
import type { Page } from './AdminApp'

const card = 'rounded-3xl bg-white ring-1 ring-line'
const DAY = 86400000
const startOfDay = (t = Date.now()) => new Date(t).setHours(0, 0, 0, 0)
const shortId = (id: string) => '#' + id.replace('ITF', '')
const itemsText = (o: Order) => o.lines.map((l) => `${l.qty}× ${l.name}${l.portion === 'half' ? ' (H)' : ''}`).join(', ')
const select = `${input} appearance-none py-2.5 pr-9 text-sm`

function Kpi({ icon, label, value, sub, tone = 'leaf' }: { icon: string; label: string; value: string; sub?: string; tone?: 'leaf' | 'chili' | 'haldi' | 'ink' }) {
  const c = { leaf: 'bg-leaf-50 text-leaf-700', chili: 'bg-chili-50 text-chili', haldi: 'bg-haldi-50 text-amber-700', ink: 'bg-stone-100 text-ink' }[tone]
  return (
    <div className={`${card} p-5`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-muted">{label}</p>
        <span className={`grid size-10 place-items-center rounded-2xl ${c}`}><Icon name={icon} size={20} /></span>
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}

function Head({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div><h2 className="font-display text-xl font-extrabold">{title}</h2>{sub && <p className="text-sm text-muted">{sub}</p>}</div>
      {action}
    </div>
  )
}

function Bars({ data, money: asMoney = false, height = 180 }: { data: { label: string; value: number; hi?: boolean }[]; money?: boolean; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
          <span className="text-[11px] font-bold text-muted opacity-0 transition group-hover:opacity-100">{asMoney ? money(d.value) : d.value}</span>
          <div className={`w-full rounded-t-xl transition-colors ${d.hi ? 'bg-chili' : 'bg-leaf-600 group-hover:bg-leaf-700'}`} style={{ height: `${Math.max(3, (d.value / max) * (height - 44))}px` }} />
          <span className="text-[11px] font-bold whitespace-nowrap text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function dailySeries(orders: Order[], days: number) {
  const t0 = startOfDay()
  return Array.from({ length: days }, (_, i) => {
    const s = t0 - (days - 1 - i) * DAY
    const list = orders.filter((o) => o.status !== 'cancelled' && o.createdAt >= s && o.createdAt < s + DAY)
    return { label: days > 10 ? new Date(s).getDate().toString() : new Date(s).toLocaleDateString('en-IN', { weekday: 'short' }), value: list.reduce((a, o) => a + o.total, 0), count: list.length, hi: i === days - 1 }
  })
}

function topDishes(orders: Order[], since: number) {
  const m = new Map<string, { name: string; qty: number; revenue: number }>()
  orders.filter((o) => o.status !== 'cancelled' && o.createdAt >= since).forEach((o) =>
    o.lines.forEach((l) => {
      const e = m.get(l.itemId) || { name: l.name, qty: 0, revenue: 0 }
      e.qty += l.qty
      e.revenue += l.qty * l.price
      m.set(l.itemId, e)
    }),
  )
  return [...m.values()].sort((a, b) => b.qty - a.qty)
}

/* ============ Overview ============ */

export function Overview({ go, openOrder }: { go: (p: Page) => void; openOrder: (id: string) => void }) {
  const { orders, riders, preorders, menu } = useStore()
  const now = useNow(20000)
  const t0 = startOfDay()
  const today = orders.filter((o) => o.createdAt >= t0 && o.status !== 'cancelled')
  const yesterday = orders.filter((o) => o.createdAt >= t0 - DAY && o.createdAt < t0 && o.status !== 'cancelled')
  const rev = today.reduce((s, o) => s + o.total, 0)
  const yRev = yesterday.reduce((s, o) => s + o.total, 0)
  const live = orders.filter(isActive).sort((a, b) => a.createdAt - b.createdAt)
  const week = dailySeries(orders, 7)
  const top = topDishes(orders, t0 - 6 * DAY).slice(0, 6)
  const upcoming = preorders.filter((p) => p.status === 'enquiry' || p.status === 'confirmed').sort((a, b) => (a.forDate + a.forTime).localeCompare(b.forDate + b.forTime))
  const soldOut = menu.filter((m) => !m.available).length
  const diff = yRev ? Math.round(((rev - yRev) / yRev) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi icon="wallet" label="Revenue today" value={money(rev)} sub={yRev ? `${diff >= 0 ? '▲' : '▼'} ${Math.abs(diff)}% vs yesterday (${money(yRev)})` : 'No orders yesterday'} />
        <Kpi icon="receipt" label="Orders today" value={String(today.length)} sub={`Avg. order ${money(today.length ? rev / today.length : 0)}`} tone="haldi" />
        <Kpi icon="flame" label="Live orders" value={String(live.length)} sub={`${live.filter((o) => o.status === 'placed').length} waiting to be accepted`} tone="chili" />
        <Kpi icon="bike" label="Delivery staff on duty" value={`${riders.filter((r) => r.online && r.active).length}/${riders.filter((r) => r.active).length}`} sub={`${soldOut} menu item${soldOut === 1 ? '' : 's'} marked sold out`} tone="ink" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr] [&>*]:min-w-0">
        <section className={`${card} p-6`}>
          <Head title="Live orders" sub="Oldest first. Click an order for details." action={<button onClick={() => go('orders')} className="text-sm font-extrabold text-chili">Open order board →</button>} />
          {live.length === 0 ? (
            <div className="grid place-items-center rounded-2xl bg-cream py-12 text-center">
              <Icon name="receipt" size={34} className="text-stone-300" />
              <p className="mt-2 font-bold">No live orders right now</p>
              <p className="text-sm text-muted">New orders from the customer app will appear here instantly.</p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {live.map((o) => {
                const st = orderStage(o)
                return (
                  <button key={o.id} onClick={() => openOrder(o.id)} className="flex w-full items-center gap-4 py-3 text-left hover:bg-cream/60">
                    <span className="w-16 font-display font-extrabold">{shortId(o.id)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{o.customer.name} · {o.address.area}</span>
                      <span className="block truncate text-sm text-muted">{itemsText(o)}</span>
                    </span>
                    <span className="text-right text-sm"><span className="block font-extrabold">{money(o.total)}</span><span className="text-xs text-muted">{ago(o.createdAt, now)}</span></span>
                    <Pill tone={st.tone}>{st.label}</Pill>
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <section className={`${card} p-6`}>
          <Head title="Revenue, last 7 days" sub={`${money(week.reduce((s, d) => s + d.value, 0))} from ${week.reduce((s, d) => s + d.count, 0)} orders`} />
          <Bars data={week} money />
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className={`${card} p-6`}>
          <Head title="Top dishes this week" />
          <div className="space-y-3">
            {top.map((d, i) => (
              <div key={d.name}>
                <div className="flex justify-between text-sm"><span className="font-bold">{i + 1}. {d.name}</span><span className="text-muted">{d.qty} sold</span></div>
                <div className="mt-1 h-2 rounded-full bg-cream"><div className="anim-bar h-full rounded-full bg-leaf-600" style={{ width: `${(d.qty / top[0].qty) * 100}%` }} /></div>
              </div>
            ))}
            {!top.length && <p className="text-sm text-muted">No sales yet.</p>}
          </div>
        </section>

        <section className={`${card} p-6`}>
          <Head title="Raan pre-orders" sub={`Calls taken ${RESTAURANT.preorderWindow}`} action={<button onClick={() => go('preorders')} className="text-sm font-extrabold text-chili">View all →</button>} />
          <div className="space-y-2">
            {upcoming.slice(0, 4).map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-cream p-3">
                <span className={`grid size-10 place-items-center rounded-xl ${p.status === 'enquiry' ? 'bg-haldi-50 text-amber-700' : 'bg-leaf-50 text-leaf-700'}`}><Icon name={p.status === 'enquiry' ? 'phone' : 'calendar'} size={18} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{p.name} · {p.qty}× {menu.find((m) => m.id === p.itemId)?.name}</p>
                  <p className="text-xs text-muted">{dateLabel(new Date(p.forDate).getTime())}, {time12(p.forTime)}</p>
                </div>
                <Pill tone={p.status === 'enquiry' ? 'amber' : 'green'}>{p.status === 'enquiry' ? 'Call back' : 'Confirmed'}</Pill>
              </div>
            ))}
            {!upcoming.length && <p className="text-sm text-muted">No upcoming pre-orders.</p>}
          </div>
        </section>

        <section className={`${card} p-6`}>
          <Head title="Delivery staff" action={<button onClick={() => go('riders')} className="text-sm font-extrabold text-chili">Track trips →</button>} />
          <div className="space-y-2">
            {riders.filter((r) => r.active).map((r) => {
              const task = orders.find((o) => o.riderId === r.id && isActive(o))
              return (
                <div key={r.id} className="flex items-center gap-3 rounded-2xl bg-cream p-3">
                  <span className="relative grid size-10 place-items-center rounded-xl bg-leaf-800 font-bold text-white">{r.name[0]}<span className={`absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-cream ${r.online ? 'bg-leaf-500' : 'bg-stone-400'}`} /></span>
                  <div className="min-w-0 flex-1"><p className="text-sm font-bold">{r.name}</p><p className="truncate text-xs text-muted">{task ? `${shortId(task.id)} · ${orderStage(task).label}` : r.online ? 'On duty · free' : 'Off duty'}</p></div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

/* ============ Orders ============ */

function AssignRider({ o, compact = false }: { o: Order; compact?: boolean }) {
  const { riders, orders, assignRider } = useStore()
  const busy = (r: Rider) => orders.some((x) => x.riderId === r.id && x.id !== o.id && isActive(x))
  return (
    <div className="relative">
      <select aria-label="Assign rider" value={o.riderId || ''} onChange={(e) => e.target.value && assignRider(o.id, e.target.value)} className={`${select} ${compact ? 'py-2 text-xs' : ''} ${o.riderId ? '' : 'border-chili/40 text-chili'}`}>
        <option value="">{o.riderId ? 'Change rider…' : 'Assign rider…'}</option>
        {riders.filter((r) => r.active).map((r) => (
          <option key={r.id} value={r.id} disabled={!r.online}>{r.name}{!r.online ? ' (offline)' : busy(r) ? ' (on a delivery)' : ''}</option>
        ))}
      </select>
      <Icon name="down" size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
    </div>
  )
}

function Accept({ o }: { o: Order }) {
  const { acceptOrder, rejectOrder, settings } = useStore()
  const [mins, setMins] = useState(settings.prepMins)
  return (
    <div className="flex gap-2">
      <div className="relative w-[96px] shrink-0">
        <select aria-label="Preparation time" value={mins} onChange={(e) => setMins(Number(e.target.value))} className={`${select} py-2 pl-3 pr-7 text-xs`}>
          {[10, 15, 20, 25, 30, 40, 50].map((m) => <option key={m} value={m}>{m} min</option>)}
        </select>
        <Icon name="down" size={14} className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted" />
      </div>
      <button onClick={() => acceptOrder(o.id, mins)} className={`${btn.green} h-9 flex-1 rounded-xl px-3 text-xs`}>Accept</button>
      <button onClick={() => rejectOrder(o.id, 'Rejected by restaurant')} aria-label="Reject order" className="grid size-9 place-items-center rounded-xl text-chili ring-1 ring-chili/30 hover:bg-chili-50"><Icon name="x" size={16} /></button>
    </div>
  )
}

function OrderCard({ o, open }: { o: Order; open: () => void }) {
  const { markReady, riders } = useStore()
  const now = useNow(15000)
  const rider = riders.find((r) => r.id === o.riderId)
  const late = o.status === 'preparing' && now > (o.times.preparing || 0) + o.prepMins * 60000
  return (
    <div className={`anim-pop rounded-2xl bg-white p-4 shadow-sm ring-1 ${o.status === 'placed' ? 'ring-2 ring-chili' : 'ring-line'}`}>
      <button onClick={open} className="block w-full text-left">
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-extrabold">{shortId(o.id)}</span>
          <span className={`text-xs font-bold ${late ? 'text-chili' : 'text-muted'}`}>{late ? 'Running late' : ago(o.createdAt, now)}</span>
        </div>
        <p className="mt-1 text-sm font-bold">{o.customer.name} <span className="font-medium text-muted">· {o.address.area}</span></p>
        <ul className="mt-2 space-y-0.5 text-sm">
          {o.lines.map((l) => <li key={l.key} className="flex gap-2"><DietMark diet={l.diet} size={12} /><span className="-mt-0.5">{l.qty} × {l.name}{l.portion === 'half' ? ' (Half)' : ''}</span></li>)}
        </ul>
        {o.note && <p className="mt-2 rounded-xl bg-haldi-50 px-2.5 py-1.5 text-xs text-amber-900">“{o.note}”</p>}
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-2.5 text-sm">
          <span className="font-extrabold">{money(o.total)}</span>
          <span className="text-xs font-bold text-muted">{o.payment === 'cod' ? 'Cash on delivery' : 'UPI on delivery'}</span>
        </div>
      </button>
      <div className="mt-3 space-y-2">
        {o.status === 'placed' && <Accept o={o} />}
        {o.status === 'preparing' && (
          <>
            <button onClick={() => markReady(o.id)} className={`${btn.green} h-9 w-full rounded-xl text-xs`}><Icon name="box" size={15} /> Mark food ready</button>
            <AssignRider o={o} compact />
          </>
        )}
        {o.status === 'ready' && (rider ? (
          <div className="flex items-center gap-2 rounded-xl bg-cream p-2 text-xs"><Icon name="bike" size={16} className="text-leaf-700" /><b className="flex-1">{rider.name}</b><span className={o.riderAccepted ? 'text-leaf-700' : 'text-amber-700'}>{o.riderAccepted ? 'Coming to pick up' : 'Waiting for rider'}</span></div>
        ) : null)}
        {o.status === 'ready' && <AssignRider o={o} compact />}
        {o.status === 'picked' && rider && (
          <div className="flex items-center gap-2 rounded-xl bg-sky-50 p-2 text-xs text-sky-900"><Icon name="bike" size={16} /><b className="flex-1">{rider.name}</b><span>Picked {clock(o.times.picked || now)}</span></div>
        )}
      </div>
    </div>
  )
}

export function OrdersPage({ openOrder }: { openOrder: (id: string) => void }) {
  const { orders } = useStore()
  const [view, setView] = useState<'board' | 'all'>('board')
  const cols: { key: Order['status']; title: string; hint: string; tone: string }[] = [
    { key: 'placed', title: 'New', hint: 'Accept & set prep time', tone: 'bg-chili' },
    { key: 'preparing', title: 'Preparing', hint: 'On the tawa', tone: 'bg-haldi' },
    { key: 'ready', title: 'Ready', hint: 'Waiting for pickup', tone: 'bg-leaf-500' },
    { key: 'picked', title: 'Out for delivery', hint: 'With the rider', tone: 'bg-sky-500' },
  ]
  return (
    <div>
      <div className="mb-5 flex items-center gap-2">
        {(['board', 'all'] as const).map((v) => (
          <button key={v} onClick={() => setView(v)} className={`rounded-full px-4 py-2 text-sm font-bold ring-1 ${view === v ? 'bg-leaf-800 text-white ring-leaf-800' : 'bg-white ring-line'}`}>{v === 'board' ? 'Live board' : 'All orders'}</button>
        ))}
      </div>
      {view === 'board' ? (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
          {cols.map((c) => {
            const list = orders.filter((o) => o.status === c.key).sort((a, b) => a.createdAt - b.createdAt)
            return (
              <section key={c.key} className="rounded-3xl bg-stone-200/40 p-3">
                <div className="flex items-center gap-2 px-2 pt-1 pb-3">
                  <span className={`size-2.5 rounded-full ${c.tone}`} />
                  <h3 className="font-display text-lg font-extrabold">{c.title}</h3>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-extrabold">{list.length}</span>
                  <span className="ml-auto text-xs text-muted">{c.hint}</span>
                </div>
                <div className="space-y-3">
                  {list.map((o) => <OrderCard key={o.id} o={o} open={() => openOrder(o.id)} />)}
                  {!list.length && <p className="rounded-2xl border-2 border-dashed border-stone-300 py-8 text-center text-sm text-muted">Nothing here</p>}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <AllOrders openOrder={openOrder} />
      )}
    </div>
  )
}

function AllOrders({ openOrder }: { openOrder: (id: string) => void }) {
  const { orders } = useStore()
  const [q, setQ] = useState('')
  const [f, setF] = useState<'all' | 'live' | 'delivered' | 'cancelled'>('all')
  const list = orders
    .filter((o) => (f === 'all' ? true : f === 'live' ? isActive(o) : o.status === f))
    .filter((o) => !q || `${o.id} ${o.customer.name} ${o.customer.phone} ${o.address.area}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt)
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <label className="flex h-10 w-72 items-center gap-2 rounded-xl bg-cream px-3 ring-1 ring-line"><Icon name="search" size={16} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order, customer, phone, area" className="w-full bg-transparent text-sm outline-none" /></label>
        {(['all', 'live', 'delivered', 'cancelled'] as const).map((k) => (
          <button key={k} onClick={() => setF(k)} className={`rounded-full px-3 py-1.5 text-sm font-bold capitalize ring-1 ${f === k ? 'bg-leaf-50 text-leaf-800 ring-leaf-600' : 'ring-line'}`}>{k}</button>
        ))}
        <span className="ml-auto text-sm text-muted">{list.length} orders</span>
      </div>
      <div className="max-h-[65vh] overflow-auto">
        <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
          <thead className="sticky top-0 bg-white text-xs tracking-wide text-muted uppercase"><tr>{['Order', 'Placed', 'Customer', 'Area', 'Items', 'Total', 'Payment', 'Status'].map((h) => <th key={h} className="px-4 py-3 font-extrabold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((o) => {
              const st = orderStage(o)
              return (
                <tr key={o.id} onClick={() => openOrder(o.id)} className="cursor-pointer hover:bg-cream/70">
                  <td className="px-4 py-3 font-extrabold">{shortId(o.id)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">{dateLabel(o.createdAt)}, {clock(o.createdAt)}</td>
                  <td className="px-4 py-3"><p className="font-bold">{o.customer.name}</p><p className="text-xs text-muted">{o.customer.phone}</p></td>
                  <td className="px-4 py-3">{o.address.area}</td>
                  <td className="max-w-[280px] truncate px-4 py-3 text-muted">{itemsText(o)}</td>
                  <td className="px-4 py-3 font-extrabold">{money(o.total)}</td>
                  <td className="px-4 py-3">{o.payment === 'cod' ? 'Cash' : 'UPI'}</td>
                  <td className="px-4 py-3"><Pill tone={st.tone}>{st.label}</Pill></td>
                </tr>
              )
            })}
          </tbody>
        </table></div>
        {!list.length && <p className="py-12 text-center text-muted">No orders match.</p>}
      </div>
    </section>
  )
}

export function OrderModal({ id, close }: { id: string; close: () => void }) {
  const { orders, riders, markReady, rejectOrder } = useStore()
  const o = orders.find((x) => x.id === id)
  const [reason, setReason] = useState('')
  if (!o) return null
  const st = orderStage(o)
  const rider = riders.find((r) => r.id === o.riderId)
  const timeline: [string, number | undefined][] = [
    ['Placed', o.times.placed], ['Accepted', o.times.preparing], ['Ready', o.times.ready], ['Rider assigned', o.times.assigned], ['Picked up', o.times.picked], ['Delivered', o.times.delivered], ['Cancelled', o.times.cancelled],
  ]
  return (
    <Modal title={`Order ${shortId(o.id)}`} close={close} wide>
      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="flex items-center gap-2"><Pill tone={st.tone}>{st.label}</Pill><span className="text-sm text-muted">Placed {dateLabel(o.createdAt)}, {clock(o.createdAt)}</span></div>
          <div className="mt-4 divide-y divide-line rounded-2xl ring-1 ring-line">
            {o.lines.map((l) => (
              <div key={l.key} className="flex items-center gap-3 px-4 py-2.5 text-sm"><DietMark diet={l.diet} size={12} /><span className="flex-1 font-semibold">{l.qty} × {l.name}{l.portion === 'half' ? ' (Half)' : ''}</span><span>{money(l.qty * l.price)}</span></div>
            ))}
            <div className="space-y-1 px-4 py-3 text-sm text-muted">
              <div className="flex justify-between"><span>Item total</span><span>{money(o.itemTotal)}</span></div>
              <div className="flex justify-between"><span>Delivery fee</span><span>{money(o.deliveryFee)}</span></div>
              <div className="flex justify-between"><span>GST</span><span>{money(o.gst)}</span></div>
              <div className="flex justify-between text-base font-extrabold text-ink"><span>Total · {o.payment === 'cod' ? 'Cash on delivery' : 'UPI on delivery'}</span><span>{money(o.total)}</span></div>
            </div>
          </div>
          {o.note && <p className="mt-3 rounded-2xl bg-haldi-50 p-3 text-sm text-amber-900"><b>Cooking note:</b> {o.note}</p>}
          {o.status === 'cancelled' && <p className="mt-3 rounded-2xl bg-chili-50 p-3 text-sm text-chili-dark"><b>Cancelled:</b> {o.cancelReason}</p>}
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl bg-cream p-4 text-sm">
            <p className="text-xs font-extrabold tracking-wide text-muted uppercase">Customer</p>
            <p className="mt-1 font-bold">{o.customer.name}</p>
            <a href={telHref(o.customer.phone)} className="font-semibold text-leaf-700">+91 {o.customer.phone}</a>
            <p className="mt-2 text-muted">{o.address.label}: {o.address.line}, {o.address.area}, Vadodara{o.address.landmark ? ` · Near ${o.address.landmark}` : ''}</p>
          </div>
          <div className="rounded-2xl bg-cream p-4 text-sm">
            <p className="text-xs font-extrabold tracking-wide text-muted uppercase">Delivery</p>
            {rider ? <p className="mt-1 font-bold">{rider.name} <span className="font-medium text-muted">· {o.riderAccepted ? 'accepted' : 'not accepted yet'}</span></p> : <p className="mt-1 text-muted">No rider assigned</p>}
            {(o.status === 'preparing' || o.status === 'ready') && <div className="mt-2"><AssignRider o={o} /></div>}
          </div>
          <ol className="space-y-1.5 text-sm">
            {timeline.filter(([, t]) => t).map(([k, t]) => <li key={k} className="flex justify-between"><span className="flex items-center gap-2"><span className="size-2 rounded-full bg-leaf-600" />{k}</span><span className="text-muted">{clock(t!)}</span></li>)}
          </ol>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5">
        {o.status === 'placed' && <div className="w-80"><Accept o={o} /></div>}
        {o.status === 'preparing' && <button onClick={() => markReady(o.id)} className={`${btn.green} h-11`}><Icon name="box" size={16} /> Mark food ready</button>}
        {(o.status === 'placed' || o.status === 'preparing') && (
          <div className="ml-auto flex gap-2">
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (e.g. item unavailable)" className={`${input} h-11 w-64 py-2 text-sm`} />
            <button onClick={() => { rejectOrder(o.id, reason || 'Cancelled by restaurant'); close() }} className={`${btn.ghost} h-11 text-chili`}>Cancel order</button>
          </div>
        )}
      </div>
    </Modal>
  )
}

/* ============ Pre-orders ============ */

const preStatus: Record<PreorderStatus, { label: string; tone: 'amber' | 'green' | 'blue' | 'stone' | 'red' }> = {
  enquiry: { label: 'Call back', tone: 'amber' },
  confirmed: { label: 'Confirmed', tone: 'green' },
  ready: { label: 'Ready', tone: 'blue' },
  completed: { label: 'Completed', tone: 'stone' },
  cancelled: { label: 'Cancelled', tone: 'red' },
}

export function PreordersPage() {
  const { preorders, menu, savePreorder, newPreorderId } = useStore()
  const [edit, setEdit] = useState<Preorder | null>(null)
  const [f, setF] = useState<'open' | 'all'>('open')
  const raan = menu.filter((m) => m.preorder)
  const list = preorders.filter((p) => f === 'all' || ['enquiry', 'confirmed', 'ready'].includes(p.status)).sort((a, b) => (a.forDate + a.forTime).localeCompare(b.forDate + b.forTime))
  const blank = (): Preorder => ({ id: newPreorderId(), name: '', phone: '', itemId: raan[0]?.id || '', qty: 1, forDate: new Date(Date.now() + DAY).toISOString().slice(0, 10), forTime: '20:00', mode: 'pickup', advance: 0, note: '', status: 'confirmed', source: 'phone', createdAt: Date.now() })
  const value = (p: Preorder) => (menu.find((m) => m.id === p.itemId)?.full || 0) * p.qty
  const open = preorders.filter((p) => ['confirmed', 'ready'].includes(p.status))

  return (
    <div className="space-y-6">
      <div className="leaf-bg relative overflow-hidden rounded-3xl p-6 text-white">
        <img src="food/raan/raan-zafrani.webp" alt="" className="pointer-events-none absolute -right-10 -bottom-16 hidden w-80 opacity-90 2xl:block" />
        <p className="text-xs font-extrabold tracking-[0.2em] text-haldi uppercase">Pre-order only · by phone</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold">Raan booking book</h2>
        <p className="mt-1 max-w-xl text-white/80">Raan isn't sold in the app. Customers call {RESTAURANT.phoneLabel} between {RESTAURANT.preorderWindow} or request a call-back. Log every booking here so the kitchen can plan.</p>
        <div className="mt-4 flex gap-3">
          <button onClick={() => setEdit(blank())} className="inline-flex h-11 items-center gap-2 rounded-2xl bg-white px-4 font-extrabold text-leaf-800"><Icon name="plus" size={18} /> New phone booking</button>
          <span className="inline-flex items-center rounded-2xl bg-white/15 px-4 text-sm font-bold">{preorders.filter((p) => p.status === 'enquiry').length} call-backs waiting · {open.length} booked · {money(open.reduce((s, p) => s + value(p), 0))} value</span>
        </div>
      </div>

      <section className={card}>
        <div className="flex items-center gap-2 border-b border-line p-4">
          {(['open', 'all'] as const).map((k) => <button key={k} onClick={() => setF(k)} className={`rounded-full px-3 py-1.5 text-sm font-bold ring-1 ${f === k ? 'bg-leaf-50 text-leaf-800 ring-leaf-600' : 'ring-line'}`}>{k === 'open' ? 'Upcoming' : 'All bookings'}</button>)}
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
          <thead className="text-xs tracking-wide text-muted uppercase"><tr>{['For', 'Customer', 'Dish', 'Type', 'Value / advance', 'Source', 'Status', ''].map((h) => <th key={h} className="px-4 py-3 font-extrabold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((p) => {
              const it = menu.find((m) => m.id === p.itemId)
              return (
                <tr key={p.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3 whitespace-nowrap"><p className="font-bold">{dateLabel(new Date(p.forDate).getTime())}</p><p className="text-xs text-muted">{time12(p.forTime)}</p></td>
                  <td className="px-4 py-3"><p className="font-bold">{p.name || '—'}</p><a href={telHref(p.phone)} className="text-xs font-semibold text-leaf-700">{p.phone}</a></td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><FoodPic src={it?.img} name={it?.name || ''} className="size-10 rounded-xl" /><span className="font-semibold">{p.qty} × {it?.name}</span></div>{p.note && <p className="mt-1 text-xs text-muted">“{p.note}”</p>}</td>
                  <td className="px-4 py-3 capitalize">{p.mode === 'pickup' ? 'Takeaway' : p.mode}</td>
                  <td className="px-4 py-3"><p className="font-bold">{value(p) ? money(value(p)) : 'On call'}</p><p className="text-xs text-muted">Advance {money(p.advance)}</p></td>
                  <td className="px-4 py-3">{p.source === 'app' ? <Pill tone="blue">App call-back</Pill> : <Pill>Phone</Pill>}</td>
                  <td className="px-4 py-3">
                    <div className="relative w-36">
                      <select aria-label="Booking status" value={p.status} onChange={(e) => savePreorder({ ...p, status: e.target.value as PreorderStatus })} className={`${select} py-2 text-xs font-bold`}>
                        {Object.entries(preStatus).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                      <Icon name="down" size={14} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted" />
                    </div>
                  </td>
                  <td className="px-4 py-3"><button onClick={() => setEdit(p)} className="rounded-lg p-2 text-muted hover:bg-cream hover:text-ink" aria-label="Edit booking"><Icon name="edit" size={16} /></button></td>
                </tr>
              )
            })}
          </tbody>
        </table></div>
        {!list.length && <p className="py-12 text-center text-muted">No bookings yet. Use “New phone booking” when a customer calls.</p>}
      </section>

      {edit && <PreorderForm p={edit} close={() => setEdit(null)} save={(p) => { savePreorder(p); setEdit(null) }} />}
    </div>
  )
}

function PreorderForm({ p, close, save }: { p: Preorder; close: () => void; save: (p: Preorder) => void }) {
  const { menu } = useStore()
  const [v, setV] = useState(p)
  const set = (x: Partial<Preorder>) => setV({ ...v, ...x })
  const ok = v.name.trim() && /^\d{10}$/.test(v.phone) && v.forDate && v.forTime
  return (
    <Modal title={p.name ? 'Edit booking' : 'New phone booking'} close={close}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Customer name"><input className={input} value={v.name} onChange={(e) => set({ name: e.target.value })} /></Field>
        <Field label="Mobile"><input className={input} inputMode="numeric" value={v.phone} onChange={(e) => set({ phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} /></Field>
        <Field label="Raan dish" wide>
          <SelectBox value={v.itemId} onChange={(x) => set({ itemId: x })} options={menu.filter((m) => m.preorder).map((m) => [m.id, `${m.name} — ${m.full ? money(m.full) : 'price on call'}`])} />
        </Field>
        <Field label="Quantity"><input type="number" min={1} className={input} value={v.qty} onChange={(e) => set({ qty: Math.max(1, Number(e.target.value)) })} /></Field>
        <Field label="Type"><SelectBox value={v.mode} onChange={(x) => set({ mode: x as Preorder['mode'] })} options={[['pickup', 'Takeaway'], ['dine-in', 'Dine-in'], ['delivery', 'Delivery (arranged on call)']]} /></Field>
        <Field label="Date"><input type="date" className={input} value={v.forDate} onChange={(e) => set({ forDate: e.target.value })} /></Field>
        <Field label="Time"><input type="time" className={input} value={v.forTime} onChange={(e) => set({ forTime: e.target.value })} /></Field>
        <Field label="Advance received (₹)"><input type="number" min={0} className={input} value={v.advance} onChange={(e) => set({ advance: Math.max(0, Number(e.target.value)) })} /></Field>
        <Field label="Status"><SelectBox value={v.status} onChange={(x) => set({ status: x as PreorderStatus })} options={Object.entries(preStatus).map(([k, s]) => [k, s.label])} /></Field>
        <Field label="Notes" wide><textarea rows={2} className={input} value={v.note} onChange={(e) => set({ note: e.target.value })} /></Field>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={close} className={`${btn.ghost} h-11`}>Cancel</button>
        <button disabled={!ok} onClick={() => save(v)} className={`${btn.green} h-11`}>Save booking</button>
      </div>
    </Modal>
  )
}

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return <label className={`block text-sm font-bold ${wide ? 'col-span-2' : ''}`}><span className="mb-1.5 block">{label}</span>{children}</label>
}

function SelectBox({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${input} appearance-none pr-10`}>
        {options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <Icon name="down" size={16} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted" />
    </div>
  )
}

/* ============ Menu ============ */

export function MenuPage() {
  const { menu, setMenuItem, removeMenuItem, addMenuItem } = useStore()
  const [sec, setSec] = useState('all')
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const list = menu.filter((m) => (sec === 'all' || m.section === sec) && (!q || m.name.toLowerCase().includes(q.toLowerCase())))
  const price = (v: string) => (v === '' ? undefined : Math.max(0, Number(v)))

  return (
    <div className="grid gap-6 xl:grid-cols-[260px_1fr] [&>*]:min-w-0">
      <aside className={`${card} no-scrollbar flex h-fit gap-1 overflow-x-auto p-2 xl:sticky xl:top-28 xl:block xl:p-3`}>
        <button onClick={() => setSec('all')} className={`flex shrink-0 justify-between gap-3 rounded-xl px-3 py-2 text-sm font-bold whitespace-nowrap xl:w-full ${sec === 'all' ? 'bg-leaf-800 text-white' : 'hover:bg-cream'}`}>All dishes <span>{menu.length}</span></button>
        {SECTIONS.map((s) => {
          const n = menu.filter((m) => m.section === s.id).length
          const off = menu.filter((m) => m.section === s.id && !m.available).length
          return (
            <button key={s.id} onClick={() => setSec(s.id)} className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold whitespace-nowrap xl:w-full ${sec === s.id ? 'bg-leaf-800 text-white' : 'hover:bg-cream'}`}>
              <span>{s.name}</span><span className="flex items-center gap-1.5">{off > 0 && <span className="size-1.5 rounded-full bg-chili" title={`${off} sold out`} />}{n}</span>
            </button>
          )
        })}
      </aside>

      <section className={card}>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <label className="flex h-10 w-72 items-center gap-2 rounded-xl bg-cream px-3 ring-1 ring-line"><Icon name="search" size={16} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes" className="w-full bg-transparent text-sm outline-none" /></label>
          <p className="text-sm text-muted">Click a photo to replace it. Changes go live in the customer app immediately.</p>
          <button onClick={() => setAdding(true)} className={`${btn.green} ml-auto h-10 text-sm`}><Icon name="plus" size={16} /> Add dish</button>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
          <thead className="text-xs tracking-wide text-muted uppercase"><tr>{['Dish', 'Section', 'Half ₹', 'Full ₹', 'Special', 'In stock', ''].map((h) => <th key={h} className="px-4 py-3 font-extrabold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {list.map((m) => (
              <tr key={m.id} className={m.available ? '' : 'bg-stone-50 text-muted'}>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <PhotoPicker item={m} />
                    <div><p className="flex items-center gap-2 font-bold"><DietMark diet={m.diet} size={12} />{m.name}</p>{m.preorder && <span className="text-[11px] font-extrabold text-chili">PRE-ORDER · BY CALL</span>}</div>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-muted">{SECTIONS.find((s) => s.id === m.section)?.name}</td>
                <td className="px-4 py-2.5"><input aria-label={`${m.name} half price`} type="number" min={0} disabled={m.preorder} value={m.half ?? ''} placeholder="—" onChange={(e) => setMenuItem(m.id, { half: price(e.target.value) })} className="w-20 rounded-lg border border-line px-2 py-1.5 disabled:bg-transparent disabled:border-transparent" /></td>
                <td className="px-4 py-2.5"><input aria-label={`${m.name} full price`} type="number" min={0} value={m.full ?? ''} placeholder="On call" onChange={(e) => setMenuItem(m.id, { full: price(e.target.value) })} className="w-24 rounded-lg border border-line px-2 py-1.5 font-bold" /></td>
                <td className="px-4 py-2.5"><button onClick={() => setMenuItem(m.id, { special: !m.special })} aria-pressed={!!m.special} aria-label="House special" className={`grid size-8 place-items-center rounded-lg ${m.special ? 'bg-haldi-50 text-amber-600' : 'text-stone-300 hover:text-stone-500'}`}><Icon name="star" size={17} /></button></td>
                <td className="px-4 py-2.5"><Switch on={m.available} set={(v) => setMenuItem(m.id, { available: v })} label={`${m.name} in stock`} /></td>
                <td className="px-4 py-2.5 text-right"><button onClick={() => confirm(`Remove ${m.name} from the menu?`) && removeMenuItem(m.id)} className="rounded-lg p-2 text-muted hover:bg-chili-50 hover:text-chili" aria-label={`Remove ${m.name}`}><Icon name="trash" size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {!list.length && <p className="py-12 text-center text-muted">No dishes found.</p>}
      </section>
      {adding && <AddDish close={() => setAdding(false)} add={(it) => { addMenuItem(it); setAdding(false) }} defaultSection={sec === 'all' ? 'starter' : sec} />}
    </div>
  )
}

/** Click a dish photo to upload a new one. Resized in the browser so it fits in local storage. */
function PhotoPicker({ item }: { item: Item }) {
  const { setMenuItem } = useStore()
  const upload = (f?: File) => {
    if (!f) return
    const img = new Image()
    img.onload = () => {
      const size = 360
      const c = document.createElement('canvas')
      const scale = Math.max(size / img.width, size / img.height)
      c.width = size
      c.height = size
      c.getContext('2d')!.drawImage(img, (size - img.width * scale) / 2, (size - img.height * scale) / 2, img.width * scale, img.height * scale)
      setMenuItem(item.id, { img: c.toDataURL('image/webp', 0.82) })
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(f)
  }
  return (
    <label className="group relative block size-12 shrink-0 cursor-pointer overflow-hidden rounded-xl" title="Change photo">
      <FoodPic src={item.img} name={item.name} className="size-12" />
      <span className="absolute inset-0 grid place-items-center bg-black/50 text-white opacity-0 transition group-hover:opacity-100"><Icon name="edit" size={16} /></span>
      <input type="file" accept="image/*" className="sr-only" aria-label={`Change photo of ${item.name}`} onChange={(e) => upload(e.target.files?.[0])} />
    </label>
  )
}

function AddDish({ close, add, defaultSection }: { close: () => void; add: (i: Omit<Item, 'id'>) => void; defaultSection: string }) {
  const [v, setV] = useState({ name: '', section: defaultSection, diet: 'nonveg' as Diet | '', half: '', full: '', img: '' })
  const ok = v.name.trim().length > 1 && (v.full !== '' || v.section === 'preorder')
  return (
    <Modal title="Add a dish" close={close}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Dish name" wide><input autoFocus className={input} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Section"><SelectBox value={v.section} onChange={(x) => setV({ ...v, section: x })} options={SECTIONS.map((s) => [s.id, s.name])} /></Field>
        <Field label="Food type"><SelectBox value={v.diet} onChange={(x) => setV({ ...v, diet: x as Diet | '' })} options={[['nonveg', 'Non-veg'], ['veg', 'Veg'], ['egg', 'Egg'], ['', 'Not specified']]} /></Field>
        <Field label="Half price (optional)"><input type="number" min={0} className={input} value={v.half} onChange={(e) => setV({ ...v, half: e.target.value })} /></Field>
        <Field label="Full price"><input type="number" min={0} className={input} value={v.full} onChange={(e) => setV({ ...v, full: e.target.value })} /></Field>
        <Field label="Photo URL (optional)" wide><input className={input} placeholder="food/your-photo.webp" value={v.img} onChange={(e) => setV({ ...v, img: e.target.value })} /></Field>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={close} className={`${btn.ghost} h-11`}>Cancel</button>
        <button disabled={!ok} onClick={() => add({ name: v.name.trim(), section: v.section, diet: v.diet || undefined, half: v.half ? Number(v.half) : undefined, full: v.full ? Number(v.full) : undefined, img: v.img || undefined, preorder: v.section === 'preorder', available: true })} className={`${btn.green} h-11`}>Add to menu</button>
      </div>
    </Modal>
  )
}

/* ============ Riders ============ */

const tripMins = (a?: number, b?: number) => (a && b ? Math.max(1, Math.round((b - a) / 60000)) : 0)

export function RidersPage() {
  const { riders, orders, saveRider, setOnline, newRiderId } = useStore()
  const now = useNow(15000)
  const [edit, setEdit] = useState<Rider | null>(null)
  const [who, setWho] = useState('all')
  const [days, setDays] = useState(7)
  const t0 = startOfDay()
  const live = orders.filter((o) => o.riderId && ['preparing', 'ready', 'picked'].includes(o.status)).sort((a, b) => (a.times.assigned || 0) - (b.times.assigned || 0))
  const records = orders
    .filter((o) => o.riderId && o.status === 'delivered' && (o.times.delivered || 0) >= t0 - (days - 1) * DAY && (who === 'all' || o.riderId === who))
    .sort((a, b) => (b.times.delivered || 0) - (a.times.delivered || 0))
  const avg = (list: Order[]) => { const t = list.map((o) => tripMins(o.times.picked, o.times.delivered)).filter(Boolean); return t.length ? Math.round(t.reduce((a, b) => a + b, 0) / t.length) : 0 }

  return (
    <div className="space-y-8">
      <section>
        <Head title="Live trips" sub="Every delivery on the road right now, updated live from the staff app." />
        {!live.length ? (
          <div className={`${card} grid place-items-center py-10 text-center`}><Icon name="bike" size={30} className="text-stone-300" /><p className="mt-2 font-bold">No trips in progress</p><p className="text-sm text-muted">Assign a rider from the order board to start a trip.</p></div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {live.map((o) => {
              const r = riders.find((x) => x.id === o.riderId)
              const step = o.status === 'picked' ? 2 : o.status === 'ready' ? 1 : 0
              const since = o.status === 'picked' ? o.times.picked : o.times.assigned
              return (
                <div key={o.id} className={`${card} overflow-hidden`}>
                  <div className={`flex items-center gap-3 px-5 py-3 text-white ${step === 2 ? 'bg-sky-600' : 'bg-leaf-700'}`}>
                    <span className="grid size-9 place-items-center rounded-xl bg-white/20 font-bold">{r?.name[0]}</span>
                    <div className="flex-1"><p className="font-extrabold">{r?.name}</p><p className="text-xs text-white/80">{r?.vehicle} · +91 {r?.phone}</p></div>
                    <a href={telHref(r?.phone || '')} aria-label={`Call ${r?.name}`} className="grid size-9 place-items-center rounded-full bg-white/20"><Icon name="phone" size={16} /></a>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      {['Assigned', 'Food ready', 'On the way', 'Delivered'].map((l, k) => <span key={l} className={k <= step ? 'text-leaf-700' : 'text-stone-400'}>{l}</span>)}
                    </div>
                    <div className="mt-1.5 grid grid-cols-4 gap-1">{[0, 1, 2, 3].map((k) => <span key={k} className={`h-1.5 rounded-full ${k <= step ? (step === 2 ? 'bg-sky-500' : 'bg-leaf-600') : 'bg-stone-200'}`} />)}</div>
                    <p className="mt-4 text-sm"><b>{shortId(o.id)}</b> → <b>{o.customer.name}</b>, {o.address.line}, {o.address.area}</p>
                    <p className="mt-1 text-sm text-muted">{itemsText(o)}</p>
                    <div className="mt-3 flex items-center justify-between rounded-2xl bg-cream px-3 py-2 text-xs">
                      <span className="font-bold">{step === 2 ? 'On the road' : step === 1 ? 'Waiting at kitchen to pick up' : 'Kitchen is cooking'} · {since ? `${tripMins(since, now)} min` : ''}</span>
                      <span>{o.payment === 'cod' ? `Collect ${money(o.total)}` : 'UPI'}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section>
        <Head title={`${riders.filter((r) => r.active).length} delivery staff`} sub="Restaurant employees. They log in to the staff app with their mobile number and PIN."
          action={<button onClick={() => setEdit({ id: newRiderId(), name: '', phone: '', vehicle: '', pin: '', online: false, active: true })} className={`${btn.green} h-11`}><Icon name="plus" size={16} /> Add staff</button>} />
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {riders.map((r) => {
            const mine = orders.filter((o) => o.riderId === r.id)
            const done = mine.filter((o) => o.status === 'delivered')
            const today = done.filter((o) => (o.times.delivered || 0) >= t0).length
            const task = mine.find(isActive)
            return (
              <div key={r.id} className={`${card} p-5 ${r.active ? '' : 'opacity-60'}`}>
                <div className="flex items-start gap-4">
                  <span className="relative grid size-14 place-items-center rounded-2xl bg-leaf-800 font-display text-2xl font-bold text-white">{r.name[0] || '?'}<span className={`absolute -right-1 -bottom-1 size-4 rounded-full ring-[3px] ring-white ${r.online ? 'bg-leaf-500' : 'bg-stone-400'}`} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-extrabold">{r.name}</p>
                    <p className="text-sm text-muted">{r.id} · +91 {r.phone}</p>
                    <p className="text-sm text-muted">{r.vehicle}</p>
                  </div>
                  <button onClick={() => setEdit(r)} className="rounded-lg p-2 text-muted hover:bg-cream hover:text-ink" aria-label={`Edit ${r.name}`}><Icon name="edit" size={16} /></button>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-cream p-2.5"><p className="font-display text-xl font-extrabold">{today}</p><p className="text-[11px] font-bold text-muted">Trips today</p></div>
                  <div className="rounded-2xl bg-cream p-2.5"><p className="font-display text-xl font-extrabold">{done.length}</p><p className="text-[11px] font-bold text-muted">All trips</p></div>
                  <div className="rounded-2xl bg-cream p-2.5"><p className="font-display text-xl font-extrabold">{avg(done) || '—'}<span className="text-xs"> min</span></p><p className="text-[11px] font-bold text-muted">Avg. on road</p></div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-cream px-3 py-2.5 text-sm">
                  <span className="font-bold">{task ? `On ${shortId(task.id)} · ${orderStage(task).label}` : r.online ? 'On duty · free' : 'Off duty'}</span>
                  <Switch on={r.online} set={(v) => setOnline(r.id, v)} label={`${r.name} on duty`} />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <h2 className="mr-auto font-display text-xl font-extrabold">Trip records</h2>
          <div className="relative w-48">
            <select aria-label="Staff" value={who} onChange={(e) => setWho(e.target.value)} className={`${select} py-2`}>
              <option value="all">All staff</option>
              {riders.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            <Icon name="down" size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
          </div>
          {[1, 7, 30].map((d) => <button key={d} onClick={() => setDays(d)} className={`rounded-full px-3 py-1.5 text-sm font-bold ring-1 ${days === d ? 'bg-leaf-50 text-leaf-800 ring-leaf-600' : 'ring-line'}`}>{d === 1 ? 'Today' : `${d} days`}</button>)}
          <span className="text-sm text-muted">{records.length} trips · avg {avg(records) || '—'} min on road · {money(records.filter((o) => o.payment === 'cod').reduce((a, o) => a + o.total, 0))} cash</span>
        </div>
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="sticky top-0 bg-white text-xs tracking-wide text-muted uppercase"><tr>{['Date', 'Staff', 'Order', 'Delivered to', 'Food carried', 'Assigned', 'Picked', 'Delivered', 'On road', 'Payment'].map((h) => <th key={h} className="px-4 py-3 font-extrabold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {records.map((o) => (
                <tr key={o.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3 whitespace-nowrap">{dateLabel(o.times.delivered || o.createdAt)}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{riders.find((r) => r.id === o.riderId)?.name}</td>
                  <td className="px-4 py-3 font-extrabold">{shortId(o.id)}</td>
                  <td className="px-4 py-3"><p className="font-semibold">{o.customer.name}</p><p className="text-xs text-muted">{o.address.line}, {o.address.area}</p></td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-muted">{itemsText(o)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{o.times.assigned ? clock(o.times.assigned) : '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{o.times.picked ? clock(o.times.picked) : '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{clock(o.times.delivered || 0)}</td>
                  <td className="px-4 py-3 font-bold">{tripMins(o.times.picked, o.times.delivered) || '—'} min</td>
                  <td className="px-4 py-3">{o.payment === 'cod' ? `Cash ${money(o.total)}` : 'UPI'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!records.length && <p className="py-10 text-center text-muted">No trips in this period.</p>}
        </div>
      </section>

      {edit && <RiderForm r={edit} close={() => setEdit(null)} save={(r) => { saveRider(r); setEdit(null) }} />}
    </div>
  )
}

function RiderForm({ r, close, save }: { r: Rider; close: () => void; save: (r: Rider) => void }) {
  const [v, setV] = useState(r)
  const ok = v.name.trim() && /^\d{10}$/.test(v.phone) && /^\d{4}$/.test(v.pin)
  return (
    <Modal title={r.name ? `Edit ${r.name}` : 'Add delivery staff'} close={close}>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Full name" wide><input className={input} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Mobile (login)"><input className={input} inputMode="numeric" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} /></Field>
        <Field label="4-digit PIN"><input className={input} inputMode="numeric" value={v.pin} onChange={(e) => setV({ ...v, pin: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></Field>
        <Field label="Vehicle number" wide><input className={input} placeholder="GJ06 AB 1234" value={v.vehicle} onChange={(e) => setV({ ...v, vehicle: e.target.value.toUpperCase() })} /></Field>
        <label className="col-span-2 flex items-center justify-between rounded-2xl bg-cream p-3 text-sm font-bold">Active staff (can log in)<Switch on={v.active} set={(a) => setV({ ...v, active: a, online: a && v.online })} label="Active" /></label>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={close} className={`${btn.ghost} h-11`}>Cancel</button>
        <button disabled={!ok} onClick={() => save(v)} className={`${btn.green} h-11`}>Save staff</button>
      </div>
    </Modal>
  )
}

/* ============ Customers ============ */

export function CustomersPage() {
  const { orders } = useStore()
  const [q, setQ] = useState('')
  const rows = useMemo(() => {
    const m = new Map<string, { name: string; phone: string; area: string; orders: number; spent: number; last: number }>()
    orders.filter((o) => o.status !== 'cancelled').forEach((o) => {
      const e = m.get(o.customer.phone) || { name: o.customer.name, phone: o.customer.phone, area: o.address.area, orders: 0, spent: 0, last: 0 }
      e.orders++
      e.spent += o.total
      if (o.createdAt > e.last) { e.last = o.createdAt; e.area = o.address.area; e.name = o.customer.name }
      m.set(o.customer.phone, e)
    })
    return [...m.values()].sort((a, b) => b.last - a.last)
  }, [orders])
  const list = rows.filter((r) => !q || `${r.name} ${r.phone} ${r.area}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <section className={card}>
      <div className="flex items-center gap-3 border-b border-line p-4">
        <label className="flex h-10 w-72 items-center gap-2 rounded-xl bg-cream px-3 ring-1 ring-line"><Icon name="search" size={16} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or area" className="w-full bg-transparent text-sm outline-none" /></label>
        <span className="ml-auto text-sm text-muted">{rows.length} customers · {rows.filter((r) => r.orders > 1).length} repeat</span>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
        <thead className="text-xs tracking-wide text-muted uppercase"><tr>{['Customer', 'Mobile', 'Area', 'Orders', 'Total spent', 'Last order'].map((h) => <th key={h} className="px-4 py-3 font-extrabold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">
          {list.map((r) => (
            <tr key={r.phone} className="hover:bg-cream/60">
              <td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-leaf-50 font-bold text-leaf-800">{r.name[0]}</span><span className="font-bold">{r.name}</span>{r.orders > 2 && <Pill tone="green">Regular</Pill>}</div></td>
              <td className="px-4 py-3"><a href={telHref(r.phone)} className="font-semibold text-leaf-700">{r.phone}</a></td>
              <td className="px-4 py-3">{r.area}</td>
              <td className="px-4 py-3 font-bold">{r.orders}</td>
              <td className="px-4 py-3 font-bold">{money(r.spent)}</td>
              <td className="px-4 py-3 text-muted">{dateLabel(r.last)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </section>
  )
}

/* ============ Reports ============ */

export function ReportsPage() {
  const { orders } = useStore()
  const [days, setDays] = useState(7)
  const since = startOfDay() - (days - 1) * DAY
  const inRange = orders.filter((o) => o.createdAt >= since)
  const ok = inRange.filter((o) => o.status !== 'cancelled')
  const rev = ok.reduce((s, o) => s + o.total, 0)
  const series = dailySeries(orders, days)
  const hours = Array.from({ length: 13 }, (_, i) => i + 11).map((h) => ({ label: `${((h + 11) % 12) + 1}${h < 12 ? 'a' : 'p'}`, value: ok.filter((o) => new Date(o.createdAt).getHours() === h % 24).length }))
  const bySection = SECTIONS.map((s) => ({ s, v: ok.reduce((a, o) => a + o.lines.filter((l) => l.itemId.startsWith(s.id + '-')).reduce((x, l) => x + l.qty * l.price, 0), 0) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)
  const secMax = Math.max(1, ...bySection.map((x) => x.v))
  const cod = ok.filter((o) => o.payment === 'cod')
  const top = topDishes(orders, since).slice(0, 8)
  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {[7, 14, 30].map((d) => <button key={d} onClick={() => setDays(d)} className={`rounded-full px-4 py-2 text-sm font-bold ring-1 ${days === d ? 'bg-leaf-800 text-white ring-leaf-800' : 'bg-white ring-line'}`}>Last {d} days</button>)}
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi icon="wallet" label="Revenue" value={money(rev)} sub={`${money(rev / days)} per day`} />
        <Kpi icon="receipt" label="Orders" value={String(ok.length)} sub={`Avg. ${money(ok.length ? rev / ok.length : 0)} per order`} tone="haldi" />
        <Kpi icon="cash" label="Cash vs UPI" value={`${ok.length ? Math.round((cod.length / ok.length) * 100) : 0}% cash`} sub={`${money(cod.reduce((s, o) => s + o.total, 0))} collected in cash`} tone="ink" />
        <Kpi icon="x" label="Cancelled" value={String(inRange.length - ok.length)} sub={`${inRange.length ? Math.round(((inRange.length - ok.length) / inRange.length) * 100) : 0}% of all orders`} tone="chili" />
      </div>
      <section className={`${card} p-6`}><Head title="Revenue by day" /><Bars data={series} money height={220} /></section>
      <div className="grid gap-6 xl:grid-cols-3">
        <section className={`${card} p-6`}><Head title="Busiest hours" sub="Orders placed per hour" /><Bars data={hours} height={180} /></section>
        <section className={`${card} p-6`}>
          <Head title="Sales by menu section" />
          <div className="space-y-3">
            {bySection.slice(0, 8).map(({ s, v }) => (
              <div key={s.id}><div className="flex justify-between text-sm"><span className="font-bold">{s.name}</span><span className="text-muted">{money(v)}</span></div><div className="mt-1 h-2 rounded-full bg-cream"><div className="anim-bar h-full rounded-full bg-chili" style={{ width: `${(v / secMax) * 100}%` }} /></div></div>
            ))}
          </div>
        </section>
        <section className={`${card} p-6`}>
          <Head title="Best sellers" />
          <ol className="space-y-2 text-sm">
            {top.map((d, i) => <li key={d.name} className="flex items-center gap-3"><span className="grid size-7 place-items-center rounded-lg bg-cream text-xs font-extrabold">{i + 1}</span><span className="flex-1 font-bold">{d.name}</span><span className="text-muted">{d.qty} · {money(d.revenue)}</span></li>)}
          </ol>
        </section>
      </div>
    </div>
  )
}

/* ============ Settings ============ */

export function SettingsPage() {
  const { settings, setSettings, resetDemo } = useStore()
  const num = (k: keyof typeof settings) => ({ value: settings[k] as number, onChange: (e: ChangeEvent<HTMLInputElement>) => setSettings({ [k]: Math.max(0, Number(e.target.value)) }) })
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className={`${card} p-6`}>
        <Head title="Store status & timings" />
        <div className="flex items-center justify-between rounded-2xl bg-cream p-4">
          <div><p className="font-bold">Accepting online orders</p><p className="text-sm text-muted">Turn off to pause ordering in the customer app.</p></div>
          <Switch on={settings.accepting} set={(v) => setSettings({ accepting: v })} label="Accepting orders" size="lg" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Field label="Opens at"><input type="time" className={input} value={settings.opens} onChange={(e) => setSettings({ opens: e.target.value })} /></Field>
          <Field label="Closes at"><input type="time" className={input} value={settings.closes} onChange={(e) => setSettings({ closes: e.target.value })} /></Field>
        </div>
        <p className="mt-4 rounded-2xl bg-haldi-50 p-3 text-sm text-amber-900"><b>Raan pre-orders</b> are taken by phone, {RESTAURANT.preorderWindow}, on {RESTAURANT.phoneLabel}.</p>
      </section>

      <section className={`${card} p-6`}>
        <Head title="Charges & delivery" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Delivery fee (₹)"><input type="number" className={input} {...num('deliveryFee')} /></Field>
          <Field label="Minimum order (₹)"><input type="number" className={input} {...num('minOrder')} /></Field>
          <Field label="GST (%)"><input type="number" className={input} {...num('gst')} /></Field>
          <Field label="Default prep time (min)"><input type="number" className={input} {...num('prepMins')} /></Field>
        </div>
      </section>

      <section className={`${card} p-6 xl:col-span-2`}>
        <Head title="Delivery areas in Vadodara" sub="Customers can only pick the areas switched on here." action={
          <div className="flex gap-2"><button onClick={() => setSettings({ areas: AREAS })} className={`${btn.ghost} h-9 text-xs`}>Select all</button><button onClick={() => setSettings({ areas: ['Daniyavi'] })} className={`${btn.ghost} h-9 text-xs`}>Only Daniyavi</button></div>
        } />
        <div className="flex flex-wrap gap-2">
          {AREAS.map((a) => {
            const on = settings.areas.includes(a)
            return <button key={a} onClick={() => setSettings({ areas: on ? settings.areas.filter((x) => x !== a) : [...settings.areas, a] })} aria-pressed={on} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold ring-1 transition ${on ? 'bg-leaf-50 text-leaf-800 ring-leaf-600' : 'bg-white text-muted ring-line'}`}>{on && <Icon name="check" size={14} stroke={3} />}{a}</button>
          })}
        </div>
      </section>

      <section className={`${card} p-6`}>
        <Head title="Restaurant details" />
        <dl className="space-y-3 text-sm">
          {[['Name', RESTAURANT.name], ['Tagline', RESTAURANT.tagline], ['Address', RESTAURANT.address], ['Phone', RESTAURANT.phoneLabel]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-line pb-3"><dt className="text-muted">{k}</dt><dd className="text-right font-bold">{v}</dd></div>)}
        </dl>
      </section>

      <section className={`${card} p-6`}>
        <Head title="Demo data" />
        <p className="text-sm text-muted">This prototype stores everything in this browser. Resetting restores the sample orders, riders and the full printed menu, and signs out customers and riders.</p>
        <button onClick={() => confirm('Reset all demo data? Orders, menu edits, riders and settings will be restored to the defaults.') && resetDemo()} className={`${btn.ghost} mt-4 h-11 text-chili`}><Icon name="refresh" size={16} /> Reset demo data</button>
      </section>
    </div>
  )
}
