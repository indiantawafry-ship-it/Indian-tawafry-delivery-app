import type { ReactNode } from 'react'
import { go, type Route } from './App'
import { RESTAURANT } from './data'
import { useStore, isActive } from './store'
import { Icon, Logo, telHref, useInstall } from './ui'

const apps: { id: Route; kind: string; title: string; copy: string; icon: string; points: string[] }[] = [
  { id: 'customer', kind: 'Mobile app', title: 'Customer App', icon: 'smartphone', copy: 'Browse the full menu, order for delivery anywhere in Vadodara and track it live.', points: ['Splash, OTP login & saved addresses', 'Half / full portions, cart & checkout', 'Live tracking with delivery OTP'] },
  { id: 'rider', kind: 'Mobile app', title: 'Delivery Staff App', icon: 'bike', copy: 'For our own delivery boys: trips assigned by the admin, with the address, phone and food to carry.', points: ['Trips assigned by admin only', 'Address, phone & food being carried', 'OTP-verified delivery & trip log'] },
  { id: 'admin', kind: 'Desktop dashboard', title: 'Admin Dashboard', icon: 'monitor', copy: 'Run the restaurant: live orders, kitchen status, delivery trips, menu and Raan pre-orders.', points: ['Live order board & staff assignment', 'Live trip monitoring & trip records', 'Menu, Raan pre-order book & reports'] },
]

export default function Launcher() {
  const { orders, customer, riderSession, adminSession } = useStore()
  const { canInstall, install } = useInstall()
  const live = orders.filter(isActive).length
  const signedIn: Record<string, boolean> = { customer: !!customer, rider: !!riderSession, admin: adminSession }

  return (
    <div className="leaf-bg-dark relative min-h-screen overflow-hidden text-white">
      <div className="pointer-events-none absolute -top-40 -right-40 size-[620px] rounded-full bg-leaf-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-52 -left-40 size-[560px] rounded-full bg-chili/15 blur-3xl" />

      <header className="relative mx-auto flex max-w-7xl items-center justify-between px-6 pt-6 lg:px-10">
        <div className="flex items-center gap-2 text-sm font-semibold text-white/80">
          <Icon name="pin" size={16} /> {RESTAURANT.address}
        </div>
        <div className="flex items-center gap-2">
          {canInstall && (
            <button onClick={install} className="flex items-center gap-2 rounded-full bg-haldi px-4 py-2 text-sm font-extrabold text-leaf-950 shadow-lg">
              <Icon name="smartphone" size={15} /> Install app
            </button>
          )}
          <a href={telHref(RESTAURANT.phone)} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/15 hover:bg-white/15">
            <Icon name="phone" size={15} /> {RESTAURANT.phoneLabel}
          </a>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-6 pt-10 pb-14 lg:px-10">
        <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="anim-rise">
            <Logo size="xl" />
            <h1 className="mt-8 max-w-xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight md:text-5xl">
              One kitchen. <span className="text-haldi">Three apps.</span> Every order connected.
            </h1>
            <p className="mt-4 max-w-lg text-lg text-white/75">
              Pick an experience to open. Everything runs on the same live data, so an order placed in the customer app appears instantly on the admin board and in the delivery staff app.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-bold ring-1 ring-white/15">
                <span className="relative flex size-2"><span className="anim-ping absolute inset-0 rounded-full bg-haldi" /><span className="relative size-2 rounded-full bg-haldi" /></span>
                {live} live order{live === 1 ? '' : 's'}
              </span>
              <span className="text-white/60">Delivering across {RESTAURANT.city}</span>
            </div>
          </div>
          <div className="relative hidden h-[360px] lg:block" aria-hidden="true">
            <div className="absolute inset-0 m-auto size-[340px] rounded-full border border-dashed border-white/20 anim-spin-slow" />
            <img src="food/raan/raan-biryani.webp" alt="" className="anim-float absolute top-2 left-4 w-[300px] drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)]" />
            <img src="food/raan/raan-tandoori.webp" alt="" className="anim-float absolute right-0 bottom-0 w-[270px] drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)] [animation-delay:-2.5s]" />
            <div className="absolute right-10 top-6 rotate-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-xl">
              <p className="text-[11px] font-extrabold tracking-widest text-chili uppercase">Signature</p>
              <p className="font-display text-lg font-bold">Raan, on pre-order</p>
            </div>
          </div>
        </section>

        <h2 className="mt-14 mb-5 text-sm font-extrabold tracking-[0.2em] text-white/60 uppercase">Choose an app to open</h2>
        <section className="grid gap-5 md:grid-cols-3">
          {apps.map((a, i) => (
            <article key={a.id} className="anim-rise group relative flex flex-col overflow-hidden rounded-[28px] bg-white text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              <Preview id={a.id} />
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-widest text-leaf-700 uppercase">{a.kind}</span>
                  {signedIn[a.id] && <span className="rounded-full bg-leaf-50 px-2 py-0.5 text-[11px] font-bold text-leaf-800">Signed in</span>}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold">{a.title}</h3>
                <p className="mt-2 text-sm text-muted">{a.copy}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {a.points.map((p) => (
                    <li key={p} className="flex items-start gap-2"><Icon name="check" size={16} className="mt-0.5 text-leaf-600" />{p}</li>
                  ))}
                </ul>
                <div className="mt-auto flex gap-2 pt-6">
                  <button onClick={() => go(a.id)} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-leaf-700 font-extrabold text-white transition group-hover:bg-chili">
                    Open {a.id === 'rider' ? 'Delivery' : a.title.split(' ')[0]} <Icon name="arrow" size={18} />
                  </button>
                  <a href={`#/${a.id}`} target="_blank" rel="noreferrer" title="Open in a new tab" aria-label={`Open ${a.title} in a new tab`} className="grid size-12 place-items-center rounded-2xl border border-line text-muted hover:bg-cream hover:text-ink">
                    <Icon name="external" size={18} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-10 rounded-[28px] bg-white/[0.06] p-6 ring-1 ring-white/10">
          <h2 className="font-display text-lg font-bold">How an order flows</h2>
          <p className="mt-1 text-sm text-white/60">Tip: open each app in its own browser tab with the <Icon name="external" size={13} className="inline" /> button and watch them update together.</p>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['smartphone', 'Customer places order', 'Cash or UPI on delivery'],
              ['store', 'Admin accepts', 'Kitchen starts the tawa'],
              ['flame', 'Kitchen marks ready', 'Admin assigns delivery staff'],
              ['bike', 'Staff picks up', 'Admin & customer track the trip'],
              ['shield', 'Delivered with OTP', 'Trip saved to records'],
            ].map(([ic, t, d], i) => (
              <Step key={t} n={i + 1} icon={ic} title={t}>{d}</Step>
            ))}
          </ol>
        </section>

        <section className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[28px] bg-chili p-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-white/80 uppercase">Pre-order only · by phone</p>
            <p className="mt-1 font-display text-2xl font-bold">Raan is booked by call, {RESTAURANT.preorderWindow}</p>
            <p className="mt-1 text-sm text-white/80">Raan isn't sold through the app. Customers call to book; staff log it in Admin → Pre-orders.</p>
          </div>
          <a href={telHref(RESTAURANT.phone)} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-5 font-extrabold text-chili"><Icon name="phone" size={18} /> Call {RESTAURANT.phoneLabel}</a>
        </section>
      </main>
    </div>
  )
}

function Step({ n, icon, title, children }: { n: number; icon: string; title: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-haldi text-leaf-950"><Icon name={icon} size={20} /></span>
      <div>
        <p className="text-[11px] font-extrabold text-white/50">STEP {n}</p>
        <p className="font-bold leading-tight">{title}</p>
        <p className="mt-0.5 text-xs text-white/60">{children}</p>
      </div>
    </li>
  )
}

function Preview({ id }: { id: Route }) {
  if (id === 'customer')
    return (
      <div className="leaf-bg relative h-44 overflow-hidden">
        <img src="food/raan/raan-sizzling.webp" alt="" className="absolute -right-6 -bottom-10 w-56 rotate-[-8deg] drop-shadow-2xl transition duration-500 group-hover:scale-105" />
        <img src="food/2.webp" alt="" className="absolute bottom-4 left-5 size-24 rounded-full object-cover ring-4 ring-white/80 shadow-xl" />
        <div className="absolute top-4 left-5"><Logo size="sm" /></div>
      </div>
    )
  if (id === 'rider')
    return (
      <div className="relative h-44 overflow-hidden bg-[#10251a]">
        <svg viewBox="0 0 400 180" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g stroke="#ffffff14" strokeWidth="10" fill="none"><path d="M-10 120 H420" /><path d="M120 -10 V200" /><path d="M300 -10 V200" /><path d="M-10 40 H420" /></g>
          <path d="M60 140 C 140 140, 130 60, 210 60 S 330 40, 340 30" stroke="#f6c31b" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" fill="none" />
          <circle cx="60" cy="140" r="9" fill="#d7262b" /><circle cx="340" cy="30" r="9" fill="#4fb06e" />
        </svg>
        <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white/95 px-3 py-2 shadow-xl">
          <span className="grid size-9 place-items-center rounded-xl bg-leaf-700 text-white"><Icon name="bike" size={18} /></span>
          <div className="text-xs"><p className="font-extrabold">Picked up · 2.4 km</p><p className="text-muted">Drop at Alkapuri</p></div>
        </div>
      </div>
    )
  return (
    <div className="relative h-44 overflow-hidden bg-cream p-5">
      <div className="flex h-full gap-3">
        <div className="w-12 rounded-xl bg-leaf-900" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            {['#d7262b', '#1d8445', '#f6c31b'].map((c) => (
              <div key={c} className="rounded-lg bg-white p-2 shadow-sm"><div className="h-1.5 w-8 rounded bg-stone-200" /><div className="mt-1.5 h-3 w-10 rounded" style={{ background: c }} /></div>
            ))}
          </div>
          <div className="flex flex-1 items-end gap-1.5 rounded-lg bg-white p-3 shadow-sm">
            {[40, 65, 50, 80, 58, 92, 74].map((h, i) => (
              <div key={i} className="flex-1 rounded-t bg-leaf-600 transition-all duration-500 group-hover:bg-chili" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
