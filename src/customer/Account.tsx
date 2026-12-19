import { useState, type ReactNode } from 'react'
import { go } from '../App'
import { useStore, isActive, type Address } from '../store'
import { RESTAURANT, money } from '../data'
import { Icon, Pill, Sheet, btn, dateLabel, clock, orderStage, telHref, time12, input, useInstall } from '../ui'
import { AddressFields } from './AddressFields'
import type { Nav } from './Main'

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto pb-8">
      <h1 className="sticky top-0 z-10 bg-cream/95 px-4 pt-2 pb-3 font-display text-2xl font-extrabold backdrop-blur">{title}</h1>
      {children}
    </div>
  )
}

/* ---------------- Orders tab ---------------- */

export function Orders({ nav }: { nav: Nav }) {
  const { orders, customer, preorders, menu, reorder } = useStore()
  const mine = orders.filter((o) => o.customer.phone === customer?.phone)
  const active = mine.filter(isActive)
  const past = mine.filter((o) => !isActive(o))
  const myPre = preorders.filter((p) => p.phone === customer?.phone)

  if (!mine.length && !myPre.length)
    return (
      <Page title="Your orders">
        <div className="flex flex-col items-center px-10 pt-20 text-center">
          <div className="grid size-28 place-items-center rounded-full bg-leaf-50 text-leaf-700"><Icon name="receipt" size={46} stroke={1.5} /></div>
          <h2 className="mt-5 font-display text-2xl font-extrabold">No orders yet</h2>
          <p className="mt-1 text-muted">Your first tawa feast is a few taps away.</p>
          <button onClick={() => nav.tab('menu')} className={`${btn.primary} mt-6 h-12`}>Order now</button>
        </div>
      </Page>
    )

  return (
    <Page title="Your orders">
      {active.length > 0 && <p className="px-4 pt-1 pb-2 text-xs font-extrabold tracking-widest text-muted uppercase">In progress</p>}
      {active.map((o) => {
        const st = orderStage(o)
        return (
          <button key={o.id} onClick={() => nav.track(o.id)} className="mx-4 mb-3 block w-[calc(100%-2rem)] overflow-hidden rounded-3xl bg-white text-left ring-2 ring-leaf-600">
            <div className="flex items-center justify-between bg-leaf-50 px-4 py-2.5">
              <span className="flex items-center gap-2 text-sm font-extrabold text-leaf-800"><span className="relative flex size-2"><span className="anim-ping absolute inset-0 rounded-full bg-leaf-600" /><span className="relative size-2 rounded-full bg-leaf-600" /></span>{st.label === 'New order' ? 'Waiting for restaurant' : st.label}</span>
              <span className="text-xs font-bold text-leaf-800">#{o.id.replace('ITF', '')}</span>
            </div>
            <div className="p-4">
              <p className="line-clamp-2 text-sm">{o.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</p>
              <div className="mt-3 flex items-center justify-between"><span className="font-extrabold">{money(o.total)}</span><span className="flex items-center gap-1 text-sm font-extrabold text-chili">Track order <Icon name="right" size={16} /></span></div>
            </div>
          </button>
        )
      })}

      {myPre.length > 0 && (
        <>
          <p className="px-4 pt-3 pb-2 text-xs font-extrabold tracking-widest text-muted uppercase">Raan pre-order requests</p>
          {myPre.map((p) => (
            <div key={p.id} className="mx-4 mb-3 flex items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-line">
              <span className="grid size-11 place-items-center rounded-2xl bg-chili-50 text-chili"><Icon name="calendar" size={20} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{p.qty} × {menu.find((m) => m.id === p.itemId)?.name}</p>
                <p className="text-xs text-muted">For {dateLabel(new Date(p.forDate).getTime())}, {time12(p.forTime)} · {p.mode === 'pickup' ? 'Takeaway' : 'Dine-in'}</p>
              </div>
              <Pill tone={p.status === 'enquiry' ? 'amber' : p.status === 'cancelled' ? 'red' : 'green'}>{p.status === 'enquiry' ? 'We’ll call you' : p.status === 'confirmed' ? 'Confirmed' : p.status === 'ready' ? 'Ready' : p.status === 'completed' ? 'Completed' : 'Cancelled'}</Pill>
            </div>
          ))}
        </>
      )}

      {past.length > 0 && <p className="px-4 pt-3 pb-2 text-xs font-extrabold tracking-widest text-muted uppercase">Past orders</p>}
      {past.map((o) => (
        <div key={o.id} className="mx-4 mb-3 rounded-3xl bg-white p-4 ring-1 ring-line">
          <button onClick={() => nav.track(o.id)} className="block w-full text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted">#{o.id.replace('ITF', '')} · {dateLabel(o.createdAt)}, {clock(o.createdAt)}</span>
              <Pill tone={o.status === 'delivered' ? 'green' : 'red'}>{o.status === 'delivered' ? 'Delivered' : 'Cancelled'}</Pill>
            </div>
            <p className="mt-2 line-clamp-2 text-sm">{o.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</p>
          </button>
          <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-3">
            <span className="font-extrabold">{money(o.total)}</span>
            <button onClick={() => { reorder(o); nav.cart() }} className="flex items-center gap-1 rounded-xl bg-chili-50 px-3 py-2 text-sm font-extrabold text-chili"><Icon name="refresh" size={15} /> Reorder</button>
          </div>
        </div>
      ))}
    </Page>
  )
}

/* ---------------- Account tab ---------------- */

export function Account({ nav }: { nav: Nav }) {
  const { customer, saveProfile, logout, orders, settings } = useStore()
  const [edit, setEdit] = useState(false)
  const { canInstall, install } = useInstall()
  const [name, setName] = useState(customer?.name || '')
  const count = orders.filter((o) => o.customer.phone === customer?.phone && o.status === 'delivered').length
  if (!customer) return null
  return (
    <Page title="Account">
      <div className="leaf-bg relative mx-4 overflow-hidden rounded-3xl p-5 text-white">
        <div className="flex items-center gap-4">
          <span className="grid size-16 place-items-center rounded-2xl bg-white font-display text-3xl font-extrabold text-leaf-800">{customer.name[0]?.toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xl font-extrabold">{customer.name}</p>
            <p className="text-sm text-white/80">+91 {customer.phone}</p>
          </div>
          <button onClick={() => setEdit(true)} aria-label="Edit name" className="grid size-10 place-items-center rounded-full bg-white/15"><Icon name="edit" size={18} /></button>
        </div>
        <div className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-sm"><b>{count}</b> order{count === 1 ? '' : 's'} delivered from Indian Tawa Fry</div>
      </div>

      <Group>
        <Item icon="pin" title="Saved addresses" sub={`${customer.addresses.length} saved`} onClick={nav.addresses} />
        <Item icon="receipt" title="Your orders" sub="Track, reorder and view bills" onClick={() => nav.tab('orders')} />
        <Item icon="calendar" title="Pre-order Raan" sub={`By call, ${RESTAURANT.preorderWindow}`} onClick={() => nav.tab('menu', 'preorder')} />
      </Group>

      <Group>
        <Item icon="phone" title="Call the restaurant" sub={RESTAURANT.phoneLabel} href={telHref(RESTAURANT.phone)} />
        <Item icon="store" title="About Indian Tawa Fry" sub={`${RESTAURANT.address} · ${time12(settings.opens)} – ${time12(settings.closes)}`} />
      </Group>

      <Group>
        {canInstall && <Item icon="smartphone" title="Install the app" sub="Add Indian Tawa Fry to your home screen" onClick={install} />}
        <Item icon="grid" title="Switch app" sub="Back to the app launcher" onClick={() => go('home')} />
        <Item icon="logout" title="Log out" danger onClick={logout} />
      </Group>
      <p className="mt-6 text-center font-script text-xl text-leaf-700/40">Indian Tawa Fry</p>

      <Sheet open={edit} close={() => setEdit(false)} title="Edit profile">
        <div className="px-5">
          <label className="text-sm font-bold">Name<input className={`${input} mt-2`} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <button disabled={name.trim().length < 2} onClick={() => { saveProfile(name.trim()); setEdit(false) }} className={`${btn.green} mt-4 h-12 w-full`}>Save</button>
        </div>
      </Sheet>
    </Page>
  )
}

function Group({ children }: { children: ReactNode }) {
  return <div className="mx-4 mt-4 divide-y divide-line overflow-hidden rounded-3xl bg-white ring-1 ring-line">{children}</div>
}

function Item({ icon, title, sub, onClick, href, danger }: { icon: string; title: string; sub?: string; onClick?: () => void; href?: string; danger?: boolean }) {
  const inner = (
    <>
      <span className={`grid size-10 place-items-center rounded-xl ${danger ? 'bg-chili-50 text-chili' : 'bg-cream text-leaf-800'}`}><Icon name={icon} size={19} /></span>
      <span className="min-w-0 flex-1 text-left">
        <span className={`block font-bold ${danger ? 'text-chili' : ''}`}>{title}</span>
        {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
      </span>
      {(onClick || href) && !danger && <Icon name="right" size={18} className="text-stone-400" />}
    </>
  )
  const cls = 'flex w-full items-center gap-3 px-4 py-3.5 transition hover:bg-cream'
  if (href) return <a href={href} className={cls}>{inner}</a>
  if (onClick) return <button onClick={onClick} className={cls}>{inner}</button>
  return <div className={cls}>{inner}</div>
}

/* ---------------- Address book sheet ---------------- */

export function AddressBook({ open, close }: { open: boolean; close: () => void }) {
  const { customer, selectAddress, saveAddress, removeAddress } = useStore()
  const [editing, setEditing] = useState<Address | null>(null)
  if (!customer) return null
  const blank: Address = { id: '', label: 'Home', line: '', area: '', landmark: '' }
  const ok = editing && editing.line.trim().length > 3 && editing.area

  return (
    <Sheet open={open} close={() => { setEditing(null); close() }} title={editing ? (editing.id ? 'Edit address' : 'Add address') : 'Deliver to'}>
      <div className="px-5">
        {editing ? (
          <>
            <AddressFields v={editing} set={(p) => setEditing({ ...editing, ...p })} />
            <div className="mt-4 flex gap-2">
              <button onClick={() => setEditing(null)} className={`${btn.ghost} h-12 flex-1`}>Cancel</button>
              <button disabled={!ok} onClick={() => { saveAddress(editing); setEditing(null) }} className={`${btn.green} h-12 flex-[2]`}>Save address</button>
            </div>
          </>
        ) : (
          <>
            <button onClick={() => setEditing(blank)} className="mb-3 flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-leaf-300 p-4 font-bold text-leaf-700"><Icon name="plus" size={20} /> Add new address</button>
            <div className="space-y-2">
              {customer.addresses.map((a) => (
                <div key={a.id} className={`flex items-start gap-3 rounded-2xl p-4 ring-1 ${customer.selected === a.id ? 'bg-leaf-50 ring-2 ring-leaf-600' : 'ring-line'}`}>
                  <button onClick={() => { selectAddress(a.id); close() }} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                    <Icon name={a.label === 'Work' ? 'store' : 'home'} size={20} className="mt-0.5 text-leaf-700" />
                    <span className="min-w-0">
                      <span className="block font-bold">{a.label}</span>
                      <span className="block text-sm text-muted">{a.line}, {a.area}, Vadodara{a.landmark ? ` · Near ${a.landmark}` : ''}</span>
                    </span>
                  </button>
                  <button onClick={() => setEditing(a)} aria-label={`Edit ${a.label} address`} className="p-1 text-muted hover:text-ink"><Icon name="edit" size={17} /></button>
                  {customer.addresses.length > 1 && <button onClick={() => removeAddress(a.id)} aria-label={`Delete ${a.label} address`} className="p-1 text-muted hover:text-chili"><Icon name="trash" size={17} /></button>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Sheet>
  )
}
