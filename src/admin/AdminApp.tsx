import { useEffect, useRef, useState } from 'react'
import { go } from '../App'
import { useStore } from '../store'
import { RESTAURANT, money } from '../data'
import { Icon, Logo, Switch, btn, input, time12, useNow } from '../ui'
import { Overview, OrdersPage, PreordersPage, MenuPage, RidersPage, CustomersPage, ReportsPage, SettingsPage, OrderModal } from './Pages'

export type Page = 'overview' | 'orders' | 'preorders' | 'menu' | 'riders' | 'customers' | 'reports' | 'settings'

export default function AdminApp() {
  const { adminSession } = useStore()
  return adminSession ? <Dashboard /> : <Login />
}

function Login() {
  const { adminLogin } = useStore()
  const [email, setEmail] = useState('admin@indiantawafry.in')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const ok = /\S+@\S+\.\S+/.test(email) && pw.length >= 4
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="leaf-bg relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col">
        <button onClick={() => go('home')} className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20 hover:bg-white/15"><Icon name="left" size={16} /> All apps</button>
        <div className="mt-16"><Logo size="lg" /></div>
        <h1 className="mt-10 max-w-md font-display text-4xl leading-tight font-extrabold">Run the whole kitchen from one screen.</h1>
        <ul className="mt-6 space-y-3 text-white/85">
          {['Accept orders and send them to the tawa', 'Assign delivery staff and track every trip', 'Log Raan pre-orders taken over the phone', 'Change prices, stock and timings instantly'].map((t) => (
            <li key={t} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-haldi text-leaf-950"><Icon name="check" size={14} stroke={3} /></span>{t}</li>
          ))}
        </ul>
        <img src="food/raan/raan-biryani.webp" alt="" className="anim-float pointer-events-none absolute -right-24 -bottom-24 w-[520px] opacity-95 drop-shadow-[0_40px_50px_rgba(0,0,0,0.45)]" />
      </div>
      <div className="flex items-center justify-center bg-cream p-6">
        <form className="anim-pop w-full max-w-md rounded-[32px] bg-white p-8 shadow-[0_30px_70px_-35px_rgba(13,68,37,0.5)] ring-1 ring-line" onSubmit={(e) => { e.preventDefault(); if (ok) adminLogin() }}>
          <div className="lg:hidden"><Logo size="md" /></div>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-leaf-50 px-3 py-1 text-xs font-extrabold tracking-wider text-leaf-800 uppercase lg:mt-0"><Icon name="shield" size={14} /> Admin dashboard</span>
          <h2 className="mt-4 font-display text-3xl font-extrabold">Welcome back</h2>
          <p className="mt-1 text-muted">Sign in to manage {RESTAURANT.name}.</p>
          <label className="mt-7 block text-sm font-bold">Email
            <input type="email" autoComplete="username" className={`${input} mt-2`} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="mt-4 block text-sm font-bold">Password
            <div className="relative mt-2">
              <input type={show ? 'text' : 'password'} autoComplete="current-password" className={`${input} pr-16`} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Enter password" />
              <button type="button" onClick={() => setShow(!show)} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-muted hover:bg-cream">{show ? 'Hide' : 'Show'}</button>
            </div>
          </label>
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-haldi-50 p-3 text-xs text-amber-900"><Icon name="info" size={15} className="mt-px" /> Demo mode: any password with 4 or more characters signs in. Connect real staff accounts before going live.</p>
          <button disabled={!ok} className={`${btn.primary} mt-6 h-13 w-full py-3.5 text-base`}>Sign in to dashboard</button>
        </form>
      </div>
    </div>
  )
}

const nav: [Page, string, string][] = [
  ['overview', 'grid', 'Overview'],
  ['orders', 'receipt', 'Orders'],
  ['preorders', 'calendar', 'Raan pre-orders'],
  ['menu', 'book', 'Menu'],
  ['riders', 'bike', 'Delivery staff & trips'],
  ['customers', 'users', 'Customers'],
  ['reports', 'chart', 'Reports'],
  ['settings', 'settings', 'Settings'],
]

function Dashboard() {
  const store = useStore()
  const { orders, preorders, settings, setSettings, adminLogout, riders, sync } = store
  const [page, setPage] = useState<Page>('overview')
  const [open, setOpen] = useState<string | null>(null)
  const [alert, setAlert] = useState<string | null>(null)
  const now = useNow(30000)
  const fresh = orders.filter((o) => o.status === 'placed')
  const enquiries = preorders.filter((p) => p.status === 'enquiry').length
  const online = riders.filter((r) => r.online && r.active).length

  // Alert + chime when a new order arrives (from the customer app, even in another tab).
  const seen = useRef(new Set(fresh.map((o) => o.id)))
  useEffect(() => {
    const incoming = fresh.find((o) => !seen.current.has(o.id))
    fresh.forEach((o) => seen.current.add(o.id))
    if (!incoming) return
    setAlert(incoming.id)
    try {
      const ctx = new AudioContext()
      ;[0, 0.18].forEach((d, i) => {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.frequency.value = i ? 988 : 784
        g.gain.setValueAtTime(0.12, ctx.currentTime + d)
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.35)
        osc.connect(g).connect(ctx.destination)
        osc.start(ctx.currentTime + d)
        osc.stop(ctx.currentTime + d + 0.4)
      })
    } catch {
      /* audio not available */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh.map((o) => o.id).join(',')])
  useEffect(() => {
    if (!alert) return
    const t = setTimeout(() => setAlert(null), 9000)
    return () => clearTimeout(t)
  }, [alert])

  const alertOrder = orders.find((o) => o.id === alert)
  const title = nav.find((n) => n[0] === page)![2]

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="leaf-bg-dark sticky top-0 flex h-screen w-[252px] shrink-0 flex-col p-4 text-white">
        <div className="px-2 pt-2 pb-6"><Logo size="sm" /></div>
        <nav className="space-y-1" aria-label="Admin">
          {nav.map(([id, ic, label]) => {
            const badge = id === 'orders' ? fresh.length : id === 'preorders' ? enquiries : 0
            return (
              <button key={id} onClick={() => setPage(id)} aria-current={page === id ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition ${page === id ? 'bg-white text-leaf-900 shadow-lg' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
                <Icon name={ic} size={19} />
                <span className="flex-1 text-left">{label}</span>
                {badge > 0 && <span className={`grid min-w-6 place-items-center rounded-full px-1.5 py-0.5 text-[11px] font-extrabold ${page === id ? 'bg-chili text-white' : 'bg-haldi text-leaf-950'}`}>{badge}</span>}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto space-y-3">
          <div className={`rounded-2xl p-3.5 ring-1 ${settings.accepting ? 'bg-leaf-600/25 ring-leaf-400/30' : 'bg-chili/20 ring-chili/40'}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold">{settings.accepting ? 'Accepting orders' : 'Orders paused'}</span>
              <Switch on={settings.accepting} set={(v) => setSettings({ accepting: v })} label="Accepting orders" />
            </div>
            <p className="mt-1 text-xs text-white/60">Hours {time12(settings.opens)} – {time12(settings.closes)} · {online} delivery staff on duty</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => go('home')} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-xs font-bold hover:bg-white/15"><Icon name="grid" size={15} /> All apps</button>
            <button onClick={adminLogout} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-xs font-bold hover:bg-white/15"><Icon name="logout" size={15} /> Log out</button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-line bg-cream/90 px-8 py-4 backdrop-blur">
          <div className="flex-1">
            <h1 className="font-display text-2xl font-extrabold">{title}</h1>
            <p className="text-sm text-muted">{new Date(now).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} · {RESTAURANT.address}</p>
          </div>
          {fresh.length > 0 && (
            <button onClick={() => setPage('orders')} className="flex items-center gap-2 rounded-full bg-chili px-4 py-2 text-sm font-extrabold text-white shadow-lg">
              <span className="relative flex size-2"><span className="anim-ping absolute inset-0 rounded-full bg-white" /><span className="relative size-2 rounded-full bg-white" /></span>
              {fresh.length} new order{fresh.length > 1 ? 's' : ''}
            </button>
          )}
          <span title={sync === 'live' ? 'Orders from every phone and PC on this Wi-Fi appear here live' : sync === 'local' ? 'Sync server not reachable — only this browser’s data is shown' : 'Connecting…'}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-extrabold ring-1 ${sync === 'live' ? 'bg-leaf-50 text-leaf-800 ring-leaf-200' : sync === 'local' ? 'bg-amber-50 text-amber-800 ring-amber-200' : 'bg-stone-100 text-muted ring-line'}`}>
            <span className={`size-2 rounded-full ${sync === 'live' ? 'bg-leaf-500' : sync === 'local' ? 'bg-amber-500' : 'bg-stone-400'}`} />
            {sync === 'live' ? 'Live sync' : sync === 'local' ? 'This device only' : 'Connecting'}
          </span>
          <a href={`#/customer`} target="_blank" rel="noreferrer" className={`${btn.ghost} h-10 rounded-full px-4 text-sm`}><Icon name="smartphone" size={16} /> Customer app</a>
          <span className="grid size-10 place-items-center rounded-full bg-leaf-800 font-display font-bold text-white" title="Admin">A</span>
        </header>

        <main className="min-w-0 flex-1 p-6 xl:p-8">
          {page === 'overview' && <Overview go={setPage} openOrder={setOpen} />}
          {page === 'orders' && <OrdersPage openOrder={setOpen} />}
          {page === 'preorders' && <PreordersPage />}
          {page === 'menu' && <MenuPage />}
          {page === 'riders' && <RidersPage />}
          {page === 'customers' && <CustomersPage />}
          {page === 'reports' && <ReportsPage />}
          {page === 'settings' && <SettingsPage />}
        </main>
      </div>

      {alertOrder && (
        <div className="anim-pop fixed top-5 right-5 z-40 w-[360px] overflow-hidden rounded-3xl bg-white shadow-2xl ring-2 ring-chili">
          <div className="flex items-center gap-3 bg-chili px-4 py-3 text-white">
            <Icon name="bell" size={20} />
            <p className="flex-1 font-extrabold">New order #{alertOrder.id.replace('ITF', '')}</p>
            <button onClick={() => setAlert(null)} aria-label="Dismiss"><Icon name="x" size={18} /></button>
          </div>
          <div className="p-4">
            <p className="font-bold">{alertOrder.customer.name} · {alertOrder.address.area}</p>
            <p className="mt-0.5 line-clamp-2 text-sm text-muted">{alertOrder.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="font-display text-xl font-extrabold">{money(alertOrder.total)}</span>
              <button onClick={() => { setOpen(alertOrder.id); setAlert(null) }} className={`${btn.green} h-10 text-sm`}>Review order</button>
            </div>
          </div>
        </div>
      )}
      {open && <OrderModal id={open} close={() => setOpen(null)} />}
    </div>
  )
}
