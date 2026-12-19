import { useEffect, useRef, useState } from 'react'
import PhoneShell from '../PhoneShell'
import { useStore } from '../store'
import { Icon, Logo, btn, input } from '../ui'
import Main from './Main'
import { AddressFields } from './AddressFields'

type Stage = 'splash' | 'welcome' | 'phone' | 'otp' | 'setup' | 'main'

export default function CustomerApp() {
  const { customer } = useStore()
  const [stage, setStage] = useState<Stage>('splash')
  const [phone, setPhone] = useState('')
  const [onHome, setOnHome] = useState(true)

  useEffect(() => {
    if (stage !== 'splash') return
    const t = setTimeout(() => setStage(customer ? (customer.name && customer.addresses.length ? 'main' : 'setup') : 'welcome'), 2600)
    return () => clearTimeout(t)
  }, [stage, customer])

  // If the user logs out from inside the app, return to the welcome screen.
  useEffect(() => {
    if (!customer && (stage === 'main' || stage === 'setup')) setStage('welcome')
  }, [customer, stage])

  const dark = stage === 'splash' || stage === 'welcome'
  return (
    <PhoneShell
      app="Customer app"
      dark={dark}
      warm={stage === 'main' && onHome}
      intro="What customers in Vadodara see: browse the real menu, order on the app and track the delivery live."
      tips={[
        'Login uses a phone number and OTP. In this demo any 4-digit OTP works.',
        'Raan dishes are pre-order only: customers call or request a call-back, they cannot add them to the cart.',
        'Place an order, then open the Admin dashboard to accept it and watch tracking update here.',
      ]}
    >
      {stage === 'splash' && <Splash />}
      {stage === 'welcome' && <Welcome next={() => setStage('phone')} />}
      {stage === 'phone' && <PhoneStep phone={phone} setPhone={setPhone} back={() => setStage('welcome')} next={() => setStage('otp')} />}
      {stage === 'otp' && <OtpStep phone={phone} back={() => setStage('phone')} done={(hasProfile) => setStage(hasProfile ? 'main' : 'setup')} />}
      {stage === 'setup' && <Setup done={() => setStage('main')} />}
      {stage === 'main' && customer && <Main onTab={(t) => setOnHome(t === 'home')} />}
    </PhoneShell>
  )
}

function Splash() {
  return (
    <div className="leaf-bg absolute inset-0 flex flex-col items-center justify-center overflow-hidden text-white">
      <div className="absolute size-[520px] rounded-full border border-white/10" />
      <div className="absolute size-[380px] rounded-full border border-white/15" />
      <div className="relative anim-pop">
        <div className="absolute -top-10 left-1/2 flex -translate-x-1/2 gap-3" aria-hidden="true">
          {[0, 0.5, 1].map((d) => (
            <span key={d} className="anim-steam h-8 w-2 rounded-full bg-white/40 blur-[2px]" style={{ animationDelay: `${d}s` }} />
          ))}
        </div>
        <Logo size="lg" tagline light />
      </div>
      <div className="absolute bottom-16 flex w-40 flex-col items-center gap-3">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/20"><div className="anim-bar h-full w-full rounded-full bg-haldi" /></div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-white/80"><Icon name="pin" size={13} /> Daniyavi · Vadodara</p>
      </div>
    </div>
  )
}

function Welcome({ next }: { next: () => void }) {
  return (
    <div className="leaf-bg absolute inset-0 flex flex-col overflow-hidden text-white">
      <div className="relative flex-1">
        <div className="absolute top-6 left-0 right-0 flex justify-center"><Logo size="md" /></div>
        <img src="food/raan/raan-biryani.webp" alt="Raan biryani" className="anim-float absolute top-[120px] -left-10 w-[270px] drop-shadow-[0_25px_30px_rgba(0,0,0,0.45)]" />
        <img src="food/raan/raan-tandoori.webp" alt="Tandoori raan" className="anim-float absolute top-[250px] -right-12 w-[250px] drop-shadow-[0_25px_30px_rgba(0,0,0,0.45)] [animation-delay:-2s]" />
        <img src="food/13.webp" alt="Chicken tandoori" className="absolute top-[110px] right-6 size-24 rounded-full object-cover ring-4 ring-white/70 shadow-xl" />
      </div>
      <div className="anim-sheet relative rounded-t-[34px] bg-white px-6 pt-7 pb-8 text-ink">
        <p className="text-xs font-extrabold tracking-[0.18em] text-chili uppercase">Daniyavi, Vadodara</p>
        <h1 className="mt-2 font-display text-[30px] leading-[1.08] font-extrabold">Hot off the tawa, delivered across Vadodara.</h1>
        <p className="mt-3 text-[15px] text-muted">Tikkas, tawa gravies, mutton and pulav from our kitchen to your door.</p>
        <button onClick={next} className={`${btn.primary} mt-6 h-14 w-full text-base`}>Continue with phone number <Icon name="arrow" size={18} /></button>
        <p className="mt-4 text-center text-xs text-muted">By continuing you agree to our terms of service and privacy policy.</p>
      </div>
    </div>
  )
}

function Back({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} aria-label="Back" className={`${btn.icon} -ml-2`}><Icon name="left" size={24} /></button>
}

function PhoneStep({ phone, setPhone, back, next }: { phone: string; setPhone: (s: string) => void; back: () => void; next: () => void }) {
  const ok = /^[6-9]\d{9}$/.test(phone)
  return (
    <form className="absolute inset-0 flex flex-col px-6 pt-3 pb-8" onSubmit={(e) => { e.preventDefault(); if (ok) next() }}>
      <Back onClick={back} />
      <h1 className="mt-6 font-display text-[28px] leading-tight font-extrabold">Enter your mobile number</h1>
      <p className="mt-2 text-muted">We'll text you a 4-digit code to verify it.</p>
      <label className="mt-8 flex items-center gap-3 rounded-2xl border-2 border-leaf-600 bg-white px-4 py-3.5 focus-within:ring-4 focus-within:ring-leaf-600/10">
        <span className="border-r border-line pr-3 text-lg font-bold whitespace-nowrap">+91</span>
        <input autoFocus inputMode="numeric" autoComplete="tel-national" aria-label="Mobile number" placeholder="98765 43210" value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} className="w-full bg-transparent text-xl font-bold tracking-wider outline-none placeholder:text-stone-300" />
      </label>
      {phone.length === 10 && !ok && <p className="mt-2 text-sm font-semibold text-chili">Enter a valid Indian mobile number.</p>}
      <div className="mt-auto">
        <button disabled={!ok} className={`${btn.primary} h-14 w-full text-base`}>Get OTP</button>
      </div>
    </form>
  )
}

function OtpStep({ phone, back, done }: { phone: string; back: () => void; done: (hasProfile: boolean) => void }) {
  const { login, customer } = useStore()
  const [code, setCode] = useState('')
  const [wait, setWait] = useState(30)
  const [verifying, setVerifying] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const t = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  const verify = () => {
    if (code.length !== 4) return
    setVerifying(true)
    setTimeout(() => {
      const returning = customer?.phone === phone && !!customer.name && customer.addresses.length > 0
      login(phone)
      done(returning)
    }, 700)
  }
  useEffect(() => {
    if (code.length === 4) verify()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])
  return (
    <div className="absolute inset-0 flex flex-col px-6 pt-3 pb-8">
      <Back onClick={back} />
      <h1 className="mt-6 font-display text-[28px] leading-tight font-extrabold">Verify your number</h1>
      <p className="mt-2 text-muted">Code sent to <b className="text-ink">+91 {phone.slice(0, 5)} {phone.slice(5)}</b></p>
      <div className="relative mt-8 flex justify-between gap-3" onClick={() => ref.current?.focus()}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`grid h-16 flex-1 place-items-center rounded-2xl border-2 font-display text-3xl font-bold transition ${code.length === i ? 'border-leaf-600 ring-4 ring-leaf-600/10' : code[i] ? 'border-leaf-300' : 'border-line'}`}>
            {code[i] || ''}
          </div>
        ))}
        <input ref={ref} autoFocus inputMode="numeric" autoComplete="one-time-code" aria-label="4-digit OTP" value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))} className="absolute inset-0 opacity-0" />
      </div>
      <div className="mt-4 flex items-start gap-2 rounded-2xl bg-haldi-50 p-3 text-sm text-amber-900">
        <Icon name="info" size={16} className="mt-0.5" /> Demo mode: no SMS is sent. Type any 4 digits.
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        {wait > 0 ? <>Resend code in <b className="text-ink">0:{String(wait).padStart(2, '0')}</b></> : <button onClick={() => setWait(30)} className="font-bold text-leaf-700">Resend code</button>}
      </p>
      <div className="mt-auto">
        <button disabled={code.length !== 4 || verifying} onClick={verify} className={`${btn.primary} h-14 w-full text-base`}>{verifying ? 'Verifying…' : 'Verify & continue'}</button>
      </div>
    </div>
  )
}

function Setup({ done }: { done: () => void }) {
  const { customer, saveProfile } = useStore()
  const [name, setName] = useState(customer?.name || '')
  const [a, setA] = useState({ label: 'Home', line: '', area: '', landmark: '' })
  const needAddress = !customer?.addresses.length
  const ok = name.trim().length > 1 && (!needAddress || (a.line.trim().length > 3 && a.area))
  return (
    <form className="absolute inset-0 flex flex-col overflow-y-auto px-6 pt-6 pb-8" onSubmit={(e) => { e.preventDefault(); if (!ok) return; saveProfile(name.trim(), needAddress ? a : undefined); done() }}>
      <span className="grid size-12 place-items-center rounded-2xl bg-leaf-50 text-leaf-700"><Icon name="user" size={24} /></span>
      <h1 className="mt-5 font-display text-[28px] leading-tight font-extrabold">Almost there!</h1>
      <p className="mt-2 text-muted">Tell us your name and where to deliver.</p>
      <label className="mt-6 block text-sm font-bold">Your name
        <input autoFocus className={`${input} mt-2`} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {needAddress && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-bold">Delivery address</p>
          <AddressFields v={a} set={(p) => setA({ ...a, ...p })} />
        </div>
      )}
      <div className="mt-auto pt-8">
        <button disabled={!ok} className={`${btn.primary} h-14 w-full text-base`}>Start ordering</button>
      </div>
    </form>
  )
}
