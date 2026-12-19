import { useEffect, useState, type ReactNode } from 'react'
import PhoneShell from '../PhoneShell'
import { go } from '../App'
import { useStore, type Order } from '../store'
import { RESTAURANT, money } from '../data'
import { Icon, Logo, Sheet, Switch, btn, clock, dateLabel, input, mapsHref, telHref, useNow, useToast } from '../ui'

type Stage = 'splash' | 'login' | 'main'

export default function RiderApp() {
  const { riderSession } = useStore()
  const [stage, setStage] = useState<Stage>('splash')
  useEffect(() => {
    if (stage !== 'splash') return
    const t = setTimeout(() => setStage(riderSession ? 'main' : 'login'), 2200)
    return () => clearTimeout(t)
  }, [stage, riderSession])
  useEffect(() => {
    if (!riderSession && stage === 'main') setStage('login')
  }, [riderSession, stage])

  return (
    <PhoneShell
      app="Delivery staff app"
      dark={stage !== 'login'}
      intro="For Indian Tawa Fry's own delivery boys. The admin assigns each trip; the app shows what to carry, where to go and who to call, and records every trip."
      tips={[
        'Demo staff: 9000000001, 9000000002 or 9000000003, all with PIN 1234.',
        'Trips appear only when the admin assigns an order. There is no accept / decline.',
        'Delivery is confirmed with the 4-digit OTP from the customer. Every trip is logged for the admin.',
      ]}
    >
      {stage === 'splash' && <Splash />}
      {stage === 'login' && <Login done={() => setStage('main')} />}
      {stage === 'main' && riderSession && <Main />}
    </PhoneShell>
  )
}

function Splash() {
  return (
    <div className="leaf-bg-dark absolute inset-0 flex flex-col items-center justify-center text-white">
      <div className="anim-pop relative grid size-28 place-items-center rounded-[32px] bg-haldi text-leaf-950 shadow-2xl">
        <Icon name="bike" size={56} stroke={1.8} />
        <span className="anim-ping absolute inset-0 rounded-[32px] bg-haldi/40" />
      </div>
      <div className="anim-rise mt-8 text-center [animation-delay:0.2s]">
        <Logo size="md" />
        <p className="mt-3 text-xs font-extrabold tracking-[0.3em] text-haldi uppercase">Delivery Staff</p>
      </div>
      <p className="absolute bottom-14 text-xs text-white/60">Delivering across Vadodara</p>
    </div>
  )
}

function Login({ done }: { done: () => void }) {
  const { riderLogin } = useStore()
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')
  const submit = () => {
    if (riderLogin(phone, pin)) done()
    else setErr('Phone number or PIN is not correct, or this rider is deactivated.')
  }
  return (
    <form className="absolute inset-0 flex flex-col" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <div className="leaf-bg-dark relative px-6 pt-6 pb-12 text-white">
        <span className="grid size-14 place-items-center rounded-2xl bg-haldi text-leaf-950"><Icon name="bike" size={28} /></span>
        <h1 className="mt-5 font-display text-[28px] leading-tight font-extrabold">Staff login</h1>
        <p className="mt-1 text-white/70">Sign in to start your delivery shift.</p>
      </div>
      <div className="-mt-6 flex flex-1 flex-col rounded-t-[28px] bg-white px-6 pt-7 pb-8">
        <label className="text-sm font-bold">Registered mobile number
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-line px-4 focus-within:border-leaf-600 focus-within:ring-4 focus-within:ring-leaf-600/10">
            <span className="font-bold text-muted">+91</span>
            <input inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(e) => { setPhone(e.target.value.replace(/\D/g, '').slice(0, 10)); setErr('') }} placeholder="10-digit number" className="w-full bg-transparent py-3 text-[15px] font-semibold outline-none" />
          </div>
        </label>
        <label className="mt-4 text-sm font-bold">4-digit PIN
          <input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setErr('') }} placeholder="••••" className={`${input} mt-2 tracking-[0.5em]`} />
        </label>
        {err && <p className="mt-3 text-sm font-semibold text-chili">{err}</p>}
        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-haldi-50 p-3 text-xs text-amber-900">
          <Icon name="info" size={15} className="mt-0.5" /> Demo: 9000000001 / 9000000002 with PIN 1234. New delivery staff are added from the admin dashboard.
        </div>
        <button disabled={phone.length !== 10 || pin.length !== 4} className={`${btn.green} mt-auto h-14 w-full text-base`}>Start shift</button>
        <button type="button" onClick={() => go('home')} className="mt-3 text-sm font-bold text-muted">Back to all apps</button>
      </div>
    </form>
  )
}

type Tab = 'home' | 'history' | 'profile'

function Main() {
  const { riderSession, riders, orders } = useStore()
  const [tab, setTab] = useState<Tab>('home')
  const [toastNode, toast] = useToast()
  const me = riders.find((r) => r.id === riderSession)
  if (!me) return null
  const trips = orders.filter((o) => o.riderId === me.id && ['preparing', 'ready', 'picked'].includes(o.status))

  return (
    <div className="absolute inset-0 flex flex-col bg-cream">
      <div className="relative min-h-0 flex-1">
        {tab === 'home' && <Home toast={toast} />}
        {tab === 'history' && <History />}
        {tab === 'profile' && <Profile />}
      </div>
      <nav className="grid shrink-0 grid-cols-3 border-t border-line bg-white pt-1.5 pb-2.5 sm:pb-6" aria-label="Partner">
        {([['home', 'home', 'Today'], ['history', 'receipt', 'Trip log'], ['profile', 'user', 'Profile']] as const).map(([id, ic, label]) => (
          <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined} className={`relative flex flex-col items-center gap-0.5 py-1 text-[11px] font-bold ${tab === id ? 'text-leaf-700' : 'text-stone-500'}`}>
            {tab === id && <span className="absolute -top-1.5 h-[3px] w-8 rounded-full bg-leaf-700" />}
            <Icon name={ic} size={22} stroke={tab === id ? 2.4 : 1.8} />
            {label}
            {id === 'home' && trips.length > 0 && tab !== 'home' && <span className="absolute top-0 right-[calc(50%-20px)] grid size-[18px] place-items-center rounded-full bg-chili text-[10px] text-white ring-2 ring-white">{trips.length}</span>}
          </button>
        ))}
      </nav>
      {toastNode}
    </div>
  )
}

const todayStart = () => new Date().setHours(0, 0, 0, 0)

function Home({ toast }: { toast: (m: string) => void }) {
  const { riderSession, riders, orders, setOnline } = useStore()
  const me = riders.find((r) => r.id === riderSession)!
  const mine = orders.filter((o) => o.riderId === me.id)
  const active = mine.filter((o) => ['preparing', 'ready', 'picked'].includes(o.status)).sort((a, b) => (a.times.assigned || 0) - (b.times.assigned || 0))
  const today = mine.filter((o) => o.status === 'delivered' && (o.times.delivered || 0) >= todayStart())
  const cash = today.filter((o) => o.payment === 'cod').reduce((s, o) => s + o.total, 0)

  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto pb-6">
      <div className="leaf-bg-dark px-5 pt-3 pb-16 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/70">Hi {me.name.split(' ')[0]} 👋</p>
            <p className="font-display text-xl font-extrabold">{me.online ? 'On duty' : 'Off duty'}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-1.5 pl-3 ring-1 ring-white/15">
            <span className={`text-xs font-extrabold ${me.online ? 'text-leaf-300' : 'text-white/60'}`}>{me.online ? 'ON DUTY' : 'OFF DUTY'}</span>
            <Switch on={me.online} set={(v) => { setOnline(me.id, v); toast(v ? 'Shift started' : 'Shift paused') }} label="On duty" size="lg" />
          </div>
        </div>
      </div>
      <div className="-mt-11 mx-4 grid grid-cols-3 gap-2">
        <Stat label="Trips today" value={String(today.length)} icon="box" />
        <Stat label="Active now" value={String(active.length)} icon="bike" />
        <Stat label="Cash to deposit" value={money(cash)} icon="cash" />
      </div>

      {active.map((o) => <Task key={o.id} o={o} toast={toast} />)}

      {!active.length && (
        <div className="mx-4 mt-4 flex flex-col items-center rounded-3xl bg-white px-6 py-10 text-center ring-1 ring-line">
          {me.online ? (
            <>
              <div className="relative grid size-24 place-items-center">
                <span className="anim-ping absolute inset-2 rounded-full bg-leaf-300/50" />
                <span className="anim-ping absolute inset-2 rounded-full bg-leaf-300/40 [animation-delay:0.8s]" />
                <span className="relative grid size-16 place-items-center rounded-full bg-leaf-700 text-white"><Icon name="bike" size={30} /></span>
              </div>
              <p className="mt-4 font-display text-xl font-extrabold">No trip assigned</p>
              <p className="mt-1 text-sm text-muted">Stay at the Daniyavi kitchen. When the admin assigns you an order it appears here with the address and items.</p>
            </>
          ) : (
            <>
              <span className="grid size-16 place-items-center rounded-full bg-stone-100 text-stone-400"><Icon name="power" size={30} /></span>
              <p className="mt-4 font-display text-xl font-extrabold">You’re off duty</p>
              <p className="mt-1 text-sm text-muted">Switch on duty so the admin can assign you trips.</p>
              <button onClick={() => setOnline(me.id, true)} className={`${btn.green} mt-5 h-12`}>Start shift</button>
            </>
          )}
        </div>
      )}

      <div className="mx-4 mt-4 flex items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-line">
        <span className="grid size-11 place-items-center rounded-2xl bg-chili-50 text-chili"><Icon name="store" size={20} /></span>
        <div className="flex-1"><p className="font-bold">Pickup point</p><p className="text-xs text-muted">{RESTAURANT.name}, {RESTAURANT.address}</p></div>
        <a href={telHref(RESTAURANT.phone)} aria-label="Call restaurant" className="grid size-10 place-items-center rounded-full bg-leaf-50 text-leaf-700"><Icon name="phone" size={17} /></a>
      </div>
    </div>
  )
}

function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-2xl bg-white p-3 shadow-[0_10px_25px_-15px_rgba(0,0,0,0.35)] ring-1 ring-line">
      <Icon name={icon} size={18} className="text-leaf-700" />
      <p className="mt-1.5 font-display text-lg leading-none font-extrabold">{value}</p>
      <p className="mt-1 text-[11px] font-bold text-muted">{label}</p>
    </div>
  )
}

function Route({ o }: { o: Order }) {
  return (
    <div className="relative space-y-3 pl-7">
      <span className="absolute top-3 bottom-3 left-[9px] w-0.5 border-l-2 border-dashed border-stone-300" />
      <div className="relative">
        <span className="absolute top-0.5 -left-7 grid size-5 place-items-center rounded-full bg-chili text-white"><Icon name="store" size={11} stroke={2.5} /></span>
        <p className="text-[11px] font-extrabold tracking-wide text-muted uppercase">Pickup</p>
        <p className="font-bold leading-tight">{RESTAURANT.name}, Daniyavi</p>
      </div>
      <div className="relative">
        <span className="absolute top-0.5 -left-7 grid size-5 place-items-center rounded-full bg-leaf-600 text-white"><Icon name="pin" size={11} stroke={2.5} /></span>
        <p className="text-[11px] font-extrabold tracking-wide text-muted uppercase">Drop · {o.address.area}</p>
        <p className="font-bold leading-tight">{o.customer.name}</p>
        <p className="text-sm text-muted">{o.address.line}, {o.address.area}{o.address.landmark ? ` · Near ${o.address.landmark}` : ''}</p>
      </div>
    </div>
  )
}

function Task({ o, toast }: { o: Order; toast: (m: string) => void }) {
  const { pickUp, deliver } = useStore()
  const now = useNow(15000)
  const [sheet, setSheet] = useState(false)
  const [code, setCode] = useState('')
  const [cash, setCash] = useState(false)
  const [err, setErr] = useState('')
  const picked = o.status === 'picked'
  const readyIn = o.status === 'preparing' ? Math.max(1, Math.round(((o.times.preparing || now) + o.prepMins * 60000 - now) / 60000)) : 0
  const full = `${o.address.line}, ${o.address.area}, Vadodara`

  const complete = () => {
    if (code !== o.otp) return setErr('Wrong OTP. Ask the customer to check their tracking screen.')
    if (o.payment === 'cod' && !cash) return setErr(`Confirm that you collected ${money(o.total)} in cash.`)
    deliver(o.id)
    setSheet(false)
    toast('Delivered! Trip saved to your log')
  }

  return (
    <div className="mx-4 mt-4 overflow-hidden rounded-3xl bg-white ring-2 ring-leaf-600">
      <div className="flex items-center justify-between bg-leaf-700 px-4 py-2.5 text-white">
        <span className="text-sm font-extrabold">{picked ? 'Step 2 of 2 · Deliver' : 'New trip · Step 1 of 2 · Pick up'}</span>
        <span className="text-xs font-bold">#{o.id.replace('ITF', '')}</span>
      </div>
      <div className="grid grid-cols-2 gap-1 bg-leaf-50 px-4 py-2">
        <span className="h-1.5 rounded-full bg-leaf-600" />
        <span className={`h-1.5 rounded-full ${picked ? 'bg-leaf-600' : 'bg-leaf-200'}`} />
      </div>
      <div className="p-4">
        {!picked ? (
          <>
            <p className="font-display text-xl font-extrabold">Head to the kitchen</p>
            <p className="text-sm text-muted">{RESTAURANT.name}, {RESTAURANT.address}</p>
            <div className={`mt-3 flex items-center gap-3 rounded-2xl p-3 ${o.status === 'ready' ? 'bg-leaf-50 text-leaf-800' : 'bg-haldi-50 text-amber-900'}`}>
              <Icon name={o.status === 'ready' ? 'box' : 'flame'} size={22} />
              <div className="flex-1 text-sm">
                {o.status === 'ready' ? <><b>Order is packed.</b> Collect it from the counter.</> : <><b>Kitchen is cooking.</b> Ready in about {readyIn} min.</>}
              </div>
            </div>
            <Carrying o={o} />
            <div className="mt-3 rounded-2xl bg-cream p-3">
              <p className="mb-2 text-[11px] font-extrabold tracking-wide text-muted uppercase">Deliver to</p>
              <Route o={o} />
              <a href={telHref(o.customer.phone)} className="mt-2 flex items-center gap-2 text-sm font-bold text-leaf-700"><Icon name="phone" size={15} /> +91 {o.customer.phone}</a>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a href={mapsHref(RESTAURANT.address)} target="_blank" rel="noreferrer" className={`${btn.ghost} h-12 text-sm`}><Icon name="nav" size={16} /> Navigate</a>
              <a href={telHref(RESTAURANT.phone)} className={`${btn.ghost} h-12 text-sm`}><Icon name="phone" size={16} /> Kitchen</a>
            </div>
            <button disabled={o.status !== 'ready'} onClick={() => { pickUp(o.id); toast('Order picked up') }} className={`${btn.green} mt-2 h-14 w-full text-base`}>
              {o.status === 'ready' ? 'I’ve picked up the order' : 'Waiting for kitchen…'}
            </button>
          </>
        ) : (
          <>
            <Route o={o} />
            <a href={telHref(o.customer.phone)} className="mt-3 flex items-center gap-2 rounded-2xl bg-cream px-3 py-2.5 text-sm font-bold"><Icon name="phone" size={16} className="text-leaf-700" /> {o.customer.name} · +91 {o.customer.phone}</a>
            <Carrying o={o} />
            <div className={`mt-3 flex items-center gap-3 rounded-2xl p-3 ${o.payment === 'cod' ? 'bg-haldi-50 text-amber-900' : 'bg-sky-50 text-sky-900'}`}>
              <Icon name={o.payment === 'cod' ? 'cash' : 'wallet'} size={22} />
              <p className="flex-1 text-sm">{o.payment === 'cod' ? <>Collect <b>{money(o.total)}</b> in cash</> : <>Customer pays <b>{money(o.total)}</b> by UPI on delivery</>}</p>
            </div>
            {o.note && <p className="mt-2 rounded-2xl bg-cream p-3 text-sm"><b>Note:</b> {o.note}</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a href={mapsHref(full)} target="_blank" rel="noreferrer" className={`${btn.ghost} h-12 text-sm`}><Icon name="nav" size={16} /> Navigate</a>
              <a href={telHref(o.customer.phone)} className={`${btn.ghost} h-12 text-sm`}><Icon name="phone" size={16} /> Customer</a>
            </div>
            <button onClick={() => { setSheet(true); setCode(''); setErr(''); setCash(false) }} className={`${btn.primary} mt-2 h-14 w-full text-base`}>Complete delivery</button>
          </>
        )}
        <p className="mt-3 text-center text-xs text-muted">Assigned by admin {o.times.assigned ? `at ${clock(o.times.assigned)}` : ''}{o.times.picked ? ` · Picked up ${clock(o.times.picked)} · ${Math.max(1, Math.round((now - o.times.picked) / 60000))} min on the road` : ''}</p>
      </div>

      <Sheet open={sheet} close={() => setSheet(false)} title="Confirm delivery">
        <div className="px-5">
          <p className="text-sm text-muted">Ask {o.customer.name.split(' ')[0]} for the 4-digit delivery OTP shown in their app.</p>
          <input autoFocus inputMode="numeric" value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 4)); setErr('') }} placeholder="• • • •" aria-label="Delivery OTP"
            className="mt-4 w-full rounded-2xl border-2 border-line py-4 text-center font-display text-3xl font-extrabold tracking-[0.6em] outline-none focus:border-leaf-600" />
          {o.payment === 'cod' && (
            <label className="mt-3 flex items-center gap-3 rounded-2xl bg-haldi-50 p-3 text-sm font-bold text-amber-900">
              <input type="checkbox" checked={cash} onChange={(e) => { setCash(e.target.checked); setErr('') }} className="size-5 accent-leaf-700" /> I collected {money(o.total)} in cash
            </label>
          )}
          {err && <p className="mt-3 text-sm font-semibold text-chili">{err}</p>}
          <button disabled={code.length !== 4} onClick={complete} className={`${btn.green} mt-4 h-14 w-full text-base`}>Mark as delivered</button>
        </div>
      </Sheet>
    </div>
  )
}

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto pb-6">
      <h1 className="sticky top-0 z-10 bg-cream/95 px-4 pt-2 pb-3 font-display text-2xl font-extrabold backdrop-blur">{title}</h1>
      {children}
    </div>
  )
}

function Carrying({ o }: { o: Order }) {
  const n = o.lines.reduce((s, l) => s + l.qty, 0)
  return (
    <div className="mt-3 rounded-2xl border-2 border-dashed border-leaf-200 p-3 text-sm">
      <p className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold tracking-wide text-muted uppercase"><span>Food you are carrying</span><span>{n} item{n > 1 ? 's' : ''}</span></p>
      {o.lines.map((l) => (
        <p key={l.key} className="flex justify-between gap-2"><span><b>{l.qty} ×</b> {l.name}{l.portion === 'half' ? ' (Half)' : ''}</span></p>
      ))}
      {o.note && <p className="mt-1.5 text-xs text-amber-800">Note: {o.note}</p>}
    </div>
  )
}

const mins = (a?: number, b?: number) => (a && b ? `${Math.max(1, Math.round((b - a) / 60000))} min` : '—')

function History() {
  const { riderSession, orders } = useStore()
  const done = orders.filter((o) => o.riderId === riderSession && o.status === 'delivered').sort((a, b) => (b.times.delivered || 0) - (a.times.delivered || 0))
  const byDay = done.reduce<Record<string, Order[]>>((m, o) => {
    const k = dateLabel(o.times.delivered || o.createdAt)
    ;(m[k] ||= []).push(o)
    return m
  }, {})
  return (
    <Page title="Trip log">
      {!done.length && <p className="px-4 pt-10 text-center text-muted">No trips yet.</p>}
      {Object.entries(byDay).map(([day, list]) => (
        <div key={day} className="mb-4">
          <p className="flex justify-between px-4 pb-2 text-xs font-extrabold tracking-widest text-muted uppercase"><span>{day}</span><span>{list.length} trip{list.length > 1 ? 's' : ''}</span></p>
          <div className="mx-4 space-y-2">
            {list.map((o) => (
              <div key={o.id} className="rounded-3xl bg-white p-4 ring-1 ring-line">
                <div className="flex items-center justify-between">
                  <p className="font-bold">#{o.id.replace('ITF', '')} · {o.address.area}</p>
                  <span className="rounded-full bg-leaf-50 px-2 py-0.5 text-[11px] font-extrabold text-leaf-800">Delivered</span>
                </div>
                <p className="mt-0.5 text-sm text-muted">{o.customer.name} · {o.address.line}</p>
                <p className="mt-1 line-clamp-1 text-xs text-muted">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')}</p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-cream p-2"><p className="text-muted">Picked</p><p className="font-bold">{o.times.picked ? clock(o.times.picked) : '—'}</p></div>
                  <div className="rounded-xl bg-cream p-2"><p className="text-muted">Delivered</p><p className="font-bold">{clock(o.times.delivered || o.createdAt)}</p></div>
                  <div className="rounded-xl bg-cream p-2"><p className="text-muted">On road</p><p className="font-bold">{mins(o.times.picked, o.times.delivered)}</p></div>
                </div>
                <p className="mt-2 text-xs font-semibold text-muted">{o.payment === 'cod' ? `Cash collected ${money(o.total)}` : `UPI ${money(o.total)}`}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </Page>
  )
}

function Profile() {
  const { riderSession, riders, riderLogout, setOnline } = useStore()
  const me = riders.find((r) => r.id === riderSession)!
  return (
    <Page title="Profile">
      <div className="mx-4 flex items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-line">
        <span className="grid size-16 place-items-center rounded-2xl bg-leaf-700 font-display text-3xl font-extrabold text-white">{me.name[0]}</span>
        <div>
          <p className="font-display text-xl font-extrabold">{me.name}</p>
          <p className="text-sm text-muted">Staff ID {me.id} · +91 {me.phone}</p>
        </div>
      </div>
      <div className="mx-4 mt-4 divide-y divide-line rounded-3xl bg-white ring-1 ring-line">
        {[['bike', 'Vehicle', me.vehicle], ['store', 'Works at', 'Indian Tawa Fry, Daniyavi kitchen'], ['phone', 'Restaurant', RESTAURANT.phoneLabel]].map(([ic, k, v]) => (
          <div key={k} className="flex items-center gap-3 px-4 py-3.5">
            <span className="grid size-10 place-items-center rounded-xl bg-cream text-leaf-800"><Icon name={ic} size={19} /></span>
            <span className="flex-1"><span className="block text-xs font-bold text-muted">{k}</span><span className="font-bold">{v}</span></span>
          </div>
        ))}
      </div>
      <div className="mx-4 mt-4 divide-y divide-line rounded-3xl bg-white ring-1 ring-line">
        <button onClick={() => go('home')} className="flex w-full items-center gap-3 px-4 py-3.5 text-left font-bold"><span className="grid size-10 place-items-center rounded-xl bg-cream text-leaf-800"><Icon name="grid" size={19} /></span>Switch app</button>
        <button onClick={() => { setOnline(me.id, false); riderLogout() }} className="flex w-full items-center gap-3 px-4 py-3.5 text-left font-bold text-chili"><span className="grid size-10 place-items-center rounded-xl bg-chili-50"><Icon name="logout" size={19} /></span>End shift & log out</button>
      </div>
    </Page>
  )
}
